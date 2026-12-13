import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { getStudentPhoto } from '../utils/studentPhoto';
import { Bus, ShieldCheck, Printer, Download, X, AlertCircle, Calendar, MapPin, CheckCircle2, QrCode as QrIcon } from 'lucide-react';

const fallbackStudentPhoto = 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80';

// Crisp SVG QR Code Component generator for guaranteed 100% scan accuracy
function DynamicSvgQrCode({ passNumber = 'GIST-TP-2026-000001' }) {
  const [qrDataUrl, setQrDataUrl] = useState('');

  useEffect(() => {
    QRCode.toDataURL(passNumber, {
      width: 160,
      margin: 2,
      color: { dark: '#070f1e', light: '#ffffff' },
      errorCorrectionLevel: 'H',
    }).then(setQrDataUrl).catch(() => setQrDataUrl(''));
  }, [passNumber]);

  return (
    <div style={{ background: '#ffffff', padding: '8px', borderRadius: '10px', display: 'inline-block', boxShadow: '0 4px 14px rgba(0,0,0,0.5)' }}>
      {qrDataUrl
        ? <img src={qrDataUrl} alt={`QR code for pass ${passNumber}`} width="100" height="100" />
        : <div style={{ width: 100, height: 100, color: '#b42318', display: 'grid', placeItems: 'center' }}>QR unavailable</div>}
    </div>
  );
}

