import React, { useEffect, useState } from 'react';
import { ShieldCheck, QrCode, Search, CheckCircle2, XCircle, AlertTriangle, User, Bus, MapPin, Clock, History, RefreshCw, Camera } from 'lucide-react';

const fallbackStudentPhoto = 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80';

export function StaffPortal({ currentUser, students, verifications, onVerifyPass, activeSubTab }) {
  const [searchInput, setSearchInput] = useState('');
  const [lastResult, setLastResult] = useState(null);
  const [isVerifying, setIsVerifying] = useState(false);

  useEffect(() => {
    const sectionIds = {
      verification: 'staff-verification',
      'boarding-history': 'staff-history',
    };
    const section = document.getElementById(sectionIds[activeSubTab]);
    section?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [activeSubTab]);

  const handleVerifySubmit = async (e) => {
    e.preventDefault();
    if (!searchInput.trim()) return;

    setIsVerifying(true);
    try {
      const res = await fetch('/api/passes/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          qrCodeOrPassNo: searchInput.trim(),
          verifierName: currentUser?.name || 'Prof. K. Ramanaiah Naidu',
        }),
      });
      const data = await res.json();
      setIsVerifying(false);
      setLastResult(data);
      if (data.verificationRecord) {
        onVerifyPass(data.verificationRecord);
      }
    } catch (err) {
      setIsVerifying(false);
      // Client fallback matching
      const found = students.find(
        (s) =>
          (s.passNumber && s.passNumber.toUpperCase() === searchInput.trim().toUpperCase()) ||
          (s.rollNumber && s.rollNumber.toUpperCase() === searchInput.trim().toUpperCase())
      );
      const isVal = found && found.hasTransportRegistration && found.passStatus === 'ACTIVE';
      
      let bannerText = 'INVALID TRANSPORT PASS';
      let invalidReason = 'Student Pass Code Not Found in Records';
      if (found) {
        if (!found.hasTransportRegistration || found.passStatus === 'NONE') {
          bannerText = 'INVALID TRANSPORT PASS';
          invalidReason = 'No Active Transport Registration';
        } else if (found.passStatus === 'EXPIRED') {
          bannerText = 'INVALID TRANSPORT PASS – EXPIRED';
          invalidReason = `Pass Expired on ${found.expiryDate || 'past date'}`;
        } else if (found.passStatus === 'SUSPENDED') {
          bannerText = 'INVALID TRANSPORT PASS – SUSPENDED';
          invalidReason = 'Pass Suspended by Administrator';
        } else if (found.passStatus === 'ACTIVE') {
          bannerText = 'VALID TRANSPORT PASS';
          invalidReason = 'Approved Boarding Verified';
        }
      }

      setLastResult({
        verified: isVal,
        bannerText: bannerText,
        bannerReason: invalidReason,
        student: found,
        timestamp: new Date().toISOString(),
      });
    }
  };

  const handleQuickScanDemo = (passOrRoll) => {
    setSearchInput(passOrRoll);
    setTimeout(() => {
      const found = students.find(
        (s) =>
          (s.passNumber && s.passNumber.toUpperCase() === passOrRoll.toUpperCase()) ||
          (s.rollNumber && s.rollNumber.toUpperCase() === passOrRoll.toUpperCase())
      );
      const isVal = found && found.hasTransportRegistration && found.passStatus === 'ACTIVE';
      
      let bannerText = 'INVALID TRANSPORT PASS';
      let invalidReason = 'Invalid QR Code / Pass Not Found';
      if (found) {
        if (!found.hasTransportRegistration || found.passStatus === 'NONE') {
          bannerText = 'INVALID TRANSPORT PASS';
          invalidReason = 'No Active Transport Registration';
        } else if (found.passStatus === 'EXPIRED') {
          bannerText = 'INVALID TRANSPORT PASS – EXPIRED';
          invalidReason = 'Pass Expired';
        } else if (found.passStatus === 'SUSPENDED') {
          bannerText = 'INVALID TRANSPORT PASS – SUSPENDED';
          invalidReason = 'Pass Suspended';
        } else if (found.passStatus === 'ACTIVE') {
          bannerText = 'VALID TRANSPORT PASS';
          invalidReason = 'Approved Boarding Verified';
        }
      }

      const record = {
        id: `VERIF-${Date.now().toString().slice(-5)}`,
        studentId: found?.id || 'STU-UNKNOWN',
        studentName: found?.name || 'Unknown Student',
        rollNumber: found?.rollNumber || passOrRoll,
        passNumber: found?.passNumber || 'N/A',
        busName: found?.assignedBusName || 'N/A',
        routeName: found?.assignedRouteName || 'N/A',
        boardingStop: found?.pickupStop || 'N/A',
        verifiedBy: currentUser?.name || 'Prof. K. Ramanaiah Naidu',
        verificationTime: new Date().toISOString(),
        status: isVal ? 'VALID' : 'INVALID',
        remarks: invalidReason,
      };

      setLastResult({
        verified: isVal,
        bannerText: bannerText,
        bannerReason: invalidReason,
        student: found,
        timestamp: new Date().toISOString(),
      });
      onVerifyPass(record);
    }, 200);
  };

  return (
    <div className="page-shell" style={{ maxWidth: '1240px' }}>
      {/* Staff Identity Bar */}
      <div
        style={{
          display: 'flex',
          justify: 'space-between',
          alignItems: 'center',
          background: 'var(--bg-card)',
          padding: '16px 24px',
          borderRadius: 'var(--radius-md)',
          border: '1px solid var(--border-cyan)',
          marginBottom: '24px',
          flexWrap: 'wrap',
          gap: '12px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
          <div
            style={{
              width: '44px',
              height: '44px',
              borderRadius: '12px',
              background: 'linear-gradient(135deg, #0284c7, #06b6d4)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#fff',
            }}
          >
            <ShieldCheck size={24} />
          </div>
          <div>
            <div style={{ fontSize: '1.15rem', fontWeight: 800 }}>
              Faculty & Staff Transport Verification Portal
            </div>
            <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
              Verifier: <strong>{currentUser?.name || 'Prof. K. Ramanaiah Naidu'}</strong> ({currentUser?.designation || 'Transport Inspector'})
            </div>
          </div>
        </div>

        <span className="badge badge-live" style={{ fontSize: '0.8rem', padding: '6px 14px' }}>
          LIVE QR VERIFICATION ACTIVE
        </span>
      </div>

      {/* Main Grid: QR Scanner Input + Verification Result */}
      <div className="grid-2" style={{ gap: '24px', marginBottom: '32px' }}>
        {/* Left Column: Pass Search & Quick Scanners */}
        <div id="staff-verification" className="card">
          <div className="card-header">
            <div className="card-title">
              <QrCode size={20} color="var(--accent-cyan)" />
              Scan QR Code or Search Pass Serial
            </div>
          </div>

          <form onSubmit={handleVerifySubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div className="input-group">
              <label className="input-label">Pass Serial Number or Student Roll Number</label>
              <div style={{ display: 'flex', gap: '8px' }}>
                <input
                  type="text"
                  required
                  placeholder="e.g. GIST-TP-2026-000001 or 222G1A0501"
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  className="form-input"
                  style={{ fontSize: '0.95rem' }}
                  aria-label="Pass serial or roll number"
                />
                <button type="submit" className="btn btn-primary" disabled={isVerifying}>
                  <Search size={18} /> Verify
                </button>
              </div>
            </div>

            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => alert('Starting camera stream for live QR scan...\nPoint camera at GIST Digital Transport Pass.')}
              style={{ justifyContent: 'center', minHeight: '48px', border: '1px dashed var(--border-cyan)' }}
            >
              <Camera size={20} color="var(--accent-cyan)" /> Activate Smartphone Camera Scanner
            </button>

            <div style={{ fontSize: '0.8rem', color: 'var(--text-dim)', textAlign: 'center', margin: '4px 0' }}>
              — OR QUICK PRESET TEST SCANS —
            </div>

            {/* Quick Preset Buttons */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <button
                type="button"
                className="btn btn-secondary"
                style={{ justifyContent: 'flex-start', fontSize: '0.84rem' }}
                onClick={() => handleQuickScanDemo('GIST-TP-2026-000001')}
              >
                ✅ Test Valid Active Pass (Ananya - 222G1A0501)
              </button>

              <button
                type="button"
                className="btn btn-secondary"
                style={{ justifyContent: 'flex-start', fontSize: '0.84rem' }}
                onClick={() => handleQuickScanDemo('GIST-TP-2025-000088')}
              >
                ⚠️ Test Expired Pass (Pooja - 212G1A0305)
              </button>

              <button
                type="button"
                className="btn btn-secondary"
                style={{ justifyContent: 'flex-start', fontSize: '0.84rem' }}
                onClick={() => handleQuickScanDemo('242G1A0589')}
              >
                ❌ Test Unregistered Student (Rahul - 242G1A0589)
              </button>
            </div>
          </form>
        </div>

        {/* Right Column: Verification Status Banner (Clear text + icon + color) */}
        <div>
          {!lastResult ? (
            <div className="card empty-state" style={{ padding: '48px 20px' }}>
              <QrCode className="empty-state-icon" size={44} />
              <div className="empty-state-title">Ready for Boarding Verification</div>
              <div className="empty-state-desc">
                Scan student digital pass QR code or enter roll number to inspect transport eligibility.
              </div>
            </div>
          ) : (
            <div
              className="card"
              style={{
                border: `3px solid ${lastResult.verified ? '#10b981' : '#ef4444'}`,
                padding: '24px',
                background: lastResult.verified
                  ? 'linear-gradient(135deg, rgba(24,128,75,0.08), var(--bg-card))'
                  : 'linear-gradient(135deg, rgba(180,35,24,0.08), var(--bg-card))',
                boxShadow: lastResult.verified ? '0 0 25px rgba(16,185,129,0.25)' : '0 0 25px rgba(239,68,68,0.25)',
              }}
            >
              {/* Large Status Banner */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '16px',
                  padding: '18px 20px',
                  borderRadius: 'var(--radius-md)',
                  background: lastResult.verified ? 'rgba(16, 185, 129, 0.22)' : 'rgba(239, 68, 68, 0.22)',
                  border: `2px solid ${lastResult.verified ? '#10b981' : '#ef4444'}`,
                  marginBottom: '20px',
                }}
              >
                {lastResult.verified ? (
                  <CheckCircle2 size={42} color="#34d399" />
                ) : (
                  <XCircle size={42} color="#f87171" />
                )}

                <div>
                <div style={{ fontSize: 'clamp(1.1rem, 4vw, 1.6rem)', fontWeight: 800, color: lastResult.verified ? '#34d399' : '#f87171', letterSpacing: '-0.01em', wordBreak: 'break-word' }}>
                    {lastResult.bannerText}
                  </div>
                  <div style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--text-primary)', marginTop: '2px' }}>
                    Reason: {lastResult.bannerReason}
                  </div>
                </div>
              </div>

              {/* Student Verified Profile Details */}
              {lastResult.student ? (
                <div style={{ display: 'grid', gridTemplateColumns: '95px 1fr', gap: '16px', fontSize: '0.9rem' }}>
                  <img
                    src={lastResult.student.photo || fallbackStudentPhoto}
                    alt={lastResult.student.name}
                    onError={(event) => {
                      if (event.currentTarget.src !== fallbackStudentPhoto) {
                        event.currentTarget.src = fallbackStudentPhoto;
                      }
                    }}
                    style={{ width: '95px', height: '110px', borderRadius: '10px', objectFit: 'cover', border: '2px solid var(--accent-cyan)' }}
                  />

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                    <div style={{ fontSize: '1.2rem', fontWeight: 800, color: 'var(--text-primary)' }}>{lastResult.student.name}</div>
                    <div style={{ color: 'var(--accent-gold)', fontWeight: 800 }}>Roll No: {lastResult.student.rollNumber}</div>
                    <div style={{ color: 'var(--text-secondary)' }}>
                      Dept: {lastResult.student.department} ({lastResult.student.year})
                    </div>
                    <div style={{ marginTop: '6px', paddingTop: '6px', borderTop: '1px dashed var(--border-light)', display: 'flex', flexWrap: 'wrap', gap: '14px' }}>
                      <div>Bus: <strong style={{ color: 'var(--text-primary)' }}>{lastResult.student.assignedBusName}</strong></div>
                      <div>Stop: <strong style={{ color: 'var(--accent-cyan)' }}>{lastResult.student.pickupStop}</strong></div>
                    </div>
                  </div>
                </div>
              ) : (
                <div style={{ padding: '12px', background: 'var(--bg-muted)', borderRadius: '8px', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                  No student account associated with pass serial <strong>"{searchInput}"</strong>.
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Boarding Verification History Log Table */}
      <div id="staff-history" className="card">
        <div className="card-header">
          <div className="card-title">
            <History size={20} color="var(--accent-cyan)" />
            Recent Boarding Verification Logs
          </div>
        </div>

        <div className="responsive-table">
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.86rem', textAlign: 'left' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border-light)', color: 'var(--text-secondary)' }}>
                <th style={{ padding: '10px' }}>Time</th>
                <th style={{ padding: '10px' }}>Student Name</th>
                <th style={{ padding: '10px' }}>Roll Number</th>
                <th style={{ padding: '10px' }}>Bus & Boarding Stop</th>
                <th style={{ padding: '10px' }}>Verified By</th>
                <th style={{ padding: '10px', textAlign: 'right' }}>Status</th>
              </tr>
            </thead>
            <tbody>
              {verifications.map((v) => (
                <tr key={v.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                  <td style={{ padding: '10px', color: 'var(--text-dim)' }}>
                    {new Date(v.verificationTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </td>
                  <td style={{ padding: '10px', fontWeight: 700 }}>{v.studentName}</td>
                  <td style={{ padding: '10px', color: 'var(--accent-cyan)', fontWeight: 700 }}>{v.rollNumber}</td>
                  <td style={{ padding: '10px' }}>{v.busName} ({v.boardingStop})</td>
                  <td style={{ padding: '10px' }}>{v.verifiedBy}</td>
                  <td style={{ padding: '10px', textAlign: 'right' }}>
                    <span className={`badge ${v.status === 'VALID' ? 'badge-live' : 'badge-maintenance'}`}>
                      {v.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

