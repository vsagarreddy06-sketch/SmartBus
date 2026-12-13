import React, { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { LoginModal } from './components/LoginModal';
import { PublicHome } from './pages/PublicHome';
import { StudentPortal } from './pages/StudentPortal';
import { DriverPortal } from './pages/DriverPortal';
import { StaffPortal } from './pages/StaffPortal';
import { AdminPortal } from './pages/AdminPortal';
import { ParentPortal } from './pages/ParentPortal';
import { InfoPages } from './pages/InfoPages';

import {
  initialBuses,
  initialRoutes,
  initialDrivers,
  initialStudents,
  initialStaff,
  initialVerifications,
  initialNotifications,
  collegeInfo as defaultCollegeInfo,
} from '../server/initialData.js';

export function App() {
  const [activeRole, setActiveRole] = useState('public'); // 'public', 'student', 'driver', 'staff', 'admin'
  const [activeSubTab, setActiveSubTab] = useState('home');
  const [currentUser, setCurrentUser] = useState(null);
  const [authToken, setAuthToken] = useState(null);
  const [isLoadingRegistrationRequests, setIsLoadingRegistrationRequests] = useState(false);
  const [registrationRequestLoadError, setRegistrationRequestLoadError] = useState('');
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [loginModalMode, setLoginModalMode] = useState('signin');
  const [theme, setTheme] = useState(() => (
    window.localStorage.getItem('gist-smartbus-theme') === 'dark' ? 'dark' : 'light'
  ));

  const [buses, setBuses] = useState(initialBuses);
  const [routes, setRoutes] = useState(initialRoutes);
  const [drivers, setDrivers] = useState(initialDrivers);
  const [students, setStudents] = useState(initialStudents);
  const [staffMembers, setStaffMembers] = useState(initialStaff);
  const [registrationRequests, setRegistrationRequests] = useState([]);
  const [verifications, setVerifications] = useState(initialVerifications);
  const [notifications, setNotifications] = useState(initialNotifications);
  const [collegeInfo, setCollegeInfo] = useState(defaultCollegeInfo);

  const [activeStudentId, setActiveStudentId] = useState(null);
  const [activeDriverId, setActiveDriverId] = useState(null);
  const [selectedBusId, setSelectedBusId] = useState(null);
  const [activePolicyModal, setActivePolicyModal] = useState(null);

  // Keep a ref to currentUser so the hash handler can check auth state without stale closures
  const currentUserRef = React.useRef(currentUser);
  React.useEffect(() => { currentUserRef.current = currentUser; }, [currentUser]);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    window.localStorage.setItem('gist-smartbus-theme', theme);
  }, [theme]);

  // Browser Back & Forward navigation support via URL Hash Sync & popstate listeners
  useEffect(() => {
    const protectedRoles = ['student', 'driver', 'staff', 'admin', 'parent'];

    const parseHashAndNavigate = () => {
      const hash = window.location.hash.replace(/^#\/?/, '');
      if (!hash) return;

      const parts = hash.split('/');
      let role = parts[0];
      let subTab = parts[1];

      const validRoles = ['public', 'student', 'driver', 'staff', 'admin', 'parent'];
      const publicSubTabs = ['home', 'tracking', 'pass-info', 'apply-info', 'features'];

      if (!validRoles.includes(role)) {
        if (publicSubTabs.includes(role)) {
          subTab = role;
          role = 'public';
        } else {
          return;
        }
      }

      // Security: block unauthenticated URL access to protected roles
      if (protectedRoles.includes(role) && !currentUserRef.current) {
        window.history.replaceState({}, '', '#public/home');
        setActiveRole('public');
        setActiveSubTab('home');
        return;
      }

      if (!subTab) {
        if (role === 'student') subTab = 'dashboard';
        else if (role === 'driver') subTab = 'dashboard';
        else if (role === 'staff') subTab = 'verification';
        else if (role === 'admin') subTab = 'fleet';
        else if (role === 'parent') subTab = 'dashboard';
        else subTab = 'home';
      }

      setActiveRole(role);
      setActiveSubTab(subTab);
    };

    window.addEventListener('popstate', parseHashAndNavigate);
    window.addEventListener('hashchange', parseHashAndNavigate);

    parseHashAndNavigate();

    return () => {
      window.removeEventListener('popstate', parseHashAndNavigate);
      window.removeEventListener('hashchange', parseHashAndNavigate);
    };
  }, []);

  const updateNavigation = (newRole, newSubTab) => {
    setActiveRole(newRole);
    setActiveSubTab(newSubTab);
    const targetHash = `#${newRole}/${newSubTab}`;
    if (window.location.hash !== targetHash) {
      window.history.pushState({ role: newRole, subTab: newSubTab }, '', targetHash);
    }
  };

  const handleOpenLogin = (mode = 'signin') => {
    setLoginModalMode(mode);
    setShowLoginModal(true);
  };

  // Role Change Handler with RBAC Route Protection
  const handleRoleChange = (role) => {
    if (currentUser) {
      const userRole = (currentUser.role || '').toLowerCase();
      if (userRole !== 'admin' && role !== 'public' && role !== userRole) {
        alert(`Access Restricted: You are currently logged in as a ${currentUser.role}. You do not have permission to view the ${role.toUpperCase()} portal.`);
        return;
      }
    }

    let defaultSubTab = 'home';
    if (role === 'student') defaultSubTab = 'dashboard';
    else if (role === 'driver') defaultSubTab = 'dashboard';
    else if (role === 'staff') defaultSubTab = 'verification';
    else if (role === 'admin') defaultSubTab = 'fleet';
    else if (role === 'parent') defaultSubTab = 'dashboard';

    updateNavigation(role, defaultSubTab);
  };

  const handleSubTabChange = (subTab) => {
    updateNavigation(activeRole, subTab);
  };

  // Fetch initial state & setup WebSockets
  useEffect(() => {
    const token = window.sessionStorage.getItem('gist-smartbus-token');
    if (token) {
      fetch('/api/auth/me', { headers: { Authorization: `Bearer ${token}` } })
        .then((res) => res.ok ? res.json() : Promise.reject(new Error('Session expired')))
        .then((data) => {
          setCurrentUser(data.user);
          setAuthToken(token);
          const role = data.user.role?.toLowerCase(), subTab =
            role === 'student' ? 'dashboard'
              : role === 'driver' ? 'dashboard'
              : role === 'staff' ? 'verification'
              : role === 'admin' ? 'fleet'
              : 'dashboard';
          if (role === 'student') setActiveStudentId(data.user.id);
          if (role === 'driver') setActiveDriverId(data.user.id);
          updateNavigation(role, subTab);
        })
        .catch(() => window.sessionStorage.removeItem('gist-smartbus-token'));
    }

    fetch('/api/bootstrap', {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    })
      .then((res) => res.json())
      .then((data) => {
        if (data.buses) setBuses(data.buses);
        if (data.routes) setRoutes(data.routes);
        if (data.drivers) setDrivers(data.drivers);
        if (data.students) setStudents(data.students);
        if (data.staffMembers) setStaffMembers(data.staffMembers);
        if (data.verifications) setVerifications(data.verifications);
        if (data.notifications) setNotifications(data.notifications);
        if (data.collegeSettings) setCollegeInfo(data.collegeSettings);
      })
      .catch((err) => console.log('Backend REST sync skipped (standalone client mode):', err));

    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const wsUrl = `${protocol}//${window.location.host}/ws`;
    let ws = null;
    let reconnectTimer = null;
    let stopped = false;

    const connect = () => {
      if (stopped) return;
      ws = new WebSocket(wsUrl);
      ws.onmessage = (event) => {
      try {
        const payload = JSON.parse(event.data);
        if (payload.type === 'BUS_LOCATION_UPDATED' || payload.type === 'BUS_UPDATED') {
          const updatedBus = payload.data;
          setBuses((prev) => prev.map((b) => (b.id === updatedBus.id ? updatedBus : b)));
        } else if (payload.type === 'NOTIFICATION_ADDED') {
          setNotifications((prev) => [payload.data, ...prev]);
        } else if (payload.type === 'VERIFICATION_ADDED') {
          setVerifications((prev) => [payload.data, ...prev]);
        } else if (payload.type === 'STUDENT_UPDATED') {
          setStudents((prev) => prev.map((s) => (s.id === payload.data.id ? payload.data : s)));
        } else if (payload.type === 'STUDENT_REGISTERED') {
          setStudents((prev) => [payload.data, ...prev]);
        }
      } catch (err) {
        console.error('WebSocket payload error:', err);
      }
      };
      ws.onclose = () => {
        if (!stopped) reconnectTimer = window.setTimeout(connect, 3000);
      };
      ws.onerror = () => ws?.close();
    };
    connect();

    return () => {
      stopped = true;
      if (reconnectTimer) window.clearTimeout(reconnectTimer);
      ws?.close();
    };
  }, []);

  // Login Success Handler with Role Redirect
  const handleLoginSuccess = async (user, token) => {
    setCurrentUser(user);
    setAuthToken(token);
    window.sessionStorage.setItem('gist-smartbus-token', token);
    try {
      const bootstrapResponse = await fetch('/api/bootstrap', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (bootstrapResponse.ok) {
        const data = await bootstrapResponse.json();
        if (data.buses) setBuses(data.buses);
        if (data.routes) setRoutes(data.routes);
        if (data.drivers) setDrivers(data.drivers);
        if (data.students) setStudents(data.students);
        if (data.staffMembers) setStaffMembers(data.staffMembers);
        if (data.verifications) setVerifications(data.verifications);
        if (data.notifications) setNotifications(data.notifications);
        if (data.collegeSettings) setCollegeInfo(data.collegeSettings);
      }
    } catch (error) {
      console.error('Unable to refresh authenticated application state:', error);
    }
    const role = user.role ? user.role.toLowerCase() : 'student';

    let defaultTab = 'dashboard';
    if (role === 'student') {
      defaultTab = 'dashboard';
      if (user.id) setActiveStudentId(user.id);
    } else if (role === 'driver') {
      defaultTab = 'dashboard';
      if (user.id) setActiveDriverId(user.id);
    } else if (role === 'staff') {
      defaultTab = 'verification';
    } else if (role === 'admin') {
      defaultTab = 'fleet';
    } else if (role === 'parent') {
      defaultTab = 'dashboard';
    }

    updateNavigation(role, defaultTab);
    setRegistrationRequestLoadError('');
    if (role === 'admin') {
      setIsLoadingRegistrationRequests(true);
      try {
        const response = await fetch('/api/admin/registration-requests', {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await response.json();
        if (!response.ok || !Array.isArray(data)) {
          throw new Error(data.error || `Unable to load registration requests (HTTP ${response.status}).`);
        }
        setRegistrationRequests(data);
      } catch (error) {
        setRegistrationRequestLoadError(error instanceof Error ? error.message : 'Unable to load registration requests.');
      } finally {
        setIsLoadingRegistrationRequests(false);
      }
    } else {
      setRegistrationRequests([]);
      setIsLoadingRegistrationRequests(false);
    }
  };

  const handleLogout = () => {
    // Clear all authenticated state
    window.sessionStorage.removeItem('gist-smartbus-token');
    setCurrentUser(null);
    setAuthToken(null);
    setRegistrationRequests([]);
    setRegistrationRequestLoadError('');
    setIsLoadingRegistrationRequests(false);
    setActiveStudentId(null);
    setActiveDriverId(null);
    // Navigate back to the public guest dashboard
    updateNavigation('public', 'home');
  };

  // Student Profile Update Handler
  const handleUpdateStudentProfile = async (studentId, profileData) => {
    setStudents((prev) =>
      prev.map((s) => (s.id === studentId ? { ...s, ...profileData } : s))
    );
    try {
      await fetch(`/api/students/${studentId}/profile`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken || window.sessionStorage.getItem('gist-smartbus-token') || ''}`,
        },
        body: JSON.stringify(profileData),
      });
    } catch (err) {}
  };

  // Verification Record Handler
  const handleAddVerification = (record) => {
    setVerifications((prev) => [record, ...prev]);
  };

  // Update Location Handler
  const handleUpdateLocation = async (updateData) => {
    setBuses((prev) =>
      prev.map((b) => {
        if (b.id === updateData.busId) {
          return {
            ...b,
            currentLocation: {
              lat: updateData.lat,
              lng: updateData.lng,
              lastUpdated: new Date().toISOString(),
              heading: b.currentLocation?.heading || 0,
            },
            speed: updateData.speed !== undefined ? updateData.speed : b.speed,
            status: updateData.status || b.status,
            nextStopName: updateData.nextStopName || b.nextStopName,
            estimatedArrivalNextStop: updateData.estimatedArrivalNextStop || b.estimatedArrivalNextStop,
            etaCollege: updateData.etaCollege || b.etaCollege,
          };
        }
        return b;
      })
    );

    try {
      await fetch('/api/driver/update-location', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken || window.sessionStorage.getItem('gist-smartbus-token') || ''}`,
        },
        body: JSON.stringify(updateData),
      });
    } catch (err) {}
  };

  // Admin CRUD Handlers
  const handleAddBus = async (busData) => {
    const newBus = {
      id: `BUS-${Date.now().toString().slice(-4)}`,
      status: 'STOPPED',
      speed: 0,
      currentLocation: { lat: 14.4882639, lng: 79.9552124, lastUpdated: new Date().toISOString() },
      assignedStudentsCount: 40,
      fuelLevel: 100,
      etaCollege: 'At Campus',
      nextStopName: 'At Campus Depot',
      ...busData,
    };
    const response = await fetch('/api/buses', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${authToken || window.sessionStorage.getItem('gist-smartbus-token') || ''}`,
      },
      body: JSON.stringify(newBus),
    });
    if (!response.ok) {
      throw new Error(`The server could not register the bus (HTTP ${response.status}).`);
    }

    const savedBus = await response.json();
    setBuses((prev) => [...prev, savedBus]);
    return savedBus;
  };

  const handleDeleteBus = async (id) => {
    setBuses((prev) => prev.filter((b) => b.id !== id));
    try {
      await fetch(`/api/buses/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${authToken || window.sessionStorage.getItem('gist-smartbus-token') || ''}` },
      });
    } catch (err) {}
  };

  const handleAddRoute = async (routeData) => {
    const newRoute = {
      id: `R-${Date.now().toString().slice(-3)}`,
      stops: [
        { id: 'S-NEW-1', name: routeData.startPoint || 'Start Stop', time: '07:30 AM', lat: 14.4410, lng: 79.9820, sequence: 1, status: 'COMPLETED' },
        { id: 'S-NEW-2', name: 'GIST Campus Gate', time: '08:05 AM', lat: 14.4882639, lng: 79.9552124, sequence: 2, status: 'UPCOMING' },
      ],
      polyline: [[14.4410, 79.9820], [14.4882639, 79.9552124]],
      ...routeData,
    };
    setRoutes((prev) => [...prev, newRoute]);
    try {
      await fetch('/api/routes', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken || window.sessionStorage.getItem('gist-smartbus-token') || ''}`,
        },
        body: JSON.stringify(newRoute),
      });
    } catch (err) {}
  };

  const handleDeleteRoute = async (id) => {
    setRoutes((prev) => prev.filter((r) => r.id !== id));
    try {
      await fetch(`/api/routes/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${authToken || window.sessionStorage.getItem('gist-smartbus-token') || ''}` },
      });
    } catch (err) {}
  };

  const handleAddDriver = async (driverData) => {
    const newDriver = {
      id: `D-${Date.now().toString().slice(-3)}`,
      status: 'OFF_DUTY',
      rating: 5.0,
      assignedBusName: buses[0]?.name || 'Bus 01',
      assignedBusId: buses[0]?.id || 'BUS-101',
      ...driverData,
    };
    setDrivers((prev) => [...prev, newDriver]);
    try {
      await fetch('/api/drivers', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken || window.sessionStorage.getItem('gist-smartbus-token') || ''}`,
        },
        body: JSON.stringify(newDriver),
      });
    } catch (err) {}
  };

  const handleDeleteDriver = async (id) => {
    setDrivers((prev) => prev.filter((d) => d.id !== id));
    try {
      await fetch(`/api/drivers/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${authToken || window.sessionStorage.getItem('gist-smartbus-token') || ''}` },
      });
    } catch (err) {}
  };

  const handleAddStudent = async (studentData) => {
    const newPassNo = `GIST-TP-2026-${Math.floor(100000 + Math.random() * 900000)}`;
    const newStudent = {
      id: `STU-2024-${Math.floor(100 + Math.random() * 900)}`,
      hasTransportRegistration: true,
      passNumber: newPassNo,
      passStatus: 'ACTIVE',
      issueDate: '2026-06-01',
      expiryDate: '2027-05-31',
      assignedBusName: buses.find((b) => b.id === studentData.assignedBusId)?.name || 'Bus 01',
      ...studentData,
    };
    setStudents((prev) => [...prev, newStudent]);
    try {
      await fetch('/api/students', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken || window.sessionStorage.getItem('gist-smartbus-token') || ''}`,
        },
        body: JSON.stringify(newStudent),
      });
    } catch (err) {}
  };

  const handleApproveRegistration = async (requestId) => {
    const response = await fetch(`/api/admin/registration-requests/${requestId}/approve`, {
      method: 'PUT',
      headers: { Authorization: `Bearer ${authToken}` },
    });
    const data = await response.json();
    if (!response.ok || !data.success) {
      throw new Error(data.error || `The server could not approve this registration (HTTP ${response.status}).`);
    }

    setRegistrationRequests((prev) => prev.filter((request) => request.id !== requestId));
    if (data.user.role === 'STAFF') {
      setStaffMembers((prev) => [...prev, data.user]);
    } else if (data.user.role === 'DRIVER') {
      setDrivers((prev) => [...prev, data.user]);
    }
  };

  const handleRejectRegistration = async (requestId) => {
    const response = await fetch(`/api/admin/registration-requests/${requestId}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${authToken}` },
    });
    const data = await response.json();
    if (!response.ok || !data.success) {
      throw new Error(data.error || `The server could not reject this registration (HTTP ${response.status}).`);
    }

    setRegistrationRequests((prev) => prev.filter((request) => request.id !== requestId));
  };

  const handlePostNotification = async (notifData) => {
    const newNotif = {
      id: `NOTIF-${Date.now()}`,
      timestamp: new Date().toISOString(),
      ...notifData,
    };
    setNotifications((prev) => [newNotif, ...prev]);
    try {
      await fetch('/api/notifications', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken || window.sessionStorage.getItem('gist-smartbus-token') || ''}`,
        },
        body: JSON.stringify(newNotif),
      });
    } catch (err) {}
  };

  return (
    <div className="app-container">
      <Header
        activeRole={activeRole}
        setActiveRole={handleRoleChange}
        activeSubTab={activeSubTab}
        setActiveSubTab={handleSubTabChange}
        currentUser={currentUser}
        onOpenLogin={(mode) => handleOpenLogin(mode || 'signin')}
        onLogout={handleLogout}
        buses={buses}
        notifications={notifications}
        theme={theme}
        onToggleTheme={() => setTheme((current) => (current === 'dark' ? 'light' : 'dark'))}
      />

      <main className="main-content">
        {activeRole === 'public' && (
          <PublicHome
            buses={buses}
            routes={routes}
            collegeInfo={collegeInfo}
            activeSubTab={activeSubTab}
            setActiveSubTab={handleSubTabChange}
            currentUser={currentUser}
            onOpenLogin={(mode) => handleOpenLogin(mode || 'signin')}
            onOpenSignUp={() => handleOpenLogin('signup')}
            onSelectBus={(id) => {
              setSelectedBusId(id);
              handleRoleChange('student');
            }}
          />
        )}

        {activeRole === 'student' && currentUser && (
          <StudentPortal
            // Privacy: only pass the authenticated student's own record when role=student.
            // Admins still get the full list so they can view/manage all students.
            students={
              currentUser.role && currentUser.role.toLowerCase() === 'admin'
                ? students
                : students.filter((s) => s.id === activeStudentId)
            }
            buses={buses}
            routes={routes}
            notifications={notifications}
            verifications={verifications}
            activeStudentId={activeStudentId}
            // Students must not switch to other accounts; only admins can.
            setActiveStudentId={
              currentUser.role && currentUser.role.toLowerCase() === 'admin'
                ? setActiveStudentId
                : () => {}
            }
            currentUser={currentUser}
            collegeInfo={collegeInfo}
            onUpdateProfile={handleUpdateStudentProfile}
            onSubTabChange={handleSubTabChange}
            activeSubTab={activeSubTab}
          />
        )}

        {activeRole === 'staff' && (
          <StaffPortal
            currentUser={currentUser || staffMembers[0]}
            students={students}
            verifications={verifications}
            onVerifyPass={handleAddVerification}
            activeSubTab={activeSubTab}
          />
        )}

        {activeRole === 'driver' && (
          <DriverPortal
            drivers={drivers}
            buses={buses}
            routes={routes}
            activeDriverId={activeDriverId}
            setActiveDriverId={setActiveDriverId}
            onUpdateLocation={handleUpdateLocation}
            onPostNotification={handlePostNotification}
            activeSubTab={activeSubTab}
          />
        )}

        {activeRole === 'parent' && currentUser && (
          <ParentPortal
            currentUser={currentUser}
            buses={buses}
            routes={routes}
            notifications={notifications}
            activeSubTab={activeSubTab}
          />
        )}

        {activeRole === 'admin' && (
          <AdminPortal
            buses={buses}
            routes={routes}
            drivers={drivers}
            students={students}
            registrationRequests={registrationRequests}
            isLoadingRegistrationRequests={isLoadingRegistrationRequests}
            registrationRequestLoadError={registrationRequestLoadError}
            notifications={notifications}
            collegeInfo={collegeInfo}
            onAddBus={handleAddBus}
            onDeleteBus={handleDeleteBus}
            onAddRoute={handleAddRoute}
            onDeleteRoute={handleDeleteRoute}
            onAddDriver={handleAddDriver}
            onDeleteDriver={handleDeleteDriver}
            onAddStudent={handleAddStudent}
            onApproveRegistration={handleApproveRegistration}
            onRejectRegistration={handleRejectRegistration}
            onPostNotification={handlePostNotification}
            onUpdateCollegeSettings={setCollegeInfo}
            activeSubTab={activeSubTab}
          />
        )}
      </main>

      <Footer collegeInfo={collegeInfo} onOpenPolicy={(type) => setActivePolicyModal(type)} />

      <LoginModal
        isOpen={showLoginModal}
        initialMode={loginModalMode}
        onClose={() => setShowLoginModal(false)}
        onLoginSuccess={handleLoginSuccess}
      />

      {activePolicyModal && (
        <InfoPages
          pageType={activePolicyModal}
          collegeInfo={collegeInfo}
          onClose={() => setActivePolicyModal(null)}
        />
      )}
    </div>
  );
}
