-- Ejecutar una vez en PostgreSQL antes de habilitar las reservas.
CREATE TABLE IF NOT EXISTS stays (
  id UUID PRIMARY KEY,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  kind TEXT NOT NULL CHECK (kind IN ('booking', 'block')),
  status TEXT NOT NULL CHECK (status IN ('pending', 'confirmed', 'blocked', 'expired')),
  guest_name TEXT,
  email TEXT,
  phone TEXT,
  guests INTEGER,
  note TEXT,
  amount_cents INTEGER,
  stripe_session TEXT UNIQUE,
  consent_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CHECK (end_date > start_date),
  CHECK (kind <> 'booking' OR end_date = start_date + 3)
);
CREATE INDEX IF NOT EXISTS stays_availability ON stays (start_date, end_date) WHERE status IN ('pending', 'confirmed', 'blocked');
CREATE TABLE IF NOT EXISTS request_limits (
  key TEXT PRIMARY KEY,
  attempts INTEGER NOT NULL DEFAULT 1,
  reset_at TIMESTAMPTZ NOT NULL
);
