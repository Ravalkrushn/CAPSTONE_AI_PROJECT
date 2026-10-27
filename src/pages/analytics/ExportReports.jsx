import React, { useState } from 'react';
import { FileText, Download, Play, CheckCircle2, FileJson, FileSpreadsheet } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function ExportReports() {
  const [reportType, setReportType] = useState('City Analytics');
  const [format, setFormat] = useState('CSV');
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedFile, setGeneratedFile] = useState(null);

  const handleGenerate = (e) => {
    e.preventDefault();
    setIsGenerating(true);
    setGeneratedFile(null);
    
    // Simulate generation time
    setTimeout(() => {
      setIsGenerating(false);
      setGeneratedFile(`urbanpulse_${reportType.toLowerCase().replace(' ', '_')}_2026-10-09.${format.toLowerCase()}`);
    }, 1500);
  };

  return (
    <div>
      <div className="breadcrumb">
        <Link to="/admin/dashboard" className="breadcrumb-link">Admin</Link> / 
        <span style={{ color: 'var(--text-muted)' }}> Analytics & Reports</span> / 
        <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}> Export Reports</span>
      </div>

      <div className="page-header">
        <div>
          <h1 className="page-title">Export Reports</h1>
          <p className="page-subtitle">Generate and download customized reports based on UrbanPulse AI data.</p>
        </div>
      </div>

      <div className="dashboard-grid" style={{ gridTemplateColumns: 'repeat(12, 1fr)', gap: '2rem' }}>
        
        {/* Report Builder Form */}
        <div className="col-span-7 dashboard-panel">
          <div className="panel-header">
            <h3 className="panel-title">Report Builder</h3>
          </div>
          <div className="panel-content">
            <form onSubmit={handleGenerate}>
              <div className="form-group">
                <label className="form-label">Report Type</label>
                <select className="form-select" value={reportType} onChange={(e) => setReportType(e.target.value)}>
                  <option>City Analytics</option>
                  <option>Risk Analysis</option>
                  <option>Prediction Report</option>
                  <option>Department Report</option>
                  <option>Complaint Report</option>
                  <option>Alert Report</option>
                </select>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="form-group">
                  <label className="form-label">Date Range</label>
                  <select className="form-select">
                    <option>Last 7 Days</option>
                    <option>Last 30 Days</option>
                    <option>Last 90 Days</option>
                    <option>Custom Range</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Zone</label>
                  <select className="form-select">
                    <option>All Zones</option>
                    <option>Downtown</option>
                    <option>East Side</option>
                  </select>
                </div>
              </div>

              {['Complaint Report', 'Alert Report'].includes(reportType) && (
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  <div className="form-group">
                    <label className="form-label">Severity</label>
                    <select className="form-select">
                      <option>All Severities</option>
                      <option>Critical Only</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Status</label>
                    <select className="form-select">
                      <option>All Statuses</option>
                      <option>Open / Unresolved</option>
                    </select>
                  </div>
                </div>
              )}

              <div className="form-group">
                <label className="form-label">Export Format</label>
                <div style={{ display: 'flex', gap: '1rem' }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: 'var(--bg-secondary)', padding: '0.5rem 1rem', borderRadius: '0.25rem', border: '1px solid var(--border-color)', cursor: 'pointer' }}>
                    <input type="radio" name="format" value="CSV" checked={format === 'CSV'} onChange={() => setFormat('CSV')} />
                    <FileJson size={16} className="text-muted"/> CSV
                  </label>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: 'var(--bg-secondary)', padding: '0.5rem 1rem', borderRadius: '0.25rem', border: '1px solid var(--border-color)', cursor: 'pointer' }}>
                    <input type="radio" name="format" value="PDF" checked={format === 'PDF'} onChange={() => setFormat('PDF')} />
                    <FileText size={16} className="text-danger"/> PDF
                  </label>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: 'var(--bg-secondary)', padding: '0.5rem 1rem', borderRadius: '0.25rem', border: '1px solid var(--border-color)', cursor: 'pointer' }}>
                    <input type="radio" name="format" value="XLSX" checked={format === 'XLSX'} onChange={() => setFormat('XLSX')} />
                    <FileSpreadsheet size={16} className="text-success"/> Excel
                  </label>
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Report Options</label>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', fontSize: '0.875rem' }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}><input type="checkbox" defaultChecked /> Include summary metrics</label>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}><input type="checkbox" defaultChecked /> Include detailed records</label>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}><input type="checkbox" defaultChecked disabled={format === 'CSV'} /> Include charts (PDF only)</label>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '1rem', marginTop: '2rem' }}>
                <button type="button" className="btn btn-secondary" style={{ flex: 1 }}>Preview Data</button>
                <button type="submit" className="btn btn-primary" style={{ flex: 1 }} disabled={isGenerating}>
                  {isGenerating ? 'Generating...' : <><Play size={16} /> Generate Report</>}
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* Report Preview */}
        <div className="col-span-5">
          <div className="dashboard-panel" style={{ position: 'sticky', top: '1rem' }}>
            <div className="panel-header">
              <h3 className="panel-title">Report Summary</h3>
            </div>
            <div className="panel-content">
              <div style={{ background: 'var(--bg-secondary)', padding: '1rem', borderRadius: '0.5rem', marginBottom: '1.5rem' }}>
                <h4 style={{ margin: '0 0 0.5rem 0', color: 'var(--text-primary)' }}>{reportType}</h4>
                <div style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>
                  <div><strong>Date Range:</strong> Last 7 Days</div>
                  <div><strong>Zone:</strong> All Zones</div>
                  <div><strong>Format:</strong> {format}</div>
                </div>
              </div>

              {generatedFile ? (
                <div style={{ textAlign: 'center', padding: '2rem 1rem' }}>
                  <CheckCircle2 size={48} className="text-success" style={{ margin: '0 auto 1rem auto' }} />
                  <h3 style={{ margin: '0 0 0.5rem 0' }}>Report Ready</h3>
                  <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', marginBottom: '1.5rem', wordBreak: 'break-all' }}>
                    {generatedFile}
                  </p>
                  <button className="btn btn-primary" style={{ width: '100%', justifyContent: 'center' }} onClick={() => alert('Download triggered!')}>
                    <Download size={16} /> Download File
                  </button>
                </div>
              ) : (
                <div style={{ textAlign: 'center', padding: '3rem 1rem', color: 'var(--text-muted)' }}>
                  <FileText size={48} style={{ margin: '0 auto 1rem auto', opacity: 0.2 }} />
                  <p style={{ margin: 0 }}>Configure options and click Generate to prepare your report.</p>
                </div>
              )}
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
