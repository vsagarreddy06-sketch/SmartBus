import express from 'express';
import cors from 'cors';
import { WebSocketServer, WebSocket } from 'ws';
import http from 'http';
import crypto from 'crypto';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import jwt from 'jsonwebtoken';
import {
  initialBuses, initialRoutes, initialDrivers, initialStudents,
  initialStaff, initialAdmins, initialVerifications, initialNotifications, collegeInfo,
} from './initialData.js';
import {
  initialApplications, initialAuditLogs, initialCalendarEvents, initialDailyReport,
} from './phase2cData.js';

const app = express();
const PORT = process.env.PORT || 5000;
const allowedOrigins = (process.env.CORS_ORIGIN || '').split(',').map((origin) => origin.trim()).filter(Boolean);
app.use(helmet({
  contentSecurityPolicy: false,
  crossOriginResourcePolicy: { policy: 'cross-origin' },
}));
app.use(cors({
  origin: allowedOrigins.length
    ? (origin, callback) => callback(null, !origin || allowedOrigins.includes(origin))
    : true,
  credentials: true,
}));
app.use(express.json({ limit: '1mb' }));
app.use((req, res, next) => {
  if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method)) {
    res.on('finish', () => {
      if (res.statusCode >= 200 && res.statusCode < 300) persistState();
    });
  }
  next();
});
app.use('/api/auth', rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { success: false, error: 'Too many authentication attempts. Please try again later.' },
}));

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const distPath = path.resolve(__dirname, '..', 'dist');

// Password Hash Helper using scrypt with unique salt per user
function generateSalt() {
  return crypto.randomBytes(16).toString('hex');
}

function hashPasswordWithSalt(password, salt) {
  if (!password || !salt) return '';
  return crypto.scryptSync(password, salt, 64).toString('hex');
}

function createSecureUserPassword(password) {
  const salt = generateSalt();
  const passwordHash = hashPasswordWithSalt(password, salt);
  return { salt, passwordHash };
}

const initUserWithSecurePassword = (user, defaultPassword = 'Password123') => {
  if (user.passwordHash && user.salt) return user;
  const { salt, passwordHash } = createSecureUserPassword(defaultPassword);
  return { ...user, salt, passwordHash };
};

// In-memory state
let buses = [...initialBuses];
let routes = [...initialRoutes];
let drivers = initialDrivers.map(d => initUserWithSecurePassword(d));
let students = initialStudents.map(s => initUserWithSecurePassword(s));
let staffMembers = initialStaff.map(st => initUserWithSecurePassword(st));
let admins = initialAdmins.map(a => initUserWithSecurePassword(a));
let parents = [
  initUserWithSecurePassword({
    id: 'P-01',
    name: 'GIST Parent',
    username: 'parent',
    email: 'parent@gist.edu',
    phone: '+91 90000 00000',
    linkedStudentId: 'STU-2024-001',
    role: 'PARENT',
  }),
];
let registrationRequests = [];
const authSessions = new Map();
let verifications = [...initialVerifications];
let notifications = [...initialNotifications];
let collegeSettings = { ...collegeInfo };
let applications = [...initialApplications];
let auditLogs = [...initialAuditLogs];
let calendarEvents = [...initialCalendarEvents];
let dailyReport = { ...initialDailyReport };

const dataDirectory = path.resolve(process.env.DATA_DIR || path.resolve(__dirname, '..', '.data'));
const stateFile = path.join(dataDirectory, 'smartbus-state.json');
const hasDatabaseUrl = Boolean(process.env.DATABASE_URL);

function persistState() {
  if (hasDatabaseUrl) return;
  fs.mkdirSync(dataDirectory, { recursive: true });
  fs.writeFileSync(stateFile, JSON.stringify({
    buses, routes, drivers, students, staffMembers, admins, parents, registrationRequests,
    verifications, notifications, collegeSettings, applications, auditLogs,
    calendarEvents, dailyReport,
  }, null, 2));
}

function restoreState() {
  if (hasDatabaseUrl) {
    console.warn('DATABASE_URL is configured, but this build requires the PostgreSQL migration adapter before state can be persisted. Migrations are in database/migrations.');
    return;
  }
  if (!fs.existsSync(stateFile)) return;
  try {
    const saved = JSON.parse(fs.readFileSync(stateFile, 'utf8'));
    if (saved.buses) buses = saved.buses;
    if (saved.routes) routes = saved.routes;
    if (saved.drivers) drivers = saved.drivers;
    if (saved.students) students = saved.students;
    if (saved.staffMembers) staffMembers = saved.staffMembers;
    if (saved.admins) admins = saved.admins;
    if (saved.parents) parents = saved.parents;
    if (saved.registrationRequests) registrationRequests = saved.registrationRequests;
    if (saved.verifications) verifications = saved.verifications;
    if (saved.notifications) notifications = saved.notifications;
    if (saved.collegeSettings) collegeSettings = saved.collegeSettings;
    if (saved.applications) applications = saved.applications;
    if (saved.auditLogs) auditLogs = saved.auditLogs;
    if (saved.calendarEvents) calendarEvents = saved.calendarEvents;
    if (saved.dailyReport) dailyReport = saved.dailyReport;
    console.log(`Restored persistent JSON state from ${stateFile}`);
  } catch (error) {
    console.error('Unable to restore persistent state:', error.message);
  }
}

restoreState();
setInterval(persistState, 5000).unref();

const server = http.createServer(app);
const wss = new WebSocketServer({ server, path: '/ws' });
const clients = new Set();

