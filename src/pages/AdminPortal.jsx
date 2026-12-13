import React, { useState, useEffect, useCallback } from 'react';
import { Bus, MapPin, Users, Navigation, Plus, Trash2, Edit3, Bell, BarChart3, Settings, ShieldCheck, Phone, CheckCircle, AlertTriangle, QrCode, History, Lock, Unlock, Shield, Search, Filter, FileText, CheckCircle2, XCircle, ClipboardList } from 'lucide-react';
import { MapView } from '../components/MapView';

export function AdminPortal({
  buses,
  routes,
  drivers,
  students,
  registrationRequests = [],
  isLoadingRegistrationRequests = false,
  registrationRequestLoadError = '',
  notifications,
  collegeInfo,
  onAddBus,
  onUpdateBus,
  onDeleteBus,
  onAddRoute,
  onUpdateRoute,
  onDeleteRoute,
  onAddDriver,
  onUpdateDriver,
  onDeleteDriver,
  onAddStudent,
  onApproveRegistration,
  onRejectRegistration,
  onUpdateStudent,
  onDeleteStudent,
  onPostNotification,
  onUpdateCollegeSettings,
  activeSubTab = 'fleet',
}) {
  const [activeTab, setActiveTab] = useState(activeSubTab || 'fleet');
  const [verifications, setVerifications] = useState([]);
  const [verificationError, setVerificationError] = useState('');
  const [registrationActionError, setRegistrationActionError] = useState('');
  const [registrationActionId, setRegistrationActionId] = useState('');

  const loadVerifications = useCallback(async () => {
    setVerificationError('');
    try {
      const res = await fetch('/api/passes/verifications', {
        headers: {
          Authorization: `Bearer ${window.sessionStorage.getItem('gist-smartbus-token') || ''}`,
        },
      });
      if (!res.ok) {
        throw new Error(`Request failed (${res.status})`);
      }
      const data = await res.json();
      if (!Array.isArray(data)) {
        throw new Error('The server returned an invalid verification log response.');
      }
      setVerifications(data);
    } catch (error) {
      setVerificationError(error instanceof Error ? error.message : 'Unable to load verification logs.');
    }
  }, []);

  // Sync activeSubTab prop with internal activeTab
  useEffect(() => {
    if (activeSubTab) {
      setActiveTab(activeSubTab);
    }
  }, [activeSubTab]);

  useEffect(() => {
    if (activeSubTab === 'boarding-logs' || activeSubTab === 'audit-logs') {
      loadVerifications();
    }
  }, [activeSubTab, loadVerifications]);

  // Search & Filter States for Data Tables
  const [busSearch, setBusSearch] = useState('');
  const [routeSearch, setRouteSearch] = useState('');
  const [driverSearch, setDriverSearch] = useState('');
  const [studentSearch, setStudentSearch] = useState('');
  const [studentPassFilter, setStudentPassFilter] = useState('ALL');

  // Modal States
  const [showBusModal, setShowBusModal] = useState(false);
  const [showRouteModal, setShowRouteModal] = useState(false);
  const [showDriverModal, setShowDriverModal] = useState(false);
  const [showStudentModal, setShowStudentModal] = useState(false);
  const [isAddingBus, setIsAddingBus] = useState(false);
  const [busSubmitError, setBusSubmitError] = useState('');
  const [busSuccessMessage, setBusSuccessMessage] = useState('');

  // Form States
  const [busForm, setBusForm] = useState({ name: '', busNumber: '', routeId: routes[0]?.id || '', driverName: '', capacity: 55 });
  const [routeForm, setRouteForm] = useState({ name: '', startPoint: '', endPoint: '', totalDistance: '15 km', averageDuration: '30 mins' });
  const [driverForm, setDriverForm] = useState({ name: '', phone: '', licenseNo: '', experienceYears: 5 });
  const [studentForm, setStudentForm] = useState({ name: '', rollNumber: '', branch: 'CSE', year: '1st Year', pickupStop: '', assignedBusId: buses[0]?.id || '' });
  const [broadcastForm, setBroadcastForm] = useState({ title: '', message: '', type: 'INFO', targetRoute: 'ALL' });
  const [collegeForm, setCollegeForm] = useState({ ...collegeInfo });

  // Filtered Lists
  const filteredBuses = buses.filter((b) =>
    b.name.toLowerCase().includes(busSearch.toLowerCase()) ||
    b.busNumber.toLowerCase().includes(busSearch.toLowerCase()) ||
    b.driverName.toLowerCase().includes(busSearch.toLowerCase())
  );

  const filteredRoutes = routes.filter((r) =>
    r.name.toLowerCase().includes(routeSearch.toLowerCase()) ||
    (r.startPoint && r.startPoint.toLowerCase().includes(routeSearch.toLowerCase()))
  );

  const filteredDrivers = drivers.filter((d) =>
    d.name.toLowerCase().includes(driverSearch.toLowerCase()) ||
    d.phone.includes(driverSearch) ||
    d.licenseNo.toLowerCase().includes(driverSearch.toLowerCase())
  );

  const filteredStudents = students.filter((s) => {
    const matchesSearch =
      s.name.toLowerCase().includes(studentSearch.toLowerCase()) ||
      s.rollNumber.toLowerCase().includes(studentSearch.toLowerCase()) ||
      s.pickupStop.toLowerCase().includes(studentSearch.toLowerCase());
    const matchesStatus = studentPassFilter === 'ALL' || s.passStatus === studentPassFilter;
    return matchesSearch && matchesStatus;
  });

  // Add Handlers
  const handleCreateBus = async (e) => {
    e.preventDefault();
    setBusSubmitError('');
    setBusSuccessMessage('');
    setIsAddingBus(true);

    try {
      const savedBus = await onAddBus(busForm);
      setBusSuccessMessage(`${savedBus?.name || busForm.name} was registered successfully.`);
      setShowBusModal(false);
      setBusForm({ name: '', busNumber: '', routeId: routes[0]?.id || '', driverName: '', capacity: 55 });
    } catch (error) {
      const details = error instanceof Error ? error.message : 'Please try again.';
      setBusSubmitError(`Unable to register this bus. ${details}`);
    } finally {
      setIsAddingBus(false);
    }
  };

  const handleCreateRoute = (e) => {
    e.preventDefault();
    onAddRoute(routeForm);
    setShowRouteModal(false);
  };

  const handleCreateDriver = (e) => {
    e.preventDefault();
    onAddDriver(driverForm);
    setShowDriverModal(false);
  };

  const handleCreateStudent = (e) => {
    e.preventDefault();
    onAddStudent(studentForm);
    setShowStudentModal(false);
  };

  const handleBroadcastAlert = (e) => {
    e.preventDefault();
    if (broadcastForm.title && broadcastForm.message) {
      onPostNotification({
        ...broadcastForm,
        author: 'Transport Administrator',
      });
      alert('System Notification Broadcasted Successfully!');
      setBroadcastForm({ title: '', message: '', type: 'INFO', targetRoute: 'ALL' });
    }
  };

  const handleSaveCollege = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/admin/settings', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${window.sessionStorage.getItem('gist-smartbus-token') || ''}`,
        },
        body: JSON.stringify(collegeForm),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Unable to save settings.');
      onUpdateCollegeSettings(data.collegeSettings);
      alert('Institution & Transport Settings Updated!');
    } catch (error) {
      alert(error instanceof Error ? error.message : 'Unable to save settings.');
    }
  };

  const handleTogglePassStatus = async (studentId, currentStatus) => {
    const newStatus = currentStatus === 'SUSPENDED' ? 'ACTIVE' : 'SUSPENDED';
    const confirmMsg = newStatus === 'SUSPENDED'
      ? 'Suspend this student\'s transport pass? They will be denied boarding.'
      : 'Reactivate this student\'s transport pass?';
    if (!confirm(confirmMsg)) return;
    try {
      const res = await fetch(`/api/students/${studentId}/pass-status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${window.sessionStorage.getItem('gist-smartbus-token') || ''}`,
        },
        body: JSON.stringify({ passStatus: newStatus }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Unable to update pass status.');
      alert(`Pass ${newStatus === 'SUSPENDED' ? 'Suspended' : 'Reactivated'} successfully!`);
      window.location.reload();
    } catch (error) {
      alert(error instanceof Error ? error.message : 'Unable to update pass status.');
    }
  };

  const handleRegistrationAction = async (request, action) => {
    setRegistrationActionError('');
    setRegistrationActionId(request.id);
    try {
      if (action === 'approve') {
        await onApproveRegistration(request.id);
      } else {
        await onRejectRegistration(request.id);
      }
    } catch (error) {
      setRegistrationActionError(error instanceof Error ? error.message : 'Unable to update this registration request.');
    } finally {
      setRegistrationActionId('');
    }
  };

  return (
    <div className="page-shell" style={{ maxWidth: '1240px' }}>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          background: 'var(--bg-card)',
          padding: '16px 24px',
          borderRadius: 'var(--radius-md)',
          border: '1px solid var(--border-cyan)',
          marginBottom: '24px',
          flexWrap: 'wrap',
          gap: '16px',
        }}
      >
        <div>
          <h2 style={{ fontSize: '1.35rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '10px' }}>
            <ShieldCheck size={26} color="var(--accent-cyan)" />
            GIST Transport Administrator Command Center
          </h2>
          <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
            Geethanjali Institute of Science and Technology • Master Management Portal
          </div>
        </div>

      </div>

      {activeTab === 'fleet' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          <div className="grid-4">
            <div className="card" style={{ borderLeft: '4px solid #06b6d4' }}>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-dim)' }}>Total Registered Buses</div>
              <div style={{ fontSize: '1.6rem', fontWeight: 800, marginTop: '2px' }}>{buses.length}</div>
            </div>
            <div className="card" style={{ borderLeft: '4px solid var(--status-live)' }}>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-dim)' }}>Buses Currently On Trip</div>
              <div style={{ fontSize: '1.6rem', fontWeight: 800, color: 'var(--status-live)', marginTop: '2px' }}>
                {buses.filter((b) => b.status === 'ON_TRIP').length}
              </div>
            </div>
            <div className="card" style={{ borderLeft: '4px solid #f59e0b' }}>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-dim)' }}>Active Transport Routes</div>
              <div style={{ fontSize: '1.6rem', fontWeight: 800, color: 'var(--accent-gold)', marginTop: '2px' }}>{routes.length}</div>
            </div>
            <div className="card" style={{ borderLeft: '4px solid #a855f7' }}>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-dim)' }}>Registered Transport Students</div>
              <div style={{ fontSize: '1.6rem', fontWeight: 800, color: 'var(--accent-blue)', marginTop: '2px' }}>{students.length}</div>
            </div>
          </div>

          <div className="card" style={{ padding: '16px' }}>
            <div className="card-header">
              <div className="card-title">
                <MapPin size={20} color="var(--accent-cyan)" />
                Simultaneous Fleet Location Telemetry Monitor
              </div>
              <span className="badge badge-live">All Campus Buses</span>
            </div>
            <MapView buses={buses} routes={routes} height="520px" />
          </div>
        </div>
      )}

      {activeTab === 'buses' && (
        <div className="card">
          <div className="card-header">
            <div className="card-title">
              <Bus size={20} color="var(--accent-cyan)" />
              College Bus Fleet Directory ({filteredBuses.length})
            </div>
            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', background: 'var(--bg-muted)', padding: '0 10px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-light)', minHeight: '44px' }}>
                <Search size={16} color="var(--accent-cyan)" />
                <input
                  type="text"
                  placeholder="Search buses..."
                  value={busSearch}
                  onChange={(e) => setBusSearch(e.target.value)}
                  style={{ background: 'transparent', border: 'none', color: 'var(--text-primary)', outline: 'none', fontSize: '0.85rem', minWidth: '120px' }}
                />
              </div>
              <button
                className="btn btn-primary"
                onClick={() => {
                  setBusSubmitError('');
                  setBusSuccessMessage('');
                  setShowBusModal(true);
                }}
              >
                <Plus size={16} /> Add New Bus
              </button>
            </div>
          </div>

          {busSuccessMessage && (
            <div
              role="status"
              aria-live="polite"
              style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px', padding: '12px 14px', borderRadius: '8px', background: 'rgba(16, 185, 129, 0.12)', border: '1px solid rgba(16, 185, 129, 0.4)', color: '#6ee7b7' }}
            >
              <CheckCircle2 size={18} />
              {busSuccessMessage}
            </div>
          )}

          <div className="responsive-table">
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.88rem', textAlign: 'left' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border-light)', color: 'var(--text-secondary)' }}>
                  <th style={{ padding: '12px' }}>Bus Name / ID</th>
                  <th style={{ padding: '12px' }}>Vehicle Registration</th>
                  <th style={{ padding: '12px' }}>Assigned Driver</th>
                  <th style={{ padding: '12px' }}>Seating Capacity</th>
                  <th style={{ padding: '12px' }}>Live Status</th>
                  <th style={{ padding: '12px', textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredBuses.map((bus) => (
                  <tr key={bus.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                    <td style={{ padding: '12px', fontWeight: 700 }}>{bus.name}</td>
                    <td style={{ padding: '12px', color: 'var(--accent-cyan)', fontWeight: 700 }}>{bus.busNumber}</td>
                    <td style={{ padding: '12px' }}>{bus.driverName}</td>
                    <td style={{ padding: '12px' }}>{bus.capacity} seats</td>
                    <td style={{ padding: '12px' }}>
                      <span className={`badge ${bus.status === 'ON_TRIP' ? 'badge-live' : 'badge-stopped'}`}>
                        {bus.status}
                      </span>
                    </td>
                    <td style={{ padding: '12px', textAlign: 'right' }}>
                      <button className="btn btn-danger" style={{ padding: '4px 8px' }} onClick={() => onDeleteBus(bus.id)} title="Delete Bus">
                        <Trash2 size={14} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'routes' && (
        <div className="card">
          <div className="card-header">
            <div className="card-title">
              <Navigation size={20} color="var(--accent-cyan)" />
              Transport Routes & Waypoint Directories ({routes.length})
            </div>
            <button className="btn btn-primary" onClick={() => setShowRouteModal(true)}>
              <Plus size={16} /> Create New Route
            </button>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {routes.map((route) => (
              <div key={route.id} style={{ padding: '16px', background: 'var(--bg-muted)', borderRadius: '10px', border: '1px solid var(--border-light)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                  <div>
                    <h3 style={{ fontSize: '1.05rem', fontWeight: 800, color: 'var(--text-primary)' }}>{route.name}</h3>
                    <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginTop: '2px' }}>
                      Distance: <strong>{route.totalDistance}</strong> • Duration: <strong>{route.averageDuration}</strong>
                    </div>
                  </div>
                  <button className="btn btn-danger" style={{ padding: '4px 10px', fontSize: '0.8rem' }} onClick={() => onDeleteRoute(route.id)}>
                    <Trash2 size={14} /> Delete
                  </button>
                </div>

                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                  {route.stops.map((stop) => (
                    <div key={stop.id} style={{ padding: '6px 12px', background: 'var(--bg-card)', borderRadius: '6px', fontSize: '0.8rem', border: '1px solid var(--border-light)' }}>
                      <span style={{ color: 'var(--accent-gold)', fontWeight: 800 }}>#{stop.sequence}</span> {stop.name} ({stop.time})
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'drivers' && (
        <div className="card">
          <div className="card-header">
            <div className="card-title">
              <Users size={20} color="var(--accent-cyan)" />
              Bus Drivers Staff Directory ({filteredDrivers.length})
            </div>
            <div style={{ display: 'flex', gap: '10px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', background: 'var(--bg-muted)', padding: '0 10px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-light)' }}>
                <Search size={16} color="var(--accent-cyan)" />
                <input
                  type="text"
                  placeholder="Search drivers..."
                  value={driverSearch}
                  onChange={(e) => setDriverSearch(e.target.value)}
                  style={{ background: 'transparent', border: 'none', color: 'var(--text-primary)', outline: 'none', fontSize: '0.85rem' }}
                />
              </div>
              <button className="btn btn-primary" onClick={() => setShowDriverModal(true)}>
                <Plus size={16} /> Add Driver
              </button>
            </div>
          </div>

          <div className="responsive-table">
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.88rem', textAlign: 'left' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border-light)', color: 'var(--text-secondary)' }}>
                  <th style={{ padding: '12px' }}>Driver Name</th>
                  <th style={{ padding: '12px' }}>Phone Number</th>
                  <th style={{ padding: '12px' }}>License Number</th>
                  <th style={{ padding: '12px' }}>Assigned Bus</th>
                  <th style={{ padding: '12px' }}>Experience</th>
                  <th style={{ padding: '12px', textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredDrivers.map((d) => (
                  <tr key={d.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                    <td style={{ padding: '12px', fontWeight: 700 }}>{d.name}</td>
                    <td style={{ padding: '12px', color: 'var(--status-live)', fontWeight: 700 }}>{d.phone}</td>
                    <td style={{ padding: '12px' }}>{d.licenseNo}</td>
                    <td style={{ padding: '12px', color: 'var(--accent-cyan)' }}>{d.assignedBusName}</td>
                    <td style={{ padding: '12px' }}>{d.experienceYears} Years</td>
                    <td style={{ padding: '12px', textAlign: 'right' }}>
                      <button className="btn btn-danger" style={{ padding: '4px 8px' }} onClick={() => onDeleteDriver(d.id)}>
                        <Trash2 size={14} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'registrations' && (
        <div className="card">
          <div className="card-header">
            <div className="card-title">
              <ClipboardList size={20} color="var(--accent-cyan)" />
              Pending Account Registrations ({registrationRequests.length})
            </div>
          </div>
          {registrationRequestLoadError && (
            <div role="alert" style={{ color: 'var(--accent-red)', marginBottom: '14px' }}>
              {registrationRequestLoadError}
            </div>
          )}
          {registrationActionError && (
            <div role="alert" style={{ color: 'var(--accent-red)', marginBottom: '14px' }}>
              {registrationActionError}
            </div>
          )}
          {isLoadingRegistrationRequests ? (
            <p style={{ color: 'var(--text-secondary)', padding: '12px 0' }}>Loading registration requests...</p>
          ) : registrationRequests.length === 0 ? (
            <p style={{ color: 'var(--text-secondary)', padding: '12px 0' }}>There are no registration requests awaiting review.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {registrationRequests.map((request) => (
                <div
                  key={request.id}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: '16px',
                    flexWrap: 'wrap',
                    padding: '16px',
                    border: '1px solid var(--border-cyan)',
                    borderRadius: 'var(--radius-md)',
                  }}
                >
                  <div>
                    <strong>{request.name}</strong>
                    <div style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', marginTop: '4px' }}>
                      {request.role} • {request.email} • {request.phone}
                    </div>
                    <div style={{ color: 'var(--text-dim)', fontSize: '0.82rem', marginTop: '4px' }}>
                      {request.role === 'STAFF' && `${request.staffId} • ${request.designation} • ${request.department}`}
                      {request.role === 'DRIVER' && `License: ${request.licenseNo} • ${request.experienceYears} years experience`}
                      {request.role === 'ADMIN' && `Administrator ID: ${request.adminId}`}
                      {' • Submitted '}
                      {new Date(request.submittedAt).toLocaleDateString()}
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <button
                      type="button"
                      className="btn btn-primary"
                      disabled={registrationActionId === request.id}
                      onClick={() => handleRegistrationAction(request, 'approve')}
                    >
                      {registrationActionId === request.id ? 'Working...' : 'Approve'}
                    </button>
                    <button
                      type="button"
                      className="btn btn-secondary"
                      disabled={registrationActionId === request.id}
                      onClick={() => handleRegistrationAction(request, 'reject')}
                    >
                      Reject
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {(activeTab === 'students' || activeTab === 'passes') && (
        <div className="card">
          <div className="card-header">
            <div className="card-title">
              <Users size={20} color="var(--accent-cyan)" />
              Student Transport Allocations & Digital Passes ({filteredStudents.length})
            </div>
            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', background: 'var(--bg-muted)', padding: '0 10px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-light)' }}>
                <Search size={16} color="var(--accent-cyan)" />
                <input
                  type="text"
                  placeholder="Search student or roll no..."
                  value={studentSearch}
                  onChange={(e) => setStudentSearch(e.target.value)}
                  style={{ background: 'transparent', border: 'none', color: 'var(--text-primary)', outline: 'none', fontSize: '0.85rem' }}
                />
              </div>

              <select
                value={studentPassFilter}
                onChange={(e) => setStudentPassFilter(e.target.value)}
                className="form-select"
                style={{ width: 'auto', minHeight: '38px', padding: '4px 10px', fontSize: '0.82rem' }}
              >
                <option value="ALL">All Pass Statuses</option>
                <option value="ACTIVE">ACTIVE Only</option>
                <option value="EXPIRED">EXPIRED Only</option>
                <option value="SUSPENDED">SUSPENDED Only</option>
              </select>

              <button className="btn btn-primary" onClick={() => setShowStudentModal(true)}>
                <Plus size={16} /> Register Student
              </button>
            </div>
          </div>

          <div className="responsive-table">
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.86rem', textAlign: 'left' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border-light)', color: 'var(--text-secondary)' }}>
                  <th style={{ padding: '10px' }}>Roll Number</th>
                  <th style={{ padding: '10px' }}>Student Name</th>
                  <th style={{ padding: '10px' }}>Branch & Year</th>
                  <th style={{ padding: '10px' }}>Boarding Stop / Bus</th>
                  <th style={{ padding: '10px' }}>Pass Serial</th>
                  <th style={{ padding: '10px', textAlign: 'center' }}>Pass Status</th>
                  <th style={{ padding: '10px', textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredStudents.map((s) => (
                  <tr key={s.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                    <td style={{ padding: '10px', fontWeight: 800, color: 'var(--accent-cyan)' }}>{s.rollNumber}</td>
                    <td style={{ padding: '10px' }}>
                      <div style={{ fontWeight: 700 }}>{s.name}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-dim)' }}>{s.email}</div>
                    </td>
                    <td style={{ padding: '10px' }}>{s.branch} ({s.year})</td>
                    <td style={{ padding: '10px' }}>
                      <div style={{ color: 'var(--accent-gold)', fontWeight: 700 }}>{s.pickupStop}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-dim)' }}>{s.assignedBusName}</div>
                    </td>
                    <td style={{ padding: '10px', fontFamily: 'monospace', fontSize: '0.8rem', color: 'var(--accent-cyan)' }}>
                      {s.passNumber || 'N/A'}
                    </td>
                    <td style={{ padding: '10px', textAlign: 'center' }}>
                      <span className={`badge ${s.passStatus === 'ACTIVE' ? 'badge-live' : s.passStatus === 'EXPIRED' ? 'badge-delayed' : s.passStatus === 'SUSPENDED' ? 'badge-maintenance' : 'badge-stopped'}`}>
                        {s.passStatus || 'NONE'}
                      </span>
                    </td>
                    <td style={{ padding: '10px', textAlign: 'right', display: 'flex', gap: '6px', justifyContent: 'flex-end' }}>
                      {s.hasTransportRegistration && (
                        <button
                          className={`btn ${s.passStatus === 'SUSPENDED' ? 'btn-success' : 'btn-danger'}`}
                          style={{ padding: '4px 8px', fontSize: '0.75rem' }}
                          onClick={() => handleTogglePassStatus(s.id, s.passStatus)}
                          title={s.passStatus === 'SUSPENDED' ? 'Reactivate Pass' : 'Suspend Pass'}
                        >
                          {s.passStatus === 'SUSPENDED' ? <Unlock size={13} /> : <Lock size={13} />}
                          {s.passStatus === 'SUSPENDED' ? 'Reactivate' : 'Suspend'}
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {(activeTab === 'verifications' || activeTab === 'boarding-logs' || activeTab === 'audit-logs') && (
        <div className="card">
          <div className="card-header">
            <div className="card-title">
              <History size={20} color="var(--accent-cyan)" />
              Boarding Verification & QR Audit Logs
            </div>
            <button className="btn btn-secondary" style={{ padding: '6px 12px', fontSize: '0.82rem' }} onClick={loadVerifications}>
              Refresh Logs
            </button>
          </div>

          {verificationError && (
            <div className="audit-error" role="alert">
              Unable to load verification logs: {verificationError}
            </div>
          )}

          <div className="responsive-table">
            {verifications.length === 0 ? (
              <div className="empty-state">
                <History className="empty-state-icon" size={40} />
                <div className="empty-state-title">No Audit Logs Loaded</div>
                <div className="empty-state-desc">Click "Refresh Logs" to pull latest QR scan audits from server.</div>
              </div>
            ) : (
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.86rem', textAlign: 'left' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid var(--border-light)', color: 'var(--text-secondary)' }}>
                    <th style={{ padding: '10px' }}>Date & Time</th>
                    <th style={{ padding: '10px' }}>Student Name</th>
                    <th style={{ padding: '10px' }}>Roll Number</th>
                    <th style={{ padding: '10px' }}>Pass Serial</th>
                    <th style={{ padding: '10px' }}>Bus & Stop</th>
                    <th style={{ padding: '10px' }}>Verified By</th>
                    <th style={{ padding: '10px', textAlign: 'right' }}>Result</th>
                  </tr>
                </thead>
                <tbody>
                  {verifications.map((v) => (
                    <tr key={v.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                      <td style={{ padding: '10px', color: 'var(--text-dim)' }}>
                        {new Date(v.verificationTime).toLocaleDateString()} {new Date(v.verificationTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </td>
                      <td style={{ padding: '10px', fontWeight: 700 }}>{v.studentName}</td>
                      <td style={{ padding: '10px', color: 'var(--accent-cyan)' }}>{v.rollNumber}</td>
                      <td style={{ padding: '10px', fontFamily: 'monospace', fontSize: '0.78rem' }}>{v.passNumber}</td>
                      <td style={{ padding: '10px' }}>
                        <div>{v.busName}</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--accent-gold)' }}>{v.boardingStop}</div>
                      </td>
                      <td style={{ padding: '10px' }}>{v.verifiedBy}</td>
                      <td style={{ padding: '10px', textAlign: 'right' }}>
                        <span className={`badge ${v.status === 'VALID' ? 'badge-live' : 'badge-maintenance'}`}>{v.status}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}

      {activeTab === 'broadcast' && (
        <div className="card" style={{ maxWidth: '650px', margin: '0 auto' }}>
          <div className="card-header">
            <div className="card-title">
              <Bell size={20} color="var(--accent-gold)" />
              Broadcast System Announcement Alert
            </div>
          </div>

          <form onSubmit={handleBroadcastAlert} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div className="input-group">
              <label className="input-label">Announcement Title</label>
              <input
                type="text"
                required
                placeholder="e.g. Morning Route Delay Notice..."
                value={broadcastForm.title}
                onChange={(e) => setBroadcastForm({ ...broadcastForm, title: e.target.value })}
                className="form-input"
              />
            </div>

            <div className="input-group">
              <label className="input-label">Target Route</label>
              <select
                value={broadcastForm.targetRoute}
                onChange={(e) => setBroadcastForm({ ...broadcastForm, targetRoute: e.target.value })}
                className="form-select"
              >
                <option value="ALL">All Routes (System-wide)</option>
                {routes.map((r) => (
                  <option key={r.id} value={r.id}>{r.name}</option>
                ))}
              </select>
            </div>

            <div className="input-group">
              <label className="input-label">Alert Message Content</label>
              <textarea
                rows="4"
                required
                placeholder="Type the announcement to send to all student portals..."
                value={broadcastForm.message}
                onChange={(e) => setBroadcastForm({ ...broadcastForm, message: e.target.value })}
                className="form-textarea"
              />
            </div>

            <button type="submit" className="btn btn-primary" style={{ padding: '12px' }}>
              <Bell size={18} /> Broadcast Alert Now
            </button>
          </form>
        </div>
      )}

      {(activeTab === 'analytics' || activeTab === 'reports') && (
        <div className="grid-2" style={{ gap: '24px' }}>
          <div className="card">
            <div className="card-header">
              <div className="card-title">
                <BarChart3 size={20} color="var(--accent-cyan)" />
                Live Buses by Route
              </div>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {routes.map((r) => {
                const activeBusesOnRoute = buses.filter((bus) => bus.routeId === r.id && bus.status === 'ON_TRIP').length;
                const fleetShare = buses.length ? (activeBusesOnRoute / buses.length) * 100 : 0;
                return (
                  <div key={r.id}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', marginBottom: '4px' }}>
                      <span>{r.name}</span>
                      <strong style={{ color: 'var(--status-live)' }}>{activeBusesOnRoute} active</strong>
                    </div>
                    <div style={{ width: '100%', height: '8px', background: 'var(--bg-muted)', borderRadius: '4px', overflow: 'hidden' }}>
                      <div style={{ width: `${fleetShare}%`, height: '100%', background: 'var(--status-live)' }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="card">
            <div className="card-header">
              <div className="card-title">
                <Users size={20} color="var(--accent-gold)" />
                Bus Seating Utilization Capacity
              </div>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {buses.map((b) => {
                const percent = b.capacity > 0 ? Math.round((b.assignedStudentsCount / b.capacity) * 100) : 0;
                return (
                  <div key={b.id}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', marginBottom: '4px' }}>
                      <span>{b.name} ({b.busNumber})</span>
                      <strong style={{ color: percent > 90 ? 'var(--accent-gold)' : 'var(--status-live)' }}>{percent}% Capacity ({b.assignedStudentsCount}/{b.capacity})</strong>
                    </div>
                    <div style={{ width: '100%', height: '8px', background: 'var(--bg-muted)', borderRadius: '4px', overflow: 'hidden' }}>
                      <div style={{ width: `${Math.min(percent, 100)}%`, height: '100%', background: percent > 90 ? 'var(--accent-gold)' : 'var(--status-live)' }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'settings' && (
        <div className="card" style={{ maxWidth: '650px', margin: '0 auto' }}>
          <div className="card-header">
            <div className="card-title">
              <Settings size={20} color="var(--accent-cyan)" />
              GIST College Branding & Transport Helpline Settings
            </div>
          </div>

          <form onSubmit={handleSaveCollege} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div className="input-group">
              <label className="input-label">Institution Name</label>
              <input
                type="text"
                value={collegeForm.name}
                onChange={(e) => setCollegeForm({ ...collegeForm, name: e.target.value })}
                className="form-input"
              />
            </div>

            <div className="input-group">
              <label className="input-label">Campus Address Location</label>
              <input
                type="text"
                value={collegeForm.location}
                onChange={(e) => setCollegeForm({ ...collegeForm, location: e.target.value })}
                className="form-input"
              />
            </div>

            <div className="grid-2">
              <div className="input-group">
                <label className="input-label">Transport Helpline Hotline</label>
                <input
                  type="text"
                  value={collegeForm.helpline}
                  onChange={(e) => setCollegeForm({ ...collegeForm, helpline: e.target.value })}
                  className="form-input"
                />
              </div>

              <div className="input-group">
                <label className="input-label">Transport Head Controller</label>
                <input
                  type="text"
                  value={collegeForm.transportHead}
                  onChange={(e) => setCollegeForm({ ...collegeForm, transportHead: e.target.value })}
                  className="form-input"
                />
              </div>
            </div>

            <button type="submit" className="btn btn-primary" style={{ padding: '12px' }}>
              Save Institution Settings
            </button>
          </form>
        </div>
      )}

      {/* --- ADD BUS MODAL --- */}
      {showBusModal && (
        <div className="modal-overlay" onClick={() => { if (!isAddingBus) setShowBusModal(false); }}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h3 style={{ fontSize: '1.2rem', marginBottom: '16px', fontWeight: 800 }}>Add New College Bus</h3>
            <form onSubmit={handleCreateBus} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div className="input-group">
                <label className="input-label">Bus Name / Route Label</label>
                <input type="text" required placeholder="e.g. Bus 06 - Atmakur Route" value={busForm.name} onChange={(e) => setBusForm({ ...busForm, name: e.target.value })} className="form-input" />
              </div>
              <div className="input-group">
                <label className="input-label">Vehicle Registration Number (AP Format)</label>
                <input type="text" required placeholder="e.g. AP 26 TH 1209" value={busForm.busNumber} onChange={(e) => setBusForm({ ...busForm, busNumber: e.target.value })} className="form-input" />
              </div>
              <div className="grid-2">
                <div className="input-group">
                  <label className="input-label">Assigned Driver Name</label>
                  <input type="text" required placeholder="e.g. K. Narayana" value={busForm.driverName} onChange={(e) => setBusForm({ ...busForm, driverName: e.target.value })} className="form-input" />
                </div>
                <div className="input-group">
                  <label className="input-label">Seating Capacity</label>
                  <select value={busForm.capacity} onChange={(e) => setBusForm({ ...busForm, capacity: parseInt(e.target.value) })} className="form-select">
                    <option value={40}>40 Seats</option>
                    <option value={50}>50 Seats</option>
                    <option value={55}>55 Seats (Standard)</option>
                    <option value={60}>60 Seats</option>
                  </select>
                </div>
              </div>
              {busSubmitError && (
                <div
                  role="alert"
                  aria-live="assertive"
                  style={{ padding: '12px 14px', borderRadius: '8px', background: 'rgba(239, 68, 68, 0.12)', border: '1px solid rgba(239, 68, 68, 0.4)', color: '#fca5a5', fontSize: '0.88rem' }}
                >
                  {busSubmitError}
                </div>
              )}
              <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end', marginTop: '6px' }}>
                <button type="button" className="btn btn-secondary" onClick={() => setShowBusModal(false)} disabled={isAddingBus}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={isAddingBus}>
                  {isAddingBus ? 'Registering Bus...' : 'Register Bus'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* --- ADD ROUTE MODAL --- */}
      {showRouteModal && (
        <div className="modal-overlay" onClick={() => setShowRouteModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h3 style={{ fontSize: '1.2rem', marginBottom: '16px', fontWeight: 800 }}>Create New Transport Route</h3>
            <form onSubmit={handleCreateRoute} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div className="input-group">
                <label className="input-label">Route Name</label>
                <input type="text" required placeholder="e.g. Gudur - Venkatachalam - GIST Campus" value={routeForm.name} onChange={(e) => setRouteForm({ ...routeForm, name: e.target.value })} className="form-input" />
              </div>
              <div className="grid-2">
                <div className="input-group">
                  <label className="input-label">Start Point</label>
                  <input type="text" required placeholder="e.g. Gudur Town Center" value={routeForm.startPoint} onChange={(e) => setRouteForm({ ...routeForm, startPoint: e.target.value })} className="form-input" />
                </div>
                <div className="input-group">
                  <label className="input-label">End Point</label>
                  <input type="text" required placeholder="e.g. GIST Campus, Gangavaram" value={routeForm.endPoint} onChange={(e) => setRouteForm({ ...routeForm, endPoint: e.target.value })} className="form-input" />
                </div>
              </div>
              <div className="grid-2">
                <div className="input-group">
                  <label className="input-label">Distance (km)</label>
                  <input type="text" placeholder="e.g. 30 km" value={routeForm.totalDistance} onChange={(e) => setRouteForm({ ...routeForm, totalDistance: e.target.value })} className="form-input" />
                </div>
                <div className="input-group">
                  <label className="input-label">Avg Duration</label>
                  <input type="text" placeholder="e.g. 45 mins" value={routeForm.averageDuration} onChange={(e) => setRouteForm({ ...routeForm, averageDuration: e.target.value })} className="form-input" />
                </div>
              </div>
              <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end', marginTop: '6px' }}>
                <button type="button" className="btn btn-secondary" onClick={() => setShowRouteModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Create Route</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* --- ADD DRIVER MODAL --- */}
      {showDriverModal && (
        <div className="modal-overlay" onClick={() => setShowDriverModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h3 style={{ fontSize: '1.2rem', marginBottom: '16px', fontWeight: 800 }}>Add New Bus Driver</h3>
            <form onSubmit={handleCreateDriver} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div className="input-group">
                <label className="input-label">Driver Full Name</label>
                <input type="text" required placeholder="e.g. P. Venkata Ramaiah" value={driverForm.name} onChange={(e) => setDriverForm({ ...driverForm, name: e.target.value })} className="form-input" />
              </div>
              <div className="grid-2">
                <div className="input-group">
                  <label className="input-label">Mobile Phone Number</label>
                  <input type="text" required placeholder="+91 XXXXX XXXXX" value={driverForm.phone} onChange={(e) => setDriverForm({ ...driverForm, phone: e.target.value })} className="form-input" />
                </div>
                <div className="input-group">
                  <label className="input-label">License Number</label>
                  <input type="text" required placeholder="e.g. AP26 2019 001234" value={driverForm.licenseNo} onChange={(e) => setDriverForm({ ...driverForm, licenseNo: e.target.value })} className="form-input" />
                </div>
              </div>
              <div className="input-group">
                <label className="input-label">Years of Experience</label>
                <input type="number" min={1} max={35} value={driverForm.experienceYears} onChange={(e) => setDriverForm({ ...driverForm, experienceYears: parseInt(e.target.value) })} className="form-input" />
              </div>
              <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end', marginTop: '6px' }}>
                <button type="button" className="btn btn-secondary" onClick={() => setShowDriverModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Add Driver</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* --- REGISTER STUDENT MODAL --- */}
      {showStudentModal && (
        <div className="modal-overlay" onClick={() => setShowStudentModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '600px' }}>
            <h3 style={{ fontSize: '1.2rem', marginBottom: '4px', fontWeight: 800 }}>Register New Transport Student</h3>
            <p style={{ fontSize: '0.82rem', color: 'var(--text-dim)', marginBottom: '16px' }}>
              A unique GIST Digital Transport Pass with QR Code will be automatically generated.
            </p>
            <form onSubmit={handleCreateStudent} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div className="grid-2">
                <div className="input-group">
                  <label className="input-label">Student Full Name</label>
                  <input type="text" required placeholder="e.g. Ananya Sharma" value={studentForm.name} onChange={(e) => setStudentForm({ ...studentForm, name: e.target.value })} className="form-input" />
                </div>
                <div className="input-group">
                  <label className="input-label">Roll Number</label>
                  <input type="text" required placeholder="e.g. 222G1A0501" value={studentForm.rollNumber} onChange={(e) => setStudentForm({ ...studentForm, rollNumber: e.target.value })} className="form-input" />
                </div>
              </div>
              <div className="grid-2">
                <div className="input-group">
                  <label className="input-label">Academic Year</label>
                  <select value={studentForm.year} onChange={(e) => setStudentForm({ ...studentForm, year: e.target.value })} className="form-select">
                    <option value="1st Year">1st Year</option>
                    <option value="2nd Year">2nd Year</option>
                    <option value="3rd Year">3rd Year</option>
                    <option value="4th Year">4th Year</option>
                  </select>
                </div>
                <div className="input-group">
                  <label className="input-label">Branch</label>
                  <select value={studentForm.branch} onChange={(e) => setStudentForm({ ...studentForm, branch: e.target.value })} className="form-select">
                    <option value="CSE">Computer Science (CSE)</option>
                    <option value="ECE">Electronics & Comm (ECE)</option>
                    <option value="EEE">Electrical Eng (EEE)</option>
                    <option value="MECH">Mechanical Eng (MECH)</option>
                    <option value="CIVIL">Civil Engineering</option>
                    <option value="AIML">AI & ML (AIML)</option>
                    <option value="DS">Data Science (DS)</option>
                    <option value="IT">Information Tech (IT)</option>
                  </select>
                </div>
              </div>
              <div className="grid-2">
                <div className="input-group">
                  <label className="input-label">Boarding Stop</label>
                  <input type="text" required placeholder="e.g. Kovur Main Center" value={studentForm.pickupStop} onChange={(e) => setStudentForm({ ...studentForm, pickupStop: e.target.value })} className="form-input" />
                </div>
                <div className="input-group">
                  <label className="input-label">Assign To Bus</label>
                  <select value={studentForm.assignedBusId} onChange={(e) => setStudentForm({ ...studentForm, assignedBusId: e.target.value })} className="form-select">
                    {buses.map((b) => (
                      <option key={b.id} value={b.id}>{b.name}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div style={{
                padding: '10px 14px',
                background: 'rgba(6, 182, 212, 0.1)',
                border: '1px solid var(--border-cyan)',
                borderRadius: '8px',
                fontSize: '0.82rem',
                color: 'var(--accent-cyan)',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
              }}>
                <Shield size={16} /> Digital Transport Pass & QR Code will be issued automatically.
              </div>
              <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end', marginTop: '6px' }}>
                <button type="button" className="btn btn-secondary" onClick={() => setShowStudentModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Register Student</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
