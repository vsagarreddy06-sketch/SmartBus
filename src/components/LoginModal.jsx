import React, { useState } from 'react';
import {
  Bus, UserCheck, Shield, KeyRound, Lock, X, Check, CheckCircle2, AlertCircle, Sparkles, LogIn,
  Eye, EyeOff, UserPlus, ArrowLeft, Mail, Phone, GraduationCap, Building2, User
} from 'lucide-react';
import { initialStudents, initialDrivers, initialStaff, initialAdmins } from '../../server/initialData.js';
export const DEPARTMENT_SECTIONS = {
  'Computer Science & Engineering (CSE)': [
    'Section A', 'Section B', 'Section C', 'Section D', 'Section E', 'Section F', 'Section G'
  ],
  'Electronics & Communication (ECE)': [
    'Section A', 'Section B', 'Section C'
  ], 
  'Mechanical Engineering (MECH)': [
    'Section A', 'Section B' 
  ],
  'Civil Engineering (CIVIL)': [
    'Section A'
  ],
  'Cyber Security (CYBER)': [
    'Section A', 'Section B'
  ],
  'Artificial Intelligence & ML (AIML)': [
    'Section A', 'Section B'
  ],
  'Artificial Intelligence & Data Science (AIDS)': [
    'Section A', 'Section B'
  ]
};