wss.on('connection', (ws) => {
  clients.add(ws);
  ws.send(JSON.stringify({ type: 'INIT_SNAPSHOT', data: { buses, routes, notifications, verifications, applications } }));
  ws.on('message', (message) => {
    try { handleWebSocketMessage(ws, JSON.parse(message.toString())); } catch (e) {}
  });
  ws.on('close', () => clients.delete(ws));
});

function broadcast(type, data) {
  const msg = JSON.stringify({ type, data, timestamp: new Date().toISOString() });
  for (const client of clients) {
    if (client.readyState === WebSocket.OPEN) client.send(msg);
  }
}

function handleWebSocketMessage(ws, payload) {
  if (payload.type === 'UPDATE_LOCATION') {
    const { busId, lat, lng, speed, heading, status, nextStopName, etaCollege } = payload;
    const idx = buses.findIndex(b => b.id === busId);
    if (idx !== -1) {
      buses[idx].currentLocation = { lat: parseFloat(lat), lng: parseFloat(lng), lastUpdated: new Date().toISOString(), heading: heading || buses[idx].currentLocation.heading };
      if (speed !== undefined) buses[idx].speed = parseFloat(speed);
      if (status) buses[idx].status = status;
      if (nextStopName) buses[idx].nextStopName = nextStopName;
      if (etaCollege) buses[idx].etaCollege = etaCollege;
      broadcast('BUS_LOCATION_UPDATED', buses[idx]);
    }
  }
}

function addAuditLog(adminName, action, entity, entityId, entityName, details, severity = 'INFO') {
  const log = {
    id: `AUDIT-${Date.now().toString().slice(-6)}`,
    timestamp: new Date().toISOString(),
    adminName, action, entity, entityId, entityName, details, severity,
  };
  auditLogs.unshift(log);
  broadcast('AUDIT_LOG_ADDED', log);
  return log;
}

// ============================================================
// BOOTSTRAP
// ============================================================
// Helper: strip auth secrets before sending student records to frontend
function sanitizeStudent(s) {
  const { passwordHash, salt, ...safe } = s;
  return safe;
}

function sanitizeRegistrationRequest(request) {
  const { passwordHash, salt, ...safe } = request;
  return safe;
}

function requireAdmin(req, res, next) {
  const token = req.headers.authorization?.replace(/^Bearer\s+/i, '');
  if (!token) {
    return res.status(403).json({ success: false, error: 'Administrator sign-in is required to review registration requests.' });
  }
  try {
    const session = jwt.verify(token, effectiveJwtSecret);
    if (session.role !== 'ADMIN') {
      return res.status(403).json({ success: false, error: 'Administrator sign-in is required to review registration requests.' });
    }
    req.auth = session;
    next();
  } catch {
    return res.status(401).json({ success: false, error: 'Invalid or expired administrator session.' });
  }
}

const jwtSecret = process.env.JWT_SECRET;
const effectiveJwtSecret = jwtSecret || crypto.randomBytes(48).toString('hex');
if (!jwtSecret) {
  if (process.env.NODE_ENV === 'production') {
    console.warn('WARNING: JWT_SECRET is not configured. Using an ephemeral process secret; configure JWT_SECRET before production use.');
  } else {
    console.warn('JWT_SECRET is not configured. Using a local development secret.');
  }
}

function requireAuth(req, res, next) {
  const token = req.headers.authorization?.replace(/^Bearer\s+/i, '');
  if (!token) return res.status(401).json({ success: false, error: 'Authentication required.' });
  try {
    req.auth = jwt.verify(token, effectiveJwtSecret);
    return next();
  } catch {
    return res.status(401).json({ success: false, error: 'Invalid or expired session.' });
  }
}

function requireRoles(...roles) {
  return (req, res, next) => {
    if (!req.auth || !roles.includes(req.auth.role)) {
      return res.status(403).json({ success: false, error: 'You do not have permission to perform this action.' });
    }
    next();
  };
}

app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    uptimeSeconds: Math.round(process.uptime()),
    database: hasDatabaseUrl ? 'postgresql-configured-pending-adapter' : 'persistent-json',
    timestamp: new Date().toISOString(),
  });
});

app.get('/api/bootstrap', (req, res) => {
  let auth = null;
  const token = req.headers.authorization?.replace(/^Bearer\s+/i, '');
  if (token) {
    try { auth = jwt.verify(token, effectiveJwtSecret); } catch {}
  }
  let visibleStudents = [];
  if (auth?.role === 'ADMIN') visibleStudents = students.map(sanitizeStudent);
  if (auth?.role === 'STUDENT') visibleStudents = students.filter((s) => s.id === auth.userId).map(sanitizeStudent);
  let visibleDrivers = auth?.role === 'ADMIN' ? drivers.map(d => { const { passwordHash, salt, ...safe } = d; return safe; }) : drivers.map(d => ({ id:d.id, name:d.name, status:d.status, assignedBusId:d.assignedBusId, assignedBusName:d.assignedBusName }));
  res.json({
    buses,
    routes,
    drivers: visibleDrivers,
    students: visibleStudents,
    staffMembers: auth?.role === 'ADMIN' ? staffMembers.map(st => { const { passwordHash, salt, ...safe } = st; return safe; }) : [],
    verifications,
    notifications,
    collegeSettings,
    applications,
    auditLogs,
    calendarEvents,
  });
});

