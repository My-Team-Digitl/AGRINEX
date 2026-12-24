import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import dotenv from 'dotenv';
import { Hono, type Context } from 'hono';
import { cors } from 'hono/cors';
import { createMiddleware } from 'hono/factory';
import type { ContentfulStatusCode } from 'hono/utils/http-status';
import pg from 'pg';
import {
  getEmailConfig,
  isSafeWebhookUrl,
  normalizeEmailLanguage,
  sendVerificationEmail,
  type EmailDeliveryResult,
  type EmailLanguage,
} from './email/index.ts';

// Load backend/.env regardless of the working directory (Bun also auto-loads .env)
dotenv.config({ path: path.resolve(import.meta.dir, '..', '.env') });

const { Pool } = pg;

const PORT = Number(process.env.PORT) || 3000;
const PRIMARY_ADMIN_EMAIL = 'agrinex.support1@gmail.com';
const RESERVE_ADMIN_EMAIL = 'jihaneelbakkali1994@gmail.com';
const ADMIN_EMAILS = new Set(
  [PRIMARY_ADMIN_EMAIL, RESERVE_ADMIN_EMAIL, process.env.ADMIN_NOTIFICATION_EMAIL || '']
    .filter(Boolean)
    .map((email) => email.toLowerCase())
);
const DEFAULT_ADMIN_EMAIL = (
  process.env.ADMIN_NOTIFICATION_EMAIL || PRIMARY_ADMIN_EMAIL
).toLowerCase();
const DATABASE_URL =
  process.env.DATABASE_URL || 'postgresql://agrinex:agrinex@localhost:5433/agrinex';
const AUTH_SECRET = process.env.AUTH_SECRET || 'agrinex-dev-secret-change-in-production';
const TOKEN_TTL_MS = 7 * 24 * 60 * 60 * 1000;

const pool = new Pool({
  connectionString: DATABASE_URL,
  connectionTimeoutMillis: 5000,
});

pool.on('error', (err) => {
  console.error('PostgreSQL pool error:', err.message);
});

async function initDatabase() {
  const schemaPath = path.resolve(import.meta.dir, '..', 'db', 'schema.sql');
  try {
    if (fs.existsSync(schemaPath)) {
      const schema = fs.readFileSync(schemaPath, 'utf8');
      await pool.query(schema);
    } else {
      console.warn(`Schema file not found at ${schemaPath}, skipping initialization.`);
    }
    await pool.query('SELECT 1');
    console.log('PostgreSQL connected and schema ready.');
  } catch (error) {
    console.error(
      'PostgreSQL initialization failed:',
      error instanceof Error ? error.message : error
    );
  }
}

// ---------- Helpers ----------

function str(value: unknown, maxLength: number, fallback = ''): string {
  if (typeof value !== 'string') return fallback;
  return value.trim().slice(0, maxLength);
}

function toNumber(value: unknown, fallback = 0): number {
  const n = Number(value);
  return Number.isFinite(n) ? n : fallback;
}

// ---------- Password hashing & tokens ----------

