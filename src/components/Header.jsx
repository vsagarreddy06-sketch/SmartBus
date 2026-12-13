import React, { useState, useEffect, useRef } from 'react';
import {
  Bus, Shield, UserCheck, Navigation, Bell, MapPin, X, Radio,
  LogIn, LogOut, User, ShieldCheck, QrCode, FileText, History,
  BarChart3, Settings, Menu, Lock, Check, CheckCheck, Moon, Sun, ClipboardList,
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
  theme,
  onToggleTheme,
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
      { id: 'home',       label: 'Home',             icon: Navigation },
      { id: 'tracking',   label: 'Track buses',      icon: MapPin },
      { id: 'pass-info',  label: 'Digital pass',     icon: QrCode },
      { id: 'apply-info', label: 'Apply for transit',icon: FileText },
      { id: 'features',   label: 'Fleet features',   icon: Bus },
    ],
    student: [
      { id: 'dashboard',          label: 'Overview',          icon: Navigation },
      { id: 'track-bus',          label: 'Track my bus',       icon: MapPin },
      { id: 'digital-pass',       label: 'Digital pass',       icon: QrCode },
      { id: 'apply-transport',    label: 'Apply for transport',icon: FileText },
      { id: 'notifications',      label: 'Alerts',             icon: Bell },
      { id: 'transport-history',  label: 'Boarding history',   icon: History },
      { id: 'profile',            label: 'My profile',         icon: User },
    ],
    driver: [
      { id: 'dashboard',       label: 'Overview',       icon: Navigation },
      { id: 'current-trip',    label: 'Trip controls',  icon: Bus },
      { id: 'route-waypoints', label: 'Route & stops',  icon: MapPin },
      { id: 'driver-alerts',   label: 'Send an alert',  icon: Bell },
    ],
    staff: [
      { id: 'verification',     label: 'Verify a pass',        icon: ShieldCheck },
      { id: 'boarding-history', label: 'Verification history', icon: History },
    ],
    parent: [
      { id: 'dashboard', label: 'Overview', icon: Navigation },
      { id: 'tracking', label: 'Track student bus', icon: MapPin },
      { id: 'notifications', label: 'Alerts', icon: Bell },
    ],
    admin: [
      { id: 'fleet',         label: 'Fleet overview',  icon: MapPin },
      { id: 'buses',         label: 'Vehicles',        icon: Bus },
      { id: 'routes',        label: 'Routes',          icon: Navigation },
      { id: 'students',      label: 'Students',        icon: User },
      { id: 'drivers',       label: 'Drivers',         icon: UserCheck },
      { id: 'registrations', label: 'Registrations',   icon: ClipboardList },
      { id: 'applications',  label: 'Applications',    icon: FileText },
      { id: 'passes',        label: 'Passes',          icon: QrCode },
      { id: 'boarding-logs', label: 'Boarding logs',   icon: History },
      { id: 'reports',       label: 'Reports',         icon: BarChart3 },
      { id: 'broadcast',     label: 'Announcements',   icon: Bell },
      { id: 'audit-logs',    label: 'Audit log',       icon: Shield },
      { id: 'settings',      label: 'Settings',        icon: Settings },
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

          {/* Mobile menu */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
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
                <Lock size={12} aria-hidden="true" />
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
                <Lock size={12} aria-hidden="true" />
              )}
            </button>

            {/* Parent */}
            <button
              id="role-btn-parent"
              className={`role-btn ${activeRole === 'parent' ? 'active' : ''}`}
              onClick={() => handleRoleButtonClick('parent')}
              title={currentUser ? 'Parent Portal' : 'Sign in as Parent'}
            >
              <UserCheck size={14} />
              Parent
              {!currentUser && <Lock size={12} aria-hidden="true" />}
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
                <Lock size={12} aria-hidden="true" />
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
                <Lock size={12} aria-hidden="true" />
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

            <button
              type="button"
              className="btn btn-secondary theme-toggle"
              onClick={onToggleTheme}
              aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
              aria-pressed={theme === 'dark'}
              title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
            >
              {theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
              <span>{theme === 'dark' ? 'Light mode' : 'Dark mode'}</span>
            </button>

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
                              background: isRead ? 'var(--bg-muted)' : 'var(--bg-soft-accent)',
                              borderRadius: '8px',
                              borderLeft: `3px solid ${notifBorderColor(n.type)}`,
                              opacity: isRead ? 0.65 : 1,
                              cursor: 'pointer',
                              transition: 'opacity 0.2s',
                              position: 'relative',
                            }}
                          >
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '6px' }}>
                              <div style={{ fontSize: '0.85rem', fontWeight: isRead ? 600 : 800, color: 'var(--text-primary)', flex: 1 }}>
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
                  className="header-user-chip"
                  style={{
                    padding: '5px 12px',
                    borderRadius: 'var(--radius-full)',
                    background: 'var(--bg-muted)',
                    border: '1px solid var(--border-light)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    fontSize: '0.8rem',
                  }}
                >
                  <User size={14} color="var(--accent-cyan)" />
                  <span style={{ fontWeight: 700, color: 'var(--text-primary)' }}>
                    {currentUser.name || currentUser.username}
                  </span>
                  <span style={{ fontSize: '0.65rem', color: 'var(--text-secondary)', textTransform: 'uppercase' }}>
                    · {currentUser.role}
                  </span>
                </div>

                {/* Logout button — clearly labelled with icon + text */}
                <button
                  id="header-logout-btn"
                  className="btn btn-danger header-logout-btn"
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
        {currentNavItems.map((item) => {
          const IconComp = item.icon;
          const isActive = activeSubTab === item.id;
          return (
            <button
              key={item.id}
              id={`subnav-${item.id}`}
              className={`role-nav-link ${isActive ? 'active' : ''}`}
              aria-current={isActive ? 'page' : undefined}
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
          .nav-desktop-controls { display: flex !important; align-items: center; gap: 12px; flex-wrap: nowrap; }
          .nav-brand { width: auto; flex: 0 0 auto; }
          .badge-desktop-only { display: inline-flex !important; }
          .notifications-dropdown { position: absolute; top: 55px; right: 0; bottom: auto; }
        }
        @media (min-width: 769px) and (max-width: 1100px) {
          .navbar { flex-wrap: wrap; row-gap: 8px; }
          .nav-brand { width: 100%; flex: 1 0 100%; }
          .nav-desktop-controls { width: 100%; flex: 1 0 100%; justify-content: space-between; }
        }
        @media (max-width: 768px) {
          .badge-desktop-only { display: none !important; }
          .notifications-dropdown { position: fixed; top: auto; bottom: 0; right: 0; left: 0; width: 100% !important; border-radius: 16px 16px 0 0; max-height: 70vh; overflow-y: auto; }
        }
      `}</style>
    </>
  );
}