// ============================================================
// AUTH
// ============================================================
app.post('/api/auth/login', (req, res) => {
  const { username, password, role } = req.body;

  if (!username || !password) {
    return res.status(400).json({ success: false, error: 'Username/Email/Roll Number and Password are required.' });
  }

  const query = username.trim().toLowerCase();

  let targetList = [];
  if (role === 'STUDENT') targetList = students;
  else if (role === 'DRIVER') targetList = drivers;
  else if (role === 'STAFF') targetList = staffMembers;
  else if (role === 'ADMIN') targetList = admins;
  else if (role === 'PARENT') targetList = parents;
  else targetList = [...students, ...drivers, ...staffMembers, ...admins, ...parents];

  const user = targetList.find(u =>
    (u.username && u.username.toLowerCase() === query) ||
    (u.email && u.email.toLowerCase() === query) ||
    (u.rollNumber && u.rollNumber.toLowerCase() === query) ||
    (u.phone && u.phone.toLowerCase() === query) ||
    (u.id && u.id.toLowerCase() === query) ||
    (u.staffId && u.staffId.toLowerCase() === query) ||
    (u.licenseNo && u.licenseNo.toLowerCase() === query) ||
    (u.adminId && u.adminId.toLowerCase() === query)
  );

  if (!user) {
    return res.status(401).json({ success: false, error: `Account not found for the selected ${role || 'user'} role. Please check your credentials.` });
  }

  const inputHash = hashPasswordWithSalt(password, user.salt || 'DEFAULT_SALT');
  if (user.passwordHash && user.passwordHash !== inputHash) {
    return res.status(401).json({ success: false, error: 'Invalid password. Please try again.' });
  }

  const userRole = user.role || role || 'STUDENT';
  const token = jwt.sign(
    { userId: user.id, role: userRole, name: user.name },
    effectiveJwtSecret,
    { expiresIn: process.env.JWT_EXPIRES_IN || '8h' }
  );
  authSessions.set(token, { userId: user.id, role: userRole });
  
  const { passwordHash, salt, ...safeUser } = user;
  res.json({ success: true, token, user: { ...safeUser, role: userRole } });
});

app.post('/api/auth/register-student', (req, res) => {
  const { name, rollNumber, email, phone, department, year, section, password, confirmPassword } = req.body;

  if (!name || !rollNumber || !email || !phone || !department || !year || !section || !password) {
    return res.status(400).json({ success: false, error: 'All registration fields are required.' });
  }

  if (password !== confirmPassword) {
    return res.status(400).json({ success: false, error: 'Password and Confirm Password do not match.' });
  }

  if (password.length < 6) {
    return res.status(400).json({ success: false, error: 'Password must be at least 6 characters long.' });
  }

  const cleanRoll = rollNumber.trim().toUpperCase();
  const cleanEmail = email.trim().toLowerCase();

  // Validate duplicate Roll Number
  const existingRoll = students.find(s => s.rollNumber && s.rollNumber.toUpperCase() === cleanRoll);
  if (existingRoll) {
    return res.status(400).json({ success: false, error: `Roll Number '${cleanRoll}' is already registered.` });
  }

  // Validate duplicate Email
  const existingEmail = students.find(s => s.email && s.email.toLowerCase() === cleanEmail);
  if (existingEmail) {
    return res.status(400).json({ success: false, error: `College email '${cleanEmail}' is already registered.` });
  }

  const newId = `STU-2026-${Math.floor(100 + Math.random() * 900)}`;
  const username = cleanEmail.split('@')[0] || cleanRoll.toLowerCase();
  const secureAuth = createSecureUserPassword(password);

  const newStudent = {
    id: newId,
    username: username,
    name: name.trim(),
    rollNumber: cleanRoll,
    department: department,
    branch: department.includes('CSE') ? 'CSE' : department.includes('ECE') ? 'ECE' : department.includes('EEE') ? 'EEE' : 'GEN',
    year: year,
    section: section,
    phone: phone.trim(),
    email: cleanEmail,
    photo: `https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80`,
    emergencyContact: `${phone.trim()} (Self)`,
    assignedBusId: null,
    assignedBusName: 'Not Assigned',
    assignedRouteId: null,
    assignedRouteName: 'Not Assigned',
    pickupStop: 'None',
    destination: 'GIST Main Campus',
    driverName: 'N/A',
    hasTransportRegistration: false,
    passNumber: null,
    issueDate: null,
    expiryDate: null,
    passStatus: 'NONE',
    role: 'STUDENT',
    salt: secureAuth.salt,
    passwordHash: secureAuth.passwordHash,
  };

  students.unshift(newStudent);
  const { passwordHash, salt, ...safeBroadcast } = newStudent;
  broadcast('STUDENT_REGISTERED', safeBroadcast);

  const token = crypto.randomBytes(32).toString('hex');
  authSessions.set(token, { userId: newStudent.id, role: 'STUDENT' });
  res.status(201).json({ success: true, token, user: safeBroadcast, message: 'Student account created successfully!' });
});

