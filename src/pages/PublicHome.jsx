import React, { useState, useEffect, useRef } from 'react';
import {
  Bus, MapPin, Search, ShieldCheck, Clock, Navigation, AlertCircle, PhoneCall, Award,
  QrCode, FileText, CheckCircle2, ArrowRight, LogIn, UserPlus, Radio, Shield, Bell, Smartphone, Gauge, BarChart3
} from 'lucide-react';
import { MapView } from '../components/MapView';

export function PublicHome({
  buses = [],
  routes = [],
  collegeInfo = {},
  onSelectBus,
  activeSubTab = 'home',
  setActiveSubTab,
  currentUser = null,
  onOpenLogin,
  onOpenSignUp,
}) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedRouteId, setSelectedRouteId] = useState('ALL');
  const containerRef = useRef(null);

  // Smooth scroll to top when public subtab changes
  useEffect(() => {
    if (containerRef.current) {
      containerRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [activeSubTab]);

  const filteredBuses = buses.filter((bus) => {
    const matchesRoute = selectedRouteId === 'ALL' || bus.routeId === selectedRouteId;
    const matchesSearch =
      bus.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      bus.nextStopName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      bus.busNumber.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesRoute && matchesSearch;
  });
  const onRouteCount = buses.filter((bus) => bus.status === 'ON_TRIP').length;
  const offRouteCount = buses.length - onRouteCount;

  return (
    <div ref={containerRef} className="page-shell public-home">
      {/* ============================================================
          VIEW 1: HOME OVERVIEW (Default / activeSubTab === 'home')
         ============================================================ */}
      {(activeSubTab === 'home' || !['tracking', 'pass-info', 'apply-info', 'features'].includes(activeSubTab)) && (
        <>
          {/* Hero Section with GIST Branding & Image Overlay */}
          <div
            className="public-hero"
            style={{
              backgroundImage: 'var(--hero-overlay), url("https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?q=80&w=1200&auto=format&fit=crop")',
              backgroundSize: 'cover',
              backgroundPosition: 'center',
              borderRadius: 'var(--radius-lg)',
              border: '1px solid var(--border-light)',
              padding: 'clamp(28px, 5vw, 56px)',
              marginBottom: '24px',
              boxShadow: 'var(--shadow-md)',
            }}
          >
            <div style={{ maxWidth: '800px' }}>
              <div className="badge badge-stopped" style={{ marginBottom: '16px', fontSize: '0.8rem', padding: '6px 14px' }}>
                Geethanjali Institute of Science and Technology
              </div>
              <h1 className="hero-heading-xl" style={{ fontSize: 'clamp(2rem, 4vw, 3rem)', fontWeight: 750, lineHeight: 1.12, marginBottom: '16px', color: 'var(--text-primary)' }}>
                Campus transport, in one place.
              </h1>
              <p style={{ fontSize: '1.02rem', color: 'var(--text-secondary)', marginBottom: '24px', lineHeight: 1.6, maxWidth: '680px' }}>
                Track campus buses, check route information and manage digital transport passes through the GIST SmartBus portal.
              </p>

              {/* Quick Route & Stop Search Tool */}
              <div className="public-search-bar" style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', background: 'var(--bg-card)', padding: '8px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-light)' }}>
                <div style={{ flex: 1, minWidth: '200px', display: 'flex', alignItems: 'center', gap: '10px', padding: '0 12px' }}>
                  <Search size={18} color="var(--accent-cyan)" style={{ flexShrink: 0 }} />
                  <input
                    type="text"
                    placeholder="Search stop name or bus no..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    style={{ background: 'transparent', border: 'none', color: 'var(--text-primary)', width: '100%', outline: 'none', fontSize: '0.92rem', minHeight: '36px' }}
                    aria-label="Search bus stops or registration number"
                  />
                </div>
                <select
                  value={selectedRouteId}
                  onChange={(e) => setSelectedRouteId(e.target.value)}
                  style={{ background: 'var(--bg-main)', color: 'var(--text-primary)', border: '1px solid var(--border-light)', borderRadius: '8px', padding: '8px 14px', outline: 'none', cursor: 'pointer', minHeight: '44px', width: '100%', maxWidth: '280px' }}
                  aria-label="Filter by route"
                >
                  <option value="ALL">All GIST Campus Routes</option>
                  {routes.map((r) => (
                    <option key={r.id} value={r.id}>{r.name}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Institutional Key Stats Bar */}
          <div className="grid-4" style={{ marginBottom: '32px' }}>
            <div className="card public-stat-card" style={{ display: 'flex', alignItems: 'center', gap: '16px', borderLeft: '4px solid var(--accent-cyan)' }}>
              <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'rgba(6, 182, 212, 0.15)', color: 'var(--accent-cyan)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Bus size={24} />
              </div>
              <div>
                <div style={{ fontSize: '1.35rem', fontWeight: 750 }}>{buses.length}</div>
                <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>Fleet vehicles</div>
              </div>
            </div>

            <div className="card public-stat-card" style={{ display: 'flex', alignItems: 'center', gap: '16px', borderLeft: '4px solid var(--status-live)' }}>
              <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'rgba(24, 128, 75, 0.1)', color: 'var(--status-live)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Navigation size={24} />
              </div>
              <div>
                <div style={{ fontSize: '1.35rem', fontWeight: 750 }}>{onRouteCount}</div>
                <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>Buses currently on route</div>
              </div>
            </div>

            <div className="card public-stat-card" style={{ display: 'flex', alignItems: 'center', gap: '16px', borderLeft: '4px solid var(--accent-gold)' }}>
              <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'rgba(164, 91, 18, 0.1)', color: 'var(--accent-gold)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Bus size={24} />
              </div>
              <div>
                <div style={{ fontSize: '1.35rem', fontWeight: 750 }}>{offRouteCount}</div>
                <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>Buses not currently on route</div>
              </div>
            </div>

            <div className="card public-stat-card" style={{ display: 'flex', alignItems: 'center', gap: '16px', borderLeft: '4px solid var(--accent-blue)' }}>
              <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'rgba(49, 93, 138, 0.1)', color: 'var(--accent-blue)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <MapPin size={24} />
              </div>
              <div>
                <div style={{ fontSize: '1.35rem', fontWeight: 750 }}>{routes.length}</div>
                <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>Available routes</div>
              </div>
            </div>
          </div>

          {/* Section 1: Live Bus Tracking & Fleet Map Overview */}
          <div className="grid-2" style={{ gap: '24px', marginBottom: '40px' }}>
            {/* Left: Interactive Fleet Map */}
            <div className="card" style={{ padding: '16px', display: 'flex', flexDirection: 'column' }}>
              <div className="card-header">
                <div className="card-title">
                  <MapPin size={20} color="var(--accent-cyan)" />
                  Live Fleet Location Overview – GIST Campus
                </div>
                <span className="badge badge-live">Live GPS Active</span>
              </div>
              <MapView buses={filteredBuses} routes={routes} height="480px" />
            </div>

            {/* Right: Bus List Cards */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <h3 style={{ fontSize: '1.15rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Bus size={20} color="var(--accent-cyan)" />
                Active Campus Buses ({filteredBuses.length})
              </h3>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', maxHeight: '460px', overflowY: 'auto', paddingRight: '4px' }}>
                {filteredBuses.length === 0 ? (
                  <div className="card empty-state">
                    <Bus className="empty-state-icon" size={32} />
                    <div className="empty-state-title">No Active Buses Found</div>
                    <div className="empty-state-desc">Try clearing your search query or select another route filter.</div>
                  </div>
                ) : (
                  filteredBuses.map((bus) => (
                    <div
                      key={bus.id}
                      className="card"
                      style={{
                        padding: '16px',
                        background: 'var(--bg-card)',
                        cursor: 'pointer',
                        borderLeft: `4px solid ${bus.status === 'ON_TRIP' ? '#06b6d4' : '#64748b'}`,
                      }}
                      onClick={() => onSelectBus && onSelectBus(bus.id)}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
                        <div>
                          <h4 style={{ fontSize: '1rem', fontWeight: 700 }}>{bus.name}</h4>
                          <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginTop: '2px' }}>
                            Reg: <strong>{bus.busNumber}</strong> • Driver: {bus.driverName}
                          </div>
                        </div>
                        <span className={`badge ${bus.status === 'ON_TRIP' ? 'badge-live' : bus.status === 'DELAYED' ? 'badge-delayed' : 'badge-stopped'}`}>
                          {bus.status}
                        </span>
                      </div>

                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(110px, 1fr))', gap: '8px', fontSize: '0.82rem', marginTop: '12px', background: 'var(--bg-muted)', padding: '8px 12px', borderRadius: '8px' }}>
                        <div>
                          <span style={{ color: 'var(--text-dim)' }}>Next Stop:</span>
                          <div style={{ fontWeight: 700, color: 'var(--accent-gold)' }}>{bus.nextStopName}</div>
                        </div>
                        <div>
                          <span style={{ color: 'var(--text-dim)' }}>ETA Campus:</span>
                          <div style={{ fontWeight: 800, color: 'var(--status-live)' }}>{bus.etaCollege}</div>
                        </div>
                      </div>

                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '12px' }}>
                        <span style={{ fontSize: '0.78rem', color: 'var(--text-dim)' }}>
                          Speed: {bus.speed} km/h
                        </span>
                        <button className="btn btn-secondary" style={{ padding: '4px 10px', fontSize: '0.78rem' }}>
                          Track Bus →
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Section 2: GIST Digital Transport Pass Showcase */}
          <div className="card" style={{ marginBottom: '32px', background: 'var(--bg-muted)', border: '1px solid var(--border-cyan)', padding: '32px' }}>
            <div className="grid-2" style={{ alignItems: 'center', gap: '32px' }}>
              <div>
                <span className="badge badge-live" style={{ marginBottom: '12px' }}>
                  CONTACTLESS QR CODE VERIFICATION
                </span>
                <h2 style={{ fontSize: '1.8rem', fontWeight: 800, marginBottom: '12px', color: 'var(--text-primary)' }}>
                  Official GIST Digital Transport Pass
                </h2>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', lineHeight: '1.6', marginBottom: '20px' }}>
                  Every registered GIST transport student receives an encrypted, high-contrast digital transport pass complete with student credentials, assigned route details, and a dynamic QR code for instant faculty verification.
                </p>
                <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '0.9rem', marginBottom: '20px' }}>
                  <li style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <CheckCircle2 size={18} color="var(--status-live)" />
                    Instant PDF Download &amp; High-Resolution Print Options
                  </li>
                  <li style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <CheckCircle2 size={18} color="var(--status-live)" />
                    Real-time Status Sync (Active / Suspended / Expired)
                  </li>
                  <li style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <CheckCircle2 size={18} color="var(--status-live)" />
                    100% Offline &amp; Mobile Camera Scannable
                  </li>
                </ul>
              </div>

              {/* Pass Mockup Preview Box */}
              <div
                style={{
                  background: 'var(--bg-muted)',
                  border: '2px solid var(--border-cyan)',
                  borderRadius: 'var(--radius-md)',
                  padding: '24px',
                  boxShadow: 'var(--shadow-glow)',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border-light)', paddingBottom: '12px', marginBottom: '16px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Bus size={18} color="var(--accent-cyan)" />
                    <span style={{ fontWeight: 800, fontSize: '0.9rem' }}>GIST DIGITAL PASS PREVIEW</span>
                  </div>
                  <span className="badge badge-live">ACTIVE</span>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '70px 1fr', gap: '14px', alignItems: 'center' }}>
                  <img
                    src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150"
                    alt="Student Sample"
                    style={{ width: '70px', height: '80px', borderRadius: '8px', objectFit: 'cover', border: '1px solid var(--border-cyan)' }}
                  />
                  <div style={{ fontSize: '0.84rem' }}>
                    <div style={{ fontWeight: 800, fontSize: '1rem', color: 'var(--text-primary)' }}>K. Ananya Sharma</div>
                    <div style={{ color: 'var(--accent-gold)', fontWeight: 700 }}>Roll: 222G1A0501</div>
                    <div style={{ color: 'var(--text-secondary)' }}>Bus 01 • Kovur Stop</div>
                    <div style={{ fontFamily: 'monospace', fontSize: '0.78rem', color: 'var(--accent-cyan)', marginTop: '4px' }}>GIST-TP-2026-000001</div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Section 3: Student Transport Application Guidelines */}
          <div className="card" style={{ marginBottom: '32px' }}>
            <div className="card-header">
              <div className="card-title">
                <FileText size={20} color="var(--accent-cyan)" />
                Student Transport Application Guidelines
              </div>
            </div>
            <div className="grid-3" style={{ gap: '20px' }}>
              <div style={{ padding: '16px', background: 'var(--bg-muted)', borderRadius: '10px', border: '1px solid var(--border-light)' }}>
                <div style={{ fontWeight: 700, fontSize: '1rem', marginBottom: '8px', color: 'var(--accent-cyan)' }}>1. Submit Online Request</div>
                <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: '1.5' }}>
                  Fill in your Roll Number, preferred pickup stop, branch, and parent contact details in the Student Portal.
                </div>
              </div>

              <div style={{ padding: '16px', background: 'var(--bg-muted)', borderRadius: '10px', border: '1px solid var(--border-light)' }}>
                <div style={{ fontWeight: 700, fontSize: '1rem', marginBottom: '8px', color: 'var(--accent-gold)' }}>2. Transport Desk Audit</div>
                <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: '1.5' }}>
                  The GIST Transport Administrator verifies seat availability on your requested route and approves pass allocation.
                </div>
              </div>

              <div style={{ padding: '16px', background: 'var(--bg-muted)', borderRadius: '10px', border: '1px solid var(--border-light)' }}>
                <div style={{ fontWeight: 700, fontSize: '1rem', marginBottom: '8px', color: 'var(--status-live)' }}>3. Receive Digital Pass</div>
                <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: '1.5' }}>
                  Your Digital Pass is generated automatically in your profile and ready for daily boarding verification.
                </div>
              </div>
            </div>
          </div>

          {/* Section 4: Institution Transport Helpline */}
          <div className="grid-2" style={{ gap: '24px' }}>
            <div className="card">
              <div className="card-header">
                <div className="card-title">
                  <Award size={20} color="var(--accent-cyan)" />
                  Geethanjali Institute Campus Safety &amp; Standards
                </div>
              </div>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: '1.6', marginBottom: '16px' }}>
                GIST ensures zero compromise on student safety with speed governors, experienced certified drivers, real-time location telemetry, and dedicated faculty escorts on all major routes.
              </p>
              <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '0.88rem' }}>
                <li style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <ShieldCheck size={16} color="var(--status-live)" />
                  Governor Speed Limited Fleet (Max 55 km/h)
                </li>
                <li style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <ShieldCheck size={16} color="var(--status-live)" />
                  Automated Route Delay &amp; Traffic SMS Alerts
                </li>
                <li style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <ShieldCheck size={16} color="var(--status-live)" />
                  Dedicated 24/7 Transport Control Room at Campus
                </li>
              </ul>
            </div>

            <div className="card">
              <div className="card-header">
                <div className="card-title">
                  <PhoneCall size={20} color="var(--accent-gold)" />
                  Emergency Helpline &amp; Desk Contacts
                </div>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <div style={{ padding: '12px', background: 'var(--bg-muted)', borderRadius: '8px', borderLeft: '3px solid var(--accent-cyan)' }}>
                  <div style={{ fontSize: '0.85rem', color: 'var(--text-dim)' }}>Transport Desk Hotline</div>
                  <div style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--text-primary)', marginTop: '2px' }}>{collegeInfo.helpline}</div>
                </div>

                <div style={{ padding: '12px', background: 'var(--bg-muted)', borderRadius: '8px', borderLeft: '3px solid var(--accent-gold)' }}>
                  <div style={{ fontSize: '0.85rem', color: 'var(--text-dim)' }}>Transport Controller Head</div>
                  <div style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--text-primary)', marginTop: '2px' }}>
                    {collegeInfo.transportHead}
                  </div>
                </div>

                <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                  * For lost articles on college buses, notify the transport controller within 2 hours of arrival.
                </div>
              </div>
            </div>
          </div>
        </>
      )}

      {/* ============================================================
          VIEW 2: LIVE BUS TRACKING (activeSubTab === 'tracking')
         ============================================================ */}
      {activeSubTab === 'tracking' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          {/* Header Banner */}
          <div className="card" style={{ background: 'var(--bg-muted)', border: '1px solid var(--border-cyan)', padding: '24px' }}>
            <div className="badge badge-live" style={{ marginBottom: '8px' }}>REAL-TIME FLEET GPS TRACKING</div>
            <h2 style={{ fontSize: '1.6rem', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '6px' }}>
              Live Bus Tracking Map
            </h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem', maxWidth: '700px' }}>
              Select a route or search by stop name to view live position telemetry, speed, and campus arrival predictions for all active GIST buses.
            </p>
          </div>

          {/* Quick Route & Stop Search Tool */}
          <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', background: 'var(--bg-card)', padding: '12px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-cyan)' }}>
            <div style={{ flex: 1, minWidth: '220px', display: 'flex', alignItems: 'center', gap: '10px', padding: '0 12px', background: 'var(--bg-muted)', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-light)' }}>
              <Search size={18} color="var(--accent-cyan)" style={{ flexShrink: 0 }} />
              <input
                type="text"
                placeholder="Search by stop name or bus registration number..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                style={{ background: 'transparent', border: 'none', color: 'var(--text-primary)', width: '100%', outline: 'none', fontSize: '0.92rem', minHeight: '40px' }}
                aria-label="Search bus stops or registration number"
              />
            </div>
            <select
              value={selectedRouteId}
              onChange={(e) => setSelectedRouteId(e.target.value)}
              className="form-select"
              style={{ width: 'auto', minWidth: '220px', minHeight: '44px' }}
              aria-label="Filter by route"
            >
              <option value="ALL">All GIST Campus Routes</option>
              {routes.map((r) => (
                <option key={r.id} value={r.id}>{r.name}</option>
              ))}
            </select>
          </div>

          {/* Map + Bus List Layout */}
          <div className="grid-2" style={{ gap: '24px' }}>
            {/* Interactive Leaflet Map */}
            <div className="card" style={{ padding: '16px', display: 'flex', flexDirection: 'column' }}>
              <div className="card-header">
                <div className="card-title">
                  <MapPin size={20} color="var(--accent-cyan)" />
                  Live GPS Fleet Map Overview
                </div>
                <span className="badge badge-live">{filteredBuses.filter(b => b.status === 'ON_TRIP').length} Active On Route</span>
              </div>
              <MapView buses={filteredBuses} routes={routes} height="520px" />
            </div>

            {/* Bus Cards Feed */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <h3 style={{ fontSize: '1.15rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Bus size={20} color="var(--accent-cyan)" />
                GIST Fleet Buses ({filteredBuses.length})
              </h3>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', maxHeight: '500px', overflowY: 'auto', paddingRight: '4px' }}>
                {filteredBuses.length === 0 ? (
                  <div className="card empty-state">
                    <Bus className="empty-state-icon" size={36} />
                    <div className="empty-state-title">No Buses Found</div>
                    <div className="empty-state-desc">No buses match your search criteria. Try selecting another route filter.</div>
                  </div>
                ) : (
                  filteredBuses.map((bus) => (
                    <div
                      key={bus.id}
                      className="card"
                      style={{
                        padding: '16px',
                        background: 'var(--bg-card)',
                        borderLeft: `4px solid ${bus.status === 'ON_TRIP' ? '#06b6d4' : '#64748b'}`,
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
                        <div>
                          <h4 style={{ fontSize: '1.05rem', fontWeight: 800, color: 'var(--text-primary)' }}>{bus.name}</h4>
                          <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '2px' }}>
                            Reg: <strong style={{ color: 'var(--accent-cyan)' }}>{bus.busNumber}</strong> • Driver: {bus.driverName} ({bus.driverPhone})
                          </div>
                        </div>
                        <span className={`badge ${bus.status === 'ON_TRIP' ? 'badge-live' : bus.status === 'DELAYED' ? 'badge-delayed' : 'badge-stopped'}`}>
                          {bus.status}
                        </span>
                      </div>

                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: '8px', fontSize: '0.84rem', marginTop: '12px', background: 'var(--bg-muted)', padding: '10px 14px', borderRadius: '8px' }}>
                        <div>
                          <span style={{ color: 'var(--text-dim)', fontSize: '0.76rem' }}>Next Stop:</span>
                          <div style={{ fontWeight: 700, color: 'var(--accent-gold)' }}>{bus.nextStopName}</div>
                        </div>
                        <div>
                          <span style={{ color: 'var(--text-dim)', fontSize: '0.76rem' }}>Campus ETA:</span>
                          <div style={{ fontWeight: 800, color: 'var(--status-live)' }}>{bus.etaCollege}</div>
                        </div>
                        <div>
                          <span style={{ color: 'var(--text-dim)', fontSize: '0.76rem' }}>Speed:</span>
                          <div style={{ fontWeight: 700, color: 'var(--accent-cyan)' }}>{bus.speed} km/h</div>
                        </div>
                      </div>

                      <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '12px' }}>
                        <button
                          className="btn btn-primary"
                          style={{ padding: '6px 14px', fontSize: '0.82rem' }}
                          onClick={() => onSelectBus && onSelectBus(bus.id)}
                        >
                          <MapPin size={14} /> Track Bus on Student Portal
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================
          VIEW 3: DIGITAL TRANSPORT PASS (activeSubTab === 'pass-info')
         ============================================================ */}
      {activeSubTab === 'pass-info' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          {/* Header Banner */}
          <div className="card" style={{ background: 'var(--bg-muted)', border: '1px solid var(--border-cyan)', padding: '28px' }}>
            <div className="badge badge-live" style={{ marginBottom: '8px' }}>CONTACTLESS QR VERIFICATION</div>
            <h2 style={{ fontSize: '1.65rem', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '6px' }}>
              Digital Transport Pass Portal
            </h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem', maxWidth: '720px' }}>
              Official GIST digital transport pass system featuring encrypted student credentials, assigned pickup stops, and dynamic scannable QR codes for daily bus boarding verification.
            </p>
          </div>

          {/* Guest Unauthenticated Warning Box (Required by User Prompt) */}
          {!currentUser && (
            <div className="card" style={{ borderLeft: '4px solid var(--accent-cyan)', padding: '24px', background: 'var(--bg-muted)', boxShadow: '0 0 20px rgba(6, 182, 212, 0.15)' }}>
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '16px', flexWrap: 'wrap' }}>
                <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'rgba(6, 182, 212, 0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <AlertCircle size={26} color="var(--accent-cyan)" />
                </div>
                <div style={{ flex: 1, minWidth: '240px' }}>
                  <h3 style={{ fontSize: '1.25rem', fontWeight: 800, marginBottom: '6px', color: 'var(--text-primary)' }}>
                    Student Authentication Required
                  </h3>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', marginBottom: '16px', lineHeight: '1.5' }}>
                    Please sign in as a student to access your Digital Transport Pass.
                  </p>
                  <button
                    className="btn btn-primary"
                    onClick={() => onOpenLogin && onOpenLogin('signin')}
                    style={{ padding: '10px 20px', fontSize: '0.9rem' }}
                  >
                    <LogIn size={18} /> Sign In
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Pass Features & Mockup Showcase */}
          <div className="card" style={{ padding: '32px', background: 'var(--bg-card)', border: '1px solid var(--border-light)' }}>
            <div className="grid-2" style={{ alignItems: 'center', gap: '32px' }}>
              <div>
                <h3 style={{ fontSize: '1.4rem', fontWeight: 800, marginBottom: '14px', color: 'var(--text-primary)' }}>
                  Features of GIST Digital Pass
                </h3>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem', lineHeight: '1.6', marginBottom: '20px' }}>
                  Say goodbye to physical paper bus passes. GIST SmartBus issue digital credentials that stay synced in real-time with college transport records.
                </p>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
                    <QrCode size={20} color="var(--accent-cyan)" style={{ flexShrink: 0, marginTop: '2px' }} />
                    <div>
                      <strong style={{ color: 'var(--text-primary)', fontSize: '0.92rem' }}>Dynamic SVG QR Verification:</strong>
                      <div style={{ color: 'var(--text-secondary)', fontSize: '0.84rem' }}>Faculty inspectors scan your phone screen using any camera for 100% accurate boarding checks.</div>
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
                    <FileText size={20} color="var(--accent-gold)" style={{ flexShrink: 0, marginTop: '2px' }} />
                    <div>
                      <strong style={{ color: 'var(--text-primary)', fontSize: '0.92rem' }}>Instant PDF &amp; Print Options:</strong>
                      <div style={{ color: 'var(--text-secondary)', fontSize: '0.84rem' }}>Download official PDF or print a hardcopy pass directly from your student dashboard.</div>
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
                    <ShieldCheck size={20} color="var(--status-live)" style={{ flexShrink: 0, marginTop: '2px' }} />
                    <div>
                      <strong style={{ color: 'var(--text-primary)', fontSize: '0.92rem' }}>Automated Status Sync:</strong>
                      <div style={{ color: 'var(--text-secondary)', fontSize: '0.84rem' }}>Status automatically updates to ACTIVE, EXPIRED, or SUSPENDED based on transport desk records.</div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Sample Pass Mockup Preview */}
              <div
                style={{
                  background: 'var(--bg-muted)',
                  border: '2px solid var(--border-cyan)',
                  borderRadius: 'var(--radius-lg)',
                  padding: '24px',
                  boxShadow: 'var(--shadow-glow)',
                }}
              >
                <div style={{ textAlign: 'center', borderBottom: '1px solid var(--border-light)', paddingBottom: '14px', marginBottom: '16px' }}>
                  <div style={{ fontSize: '0.75rem', color: 'var(--accent-cyan)', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                    GEETHANJALI INSTITUTE OF SCIENCE &amp; TECH
                  </div>
                  <div style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--text-primary)', marginTop: '2px' }}>
                    Digital Transport Pass
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: '16px', alignItems: 'center' }}>
                  <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                    <img
                      src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150"
                      alt="Student Sample"
                      style={{ width: '64px', height: '74px', borderRadius: '8px', objectFit: 'cover', border: '2px solid var(--accent-cyan)' }}
                    />
                    <div>
                      <div style={{ fontWeight: 800, fontSize: '0.95rem', color: 'var(--text-primary)' }}>K. Ananya</div>
                      <div style={{ color: 'var(--accent-gold)', fontSize: '0.8rem', fontWeight: 700 }}>222G1A0501</div>
                      <div style={{ color: 'var(--text-secondary)', fontSize: '0.75rem' }}>CSE (3rd Year)</div>
                    </div>
                  </div>

                  <div style={{ textAlign: 'center', background: '#fff', padding: '8px', borderRadius: '8px' }}>
                    <QrCode size={70} color="#070f1e" style={{ margin: '0 auto' }} />
                    <div style={{ fontSize: '0.65rem', color: '#070f1e', fontWeight: 800, marginTop: '2px' }}>GIST-TP-2026-000001</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================
          VIEW 4: TRANSPORT APPLICATION (activeSubTab === 'apply-info')
         ============================================================ */}
      {activeSubTab === 'apply-info' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          {/* Header Banner */}
          <div className="card" style={{ background: 'var(--bg-muted)', border: '1px solid var(--border-cyan)', padding: '28px' }}>
            <div className="badge badge-live" style={{ marginBottom: '8px' }}>STUDENT REGISTRATION</div>
            <h2 style={{ fontSize: '1.65rem', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '6px' }}>
              Transport Pass Application Portal
            </h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem', maxWidth: '720px' }}>
              Apply online for GIST campus bus seating allocation, preferred pickup stops, and digital transport pass issuance for the upcoming academic semester.
            </p>
          </div>

          {/* Guest Unauthenticated Warning Box (Required by User Prompt) */}
          {!currentUser && (
            <div className="card" style={{ borderLeft: '4px solid var(--accent-gold)', padding: '24px', background: 'var(--bg-muted)', boxShadow: '0 0 20px rgba(245, 158, 11, 0.15)' }}>
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '16px', flexWrap: 'wrap' }}>
                <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'rgba(245, 158, 11, 0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <AlertCircle size={26} color="var(--accent-gold)" />
                </div>
                <div style={{ flex: 1, minWidth: '240px' }}>
                  <h3 style={{ fontSize: '1.25rem', fontWeight: 800, marginBottom: '6px', color: 'var(--text-primary)' }}>
                    Student Account Required
                  </h3>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', marginBottom: '16px', lineHeight: '1.5' }}>
                    Please sign in or create a student account to apply for transport.
                  </p>
                  <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                    <button
                      className="btn btn-primary"
                      onClick={() => onOpenLogin && onOpenLogin('signin')}
                      style={{ padding: '10px 20px', fontSize: '0.9rem' }}
                    >
                      <LogIn size={18} /> Sign In
                    </button>
                    <button
                      className="btn btn-secondary"
                      onClick={() => onOpenSignUp ? onOpenSignUp() : (onOpenLogin && onOpenLogin('signup'))}
                      style={{ padding: '10px 20px', fontSize: '0.9rem' }}
                    >
                      <UserPlus size={18} /> Create Account
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Application Guidelines & Allocation Steps */}
          <div className="card" style={{ padding: '28px' }}>
            <div className="card-header">
              <div className="card-title">
                <FileText size={22} color="var(--accent-cyan)" />
                GIST Transport Application Workflow
              </div>
            </div>

            <div className="grid-3" style={{ gap: '20px', marginBottom: '24px' }}>
              <div style={{ padding: '18px', background: 'var(--bg-muted)', borderRadius: '10px', border: '1px solid var(--border-light)' }}>
                <div style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--accent-cyan)', marginBottom: '8px' }}>
                  Step 1: Student Account
                </div>
                <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', lineHeight: '1.5' }}>
                  Create or sign in to your GIST student portal account using your Roll Number (e.g. 242G1A0501) and registered email.
                </p>
              </div>

              <div style={{ padding: '18px', background: 'var(--bg-muted)', borderRadius: '10px', border: '1px solid var(--border-light)' }}>
                <div style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--accent-gold)', marginBottom: '8px' }}>
                  Step 2: Route &amp; Stop Selection
                </div>
                <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', lineHeight: '1.5' }}>
                  Select your preferred transport route (Kovur, Nellore Town, Kavali, Gudur) and boarding stop.
                </p>
              </div>

              <div style={{ padding: '18px', background: 'var(--bg-muted)', borderRadius: '10px', border: '1px solid var(--border-light)' }}>
                <div style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--status-live)', marginBottom: '8px' }}>
                  Step 3: Desk Audit &amp; Issuance
                </div>
                <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', lineHeight: '1.5' }}>
                  GIST Transport Administrator approves seat allocation and your scannable Digital Pass is generated instantly.
                </p>
              </div>
            </div>

            <div style={{ padding: '16px 20px', background: 'rgba(6, 182, 212, 0.1)', borderRadius: '10px', border: '1px solid var(--border-cyan)', fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
              <strong style={{ color: 'var(--text-primary)' }}>Transport Desk Support:</strong> Have questions regarding route fees or seat availability? Contact GIST Transport Office at <strong>{collegeInfo.helpline || '+91 8622 231234'}</strong>.
            </div>
          </div>
        </div>
      )}

      {/* ============================================================
          VIEW 5: FLEET FEATURES (activeSubTab === 'features')
         ============================================================ */}
      {activeSubTab === 'features' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          {/* Header Banner */}
          <div className="card" style={{ background: 'var(--bg-muted)', border: '1px solid var(--border-cyan)', padding: '28px' }}>
            <div className="badge badge-live" style={{ marginBottom: '8px' }}>SMART TRANSPORTATION SYSTEM</div>
            <h2 style={{ fontSize: '1.65rem', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '6px' }}>
              GIST SmartBus Platform Core Features
            </h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem', maxWidth: '740px' }}>
              An end-to-end intelligent transportation and digital pass verification ecosystem designed specifically for Geethanjali Institute of Science &amp; Technology.
            </p>
          </div>

          {/* 7 Core Features Grid */}
          <div className="grid-3" style={{ gap: '20px' }}>
            {/* Feature 1: Real-Time GPS Tracking */}
            <div className="card" style={{ borderLeft: '4px solid var(--accent-cyan)' }}>
              <div style={{ width: '44px', height: '44px', borderRadius: '12px', background: 'rgba(6, 182, 212, 0.15)', color: 'var(--accent-cyan)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '14px' }}>
                <MapPin size={22} />
              </div>
              <h3 style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '6px' }}>
                Real-Time GPS Tracking
              </h3>
              <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', lineHeight: '1.5' }}>
                Live GPS location telemetry streamed via WebSockets. Interactive OpenStreetMap rendering shows active bus positions, movement speed, and heading direction in real-time.
              </p>
            </div>

            {/* Feature 2: Digital Transport Pass */}
            <div className="card" style={{ borderLeft: '4px solid var(--accent-gold)' }}>
              <div style={{ width: '44px', height: '44px', borderRadius: '12px', background: 'rgba(245, 158, 11, 0.15)', color: 'var(--accent-gold)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '14px' }}>
                <QrCode size={22} />
              </div>
              <h3 style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '6px' }}>
                Digital Transport Pass
              </h3>
              <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', lineHeight: '1.5' }}>
                Contactless digital ID passes complete with student photo, roll number, department, pickup stop, and serial number. Supports instant high-res PDF export and printing.
              </p>
            </div>

            {/* Feature 3: QR Verification */}
            <div className="card" style={{ borderLeft: '4px solid #10b981' }}>
              <div style={{ width: '44px', height: '44px', borderRadius: '12px', background: 'rgba(24, 128, 75, 0.1)', color: 'var(--status-live)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '14px' }}>
                <ShieldCheck size={22} />
              </div>
              <h3 style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '6px' }}>
                QR Verification
              </h3>
              <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', lineHeight: '1.5' }}>
                Dynamic SVG QR codes scannable using any smartphone camera. Faculty inspectors quickly verify active boarding passes and instantly flag expired or suspended passes.
              </p>
            </div>

            {/* Feature 4: Live ETA Predictions */}
            <div className="card" style={{ borderLeft: '4px solid #a855f7' }}>
              <div style={{ width: '44px', height: '44px', borderRadius: '12px', background: 'rgba(49, 93, 138, 0.1)', color: 'var(--accent-blue)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '14px' }}>
                <Clock size={22} />
              </div>
              <h3 style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '6px' }}>
                Live ETA Predictions
              </h3>
              <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', lineHeight: '1.5' }}>
                Algorithms calculate dynamic arrival times for upcoming bus stops and GIST main campus gate based on speed telemetry and route waypoint sequences.
              </p>
            </div>

            {/* Feature 5: Student Notifications */}
            <div className="card" style={{ borderLeft: '4px solid #3b82f6' }}>
              <div style={{ width: '44px', height: '44px', borderRadius: '12px', background: 'rgba(49, 93, 138, 0.1)', color: 'var(--accent-blue)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '14px' }}>
                <Bell size={22} />
              </div>
              <h3 style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '6px' }}>
                Student Notifications
              </h3>
              <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', lineHeight: '1.5' }}>
                System-wide and route-targeted announcements broadcast morning delay alerts, highway traffic notices, and administrative transport updates directly to students.
              </p>
            </div>

            {/* Feature 6: Driver Tracking */}
            <div className="card" style={{ borderLeft: '4px solid #f43f5e' }}>
              <div style={{ width: '44px', height: '44px', borderRadius: '12px', background: 'rgba(180, 35, 24, 0.1)', color: 'var(--status-maintenance)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '14px' }}>
                <Smartphone size={22} />
              </div>
              <h3 style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '6px' }}>
                Driver Tracking Console
              </h3>
              <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', lineHeight: '1.5' }}>
                Driver mobile portal featuring trip start/pause/end controls, speed gauges, smartphone hardware GPS sharing, and one-tap emergency SOS broadcast.
              </p>
            </div>

            {/* Feature 7: Transport Administration */}
            <div className="card" style={{ borderLeft: '4px solid #0284c7', gridColumn: 'span 1' }}>
              <div style={{ width: '44px', height: '44px', borderRadius: '12px', background: 'rgba(2, 132, 199, 0.15)', color: '#38bdf8', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '14px' }}>
                <BarChart3 size={22} />
              </div>
              <h3 style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '6px' }}>
                Transport Administration
              </h3>
              <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', lineHeight: '1.5' }}>
                Comprehensive admin control panel for fleet bus directory, route waypoints, driver rosters, student allocations, pass suspensions, and boarding audit logs.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
