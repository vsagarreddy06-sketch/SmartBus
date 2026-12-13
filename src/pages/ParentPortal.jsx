import React, { useEffect, useState } from 'react';
import { Bell, Bus, MapPin, UserCheck, Clock, ShieldCheck } from 'lucide-react';
import { MapView } from '../components/MapView';

export function ParentPortal({ currentUser, buses, routes, notifications, activeSubTab }) {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    const load = async () => {
      setError('');
      try {
        const token = window.sessionStorage.getItem('gist-smartbus-token');
        const res = await fetch('/api/parents/me', { headers: token ? { Authorization: `Bearer ${token}` } : {} });
        const payload = await res.json();
        if (!res.ok) throw new Error(payload.error || 'Unable to load linked student.');
        setData(payload);
      } catch (err) {
        setError(err.message);
      }
    };
    load();
  }, [currentUser]);

  if (error) return <div className="page-shell"><div className="feedback-error">{error}</div></div>;
  if (!data) return <div className="page-shell"><div className="loading-skeleton" style={{ height: '220px' }} /></div>;

  const studentNotifications = notifications.filter(
    (item) => item.targetRoute === 'ALL' || item.targetRoute === data.route?.id
  );

  return (
    <div className="page-shell" id="parent-overview">
      <div className="page-heading">
        <h1>Parent Transport Dashboard</h1>
        <p>Authorized view for {data.parent.name}</p>
      </div>

      <div className="dashboard-grid" style={{ marginBottom: '24px' }}>
        <div className="stat-card"><div className="stat-icon cyan"><UserCheck size={22} /></div><div><span>Linked Student</span><strong>{data.student.name}</strong></div></div>
        <div className="stat-card"><div className="stat-icon blue"><Bus size={22} /></div><div><span>Assigned Bus</span><strong>{data.bus?.name || 'Not assigned'}</strong></div></div>
        <div className="stat-card"><div className="stat-icon green"><ShieldCheck size={22} /></div><div><span>Pass Status</span><strong>{data.student.passStatus}</strong></div></div>
      </div>

      <div className="grid-2" style={{ gap: '24px' }}>
        <section className="card">
          <h2>Live journey</h2>
          <MapView buses={data.bus ? [data.bus] : []} routes={data.route ? [data.route] : []} selectedBusId={data.bus?.id} />
        </section>
        <section className="card">
          <h2>Student & route</h2>
          <div className="detail-list">
            <div><MapPin size={16} /><span>Route</span><strong>{data.route?.name || 'Not assigned'}</strong></div>
            <div><MapPin size={16} /><span>Pickup stop</span><strong>{data.student.pickupStop || 'Not assigned'}</strong></div>
            <div><Clock size={16} /><span>Estimated arrival</span><strong>{data.bus?.etaCollege || 'Unavailable'}</strong></div>
          </div>
        </section>
      </div>

      <section className="card" style={{ marginTop: '24px' }}>
        <h2><Bell size={18} /> Recent notifications</h2>
        {studentNotifications.length === 0 ? (
          <p className="empty-state">No transport notifications yet.</p>
        ) : studentNotifications.slice(0, 8).map((item) => (
          <div className="notification-row" key={item.id}>
            <strong>{item.title}</strong>
            <p>{item.message}</p>
          </div>
        ))}
      </section>
    </div>
  );
}