app.post('/api/auth/register-request', (req, res) => {
  const { role, name, email, phone, password, confirmPassword } = req.body;
  const roleFields = {
    STAFF: ['staffId', 'designation', 'department'],
    DRIVER: ['licenseNo', 'experienceYears'],
    ADMIN: ['adminId'],
  };
  const requiredRoleFields = roleFields[role];

  if (!requiredRoleFields) {
    return res.status(400).json({ success: false, error: 'Select Staff, Driver, or Administrator for this registration request.' });
  }

  if (!name || !email || !phone || !password || !requiredRoleFields.every((field) => String(req.body[field] ?? '').trim())) {
    return res.status(400).json({ success: false, error: 'All fields for this registration type are required.' });
  }

  if (password !== confirmPassword) {
    return res.status(400).json({ success: false, error: 'Password and Confirm Password do not match.' });
  }

  if (password.length < 6) {
    return res.status(400).json({ success: false, error: 'Password must be at least 6 characters long.' });
  }

  const cleanEmail = email.trim().toLowerCase();
  const existingUsers = [...students, ...drivers, ...staffMembers, ...admins];
  const emailInUse = existingUsers.some((user) => user.email?.toLowerCase() === cleanEmail)
    || registrationRequests.some((request) => request.email === cleanEmail);
  if (emailInUse) {
    return res.status(400).json({ success: false, error: `Email '${cleanEmail}' is already registered or awaiting review.` });
  }

  const identifierField = roleFields[role][0];
  const identifier = String(req.body[identifierField]).trim().toUpperCase();
  const identifierInUse = existingUsers.some((user) =>
    [user.staffId, user.licenseNo, user.adminId, user.id].some((value) => value?.toUpperCase() === identifier)
  ) || registrationRequests.some((request) =>
    [request.staffId, request.licenseNo, request.adminId].some((value) => value?.toUpperCase() === identifier)
  );
  if (identifierInUse) {
    return res.status(400).json({ success: false, error: `${identifierField} '${identifier}' is already registered or awaiting review.` });
  }

  const secureAuth = createSecureUserPassword(password);
  const request = {
    id: `REG-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`,
    role,
    name: name.trim(),
    email: cleanEmail,
    phone: phone.trim(),
    username: cleanEmail.split('@')[0],
    submittedAt: new Date().toISOString(),
    ...Object.fromEntries(requiredRoleFields.map((field) => [field, req.body[field]])),
    ...secureAuth,
  };
  registrationRequests.unshift(request);
  res.status(201).json({ success: true, request: sanitizeRegistrationRequest(request) });
});

app.get('/api/admin/registration-requests', requireAdmin, (req, res) => {
  res.json(registrationRequests.map(sanitizeRegistrationRequest));
});

app.put('/api/admin/registration-requests/:id/approve', requireAdmin, (req, res) => {
  const requestIndex = registrationRequests.findIndex((request) => request.id === req.params.id);
  if (requestIndex === -1) {
    return res.status(404).json({ success: false, error: 'Registration request not found.' });
  }

  const request = registrationRequests[requestIndex];
  const existingUsers = [...students, ...drivers, ...staffMembers, ...admins];
  if (existingUsers.some((user) => user.email?.toLowerCase() === request.email)) {
    return res.status(409).json({ success: false, error: 'This email is already assigned to an account.' });
  }

  let user;
  if (request.role === 'STAFF') {
    user = {
      id: request.staffId,
      staffId: request.staffId,
      name: request.name,
      email: request.email,
      phone: request.phone,
      designation: request.designation,
      department: request.department,
      username: request.username,
      role: 'STAFF',
      salt: request.salt,
      passwordHash: request.passwordHash,
    };
    staffMembers.push(user);
  } else if (request.role === 'DRIVER') {
    user = {
      id: `D-${Date.now().toString().slice(-6)}`,
      name: request.name,
      email: request.email,
      phone: request.phone,
      licenseNo: request.licenseNo,
      experienceYears: Number(request.experienceYears),
      status: 'OFF_DUTY',
      rating: 5,
      assignedBusId: null,
      assignedBusName: 'Unassigned',
      username: request.username,
      role: 'DRIVER',
      salt: request.salt,
      passwordHash: request.passwordHash,
    };
    drivers.push(user);
  } else {
    user = {
      id: request.adminId,
      adminId: request.adminId,
      name: request.name,
      email: request.email,
      phone: request.phone,
      username: request.username,
      role: 'ADMIN',
      salt: request.salt,
      passwordHash: request.passwordHash,
    };
    admins.push(user);
  }

  registrationRequests.splice(requestIndex, 1);
  const { passwordHash, salt, ...safeUser } = user;
  res.json({ success: true, user: safeUser });
});

app.delete('/api/admin/registration-requests/:id', requireAdmin, (req, res) => {
  const requestIndex = registrationRequests.findIndex((request) => request.id === req.params.id);
  if (requestIndex === -1) {
    return res.status(404).json({ success: false, error: 'Registration request not found.' });
  }

  registrationRequests.splice(requestIndex, 1);
  res.json({ success: true });
});

app.post('/api/auth/forgot-password', (req, res) => {
  const { identifier } = req.body;
  if (!identifier) {
    return res.status(400).json({ success: false, error: 'Please provide your Roll Number, Email, or Username.' });
  }

  const query = identifier.trim().toLowerCase();
  const user = [...students, ...drivers, ...staffMembers, ...admins, ...parents].find(u =>
    (u.email && u.email.toLowerCase() === query) ||
    (u.rollNumber && u.rollNumber.toLowerCase() === query) ||
    (u.username && u.username.toLowerCase() === query)
  );

  if (!user) {
    return res.status(404).json({ success: false, error: 'No user account found with those credentials.' });
  }

  res.json({ success: true, message: `Password reset request initiated. An authorization link has been dispatched to ${user.email || user.name}.` });
});

app.post('/api/auth/change-password', (req, res) => {
  const { oldPassword, newPassword } = req.body;
  if (!newPassword || newPassword.length < 6) return res.status(400).json({ error: 'Password must be at least 6 characters' });
  const token = req.headers.authorization?.replace(/^Bearer\s+/i, '');
  let auth = null;
  try { auth = jwt.verify(token || '', effectiveJwtSecret); } catch { return res.status(401).json({ success: false, error: 'Authentication required.' }); }
  const allUsers = [...students, ...drivers, ...staffMembers, ...admins, ...parents];
  const user = allUsers.find((candidate) => candidate.id === auth.userId);
  if (!user) return res.status(404).json({ success: false, error: 'User not found.' });
  if (oldPassword) {
    const oldHash = hashPasswordWithSalt(oldPassword, user.salt || '');
    if (user.passwordHash && user.passwordHash !== oldHash) return res.status(401).json({ success: false, error: 'Current password is incorrect.' });
  }
  const secureAuth = createSecureUserPassword(newPassword);
  user.salt = secureAuth.salt;
  user.passwordHash = secureAuth.passwordHash;
  persistState();
  res.json({ success: true, message: 'Password changed successfully' });
});