function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${hash}`;
}

function verifyPassword(password: string, stored: string | null): boolean {
  if (!stored) return false;
  const [salt, expectedHex] = stored.split(':');
  if (!salt || !expectedHex) return false;
  const actual = crypto.scryptSync(password, salt, 64);
  const expected = Buffer.from(expectedHex, 'hex');
  if (actual.length !== expected.length) return false;
  return crypto.timingSafeEqual(actual, expected);
}

function signToken(uid: string): string {
  const payload = Buffer.from(JSON.stringify({ uid, exp: Date.now() + TOKEN_TTL_MS })).toString(
    'base64url'
  );
  const signature = crypto.createHmac('sha256', AUTH_SECRET).update(payload).digest('base64url');
  return `${payload}.${signature}`;
}

function verifyToken(token: string): string | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [payload, signature] = parts;
  const expected = crypto.createHmac('sha256', AUTH_SECRET).update(payload).digest('base64url');
  const sigBuf = Buffer.from(signature);
  const expBuf = Buffer.from(expected);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) return null;
  try {
    const decoded = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as {
      uid?: string;
      exp?: number;
    };
    if (!decoded.uid || !decoded.exp || decoded.exp < Date.now()) return null;
    return decoded.uid;
  } catch {
    return null;
  }
}

// ---------- DB row types & mappers ----------

interface DbUser {
  uid: string;
  email: string;
  full_name: string;
  password_hash: string | null;
  email_verified: boolean;
  phone: string | null;
  profile_type: string;
  role: string | null;
  entity_type: string | null;
  company_name: string | null;
  id_document_number: string | null;
  budget_range: string | null;
  seeking: string | null;
  profession: string | null;
  service_offered: string | null;
  specialty: string | null;
  worker_count: string | null;
  vehicle_type: string | null;
  vehicle_plate: string | null;
  driver_license_number: string | null;
  carte_grise_ref: string | null;
  license_ref: string | null;
  availability_hours: string | null;
  service_zones: string | null;
  country: string | null;
  city: string | null;
  custom_fields: Record<string, string> | null;
  verified: boolean;
  is_admin: boolean;
  created_at: Date;
  updated_at: Date;
}

function publicUser(row: DbUser) {
  return {
    uid: row.uid,
    email: row.email,
    displayName: row.full_name || row.email.split('@')[0],
    emailVerified: row.email_verified,
    isAdmin: row.is_admin,
  };
}

function profileFromRow(row: DbUser) {
  return {
    uid: row.uid,
    email: row.email,
    fullName: row.full_name,
    phone: row.phone || '',
    profileType: row.profile_type,
    role: row.role || '',
    entityType: row.entity_type || 'physique',
    companyName: row.company_name || '',
    idDocumentNumber: row.id_document_number || '',
    budgetRange: row.budget_range || '',
    seeking: row.seeking || '',
    profession: row.profession || '',
    serviceOffered: row.service_offered || '',
    specialty: row.specialty || '',
    workerCount: row.worker_count || '',
    vehicleType: row.vehicle_type || '',
    vehiclePlate: row.vehicle_plate || '',
    driverLicenseNumber: row.driver_license_number || '',
    carteGriseRef: row.carte_grise_ref || '',
    licenseRef: row.license_ref || '',
    availabilityHours: row.availability_hours || '',
    serviceZones: row.service_zones || '',
    country: row.country || '',
    city: row.city || '',
    customFields: row.custom_fields || {},
    verified: row.verified,
    isAdmin: row.is_admin,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function productFromRow(row: Record<string, any>) {
  return {
    id: row.id,
    titleFr: row.title_fr,
    titleEn: row.title_en || '',
    titleAr: row.title_ar || '',
    descriptionFr: row.description_fr || '',
    descriptionEn: row.description_en || '',
    descriptionAr: row.description_ar || '',
    productType: row.product_type,
    category: row.category,
    location: row.location,
    priceMad: Number(row.price_mad),
    stock: row.stock,
    sizes: Array.isArray(row.sizes) ? row.sizes : [],
    colors: Array.isArray(row.colors) ? row.colors : [],
    imageUrl: row.image_url || '',
    featured: Boolean(row.featured),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function projectFromRow(row: Record<string, any>) {
  return {
    id: row.id,
    titleFr: row.title_fr,
    titleEn: row.title_en || '',
    titleAr: row.title_ar || '',
    summaryFr: row.summary_fr || '',
    summaryEn: row.summary_en || '',
    summaryAr: row.summary_ar || '',
    category: row.category,
    categoryAr: row.category_ar || '',
    location: row.location,
    lat: Number(row.lat),
    lng: Number(row.lng),
    minBudgetMad: Number(row.min_budget_mad),
    projectedRoi: row.projected_roi || '',
    hectares: row.hectares || '',
    auditStatus: row.audit_status,
    imageUrl: row.image_url || '',
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function articleFromRow(row: Record<string, any>) {
  return {
    id: row.id,
    titleFr: row.title_fr,
    titleEn: row.title_en || '',
    titleAr: row.title_ar || '',
    excerptFr: row.excerpt_fr || '',
    excerptEn: row.excerpt_en || '',
    excerptAr: row.excerpt_ar || '',
    contentFr: row.content_fr || '',
    contentEn: row.content_en || '',
    contentAr: row.content_ar || '',
    category: row.category,
    categoryAr: row.category_ar || '',
    readTime: row.read_time || '',
    imageUrl: row.image_url || '',
    publishedAt: row.published_at || '',
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function orderFromRow(row: Record<string, any>) {
  return {
    id: row.id,
    orderNumber: row.order_number,
    userId: row.user_id,
    customerName: row.customer_name,
    customerEmail: row.customer_email,
    customerPhone: row.customer_phone,
    deliveryAddress: row.delivery_address,
    city: row.city,
    paymentMethod: row.payment_method,
    status: row.status,
    totalMad: Number(row.total_mad),
    items: Array.isArray(row.items) ? row.items : [],
    notes: row.notes || '',
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function meetingFromRow(row: Record<string, any>) {
  return {
    id: row.id,
    userId: row.user_id,
    requesterName: row.requester_name,
    requesterEmail: row.requester_email,
    requesterPhone: row.requester_phone || '',
    requesterProfile: row.requester_profile,
    targetParty: row.target_party,
    transactionType: row.transaction_type,
    location: row.location,
    meetingDate: row.meeting_date,
    meetingTime: row.meeting_time,
    notes: row.notes || '',
    status: row.status,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function leadFromRow(row: Record<string, any>) {
  return {
    id: row.id,
    userId: row.user_id,
    name: row.name,
    email: row.email,
    phone: row.phone || '',
    subject: row.subject,
    message: row.message,
    createdAt: row.created_at,
  };
}

// ---------- Email verification helpers ----------

const EMAIL_VERIFICATION_COOLDOWN_MS = 60_000;

function hashVerificationToken(token: string): string {
  return crypto.createHash('sha256').update(token).digest('hex');
}

function createVerificationToken(): { token: string; tokenHash: string } {
  const token = crypto.randomBytes(32).toString('base64url');
  return { token, tokenHash: hashVerificationToken(token) };
}

function publicEmailVerification(result: EmailDeliveryResult) {
  return {
    sent: result.delivered,
    provider: result.provider,
    expiresAt: result.expiresAt,
    ...(result.devUrl ? { devUrl: result.devUrl } : {}),
  };
}

async function issueEmailVerification(
  user: Pick<DbUser, 'uid' | 'email' | 'full_name'>,
  lang: EmailLanguage
): Promise<EmailDeliveryResult> {
  const { token, tokenHash } = createVerificationToken();
  const ttlHours = getEmailConfig().verificationTtlHours;
  const expiresAt = new Date(Date.now() + ttlHours * 60 * 60 * 1000);

  // Invalidate any previous pending link for this account
  await pool.query(
    'UPDATE email_verification_tokens SET used_at = NOW() WHERE user_id = $1 AND used_at IS NULL',
    [user.uid]
  );
  await pool.query(
    `INSERT INTO email_verification_tokens (id, user_id, token_hash, expires_at, created_at)
     VALUES ($1,$2,$3,$4,NOW())`,
    [`evt_${crypto.randomUUID()}`, user.uid, tokenHash, expiresAt]
  );

  return sendVerificationEmail({
    to: user.email,
    name: user.full_name,
    token,
    lang,
    expiresAt,
  });
}

// ---------- Catalog upserts ----------

const PRODUCT_TYPES = ['physical', 'digital', 'subscription'];
const PRODUCT_CATEGORIES = ['engrais', 'semences', 'irrigation', 'transport', 'etudes', 'abonnements'];
const PROFILE_TYPES = ['investor', 'commercial', 'technician', 'labor_agency', 'transporter', 'custom'];
const ORDER_STATUSES = ['pending', 'confirmed', 'shipped', 'delivered', 'cancelled'];

async function upsertProduct(id: string, body: Record<string, any>) {
  const titleFr = str(body.titleFr, 180);
  if (!titleFr) throw httpError(400, 'titleFr is required');
  const productType = PRODUCT_TYPES.includes(body.productType) ? body.productType : 'physical';
  const category = PRODUCT_CATEGORIES.includes(body.category) ? body.category : 'engrais';
  const sizes = Array.isArray(body.sizes) ? body.sizes.map((s: unknown) => str(s, 60)) : [];
  const colors = Array.isArray(body.colors) ? body.colors.map((c: unknown) => str(c, 60)) : [];
  const result = await pool.query(
    `INSERT INTO products
      (id, title_fr, title_en, title_ar, description_fr, description_en, description_ar,
       product_type, category, location,
       price_mad, stock, sizes, colors, image_url, featured, created_at, updated_at)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,NOW(),NOW())
     ON CONFLICT (id) DO UPDATE SET
       title_fr = EXCLUDED.title_fr, title_en = EXCLUDED.title_en, title_ar = EXCLUDED.title_ar,
       description_fr = EXCLUDED.description_fr, description_en = EXCLUDED.description_en,
       description_ar = EXCLUDED.description_ar,
       product_type = EXCLUDED.product_type, category = EXCLUDED.category,
       location = EXCLUDED.location, price_mad = EXCLUDED.price_mad, stock = EXCLUDED.stock,
       sizes = EXCLUDED.sizes, colors = EXCLUDED.colors, image_url = EXCLUDED.image_url,
       featured = EXCLUDED.featured, updated_at = NOW()
     RETURNING *`,
    [
      id,
      titleFr,
      str(body.titleEn, 180, titleFr),
      str(body.titleAr, 180),
      str(body.descriptionFr, 2000),
      str(body.descriptionEn, 2000),
      str(body.descriptionAr, 2000),
      productType,
      category,
      str(body.location, 120, 'Biougra Centre'),
      toNumber(body.priceMad),
      Math.max(0, Math.round(toNumber(body.stock))),
      JSON.stringify(sizes),
      JSON.stringify(colors),
      str(body.imageUrl, 500),
      body.featured === undefined ? true : Boolean(body.featured),
    ]
  );
  return productFromRow(result.rows[0]);
}

async function upsertProject(id: string, body: Record<string, any>) {
  const titleFr = str(body.titleFr, 180);
  if (!titleFr) throw httpError(400, 'titleFr is required');
  const auditStatus = body.auditStatus === 'in_review' ? 'in_review' : 'audited';
  const result = await pool.query(
    `INSERT INTO projects
      (id, title_fr, title_en, title_ar, summary_fr, summary_en, summary_ar,
       category, category_ar, location, lat, lng,
       min_budget_mad, projected_roi, hectares, audit_status, image_url, created_at, updated_at)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,NOW(),NOW())
     ON CONFLICT (id) DO UPDATE SET
       title_fr = EXCLUDED.title_fr, title_en = EXCLUDED.title_en, title_ar = EXCLUDED.title_ar,
       summary_fr = EXCLUDED.summary_fr, summary_en = EXCLUDED.summary_en,
       summary_ar = EXCLUDED.summary_ar,
       category = EXCLUDED.category, category_ar = EXCLUDED.category_ar,
       location = EXCLUDED.location,
       lat = EXCLUDED.lat, lng = EXCLUDED.lng, min_budget_mad = EXCLUDED.min_budget_mad,
       projected_roi = EXCLUDED.projected_roi, hectares = EXCLUDED.hectares,
       audit_status = EXCLUDED.audit_status, image_url = EXCLUDED.image_url, updated_at = NOW()
     RETURNING *`,
    [
      id,
      titleFr,
      str(body.titleEn, 180, titleFr),
      str(body.titleAr, 180),
      str(body.summaryFr, 2000),
      str(body.summaryEn, 2000),
      str(body.summaryAr, 2000),
      str(body.category, 100, 'Projet agricole'),
      str(body.categoryAr, 100),
      str(body.location, 120, 'Biougra Centre'),
      toNumber(body.lat, 30.2144),
      toNumber(body.lng, -9.3708),
      toNumber(body.minBudgetMad, 300000),
      str(body.projectedRoi, 80),
      str(body.hectares, 60),
      auditStatus,
      str(body.imageUrl, 500),
    ]
  );
  return projectFromRow(result.rows[0]);
}

async function upsertArticle(id: string, body: Record<string, any>) {
  const titleFr = str(body.titleFr, 200);
  if (!titleFr) throw httpError(400, 'titleFr is required');
  const result = await pool.query(
    `INSERT INTO articles
      (id, title_fr, title_en, title_ar, excerpt_fr, excerpt_en, excerpt_ar,
       content_fr, content_en, content_ar, category, category_ar,
       read_time, image_url, published_at, created_at, updated_at)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,NOW(),NOW())
     ON CONFLICT (id) DO UPDATE SET
       title_fr = EXCLUDED.title_fr, title_en = EXCLUDED.title_en, title_ar = EXCLUDED.title_ar,
       excerpt_fr = EXCLUDED.excerpt_fr, excerpt_en = EXCLUDED.excerpt_en,
       excerpt_ar = EXCLUDED.excerpt_ar,
       content_fr = EXCLUDED.content_fr, content_en = EXCLUDED.content_en,
       content_ar = EXCLUDED.content_ar,
       category = EXCLUDED.category, category_ar = EXCLUDED.category_ar,
       read_time = EXCLUDED.read_time,
       image_url = EXCLUDED.image_url, published_at = EXCLUDED.published_at, updated_at = NOW()
     RETURNING *`,
    [
      id,
      titleFr,
      str(body.titleEn, 200, titleFr),
      str(body.titleAr, 200),
      str(body.excerptFr, 500),
      str(body.excerptEn, 500),
      str(body.excerptAr, 500),
      str(body.contentFr, 10000),
      str(body.contentEn, 10000),
      str(body.contentAr, 10000),
      str(body.category, 80, 'Actualités'),
      str(body.categoryAr, 80),
      str(body.readTime, 30, '5 min'),
      str(body.imageUrl, 500),
      str(body.publishedAt, 30, new Date().toISOString().slice(0, 10)),
    ]
  );
  return articleFromRow(result.rows[0]);
}

function httpError(status: number, message: string) {
  const err = new Error(message) as Error & { status?: number };
  err.status = status;
  return err;
}

// ---------- Hono app ----------

type AppEnv = {
  Variables: {
    user?: DbUser;
  };
};

const app = new Hono<AppEnv>();

function getAuthUser(c: Context<AppEnv>): DbUser | undefined {
  return c.get('user');
}

async function readBody(c: Context<AppEnv>): Promise<Record<string, any>> {
  try {
    const body = await c.req.json();
    if (body && typeof body === 'object' && !Array.isArray(body)) {
      return body as Record<string, any>;
    }
  } catch {
    // Empty or invalid JSON body — treat as an empty object
  }
  return {};
}

app.use(
  '/api/*',
  cors({
    origin: process.env.CORS_ORIGIN || '*',
    allowHeaders: ['Content-Type', 'Authorization'],
    allowMethods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  })
);

// Attach authenticated user (if any) to every request
app.use('*', async (c, next) => {
  const header = c.req.header('authorization');
  if (header && header.startsWith('Bearer ')) {
    const uid = verifyToken(header.slice(7).trim());
    if (uid) {
      const result = await pool.query<DbUser>('SELECT * FROM users WHERE uid = $1', [uid]);
      if (result.rows[0]) c.set('user', result.rows[0]);
    }
  }
  await next();
});

const requireAuth = createMiddleware<AppEnv>(async (c, next) => {
  if (!getAuthUser(c)) return c.json({ error: 'Authentication required' }, 401);
  await next();
});

const requireVerified = createMiddleware<AppEnv>(async (c, next) => {
  const user = getAuthUser(c);
  if (!user) return c.json({ error: 'Authentication required' }, 401);
  if (!user.email_verified) return c.json({ error: 'Email not verified' }, 403);
  await next();
});

const requireAdmin = createMiddleware<AppEnv>(async (c, next) => {
  const user = getAuthUser(c);
  if (!user) return c.json({ error: 'Authentication required' }, 401);
  if (!user.is_admin) return c.json({ error: 'Admin access required' }, 403);
  await next();
});

app.get('/api/health', async (c) => {
  try {
    await pool.query('SELECT 1');
    return c.json({
      ok: true,
      service: 'agrinex-api',
      database: { engine: 'postgresql', connected: true },
    });
  } catch (error) {
    return c.json(
      {
        ok: false,
        service: 'agrinex-api',
        database: {
          engine: 'postgresql',
          connected: false,
          error: error instanceof Error ? error.message : 'Unknown error',
        },
      },
      503
    );
  }
});

// ---------- Auth routes ----------

app.post('/api/auth/register', async (c) => {
  const body = await readBody(c);
  const email = str(body.email, 160).toLowerCase();
  const password = typeof body.password === 'string' ? body.password : '';
  const fullNameInput = str(body.fullName, 140);
  const lang = normalizeEmailLanguage(body.lang);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return c.json({ error: 'Adresse email invalide.' }, 400);
  }
  if (password.length < 6) {
    return c.json({ error: 'Le mot de passe doit contenir au moins 6 caractères.' }, 400);
  }
  const existing = await pool.query('SELECT uid FROM users WHERE LOWER(email) = $1', [email]);
  if (existing.rows[0]) {
    return c.json({ error: 'Un compte existe déjà avec cet email.' }, 409);
  }
  const uid = `usr_${crypto.randomUUID()}`;
  const isAdmin = ADMIN_EMAILS.has(email);
  const fullName = fullNameInput || email.split('@')[0];
  const result = await pool.query<DbUser>(
    `INSERT INTO users (uid, email, full_name, password_hash, email_verified, profile_type, is_admin, verified, created_at, updated_at)
     VALUES ($1,$2,$3,$4,FALSE,'investor',$5,$6,NOW(),NOW())
     RETURNING *`,
    [uid, email, fullName, hashPassword(password), isAdmin, isAdmin]
  );
  const user = publicUser(result.rows[0]);

  let emailVerification: ReturnType<typeof publicEmailVerification> | null = null;
  try {
    emailVerification = publicEmailVerification(await issueEmailVerification(result.rows[0], lang));
  } catch (error) {
    console.error(
      'Failed to issue verification email:',
      error instanceof Error ? error.message : error
    );
  }

  return c.json({ token: signToken(uid), user, emailVerification }, 201);
});

app.post('/api/auth/login', async (c) => {
  const body = await readBody(c);
  const email = str(body.email, 160).toLowerCase();
  const password = typeof body.password === 'string' ? body.password : '';
  const result = await pool.query<DbUser>(
    'SELECT * FROM users WHERE LOWER(email) = $1 LIMIT 1',
    [email]
  );
  const row = result.rows[0];
  if (!row || !verifyPassword(password, row.password_hash)) {
    return c.json({ error: 'Email ou mot de passe incorrect.' }, 401);
  }
  return c.json({ token: signToken(row.uid), user: publicUser(row) });
});

app.get('/api/auth/me', requireAuth, (c) => {
  return c.json({ user: publicUser(getAuthUser(c)!) });
});

app.post('/api/auth/verify-email', async (c) => {
  const body = await readBody(c);
  const token = str(body.token, 512);
  if (!token) {
    return c.json({ error: 'Jeton de vérification manquant.' }, 400);
  }
  const tokenHash = hashVerificationToken(token);
  const claimed = await pool.query<{ user_id: string }>(
    `UPDATE email_verification_tokens
     SET used_at = NOW()
     WHERE token_hash = $1 AND used_at IS NULL AND expires_at > NOW()
     RETURNING user_id`,
    [tokenHash]
  );
  const userId = claimed.rows[0]?.user_id;
  if (!userId) {
    return c.json({ error: 'Lien de vérification invalide ou expiré.' }, 400);
  }
  const updated = await pool.query<DbUser>(
    `UPDATE users SET email_verified = TRUE, updated_at = NOW() WHERE uid = $1 RETURNING *`,
    [userId]
  );
  if (!updated.rows[0]) {
    return c.json({ error: 'Compte introuvable.' }, 404);
  }
  // Invalidate any other pending verification links for this account
  await pool.query(
    'UPDATE email_verification_tokens SET used_at = NOW() WHERE user_id = $1 AND used_at IS NULL',
    [userId]
  );
  return c.json({ ok: true, user: publicUser(updated.rows[0]) });
});

app.post('/api/auth/resend-verification', requireAuth, async (c) => {
  const user = getAuthUser(c)!;
  if (user.email_verified) {
    return c.json({ error: 'Cet email est déjà vérifié.' }, 400);
  }
  const body = await readBody(c);
  const lang = normalizeEmailLanguage(body.lang);

  const latest = await pool.query<{ created_at: Date }>(
    'SELECT created_at FROM email_verification_tokens WHERE user_id = $1 ORDER BY created_at DESC LIMIT 1',
    [user.uid]
  );
  const last = latest.rows[0];
  if (last) {
    const elapsed = Date.now() - new Date(last.created_at).getTime();
    if (elapsed < EMAIL_VERIFICATION_COOLDOWN_MS) {
      const retryAfterSeconds = Math.max(
        1,
        Math.ceil((EMAIL_VERIFICATION_COOLDOWN_MS - elapsed) / 1000)
      );
      c.header('Retry-After', String(retryAfterSeconds));
      return c.json(
        {
          error: `Veuillez patienter ${retryAfterSeconds} s avant de demander un nouvel email.`,
          retryAfterSeconds,
        },
        429
      );
    }
  }

  const result = await issueEmailVerification(user, lang);
  return c.json({ ok: true, emailVerification: publicEmailVerification(result) });
});

app.post('/api/auth/logout', (c) => {
  return c.json({ ok: true });
});

app.post('/api/auth/forgot-password', async (c) => {
  const body = await readBody(c);
  const email = str(body.email, 160).toLowerCase();
  if (email) {
    console.log(`Password reset requested for ${email} (email delivery not configured).`);
  }
  return c.json({ ok: true });
});

// ---------- Public catalog ----------

app.get('/api/catalog', async (c) => {
  const [products, projects, articles] = await Promise.all([
    pool.query('SELECT * FROM products ORDER BY created_at DESC LIMIT 50'),
    pool.query('SELECT * FROM projects ORDER BY created_at DESC LIMIT 30'),
    pool.query('SELECT * FROM articles ORDER BY created_at DESC LIMIT 30'),
  ]);
  return c.json({
    products: products.rows.map(productFromRow),
    projects: projects.rows.map(projectFromRow),
    articles: articles.rows.map(articleFromRow),
  });
});

// ---------- Member profile ----------

app.get('/api/users/me/profile', requireAuth, (c) => {
  return c.json({ profile: profileFromRow(getAuthUser(c)!) });
});

app.put('/api/users/me/profile', requireVerified, async (c) => {
  const user = getAuthUser(c)!;
  const b = await readBody(c);
  const profileType = PROFILE_TYPES.includes(b.profileType) ? b.profileType : 'investor';
  const entityType = b.entityType === 'morale' ? 'morale' : 'physique';
  const customFields =
    b.customFields && typeof b.customFields === 'object' && !Array.isArray(b.customFields)
      ? b.customFields
      : {};
  const result = await pool.query<DbUser>(
    `UPDATE users SET
       full_name = $2, phone = $3, profile_type = $4, role = $5, entity_type = $6,
       company_name = $7, id_document_number = $8, budget_range = $9, seeking = $10,
       profession = $11, service_offered = $12, specialty = $13, worker_count = $14,
       vehicle_type = $15, vehicle_plate = $16, driver_license_number = $17,
       carte_grise_ref = $18, license_ref = $19, availability_hours = $20,
       service_zones = $21, country = $22, city = $23, custom_fields = $24,
       updated_at = NOW()
     WHERE uid = $1 RETURNING *`,
    [
      user.uid,
      str(b.fullName, 140, user.full_name),
      str(b.phone, 40),
      profileType,
      str(b.role, 60, profileType),
      entityType,
      str(b.companyName, 140),
      str(b.idDocumentNumber, 80),
      str(b.budgetRange, 80),
      str(b.seeking, 1000),
      str(b.profession, 140),
      str(b.serviceOffered, 1000),
      str(b.specialty, 180),
      str(b.workerCount, 80),
      str(b.vehicleType, 80),
      str(b.vehiclePlate, 60),
      str(b.driverLicenseNumber, 60),
      str(b.carteGriseRef, 200),
      str(b.licenseRef, 200),
      str(b.availabilityHours, 140),
      str(b.serviceZones, 240),
      str(b.country, 80),
      str(b.city, 80),
      JSON.stringify(customFields),
    ]
  );
  return c.json({ profile: profileFromRow(result.rows[0]) });
});

// ---------- Orders ----------

app.post('/api/orders', requireVerified, async (c) => {
  const user = getAuthUser(c)!;
  const b = await readBody(c);
  const items = Array.isArray(b.items) ? b.items : [];
  if (items.length === 0) return c.json({ error: 'Order has no items' }, 400);
  const id = `ord_${crypto.randomUUID()}`;
  const orderNumber = str(b.orderNumber, 60) || `AGX-${Date.now().toString().slice(-6)}`;
  const result = await pool.query(
    `INSERT INTO orders
      (id, order_number, user_id, customer_name, customer_email, customer_phone,
       delivery_address, city, payment_method, status, total_mad, items, notes, created_at, updated_at)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,'cash_on_delivery','pending',$9,$10,$11,NOW(),NOW())
     RETURNING *`,
    [
      id,
      orderNumber,
      user.uid,
      str(b.customerName, 140),
      user.email,
      str(b.customerPhone, 40),
      str(b.deliveryAddress, 300),
      str(b.city, 80),
      toNumber(b.totalMad),
      JSON.stringify(items),
      str(b.notes, 500),
    ]
  );
  return c.json({ order: orderFromRow(result.rows[0]) }, 201);
});

app.get('/api/orders/me', requireAuth, async (c) => {
  const user = getAuthUser(c)!;
  const result = await pool.query(
    'SELECT * FROM orders WHERE user_id = $1 ORDER BY created_at DESC LIMIT 20',
    [user.uid]
  );
  return c.json({ orders: result.rows.map(orderFromRow) });
});

// ---------- Meetings ----------

app.post('/api/meetings', requireVerified, async (c) => {
  const user = getAuthUser(c)!;
  const b = await readBody(c);
  const id = `mtg_${crypto.randomUUID()}`;
  const requesterProfile = PROFILE_TYPES.includes(b.requesterProfile)
    ? b.requesterProfile
    : 'investor';
  const result = await pool.query(
    `INSERT INTO meetings
      (id, user_id, requester_name, requester_email, requester_phone, requester_profile,
       target_party, transaction_type, location, meeting_date, meeting_time, notes, status, created_at, updated_at)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,'scheduled',NOW(),NOW())
     RETURNING *`,
    [
      id,
      user.uid,
      str(b.requesterName, 140, user.full_name),
      user.email,
      str(b.requesterPhone, 40),
      requesterProfile,
      str(b.targetParty, 200),
      str(b.transactionType, 140),
      str(b.location, 120),
      str(b.meetingDate, 30),
      str(b.meetingTime, 20),
      str(b.notes, 1000),
    ]
  );
  return c.json({ meeting: meetingFromRow(result.rows[0]) }, 201);
});

app.get('/api/meetings/me', requireAuth, async (c) => {
  const user = getAuthUser(c)!;
  const result = await pool.query(
    'SELECT * FROM meetings WHERE user_id = $1 ORDER BY created_at DESC LIMIT 20',
    [user.uid]
  );
  return c.json({ meetings: result.rows.map(meetingFromRow) });
});

// ---------- Leads (private: owner + admin only) ----------

app.get('/api/leads/me', requireAuth, async (c) => {
  const user = getAuthUser(c)!;
  const result = await pool.query(
    'SELECT * FROM leads WHERE user_id = $1 ORDER BY created_at DESC LIMIT 20',
    [user.uid]
  );
  return c.json({ leads: result.rows.map(leadFromRow) });
});

app.post('/api/leads', requireVerified, async (c) => {
  const user = getAuthUser(c)!;
  const b = await readBody(c);
  const result = await pool.query(
    `INSERT INTO leads (id, user_id, name, email, phone, subject, message, created_at)
     VALUES ($1,$2,$3,$4,$5,$6,$7,NOW()) RETURNING *`,
    [
      `lead_${crypto.randomUUID()}`,
      user.uid,
      str(b.name, 140, user.full_name),
      user.email,
      str(b.phone, 40),
      str(b.subject, 180),
      str(b.message, 2000),
    ]
  );
  return c.json({ lead: result.rows[0] }, 201);
});

// ---------- Admin routes ----------

app.get('/api/admin/orders', requireAdmin, async (c) => {
  const result = await pool.query('SELECT * FROM orders ORDER BY created_at DESC LIMIT 40');
  return c.json({ orders: result.rows.map(orderFromRow) });
});

app.patch('/api/admin/orders/:id', requireAdmin, async (c) => {
  const b = await readBody(c);
  const status = b.status;
  if (!ORDER_STATUSES.includes(status)) {
    return c.json({ error: 'Invalid order status' }, 400);
  }
  const result = await pool.query(
    'UPDATE orders SET status = $2, updated_at = NOW() WHERE id = $1 RETURNING *',
    [c.req.param('id'), status]
  );
  if (!result.rows[0]) return c.json({ error: 'Order not found' }, 404);
  return c.json({ order: orderFromRow(result.rows[0]) });
});

app.get('/api/admin/meetings', requireAdmin, async (c) => {
  const result = await pool.query('SELECT * FROM meetings ORDER BY created_at DESC LIMIT 40');
  return c.json({ meetings: result.rows.map(meetingFromRow) });
});

app.get('/api/admin/leads', requireAdmin, async (c) => {
  const result = await pool.query('SELECT * FROM leads ORDER BY created_at DESC LIMIT 40');
  return c.json({ leads: result.rows.map(leadFromRow) });
});

app.get('/api/admin/users', requireAdmin, async (c) => {
  const result = await pool.query<DbUser>(
    'SELECT * FROM users ORDER BY created_at DESC LIMIT 40'
  );
  return c.json({ users: result.rows.map(profileFromRow) });
});

app.patch('/api/admin/users/:uid', requireAdmin, async (c) => {
  const body = await readBody(c);
  const hasVerified = typeof body.verified === 'boolean';
  const hasIsAdmin = typeof body.isAdmin === 'boolean';
  if (!hasVerified && !hasIsAdmin) {
    return c.json({ error: 'verified or isAdmin boolean is required' }, 400);
  }

  const uid = c.req.param('uid');
  const existing = await pool.query<DbUser>('SELECT * FROM users WHERE uid = $1', [uid]);
  const target = existing.rows[0];
  if (!target) return c.json({ error: 'User not found' }, 404);

  if (hasIsAdmin) {
    const targetEmail = target.email.toLowerCase();
    const protectedEmails = new Set([
      PRIMARY_ADMIN_EMAIL.toLowerCase(),
      RESERVE_ADMIN_EMAIL.toLowerCase(),
    ]);
    if (protectedEmails.has(targetEmail) && body.isAdmin === false) {
      return c.json({ error: 'Primary and reserve admin accounts cannot be demoted.' }, 400);
    }
    const actor = getAuthUser(c)!;
    if (actor.uid === target.uid && body.isAdmin === false) {
      return c.json({ error: 'You cannot remove your own admin access.' }, 400);
    }
  }

  const result = await pool.query<DbUser>(
    `UPDATE users SET
       verified = COALESCE($2, verified),
       is_admin = COALESCE($3, is_admin),
       updated_at = NOW()
     WHERE uid = $1 RETURNING *`,
    [uid, hasVerified ? body.verified : null, hasIsAdmin ? body.isAdmin : null]
  );
  return c.json({ user: profileFromRow(result.rows[0]) });
});

// ---------- Monthly backup reminders ----------

async function getBackupStatus() {
  const result = await pool.query('SELECT * FROM backup_log ORDER BY created_at DESC LIMIT 12');
  const history = result.rows.map((row) => ({
    id: row.id,
    performedBy: row.performed_by || null,
    performedByEmail: row.performed_by_email || null,
    scope: row.scope,
    counts: row.counts && typeof row.counts === 'object' ? row.counts : {},
    createdAt: row.created_at,
  }));
  const last = history[0] || null;
  const now = new Date();
  let dueAt = now.toISOString();
  let daysSinceLastBackup: number | null = null;
  if (last) {
    const lastDate = new Date(last.createdAt);
    daysSinceLastBackup = Math.floor((now.getTime() - lastDate.getTime()) / 86400000);
    const next = new Date(lastDate);
    next.setMonth(next.getMonth() + 1);
    dueAt = next.toISOString();
  }
  return {
    lastBackupAt: last ? last.createdAt : null,
    dueAt,
    isDue: !last || now.getTime() >= new Date(dueAt).getTime(),
    daysSinceLastBackup,
    history,
  };
}

app.get('/api/admin/backups/status', requireAdmin, async (c) => {
  return c.json({ status: await getBackupStatus() });
});

app.post('/api/admin/backups', requireAdmin, async (c) => {
  const actor = getAuthUser(c)!;
  const b = await readBody(c);
  const scope = str(b.scope, 40, 'full_csv') || 'full_csv';
  const rawCounts = b.counts;
  const counts: Record<string, number> = {};
  if (rawCounts && typeof rawCounts === 'object' && !Array.isArray(rawCounts)) {
    for (const [key, value] of Object.entries(rawCounts)) {
      const n = Number(value);
      if (Number.isFinite(n) && n >= 0) counts[str(key, 40)] = Math.round(n);
    }
  }
  const id = `bkp_${crypto.randomUUID()}`;
  const inserted = await pool.query(
    `INSERT INTO backup_log (id, performed_by, performed_by_email, scope, counts, created_at)
     VALUES ($1,$2,$3,$4,$5,NOW())
     RETURNING *`,
    [id, actor.uid, actor.email, scope, JSON.stringify(counts)]
  );
  const row = inserted.rows[0];
  return c.json(
    {
      backup: {
        id: row.id,
        performedBy: row.performed_by || null,
        performedByEmail: row.performed_by_email || null,
        scope: row.scope,
        counts: row.counts && typeof row.counts === 'object' ? row.counts : {},
        createdAt: row.created_at,
      },
      status: await getBackupStatus(),
    },
    201
  );
});

app.put('/api/products/:id', requireAdmin, async (c) => {
  const product = await upsertProduct(str(c.req.param('id'), 128), await readBody(c));
  return c.json({ product });
});

app.delete('/api/products/:id', requireAdmin, async (c) => {
  await pool.query('DELETE FROM products WHERE id = $1', [c.req.param('id')]);
  return c.json({ ok: true });
});

app.put('/api/projects/:id', requireAdmin, async (c) => {
  const project = await upsertProject(str(c.req.param('id'), 128), await readBody(c));
  return c.json({ project });
});

app.delete('/api/projects/:id', requireAdmin, async (c) => {
  await pool.query('DELETE FROM projects WHERE id = $1', [c.req.param('id')]);
  return c.json({ ok: true });
});

app.put('/api/articles/:id', requireAdmin, async (c) => {
  const article = await upsertArticle(str(c.req.param('id'), 128), await readBody(c));
  return c.json({ article });
});

app.delete('/api/articles/:id', requireAdmin, async (c) => {
  await pool.query('DELETE FROM articles WHERE id = $1', [c.req.param('id')]);
  return c.json({ ok: true });
});

// ---------- Email notification relay ----------

app.post('/api/notify', async (c) => {
  const { type, recipientEmail, subject, summary, payload } = await readBody(c);
  if (
    typeof type !== 'string' ||
    typeof recipientEmail !== 'string' ||
    typeof subject !== 'string' ||
    typeof summary !== 'string'
  ) {
    return c.json({ error: 'Invalid notification payload' }, 400);
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const safeRecipient = recipientEmail.trim().slice(0, 120);
  if (!emailRegex.test(safeRecipient)) {
    return c.json({ error: 'Invalid recipient email' }, 400);
  }

  const safeType = type.trim().slice(0, 48);
  const safeSubject = subject.trim().slice(0, 160);
  const safeSummary = summary.trim().slice(0, 1000);
  const receiptId = `AGX-MAIL-${Date.now().toString(36).toUpperCase()}`;

  let deliveredViaWebhook = false;
  const webhookUrl = process.env.EMAIL_WEBHOOK_URL;
  if (webhookUrl && isSafeWebhookUrl(webhookUrl)) {
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 8000);
      const resp = await fetch(webhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          receiptId,
          type: safeType,
          to: safeRecipient,
          cc: DEFAULT_ADMIN_EMAIL,
          subject: safeSubject,
          summary: safeSummary,
          payload: typeof payload === 'object' && payload !== null ? payload : {},
          sentAt: new Date().toISOString(),
          // FormSubmit-compatible fields (ignored by other webhook providers)
          _subject: `[AGRINEX] ${safeSubject}`,
          _captcha: 'false',
        }),
        signal: controller.signal,
      });
      clearTimeout(timer);
      deliveredViaWebhook = resp.ok;
    } catch {
      deliveredViaWebhook = false;
    }
  }

  return c.json({
    ok: true,
    receipt: {
      id: receiptId,
      to: safeRecipient,
      ccAdmin: DEFAULT_ADMIN_EMAIL,
      subject: safeSubject,
      type: safeType,
      timestamp: new Date().toISOString(),
      deliveredViaWebhook,
    },
  });
});

// Error handler for API routes
app.onError((err, c) => {
  console.error('API error:', err.message);
  const status = (err as Error & { status?: number }).status || 500;
  return c.json({ error: err.message || 'Internal server error' }, status as ContentfulStatusCode);
});

app.notFound((c) => c.json({ error: 'Not found' }, 404));

await initDatabase();

Bun.serve({
  port: PORT,
  hostname: '0.0.0.0',
  fetch: app.fetch,
});

console.log(`AGRINEX Hono API server running on http://0.0.0.0:${PORT}`);

export { app };
