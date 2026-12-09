import React, { useState } from 'react';
import { Bell, Send, Clock, Users, Bus, Navigation, CheckCircle2, Plus, Trash2 } from 'lucide-react';

export function BroadcastTab({ routes, buses, onPostNotification }) {
  const [form, setForm] = useState({ title: '', message: '', type: 'INFO', targetAudience: 'ALL_STUDENTS', targetRouteId: '', targetBusId: '', scheduledFor: '', isScheduled: false });
  const [sentLog, setSentLog] = useState([]);
  const [isSending, setIsSending] = useState(false);

  const handleSend = async (e) => {
    e.preventDefault();
    setIsSending(true);
    const targetRoute = form.targetAudience === 'ROUTE' ? form.targetRouteId : form.targetAudience === 'DRIVERS' ? 'DRIVERS' : form.targetAudience === 'STAFF' ? 'STAFF' : 'ALL';

    const notif = {
      title: form.title,
      message: form.message,
      type: form.type,
      targetRoute,
      targetAudience: form.targetAudience,
      scheduledFor: form.isScheduled ? form.scheduledFor : null,
      author: 'Transport Administrator',
    };

    await onPostNotification(notif);
    setSentLog(prev => [{ ...notif, id: `LOG-${Date.now()}`, sentAt: new Date().toISOString(), status: form.isScheduled ? 'SCHEDULED' : 'SENT' }, ...prev]);
    setForm({ title: '', message: '', type: 'INFO', targetAudience: 'ALL_STUDENTS', targetRouteId: '', targetBusId: '', scheduledFor: '', isScheduled: false });
    setIsSending(false);
    if (!form.isScheduled) alert('Announcement broadcasted successfully to all recipients!');
    else alert(`Announcement scheduled for ${form.scheduledFor}`);
  };

  const audienceOptions = [
    { value: 'ALL_STUDENTS', label: '📢 All Students', desc: 'Broadcast to every student registered in transport' },
    { value: 'ROUTE', label: '🗺️ Students on Specific Route', desc: 'Target one particular bus route' },
    { value: 'BUS', label: '🚌 Students on Specific Bus', desc: 'Target passengers of one bus' },
    { value: 'DRIVERS', label: '🚗 All Drivers', desc: 'Message to all registered bus drivers' },
    { value: 'STAFF', label: '🔍 Transport Staff', desc: 'Message to faculty verifiers and transport staff' },
    { value: 'ALL', label: '📡 System-wide (All Users)', desc: 'Everyone including students, drivers, and staff' },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      <div className="grid-2" style={{ gap: '24px' }}>
        {/* Compose Form */}
        <div className="card">
          <div className="card-header">
            <div className="card-title"><Bell size={20} color="var(--accent-gold)" /> Compose Broadcast Announcement</div>
          </div>

          <form onSubmit={handleSend} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div className="input-group">
              <label className="input-label">Alert Type</label>
              <div style={{ display: 'flex', gap: '8px' }}>
                {[['INFO', '#06b6d4'], ['WARNING', '#f59e0b'], ['URGENT', '#ef4444']].map(([t, c]) => (
                  <button key={t} type="button" onClick={() => setForm({ ...form, type: t })} style={{ flex: 1, padding: '8px', borderRadius: '8px', border: `2px solid ${form.type === t ? c : 'var(--border-light)'}`, background: form.type === t ? `${c}22` : 'transparent', color: form.type === t ? c : 'var(--text-secondary)', fontWeight: 600, fontSize: '0.85rem' }}>
                    {t}
                  </button>
                ))}
              </div>
            </div>

            <div className="input-group">
              <label className="input-label">Target Audience</label>
              <select value={form.targetAudience} onChange={e => setForm({ ...form, targetAudience: e.target.value })} className="form-select">
                {audienceOptions.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-dim)', marginTop: '4px' }}>
                {audienceOptions.find(o => o.value === form.targetAudience)?.desc}
              </div>
            </div>

            {form.targetAudience === 'ROUTE' && (
              <div className="input-group">
                <label className="input-label">Select Route</label>
                <select value={form.targetRouteId} onChange={e => setForm({ ...form, targetRouteId: e.target.value })} className="form-select">
                  <option value="">-- Choose a route --</option>
                  {routes.map(r => <option key={r.id} value={r.id}>{r.name}</option>)}
                </select>
              </div>
            )}

            {form.targetAudience === 'BUS' && (
              <div className="input-group">
                <label className="input-label">Select Bus</label>
                <select value={form.targetBusId} onChange={e => setForm({ ...form, targetBusId: e.target.value })} className="form-select">
                  <option value="">-- Choose a bus --</option>
                  {buses.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
                </select>
              </div>
            )}

            <div className="input-group">
              <label className="input-label">Announcement Title</label>
              <input type="text" required placeholder="e.g. Morning Transport Delay Notice" value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} className="form-input" />
            </div>

            <div className="input-group">
              <label className="input-label">Message Body</label>
              <textarea required rows="4" placeholder="Type the full message to broadcast to all students..." value={form.message} onChange={e => setForm({ ...form, message: e.target.value })} className="form-textarea" />
            </div>

            {/* Scheduling Option */}
            <div style={{ padding: '12px 14px', background: 'rgba(7,15,30,0.6)', borderRadius: '8px', border: '1px solid var(--border-light)' }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontSize: '0.88rem', fontWeight: 600 }}>
                <input type="checkbox" checked={form.isScheduled} onChange={e => setForm({ ...form, isScheduled: e.target.checked })} />
                <Clock size={16} color="var(--accent-cyan)" /> Schedule for Future Date/Time
              </label>
              {form.isScheduled && (
                <input type="datetime-local" value={form.scheduledFor} onChange={e => setForm({ ...form, scheduledFor: e.target.value })} className="form-input" style={{ marginTop: '10px' }} required={form.isScheduled} />
              )}
            </div>

            <button type="submit" className="btn btn-primary" style={{ padding: '12px' }} disabled={isSending}>
              <Send size={16} /> {isSending ? 'Sending...' : form.isScheduled ? 'Schedule Announcement' : 'Broadcast Immediately'}
            </button>
          </form>
        </div>

        {/* Sent Log */}
        <div className="card">
          <div className="card-header">
            <div className="card-title"><CheckCircle2 size={20} color="#34d399" /> Sent / Scheduled Announcements</div>
          </div>

          {sentLog.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '40px 20px', color: 'var(--text-dim)' }}>
              <Bell size={40} color="var(--border-light)" style={{ marginBottom: '12px' }} />
              <p>No announcements sent yet in this session.</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {sentLog.map(l => (
                <div key={l.id} style={{ padding: '10px 14px', background: 'rgba(7,15,30,0.6)', borderRadius: '8px', borderLeft: `3px solid ${l.type === 'WARNING' ? '#f59e0b' : l.type === 'URGENT' ? '#ef4444' : '#06b6d4'}` }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                    <span style={{ fontWeight: 600, fontSize: '0.88rem' }}>{l.title}</span>
                    <span style={{ fontSize: '0.72rem', padding: '2px 8px', borderRadius: '4px', background: l.status === 'SCHEDULED' ? 'rgba(245,158,11,0.2)' : 'rgba(16,185,129,0.2)', color: l.status === 'SCHEDULED' ? '#f59e0b' : '#34d399' }}>{l.status}</span>
                  </div>
                  <div style={{ fontSize: '0.76rem', color: 'var(--text-dim)' }}>
                    To: <strong style={{ color: 'var(--text-secondary)' }}>{l.targetAudience}</strong> • {new Date(l.sentAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    {l.scheduledFor && <span> • Scheduled: {new Date(l.scheduledFor).toLocaleString()}</span>}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