app.post('/api/auth/logout', requireAuth, (req, res) => {
  const token = req.headers.authorization?.replace(/^Bearer\s+/i, '');
  authSessions.delete(token);
  res.json({ success: true, message: 'Logged out successfully.' });
});

app.get('/api/auth/me', requireAuth, (req, res) => {
  const allUsers = [...students, ...drivers, ...staffMembers, ...admins, ...parents];
  const user = allUsers.find((candidate) => candidate.id === req.auth.userId);
  if (!user) return res.status(404).json({ success: false, error: 'User account not found.' });
  const { passwordHash, salt, ...safeUser } = user;
  res.json({ success: true, user: { ...safeUser, role: req.auth.role } });
});

// ============================================================
// STUDENT PROFILE
// ============================================================

app.get('/api/parents/me', requireAuth, requireRoles('PARENT'), (req, res) => {
  const parent = parents.find((candidate) => candidate.id === req.auth.userId);
  if (!parent) return res.status(404).json({ success: false, error: 'Parent account not found.' });
  const student = students.find((candidate) => candidate.id === parent.linkedStudentId);
  if (!student) return res.status(404).json({ success: false, error: 'No authorized student is linked to this account.' });
  const bus = buses.find((candidate) => candidate.id === student.assignedBusId);
  const route = routes.find((candidate) => candidate.id === student.assignedRouteId);
  const { passwordHash, salt, ...safeParent } = parent;
  res.json({
    success: true,
    parent: safeParent,
    student: sanitizeStudent(student),
    bus: bus || null,
    route: route || null,
  });
});

// Get the currently authenticated student's own data (identity via query param studentId)
app.get('/api/students/me', requireAuth, requireRoles('STUDENT', 'ADMIN'), (req, res) => {
  const studentId = req.auth.role === 'ADMIN' ? req.query.studentId : req.auth.userId;
  if (!studentId) return res.status(400).json({ error: 'studentId query parameter is required.' });
  const student = students.find(s => s.id === studentId);
  if (!student) return res.status(404).json({ error: 'Student not found.' });
  res.json(sanitizeStudent(student));
});

