import React, { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap } from 'react-leaflet';
import L from 'leaflet';
import { Plus, Minus, RotateCcw, Maximize2, Minimize2 } from 'lucide-react';

function getGpsStatus(bus) {
  if (bus.status === 'STOPPED') return 'OFFLINE';
  const lastUpdated = bus.currentLocation?.lastUpdated;
  if (!lastUpdated) return 'OFFLINE';
  const ageSeconds = (Date.now() - new Date(lastUpdated).getTime()) / 1000;
  if (!Number.isFinite(ageSeconds) || ageSeconds > 300) return 'STALE';
  if (ageSeconds >= 90) return 'STALE';
  return 'LIVE';
}

// Custom SVG Icons for Leaflet
const createBusIcon = (busNumber, status) => {
  const isLive = status === 'LIVE';
  const color = isLive ? '#06b6d4' : status === 'DELAYED' ? '#f59e0b' : '#64748b';
  
  return L.divIcon({
    className: 'custom-bus-icon-wrapper',
    html: `
      <div style="
        position: relative;
        width: 44px;
        height: 44px;
        background: linear-gradient(135deg, ${color}, #0284c7);
        border: 2px solid #ffffff;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        color: #ffffff;
        box-shadow: 0 0 18px ${color};
      ">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
          <rect x="2" y="4" width="20" height="14" rx="2"/>
          <path d="M8 6v6"/>
          <path d="M16 6v6"/>
          <path d="M2 12h20"/>
          <circle cx="7" cy="18" r="2"/>
          <circle cx="17" cy="18" r="2"/>
        </svg>
        <span style="
          position: absolute;
          bottom: -6px;
          background: #0f172a;
          color: #fff;
          font-size: 9px;
          font-weight: 800;
          padding: 1px 6px;
          border-radius: 6px;
          border: 1px solid ${color};
          white-space: nowrap;
        ">
          ${busNumber.replace('Bus ', 'B-')}
        </span>
      </div>
    `,
    iconSize: [44, 44],
    iconAnchor: [22, 22],
    popupAnchor: [0, -22],
  });
};

const createStopIcon = (seq, stopName) => {
  return L.divIcon({
    className: 'custom-stop-icon-wrapper',
    html: `
      <div style="
        width: 26px;
        height: 26px;
        background: #0d1a2d;
        border: 2px solid #f59e0b;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        color: #f59e0b;
        font-size: 11px;
        font-weight: 800;
        box-shadow: 0 2px 8px rgba(0,0,0,0.5);
      ">
        ${seq}
      </div>
    `,
    iconSize: [26, 26],
    iconAnchor: [13, 13],
    popupAnchor: [0, -13],
  });
};

const createGistCampusIcon = () => {
  return L.divIcon({
    className: 'custom-gist-icon-wrapper',
    html: `
      <div style="
        width: 50px;
        height: 50px;
        background: linear-gradient(135deg, #10b981, #047857);
        border: 3px solid #ffffff;
        border-radius: 14px;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        color: #ffffff;
        box-shadow: 0 0 22px rgba(16, 185, 129, 0.8);
      ">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M22 10v6M2 10l10-5 10 5-10 5z"/>
          <path d="M6 12v5c3 3 9 3 12 0v-5"/>
        </svg>
        <span style="font-size: 8px; font-weight: 800; text-transform: uppercase;">GIST</span>
      </div>
    `,
    iconSize: [50, 50],
    iconAnchor: [25, 25],
    popupAnchor: [0, -25],
  });
};

// Map Recenter Helper Component
function MapRecenter({ center }) {
  const map = useMap();
  const { lat, lng, zoom } = center;
  useEffect(() => {
    if (Number.isFinite(lat) && Number.isFinite(lng)) {
      map.flyTo([lat, lng], zoom, { duration: 1.2 });
    }
  }, [lat, lng, map, zoom]);
  return null;
}

