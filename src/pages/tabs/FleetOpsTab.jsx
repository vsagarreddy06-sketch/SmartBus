import React, { useState } from 'react';
import { Bus, Users, Navigation, CheckCircle2, Clock, AlertTriangle, Activity, TrendingUp, ShieldCheck, Gauge, Radio } from 'lucide-react';

export function FleetOpsTab({ buses, routes, drivers, students, notifications }) {
  const activeBuses = buses.filter(b => b.status === 'ON_TRIP');
  const stoppedBuses = buses.filter(b => b.status === 'STOPPED');
  const maintenanceBuses = buses.filter(b => b.status === 'MAINTENANCE');
  const delayedBuses = buses.filter(b => b.status === 'DELAYED');
  const activeDrivers = drivers.filter(d => d.status === 'ON_DUTY');
  const activePassStudents = students.filter(s => s.passStatus === 'ACTIVE');
  const totalStudents = students.filter(s => s.hasTransportRegistration).length;

  const MetricCard = ({ icon, label, value, sub, color, border }) => (
    <div className="card" style={{ borderLeft: `4px solid ${border || color}`, display: 'flex', flexDirection: 'column', gap: '6px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
        <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: `${color}22`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          {React.cloneElement(icon, { size: 20, color })}
        </div>
        <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{label}</div>
      </div>
      <div style={{ fontSize: '2rem', fontWeight: 800, color, lineHeight: 1 }}>{value}</div>
      {sub && <div style={{ fontSize: '0.78rem', color: 'var(--text-dim)' }}>{sub}</div>}
    </div>
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Key Metrics */}
      <div className="grid-4" style={{ gap: '16px' }}>
        <MetricCard icon={<Bus />} label="Total Registered Buses" value={buses.length} sub={`${activeBuses.length} currently on trip`} color="#06b6d4" />
        <MetricCard icon={<Activity />} label="Active Trips Now" value={activeBuses.length} sub={`${delayedBuses.length} delayed`} color="#10b981" />
        <MetricCard icon={<Users />} label="Active Drivers On Duty" value={activeDrivers.length} sub={`of ${drivers.length} total`} color="#f59e0b" />
        <MetricCard icon={<ShieldCheck />} label="Students with Active Passes" value={activePassStudents.length} sub={`of ${totalStudents} registered`} color="#a855f7" />
      </div>

      {/* Secondary Stats */}
      <div className="grid-4" style={{ gap: '16px' }}>
        <MetricCard icon={<Navigation />} label="Active Routes" value={routes.length} sub="All operational" color="#0284c7" />
        <MetricCard icon={<CheckCircle2 />} label="Trips Completed Today" value={3} sub="On-time performance: 94%" color="#34d399" />
        <MetricCard icon={<AlertTriangle />} label="Buses Under Maintenance" value={maintenanceBuses.length} sub={maintenanceBuses.map(b => b.name).join(', ') || 'None'} color="#ef4444" />
        <MetricCard icon={<Clock />} label="Avg ETA to Campus" value="22 mins" sub="Based on current locations" color="#8b5cf6" />
      </div>

      <div className="card">
        <div className="card-header">
          <div className="card-title"><Radio size={20} color="var(--accent-cyan)" /> Real-Time Fleet Status</div>
          <span className="badge badge-live">LIVE FEED</span>
        </div>
        <style>{`
          .fleet-bus-row { display: grid; grid-template-columns: 2fr 1fr 1fr 1fr 80px; align-items: center; gap: 12px; padding: 12px 16px; background: rgba(7,15,30,0.6); border-radius: 8px; }
          @media (max-width: 700px) {
            .fleet-bus-row { grid-template-columns: 1fr 1fr; gap: 8px; padding: 12px; }
            .fleet-bus-name { grid-column: 1 / -1; }
            .fleet-bus-badge { grid-column: 1 / -1; text-align: left; }
          }
          @media (max-width: 400px) {
            .fleet-bus-row { grid-template-columns: 1fr; }
          }
        `}</style>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {buses.map(bus => {
            const pct = Math.round((bus.assignedStudentsCount / bus.capacity) * 100);
            const statusColor = bus.status === 'ON_TRIP' ? '#34d399' : bus.status === 'DELAYED' ? '#f59e0b' : bus.status === 'MAINTENANCE' ? '#ef4444' : '#94a3b8';
            return (
              <div key={bus.id} className="fleet-bus-row" style={{ borderLeft: `3px solid ${statusColor}` }}>
                <div className="fleet-bus-name">
                  <div style={{ fontWeight: 600, fontSize: '0.92rem' }}>{bus.name}</div>
                  <div style={{ fontSize: '0.76rem', color: 'var(--text-dim)' }}>{bus.busNumber} • Driver: {bus.driverName}</div>
                </div>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-dim)' }}>Speed</div>
                  <div style={{ fontWeight: 700, color: '#fff' }}>{bus.speed} km/h</div>
                </div>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-dim)' }}>ETA Campus</div>
                  <div style={{ fontWeight: 700, color: 'var(--accent-cyan)' }}>{bus.etaCollege}</div>
                </div>
                <div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-dim)', marginBottom: '4px' }}>Occupancy {pct}%</div>
                  <div style={{ width: '100%', height: '6px', background: 'rgba(255,255,255,0.1)', borderRadius: '3px' }}>
                    <div style={{ width: `${Math.min(pct, 100)}%`, height: '100%', borderRadius: '3px', background: pct >= 90 ? '#ef4444' : pct >= 75 ? '#f59e0b' : '#10b981' }} />
                  </div>
                  <div style={{ fontSize: '0.72rem', color: 'var(--text-dim)', marginTop: '2px' }}>{bus.assignedStudentsCount}/{bus.capacity} seats</div>
                </div>
                <div className="fleet-bus-badge" style={{ textAlign: 'right' }}>
                  <span className={`badge ${bus.status === 'ON_TRIP' ? 'badge-live' : bus.status === 'DELAYED' ? 'badge-delayed' : bus.status === 'MAINTENANCE' ? 'badge-maintenance' : 'badge-stopped'}`} style={{ fontSize: '0.7rem' }}>
                    {bus.status}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Recent System Notifications */}
      <div className="card">
        <div className="card-header">
          <div className="card-title"><AlertTriangle size={18} color="var(--accent-gold)" /> Recent Transport Alerts</div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {notifications.slice(0, 5).map(n => (
            <div key={n.id} style={{ padding: '8px 14px', background: 'rgba(7,15,30,0.5)', borderRadius: '8px', borderLeft: `3px solid ${n.type === 'WARNING' ? '#f59e0b' : '#06b6d4'}`, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div style={{ fontWeight: 600, fontSize: '0.88rem' }}>{n.title}</div>
                <div style={{ fontSize: '0.76rem', color: 'var(--text-secondary)' }}>{n.message?.substring(0, 100)}...</div>
              </div>
              <span className={`badge ${n.type === 'WARNING' ? 'badge-delayed' : 'badge-live'}`} style={{ fontSize: '0.7rem', whiteSpace: 'nowrap' }}>{n.type}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
