-- AGRINEX PostgreSQL schema
-- Mirrors the application entities (see firebase-blueprint.json).

CREATE TABLE IF NOT EXISTS users (
  uid TEXT PRIMARY KEY,
  email TEXT NOT NULL,
  full_name TEXT NOT NULL,
  password_hash TEXT,
  email_verified BOOLEAN NOT NULL DEFAULT TRUE,
  phone TEXT,
  profile_type TEXT NOT NULL CHECK (profile_type IN ('investor', 'commercial', 'technician', 'labor_agency', 'transporter', 'custom')),
  role TEXT,
  entity_type TEXT CHECK (entity_type IN ('physique', 'morale')),
  company_name TEXT,
  id_document_number TEXT,
  budget_range TEXT,
  seeking TEXT,
  profession TEXT,
  service_offered TEXT,
  specialty TEXT,
  worker_count TEXT,
  vehicle_type TEXT,
  vehicle_plate TEXT,
  driver_license_number TEXT,
  carte_grise_ref TEXT,
  license_ref TEXT,
  availability_hours TEXT,
  service_zones TEXT,
  country TEXT,
  city TEXT,
  custom_fields JSONB NOT NULL DEFAULT '{}'::jsonb,
  verified BOOLEAN NOT NULL DEFAULT FALSE,
  is_admin BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Migrations for databases created before local auth support
ALTER TABLE users ADD COLUMN IF NOT EXISTS password_hash TEXT;
ALTER TABLE users ADD COLUMN IF NOT EXISTS email_verified BOOLEAN NOT NULL DEFAULT TRUE;

-- One-time email verification tokens (stored hashed, never in plain text)
CREATE TABLE IF NOT EXISTS email_verification_tokens (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(uid) ON DELETE CASCADE,
  token_hash TEXT NOT NULL UNIQUE,
  expires_at TIMESTAMPTZ NOT NULL,
  used_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS products (
  id TEXT PRIMARY KEY,
  title_fr TEXT NOT NULL,
  title_en TEXT,
  title_ar TEXT,
  description_fr TEXT,
  description_en TEXT,
  description_ar TEXT,
  product_type TEXT NOT NULL CHECK (product_type IN ('physical', 'digital', 'subscription')),
  category TEXT NOT NULL CHECK (category IN ('engrais', 'semences', 'irrigation', 'transport', 'etudes', 'abonnements')),
  location TEXT NOT NULL,
  price_mad NUMERIC(12, 2) NOT NULL DEFAULT 0,
  stock INTEGER NOT NULL DEFAULT 0,
  sizes JSONB NOT NULL DEFAULT '[]'::jsonb,
  colors JSONB NOT NULL DEFAULT '[]'::jsonb,
  image_url TEXT,
  featured BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS projects (
  id TEXT PRIMARY KEY,
  title_fr TEXT NOT NULL,
  title_en TEXT,
  title_ar TEXT,
  summary_fr TEXT,
  summary_en TEXT,
  summary_ar TEXT,
  category TEXT NOT NULL,
  category_ar TEXT,
  location TEXT NOT NULL,
  lat DOUBLE PRECISION NOT NULL,
  lng DOUBLE PRECISION NOT NULL,
  min_budget_mad NUMERIC(14, 2) NOT NULL DEFAULT 0,
  projected_roi TEXT,
  hectares TEXT,
  audit_status TEXT NOT NULL CHECK (audit_status IN ('audited', 'in_review')),
  image_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS articles (
  id TEXT PRIMARY KEY,
  title_fr TEXT NOT NULL,
  title_en TEXT,
  title_ar TEXT,
  excerpt_fr TEXT,
  excerpt_en TEXT,
  excerpt_ar TEXT,
  content_fr TEXT NOT NULL,
  content_en TEXT,
  content_ar TEXT,
  category TEXT NOT NULL,
  category_ar TEXT,
  read_time TEXT,
  image_url TEXT,
  published_at TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Migrations for trilingual (FR/EN/AR) catalog content
ALTER TABLE products ADD COLUMN IF NOT EXISTS title_ar TEXT;
ALTER TABLE products ADD COLUMN IF NOT EXISTS description_ar TEXT;
ALTER TABLE projects ADD COLUMN IF NOT EXISTS title_ar TEXT;
ALTER TABLE projects ADD COLUMN IF NOT EXISTS summary_ar TEXT;
ALTER TABLE projects ADD COLUMN IF NOT EXISTS category_ar TEXT;
ALTER TABLE articles ADD COLUMN IF NOT EXISTS title_ar TEXT;
ALTER TABLE articles ADD COLUMN IF NOT EXISTS excerpt_ar TEXT;
ALTER TABLE articles ADD COLUMN IF NOT EXISTS content_ar TEXT;
ALTER TABLE articles ADD COLUMN IF NOT EXISTS category_ar TEXT;

CREATE TABLE IF NOT EXISTS orders (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  order_number TEXT NOT NULL UNIQUE,
  user_id TEXT NOT NULL,
  customer_name TEXT NOT NULL,
  customer_email TEXT NOT NULL,
  customer_phone TEXT NOT NULL,
  delivery_address TEXT NOT NULL,
  city TEXT NOT NULL,
  payment_method TEXT NOT NULL DEFAULT 'cash_on_delivery' CHECK (payment_method IN ('cash_on_delivery')),
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'shipped', 'delivered', 'cancelled')),
  total_mad NUMERIC(12, 2) NOT NULL DEFAULT 0,
  items JSONB NOT NULL DEFAULT '[]'::jsonb,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS meetings (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  user_id TEXT NOT NULL,
  requester_name TEXT NOT NULL,
  requester_email TEXT NOT NULL,
  requester_phone TEXT,
  requester_profile TEXT NOT NULL CHECK (requester_profile IN ('investor', 'commercial', 'technician', 'labor_agency', 'transporter', 'custom')),
  target_party TEXT NOT NULL,
  transaction_type TEXT NOT NULL,
  location TEXT NOT NULL,
  meeting_date TEXT NOT NULL,
  meeting_time TEXT NOT NULL,
  notes TEXT,
  status TEXT NOT NULL DEFAULT 'scheduled' CHECK (status IN ('scheduled', 'confirmed', 'completed', 'cancelled')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS leads (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  user_id TEXT NOT NULL,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  subject TEXT NOT NULL,
  message TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS backup_log (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  performed_by TEXT,
  performed_by_email TEXT,
  scope TEXT NOT NULL DEFAULT 'full_csv',
  counts JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_orders_user_id ON orders (user_id);
CREATE INDEX IF NOT EXISTS idx_meetings_user_id ON meetings (user_id);
CREATE INDEX IF NOT EXISTS idx_leads_user_id ON leads (user_id);
CREATE INDEX IF NOT EXISTS idx_products_category ON products (category);
CREATE INDEX IF NOT EXISTS idx_projects_location ON projects (location);
CREATE INDEX IF NOT EXISTS idx_backup_log_created_at ON backup_log (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_email_verification_tokens_user_id ON email_verification_tokens (user_id, created_at DESC);
