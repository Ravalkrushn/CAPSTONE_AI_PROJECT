import { Complaint } from '../models/complaintModel.js';
import { User } from '../models/userModel.js';
import { Notification } from '../models/notificationModel.js';
import { createUserNotification, broadcastRoleNotification } from '../services/notificationService.js';
import { buildUrbanPulseEmail, sendEmail } from '../services/emailService.js';

export const createComplaint = async (req, res, next) => {
  try {
    const { title, category, description, city, zone, location, coordinates, priority } = req.body;
    const photo_url = req.body.photo_url || req.body.image || req.body.photo || null;
    
    if (!title || !category || !description || !location) {
      return res.status(400).json({ success: false, message: 'Missing required fields' });
    }

    const pMap = { low: 'Low', medium: 'Medium', high: 'High', critical: 'Critical' };
    const safePriority = priority ? (pMap[String(priority).trim().toLowerCase()] || 'Medium') : 'Medium';

    const complaint = await Complaint.create({
      user: req.user._id,
      title: title.trim(),
      category: category.trim(),
      description: description.trim(),
      city: city || req.user.city || 'Ahmedabad',
      zone: zone || req.user.area || 'Central Zone',
      location: location.trim(),
      coordinates: coordinates || {},
      priority: safePriority,
      photo_url: photo_url ? String(photo_url).trim() : null,
      updates: [{
        text: 'Complaint submitted by citizen.',
        author: req.user.full_name || 'Citizen',
        status_change: 'Pending',
        date: new Date()
      }]
    });

    // Real-time notification: alert city operations officers of new arrival
    try {
      await broadcastRoleNotification('CITY_OFFICER', {
        title: `New Civic Complaint: ${complaint.complaint_id}`,
        message: `New ${complaint.priority} priority complaint "${complaint.title}" reported in ${complaint.zone || complaint.city}.`,
        type: 'COMPLAINT_NEW',
        related_complaint_id: complaint.complaint_id,
        link: '/city-ops/complaints'
      });
    } catch (notifErr) {
      console.warn('Failed to broadcast new complaint notification:', notifErr.message);
    }

    res.status(201).json({ success: true, complaint });

    // Non-blocking email notifications
    if (req.user?.email) {
      sendEmail({
        to: req.user.email,
        subject: `[UrbanPulse AI] Complaint Registered: ${complaint.complaint_id}`,
        html: buildUrbanPulseEmail({
          title: 'Civic Complaint Registered',
          referenceId: complaint.complaint_id,
          status: complaint.status,
          greeting: `Dear ${req.user.full_name || 'Citizen'},`,
          message: `Your civic complaint "<strong>${complaint.title}</strong>" has been registered and routed to City Operations.`,
          details: [
            { label: 'Category', value: complaint.category },
            { label: 'Priority', value: complaint.priority },
            { label: 'Location', value: `${complaint.location}, ${complaint.zone}` }
          ],
          ctaText: 'Track My Complaint',
          ctaUrl: `${process.env.FRONTEND_URL || 'http://localhost:5173'}/citizen/complaints`
        })
      }).catch(() => {});
    }
  } catch (error) {
    next(error);
  }
};

export const getMyComplaints = async (req, res, next) => {
  try {
    const complaints = await Complaint.find({ user: req.user._id })
      .populate('assigned_to', 'full_name email role')
      .sort({ created_at: -1 });
    res.status(200).json({ success: true, complaints });
  } catch (error) {
    next(error);
  }
};

export const getAllComplaints = async (req, res, next) => {
  try {
    const { status, category, zone, priority, search, page = 1, limit = 50 } = req.query;
    const query = {};

    if (req.user.role === 'DEPT_OFFICER') {
      // Show complaints assigned to this officer, their area/department, or any assigned department
      query.$or = [
        ...(req.user.area ? [{ department: new RegExp(req.user.area, 'i') }] : []),
        { assigned_to: req.user._id },
        { department: { $ne: 'General / Unassigned' } },
        { department: 'General / Unassigned' }
      ];
    }

    if (status && status !== 'All' && status !== 'All Complaints') {
      query.status = status;
    }
    if (category && category !== 'All') {
      query.category = category;
    }
    if (zone && zone !== 'All') {
      query.zone = zone;
    }
    if (priority && priority !== 'All') {
      query.priority = priority;
    }
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { complaint_id: { $regex: search, $options: 'i' } },
        { location: { $regex: search, $options: 'i' } },
        { category: { $regex: search, $options: 'i' } }
      ];
    }

    const skip = (Number(page) - 1) * Number(limit);
    const [complaints, total] = await Promise.all([
      Complaint.find(query)
        .populate('user', 'full_name email mobile')
        .populate('assigned_to', 'full_name email role')
        .sort({ created_at: -1 })
        .skip(skip)
        .limit(Number(limit)),
      Complaint.countDocuments(query)
    ]);

    const stats = await Complaint.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 }
        }
      }
    ]);

    const statusCounts = {
      total: await Complaint.countDocuments(),
      pending: 0,
      inProgress: 0,
      resolved: 0,
      closed: 0
    };

    stats.forEach(s => {
      if (s._id === 'Pending') statusCounts.pending = s.count;
      else if (s._id === 'In Progress') statusCounts.inProgress = s.count;
      else if (s._id === 'Resolved') statusCounts.resolved = s.count;
      else if (s._id === 'Closed') statusCounts.closed = s.count;
    });

    res.status(200).json({
      success: true,
      complaints,
      pagination: {
        total,
        page: Number(page),
        limit: Number(limit),
        pages: Math.ceil(total / Number(limit))
      },
      stats: statusCounts
    });
  } catch (error) {
    next(error);
  }
};

