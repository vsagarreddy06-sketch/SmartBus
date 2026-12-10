import React, { useState, useEffect } from 'react';
import { Bus, Play, Pause, Square, Navigation, AlertTriangle, CheckCircle2, Radio, Smartphone, Gauge, PhoneCall, ShieldAlert, QrCode, AlertOctagon } from 'lucide-react';
import { MapView } from '../components/MapView';

export function DriverPortal({ drivers, buses, routes, onUpdateLocation, onPostNotification, activeDriverId, setActiveDriverId, activeSubTab }) {
  const currentDriver = drivers.find((d) => d.id === activeDriverId) || drivers[0];
  const assignedBus = buses.find((b) => b.id === currentDriver.assignedBusId) || buses[0];
  const assignedRoute = routes.find((r) => r.id === assignedBus.routeId) || routes[0];

  const [tripActive, setTripActive] = useState(assignedBus.status === 'ON_TRIP');
  const [isPaused, setIsPaused] = useState(false);
  const [simulationActive, setSimulationActive] = useState(false);
  const [simSpeed, setSimSpeed] = useState(40); // km/h
  const [currentPolyIndex, setCurrentPolyIndex] = useState(0);
  const [statusMessage, setStatusMessage] = useState('Trip Console Ready');
  const [customAlertText, setCustomAlertText] = useState('');
  const [showQrModal, setShowQrModal] = useState(false);
  const [activePassengerCount, setActivePassengerCount] = useState(38);

  useEffect(() => {
    const sectionIds = {
      dashboard: 'driver-overview',
      'current-trip': 'driver-trip-controls',
      'route-waypoints': 'driver-route-waypoints',
      'driver-alerts': 'driver-alerts',
    };
    const targetId = sectionIds[activeSubTab];
    if (targetId) {
      document.getElementById(targetId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, [activeSubTab]);

  // Handle Start / Pause / Resume / End Trip
  const handleStartTrip = () => {
    setTripActive(true);
    setIsPaused(false);
    setSimulationActive(true);
    setStatusMessage('Trip Started — Live GPS Telemetry Active');

    // Attempt browser Geolocation API if available
    if ('geolocation' in navigator) {
      try {
        navigator.geolocation.getCurrentPosition(
          (pos) => {
            onUpdateLocation({
              busId: assignedBus.id,
              lat: pos.coords.latitude,
              lng: pos.coords.longitude,
              speed: Math.round(pos.coords.speed ? pos.coords.speed * 3.6 : simSpeed),
              status: 'ON_TRIP',
              nextStopName: assignedRoute.stops[1]?.name || 'Next Stop',
              etaCollege: '18 mins',
            });
          },
          (err) => {
            setStatusMessage('Live GPS Signal Warning: Using High-Accuracy Route Simulation');
          },
          { enableHighAccuracy: true, timeout: 4000, maximumAge: 0 }
        );
      } catch (e) {
        setStatusMessage('GPS Hardware Unsupported: Operating on Route Simulation');
      }
    }

    onUpdateLocation({
      busId: assignedBus.id,
      lat: assignedBus.currentLocation.lat,
      lng: assignedBus.currentLocation.lng,
      speed: simSpeed,
      status: 'ON_TRIP',
      nextStopName: assignedRoute.stops[1]?.name || 'Next Stop',
      etaCollege: '20 mins',
    });
  };

  const handlePauseTrip = () => {
    setIsPaused(true);
    setSimulationActive(false);
    setStatusMessage('Trip Paused — Stationed at Bus Stop');
    onUpdateLocation({
      busId: assignedBus.id,
      lat: assignedBus.currentLocation.lat,
      lng: assignedBus.currentLocation.lng,
      speed: 0,
      status: 'DELAYED',
      nextStopName: assignedBus.nextStopName,
      etaCollege: 'Paused',
    });
  };

  const handleResumeTrip = () => {
    setIsPaused(false);
    setSimulationActive(true);
    setStatusMessage('Trip Resumed — Resuming Live Telemetry');
    onUpdateLocation({
      busId: assignedBus.id,
      lat: assignedBus.currentLocation.lat,
      lng: assignedBus.currentLocation.lng,
      speed: simSpeed,
      status: 'ON_TRIP',
      nextStopName: assignedBus.nextStopName,
      etaCollege: 'In Transit',
    });
  };

  const handleEndTrip = () => {
    if (!confirm('Are you sure you want to end this trip? Telemetry broadcast will stop.')) return;
    setTripActive(false);
    setIsPaused(false);
    setSimulationActive(false);
    setStatusMessage('Trip Completed — Bus Stationed at GIST Campus Depot');
    onUpdateLocation({
      busId: assignedBus.id,
      lat: assignedBus.currentLocation.lat,
      lng: assignedBus.currentLocation.lng,
      speed: 0,
      status: 'STOPPED',
      nextStopName: 'At Campus Depot',
      etaCollege: 'Trip Ended',
    });
  };

  const handleEmergencySOS = () => {
    onPostNotification({
      title: `EMERGENCY SOS – ${assignedBus.name}`,
      message: `Emergency SOS triggered by Driver ${currentDriver.name} on ${assignedRoute.name}. Transport Desk notified.`,
      type: 'WARNING',
      targetRoute: 'ALL',
      author: `Driver SOS (${assignedBus.name})`,
    });
    alert(`🚨 EMERGENCY SOS SIGNAL SENT!\nTransport Control Desk and GIST Security have been notified with bus position.`);
  };

  // Browser HTML5 Geolocation API stream
  const handleShareRealGPS = () => {
    if (!navigator.geolocation) {
      alert('Geolocation is not supported by your mobile browser.');
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude, speed } = pos.coords;
        onUpdateLocation({
          busId: assignedBus.id,
          lat: latitude,
          lng: longitude,
          speed: speed ? Math.round(speed * 3.6) : simSpeed,
          status: 'ON_TRIP',
          nextStopName: 'Live Device GPS Active',
          etaCollege: 'Live Tracking',
        });
        setStatusMessage(`Live Mobile Device GPS: ${latitude.toFixed(4)}, ${longitude.toFixed(4)}`);
      },
      (err) => {
        alert(`Error acquiring mobile location: ${err.message}`);
      },
      { enableHighAccuracy: true }
    );
  };

  // Route Simulation Effect
  useEffect(() => {
    let interval = null;
    if (simulationActive && !isPaused && assignedRoute.polyline && assignedRoute.polyline.length > 0) {
      interval = setInterval(() => {
        setCurrentPolyIndex((prev) => {
          const nextIndex = (prev + 1) % assignedRoute.polyline.length;
          const [lat, lng] = assignedRoute.polyline[nextIndex];
          
          const stopIndex = Math.min(
            Math.floor((nextIndex / assignedRoute.polyline.length) * assignedRoute.stops.length),
            assignedRoute.stops.length - 1
          );
          const nextStop = assignedRoute.stops[stopIndex]?.name || 'GIST Main Campus Gate';
          const remainingMins = Math.max(2, (assignedRoute.polyline.length - nextIndex) * 4);

          onUpdateLocation({
            busId: assignedBus.id,
            lat,
            lng,
            speed: simSpeed,
            status: 'ON_TRIP',
            nextStopName: nextStop,
            estimatedArrivalNextStop: `${Math.max(1, Math.floor(remainingMins / 3))} mins`,
            etaCollege: `${remainingMins} mins`,
          });

          setStatusMessage(`Transmitting position on route to ${nextStop}...`);
          return nextIndex;
        });
      }, 3000);
    }
    return () => clearInterval(interval);
  }, [simulationActive, isPaused, assignedRoute, simSpeed, assignedBus.id]);

  const handleQuickBroadcast = (alertMsg, type = 'WARNING') => {
    onPostNotification({
      title: `${assignedBus.name} Driver Alert`,
      message: alertMsg,
      type: type,
      targetRoute: assignedRoute.id,
      author: `Driver ${currentDriver.name}`,
    });
    alert(`Broadcast alert sent to students on ${assignedRoute.name}: "${alertMsg}"`);
  };

  return (
    <div id="driver-overview" className="page-shell" style={{ maxWidth: '1240px' }}>
      {/* Mobile Telemetry Sticky Header */}
      <div
        style={{
          position: 'sticky',
          top: '60px',
          zIndex: 900,
          background: 'var(--bg-card)',
          color: 'var(--text-primary)',
          padding: '12px 18px',
          borderRadius: 'var(--radius-md)',
          border: '1px solid var(--border-cyan)',
          marginBottom: '20px',
          boxShadow: 'var(--shadow-md)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '10px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{ width: '40px', height: '40px', borderRadius: '10px', background: 'linear-gradient(135deg, #0284c7, #06b6d4)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff' }}>
            <Bus size={22} />
          </div>
          <div>
            <div style={{ fontSize: '1.05rem', fontWeight: 800 }}>{assignedBus.name} ({assignedBus.busNumber})</div>
            <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
              Driver: <strong>{currentDriver.name}</strong> • Phone: {currentDriver.phone}
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '16px', fontSize: '0.85rem' }}>
          <div>
            <span style={{ color: 'var(--text-dim)', fontSize: '0.75rem' }}>Speed:</span>
            <div style={{ fontWeight: 800, color: 'var(--accent-cyan)', fontSize: '1rem' }}>{tripActive && !isPaused ? simSpeed : 0} km/h</div>
          </div>
          <div>
            <span style={{ color: 'var(--text-dim)', fontSize: '0.75rem' }}>Passengers:</span>
            <div style={{ fontWeight: 800, color: 'var(--accent-gold)', fontSize: '1rem' }}>{activePassengerCount} Onboard</div>
          </div>
          <span className={`badge ${tripActive && !isPaused ? 'badge-live' : isPaused ? 'badge-delayed' : 'badge-stopped'}`}>
            {tripActive && !isPaused ? 'ON TRIP' : isPaused ? 'PAUSED' : 'INACTIVE'}
          </span>
        </div>
      </div>

      {/* Driver Identity Profile Switcher */}
      <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '16px', flexWrap: 'wrap', gap: '8px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', background: 'var(--bg-card)', padding: '6px 14px', borderRadius: 'var(--radius-full)', border: '1px solid var(--border-light)', flexWrap: 'wrap' }}>
          <span style={{ fontSize: '0.78rem', color: 'var(--text-dim)' }}>Driver Account:</span>
          <select
            value={currentDriver.id}
            onChange={(e) => setActiveDriverId(e.target.value)}
            className="form-select"
            style={{ width: 'auto', maxWidth: '100%', padding: '4px 8px', fontSize: '0.8rem', minHeight: '36px' }}
          >
            {drivers.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name} ({d.assignedBusName})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Smartphone Big Touch Action Controls Grid (Min 48px Touch Targets) */}
      <div id="driver-trip-controls" className="card" style={{ marginBottom: '24px', padding: '20px', border: '1px solid var(--border-cyan)' }}>
        <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginBottom: '14px', textTransform: 'uppercase', letterSpacing: '0.05em', fontWeight: 700 }}>
          Smartphone Touch Trip Controls
        </div>

        <div className="grid-2" style={{ gap: '14px', marginBottom: '16px' }}>
          {!tripActive ? (
            <button
              className="btn btn-success btn-driver-action"
              onClick={handleStartTrip}
              style={{ gridColumn: '1 / -1' }}
            >
              <Play size={24} /> START TRIP & BROADCAST GPS
            </button>
          ) : (
            <>
              {isPaused ? (
                <button
                  className="btn btn-primary btn-driver-action"
                  onClick={handleResumeTrip}
                >
                  <Play size={22} /> RESUME TRIP
                </button>
              ) : (
                <button
                  className="btn btn-secondary btn-driver-action"
                  onClick={handlePauseTrip}
                  style={{ background: 'rgba(245, 158, 11, 0.2)', color: '#fbbf24', borderColor: 'rgba(245, 158, 11, 0.4)' }}
                >
                  <Pause size={22} /> PAUSE TRIP
                </button>
              )}

              <button
                className="btn btn-danger btn-driver-action"
                onClick={handleEndTrip}
              >
                <Square size={22} /> END TRIP
              </button>
            </>
          )}
        </div>

        {/* Secondary Action Row: SOS Alert & QR Scanner */}
        <div className="grid-2" style={{ gap: '14px' }}>
          <button
            className="btn btn-danger btn-driver-action"
            onClick={handleEmergencySOS}
            style={{ background: 'linear-gradient(135deg, #dc2626, #b91c1c)', color: '#fff', boxShadow: '0 0 20px rgba(220, 38, 38, 0.4)' }}
          >
            <AlertOctagon size={24} /> EMERGENCY SOS
          </button>

          <button
            className="btn btn-primary btn-driver-action"
            onClick={() => alert(`Opening Driver Mobile QR Scanner...\nPoint smartphone camera at student transport pass.`)}
          >
            <QrCode size={24} /> SCAN STUDENT QR
          </button>
        </div>

        <div style={{ fontSize: '0.8rem', color: 'var(--text-dim)', textAlign: 'center', marginTop: '12px' }}>
          {statusMessage}
        </div>
      </div>

      {/* Main Driver Dashboard Layout: Controls + Live Route Map */}
      <div className="grid-2" style={{ gap: '24px' }}>
        {/* Left Column: GPS Modes & Broadcast Tools */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {/* GPS Transmit Options */}
          <div className="card">
            <div className="card-header">
              <div className="card-title">
                <Radio size={20} color="var(--accent-cyan)" />
                GPS Telemetry Stream
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <button
                className="btn btn-secondary"
                onClick={handleShareRealGPS}
                style={{ justifyContent: 'flex-start', padding: '12px' }}
              >
                <Smartphone size={18} color="var(--status-live)" />
                Share Smartphone Hardware GPS Now
              </button>

              <div style={{ padding: '12px', background: 'var(--bg-muted)', borderRadius: '8px', border: '1px solid var(--border-light)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                  <span style={{ fontSize: '0.88rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <Gauge size={16} color="var(--accent-gold)" />
                    Demo Route Simulator Mode
                  </span>
                  <input
                    type="checkbox"
                    checked={simulationActive}
                    onChange={(e) => setSimulationActive(e.target.checked)}
                    style={{ width: '18px', height: '18px', cursor: 'pointer' }}
                    aria-label="Toggle demo route simulation mode"
                  />
                </div>

                <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                  Animates bus movement along route polyline for live student tracking test.
                </div>

                {simulationActive && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginTop: '10px' }}>
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-dim)' }}>Simulated Speed:</span>
                    <input
                      type="range"
                      min="20"
                      max="70"
                      value={simSpeed}
                      onChange={(e) => setSimSpeed(Number(e.target.value))}
                      style={{ flex: 1 }}
                      aria-label="Adjust simulated speed"
                    />
                    <span style={{ fontSize: '0.85rem', fontWeight: 800, color: 'var(--accent-cyan)' }}>{simSpeed} km/h</span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Quick Route Alerts Broadcast */}
          <div id="driver-alerts" className="card">
            <div className="card-header">
              <div className="card-title">
                <AlertTriangle size={20} color="var(--accent-gold)" />
                Broadcast Route Delay Alert
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <button
                className="btn btn-secondary"
                style={{ justifyContent: 'flex-start', fontSize: '0.85rem' }}
                onClick={() => handleQuickBroadcast('Delayed by 10 mins near Kovur Toll due to heavy morning traffic.', 'WARNING')}
              >
                🚨 10 Min Delay at Kovur Toll
              </button>

              <button
                className="btn btn-secondary"
                style={{ justifyContent: 'flex-start', fontSize: '0.85rem' }}
                onClick={() => handleQuickBroadcast('Bus is arriving at your boarding stop in 2 minutes. Please be ready!', 'INFO')}
              >
                🚌 Arriving at Stop in 2 Mins
              </button>

              <button
                className="btn btn-secondary"
                style={{ justifyContent: 'flex-start', fontSize: '0.85rem' }}
                onClick={() => handleQuickBroadcast('Bus safely arrived at GIST Campus Main Gate.', 'INFO')}
              >
                ✅ Arrived at GIST Campus Gate
              </button>

              <div style={{ display: 'flex', gap: '8px', marginTop: '8px' }}>
                <input
                  type="text"
                  placeholder="Custom alert message to passengers..."
                  value={customAlertText}
                  onChange={(e) => setCustomAlertText(e.target.value)}
                  className="form-input"
                  style={{ fontSize: '0.85rem' }}
                  aria-label="Custom alert text"
                />
                <button
                  className="btn btn-primary"
                  onClick={() => {
                    if (customAlertText.trim()) {
                      handleQuickBroadcast(customAlertText, 'WARNING');
                      setCustomAlertText('');
                    }
                  }}
                  style={{ whiteSpace: 'nowrap' }}
                >
                  Send Alert
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Driver Route Map & Timetable */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {/* Interactive Driver Map */}
          <div className="card" style={{ padding: '16px' }}>
            <div className="card-header">
              <div className="card-title">
                <Navigation size={20} color="var(--accent-cyan)" />
                Active Route Map – {assignedRoute.name}
              </div>
            </div>
            <MapView buses={[assignedBus]} routes={[assignedRoute]} selectedBusId={assignedBus.id} height="400px" />
          </div>

          {/* Route Stop Sequence */}
          <div id="driver-route-waypoints" className="card">
            <div className="card-header">
              <div className="card-title">
                <CheckCircle2 size={20} color="var(--status-live)" />
                Route Waypoints Timetable ({assignedRoute.stops.length} Stops)
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {assignedRoute.stops.map((stop) => (
                <div
                  key={stop.id}
                  style={{
                    display: 'flex',
                    justify: 'space-between',
                    alignItems: 'center',
                    padding: '10px 14px',
                    background: 'var(--bg-muted)',
                    borderRadius: '8px',
                    border: '1px solid var(--border-light)',
                  }}
                >
                  <div>
                    <span style={{ fontSize: '0.78rem', color: 'var(--accent-gold)', fontWeight: 800 }}>
                      Stop #{stop.sequence}
                    </span>
                    <div style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--text-primary)' }}>{stop.name}</div>
                  </div>
                  <div style={{ fontSize: '0.85rem', fontWeight: 800, color: 'var(--accent-cyan)' }}>
                    {stop.time}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