// Map Controls Overlay Helper Component
function MapControlsHandler({ onRecenter, isFullscreen, onToggleFullscreen }) {
  const map = useMap();

  return (
    <div className="map-controls-overlay">
      <button
        className="map-control-btn"
        onClick={() => map.zoomIn()}
        title="Zoom In"
        aria-label="Zoom In"
      >
        <Plus size={18} />
      </button>
      <button
        className="map-control-btn"
        onClick={() => map.zoomOut()}
        title="Zoom Out"
        aria-label="Zoom Out"
      >
        <Minus size={18} />
      </button>
      <button
        className="map-control-btn"
        onClick={() => onRecenter && onRecenter(map)}
        title="Recenter Map"
        aria-label="Recenter Map"
      >
        <RotateCcw size={16} />
      </button>
      <button
        className="map-control-btn"
        onClick={onToggleFullscreen}
        title={isFullscreen ? 'Exit Full Screen' : 'Full Screen Map'}
        aria-label="Toggle Fullscreen Map"
      >
        {isFullscreen ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
      </button>
    </div>
  );
}

export function MapView({ buses = [], selectedBusId = null, routes = [], activeRouteId = null, height = '500px' }) {
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [tileLayerRetry, setTileLayerRetry] = useState(0);
  const [mapLoadError, setMapLoadError] = useState(false);

  const gistCampusCoords = [14.4882639, 79.9552124];

  const selectedBus = buses.find((b) => b.id === selectedBusId);
  const targetBus = selectedBus || buses[0];

  const mapCenter = selectedBus?.currentLocation
    ? { lat: selectedBus.currentLocation.lat, lng: selectedBus.currentLocation.lng, zoom: 13 }
    : { lat: gistCampusCoords[0], lng: gistCampusCoords[1], zoom: 15 };

  // Determine routes to display
  const activeRoutes = activeRouteId
    ? routes.filter((r) => r.id === activeRouteId)
    : targetBus
    ? routes.filter((r) => r.id === targetBus.routeId)
    : routes;

  const handleRecenter = (mapInstance) => {
    mapInstance.flyTo([mapCenter.lat, mapCenter.lng], mapCenter.zoom, { duration: 1 });
  };

  const handleMapRetry = () => {
    setMapLoadError(false);
    setTileLayerRetry((retryCount) => retryCount + 1);
  };

  return (
    <div
      style={{
        width: '100%',
        height: isFullscreen ? '100vh' : height,
        position: isFullscreen ? 'fixed' : 'relative',
        top: isFullscreen ? 0 : 'auto',
        left: isFullscreen ? 0 : 'auto',
        right: isFullscreen ? 0 : 'auto',
        bottom: isFullscreen ? 0 : 'auto',
        zIndex: isFullscreen ? 2500 : 1,
        borderRadius: isFullscreen ? 0 : 'var(--radius-md)',
        overflow: 'hidden',
      }}
    >
      <MapContainer
        center={gistCampusCoords}
        zoom={15}
        scrollWheelZoom={true}
        zoomControl={false}
        style={{ width: '100%', height: '100%' }}
      >
        <TileLayer
          key={tileLayerRetry}
          attribution='Tiles &copy; <a href="https://www.esri.com/">Esri</a> — Source: Esri, TomTom, Garmin, FAO, NOAA, USGS, OpenStreetMap contributors, and the GIS User Community'
          url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}"
          eventHandlers={{ tileerror: () => setMapLoadError(true) }}
        />

        <MapRecenter center={mapCenter} />

        <MapControlsHandler
          onRecenter={handleRecenter}
          isFullscreen={isFullscreen}
          onToggleFullscreen={() => setIsFullscreen(!isFullscreen)}
        />

        {/* Render Route Polylines & Stops */}
        {activeRoutes.map((route) => (
          <React.Fragment key={route.id}>
            {route.polyline && route.polyline.length > 0 && (
              <Polyline
                positions={route.polyline}
                pathOptions={{
                  color: '#06b6d4',
                  weight: 5,
                  opacity: 0.85,
                  dashArray: '1, 2',
                }}
              />
            )}

            {/* Render Stops */}
            {route.stops &&
              route.stops.map((stop) => (
                <Marker
                  key={stop.id}
                  position={[stop.lat, stop.lng]}
                  icon={createStopIcon(stop.sequence, stop.name)}
                >
                  <Popup>
                    <div style={{ padding: '4px' }}>
                      <div style={{ fontSize: '0.75rem', color: 'var(--accent-gold)', fontWeight: 800 }}>
                        Stop #{stop.sequence}
                      </div>
                      <div style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--text-primary)', margin: '2px 0' }}>
                        {stop.name}
                      </div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                        Pickup Time: <strong style={{ color: 'var(--text-primary)' }}>{stop.time}</strong>
                      </div>
                    </div>
                  </Popup>
                </Marker>
              ))}
          </React.Fragment>
        ))}

        {/* Render GIST Campus Marker */}
        <Marker position={gistCampusCoords} icon={createGistCampusIcon()}>
          <Popup>
            <div style={{ textAlign: 'center', padding: '6px' }}>
              <div style={{ fontSize: '0.95rem', fontWeight: 800, color: 'var(--status-live)' }}>
                Geethanjali Institute of Science & Technology (GIST)
              </div>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
                3rd Mile, Nellore-Bombay Highway, Gangavaram (V), Kovur (M), SPSR Nellore, AP 524137
              </p>
              <a
                href="https://www.google.com/maps/dir/?api=1&destination=14.4882639%2C79.9552124"
                target="_blank"
                rel="noreferrer"
                style={{ color: 'var(--accent-cyan)', fontSize: '0.8rem' }}
              >
                Get directions
              </a>
              <div style={{ marginTop: '6px', fontSize: '0.75rem', color: 'var(--accent-cyan)', fontWeight: 700 }}>
                Main Campus Transport Destination
              </div>
            </div>
          </Popup>
        </Marker>

        {/* Render Active Buses */}
        {buses.map((bus) => {
          if (!bus.currentLocation || !bus.currentLocation.lat) return null;
          const gpsStatus = getGpsStatus(bus);

          return (
            <Marker
              key={bus.id}
              position={[bus.currentLocation.lat, bus.currentLocation.lng]}
              icon={createBusIcon(bus.name, getGpsStatus(bus))}
            >
              <Popup>
                <div style={{ padding: '6px', minWidth: '190px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                    <span style={{ fontSize: '0.95rem', fontWeight: 800, color: 'var(--text-primary)' }}>{bus.name}</span>
                    <span
                      style={{
                        fontSize: '0.7rem',
                        padding: '2px 6px',
                        borderRadius: '4px',
                        fontWeight: 800,
                        background: gpsStatus === 'LIVE' ? 'var(--badge-live-bg)' : gpsStatus === 'STALE' ? 'var(--badge-delayed-bg)' : 'var(--badge-stopped-bg)',
                        color: gpsStatus === 'LIVE' ? 'var(--badge-live-text)' : gpsStatus === 'STALE' ? 'var(--badge-delayed-text)' : 'var(--badge-stopped-text)',
                      }}
                    >
                      {gpsStatus}
                    </span>
                  </div>

                  <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                    <div>
                      Registration: <strong style={{ color: 'var(--text-primary)' }}>{bus.busNumber}</strong>
                    </div>
                    <div>
                      Driver: <strong style={{ color: 'var(--text-primary)' }}>{bus.driverName}</strong> ({bus.driverPhone})
                    </div>
                    <div>
                      Current Speed: <strong style={{ color: 'var(--accent-cyan)' }}>{bus.speed} km/h</strong>
                    </div>
                    <div>
                      Next Stop: <strong style={{ color: 'var(--accent-gold)' }}>{bus.nextStopName}</strong>
                    </div>
                    <div>
                      ETA Campus: <strong style={{ color: 'var(--status-live)' }}>{bus.etaCollege}</strong>
                    </div>
                  </div>
                </div>
              </Popup>
            </Marker>
          );
        })}
      </MapContainer>
      {mapLoadError && (
        <div
          role="alert"
          aria-live="polite"
          style={{ position: 'absolute', top: '12px', left: '12px', right: '12px', zIndex: 1100, display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '10px', padding: '10px 12px', borderRadius: '8px', background: 'rgba(7, 15, 30, 0.96)', border: '1px solid rgba(245, 158, 11, 0.6)', color: '#fff', fontSize: '0.85rem' }}
        >
          <span>Map tiles could not be loaded. Check your connection and try again.</span>
          <button type="button" className="btn btn-secondary" onClick={handleMapRetry}>
            Retry Map
          </button>
        </div>
      )}
    </div>
  );
}