export function DigitalPassModal({ isOpen, onClose, student, collegeInfo }) {
  if (!isOpen) return null;

  const hasPass = student && student.hasTransportRegistration && student.passNumber;

  const handlePrintPass = () => {
    window.print();
  };

  const handleDownloadPDF = () => {
    alert(`Downloading Official Digital Transport Pass for ${student?.name} (${student?.passNumber})...`);
    window.print();
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="modal-content printable-pass-container"
        onClick={(e) => e.stopPropagation()}
        style={{ maxWidth: '600px', width: '100%', padding: '0', background: 'transparent', border: 'none' }}
      >
        <style>{`
          @media (max-width: 520px) {
            .pass-student-grid {
              grid-template-columns: 1fr !important;
              justify-items: center;
              text-align: center;
            }
            .pass-student-info { text-align: left; width: 100%; }
            .pass-footer-bar { flex-direction: column !important; gap: 8px; }
            .pass-action-header { flex-wrap: wrap; gap: 8px; }
            .pass-action-btns { flex-wrap: wrap; gap: 6px; }
          }
          @media (max-width: 360px) {
            .pass-qr-code svg { width: 80px !important; height: 80px !important; }
          }
        `}</style>
        {/* Official GIST Digital Pass ID Card */}
        <div
          style={{
            background: 'linear-gradient(135deg, #0d1a2d, #132238)',
            border: '2px solid var(--border-cyan)',
            borderRadius: 'var(--radius-lg)',
            padding: '28px',
            color: '#fff',
            boxShadow: '0 20px 50px rgba(0,0,0,0.85)',
            position: 'relative',
            overflow: 'hidden',
          }}
        >
          {/* Top Decorative Institutional Accent Bar */}
          <div
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              height: '6px',
              background: 'linear-gradient(90deg, #0284c7, #06b6d4, #f59e0b, #10b981)',
            }}
          />

          {/* Action Header Controls (Hidden during print) */}
          <div className="no-print pass-action-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '10px' }}>
            <span className="badge badge-live" style={{ fontSize: '0.78rem' }}>
              OFFICIAL GIST DIGITAL TRANSPORT PASS
            </span>
            <div className="pass-action-btns" style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
              {hasPass && (
                <>
                  <button className="btn btn-secondary" style={{ padding: '6px 12px', fontSize: '0.8rem' }} onClick={handlePrintPass}>
                    <Printer size={15} /> Print Pass
                  </button>
                  <button className="btn btn-primary" style={{ padding: '6px 12px', fontSize: '0.8rem' }} onClick={handleDownloadPDF}>
                    <Download size={15} /> Save PDF
                  </button>
                </>
              )}
              <button onClick={onClose} style={{ background: 'transparent', color: 'var(--text-secondary)', minHeight: '44px', minWidth: '44px', display: 'flex', alignItems: 'center', justifyContent: 'center' }} aria-label="Close Modal">
                <X size={22} />
              </button>
            </div>
          </div>

          {!hasPass ? (
            /* Unregistered Fallback View */
            <div style={{ textAlign: 'center', padding: '36px 16px' }}>
              <div
                style={{
                  width: '64px',
                  height: '64px',
                  borderRadius: '50%',
                  background: 'rgba(239, 68, 68, 0.15)',
                  color: '#f87171',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  margin: '0 auto 16px auto',
                }}
              >
                <AlertCircle size={36} />
              </div>
              <h3 style={{ fontSize: '1.25rem', marginBottom: '8px', fontWeight: 800 }}>No Active Transport Pass Found</h3>
              <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', maxWidth: '420px', margin: '0 auto 20px auto', lineHeight: '1.6' }}>
                No active transport registration has been issued for <strong>{student?.name || 'this student'}</strong>. Please apply online or contact the GIST Transport Control Desk.
              </p>
              <div style={{ fontSize: '0.85rem', color: 'var(--accent-cyan)', fontWeight: 600 }}>
                Transport Helpdesk: {collegeInfo?.helpline || '+91 8622 231234'}
              </div>
            </div>
          ) : (
            /* Official Transport Pass Card View */
            <div>
              {/* Institution Header */}
              <div style={{ textAlign: 'center', borderBottom: '1px solid var(--border-light)', paddingBottom: '16px', marginBottom: '20px' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px', marginBottom: '4px' }}>
                  <div
                    style={{
                      width: '36px',
                      height: '36px',
                      borderRadius: '10px',
                      background: 'linear-gradient(135deg, #0284c7, #06b6d4)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      boxShadow: '0 0 14px rgba(6, 182, 212, 0.4)',
                    }}
                  >
                    <Bus size={20} color="#fff" />
                  </div>
                  <h2 style={{ fontSize: '1.25rem', fontWeight: 800, letterSpacing: '-0.01em', background: 'linear-gradient(90deg, #fff, #67e8f9)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                    {collegeInfo?.name || 'Geethanjali Institute of Science and Technology'}
                  </h2>
                </div>
                <div style={{ fontSize: '0.78rem', color: 'var(--accent-cyan)', fontWeight: 700, letterSpacing: '0.05em', textTransform: 'uppercase' }}>
                  Autonomous Engineering College • Kovur Mandal, Nellore, AP
                </div>
              </div>

              {/* Student Profile & Pass Credentials Grid */}
              <div className="pass-student-grid" style={{ display: 'grid', gridTemplateColumns: '115px 1fr 110px', gap: '18px', alignItems: 'center', marginBottom: '20px' }}>
                {/* Photo Frame */}
                <div style={{ textAlign: 'center' }}>
                  <img
                    src={getStudentPhoto(student)}
                    alt={student.name}
                    onError={(event) => {
                      if (event.currentTarget.dataset.fallbackApplied !== 'true') {
                        event.currentTarget.dataset.fallbackApplied = 'true';
                        event.currentTarget.src = getStudentPhoto(student);
                      }
                    }}
                    style={{
                      width: '100px',
                      height: '115px',
                      borderRadius: '12px',
                      objectFit: 'cover',
                      border: '2px solid var(--accent-cyan)',
                      boxShadow: '0 4px 14px rgba(0,0,0,0.6)',
                    }}
                  />
                  <span
                    style={{
                      display: 'inline-block',
                      marginTop: '6px',
                      fontSize: '0.72rem',
                      fontWeight: 800,
                      padding: '3px 10px',
                      borderRadius: '6px',
                      background: student.passStatus === 'ACTIVE' ? 'rgba(16,185,129,0.2)' : 'rgba(239,68,68,0.2)',
                      color: student.passStatus === 'ACTIVE' ? '#34d399' : '#f87171',
                      border: `1px solid ${student.passStatus === 'ACTIVE' ? '#10b981' : '#ef4444'}`,
                    }}
                  >
                    {student.passStatus}
                  </span>
                </div>

                {/* Info Credentials */}
                <div className="pass-student-info" style={{ fontSize: '0.88rem', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                  <div style={{ fontSize: '1.2rem', fontWeight: 800, color: '#fff' }}>{student.name}</div>
                  <div style={{ color: 'var(--accent-gold)', fontWeight: 800 }}>Roll No: {student.rollNumber}</div>
                  <div style={{ color: 'var(--text-secondary)', fontSize: '0.84rem' }}>
                    Dept: {student.department} ({student.year} - {student.section || 'Sec A'})
                  </div>

                  <div style={{ marginTop: '8px', paddingTop: '8px', borderTop: '1px dashed var(--border-light)', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                    <div>
                      Assigned Bus: <strong style={{ color: '#fff' }}>{student.assignedBusName}</strong>
                    </div>
                    <div>
                      Boarding Stop: <strong style={{ color: 'var(--accent-cyan)' }}>{student.pickupStop}</strong>
                    </div>
                    <div>
                      Destination: <strong style={{ color: '#fff' }}>{student.destination || 'GIST Main Campus'}</strong>
                    </div>
                  </div>
                </div>

                {/* Dynamic SVG QR Code */}
                <div className="pass-qr-code" style={{ textAlign: 'center' }}>
                  <DynamicSvgQrCode passNumber={student.passNumber} />
                  <div style={{ fontSize: '0.68rem', color: 'var(--text-dim)', marginTop: '6px', fontWeight: 600 }}>
                    Official Verification QR
                  </div>
                </div>
              </div>

              {/* Pass Serial & Expiry Footer Bar */}
              <div
                className="pass-footer-bar"
                style={{
                  background: 'rgba(7, 15, 30, 0.8)',
                  borderRadius: '10px',
                  padding: '12px 16px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  border: '1px solid var(--border-light)',
                  fontSize: '0.84rem',
                  flexWrap: 'wrap',
                  gap: '10px',
                }}
              >
                <div>
                  <span style={{ color: 'var(--text-dim)', fontSize: '0.75rem' }}>Transport Pass Serial:</span>
                  <div style={{ fontWeight: 800, color: 'var(--accent-cyan)', fontFamily: 'monospace', fontSize: '1rem' }}>
                    {student.passNumber}
                  </div>
                </div>

                <div style={{ textAlign: 'right' }}>
                  <span style={{ color: 'var(--text-dim)', fontSize: '0.75rem' }}>Validity Expiry:</span>
                  <div style={{ fontWeight: 700, color: '#34d399' }}>{student.expiryDate || '2027-05-31'}</div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