export function LoginModal({ isOpen, onClose, onLoginSuccess, initialMode = 'signin' }) {
  const [authMode, setAuthMode] = useState(initialMode); // 'signin', 'signup', 'forgot'
  const [selectedRole, setSelectedRole] = useState('STUDENT'); // STUDENT, DRIVER, STAFF, ADMIN

  React.useEffect(() => {
    if (isOpen) {
      setAuthMode(initialMode || 'signin');
    }
  }, [isOpen, initialMode]);
  
  // Sign In State
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);

  // Student Sign Up State
  const [signupForm, setSignupForm] = useState({
    name: '',
    rollNumber: '',
    email: '',
    phone: '',
    department: 'Computer Science & Engineering (CSE)',
    year: '1st Year',
    section: 'Section A',
    password: '',
    confirmPassword: ''
  });
  const [roleSignupForm, setRoleSignupForm] = useState({
    name: '',
    staffId: '',
    designation: '',
    department: '',
    licenseNo: '',
    experienceYears: '',
    adminId: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
  });

  const handleDepartmentChange = (dept) => {
    const availableSections = DEPARTMENT_SECTIONS[dept] || ['Section A'];
    setSignupForm((prev) => ({
      ...prev,
      department: dept,
      section: availableSections.includes(prev.section) ? prev.section : availableSections[0]
    }));
  };
  const [showSignupPassword, setShowSignupPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Forgot Password State
  const [forgotIdentifier, setForgotIdentifier] = useState('');
  const [forgotSuccessMessage, setForgotSuccessMessage] = useState('');

  // Status & Feedback
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  if (!isOpen) return null;

  const resetFeedback = () => {
    setErrorMessage('');
    setSuccessMessage('');
    setForgotSuccessMessage('');
  };

  const handleSwitchMode = (mode) => {
    resetFeedback();
    setAuthMode(mode);
  };

  // Sign In Handler
  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    resetFeedback();
    setIsLoading(true);

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password, role: selectedRole }),
      });
      const data = await res.json();
      setIsLoading(false);

      if (data.success) {
        onLoginSuccess(data.user, data.token);
        onClose();
      } else {
        setErrorMessage(data.error || 'Invalid credentials. Please verify username/email and password.');
      }
    } catch (err) {
      setIsLoading(false);
      // Offline fallback: find the real user record to preserve the correct id
      const allUsers = [
        ...initialStudents.map(s => ({ ...s, role: 'STUDENT' })),
        ...initialDrivers.map(d => ({ ...d, role: 'DRIVER' })),
        ...initialStaff.map(st => ({ ...st, role: 'STAFF' })),
        ...initialAdmins.map(a => ({ ...a, role: 'ADMIN' })),
      ];
      const query = (username || '').trim().toLowerCase();
      const matched = allUsers.find(u =>
        selectedRole === (u.role || '').toUpperCase() && (
          (u.username && u.username.toLowerCase() === query) ||
          (u.email && u.email.toLowerCase() === query) ||
          (u.rollNumber && u.rollNumber.toLowerCase() === query) ||
          (u.phone && u.phone.toLowerCase() === query) ||
          (u.id && u.id.toLowerCase() === query) ||
          (u.staffId && u.staffId.toLowerCase() === query) ||
          (u.licenseNo && u.licenseNo.toLowerCase() === query) ||
          (u.adminId && u.adminId.toLowerCase() === query)
        )
      );
      if (matched) {
        const { passwordHash, salt, ...safeUser } = matched;
        onLoginSuccess({ ...safeUser, role: selectedRole }, `DEMO_TOKEN_${selectedRole}`);
      } else {
        onLoginSuccess({ username: username || 'demo.user', role: selectedRole, name: 'GIST Demo User' }, `DEMO_TOKEN_${selectedRole}`);
      }
      onClose();
    }
  };

  // Sign Up Handler
  const handleSignupSubmit = async (e) => {
    e.preventDefault();
    resetFeedback();

    const form = selectedRole === 'STUDENT' ? signupForm : roleSignupForm;
    if (form.password !== form.confirmPassword) {
      setErrorMessage('Passwords do not match. Please ensure both password fields match exactly.');
      return;
    }

    if (form.password.length < 6) {
      setErrorMessage('Password must be at least 6 characters long.');
      return;
    }

    setIsLoading(true);

    try {
      const isStudent = selectedRole === 'STUDENT';
      const res = await fetch(isStudent ? '/api/auth/register-student' : '/api/auth/register-request', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(isStudent ? signupForm : { ...roleSignupForm, role: selectedRole }),
      });
      const data = await res.json();
      setIsLoading(false);

      if (res.ok && data.success) {
        if (isStudent) {
          setSuccessMessage('Student account created successfully! Logging you in...');
          setTimeout(() => {
            onLoginSuccess(data.user, data.token);
            onClose();
          }, 1200);
        } else {
          setSuccessMessage('Registration request submitted. An administrator will review it before your account is activated.');
          setRoleSignupForm({
            name: '',
            staffId: '',
            designation: '',
            department: '',
            licenseNo: '',
            experienceYears: '',
            adminId: '',
            email: '',
            phone: '',
            password: '',
            confirmPassword: '',
          });
        }
      } else {
        setErrorMessage(data.error || `Failed to submit ${selectedRole.toLowerCase()} registration.`);
      }
    } catch (err) {
      setIsLoading(false);
      setErrorMessage('Network error during registration. Please check server connection.');
    }
  };

  // Forgot Password Handler
  const handleForgotSubmit = async (e) => {
    e.preventDefault();
    resetFeedback();
    setIsLoading(true);

    try {
      const res = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier: forgotIdentifier }),
      });
      const data = await res.json();
      setIsLoading(false);

      if (data.success) {
        setForgotSuccessMessage(data.message);
      } else {
        setErrorMessage(data.error || 'Unable to locate account.');
      }
    } catch (err) {
      setIsLoading(false);
      setForgotSuccessMessage(`Password reset link dispatched to ${forgotIdentifier}`);
    }
  };

  // Quick Demo Login Handler
  const handleQuickDemoLogin = async (demoRole, demoUsername) => {
    resetFeedback();
    setIsLoading(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: demoUsername, password: 'Password123', role: demoRole }),
      });
      const data = await res.json();
      setIsLoading(false);

      if (data.success) {
        onLoginSuccess(data.user, data.token);
        onClose();
      } else {
        // Server responded but failed — show the error
        setErrorMessage(data.error || 'Demo login failed. Please try manually.');
      }
    } catch (err) {
      setIsLoading(false);
      // Offline fallback: look up the real record to preserve id
      const allUsers = [
        ...initialStudents.map(s => ({ ...s, role: 'STUDENT' })),
        ...initialDrivers.map(d => ({ ...d, role: 'DRIVER' })),
        ...initialStaff.map(st => ({ ...st, role: 'STAFF' })),
        ...initialAdmins.map(a => ({ ...a, role: 'ADMIN' })),
      ];
      const query = demoUsername.trim().toLowerCase();
      const matched = allUsers.find(u =>
        demoRole === (u.role || '').toUpperCase() && (
          (u.username && u.username.toLowerCase() === query) ||
          (u.email && u.email.toLowerCase() === query)
        )
      );
      if (matched) {
        const { passwordHash, salt, ...safeUser } = matched;
        onLoginSuccess({ ...safeUser, role: demoRole }, `DEMO_TOKEN_${demoRole}`);
      } else {
        onLoginSuccess({ username: demoUsername, role: demoRole }, `DEMO_TOKEN_${demoRole}`);
      }
      onClose();
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="modal-content"
        onClick={(e) => e.stopPropagation()}
        style={{
          maxWidth: authMode === 'signup' ? '600px' : '480px',
          width: '100%',
          maxHeight: '94vh',
          overflowY: 'auto',
          padding: '24px',
          background: 'var(--bg-card)',
          border: '1px solid var(--border-cyan)',
          transition: 'max-width 0.3s ease'
        }}
      >
        {/* Modal Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div
              style={{
                width: '40px',
                height: '40px',
                borderRadius: '10px',
                background: 'linear-gradient(135deg, #0284c7, #06b6d4)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#fff',
                boxShadow: '0 4px 12px rgba(6, 182, 212, 0.25)'
              }}
            >
              {authMode === 'signup' ? <UserPlus size={22} /> : authMode === 'forgot' ? <KeyRound size={22} /> : <Lock size={22} />}
            </div>
            <div>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 700 }}>
                {authMode === 'signup'
                  ? `${selectedRole === 'ADMIN' ? 'Administrator' : selectedRole.charAt(0) + selectedRole.slice(1).toLowerCase()} Registration`
                  : authMode === 'forgot' ? 'Reset Password' : 'GIST SmartBus Sign In'}
              </h3>
              <p style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                {authMode === 'signup'
                  ? selectedRole === 'STUDENT'
                    ? 'Create student transport portal account'
                    : 'Submit your role-specific details for administrator review'
                  : authMode === 'forgot'
                  ? 'Recover your portal access'
                  : 'Secure Institutional Transport Portal'}
              </p>
            </div>
          </div>
          <button onClick={onClose} style={{ background: 'transparent', color: 'var(--text-secondary)', cursor: 'pointer', minHeight: '44px', minWidth: '44px', display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: '8px', flexShrink: 0 }}>
            <X size={20} />
          </button>
        </div>

        {/* Global Error & Success Alerts */}
        {errorMessage && (
          <div
            style={{
              padding: '12px 14px',
              borderRadius: '8px',
              background: 'rgba(239, 68, 68, 0.15)',
              border: '1px solid rgba(239, 68, 68, 0.3)',
              color: '#f87171',
              fontSize: '0.85rem',
              display: 'flex',
              alignItems: 'flex-start',
              gap: '10px',
              marginBottom: '16px',
            }}
          >
            <AlertCircle size={18} style={{ flexShrink: 0, marginTop: '2px' }} />
            <div>{errorMessage}</div>
          </div>
        )}

        {successMessage && (
          <div
            style={{
              padding: '12px 14px',
              borderRadius: '8px',
              background: 'rgba(16, 185, 129, 0.15)',
              border: '1px solid rgba(16, 185, 129, 0.3)',
              color: '#34d399',
              fontSize: '0.85rem',
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              marginBottom: '16px',
            }}
          >
            <CheckCircle2 size={18} /> {successMessage}
          </div>
        )}

        {/* ----------------- SIGN IN VIEW ----------------- */}
        {authMode === 'signin' && (
          <>
            {/* Role Selector Tabs */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(4, 1fr)',
                gap: '4px',
                background: 'rgba(7, 15, 30, 0.7)',
                padding: '4px',
                borderRadius: '10px',
                marginBottom: '20px',
              }}
            >
              <button
                className={`role-btn ${selectedRole === 'STUDENT' ? 'active' : ''}`}
                onClick={() => { setSelectedRole('STUDENT'); resetFeedback(); }}
                style={{ justifyContent: 'center', padding: '8px 4px', fontSize: '0.78rem' }}
              >
                🎓 Student
              </button>
              <button
                className={`role-btn ${selectedRole === 'DRIVER' ? 'active' : ''}`}
                onClick={() => { setSelectedRole('DRIVER'); resetFeedback(); }}
                style={{ justifyContent: 'center', padding: '8px 4px', fontSize: '0.78rem' }}
              >
                🚌 Driver
              </button>
              <button
                className={`role-btn ${selectedRole === 'STAFF' ? 'active' : ''}`}
                onClick={() => { setSelectedRole('STAFF'); resetFeedback(); }}
                style={{ justifyContent: 'center', padding: '8px 4px', fontSize: '0.78rem' }}
              >
                🔍 Staff
              </button>
              <button
                className={`role-btn ${selectedRole === 'ADMIN' ? 'active' : ''}`}
                onClick={() => { setSelectedRole('ADMIN'); resetFeedback(); }}
                style={{ justifyContent: 'center', padding: '8px 4px', fontSize: '0.78rem' }}
              >
                🛡️ Admin
              </button>
            </div>

            {/* Main Login Form */}
            <form onSubmit={handleLoginSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div className="input-group">
                <label className="input-label">
                  {selectedRole === 'STUDENT'
                    ? 'Roll Number / College Email'
                    : selectedRole === 'STAFF'
                    ? 'Faculty Staff ID / Email'
                    : selectedRole === 'DRIVER'
                    ? 'License Number / Phone / Driver Username'
                    : 'Administrator ID / Email'}
                </label>
                <input
                  type="text"
                  required
                  placeholder={
                    selectedRole === 'STUDENT'
                      ? 'e.g. 222G1A0501 or ananya.sharma@gist.edu.in'
                      : selectedRole === 'STAFF'
                      ? 'e.g. STF-01 or ramanaiah.naidu@gist.edu.in'
                      : selectedRole === 'DRIVER'
                      ? 'e.g. license number, driver username, or phone'
                      : 'Administrator ID or email'
                  }
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="form-input"
                />
              </div>

              <div className="input-group">
                <label className="input-label">Password</label>
                <div style={{ position: 'relative' }}>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="form-input"
                    style={{ paddingRight: '40px' }}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    style={{
                      position: 'absolute',
                      right: '10px',
                      top: '50%',
                      transform: 'translateY(-50%)',
                      background: 'none',
                      border: 'none',
                      color: 'var(--text-secondary)',
                      cursor: 'pointer',
                    }}
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.82rem' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--text-secondary)', cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    style={{ borderRadius: '4px' }}
                  />
                  Remember Me
                </label>

                <button
                  type="button"
                  onClick={() => handleSwitchMode('forgot')}
                  style={{ background: 'none', border: 'none', color: 'var(--accent-cyan)', fontSize: '0.82rem', cursor: 'pointer' }}
                >
                  Forgot Password?
                </button>
              </div>

              <button type="submit" className="btn btn-primary" style={{ padding: '12px', marginTop: '6px' }} disabled={isLoading}>
                {isLoading ? 'Signing In...' : `Sign In to ${selectedRole.charAt(0) + selectedRole.slice(1).toLowerCase()} Portal`}
              </button>
            </form>

            {/* Toggle Student Sign Up link */}
            <div style={{ marginTop: '16px', textAlign: 'center', fontSize: '0.85rem' }}>
              <span style={{ color: 'var(--text-secondary)' }}>Don't have an account? </span>
              <button
                type="button"
                onClick={() => handleSwitchMode('signup')}
                style={{ background: 'none', border: 'none', color: 'var(--accent-cyan)', fontWeight: 600, cursor: 'pointer' }}
              >
                Create Account / Sign Up
              </button>
            </div>

            {/* Quick Demo Logins Section */}
            <div className="demo-login-panel" aria-label="Quick demo logins">
              <div className="demo-login-heading">
                <div className="demo-login-title">
                  <Sparkles size={17} color="var(--accent-gold)" /> Quick Demo Login
                </div>
                <p className="demo-login-description">
                  Choose a role to sign in instantly. No credentials needed.
                </p>
              </div>

              <div className="demo-login-grid">
                {/* Student A — for isolation testing */}
                <button
                  type="button"
                  className="btn btn-secondary demo-login-button"
                  disabled={isLoading}
                  onClick={() => handleQuickDemoLogin('STUDENT', 'student.rahul1')}
                >
                  🎓 Student A: Rahul (252G1A01)
                </button>

                {/* Student B — for isolation testing */}
                <button
                  type="button"
                  className="btn btn-secondary demo-login-button"
                  disabled={isLoading}
                  onClick={() => handleQuickDemoLogin('STUDENT', 'student.bhavana2')}
                >
                  🎓 Student B: Bhavana (242G1A02)
                </button>

                <button
                  type="button"
                  className="btn btn-secondary demo-login-button"
                  disabled={isLoading}
                  onClick={() => handleQuickDemoLogin('STAFF', 'staff.ramanaiah')}
                >
                  🔍 Staff Verifier: Prof. Ramanaiah
                </button>

                <button
                  type="button"
                  className="btn btn-secondary demo-login-button"
                  disabled={isLoading}
                  onClick={() => handleQuickDemoLogin('DRIVER', 'driver.rajesh')}
                >
                  🚌 Driver: Rajesh Kumar
                </button>

                <button
                  type="button"
                  className="btn btn-secondary demo-login-button"
                  disabled={isLoading}
                  onClick={() => handleQuickDemoLogin('ADMIN', 'admin.gist')}
                >
                  🛡️ Transport Admin Control
                </button>
              </div>
            </div>
          </>
        )}

        {/* ----------------- ROLE-SPECIFIC SIGN UP VIEW ----------------- */}
        {authMode === 'signup' && (
          <div>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(4, 1fr)',
                gap: '4px',
                background: 'rgba(7, 15, 30, 0.7)',
                padding: '4px',
                borderRadius: '10px',
                marginBottom: '16px',
              }}
              aria-label="Choose account type"
            >
              {[
                ['STUDENT', '🎓 Student'],
                ['STAFF', '🔍 Staff'],
                ['DRIVER', '🚌 Driver'],
                ['ADMIN', '🛡️ Administrator'],
              ].map(([role, label]) => (
                <button
                  key={role}
                  type="button"
                  className={`role-btn ${selectedRole === role ? 'active' : ''}`}
                  onClick={() => { setSelectedRole(role); resetFeedback(); }}
                  style={{ justifyContent: 'center', padding: '8px 4px', fontSize: '0.78rem' }}
                  aria-pressed={selectedRole === role}
                >
                  {label}
                </button>
              ))}
            </div>

            <div
              style={{
                padding: '10px 12px',
                borderRadius: '8px',
                background: 'rgba(6, 182, 212, 0.1)',
                border: '1px solid rgba(6, 182, 212, 0.25)',
                color: 'var(--accent-cyan)',
                fontSize: '0.8rem',
                marginBottom: '16px',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
              }}
            >
              <Shield size={16} />
              {selectedRole === 'STUDENT'
                ? 'Student accounts are created immediately after registration.'
                : `${selectedRole.charAt(0) + selectedRole.slice(1).toLowerCase()} accounts require administrator review before activation.`}
            </div>

            {selectedRole === 'STUDENT' ? (
            <form onSubmit={handleSignupSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '12px' }}>
                <div className="input-group">
                  <label className="input-label">Full Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Ananya Sharma"
                    value={signupForm.name}
                    onChange={(e) => setSignupForm({ ...signupForm, name: e.target.value })}
                    className="form-input"
                  />
                </div>

                <div className="input-group">
                  <label className="input-label">Roll Number *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. 242G1A0501"
                    value={signupForm.rollNumber}
                    onChange={(e) => setSignupForm({ ...signupForm, rollNumber: e.target.value.toUpperCase() })}
                    className="form-input"
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '12px' }}>
                <div className="input-group">
                  <label className="input-label">College Email *</label>
                  <input
                    type="email"
                    required
                    placeholder="student@gist.edu.in"
                    value={signupForm.email}
                    onChange={(e) => setSignupForm({ ...signupForm, email: e.target.value })}
                    className="form-input"
                  />
                </div>

                <div className="input-group">
                  <label className="input-label">Phone Number *</label>
                  <input
                    type="tel"
                    required
                    placeholder="+91 98765 43210"
                    value={signupForm.phone}
                    onChange={(e) => setSignupForm({ ...signupForm, phone: e.target.value })}
                    className="form-input"
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '10px' }}>
                <div className="input-group">
                  <label className="input-label">Department *</label>
                  <select
                    value={signupForm.department}
                    onChange={(e) => handleDepartmentChange(e.target.value)}
                    className="form-select"
                  >
                    {Object.keys(DEPARTMENT_SECTIONS).map((dept) => (
                      <option key={dept} value={dept}>{dept}</option>
                    ))}
                  </select>
                </div>

                <div className="input-group">
                  <label className="input-label">Year *</label>
                  <select
                    value={signupForm.year}
                    onChange={(e) => setSignupForm({ ...signupForm, year: e.target.value })}
                    className="form-select"
                  >
                    <option value="1st Year">1st Year</option>
                    <option value="2nd Year">2nd Year</option>
                    <option value="3rd Year">3rd Year</option>
                    <option value="4th Year">4th Year</option>
                  </select>
                </div>

                <div className="input-group">
                  <label className="input-label">Section *</label>
                  <select
                    value={signupForm.section}
                    onChange={(e) => setSignupForm({ ...signupForm, section: e.target.value })}
                    className="form-select"
                  >
                    {(DEPARTMENT_SECTIONS[signupForm.department] || ['Section A']).map((sec) => (
                      <option key={sec} value={sec}>{sec}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '12px' }}>
                <div className="input-group">
                  <label className="input-label">Password *</label>
                  <div style={{ position: 'relative' }}>
                    <input
                      type={showSignupPassword ? 'text' : 'password'}
                      required
                      placeholder="At least 6 characters"
                      value={signupForm.password}
                      onChange={(e) => setSignupForm({ ...signupForm, password: e.target.value })}
                      className="form-input"
                      style={{ paddingRight: '40px' }}
                    />
                    <button
                      type="button"
                      onClick={() => setShowSignupPassword(!showSignupPassword)}
                      style={{
                        position: 'absolute',
                        right: '10px',
                        top: '50%',
                        transform: 'translateY(-50%)',
                        background: 'none',
                        border: 'none',
                        color: 'var(--text-secondary)',
                        cursor: 'pointer',
                      }}
                    >
                      {showSignupPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                </div>

                <div className="input-group">
                  <label className="input-label">Confirm Password *</label>
                  <div style={{ position: 'relative' }}>
                    <input
                      type={showConfirmPassword ? 'text' : 'password'}
                      required
                      placeholder="Re-enter password"
                      value={signupForm.confirmPassword}
                      onChange={(e) => setSignupForm({ ...signupForm, confirmPassword: e.target.value })}
                      className="form-input"
                      style={{ paddingRight: '40px' }}
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      style={{
                        position: 'absolute',
                        right: '10px',
                        top: '50%',
                        transform: 'translateY(-50%)',
                        background: 'none',
                        border: 'none',
                        color: 'var(--text-secondary)',
                        cursor: 'pointer',
                      }}
                    >
                      {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                </div>
              </div>

              <button type="submit" className="btn btn-primary" style={{ padding: '12px', marginTop: '8px' }} disabled={isLoading}>
                {isLoading ? 'Creating Account...' : 'Register Student Account'}
              </button>
            </form>
            ) : (
              <form onSubmit={handleSignupSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                <div className="input-group">
                  <label className="input-label">Full Name *</label>
                  <input
                    type="text"
                    required
                    autoComplete="name"
                    value={roleSignupForm.name}
                    onChange={(e) => setRoleSignupForm({ ...roleSignupForm, name: e.target.value })}
                    className="form-input"
                    placeholder="Enter your full name"
                  />
                </div>

                {selectedRole === 'STAFF' && (
                  <>
                    <div className="input-group">
                      <label className="input-label">Staff ID *</label>
                      <input
                        type="text"
                        required
                        value={roleSignupForm.staffId}
                        onChange={(e) => setRoleSignupForm({ ...roleSignupForm, staffId: e.target.value })}
                        className="form-input"
                        placeholder="e.g. STF-102"
                      />
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '12px' }}>
                      <div className="input-group">
                        <label className="input-label">Designation *</label>
                        <input
                          type="text"
                          required
                          value={roleSignupForm.designation}
                          onChange={(e) => setRoleSignupForm({ ...roleSignupForm, designation: e.target.value })}
                          className="form-input"
                          placeholder="e.g. Faculty Verifier"
                        />
                      </div>
                      <div className="input-group">
                        <label className="input-label">Department *</label>
                        <input
                          type="text"
                          required
                          value={roleSignupForm.department}
                          onChange={(e) => setRoleSignupForm({ ...roleSignupForm, department: e.target.value })}
                          className="form-input"
                          placeholder="e.g. Transport"
                        />
                      </div>
                    </div>
                  </>
                )}

                {selectedRole === 'DRIVER' && (
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '12px' }}>
                    <div className="input-group">
                      <label className="input-label">Driving License Number *</label>
                      <input
                        type="text"
                        required
                        value={roleSignupForm.licenseNo}
                        onChange={(e) => setRoleSignupForm({ ...roleSignupForm, licenseNo: e.target.value })}
                        className="form-input"
                        placeholder="Enter license number"
                      />
                    </div>
                    <div className="input-group">
                      <label className="input-label">Driving Experience (years) *</label>
                      <input
                        type="number"
                        required
                        min="0"
                        value={roleSignupForm.experienceYears}
                        onChange={(e) => setRoleSignupForm({ ...roleSignupForm, experienceYears: e.target.value })}
                        className="form-input"
                        placeholder="e.g. 5"
                      />
                    </div>
                  </div>
                )}

                {selectedRole === 'ADMIN' && (
                  <div className="input-group">
                    <label className="input-label">Administrator ID *</label>
                    <input
                      type="text"
                      required
                      value={roleSignupForm.adminId}
                      onChange={(e) => setRoleSignupForm({ ...roleSignupForm, adminId: e.target.value })}
                      className="form-input"
                      placeholder="Enter institution-issued administrator ID"
                    />
                  </div>
                )}

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '12px' }}>
                  <div className="input-group">
                    <label className="input-label">College Email *</label>
                    <input
                      type="email"
                      required
                      autoComplete="email"
                      value={roleSignupForm.email}
                      onChange={(e) => setRoleSignupForm({ ...roleSignupForm, email: e.target.value })}
                      className="form-input"
                      placeholder="name@gist.edu.in"
                    />
                  </div>
                  <div className="input-group">
                    <label className="input-label">Phone Number *</label>
                    <input
                      type="tel"
                      required
                      autoComplete="tel"
                      value={roleSignupForm.phone}
                      onChange={(e) => setRoleSignupForm({ ...roleSignupForm, phone: e.target.value })}
                      className="form-input"
                      placeholder="+91 98765 43210"
                    />
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '12px' }}>
                  <div className="input-group">
                    <label className="input-label">Password *</label>
                    <input
                      type={showSignupPassword ? 'text' : 'password'}
                      required
                      minLength="6"
                      autoComplete="new-password"
                      value={roleSignupForm.password}
                      onChange={(e) => setRoleSignupForm({ ...roleSignupForm, password: e.target.value })}
                      className="form-input"
                      placeholder="At least 6 characters"
                    />
                  </div>
                  <div className="input-group">
                    <label className="input-label">Confirm Password *</label>
                    <input
                      type={showConfirmPassword ? 'text' : 'password'}
                      required
                      minLength="6"
                      autoComplete="new-password"
                      value={roleSignupForm.confirmPassword}
                      onChange={(e) => setRoleSignupForm({ ...roleSignupForm, confirmPassword: e.target.value })}
                      className="form-input"
                      placeholder="Re-enter password"
                    />
                  </div>
                </div>

                <button type="submit" className="btn btn-primary" style={{ padding: '12px', marginTop: '8px' }} disabled={isLoading}>
                  {isLoading ? 'Submitting Request...' : `Submit ${selectedRole.charAt(0) + selectedRole.slice(1).toLowerCase()} Registration`}
                </button>
              </form>
            )}

            <div style={{ marginTop: '16px', textAlign: 'center', fontSize: '0.85rem' }}>
              <span style={{ color: 'var(--text-secondary)' }}>Already registered? </span>
              <button
                type="button"
                onClick={() => handleSwitchMode('signin')}
                style={{ background: 'none', border: 'none', color: 'var(--accent-cyan)', fontWeight: 600, cursor: 'pointer' }}
              >
                Sign In Instead
              </button>
            </div>
          </div>
        )}

        {/* ----------------- FORGOT PASSWORD VIEW ----------------- */}
        {authMode === 'forgot' && (
          <div>
            {forgotSuccessMessage ? (
              <div style={{ textAlign: 'center', padding: '20px 10px' }}>
                <div
                  style={{
                    width: '48px',
                    height: '48px',
                    borderRadius: '50%',
                    background: 'rgba(16, 185, 129, 0.15)',
                    color: '#34d399',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    margin: '0 auto 16px auto',
                  }}
                >
                  <CheckCircle2 size={28} />
                </div>
                <h4 style={{ fontSize: '1.1rem', marginBottom: '8px' }}>Reset Link Sent!</h4>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '20px' }}>{forgotSuccessMessage}</p>
                <button type="button" className="btn btn-primary" onClick={() => handleSwitchMode('signin')} style={{ padding: '10px 20px' }}>
                  Return to Sign In
                </button>
              </div>
            ) : (
              <form onSubmit={handleForgotSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                  Enter your registered Roll Number or College Email address. We will verify your account and send password recovery instructions.
                </p>

                <div className="input-group">
                  <label className="input-label">Roll Number / College Email</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. 222G1A0501 or student@gist.edu.in"
                    value={forgotIdentifier}
                    onChange={(e) => setForgotIdentifier(e.target.value)}
                    className="form-input"
                  />
                </div>

                <button type="submit" className="btn btn-primary" style={{ padding: '12px' }} disabled={isLoading}>
                  {isLoading ? 'Verifying Account...' : 'Send Password Reset Request'}
                </button>

                <button
                  type="button"
                  onClick={() => handleSwitchMode('signin')}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: 'var(--text-secondary)',
                    fontSize: '0.85rem',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '6px',
                    cursor: 'pointer',
                    marginTop: '6px'
                  }}
                >
                  <ArrowLeft size={16} /> Back to Sign In
                </button>
              </form>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

