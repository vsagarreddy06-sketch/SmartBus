import React, { useState, useEffect, useRef } from 'react';
import {
  Bus, Shield, UserCheck, Navigation, Bell, MapPin, X, Radio,
  LogIn, LogOut, User, ShieldCheck, QrCode, FileText, History,
  BarChart3, Settings, Menu, List, Check, CheckCheck,
} from 'lucide-react';

export function Header({
  activeRole,
  setActiveRole,     // This is App.jsx's handleRoleChange (RBAC-protected)
  activeSubTab,
  setActiveSubTab,   // This is App.jsx's handleSubTabChange (pushes hash)
  currentUser,
  onOpenLogin,       // (mode?: 'signin'|'signup') => void
  onLogout,
  buses,
  notifications,
}) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [readIds, setReadIds] = useState(new Set());
  const notifRef = useRef(null);

  const activeBusesCount = buses.filter((b) => b.status === 'ON_TRIP').length;
  const unreadCount = notifications.filter((n) => !readIds.has(n.id)).length;

  // Close notification drawer when clicking outside
  useEffect(() => {
    if (!showNotifications) return;
    const handler = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setShowNotifications(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [showNotifications]);

  // Mark all as read when drawer opens
  const handleOpenNotifications = () => {
    setShowNotifications((prev) => !prev);
  };

  const markAllRead = () => {
    setReadIds(new Set(notifications.map((n) => n.id)));
  };

  const markOneRead = (id) => {
    setReadIds((prev) => new Set([...prev, id]));
  };

  // Role Navigation Items Definition
  const roleNavItems = {
    public: [
      { id: 'home',       label: 'Home Overview',          icon: Navigation },
      { id: 'tracking',   label: 'Live Bus Tracking',      icon: MapPin },
      { id: 'pass-info',  label: 'Digital Transport Pass', icon: QrCode },
      { id: 'apply-info', label: 'Transport Application',  icon: FileText },
      { id: 'features',   label: 'Fleet Features',         icon: Bus },
    ],
    student: [
      { id: 'dashboard',          label: 'Dashboard',        icon: Navigation },
      { id: 'track-bus',          label: 'Track Bus',        icon: MapPin },
      { id: 'digital-pass',       label: 'Digital Pass',     icon: QrCode },
      { id: 'apply-transport',    label: 'Apply Transport',  icon: FileText },
      { id: 'notifications',      label: 'Notifications',    icon: Bell },
      { id: 'transport-history',  label: 'Boarding History', icon: History },
      { id: 'profile',            label: 'Profile Settings', icon: User },
    ],
    driver: [
      { id: 'dashboard',       label: 'Dashboard',       icon: Navigation },
      { id: 'current-trip',    label: 'Current Trip',    icon: Bus },
      { id: 'route-waypoints', label: 'Route Stops',     icon: MapPin },
      { id: 'boarding-check',  label: 'Boarding Count',  icon: UserCheck },
      { id: 'driver-alerts',   label: 'Broadcast Alerts',icon: Bell },
      { id: 'trip-history',    label: 'Trip Logs',       icon: History },
      { id: 'driver-profile',  label: 'Driver Profile',  icon: User },
    ],
    staff: [
      { id: 'verification',    label: 'Pass Verification',       icon: ShieldCheck },
      { id: 'scan-qr',         label: 'Scan QR Code',            icon: QrCode },
      { id: 'boarding-history',label: 'Boarding History Logs',   icon: History },
      { id: 'staff-profile',   label: 'Staff Profile',           icon: User },
    ],
    admin: [
      { id: 'fleet',         label: 'Fleet Dashboard',    icon: MapPin },
      { id: 'buses',         label: 'Buses Fleet',        icon: Bus },
      { id: 'routes',        label: 'Routes & Stops',     icon: Navigation },
      { id: 'students',      label: 'Students Directory', icon: User },
      { id: 'drivers',       label: 'Drivers Staff',      icon: UserCheck },
      { id: 'applications',  label: 'Pass Applications',  icon: FileText },
      { id: 'passes',        label: 'Transport Passes',   icon: QrCode },
      { id: 'boarding-logs', label: 'Boarding Audits',    icon: History },
      { id: 'reports',       label: 'Reports & Analytics',icon: BarChart3 },
      { id: 'broadcast',     label: 'System Alerts',      icon: Bell },
      { id: 'audit-logs',    label: 'Audit Logs',         icon: Shield },
      { id: 'settings',      label: 'College Settings',   icon: Settings },
    ],
  };

  const currentNavItems = roleNavItems[activeRole] || roleNavItems.public;

  /**
   * Handle role button click.
   * - setActiveRole is App.handleRoleChange which atomically sets role + default sub-tab via
   *   updateNavigation (pushes hash). So we just call setActiveRole(role) — no need for separate
   *   setActiveSubTab call.
   * - For unauthenticated protected roles: open Sign In dialog instead.
   */
  const handleRoleButtonClick = (role) => {
    setMobileMenuOpen(false);

    if (role === 'public') {
      // Guest is always accessible — App.handleRoleChange handles this
      setActiveRole('public');
      return;
    }

    if (!currentUser) {
      // Not logged in → open sign in dialog
      if (onOpenLogin) onOpenLogin('signin');
      return;
    }

    const userRole = (currentUser.role || '').toLowerCase();

    // Admin can navigate anywhere
    if (userRole === 'admin') {
      setActiveRole(role);
      return;
    }

    // Non-admin: only allow navigating to their own role
    if (userRole === role) {
      setActiveRole(role);
    } else {
      // Wrong role — show alert (App.handleRoleChange does this) or open login
      if (onOpenLogin) onOpenLogin('signin');
    }
  };

  const handleSubTabClick = (tabId) => {
    if (setActiveSubTab) setActiveSubTab(tabId);
  };

  const notifBorderColor = (type) => {
    if (type === 'URGENT') return '#ef4444';
    if (type === 'WARNING') return '#f59e0b';
    return '#06b6d4';
  };

  return (
    <>
      {/* Top Navbar */}
      <header className="navbar">
        <div className="nav-brand">
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div className="logo-badge" title="GIST Transport System">
              <Bus size={24} color="#ffffff" />
            </div>
            <div className="brand-text">
              <h1>GIST SmartBus</h1>
              <p>Geethanjali Institute of Science &amp; Tech</p>
            </div>
          </div>

          {/* Right side of brand row: live badge + hamburger */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span className="badge badge-live" title="Real-time WebSocket connection active" style={{ fontSize: '0.7rem', padding: '4px 8px' }}>
              <Radio size={10} />
              <span style={{ display: 'none' }} className="badge-live-label">{activeBusesCount} Live</span>
              <span className="badge-desktop-label">{activeBusesCount} Buses Active</span>
            </span>

            {/* Hamburger: visible only on mobile */}
            <button
              className="btn btn-secondary mobile-menu-btn no-print"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label="Toggle Mobile Menu"
              aria-expanded={mobileMenuOpen}
              id="header-hamburger-btn"
            >
              {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>

        {/* Desktop Controls: role switcher + notifications + auth */}
        <div className={`nav-desktop-controls${mobileMenuOpen ? ' open' : ''}`}>
          {/* Role Switcher Toolbar */}
          <div className="role-switcher-container">
            {/* Guest */}
            <button
              id="role-btn-guest"
              className={`role-btn ${activeRole === 'public' ? 'active' : ''}`}
              onClick={() => handleRoleButtonClick('public')}
              title="Public Route Finder & Live Tracking"
            >
              <Navigation size={14} />
              Guest
            </button>

            {/* Student */}
            <button
              id="role-btn-student"
              className={`role-btn ${activeRole === 'student' ? 'active' : ''}`}
              onClick={() => handleRoleButtonClick('student')}
              title={currentUser ? 'Student Portal' : 'Sign in as Student'}
            >
              <UserCheck size={14} />
              Student
              {!currentUser && (
                <span style={{ fontSize: '0.6rem', opacity: 0.65, marginLeft: '2px' }}>🔒</span>
              )}
            </button>

            {/* Staff */}
            <button
              id="role-btn-staff"
              className={`role-btn ${activeRole === 'staff' ? 'active' : ''}`}
              onClick={() => handleRoleButtonClick('staff')}
              title={currentUser ? 'Staff Verification Portal' : 'Sign in as Staff'}
            >
              <ShieldCheck size={14} />
              Staff
              {!currentUser && (
                <span style={{ fontSize: '0.6rem', opacity: 0.65, marginLeft: '2px' }}>🔒</span>
              )}
            </button>

            {/* Driver */}
            <button
              id="role-btn-driver"
              className={`role-btn ${activeRole === 'driver' ? 'active' : ''}`}
              onClick={() => handleRoleButtonClick('driver')}
              title={currentUser ? 'Driver GPS Console' : 'Sign in as Driver'}
            >
              <Bus size={14} />
              Driver
              {!currentUser && (
                <span style={{ fontSize: '0.6rem', opacity: 0.65, marginLeft: '2px' }}>🔒</span>
              )}
            </button>

            {/* Admin */}
            <button
              id="role-btn-admin"
              className={`role-btn ${activeRole === 'admin' ? 'active' : ''}`}
              onClick={() => handleRoleButtonClick('admin')}
              title={currentUser ? 'Admin Control Panel' : 'Sign in as Admin'}
            >
              <Shield size={14} />
              Admin
              {!currentUser && (
                <span style={{ fontSize: '0.6rem', opacity: 0.65, marginLeft: '2px' }}>🔒</span>
              )}
            </button>
          </div>

          {/* Live Indicator & User Account Controls */}
          <div className="nav-user-controls">
            {/* Live badge (desktop only) */}
            <span className="badge badge-live badge-desktop-only" title="Real-time WebSocket connection active">
              <Radio size={12} />
              {activeBusesCount} Buses Active
            </span>

            {/* ─── Notification Bell ─── */}
            <div style={{ position: 'relative' }} ref={notifRef}>
              <button
                id="header-notification-bell"
                className="btn btn-secondary"
                onClick={handleOpenNotifications}
                style={{ padding: '8px 12px', position: 'relative' }}
                title="Transport System Announcements"
                aria-label={`View notifications (${unreadCount} unread)`}
              >
                <Bell size={18} />
                {/* Unread count badge */}
                {unreadCount > 0 && (
                  <span
                    style={{
                      position: 'absolute',
                      top: '4px',
                      right: '4px',
                      minWidth: '16px',
                      height: '16px',
                      borderRadius: '8px',
                      background: '#ef4444',
                      color: '#fff',
                      fontSize: '0.6rem',
                      fontWeight: 800,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      padding: '0 3px',
                      boxShadow: '0 0 6px rgba(239,68,68,0.7)',
                      lineHeight: 1,
                    }}
                    aria-label={`${unreadCount} unread`}
                  >
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </span>
                )}
              </button>

              {/* Notifications Drawer */}
              {showNotifications && (
                <div className="notifications-dropdown" style={{ width: '340px' }}>
                  {/* Header */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px', paddingBottom: '8px', borderBottom: '1px solid var(--border-light)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <Bell size={16} color="var(--accent-cyan)" />
                      <h4 style={{ fontSize: '0.95rem', fontWeight: 700 }}>Transport Announcements</h4>
                      {unreadCount > 0 && (
                        <span style={{ background: '#ef4444', color: '#fff', fontSize: '0.65rem', fontWeight: 800, padding: '1px 6px', borderRadius: '10px' }}>
                          {unreadCount} new
                        </span>
                      )}
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                      {unreadCount > 0 && (
                        <button
                          onClick={markAllRead}
                          style={{ background: 'transparent', color: 'var(--accent-cyan)', fontSize: '0.72rem', cursor: 'pointer', border: 'none', display: 'flex', alignItems: 'center', gap: '3px', padding: '4px 6px', borderRadius: '4px', minHeight: '28px' }}
                          title="Mark all as read"
                        >
                          <CheckCheck size={13} /> All read
                        </button>
                      )}
                      <button
                        onClick={() => setShowNotifications(false)}
                        style={{ background: 'transparent', color: 'var(--text-secondary)', cursor: 'pointer', border: 'none', padding: '4px', borderRadius: '4px', display: 'flex', alignItems: 'center', minHeight: '28px', minWidth: '28px' }}
                        aria-label="Close notifications"
                      >
                        <X size={15} />
                      </button>
                    </div>
                  </div>

                  {/* Notification List */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '340px', overflowY: 'auto', paddingRight: '2px' }}>
                    {notifications.length === 0 ? (
                      <div style={{ fontSize: '0.82rem', color: 'var(--text-dim)', textAlign: 'center', padding: '24px 0' }}>
                        No announcements at this time.
                      </div>
                    ) : (
                      notifications.map((n) => {
                        const isRead = readIds.has(n.id);
                        return (
                          <div
                            key={n.id}
                            onClick={() => markOneRead(n.id)}
                            style={{
                              padding: '10px 12px',
                              background: isRead ? 'rgba(7, 15, 30, 0.4)' : 'rgba(7, 15, 30, 0.8)',
                              borderRadius: '8px',
                              borderLeft: `3px solid ${notifBorderColor(n.type)}`,
                              opacity: isRead ? 0.65 : 1,
                              cursor: 'pointer',
                              transition: 'opacity 0.2s',
                              position: 'relative',
                            }}
                          >
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '6px' }}>
                              <div style={{ fontSize: '0.85rem', fontWeight: isRead ? 600 : 800, color: '#fff', flex: 1 }}>
                                {n.title}
                              </div>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '4px', flexShrink: 0 }}>
                                <span
                                  style={{
                                    fontSize: '0.62rem',
                                    fontWeight: 800,
                                    padding: '1px 5px',
                                    borderRadius: '4px',
                                    background: n.type === 'URGENT' ? 'rgba(239,68,68,0.25)' : n.type === 'WARNING' ? 'rgba(245,158,11,0.2)' : 'rgba(6,182,212,0.2)',
                                    color: notifBorderColor(n.type),
                                    textTransform: 'uppercase',
                                  }}
                                >
                                  {n.type || 'INFO'}
                                </span>
                                {!isRead && (
                                  <span style={{ width: '7px', height: '7px', borderRadius: '50%', background: '#06b6d4', display: 'inline-block', boxShadow: '0 0 5px #06b6d4', flexShrink: 0 }} />
                                )}
                              </div>
                            </div>
                            <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginTop: '3px', lineHeight: 1.4 }}>{n.message}</div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '5px', fontSize: '0.68rem', color: 'var(--text-dim)' }}>
                              <span>{n.author || 'Transport Desk'}</span>
                              <span>{n.timestamp ? new Date(n.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}</span>
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* ─── Auth Controls ─── */}
            {currentUser ? (
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                {/* User chip */}
                <div
                  style={{
                    padding: '5px 12px',
                    borderRadius: 'var(--radius-full)',
                    background: 'rgba(6, 182, 212, 0.15)',
                    border: '1px solid var(--border-cyan)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    fontSize: '0.8rem',
                  }}
                >
                  <User size={14} color="var(--accent-cyan)" />
                  <span style={{ fontWeight: 700, color: '#fff' }}>
                    {currentUser.name || currentUser.username}
                  </span>
                  <span style={{ fontSize: '0.65rem', color: 'var(--text-secondary)', textTransform: 'uppercase' }}>
                    · {currentUser.role}
                  </span>
                </div>

                {/* Logout button — clearly labelled with icon + text */}
                <button
                  id="header-logout-btn"
                  className="btn"
                  style={{
                    padding: '7px 14px',
                    fontSize: '0.82rem',
                    fontWeight: 700,
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    background: 'rgba(239, 68, 68, 0.15)',
                    border: '1px solid rgba(239, 68, 68, 0.45)',
                    color: '#fca5a5',
                    borderRadius: 'var(--radius-full)',
                    cursor: 'pointer',
                    transition: 'background 0.2s, border-color 0.2s, color 0.2s',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = 'rgba(239,68,68,0.28)';
                    e.currentTarget.style.color = '#ffffff';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = 'rgba(239,68,68,0.15)';
                    e.currentTarget.style.color = '#fca5a5';
                  }}
                  onClick={onLogout}
                  title="Sign out of GIST SmartBus"
                  aria-label="Logout"
                >
                  <LogOut size={15} />
                  <span>Logout</span>
                </button>
              </div>
            ) : (
              <button
                id="header-signin-btn"
                className="btn btn-primary"
                style={{ padding: '8px 16px', fontSize: '0.82rem' }}
                onClick={() => onOpenLogin && onOpenLogin('signin')}
              >
                <LogIn size={15} /> Sign In
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Role-Specific Sub-Navigation Bar */}
      <nav className="role-nav-bar" aria-label={`${activeRole} Navigation`}>
        <div style={{ fontSize: '0.75rem', fontWeight: 800, color: 'var(--accent-cyan)', textTransform: 'uppercase', letterSpacing: '0.05em', marginRight: '8px', display: 'flex', alignItems: 'center', gap: '4px', whiteSpace: 'nowrap', flexShrink: 0 }}>
          <List size={14} />
          <span style={{ display: 'none' }} className="role-nav-label">{activeRole.toUpperCase()} MENU:</span>
        </div>

        {currentNavItems.map((item) => {
          const IconComp = item.icon;
          const isActive = activeSubTab === item.id;
          return (
            <button
              key={item.id}
              id={`subnav-${item.id}`}
              className={`role-nav-link ${isActive ? 'active' : ''}`}
              onClick={() => handleSubTabClick(item.id)}
              title={item.label}
            >
              <IconComp size={14} />
              <span className="role-nav-label">{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Inline CSS for header-specific responsive rules */}
      <style>{`
        @media (min-width: 769px) {
          .mobile-menu-btn { display: none !important; }
          .nav-desktop-controls { display: flex !important; align-items: center; gap: 12px; flex-wrap: wrap; }
          .nav-brand { width: auto; }
          .badge-desktop-only { display: inline-flex !important; }
          .role-nav-label { display: inline !important; }
          .badge-live-label { display: inline !important; }
          .badge-desktop-label { display: inline !important; }
          .notifications-dropdown { position: absolute; top: 55px; right: 0; bottom: auto; }
        }
        @media (max-width: 768px) {
          .badge-desktop-only { display: none !important; }
          .badge-desktop-label { display: none !important; }
          .badge-live-label { display: inline !important; }
          .notifications-dropdown { position: fixed; top: auto; bottom: 0; right: 0; left: 0; width: 100% !important; border-radius: 16px 16px 0 0; max-height: 70vh; overflow-y: auto; }
        }
      `}</style>
    </>
  );
}
