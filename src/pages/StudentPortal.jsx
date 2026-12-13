import React, { useEffect, useState } from 'react';
import { Bus, MapPin, Clock, ShieldCheck, Bell, User, Phone, Navigation, CheckCircle2, AlertTriangle, QrCode, Lock, Edit3, Printer, FileText, Check, History, Send } from 'lucide-react';
import { MapView } from '../components/MapView';
import { DigitalPassModal } from '../components/DigitalPassModal';
import { getStudentPhoto, femaleStudentPhotoFallback } from '../utils/studentPhoto';

const fallbackStudentPhoto = femaleStudentPhotoFallback;

export function StudentPortal({
  students,
  buses,
  routes,
  notifications,
  verifications,
  activeStudentId,
  setActiveStudentId,
  currentUser,
  collegeInfo,
  onUpdateProfile,
  onSubTabChange,
  activeSubTab = 'dashboard',
}) {
  // Resolve the current student:
  // - If activeStudentId is set, find that student in the (already-privacy-filtered) list.
  // - Otherwise fall back to the first record.
  const currentStudent = students.find((s) => s.id === activeStudentId) || students[0];

  // If currentStudent is undefined (e.g., filter returned nothing), show loading state.
  if (!currentStudent) {
    return (
      <div style={{ maxWidth: '600px', margin: '80px auto', textAlign: 'center', padding: '40px 24px' }}>
        <div style={{ width: '60px', height: '60px', borderRadius: '50%', background: 'rgba(6,182,212,0.15)', border: '2px solid var(--border-cyan)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px auto' }}>
          <User size={28} color="var(--accent-cyan)" />
        </div>
        <h3 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: '8px' }}>Loading Your Student Profile…</h3>
        <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
          Please wait while your account data is being loaded, or sign in again if this persists.
        </p>
      </div>
    );
  }

  const assignedBus = buses.find((b) => b.id === currentStudent.assignedBusId) || buses[0];
  const assignedRoute = routes.find((r) => r.id === assignedBus?.routeId) || routes[0];

  const [showPassModal, setShowPassModal] = useState(activeSubTab === 'digital-pass');
  const [showEditProfileModal, setShowEditProfileModal] = useState(activeSubTab === 'profile');
  const [showChangePasswordModal, setShowChangePasswordModal] = useState(false);
  const [applyForm, setApplyForm] = useState({ preferredRouteId: routes[0]?.id || '', boardingStop: '', parentMobile: '', remarks: '' });
  const [applySubmitted, setApplySubmitted] = useState(false);

  // Profile Form State
  const [profileForm, setProfileForm] = useState({
    phone: currentStudent.phone,
    email: currentStudent.email,
    emergencyContact: currentStudent.emergencyContact,
  });

  // Password Form State
  const [passwordForm, setPasswordForm] = useState({ oldPassword: '', newPassword: '', confirmPassword: '' });
  const [passwordMsg, setPasswordMsg] = useState('');

  useEffect(() => {
    setShowPassModal(activeSubTab === 'digital-pass');
    setShowEditProfileModal(activeSubTab === 'profile');

    const sectionIds = {
      dashboard: 'student-overview',
      'track-bus': 'student-live-map',
      'apply-transport': 'student-application',
      'transport-history': 'student-history',
      notifications: 'student-notifications',
    };
    const section = document.getElementById(sectionIds[activeSubTab]);
    section?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [activeSubTab]);

  const closePassModal = () => {
    setShowPassModal(false);
    if (activeSubTab === 'digital-pass') onSubTabChange?.('dashboard');
  };

  const closeEditProfileModal = () => {
    setShowEditProfileModal(false);
    if (activeSubTab === 'profile') onSubTabChange?.('dashboard');
  };

  const studentNotifications = notifications.filter(
    (n) => n.targetRoute === 'ALL' || n.targetRoute === assignedRoute?.id
  );

  const studentVerifications = verifications.filter(
    (v) => v.rollNumber === currentStudent.rollNumber || v.studentId === currentStudent.id
  );

  const handleSaveProfile = (e) => {
    e.preventDefault();
    onUpdateProfile(currentStudent.id, profileForm);
    closeEditProfileModal();
    alert('Profile information updated successfully!');
  };

  const handleApplySubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/applications', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${window.sessionStorage.getItem('gist-smartbus-token') || ''}`,
        },
        body: JSON.stringify({
          preferredRouteId: applyForm.preferredRouteId,
          boardingStop: applyForm.boardingStop,
          parentMobile: applyForm.parentMobile,
          remarks: applyForm.remarks,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Unable to submit the application.');
      setApplySubmitted(true);
      setPasswordMsg('');
      alert('Transport Application submitted successfully! Your request has been queued for GIST Transport Desk review.');
    } catch (error) {
      alert(error instanceof Error ? error.message : 'Unable to submit the transport application.');
    }
  };

  const handleChangePasswordSubmit = async (e) => {
    e.preventDefault();
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setPasswordMsg('New passwords do not match!');
      return;
    }
    if (passwordForm.newPassword.length < 6) {
      setPasswordMsg('Password must be at least 6 characters long.');
      return;
    }
    try {
      const res = await fetch('/api/auth/change-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${window.sessionStorage.getItem('gist-smartbus-token') || ''}`,
        },
        body: JSON.stringify({
          oldPassword: passwordForm.oldPassword,
          newPassword: passwordForm.newPassword,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Unable to change password.');
      alert('Password updated successfully!');
      setShowChangePasswordModal(false);
      setPasswordForm({ oldPassword: '', newPassword: '', confirmPassword: '' });
      setPasswordMsg('');
    } catch (error) {
      setPasswordMsg(error instanceof Error ? error.message : 'Unable to change password.');
    }
  };

  return (
    <div id="student-overview" className="page-shell" style={{ maxWidth: '1240px' }}>
      {/* Account selector — ADMIN ONLY. Normal students never see this.
           In student role, the students[] array already contains only their own record. */}
      {currentUser && (currentUser.role || '').toLowerCase() === 'admin' && (
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            background: 'var(--bg-card)',
            padding: '12px 20px',
            borderRadius: 'var(--radius-md)',
            border: '1px solid rgba(245,158,11,0.3)',
            marginBottom: '24px',
            flexWrap: 'wrap',
            gap: '12px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span style={{ fontSize: '0.75rem', color: 'var(--accent-gold)', fontWeight: 700, textTransform: 'uppercase' }}>Admin View — Student Selector:</span>
            <select
              value={currentStudent?.id || ''}
              onChange={(e) => setActiveStudentId(e.target.value)}
              className="form-select"
              style={{ width: 'auto', padding: '6px 12px', fontSize: '0.85rem' }}
              aria-label="Admin: switch active student account"
            >
              {students.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} ({s.rollNumber} - {s.hasTransportRegistration ? s.pickupStop : 'Unregistered'})
                </option>
              ))}
            </select>
          </div>

          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <button className="btn btn-secondary" style={{ padding: '6px 12px', fontSize: '0.82rem' }} onClick={() => setShowEditProfileModal(true)}>
              <Edit3 size={15} /> Edit Profile
            </button>
            <button className="btn btn-secondary" style={{ padding: '6px 12px', fontSize: '0.82rem' }} onClick={() => setShowChangePasswordModal(true)}>
              <Lock size={15} /> Change Password
            </button>
            <button className="btn btn-primary" style={{ padding: '6px 12px', fontSize: '0.82rem' }} onClick={() => setShowPassModal(true)}>
              <QrCode size={15} /> View Digital Pass
            </button>
          </div>
        </div>
      )}

      {/* Action buttons for the authenticated student (non-admin) */}
      {currentUser && (currentUser.role || '').toLowerCase() !== 'admin' && (
        <div
          style={{
            display: 'flex',
            justifyContent: 'flex-end',
            alignItems: 'center',
            background: 'var(--bg-card)',
            padding: '12px 20px',
            borderRadius: 'var(--radius-md)',
            border: '1px solid var(--border-light)',
            marginBottom: '24px',
            flexWrap: 'wrap',
            gap: '8px',
          }}
        >
          <button className="btn btn-secondary" style={{ padding: '6px 12px', fontSize: '0.82rem' }} onClick={() => setShowEditProfileModal(true)}>
            <Edit3 size={15} /> Edit Profile
          </button>
          <button className="btn btn-secondary" style={{ padding: '6px 12px', fontSize: '0.82rem' }} onClick={() => setShowChangePasswordModal(true)}>
            <Lock size={15} /> Change Password
          </button>
          <button className="btn btn-primary" style={{ padding: '6px 12px', fontSize: '0.82rem' }} onClick={() => setShowPassModal(true)}>
            <QrCode size={15} /> View Digital Pass
          </button>
        </div>
      )}

      {/* Student Welcome Header Card */}
      <div
        className="card"
        style={{
          background: 'var(--bg-card)',
          border: '1px solid var(--border-cyan)',
          padding: '24px',
          marginBottom: '24px',
        }}
      >
        <div style={{ display: 'flex', gap: '20px', alignItems: 'flex-start', flexWrap: 'wrap' }}>
          <img
            src={getStudentPhoto(currentStudent)}
            alt={currentStudent.name}
            onError={(event) => {
              const correctedPhoto = getStudentPhoto(currentStudent);
              if (event.currentTarget.src !== correctedPhoto && event.currentTarget.dataset.fallbackApplied !== 'true') {
                event.currentTarget.dataset.fallbackApplied = 'true';
                event.currentTarget.src = correctedPhoto;
              }
            }}
            style={{
              width: '90px',
              height: '100px',
              borderRadius: '14px',
              objectFit: 'cover',
              border: '2px solid var(--accent-cyan)',
              boxShadow: '0 4px 14px rgba(6, 182, 212, 0.3)',
            }}
          />

          <div style={{ flex: 1, minWidth: '240px' }}>
            <div className="badge badge-live" style={{ marginBottom: '6px', fontSize: '0.75rem' }}>
              GIST STUDENT TRANSPORT PORTAL
            </div>
            <h2 style={{ fontSize: '1.6rem', fontWeight: 800, color: 'var(--text-primary)' }}>Welcome, {currentStudent.name}</h2>
            <div style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginTop: '2px' }}>
              Roll Number: <strong style={{ color: 'var(--accent-gold)' }}>{currentStudent.rollNumber}</strong> • {currentStudent.department}
            </div>
            <div style={{ fontSize: '0.82rem', color: 'var(--text-dim)', marginTop: '4px' }}>
              Academic Year: {currentStudent.year} • {currentStudent.section || 'Section A'} • Email: {currentStudent.email}
            </div>
          </div>

          <div style={{ textAlign: 'right', background: 'var(--bg-muted)', padding: '14px 18px', borderRadius: '12px', border: '1px solid var(--border-light)' }}>
            <div style={{ fontSize: '0.78rem', color: 'var(--text-dim)' }}>Digital Pass Status</div>
            <div style={{ fontSize: '1.1rem', fontWeight: 800, color: currentStudent.passStatus === 'ACTIVE' ? 'var(--status-live)' : 'var(--status-maintenance)' }}>
              {currentStudent.passStatus}
            </div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '2px' }}>
              ID: {currentStudent.passNumber || 'N/A'}
            </div>
          </div>
        </div>
      </div>

      {/* Sub-Tab View Switching Logic */}
      {activeSubTab === 'apply-transport' ? (
        /* APPLY FOR TRANSPORT SUB-VIEW */
        <div id="student-application" className="card" style={{ maxWidth: '760px', margin: '0 auto' }}>
          <div className="card-header">
            <div className="card-title">
              <FileText size={20} color="var(--accent-cyan)" />
              Apply for GIST Bus Transport Pass
            </div>
          </div>

          {applySubmitted ? (
            <div style={{ textAlign: 'center', padding: '30px 10px' }}>
              <CheckCircle2 size={48} color="var(--status-live)" style={{ marginBottom: '12px' }} />
              <h3 style={{ fontSize: '1.2rem', color: 'var(--text-primary)', marginBottom: '6px' }}>Application Submitted Successfully!</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', marginBottom: '16px' }}>
                Your request is under review by the GIST Transport Control Desk. You will be notified once seat allocation is confirmed.
              </p>
              <button className="btn btn-secondary" onClick={() => setApplySubmitted(false)}>
                Submit Another Application
              </button>
            </div>
          ) : (
            <form onSubmit={handleApplySubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div className="input-group">
                <label className="input-label">Select Preferred Transport Route</label>
                <select
                  value={applyForm.preferredRouteId}
                  onChange={(e) => setApplyForm({ ...applyForm, preferredRouteId: e.target.value })}
                  className="form-select"
                >
                  {routes.map((r) => (
                    <option key={r.id} value={r.id}>{r.name}</option>
                  ))}
                </select>
              </div>

              <div className="input-group">
                <label className="input-label">Boarding Stop Location *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Kovur Main Center"
                  value={applyForm.boardingStop}
                  onChange={(e) => setApplyForm({ ...applyForm, boardingStop: e.target.value })}
                  className="form-input"
                />
              </div>

              <div className="input-group">
                <label className="input-label">Parent / Guardian Contact Number *</label>
                <input
                  type="text"
                  required
                  placeholder="+91 XXXXX XXXXX"
                  value={applyForm.parentMobile}
                  onChange={(e) => setApplyForm({ ...applyForm, parentMobile: e.target.value })}
                  className="form-input"
                />
              </div>

              <div className="input-group">
                <label className="input-label">Additional Remarks / Medical Notes (Optional)</label>
                <textarea
                  rows="3"
                  placeholder="Any special boarding requirements..."
                  value={applyForm.remarks}
                  onChange={(e) => setApplyForm({ ...applyForm, remarks: e.target.value })}
                  className="form-textarea"
                />
              </div>

              <button type="submit" className="btn btn-primary" style={{ padding: '12px' }}>
                <Send size={18} /> Submit Transport Application
              </button>
            </form>
          )}
        </div>
      ) : activeSubTab === 'transport-history' ? (
        /* TRANSPORT HISTORY LOGS SUB-VIEW */
        <div id="student-history" className="card">
          <div className="card-header">
            <div className="card-title">
              <History size={20} color="var(--accent-cyan)" />
              Your Complete Boarding Check History Logs
            </div>
          </div>

          <div className="responsive-table">
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.88rem', textAlign: 'left' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border-light)', color: 'var(--text-secondary)' }}>
                  <th style={{ padding: '12px' }}>Date & Time</th>
                  <th style={{ padding: '12px' }}>Bus Name</th>
                  <th style={{ padding: '12px' }}>Boarding Stop</th>
                  <th style={{ padding: '12px' }}>Verified By</th>
                  <th style={{ padding: '12px', textAlign: 'right' }}>Result Status</th>
                </tr>
              </thead>
              <tbody>
                {studentVerifications.length === 0 ? (
                  <tr>
                    <td colSpan={5} style={{ textAlign: 'center', padding: '32px', color: 'var(--text-dim)' }}>
                      No boarding check logs available.
                    </td>
                  </tr>
                ) : (
                  studentVerifications.map((v) => (
                    <tr key={v.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                      <td style={{ padding: '12px', color: 'var(--text-dim)' }}>
                        {new Date(v.verificationTime).toLocaleDateString()} {new Date(v.verificationTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </td>
                      <td style={{ padding: '12px', fontWeight: 700 }}>{v.busName}</td>
                      <td style={{ padding: '12px', color: 'var(--accent-gold)' }}>{v.boardingStop}</td>
                      <td style={{ padding: '12px' }}>{v.verifiedBy}</td>
                      <td style={{ padding: '12px', textAlign: 'right' }}>
                        <span className={`badge ${v.status === 'VALID' ? 'badge-live' : 'badge-maintenance'}`}>{v.status}</span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      ) : activeSubTab === 'notifications' ? (
        /* NOTIFICATIONS ALERTS FEED SUB-VIEW */
        <div id="student-notifications" className="card" style={{ maxWidth: '760px', margin: '0 auto' }}>
          <div className="card-header">
            <div className="card-title">
              <Bell size={20} color="var(--accent-gold)" />
              Route Transport Announcements & Alerts
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {studentNotifications.length === 0 ? (
              <div className="empty-state">
                <Bell className="empty-state-icon" size={36} />
                <div className="empty-state-title">No Notifications Yet</div>
                <div className="empty-state-desc">You are up to date on all transport route announcements.</div>
              </div>
            ) : (
              studentNotifications.map((n) => (
                <div
                  key={n.id}
                  style={{
                    padding: '14px 16px',
                    background: 'var(--bg-muted)',
                    borderRadius: '10px',
                    borderLeft: `4px solid ${n.type === 'WARNING' ? '#f59e0b' : '#06b6d4'}`,
                    borderTop: '1px solid var(--border-light)',
                    borderRight: '1px solid var(--border-light)',
                    borderBottom: '1px solid var(--border-light)',
                  }}
                >
                  <div style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--text-primary)' }}>{n.title}</div>
                  <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '4px', lineHeight: '1.5' }}>{n.message}</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-dim)', marginTop: '6px', textAlign: 'right' }}>
                    Author: {n.author || 'Transport Desk'}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      ) : (
        /* DEFAULT STUDENT DASHBOARD & TRACKING VIEW */
        <div className="grid-2" style={{ gap: '24px', marginBottom: '32px' }}>
          {/* Left Column: Live Bus Map & Color-Coded Route Timeline */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            {/* Live Map Box */}
            <div id="student-live-map" className="card" style={{ padding: '16px' }}>
              <div className="card-header">
                <div className="card-title">
                  <Navigation size={20} color="var(--accent-cyan)" />
                  Live Bus Location Map - {assignedBus?.name || 'College Transport'}
                </div>
                <span className={`badge ${assignedBus?.status === 'ON_TRIP' ? 'badge-live' : 'badge-stopped'}`}>
                  {assignedBus?.status === 'ON_TRIP' ? 'LIVE ON ROUTE' : assignedBus?.status || 'STOPPED'}
                </span>
              </div>
              <MapView buses={assignedBus ? [assignedBus] : buses} routes={assignedRoute ? [assignedRoute] : routes} selectedBusId={assignedBus?.id} height="420px" />
            </div>

            {/* Color-Coded Route Stop Timeline */}
            <div className="card">
              <div className="card-header">
                <div className="card-title">
                  <MapPin size={20} color="var(--accent-gold)" />
                  Route Stop Timeline ({assignedRoute?.stops.length || 0} Stops)
                </div>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                  Your Stop: <strong style={{ color: 'var(--accent-cyan)' }}>{currentStudent.pickupStop}</strong>
                </span>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginTop: '4px' }}>
                {assignedRoute?.stops.map((stop) => {
                  const isStudentStop = stop.name.toLowerCase().includes(currentStudent.pickupStop.toLowerCase());
                  const isCompleted = stop.status === 'COMPLETED';
                  const isCurrent = stop.status === 'CURRENT';

                  return (
                    <div
                      key={stop.id}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '14px',
                        padding: '10px 14px',
                        borderRadius: '8px',
                        background: isCurrent
                          ? 'rgba(6, 182, 212, 0.15)'
                          : isCompleted
                          ? 'rgba(16, 185, 129, 0.08)'
                          : 'var(--bg-muted)',
                        border: isCurrent
                          ? '1px solid var(--border-cyan)'
                          : isCompleted
                          ? '1px solid rgba(16, 185, 129, 0.2)'
                          : '1px solid var(--border-light)',
                      }}
                    >
                      {/* Status Circle */}
                      <div
                        style={{
                          width: '28px',
                          height: '28px',
                          borderRadius: '50%',
                          background: isCompleted ? '#10b981' : isCurrent ? 'var(--accent-cyan)' : '#475569',
                          color: isCompleted || isCurrent ? '#0d1a2d' : '#cbd5e1',
                          fontWeight: 800,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: '0.8rem',
                        }}
                      >
                        {stop.sequence}
                      </div>

                      <div style={{ flex: 1 }}>
                        <div style={{ fontSize: '0.92rem', fontWeight: 700, color: isCompleted ? 'var(--status-live)' : isCurrent ? 'var(--accent-cyan)' : 'var(--text-dim)' }}>
                          {stop.name} {isStudentStop && ' (Your Stop)'}
                        </div>
                        <div style={{ fontSize: '0.78rem', color: 'var(--text-dim)' }}>
                          Scheduled Pickup: {stop.time}
                        </div>
                      </div>

                      <span
                        style={{
                          fontSize: '0.72rem',
                          fontWeight: 700,
                          padding: '2px 8px',
                          borderRadius: '4px',
                          background: isCompleted ? 'rgba(16,185,129,0.2)' : isCurrent ? 'rgba(6,182,212,0.2)' : 'rgba(100,116,139,0.2)',
                          color: isCompleted ? 'var(--status-live)' : isCurrent ? 'var(--accent-cyan)' : 'var(--text-dim)',
                        }}
                      >
                        {isCompleted ? 'COMPLETED' : isCurrent ? 'BUS AT STOP' : 'UPCOMING'}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right Column: Assigned Transport Details & ETA */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            {/* ETA Highlight */}
            <div
              style={{
                background: 'linear-gradient(135deg, rgba(6, 182, 212, 0.2), rgba(2, 132, 199, 0.3))',
                border: '1px solid var(--border-cyan)',
                borderRadius: 'var(--radius-md)',
                padding: '20px',
                textAlign: 'center',
                boxShadow: '0 8px 24px rgba(6, 182, 212, 0.15)',
              }}
            >
              <div style={{ fontSize: '0.82rem', color: 'var(--accent-cyan)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                Estimated Arrival at GIST Campus
              </div>
              <div style={{ fontSize: '2.5rem', fontWeight: 800, color: 'var(--text-primary)', margin: '4px 0' }}>
                {assignedBus?.etaCollege || 'At Campus'}
              </div>
              <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                Speed: <strong>{assignedBus?.speed || 0} km/h</strong> • Status: {assignedBus?.status || 'STOPPED'}
              </div>
            </div>

            {/* Assigned Transport Card */}
            <div className="card">
              <div className="card-header">
                <div className="card-title">
                  <Bus size={20} color="var(--accent-cyan)" />
                  Assigned Bus Details
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '0.88rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '8px', borderBottom: '1px solid var(--border-light)' }}>
                  <span style={{ color: 'var(--text-dim)' }}>Assigned Bus:</span>
                  <span style={{ fontWeight: 700 }}>{assignedBus?.name}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '8px', borderBottom: '1px solid var(--border-light)' }}>
                  <span style={{ color: 'var(--text-dim)' }}>Vehicle Registration:</span>
                  <span style={{ fontWeight: 700, color: 'var(--accent-cyan)' }}>{assignedBus?.busNumber}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '8px', borderBottom: '1px solid var(--border-light)' }}>
                  <span style={{ color: 'var(--text-dim)' }}>Boarding Stop:</span>
                  <span style={{ fontWeight: 700, color: 'var(--accent-gold)' }}>{currentStudent.pickupStop}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '8px', borderBottom: '1px solid var(--border-light)' }}>
                  <span style={{ color: 'var(--text-dim)' }}>Destination:</span>
                  <span style={{ fontWeight: 700 }}>{currentStudent.destination || 'GIST Main Campus'}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ color: 'var(--text-dim)' }}>Driver Contact:</span>
                  <span style={{ fontWeight: 700, color: 'var(--status-live)' }}>{assignedBus?.driverName} ({assignedBus?.driverPhone})</span>
                </div>
              </div>
            </div>

            {/* Boarding History Snippet */}
            <div className="card">
              <div className="card-header">
                <div className="card-title">
                  <History size={20} color="var(--accent-cyan)" />
                  Recent Boarding Checks
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {studentVerifications.length === 0 ? (
                  <div style={{ fontSize: '0.85rem', color: 'var(--text-dim)' }}>No recent boarding scans logged.</div>
                ) : (
                  studentVerifications.slice(0, 3).map((v) => (
                    <div key={v.id} style={{ padding: '8px 12px', background: 'var(--bg-muted)', borderRadius: '8px', fontSize: '0.82rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div>
                        <div style={{ fontWeight: 700 }}>{v.busName}</div>
                        <div style={{ color: 'var(--text-dim)', fontSize: '0.75rem' }}>{v.boardingStop} • {v.verifiedBy}</div>
                      </div>
                      <span className="badge badge-live" style={{ fontSize: '0.7rem' }}>{v.status}</span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Digital Pass Modal */}
      <DigitalPassModal
        isOpen={showPassModal}
        onClose={closePassModal}
        student={currentStudent}
        collegeInfo={collegeInfo}
      />

      {/* Edit Profile Modal */}
      {showEditProfileModal && (
        <div className="modal-overlay" onClick={closeEditProfileModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '450px' }}>
            <h3 style={{ fontSize: '1.2rem', marginBottom: '16px', fontWeight: 800 }}>Update Student Profile</h3>
            <form onSubmit={handleSaveProfile} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div className="input-group">
                <label className="input-label">Mobile Phone Number</label>
                <input
                  type="text"
                  required
                  value={profileForm.phone}
                  onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                  className="form-input"
                />
              </div>

              <div className="input-group">
                <label className="input-label">Email Address</label>
                <input
                  type="email"
                  required
                  value={profileForm.email}
                  onChange={(e) => setProfileForm({ ...profileForm, email: e.target.value })}
                  className="form-input"
                />
              </div>

              <div className="input-group">
                <label className="input-label">Emergency Contact Number</label>
                <input
                  type="text"
                  required
                  value={profileForm.emergencyContact}
                  onChange={(e) => setProfileForm({ ...profileForm, emergencyContact: e.target.value })}
                  className="form-input"
                />
              </div>

              <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', marginTop: '10px' }}>
                <button type="button" className="btn btn-secondary" onClick={closeEditProfileModal}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Save Profile Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Change Password Modal */}
      {showChangePasswordModal && (
        <div className="modal-overlay" onClick={() => setShowChangePasswordModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '420px' }}>
            <h3 style={{ fontSize: '1.2rem', marginBottom: '16px', fontWeight: 800 }}>Change Account Password</h3>
            {passwordMsg && <div style={{ color: 'var(--status-maintenance)', fontSize: '0.85rem', marginBottom: '10px' }}>{passwordMsg}</div>}
            <form onSubmit={handleChangePasswordSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div className="input-group">
                <label className="input-label">Current Password</label>
                <input
                  type="password"
                  required
                  value={passwordForm.oldPassword}
                  onChange={(e) => setPasswordForm({ ...passwordForm, oldPassword: e.target.value })}
                  className="form-input"
                />
              </div>

              <div className="input-group">
                <label className="input-label">New Password</label>
                <input
                  type="password"
                  required
                  value={passwordForm.newPassword}
                  onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })}
                  className="form-input"
                />
              </div>

              <div className="input-group">
                <label className="input-label">Confirm New Password</label>
                <input
                  type="password"
                  required
                  value={passwordForm.confirmPassword}
                  onChange={(e) => setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })}
                  className="form-input"
                />
              </div>

              <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', marginTop: '10px' }}>
                <button type="button" className="btn btn-secondary" onClick={() => setShowChangePasswordModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Update Password
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

