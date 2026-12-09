import React from 'react';
import { ShieldCheck, BookOpen, Lock, FileText, ArrowLeft, Phone } from 'lucide-react';

export function InfoPages({ pageType, onClose, collegeInfo }) {
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" style={{ maxWidth: '750px' }} onClick={(e) => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', borderBottom: '1px solid var(--border-light)', paddingBottom: '12px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            {pageType === 'about' && <BookOpen size={24} color="var(--accent-cyan)" />}
            {pageType === 'rules' && <ShieldCheck size={24} color="var(--accent-gold)" />}
            {pageType === 'privacy' && <Lock size={24} color="var(--status-live)" />}
            {pageType === 'terms' && <FileText size={24} color="var(--accent-cyan)" />}

            <h2 style={{ fontSize: '1.25rem', fontWeight: 700 }}>
              {pageType === 'about' && 'About GIST Transport Department'}
              {pageType === 'rules' && 'Student Transport Code of Conduct'}
              {pageType === 'privacy' && 'GIST SmartBus Location Privacy Policy'}
              {pageType === 'terms' && 'Terms & Conditions of Transport Use'}
            </h2>
          </div>
          <button className="btn btn-secondary" style={{ padding: '6px 12px' }} onClick={onClose}>
            <ArrowLeft size={16} /> Back
          </button>
        </div>

        <div style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', lineHeight: 1.7, display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {pageType === 'about' && (
            <>
              <p>
                The <strong>Transport Department of Geethanjali Institute of Science and Technology (GIST)</strong> operates a dedicated fleet of modern, GPS-monitored college buses serving students, faculty, and administrative staff across Nellore District.
              </p>
              <p>
                GIST SmartBus was launched to digitize route management, minimize waiting times at bus stops, provide driver safety monitoring, and offer instant delay notifications.
              </p>
              <div style={{ padding: '14px', background: 'rgba(7, 15, 30, 0.6)', borderRadius: '8px', borderLeft: '3px solid var(--accent-cyan)' }}>
                <strong>Campus Helpline:</strong> {collegeInfo.helpline}<br />
                <strong>Email Support:</strong> {collegeInfo.email}<br />
                <strong>Transport Head:</strong> {collegeInfo.transportHead}
              </div>
            </>
          )}

          {pageType === 'rules' && (
            <>
              <p>Students utilizing GIST transport facilities must strictly adhere to the following code of conduct:</p>
              <ol style={{ paddingLeft: '20px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <li>Carry your digital or physical GIST Transport Pass at all times while boarding.</li>
                <li>Reach your designated pick-up stop at least 5 minutes before scheduled departure.</li>
                <li>Maintain silence and discipline inside the college bus.</li>
                <li>Footboard traveling or leaning out of windows is strictly prohibited.</li>
                <li>Any damages to bus property will attract strict disciplinary action and penalty fees.</li>
              </ol>
            </>
          )}

          {pageType === 'privacy' && (
            <>
              <p>
                <strong>GIST SmartBus</strong> respects the privacy of drivers, students, and institutional staff.
              </p>
              <ul style={{ paddingLeft: '20px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <li><strong>GPS Location Tracking:</strong> Location coordinates are transmitted only when a driver explicitly initiates a trip ("Start Trip"). Location sharing automatically stops when the trip is ended.</li>
                <li><strong>Student Privacy:</strong> Student profiles are restricted to transport allocation data (Roll Number, Branch, Assigned Stop) and are never shared with third parties.</li>
                <li><strong>Data Encryption:</strong> All real-time location streams and communications are encrypted using standard SSL/TLS protocols.</li>
              </ul>
            </>
          )}

          {pageType === 'terms' && (
            <>
              <p>
                By using GIST SmartBus web application services, you agree to comply with the terms set forth by Geethanjali Institute of Science and Technology.
              </p>
              <p>
                Estimated Arrival Times (ETA) are calculated dynamically based on speed and average traffic conditions. GIST Transport Department is not liable for minor delays caused by unavoidable weather conditions or highway traffic congestion.
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
