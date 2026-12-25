CREATE TABLE users (
  id uuid PRIMARY KEY,
  name text,
  phone varchar(11) UNIQUE,
  email varchar(254) UNIQUE,
  role text NOT NULL CHECK (role IN ('customer', 'admin')),
  password_hash text,
  created_at timestamptz NOT NULL DEFAULT now(),
  CHECK (phone IS NULL OR phone ~ '^09[0-9]{9}$'),
  CHECK (email IS NULL OR email = lower(email)),
  CHECK (
    (role = 'customer' AND phone IS NOT NULL AND password_hash IS NULL) OR
    (role = 'admin' AND email IS NOT NULL AND password_hash IS NOT NULL)
  )
);

CREATE INDEX users_by_role ON users (role, created_at DESC, id);

CREATE TABLE sessions (
  token_digest text PRIMARY KEY,
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  expires_at timestamptz NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX sessions_expiry ON sessions (expires_at);

CREATE TABLE otp_challenges (
  phone varchar(11) PRIMARY KEY,
  window_started_at timestamptz NOT NULL,
  request_count smallint NOT NULL CHECK (request_count BETWEEN 1 AND 4),
  requested_at timestamptz NOT NULL,
  expires_at timestamptz NOT NULL,
  attempts smallint NOT NULL DEFAULT 0 CHECK (attempts BETWEEN 0 AND 5),
  consumed_at timestamptz
);

CREATE TABLE admin_login_limits (
  email varchar(254) PRIMARY KEY,
  window_started_at timestamptz NOT NULL DEFAULT now(),
  attempts smallint NOT NULL CHECK (attempts BETWEEN 1 AND 8)
);

CREATE TABLE listings (
  id varchar(64) PRIMARY KEY,
  type text NOT NULL CHECK (type IN ('billboard', 'straboard')),
  title varchar(120) NOT NULL,
  city varchar(100) NOT NULL,
  city_id varchar(80) NOT NULL CHECK (city_id ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  address varchar(250) NOT NULL,
  lat double precision NOT NULL CHECK (lat BETWEEN 24 AND 40),
  lng double precision NOT NULL CHECK (lng BETWEEN 43 AND 64),
  status text NOT NULL CHECK (status IN ('available', 'rented', 'unavailable')),
  size varchar(60) NOT NULL,
  lighting varchar(120) NOT NULL,
  monthly_price bigint NOT NULL CHECK (monthly_price BETWEEN 1 AND 1000000000000),
  yearly_price bigint NOT NULL CHECK (yearly_price BETWEEN 1 AND 1000000000000),
  images text[] NOT NULL DEFAULT ARRAY[]::text[] CHECK (cardinality(images) <= 8),
  urgent boolean NOT NULL DEFAULT false,
  monthly_list_price bigint CHECK (monthly_list_price > monthly_price AND monthly_list_price <= 1000000000000),
  review_status text NOT NULL DEFAULT 'pending' CHECK (review_status IN ('pending', 'published', 'rejected')),
  submitted_by uuid REFERENCES users(id) ON DELETE SET NULL,
  reviewed_by uuid REFERENCES users(id) ON DELETE SET NULL,
  reviewed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX published_listings_by_city ON listings (city_id, created_at DESC, id) WHERE review_status = 'published';
CREATE INDEX published_listings_recent ON listings (created_at DESC, id) WHERE review_status = 'published';
CREATE INDEX listings_by_review ON listings (review_status, created_at DESC, id);
CREATE INDEX listings_by_submitter ON listings (submitted_by, created_at DESC, id) WHERE submitted_by IS NOT NULL;
