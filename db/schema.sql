-- Safe to run repeatedly.
CREATE TABLE IF NOT EXISTS users (
  id serial PRIMARY KEY,
  role text NOT NULL CHECK (role IN ('admin','client')),
  name text NOT NULL,
  email text NOT NULL,
  password_hash text,
  company text NOT NULL DEFAULT '',
  country text NOT NULL DEFAULT '',
  timezone text NOT NULL DEFAULT '',
  notes text NOT NULL DEFAULT '',
  active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX IF NOT EXISTS users_email ON users (lower(email));

CREATE TABLE IF NOT EXISTS sessions (
  token_hash text PRIMARY KEY,
  user_id int NOT NULL REFERENCES users ON DELETE CASCADE,
  expires_at timestamptz NOT NULL
);
CREATE TABLE IF NOT EXISTS access_links (
  token_hash text PRIMARY KEY,
  user_id int NOT NULL REFERENCES users ON DELETE CASCADE,
  expires_at timestamptz NOT NULL
);
CREATE TABLE IF NOT EXISTS reset_requests (
  id serial PRIMARY KEY,
  user_id int NOT NULL UNIQUE REFERENCES users ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS attempts (key text NOT NULL, at timestamptz NOT NULL DEFAULT now());
CREATE INDEX IF NOT EXISTS attempts_key ON attempts (key, at);

CREATE TABLE IF NOT EXISTS bookings (
  id serial PRIMARY KEY,
  kind text NOT NULL DEFAULT 'consultation' CHECK (kind IN ('consultation','recovery')),
  status text NOT NULL DEFAULT 'new',
  name text NOT NULL,
  email text NOT NULL,
  country text NOT NULL DEFAULT '',
  timezone text NOT NULL DEFAULT '',
  service text NOT NULL DEFAULT '',
  link text NOT NULL DEFAULT '',
  preferred_date date,
  preferred_time text NOT NULL DEFAULT '',
  message text NOT NULL DEFAULT '',
  confirmed_ist text NOT NULL DEFAULT '',
  admin_notes text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS messages (
  id serial PRIMARY KEY,
  status text NOT NULL DEFAULT 'new',
  name text NOT NULL,
  email text NOT NULL,
  subject text NOT NULL DEFAULT '',
  message text NOT NULL,
  admin_notes text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS projects (
  id serial PRIMARY KEY,
  client_id int NOT NULL REFERENCES users ON DELETE CASCADE,
  title text NOT NULL,
  service text NOT NULL DEFAULT '',
  status text NOT NULL DEFAULT 'planned',
  progress int NOT NULL DEFAULT 0 CHECK (progress BETWEEN 0 AND 100),
  target text NOT NULL DEFAULT '',
  start_date date,
  review_date date,
  summary text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS updates (
  id serial PRIMARY KEY,
  project_id int NOT NULL REFERENCES projects ON DELETE CASCADE,
  kind text NOT NULL DEFAULT 'update',
  title text NOT NULL,
  period text NOT NULL DEFAULT '',
  metrics text NOT NULL DEFAULT '',
  body text NOT NULL DEFAULT '',
  published boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS portfolio (
  id serial PRIMARY KEY,
  title text NOT NULL,
  category text NOT NULL DEFAULT '',
  metric text NOT NULL DEFAULT '',
  period text NOT NULL DEFAULT '',
  summary text NOT NULL DEFAULT '',
  evidence_note text NOT NULL DEFAULT '',
  verified boolean NOT NULL DEFAULT false,
  published boolean NOT NULL DEFAULT false,
  sort int NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  -- An unverified claim can never be public, whatever the application code does.
  CONSTRAINT only_verified_public CHECK (NOT published OR (verified AND evidence_note <> ''))
);
CREATE TABLE IF NOT EXISTS services (
  id serial PRIMARY KEY,
  slug text NOT NULL UNIQUE,
  title text NOT NULL,
  summary text NOT NULL DEFAULT '',
  points text NOT NULL DEFAULT '',
  sort int NOT NULL DEFAULT 0,
  published boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS content (key text PRIMARY KEY, value text NOT NULL);
CREATE TABLE IF NOT EXISTS media (key text PRIMARY KEY, mime text NOT NULL, data bytea NOT NULL, updated_at timestamptz NOT NULL DEFAULT now());
CREATE TABLE IF NOT EXISTS audit (
  id serial PRIMARY KEY,
  user_id int REFERENCES users ON DELETE SET NULL,
  action text NOT NULL,
  at timestamptz NOT NULL DEFAULT now()
);
