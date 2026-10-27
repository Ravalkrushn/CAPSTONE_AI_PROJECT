import React, { useState } from 'react';
import { Upload, MapPin, CheckCircle, ArrowLeft, Loader2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { MapContainer, TileLayer, Marker, useMapEvents } from 'react-leaflet';
import Swal from 'sweetalert2';
import api from '../../services/api';

function LocationSelector({ position, setPosition }) {
  useMapEvents({
    click(e) {
      setPosition(e.latlng);
    },
  });
  return position === null ? null : <Marker position={position} />;
}

export default function ReportIssue() {
  const navigate = useNavigate();
  const [position, setPosition] = useState(null);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    category: '',
    description: '',
    city: '',
    zone: '',
    location: ''
  });
  const [isSuccess, setIsSuccess] = useState(false);
  const [complaintId, setComplaintId] = useState('');

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleUseCurrentLocation = () => {
    if (!navigator.geolocation) {
      Swal.fire('Error', 'Geolocation is not supported by your browser.', 'error');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setPosition({ lat: pos.coords.latitude, lng: pos.coords.longitude });
      },
      (err) => {
        Swal.fire('Location Access Denied', 'Unable to retrieve your location. Please select it manually on the map.', 'warning');
      }
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!position) {
      Swal.fire('Location Required', 'Please select a location on the map.', 'warning');
      return;
    }

    setLoading(true);
    try {
      const payload = {
        ...formData,
        coordinates: position
      };
      const response = await api.post('/complaints', payload);
      
      if (response.data.success) {
        setIsSuccess(true);
        setComplaintId(response.data.complaint.complaint_id);
      }
    } catch (error) {
      Swal.fire('Submission Failed', error.response?.data?.message || 'Failed to submit complaint. Please try again.', 'error');
    } finally {
      setLoading(false);
    }
  };

  if (isSuccess) {
    return (
      <div className="dashboard-container" style={{ maxWidth: '600px', margin: '4rem auto', textAlign: 'center' }}>
        <div className="dashboard-panel p-8" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1.5rem' }}>
          <CheckCircle size={64} className="text-accent-success" />
          <h2 style={{ fontSize: '1.5rem', margin: 0 }}>Issue Reported Successfully!</h2>
          <p style={{ color: 'var(--text-secondary)', margin: 0 }}>
            Thank you for bringing this to our attention. Your complaint reference ID is:
          </p>
          <div style={{ background: 'var(--bg-secondary)', padding: '1rem 2rem', borderRadius: '0.5rem', fontSize: '1.5rem', fontWeight: 'bold', letterSpacing: '2px', border: '1px dashed var(--border-color)' }}>
            {complaintId}
          </div>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>
            You can track the status of your complaint in your dashboard.
          </p>
          <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
            <button className="btn btn-secondary" onClick={() => {
              setIsSuccess(false);
              setFormData({ title: '', category: '', description: '', city: '', zone: '', location: '' });
              setPosition(null);
            }}>Report Another Issue</button>
            <button className="btn btn-primary" onClick={() => navigate('/citizen/complaints')}>View My Complaints</button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard-container" style={{ maxWidth: '800px', margin: '0 auto' }}>
      <div className="breadcrumb" style={{ marginBottom: '1rem' }}>
        <button className="btn btn-secondary" style={{ padding: '0.25rem 0.5rem' }} onClick={() => navigate('/citizen/dashboard')}>
          <ArrowLeft size={16} /> Back to Dashboard
        </button>
      </div>

      <div className="page-header" style={{ marginBottom: '2rem' }}>
        <h1 className="page-title">Report a Civic Issue</h1>
        <p className="page-subtitle">Help us improve the city by reporting local infrastructure and public-service problems.</p>
      </div>

      <div className="dashboard-panel p-6">
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          
          <div className="form-group" style={{ margin: 0 }}>
            <label className="form-label" style={{ fontWeight: 600 }}>Issue Category <span className="text-accent-danger">*</span></label>
            <select className="form-select" name="category" value={formData.category} onChange={handleChange} required disabled={loading}>
              <option value="">Select a category</option>
              <option value="Pothole / Damaged Road">Pothole / Damaged Road</option>
              <option value="Garbage / Waste">Garbage / Waste</option>
              <option value="Streetlight Not Working">Streetlight Not Working</option>
              <option value="Water Leakage">Water Leakage</option>
              <option value="Drainage / Sewerage">Drainage / Sewerage</option>
              <option value="Water Supply Issue">Water Supply Issue</option>
              <option value="Traffic Signal Issue">Traffic Signal Issue</option>
              <option value="Other">Other</option>
            </select>
          </div>

          <div className="form-group" style={{ margin: 0 }}>
            <label className="form-label" style={{ fontWeight: 600 }}>Issue Title <span className="text-accent-danger">*</span></label>
            <input type="text" name="title" value={formData.title} onChange={handleChange} className="form-input" placeholder="e.g. Large pothole on main street" required disabled={loading} />
          </div>

          <div className="form-group" style={{ margin: 0 }}>
            <label className="form-label" style={{ fontWeight: 600 }}>Description <span className="text-accent-danger">*</span></label>
            <textarea name="description" value={formData.description} onChange={handleChange} className="form-input" rows="4" placeholder="Provide more details about the issue..." required disabled={loading}></textarea>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div className="form-group" style={{ margin: 0 }}>
              <label className="form-label" style={{ fontWeight: 600 }}>City</label>
              <input type="text" name="city" value={formData.city} onChange={handleChange} className="form-input" placeholder="e.g. Ahmedabad" disabled={loading} />
            </div>
            <div className="form-group" style={{ margin: 0 }}>
              <label className="form-label" style={{ fontWeight: 600 }}>Area / Zone</label>
              <input type="text" name="zone" value={formData.zone} onChange={handleChange} className="form-input" placeholder="e.g. West Zone" disabled={loading} />
            </div>
          </div>

          <div className="form-group" style={{ margin: 0 }}>
            <label className="form-label" style={{ fontWeight: 600 }}>Exact Location / Address <span className="text-accent-danger">*</span></label>
            <input type="text" name="location" value={formData.location} onChange={handleChange} className="form-input" placeholder="e.g. 123 Main St near Post Office" required disabled={loading} />
          </div>

          <div className="form-group" style={{ margin: 0 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
              <label className="form-label" style={{ fontWeight: 600, margin: 0 }}>Map Location <span className="text-accent-danger">*</span></label>
              <button type="button" className="btn btn-secondary" style={{ padding: '0.2rem 0.5rem', fontSize: '0.75rem' }} onClick={handleUseCurrentLocation} disabled={loading}>
                <MapPin size={12} /> Use My Current Location
              </button>
            </div>
            <div style={{ height: '300px', width: '100%', borderRadius: '0.5rem', overflow: 'hidden', border: '1px solid var(--border-color)' }}>
              <MapContainer center={[23.0225, 72.5714]} zoom={12} style={{ height: '100%', width: '100%' }} zoomControl={true}>
                <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                <LocationSelector position={position} setPosition={setPosition} />
              </MapContainer>
            </div>
            {!position && <p style={{ fontSize: '0.8rem', color: 'var(--accent-warning)', marginTop: '0.5rem' }}>Please select a location on the map.</p>}
            {position && <p style={{ fontSize: '0.8rem', color: 'var(--accent-success)', marginTop: '0.5rem' }}><CheckCircle size={12} style={{display:'inline'}}/> Location selected.</p>}
          </div>

          <div className="form-group" style={{ margin: 0 }}>
            <label className="form-label" style={{ fontWeight: 600 }}>Upload Photo (Optional)</label>
            <div style={{ border: '2px dashed var(--border-color)', padding: '2rem', textAlign: 'center', borderRadius: '0.5rem', cursor: 'pointer', background: 'var(--bg-secondary)' }}>
              <Upload size={32} className="text-muted" style={{ margin: '0 auto 1rem' }} />
              <p style={{ margin: 0, color: 'var(--text-secondary)' }}>Click or drag photo to upload</p>
              <p style={{ margin: 0, fontSize: '0.75rem', color: 'var(--text-muted)' }}>JPG, PNG up to 5MB</p>
            </div>
          </div>

          <hr style={{ border: 0, borderTop: '1px solid var(--border-color)', margin: '0.5rem 0' }} />

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem' }}>
            <button type="button" className="btn btn-secondary" onClick={() => navigate('/citizen/dashboard')} disabled={loading}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={loading || !position}>
              {loading ? <Loader2 size={18} className="animate-spin" /> : <CheckCircle size={18} />} 
              {loading ? 'Submitting...' : 'Submit Complaint'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
