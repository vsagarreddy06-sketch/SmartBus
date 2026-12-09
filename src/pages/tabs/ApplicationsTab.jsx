import React, { useState } from 'react';
import { ClipboardList, CheckCircle2, XCircle, Clock, Bus, Navigation, MapPin, User, Phone, FileText, ChevronDown, ChevronUp, Shield } from 'lucide-react';

export function ApplicationsTab({ applications, buses, routes, onApprove, onReject }) {
  const [filterStatus, setFilterStatus] = useState('ALL');
  const [expandedId, setExpandedId] = useState(null);
  const [approveModal, setApproveModal] = useState(null); // application object
  const [rejectModal, setRejectModal] = useState(null);
  const [approveForm, setApproveForm] = useState({ assignedBusId: buses[0]?.id || '', assignedRouteId: routes[0]?.id || '', assignedPickupStop: '' });
  const [rejectReason, setRejectReason] = useState('');

  const filtered = filterStatus === 'ALL' ? applications : applications.filter(a => a.status === filterStatus);
  const counts = { ALL: applications.length, PENDING: applications.filter(a => a.status === 'PENDING').length, APPROVED: applications.filter(a => a.status === 'APPROVED').length, REJECTED: applications.filter(a => a.status === 'REJECTED').length };

  const handleApproveSubmit = (e) => {
    e.preventDefault();
    onApprove(approveModal.id, approveForm);
    setApproveModal(null);
    setApproveForm({ assignedBusId: buses[0]?.id || '', assignedRouteId: routes[0]?.id || '', assignedPickupStop: '' });
  };

  const handleRejectSubmit = (e) => {
    e.preventDefault();
    onReject(rejectModal.id, rejectReason);
    setRejectModal(null);
    setRejectReason('');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* Stats Bar */}
      <div className="grid-4" style={{ gap: '12px' }}>
        {[['ALL', '#06b6d4', 'Total Applications'], ['PENDING', '#f59e0b', 'Pending Review'], ['APPROVED', '#10b981', 'Approved'], ['REJECTED', '#ef4444', 'Rejected']].map(([status, color, label]) => (
          <button key={status} onClick={() => setFilterStatus(status)} style={{ background: filterStatus === status ? `${color}22` : 'var(--bg-card)', border: `2px solid ${filterStatus === status ? color : 'var(--border-light)'}`, borderRadius: 'var(--radius-md)', padding: '14px', cursor: 'pointer', textAlign: 'left', transition: 'all 0.2s' }}>
            <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginBottom: '4px' }}>{label}</div>
            <div style={{ fontSize: '1.8rem', fontWeight: 800, color }}>{counts[status]}</div>
          </button>
        ))}
      </div>

      {/* Applications List */}
      <div className="card">
        <div className="card-header">
          <div className="card-title"><ClipboardList size={20} color="var(--accent-cyan)" /> Transport Applications — {filterStatus}</div>
        </div>

        {filtered.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-dim)' }}>
            <ClipboardList size={40} color="var(--border-light)" style={{ marginBottom: '12px' }} />
            <p>No applications found for this filter.</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {filtered.map(app => {
              const isExpanded = expandedId === app.id;
              const statusColor = app.status === 'PENDING' ? '#f59e0b' : app.status === 'APPROVED' ? '#10b981' : '#ef4444';
              return (
                <div key={app.id} style={{ border: `1px solid ${statusColor}44`, borderRadius: 'var(--radius-md)', overflow: 'hidden' }}>
                  {/* Header Row */}
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 18px', background: `${statusColor}11`, cursor: 'pointer', flexWrap: 'wrap', gap: '10px' }} onClick={() => setExpandedId(isExpanded ? null : app.id)}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                      <div style={{ width: '40px', height: '40px', borderRadius: '10px', background: `${statusColor}22`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <User size={20} color={statusColor} />
                      </div>
                      <div>
                        <div style={{ fontWeight: 700, fontSize: '1rem' }}>{app.studentName}</div>
                        <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{app.rollNumber} • {app.department} • {app.year}</div>
                      </div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <div style={{ textAlign: 'right', fontSize: '0.8rem', color: 'var(--text-dim)' }}>
                        <div>Submitted: {new Date(app.submittedAt).toLocaleDateString()}</div>
                        <div style={{ color: 'var(--accent-gold)' }}>Stop: {app.boardingStop}</div>
                      </div>
                      <span style={{ padding: '4px 12px', borderRadius: 'var(--radius-full)', fontSize: '0.75rem', fontWeight: 700, background: `${statusColor}22`, color: statusColor, border: `1px solid ${statusColor}55` }}>
                        {app.status}
                      </span>
                      {isExpanded ? <ChevronUp size={18} color="var(--text-dim)" /> : <ChevronDown size={18} color="var(--text-dim)" />}
                    </div>
                  </div>

                  {/* Expanded Details */}
                  {isExpanded && (
                    <div style={{ padding: '16px 18px', background: 'rgba(7,15,30,0.6)', borderTop: '1px solid var(--border-light)' }}>
                      <div className="grid-2" style={{ gap: '16px', marginBottom: '14px' }}>
                        <div style={{ fontSize: '0.85rem', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                          <div><span style={{ color: 'var(--text-dim)' }}>Preferred Route:</span> <strong style={{ color: 'var(--accent-cyan)' }}>{app.preferredRouteName}</strong></div>
                          <div><span style={{ color: 'var(--text-dim)' }}>Boarding Stop:</span> <strong>{app.boardingStop}</strong></div>
                          <div><span style={{ color: 'var(--text-dim)' }}>Parent Mobile:</span> <strong>{app.parentMobile}</strong></div>
                          <div><span style={{ color: 'var(--text-dim)' }}>Emergency Contact:</span> <strong>{app.emergencyContact}</strong></div>
                        </div>
                        <div style={{ fontSize: '0.85rem', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                          {app.remarks && <div><span style={{ color: 'var(--text-dim)' }}>Remarks:</span> <em style={{ color: '#94a3b8' }}>"{app.remarks}"</em></div>}
                          {app.status === 'APPROVED' && (
                            <>
                              <div><span style={{ color: 'var(--text-dim)' }}>Assigned Bus:</span> <strong style={{ color: '#34d399' }}>{app.assignedBusName}</strong></div>
                              <div><span style={{ color: 'var(--text-dim)' }}>Pass Number:</span> <strong style={{ color: 'var(--accent-cyan)', fontFamily: 'monospace' }}>{app.generatedPassNumber}</strong></div>
                            </>
                          )}
                          {app.status === 'REJECTED' && (
                            <div style={{ padding: '8px 12px', background: 'rgba(239,68,68,0.1)', borderRadius: '8px', border: '1px solid rgba(239,68,68,0.3)', color: '#f87171', fontSize: '0.82rem' }}>
                              <strong>Rejection Reason:</strong> {app.rejectionReason}
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Action Buttons — PENDING only */}
                      {app.status === 'PENDING' && (
                        <div style={{ display: 'flex', gap: '10px', paddingTop: '12px', borderTop: '1px solid var(--border-light)' }}>
                          <button className="btn btn-success" style={{ padding: '8px 20px' }} onClick={() => { setApproveModal(app); setApproveForm({ assignedBusId: buses[0]?.id || '', assignedRouteId: app.preferredRouteId || routes[0]?.id, assignedPickupStop: app.boardingStop }); }}>
                            <CheckCircle2 size={16} /> Approve & Issue Pass
                          </button>
                          <button className="btn btn-danger" style={{ padding: '8px 20px' }} onClick={() => setRejectModal(app)}>
                            <XCircle size={16} /> Reject Application
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* APPROVE MODAL */}
      {approveModal && (
        <div className="modal-overlay" onClick={() => setApproveModal(null)}>
          <div className="modal-content" onClick={e => e.stopPropagation()} style={{ maxWidth: '520px' }}>
            <h3 style={{ fontSize: '1.2rem', marginBottom: '4px' }}>Approve Transport Application</h3>
            <p style={{ fontSize: '0.82rem', color: 'var(--text-dim)', marginBottom: '16px' }}>
              Student: <strong>{approveModal.studentName}</strong> ({approveModal.rollNumber}) — System will auto-generate a Digital Transport Pass.
            </p>
            <form onSubmit={handleApproveSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div className="input-group">
                <label className="input-label">Assign Bus</label>
                <select value={approveForm.assignedBusId} onChange={e => setApproveForm({ ...approveForm, assignedBusId: e.target.value })} className="form-select">
                  {buses.map(b => <option key={b.id} value={b.id}>{b.name} ({b.assignedStudentsCount}/{b.capacity} seats)</option>)}
                </select>
              </div>
              <div className="input-group">
                <label className="input-label">Assign Route</label>
                <select value={approveForm.assignedRouteId} onChange={e => setApproveForm({ ...approveForm, assignedRouteId: e.target.value })} className="form-select">
                  {routes.map(r => <option key={r.id} value={r.id}>{r.name}</option>)}
                </select>
              </div>
              <div className="input-group">
                <label className="input-label">Assigned Boarding Stop</label>
                <input type="text" required value={approveForm.assignedPickupStop} onChange={e => setApproveForm({ ...approveForm, assignedPickupStop: e.target.value })} className="form-input" placeholder="e.g. Kovur Main Center" />
              </div>
              <div style={{ padding: '10px 14px', background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.3)', borderRadius: '8px', fontSize: '0.82rem', color: '#34d399', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Shield size={16} /> System will auto-generate unique Pass Number + QR Code upon approval.
              </div>
              <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
                <button type="button" className="btn btn-secondary" onClick={() => setApproveModal(null)}>Cancel</button>
                <button type="submit" className="btn btn-success">Approve & Issue Pass</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* REJECT MODAL */}
      {rejectModal && (
        <div className="modal-overlay" onClick={() => setRejectModal(null)}>
          <div className="modal-content" onClick={e => e.stopPropagation()} style={{ maxWidth: '450px' }}>
            <h3 style={{ fontSize: '1.2rem', marginBottom: '16px' }}>Reject Application — {rejectModal.studentName}</h3>
            <form onSubmit={handleRejectSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div className="input-group">
                <label className="input-label">Rejection Reason (required)</label>
                <textarea required rows="4" value={rejectReason} onChange={e => setRejectReason(e.target.value)} placeholder="e.g. Bus at full capacity. Please reapply next semester..." className="form-textarea" />
              </div>
              <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
                <button type="button" className="btn btn-secondary" onClick={() => setRejectModal(null)}>Cancel</button>
                <button type="submit" className="btn btn-danger">Reject Application</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
