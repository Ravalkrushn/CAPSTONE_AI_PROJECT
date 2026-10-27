import { Complaint } from '../models/complaintModel.js';
import { User } from '../models/userModel.js';
import { Notification } from '../models/notificationModel.js';

export const createComplaint = async (req, res, next) => {
  try {
    const { title, category, description, city, zone, location, coordinates, priority } = req.body;
    
    if (!title || !category || !description || !location) {
      return res.status(400).json({ success: false, message: 'Missing required fields' });
    }

    const complaint = await Complaint.create({
      user: req.user._id,
      title: title.trim(),
      category: category.trim(),
      description: description.trim(),
      city: city || req.user.city || 'Ahmedabad',
      zone: zone || req.user.area || 'Central Zone',
      location: location.trim(),
      coordinates: coordinates || {},
      priority: priority || 'Medium',
      updates: [{
        text: 'Complaint submitted by citizen.',
        author: req.user.full_name || 'Citizen',
        status_change: 'Pending',
        date: new Date()
      }]
    });

    res.status(201).json({ success: true, complaint });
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
      if (req.user.area) {
        query.$or = [
          { department: new RegExp(req.user.area, 'i') },
          { assigned_to: req.user._id },
          { department: 'General / Unassigned' }
        ];
      }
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

    await Notification.create({
      user: complaint.user,
      title: `Complaint Status Updated: ${complaint.complaint_id}`,
      message: `Your complaint "${complaint.title}" status has been updated to "${status}". Note: ${note || 'No additional notes'}`,
      type: status === 'Resolved' ? 'SUCCESS' : 'INFO',
      is_read: false
    });

    const populatedComplaint = await Complaint.findById(complaint._id)
      .populate('user', 'full_name email mobile')
      .populate('assigned_to', 'full_name email role');

    res.status(200).json({
      success: true,
      message: 'Complaint status updated successfully',
      complaint: populatedComplaint
    });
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

    await Notification.create({
      user: complaint.user,
      title: `Department Assigned: ${complaint.complaint_id}`,
      message: `Your complaint "${complaint.title}" has been assigned to "${deptName}".`,
      type: 'INFO',
      is_read: false
    });

    if (assignedOfficer) {
      await Notification.create({
        user: assignedOfficer._id,
        title: `New Complaint Assignment: ${complaint.complaint_id}`,
        message: `You have been assigned to handle complaint "${complaint.title}". Priority: ${complaint.priority}`,
        type: 'WARNING',
        is_read: false
      });
    }

    const populatedComplaint = await Complaint.findById(complaint._id)
      .populate('user', 'full_name email mobile')
      .populate('assigned_to', 'full_name email role');

    res.status(200).json({
      success: true,
      message: 'Complaint assigned successfully',
      complaint: populatedComplaint
    });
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
