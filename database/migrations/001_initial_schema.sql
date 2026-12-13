CREATE TABLE IF NOT EXISTS roles (
  id SMALLSERIAL PRIMARY KEY,
  name VARCHAR(32) UNIQUE NOT NULL
);

CREATE TABLE IF NOT EXISTS users (
  id VARCHAR(64) PRIMARY KEY,
  role_id SMALLINT NOT NULL REFERENCES roles(id),
  name VARCHAR(160) NOT NULL,
  username VARCHAR(160) UNIQUE,
  email VARCHAR(255) UNIQUE,
  phone VARCHAR(32),
  password_salt VARCHAR(64) NOT NULL,
  password_hash VARCHAR(128) NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS students (
  id VARCHAR(64) PRIMARY KEY REFERENCES users(id),
  roll_number VARCHAR(32) UNIQUE,
  department VARCHAR(160),
  year VARCHAR(32),
  section VARCHAR(32),
  pickup_stop VARCHAR(160)
);

CREATE TABLE IF NOT EXISTS parents (
  id VARCHAR(64) PRIMARY KEY REFERENCES users(id),
  linked_student_id VARCHAR(64) REFERENCES students(id)
);

CREATE TABLE IF NOT EXISTS routes (
  id VARCHAR(64) PRIMARY KEY,
  name VARCHAR(160) NOT NULL,
  start_point VARCHAR(160),
  end_point VARCHAR(160),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS route_stops (
  id VARCHAR(64) PRIMARY KEY,
  route_id VARCHAR(64) NOT NULL REFERENCES routes(id) ON DELETE CASCADE,
  name VARCHAR(160) NOT NULL,
  latitude DOUBLE PRECISION,
  longitude DOUBLE PRECISION,
  sequence_number INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS buses (
  id VARCHAR(64) PRIMARY KEY,
  bus_number VARCHAR(32) UNIQUE NOT NULL,
  name VARCHAR(160),
  route_id VARCHAR(64) REFERENCES routes(id),
  capacity INTEGER NOT NULL DEFAULT 50,
  status VARCHAR(32) NOT NULL DEFAULT 'STOPPED',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS transport_applications (
  id VARCHAR(64) PRIMARY KEY,
  student_id VARCHAR(64) NOT NULL REFERENCES students(id),
  preferred_route_id VARCHAR(64) REFERENCES routes(id),
  status VARCHAR(32) NOT NULL DEFAULT 'PENDING',
  submitted_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  reviewed_at TIMESTAMPTZ,
  rejection_reason TEXT
);

CREATE TABLE IF NOT EXISTS digital_passes (
  pass_number VARCHAR(64) PRIMARY KEY,
  student_id VARCHAR(64) NOT NULL REFERENCES students(id),
  status VARCHAR(32) NOT NULL DEFAULT 'ACTIVE',
  issue_date DATE NOT NULL,
  expiry_date DATE NOT NULL
);

CREATE TABLE IF NOT EXISTS trips (
  id VARCHAR(64) PRIMARY KEY,
  bus_id VARCHAR(64) NOT NULL REFERENCES buses(id),
  route_id VARCHAR(64) NOT NULL REFERENCES routes(id),
  status VARCHAR(32) NOT NULL DEFAULT 'PLANNED',
  started_at TIMESTAMPTZ,
  ended_at TIMESTAMPTZ
);

CREATE TABLE IF NOT EXISTS gps_locations (
  id BIGSERIAL PRIMARY KEY,
  trip_id VARCHAR(64) REFERENCES trips(id),
  bus_id VARCHAR(64) NOT NULL REFERENCES buses(id),
  latitude DOUBLE PRECISION NOT NULL,
  longitude DOUBLE PRECISION NOT NULL,
  accuracy_meters DOUBLE PRECISION,
  heading DOUBLE PRECISION,
  speed_kmh DOUBLE PRECISION,
  recorded_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS boarding_records (
  id VARCHAR(64) PRIMARY KEY,
  student_id VARCHAR(64) NOT NULL REFERENCES students(id),
  bus_id VARCHAR(64) REFERENCES buses(id),
  trip_id VARCHAR(64) REFERENCES trips(id),
  pass_number VARCHAR(64) NOT NULL REFERENCES digital_passes(pass_number),
  status VARCHAR(32) NOT NULL,
  recorded_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS notifications (
  id VARCHAR(64) PRIMARY KEY,
  title VARCHAR(160) NOT NULL,
  message TEXT NOT NULL,
  type VARCHAR(32) NOT NULL DEFAULT 'INFO',
  target_route VARCHAR(64),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS audit_logs (
  id VARCHAR(64) PRIMARY KEY,
  admin_name VARCHAR(160),
  action VARCHAR(80) NOT NULL,
  entity VARCHAR(80),
  entity_id VARCHAR(64),
  details TEXT,
  severity VARCHAR(32) DEFAULT 'INFO',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_gps_locations_bus_recorded ON gps_locations(bus_id, recorded_at DESC);
CREATE INDEX IF NOT EXISTS idx_boarding_student_recorded ON boarding_records(student_id, recorded_at DESC);
CREATE INDEX IF NOT EXISTS idx_boarding_bus_recorded ON boarding_records(bus_id, recorded_at DESC);