app.put('/api/students/:id/profile', requireAuth, requireRoles('STUDENT', 'ADMIN'), (req, res) => {
  if (req.auth.role === 'STUDENT' && req.auth.userId !== req.params.id) {
    return res.status(403).json({ success: false, error: 'You may only update your own profile.' });
  }
  const { phone, email, emergencyContact } = req.body;
  const idx = students.findIndex(s => s.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Student not found' });
  if (phone) students[idx].phone = phone;
  if (email) students[idx].email = email;
  if (emergencyContact) students[idx].emergencyContact = emergencyContact;
  const { passwordHash, salt, ...safeUpdated } = students[idx];
  broadcast('STUDENT_UPDATED', safeUpdated);
  res.json({ success: true, student: safeUpdated });
});

// ============================================================
// TRANSPORT APPLICATIONS
// ============================================================
app.get('/api/applications', requireAuth, requireRoles('STUDENT', 'ADMIN'), (req, res) => {
  const visible = req.auth.role === 'ADMIN'
    ? applications
    : applications.filter((application) => application.studentId === req.auth.userId || application.rollNumber === students.find((s) => s.id === req.auth.userId)?.rollNumber);
  res.json(visible);
});

app.post('/api/applications', requireAuth, requireRoles('STUDENT', 'ADMIN'), (req, res) => {
  const student = req.auth.role === 'STUDENT'
    ? students.find((candidate) => candidate.id === req.auth.userId)
    : null;
  if (req.auth.role === 'STUDENT' && !student) return res.status(404).json({ success:false, error:'Student account not found.' });
  const app2 = {
    ...req.body,
    id: `APP-2026-${Math.floor(100 + Math.random() * 900)}`,
    status: 'PENDING',
    submittedAt: new Date().toISOString(),
    reviewedAt: null, reviewedBy: null, rejectionReason: null,
    assignedBusId: null, assignedBusName: null, assignedRouteId: null,
    assignedRouteName: null, assignedPickupStop: null, generatedPassNumber: null,
    studentId: req.auth.role === 'STUDENT' ? req.auth.userId : req.body.studentId,
    studentName: req.auth.role === 'STUDENT' ? student.name : req.body.studentName,
    rollNumber: req.auth.role === 'STUDENT' ? student.rollNumber : req.body.rollNumber,
  };
  applications.unshift(app2);
  broadcast('APPLICATION_SUBMITTED', app2);
  res.status(201).json(app2);
});

app.put('/api/applications/:id/approve', requireAuth, requireRoles('ADMIN'), (req, res) => {
  const { assignedBusId, assignedRouteId, assignedPickupStop, reviewedBy } = req.body;
  const idx = applications.findIndex(a => a.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Application not found' });

  const passNo = `GIST-TP-2026-${Math.floor(100000 + Math.random() * 900000)}`;
  const assignedBus = buses.find(b => b.id === assignedBusId);
  const assignedRoute = routes.find(r => r.id === assignedRouteId);

  applications[idx] = {
    ...applications[idx],
    status: 'APPROVED',
    reviewedAt: new Date().toISOString(),
    reviewedBy: reviewedBy || 'GIST Transport Admin',
    assignedBusId,
    assignedBusName: assignedBus?.name || assignedBusId,
    assignedRouteId,
    assignedRouteName: assignedRoute?.name || assignedRouteId,
    assignedPickupStop,
    generatedPassNumber: passNo,
  };

  // Auto-create/update student record
  const existingStudentIdx = students.findIndex(s => s.rollNumber === applications[idx].rollNumber);
  if (existingStudentIdx !== -1) {
    students[existingStudentIdx] = {
      ...students[existingStudentIdx],
      hasTransportRegistration: true,
      assignedBusId, assignedBusName: assignedBus?.name,
      assignedRouteId, assignedRouteName: assignedRoute?.name,
      pickupStop: assignedPickupStop,
      passNumber: passNo, passStatus: 'ACTIVE',
      issueDate: new Date().toISOString().split('T')[0],
      expiryDate: '2027-05-31',
    };
    broadcast('STUDENT_UPDATED', students[existingStudentIdx]);
  }

  // Add notification
  const notif = {
    id: `NOTIF-${Date.now()}`, timestamp: new Date().toISOString(),
    title: `Transport Pass Approved – ${applications[idx].studentName}`,
    message: `Your transport application has been approved. Pass ${passNo} has been issued. You are assigned to ${assignedBus?.name}, boarding from ${assignedPickupStop}.`,
    type: 'INFO', targetRoute: assignedRouteId, author: 'Transport Administrator',
  };
  notifications.unshift(notif);

  addAuditLog('GIST Transport Admin', 'APPLICATION_APPROVED', 'Application', applications[idx].id, `${applications[idx].studentName} (${applications[idx].rollNumber})`, `Pass ${passNo} issued. Assigned to ${assignedBus?.name}, Stop: ${assignedPickupStop}.`, 'INFO');

  broadcast('APPLICATION_UPDATED', applications[idx]);
  broadcast('NOTIFICATION_ADDED', notif);
  res.json({ success: true, application: applications[idx], passNumber: passNo });
});

app.put('/api/applications/:id/reject', requireAuth, requireRoles('ADMIN'), (req, res) => {
  const { rejectionReason, reviewedBy } = req.body;
  const idx = applications.findIndex(a => a.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Application not found' });

  applications[idx] = {
    ...applications[idx],
    status: 'REJECTED',
    reviewedAt: new Date().toISOString(),
    reviewedBy: reviewedBy || 'GIST Transport Admin',
    rejectionReason: rejectionReason || 'Application rejected by administrator.',
  };

  addAuditLog('GIST Transport Admin', 'APPLICATION_REJECTED', 'Application', applications[idx].id, `${applications[idx].studentName} (${applications[idx].rollNumber})`, `Rejected. Reason: ${rejectionReason}`, 'WARNING');
  broadcast('APPLICATION_UPDATED', applications[idx]);
  res.json({ success: true, application: applications[idx] });
});

// ============================================================
// PASS VERIFICATION
// ============================================================
app.post('/api/passes/verify', requireAuth, requireRoles('STAFF', 'DRIVER', 'ADMIN'), (req, res) => {
  const { qrCodeOrPassNo, verifierName } = req.body;
  const key = qrCodeOrPassNo ? qrCodeOrPassNo.trim().toUpperCase() : '';
  const student = students.find(s =>
    (s.passNumber && s.passNumber.toUpperCase() === key) ||
    (s.rollNumber && s.rollNumber.toUpperCase() === key) ||
    (s.id && s.id.toUpperCase() === key)
  );

  let safeStudent = null;
  if (student) {
    const { passwordHash, salt, ...clean } = student;
    safeStudent = clean;
  }

  let result;
  if (!student) {
    result = { verified: false, reason: 'INVALID_QR', bannerText: 'INVALID TRANSPORT PASS', bannerReason: 'Student or Transport Pass not found in system database', student: null };
  } else if (!student.hasTransportRegistration || student.passStatus === 'NONE') {
    result = { verified: false, reason: 'NOT_REGISTERED', bannerText: 'INVALID TRANSPORT PASS', bannerReason: 'Student has no active transport registration', student: safeStudent };
  } else if (student.passStatus === 'EXPIRED') {
    result = { verified: false, reason: 'PASS_EXPIRED', bannerText: 'INVALID TRANSPORT PASS – EXPIRED', bannerReason: `Pass expired on ${student.expiryDate || 'past date'}`, student: safeStudent };
  } else if (student.passStatus === 'SUSPENDED') {
    result = { verified: false, reason: 'PASS_SUSPENDED', bannerText: 'INVALID TRANSPORT PASS – SUSPENDED', bannerReason: 'Pass suspended by Transport Administrator', student: safeStudent };
  } else if (student.expiryDate && new Date(`${student.expiryDate}T23:59:59`) < new Date()) {
    result = { verified: false, reason: 'PASS_EXPIRED', bannerText: 'INVALID TRANSPORT PASS – EXPIRED', bannerReason: `Pass expired on ${student.expiryDate}`, student: safeStudent };
  } else {
    // Check duplicate verification within last 5 minutes
    const fiveMinsAgo = Date.now() - 5 * 60 * 1000;
    const isDuplicate = verifications.some(v => 
      v.studentId === student.id && 
      v.status === 'VALID' && 
      new Date(v.verificationTime).getTime() > fiveMinsAgo
    );

    if (isDuplicate) {
      result = {
        verified: false,
        reason: 'ALREADY_BOARDED',
        bannerText: 'ALREADY BOARDED',
        bannerReason: 'This student was already verified within the last 5 minutes',
        isDuplicate: true,
        student: safeStudent,
      };
    } else {
      result = {
        verified: true,
        reason: 'VALID',
        bannerText: 'VALID TRANSPORT PASS',
        bannerReason: 'Approved Boarding Verified',
        isDuplicate: false,
        student: safeStudent,
      };
    }
  }

  const record = {
    id: `VERIF-${Date.now().toString().slice(-5)}`,
    studentId: student?.id || 'STU-UNKNOWN',
    studentName: student?.name || 'Unknown Student',
    rollNumber: student?.rollNumber || qrCodeOrPassNo,
    passNumber: student?.passNumber || 'N/A',
    busName: student?.assignedBusName || 'N/A',
    routeName: student?.assignedRouteName || 'N/A',
    boardingStop: student?.pickupStop || 'N/A',
    verifiedBy: verifierName || 'Transport Inspector',
    verificationTime: new Date().toISOString(),
    status: result.reason === 'VALID' ? 'VALID' : result.reason === 'ALREADY_BOARDED' ? 'ALREADY_BOARDED' : 'INVALID',
    remarks: result.bannerReason,
  };

  if (!result.verified && student) {
    dailyReport.summary.invalidPassAttempts = (dailyReport.summary.invalidPassAttempts || 0) + 1;
  }

  verifications.unshift(record);
  broadcast('VERIFICATION_ADDED', record);
  res.json({ ...result, verificationRecord: record, timestamp: new Date().toISOString() });
});

app.get('/api/passes/verifications', requireAuth, requireRoles('STAFF', 'DRIVER', 'ADMIN'), (req, res) => res.json(verifications));

// ============================================================
// AUDIT LOGS
// ============================================================
app.get('/api/audit-logs', requireAuth, requireRoles('ADMIN'), (req, res) => res.json(auditLogs));

// ============================================================
// TRANSPORT CALENDAR
// ============================================================
app.get('/api/calendar', (req, res) => res.json(calendarEvents));

app.put('/api/admin/settings', requireAuth, requireRoles('ADMIN'), (req, res) => {
  collegeSettings = { ...collegeSettings, ...req.body };
  persistState();
  broadcast('COLLEGE_SETTINGS_UPDATED', collegeSettings);
  res.json({ success: true, collegeSettings });
});

app.post('/api/calendar', (req, res) => {
  const event = {
    id: `CAL-${Date.now().toString().slice(-5)}`,
    ...req.body,
  };
  calendarEvents.unshift(event);
  broadcast('CALENDAR_EVENT_ADDED', event);
  res.status(201).json(event);
});

app.delete('/api/calendar/:id', (req, res) => {
  calendarEvents = calendarEvents.filter(e => e.id !== req.params.id);
  broadcast('CALENDAR_EVENT_DELETED', req.params.id);
  res.json({ success: true });
});

// ============================================================
// DAILY REPORTS
// ============================================================
app.get('/api/reports/daily', requireAuth, requireRoles('ADMIN'), (req, res) => {
  const report = {
    ...dailyReport,
    reportDate: new Date().toISOString().split('T')[0],
    generatedAt: new Date().toISOString(),
    summary: {
      ...dailyReport.summary,
      studentsBoarded: verifications.filter(v => v.status === 'VALID').length,
      invalidPassAttempts: verifications.filter(v => v.status === 'INVALID').length,
    },
  };
  res.json(report);
});

// ============================================================
// BUSES
// ============================================================
app.get('/api/buses', (req, res) => res.json(buses));
app.post('/api/buses', requireAuth, requireRoles('ADMIN'), (req, res) => {
  const b = { id: `BUS-${Date.now().toString().slice(-4)}`, speed: 0, status: 'STOPPED', currentLocation: { lat: 14.4882639, lng: 79.9552124, lastUpdated: new Date().toISOString() }, assignedStudentsCount: 0, fuelLevel: 100, ...req.body };
  buses.push(b);
  addAuditLog('GIST Transport Admin', 'BUS_ADDED', 'Bus', b.id, b.name, `New bus ${b.busNumber} registered.`, 'INFO');
  broadcast('BUS_ADDED', b);
  res.status(201).json(b);
});
app.delete('/api/buses/:id', requireAuth, requireRoles('ADMIN'), (req, res) => {
  buses = buses.filter(b => b.id !== req.params.id);
  broadcast('BUS_DELETED', req.params.id);
  res.json({ success: true });
});

// ============================================================
// DRIVER LOCATION
// ============================================================
app.post('/api/driver/update-location', requireAuth, requireRoles('DRIVER', 'ADMIN'), (req, res) => {
  const { busId, lat, lng, speed, heading, status, nextStopName, estimatedArrivalNextStop, etaCollege } = req.body;
  const latitude = Number(lat);
  const longitude = Number(lng);
  if (!Number.isFinite(latitude) || !Number.isFinite(longitude) || latitude < -90 || latitude > 90 || longitude < -180 || longitude > 180) {
    return res.status(400).json({ success: false, error: 'Invalid GPS coordinates.' });
  }
  const idx = buses.findIndex(b => b.id === busId);
  if (idx === -1) return res.status(404).json({ error: 'Bus not found' });
  if (req.auth.role === 'DRIVER') {
    const driver = drivers.find((d) => d.id === req.auth.userId);
    if (!driver || driver.assignedBusId !== busId) {
      return res.status(403).json({ success: false, error: 'You may only share GPS for your assigned bus.' });
    }
  }
  buses[idx].currentLocation = { lat: latitude, lng: longitude, lastUpdated: new Date().toISOString(), heading: heading ?? buses[idx].currentLocation.heading };
  if (speed !== undefined) buses[idx].speed = parseFloat(speed);
  if (status) buses[idx].status = status;
  if (nextStopName) buses[idx].nextStopName = nextStopName;
  if (estimatedArrivalNextStop) buses[idx].estimatedArrivalNextStop = estimatedArrivalNextStop;
  if (etaCollege) buses[idx].etaCollege = etaCollege;
  broadcast('BUS_LOCATION_UPDATED', buses[idx]);
  res.json({ success: true, bus: buses[idx] });
});

// ============================================================
// ROUTES
// ============================================================
app.get('/api/routes', (req, res) => res.json(routes));
app.post('/api/routes', requireAuth, requireRoles('ADMIN'), (req, res) => {
  const r = { id: `R-${Date.now().toString().slice(-4)}`, activeBusesCount: 0, stops: [], polyline: [], ...req.body };
  routes.push(r);
  addAuditLog('GIST Transport Admin', 'ROUTE_ADDED', 'Route', r.id, r.name, `New route "${r.name}" created.`, 'INFO');
  broadcast('ROUTE_ADDED', r);
  res.status(201).json(r);
});
app.delete('/api/routes/:id', requireAuth, requireRoles('ADMIN'), (req, res) => {
  routes = routes.filter(r => r.id !== req.params.id);
  broadcast('ROUTE_DELETED', req.params.id);
  res.json({ success: true });
});

// ============================================================
// DRIVERS
// ============================================================
app.get('/api/drivers', (req, res) => res.json(drivers));
app.post('/api/drivers', requireAuth, requireRoles('ADMIN'), (req, res) => {
  const d = { id: `D-${Date.now().toString().slice(-3)}`, status: 'OFF_DUTY', rating: 5.0, ...req.body };
  drivers.push(d);
  addAuditLog('GIST Transport Admin', 'DRIVER_ADDED', 'Driver', d.id, d.name, `New driver ${d.name} registered.`, 'INFO');
  broadcast('DRIVER_ADDED', d);
  res.status(201).json(d);
});
app.delete('/api/drivers/:id', requireAuth, requireRoles('ADMIN'), (req, res) => {
  drivers = drivers.filter(d => d.id !== req.params.id);
  broadcast('DRIVER_DELETED', req.params.id);
  res.json({ success: true });
});

// ============================================================
// STUDENTS (Admin-facing — returns sanitized list; passwords never exposed)
// ============================================================
app.get('/api/students', requireAuth, requireRoles('ADMIN'), (req, res) => res.json(students.map(sanitizeStudent)));
app.post('/api/students', requireAuth, requireRoles('ADMIN'), (req, res) => {
  const passNo = `GIST-TP-2026-${Math.floor(100000 + Math.random() * 900000)}`;
  const s = { id: `STU-2024-${Math.floor(100 + Math.random() * 900)}`, hasTransportRegistration: true, passNumber: passNo, passStatus: 'ACTIVE', issueDate: '2026-06-01', expiryDate: '2027-05-31', role: 'STUDENT', ...req.body };
  students.push(s);
  addAuditLog('GIST Transport Admin', 'PASS_GENERATED', 'Student', s.id, `${s.name} (${s.rollNumber})`, `Pass ${passNo} generated.`, 'INFO');
  broadcast('STUDENT_ADDED', sanitizeStudent(s));
  res.status(201).json(sanitizeStudent(s));
});
app.delete('/api/students/:id', requireAuth, requireRoles('ADMIN'), (req, res) => {
  students = students.filter(s => s.id !== req.params.id);
  broadcast('STUDENT_DELETED', req.params.id);
  res.json({ success: true });
});

app.put('/api/students/:id/pass-status', requireAuth, requireRoles('ADMIN'), (req, res) => {
  const idx = students.findIndex((student) => student.id === req.params.id);
  if (idx === -1) return res.status(404).json({ success:false, error:'Student not found.' });
  if (!['ACTIVE', 'SUSPENDED'].includes(req.body.passStatus)) {
    return res.status(400).json({ success:false, error:'Pass status must be ACTIVE or SUSPENDED.' });
  }
  students[idx].passStatus = req.body.passStatus;
  broadcast('STUDENT_UPDATED', sanitizeStudent(students[idx]));
  addAuditLog(req.auth.name || 'GIST Transport Admin', 'PASS_STATUS_UPDATED', 'Student', students[idx].id, students[idx].name, `Pass status changed to ${req.body.passStatus}.`, 'INFO');
  persistState();
  res.json({ success:true, student:sanitizeStudent(students[idx]) });
});

// ============================================================
// NOTIFICATIONS
// ============================================================
app.get('/api/notifications', (req, res) => res.json(notifications));
app.post('/api/notifications', requireAuth, requireRoles('ADMIN', 'DRIVER', 'STAFF'), (req, res) => {
  const n = { id: `NOTIF-${Date.now()}`, timestamp: new Date().toISOString(), type: req.body.type || 'INFO', targetRoute: req.body.targetRoute || 'ALL', ...req.body };
  notifications.unshift(n);
  broadcast('NOTIFICATION_ADDED', n);
  res.status(201).json(n);
});

app.use(express.static(distPath));
app.get('*', (req, res) => {
  res.sendFile(path.join(distPath, 'index.html'));
});

server.listen(PORT, () => {
  console.log(`🚀 GIST SmartBus Server running on port ${PORT}`);
  console.log(`📡 WebSocket ready at ws://localhost:${PORT}/ws`);
});
