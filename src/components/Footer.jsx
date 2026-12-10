import React from 'react';
import { MapPin, Phone, Mail, Globe, ShieldCheck, Bus } from 'lucide-react';

export function Footer({ collegeInfo, onOpenPolicy }) {
  return (
    <footer className="app-footer" style={{
      background: 'var(--bg-surface)',
      borderTop: '1px solid var(--border-light)',
      padding: '40px 24px 20px 24px',
      color: 'var(--text-secondary)',
      fontSize: '0.88rem',
    }}>
      <div style={{
        maxWidth: '1200px',
        margin: '0 auto',
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
        gap: '30px',
        marginBottom: '30px'
      }}>
        {/* Col 1: About Institution */}
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', color: 'var(--text-primary)', marginBottom: '12px' }}>
            <div style={{
              width: '32px',
              height: '32px',
              borderRadius: '8px',
              background: 'linear-gradient(135deg, #0284c7, #06b6d4)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}>
              <Bus size={18} color="#fff" />
            </div>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 700 }}>GIST SmartBus</h3>
          </div>
          <p style={{ lineHeight: '1.6', marginBottom: '12px', fontSize: '0.83rem' }}>
            Official real-time transportation & GPS bus tracking platform of <strong>Geethanjali Institute of Science and Technology</strong> (Autonomous Engineering College, Kovur Mandal, Nellore).
          </p>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--accent-cyan)', fontSize: '0.8rem' }}>
            <ShieldCheck size={16} /> Autonomous Accredited Institute
          </div>
        </div>

        {/* Col 2: Transport Contacts */}
        <div>
          <h4 style={{ color: 'var(--text-primary)', marginBottom: '14px', fontSize: '0.95rem' }}>Transport Helpdesk</h4>
          <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <li style={{ display: 'flex', alignItems: 'flex-start', gap: '8px' }}>
              <MapPin size={16} style={{ color: 'var(--accent-cyan)', flexShrink: 0, marginTop: '3px' }} />
              <span>{collegeInfo.location}</span>
            </li>
            <li style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Phone size={16} style={{ color: 'var(--accent-cyan)' }} />
              <span>{collegeInfo.helpline}</span>
            </li>
            <li style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Mail size={16} style={{ color: 'var(--accent-cyan)' }} />
              <span>{collegeInfo.email}</span>
            </li>
            <li style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Globe size={16} style={{ color: 'var(--accent-cyan)' }} />
              <a href={collegeInfo.website} target="_blank" rel="noreferrer" style={{ color: 'var(--text-secondary)' }}>
                www.gist.edu.in
              </a>
            </li>
          </ul>
        </div>

        {/* Col 3: Quick Policy & Info Links */}
        <div>
          <h4 style={{ color: 'var(--text-primary)', marginBottom: '14px', fontSize: '0.95rem' }}>System Quick Links</h4>
          <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <li>
              <button onClick={() => onOpenPolicy('about')} style={{ background: 'none', border: 'none', color: 'var(--accent-cyan)', cursor: 'pointer', padding: 0 }}>
                About GIST Transport Department
              </button>
            </li>
            <li>
              <button onClick={() => onOpenPolicy('rules')} style={{ background: 'none', border: 'none', color: 'var(--accent-cyan)', cursor: 'pointer', padding: 0 }}>
                Student Transport Code of Conduct
              </button>
            </li>
            <li>
              <button onClick={() => onOpenPolicy('privacy')} style={{ background: 'none', border: 'none', color: 'var(--accent-cyan)', cursor: 'pointer', padding: 0 }}>
                Privacy Policy & Location Privacy
              </button>
            </li>
            <li>
              <button onClick={() => onOpenPolicy('terms')} style={{ background: 'none', border: 'none', color: 'var(--accent-cyan)', cursor: 'pointer', padding: 0 }}>
                Terms of Use
              </button>
            </li>
          </ul>
        </div>
      </div>

      <div style={{
        maxWidth: '1200px',
        margin: '0 auto',
        borderTop: '1px solid var(--border-light)',
        paddingTop: '16px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: '10px',
        fontSize: '0.78rem',
      }}>
        <div>
          © {new Date().getFullYear()} Geethanjali Institute of Science & Technology (GIST). All rights reserved.
        </div>
        <div>
          Powered by GIST Transport Management Systems
        </div>
      </div>
    </footer>
  );
}