export const getComplaintById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const complaint = await Complaint.findOne({
      $or: [{ _id: id.match(/^[0-9a-fA-F]{24}$/) ? id : null }, { complaint_id: id }]
    })
      .populate('user', 'full_name email mobile city area')
      .populate('assigned_to', 'full_name email role');

    if (!complaint) {
      return res.status(404).json({ success: false, message: 'Complaint not found' });
    }

    if (req.user.role === 'CITIZEN' && String(complaint.user._id) !== String(req.user._id)) {
      return res.status(403).json({ success: false, message: 'Access denied' });
    }

    res.status(200).json({ success: true, complaint });
  } catch (error) {
    next(error);
  }
};

export const updateComplaintStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status, note } = req.body;

    const validStatuses = ['Pending', 'In Progress', 'Resolved', 'Closed'];
    if (!status || !validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Invalid status. Must be one of: ${validStatuses.join(', ')}`
      });
    }

    const complaint = await Complaint.findOne({
      $or: [{ _id: id.match(/^[0-9a-fA-F]{24}$/) ? id : null }, { complaint_id: id }]
    });

    if (!complaint) {
      return res.status(404).json({ success: false, message: 'Complaint not found' });
    }

    const oldStatus = complaint.status;
    complaint.status = status;
    
    if (note && note.trim()) {
      complaint.resolution_notes = note.trim();
    }

    const updateLog = {
      text: note?.trim() || `Status changed from "${oldStatus}" to "${status}"`,
      author: `${req.user.full_name} (${req.user.role})`,
      status_change: status,
      date: new Date()
    };
    complaint.updates.push(updateLog);

    await complaint.save();

    // Real-time notification: notify citizen of status update
    try {
      const citizenId = complaint.user?._id || complaint.user;
      if (citizenId) {
        await createUserNotification(citizenId, {
          title: `Complaint Status Updated: ${complaint.complaint_id}`,
          message: `Your complaint "${complaint.title}" status has been updated to "${status}". Note: ${note || 'No additional notes'}`,
          type: status === 'Resolved' ? 'SUCCESS' : 'INFO',
          related_complaint_id: complaint.complaint_id,
          link: `/citizen/complaints/${complaint.complaint_id}`
        });
      }
    } catch (notifErr) {
      console.warn('Failed to send status update notification:', notifErr.message);
    }

    const populatedComplaint = await Complaint.findById(complaint._id)
      .populate('user', 'full_name email mobile')
      .populate('assigned_to', 'full_name email role');

    res.status(200).json({
      success: true,
      message: 'Complaint status updated successfully',
      complaint: populatedComplaint
    });

    if (populatedComplaint?.user?.email) {
      sendEmail({
        to: populatedComplaint.user.email,
        subject: `[UrbanPulse AI] Complaint ${populatedComplaint.complaint_id} Status: ${status}`,
        html: buildUrbanPulseEmail({
          title: `Complaint Status: ${status}`,
          referenceId: populatedComplaint.complaint_id,
          status,
          greeting: `Dear ${populatedComplaint.user.full_name || 'Citizen'},`,
          message: `Your complaint "<strong>${populatedComplaint.title}</strong>" has been updated to <strong>${status}</strong>.`,
          details: [
            { label: 'Department', value: populatedComplaint.department || 'Municipal Operations' },
            { label: 'Officer Note', value: note?.trim() || 'Status updated by municipal officer.' }
          ],
          ctaText: 'View Complaint Status',
          ctaUrl: `${process.env.FRONTEND_URL || 'http://localhost:5173'}/citizen/complaints`
        })
      }).catch(() => {});
    }
  } catch (error) {
    next(error);
  }
};

export const assignComplaint = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { department, officerId, note } = req.body;

    const complaint = await Complaint.findOne({
      $or: [{ _id: id.match(/^[0-9a-fA-F]{24}$/) ? id : null }, { complaint_id: id }]
    });

    if (!complaint) {
      return res.status(404).json({ success: false, message: 'Complaint not found' });
    }

    let assignedOfficer = null;
    if (officerId) {
      assignedOfficer = await User.findById(officerId);
      if (!assignedOfficer) {
        return res.status(400).json({ success: false, message: 'Assigned officer does not exist' });
      }
      complaint.assigned_to = assignedOfficer._id;
    }

    if (department) {
      complaint.department = department.trim();
    }

    if (complaint.status === 'Pending') {
      complaint.status = 'In Progress';
    }

    const officerName = assignedOfficer ? assignedOfficer.full_name : 'an officer';
    const deptName = department || complaint.department;

    complaint.updates.push({
      text: note?.trim() || `Assigned to department: "${deptName}"${assignedOfficer ? ` and Officer: "${officerName}"` : ''}`,
      author: `${req.user.full_name} (${req.user.role})`,
      status_change: complaint.status,
      date: new Date()
    });

    await complaint.save();

    // 1. Real-time notification: notify citizen of department assignment
    try {
      const citizenId = complaint.user?._id || complaint.user;
      if (citizenId) {
        await createUserNotification(citizenId, {
          title: `Department Assigned: ${complaint.complaint_id}`,
          message: `Your complaint "${complaint.title}" has been assigned to "${deptName}".`,
          type: 'INFO',
          related_complaint_id: complaint.complaint_id,
          link: `/citizen/complaints/${complaint.complaint_id}`
        });
      }
    } catch (notifErr) {
      console.warn('Failed to notify citizen on assignment:', notifErr.message);
    }

    // 2. Real-time notification: broadcast to Department Officers for this department
    try {
      await broadcastRoleNotification('DEPT_OFFICER', {
        title: `Complaint Assigned to ${deptName}: ${complaint.complaint_id}`,
        message: `Complaint "${complaint.title}" has been routed to ${deptName}. Priority: ${complaint.priority}`,
        type: 'COMPLAINT_ASSIGNED',
        related_complaint_id: complaint.complaint_id,
        link: '/department-officer/complaints'
      });
    } catch (notifErr) {
      console.warn('Failed to broadcast department assignment notification:', notifErr.message);
    }

    // 3. Real-time notification: directly notify specific assigned officer if designated
    if (assignedOfficer) {
      try {
        await createUserNotification(assignedOfficer._id, {
          title: `New Complaint Assignment: ${complaint.complaint_id}`,
          message: `You have been assigned to handle complaint "${complaint.title}". Priority: ${complaint.priority}`,
          type: 'WARNING',
          related_complaint_id: complaint.complaint_id,
          link: '/department-officer/tasks'
        });
      } catch (notifErr) {
        console.warn('Failed to notify assigned officer:', notifErr.message);
      }
    }

    const populatedComplaint = await Complaint.findById(complaint._id)
      .populate('user', 'full_name email mobile')
      .populate('assigned_to', 'full_name email role');

    res.status(200).json({
      success: true,
      message: 'Complaint assigned successfully',
      complaint: populatedComplaint
    });

    if (populatedComplaint?.assigned_to?.email) {
      sendEmail({
        to: populatedComplaint.assigned_to.email,
        subject: `[UrbanPulse AI] New Assignment: ${populatedComplaint.complaint_id}`,
        html: buildUrbanPulseEmail({
          title: 'New Complaint Assigned to You',
          referenceId: populatedComplaint.complaint_id,
          status: populatedComplaint.priority || 'Medium',
          greeting: `Hello ${populatedComplaint.assigned_to.full_name || 'Officer'},`,
          message: `Complaint "<strong>${populatedComplaint.title}</strong>" has been assigned to your department.`,
          details: [
            { label: 'Department', value: populatedComplaint.department },
            { label: 'Location', value: `${populatedComplaint.location}, ${populatedComplaint.zone}` }
          ],
          ctaText: 'Open Department Queue',
          ctaUrl: `${process.env.FRONTEND_URL || 'http://localhost:5173'}/department-officer/complaints`
        })
      }).catch(() => {});
    }
  } catch (error) {
    next(error);
  }
};

export const addComplaintRemark = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { remark } = req.body;

    if (!remark || !remark.trim()) {
      return res.status(400).json({ success: false, message: 'Remark cannot be empty' });
    }

    const complaint = await Complaint.findOne({
      $or: [{ _id: id.match(/^[0-9a-fA-F]{24}$/) ? id : null }, { complaint_id: id }]
    });

    if (!complaint) {
      return res.status(404).json({ success: false, message: 'Complaint not found' });
    }

    complaint.updates.push({
      text: remark.trim(),
      author: `${req.user.full_name} (${req.user.role})`,
      date: new Date()
    });

    await complaint.save();

    // Real-time notification: notify citizen when an officer/admin adds a remark
    try {
      const citizenId = complaint.user?._id || complaint.user;
      if (citizenId) {
        await createUserNotification(citizenId, {
          title: `New Remark on Complaint: ${complaint.complaint_id}`,
          message: `An update was posted by ${req.user.full_name}: "${remark.trim()}"`,
          type: 'INFO',
          related_complaint_id: complaint.complaint_id,
          link: `/citizen/complaints/${complaint.complaint_id}`
        });
      }
    } catch (notifErr) {
      console.warn('Failed to notify citizen on remark:', notifErr.message);
    }

    const populatedComplaint = await Complaint.findById(complaint._id)
      .populate('user', 'full_name email mobile')
      .populate('assigned_to', 'full_name email role');

    res.status(200).json({
      success: true,
      message: 'Remark added successfully',
      complaint: populatedComplaint
    });
  } catch (error) {
    next(error);
  }
};
