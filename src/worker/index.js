// ─────────────────────────────────────────────────────────────────────────────
// InviteMe — Backend Cloudflare Worker (API + service des pages).
// JavaScript pur, base D1, aucune dépendance externe.
// Sources officielles ayant guidé les choix (vérifiées le 2026-12-18) :
//   • SasPay — checkout hébergé POST /checkout-sessions/ , enveloppe {success,data},
//     webhook HMAC-SHA256 sur `${timestamp}.${rawBody}` + tolérance 5 min :
//     https://docs.saspay.me/quickstart , https://docs.saspay.me/api-reference/webhooks
//   • Cloudflare Workers — D1, Cron Triggers (scheduled), assets statiques :
//     https://developers.cloudflare.com/workers/ , .../configuration/cron-triggers/
//   • Cloudflare Turnstile — validation serveur siteverify (jeton 5 min, usage unique) :
//     https://developers.cloudflare.com/turnstile/get-started/server-side-validation/
//   • three.js (côté front) : https://threejs.org — voir src/three/.
// ─────────────────────────────────────────────────────────────────────────────
import { PLANS, THEMES, planById } from '../config/catalog.js';

const MAX_PHOTO_BYTES = 1024 * 1024; // 1 Mo — vérifié navigateur ET ici
const SESSION_TTL_MS = 30 * 24 * 3600 * 1000;
const DAY_MS = 24 * 3600 * 1000;

// ── Utilitaires ───────────────────────────────────────────────────────────────
const json = (data, status = 200, headers = {}) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...headers },
  });

const err = (message, status = 400) => json({ error: message }, status);

function timingSafeEqualStr(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

async function sha256Hex(text) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

function randomToken(bytes = 24) {
  const arr = new Uint8Array(bytes);
  crypto.getRandomValues(arr);
  return btoa(String.fromCharCode(...arr)).replace(/[^A-Za-z0-9]/g, '').slice(0, Math.ceil(bytes * 1.33)) || Math.random().toString(36).slice(2);
}

const uid = () => crypto.randomUUID();

// Mots de passe : PBKDF2-SHA256 (100 000 itérations) via Web Crypto — algorithme
// reconnu, jamais de clair. Le sel est unique par utilisateur.
async function hashPassword(password) {
  const salt = new Uint8Array(16);
  crypto.getRandomValues(salt);
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', salt, iterations: 100000, hash: 'SHA-256' }, key, 256,
  );
  const b64 = (u8) => btoa(String.fromCharCode(...u8));
  return { salt: b64(salt), hash: b64(new Uint8Array(bits)) };
}

async function verifyPassword(password, saltB64, hashB64) {
  const salt = Uint8Array.from(atob(saltB64), (c) => c.charCodeAt(0));
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', salt, iterations: 100000, hash: 'SHA-256' }, key, 256,
  );
  const mine = btoa(String.fromCharCode(...new Uint8Array(bits)));
  return timingSafeEqualStr(mine, hashB64);
}

function parseCookies(req) {
  const out = {};
  for (const part of (req.headers.get('Cookie') || '').split(';')) {
    const [k, v] = part.trim().split('=');
    if (k) out[k] = v;
  }
  return out;
}

function sessionCookie(req, token, maxAgeSec) {
  const secure = new URL(req.url).protocol === 'https:' ? '; Secure' : '';
  return `session=${token}; HttpOnly${secure}; SameSite=Lax; Path=/; Max-Age=${maxAgeSec}`;
}

async function createSession(env, req, userId) {
  const token = randomToken(32);
  const idHash = await sha256Hex(token);
  const now = Date.now();
  await env.DB.prepare('INSERT INTO sessions (id, user_id, expires_at, created_at) VALUES (?, ?, ?, ?)')
    .bind(idHash, userId, now + SESSION_TTL_MS, now).run();
  return { token, cookie: sessionCookie(req, token, Math.floor(SESSION_TTL_MS / 1000)) };
}

async function getSessionUser(env, req) {
  const token = parseCookies(req).session;
  if (!token) return null;
  const idHash = await sha256Hex(token);
  const row = await env.DB.prepare(
    `SELECT u.id, u.email, u.name, u.role FROM sessions s JOIN users u ON u.id = s.user_id
     WHERE s.id = ? AND s.expires_at > ?`,
  ).bind(idHash, Date.now()).first();
  return row || null;
}

const clean = (v, max) => (typeof v === 'string' ? v.trim().slice(0, max) : '');

function expiresAtFor(eventDate) {
  if (!eventDate) return null;
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(eventDate);
  if (!m) return null;
  const end = Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]), 23, 59, 59);
  return end + 7 * DAY_MS; // fin de l'événement + 7 jours
}

// ── Réglages (prix + thèmes activés) ─────────────────────────────────────────
async function getSettings(env) {
  const { results } = await env.DB.prepare('SELECT key, value FROM settings').all();
  const map = Object.fromEntries((results || []).map((r) => [r.key, r.value]));
  const prices = {};
  for (const p of PLANS) {
    const v = parseInt(map[`price_${p.id}`], 10);
    prices[p.id] = Number.isFinite(v) && v >= 0 ? v : p.defaultPrice;
  }
  const themesEnabled = {};
  for (const t of THEMES) themesEnabled[t.id] = map[`theme:${t.id}`] !== '0';
  return { prices, themesEnabled };
}

function priceFor(prices, planId) {
  const p = planById(planId);
  return typeof prices[p.id] === 'number' ? prices[p.id] : p.defaultPrice;
}

// ── Sérialisation des invitations ────────────────────────────────────────────
async function photoKinds(env, invitationId) {
  const { results } = await env.DB.prepare('SELECT kind FROM photos WHERE invitation_id = ?').bind(invitationId).all();
  return results || [];
}

async function serialize(env, row, { withPhotoUrls = false } = {}) {
  const kinds = await photoKinds(env, row.id);
  const has = (k) => kinds.some((p) => p.kind === k);
  const galerieKinds = ['galerie-0', 'galerie-1', 'galerie-2', 'galerie-3', 'galerie-4'].filter(has);
  const urlBase = `/api/photos/${row.slug}`;
  return {
    id: row.id,
    slug: row.slug,
    status: row.payment_status === 'paid' ? 'paid' : 'draft',
    paymentStatus: row.payment_status,
    suspended: !!row.suspended,
    plan: row.plan,
    category: row.category,
    themeId: row.theme_id,
    honoreeName: row.honoree_name || '',
    eventTitle: row.event_title || '',
    message: row.message || '',
    eventDate: row.event_date || '',
    eventTime: row.event_time || '',
    place: row.place || '',
    whatsapp: row.whatsapp || '',
    amountPaid: row.amount_paid ?? null,
    createdAt: row.created_at,
    paidAt: row.paid_at ?? null,
    expiresAt: row.expires_at ?? expiresAtFor(row.event_date),
    rsvpCount: row.rsvp_count ?? 0,
    rsvpTotal: row.rsvp_total ?? 0,
    photos: {
      main: has('main') ? `${urlBase}/main` : null,
      galerie: galerieKinds.map((k) => `${urlBase}/${k}`),
    },
  };
}

const INV_SELECT = `
  SELECT i.*,
    (SELECT COUNT(*) FROM rsvps r WHERE r.invitation_id = i.id) AS rsvp_count,
    (SELECT COALESCE(SUM(guests_count),0) FROM rsvps r WHERE r.invitation_id = i.id) AS rsvp_total
  FROM invitations i`;

// ── Limite de requêtes (par IP, fenêtre glissante simple en D1) ─────────────
async function rateLimit(env, key, limit, windowSec) {
  const windowStart = Math.floor(Date.now() / 1000 / windowSec) * windowSec;
  const row = await env.DB.prepare('SELECT count FROM rate_limits WHERE key = ? AND window_start = ?')
    .bind(key, windowStart).first();
  const count = (row?.count || 0) + 1;
  await env.DB.prepare(
    'INSERT INTO rate_limits (key, window_start, count) VALUES (?, ?, ?) ' +
    'ON CONFLICT(key, window_start) DO UPDATE SET count = excluded.count',
  ).bind(key, windowStart, count).run();
  return count <= limit;
}

const clientIp = (req) =>
  req.headers.get('CF-Connecting-IP') || req.headers.get('X-Forwarded-For')?.split(',')[0] || 'unknown';

// ── SasPay ────────────────────────────────────────────────────────────────────
// Base URL selon l'environnement (doc : https://docs.saspay.me/api-reference/introduction)
//   live    → https://api.saspay.me/api/v1          (clé sk_live_…)
//   sandbox → https://sandbox-api.saspay.me/api/v1  (clé sk_test_…)
// Le choix se fait par l'HÔTE. On déduit l'environnement du préfixe de clé,
// surchargeable par la variable SASPAY_API_BASE (tests).
function saspayBase(env) {
  if (env.SASPAY_API_BASE) return env.SASPAY_API_BASE.replace(/\/$/, '');
  const key = env.SASPAY_API_KEY || '';
  if (key.startsWith('sk_test_')) return 'https://sandbox-api.saspay.me/api/v1';
  return 'https://api.saspay.me/api/v1';
}

async function saspayFetch(env, path, options = {}) {
  const res = await fetch(`${saspayBase(env)}${path}`, {
    ...options,
    headers: {
      Authorization: `Bearer ${env.SASPAY_API_KEY}`,
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
  });
  const data = await res.json().catch(() => ({}));
  return { ok: res.ok && data.success !== false, status: res.status, body: data };
}

// Checkout hébergé : POST /checkout-sessions/ → { data: { checkout_url, id, status } }
// (doc : https://docs.saspay.me/api-reference/payments/checkout-create)
async function createCheckoutSession(env, { invitation, email, name, origin }) {
  const { prices } = await getSettings(env);
  const amount = priceFor(prices, invitation.plan);
  const { ok, body } = await saspayFetch(env, '/checkout-sessions/', {
    method: 'POST',
    headers: { 'Idempotency-Key': uid() },
    body: JSON.stringify({
      amount: amount.toFixed(2),
      currency: 'XOF',
      description: `InviteMe — invitation ${invitation.slug} (${invitation.plan})`,
      country: 'SN',
      customer_email: email,
      customer_name: name || email,
      return_url: `${origin}/creer?paiement=${invitation.slug}`,
      metadata: {
        invitation_id: invitation.id,
        invitation_slug: invitation.slug,
        plan: invitation.plan,
      },
    }),
  });
  if (!ok || !body?.data?.checkout_url) {
    throw new Error(body?.error?.message || 'SasPay n’a pas pu ouvrir la page de paiement.');
  }
  return { id: body.data.id, url: body.data.checkout_url, amount };
}

// Vérification serveur du paiement (le retour navigateur ne suffit JAMAIS).
// On interroge le statut de la session checkout ; à défaut, l'endpoint verify
// d'une transaction. Le webhook reste la source principale de confirmation.
async function verifyPaidWithSaspay(env, checkoutId) {
  if (!checkoutId || !env.SASPAY_API_KEY) return false;
  try {
    const a = await saspayFetch(env, `/checkout-sessions/${encodeURIComponent(checkoutId)}/`);
    const st = (a.body?.data?.status || '').toUpperCase();
    if (st === 'PAID' || st === 'SUCCESS') return true;
  } catch { /* on tente verify */ }
  try {
    const b = await saspayFetch(env, `/payments/${encodeURIComponent(checkoutId)}/verify/`);
    const st = (b.body?.data?.status || '').toUpperCase();
    return st === 'SUCCESS' || st === 'PAID';
  } catch { return false; }
}

// Marque une invitation payée (idempotent). Appelé uniquement après :
// webhook SasPay signé valide, ou vérification serveur réussie, ou mode démo explicite.
async function markPaid(env, invitation, { transactionId = null, amount = null, currency = 'XOF' } = {}) {
  if (invitation.payment_status === 'paid') return;
  const now = Date.now();
  await env.DB.prepare(
    `UPDATE invitations SET payment_status = 'paid', paid_at = ?, saspay_transaction_id = ?,
       amount_paid = COALESCE(?, amount_paid), currency = ?, updated_at = ? WHERE id = ?`,
  ).bind(now, transactionId, amount, currency, now, invitation.id).run();
}

// ── Webhook SasPay ────────────────────────────────────────────────────────────
// Signature : HMAC-SHA256 hex minuscule de `${X-Webhook-Timestamp}.${rawBody}`
// clé = signing_secret ; rejeter si l'horodatage s'écarte de > 5 minutes.
// (doc officielle : https://docs.saspay.me/api-reference/webhooks)
async function verifyWebhookSignature(req, rawBody, secret) {
  const ts = req.headers.get('X-Webhook-Timestamp') || '';
  const sig = req.headers.get('X-Webhook-Signature') || '';
  if (!ts || !sig || !secret) return false;
  const nowSec = Math.floor(Date.now() / 1000);
  if (Math.abs(nowSec - Number(ts)) > 300) return false;
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const mac = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(`${ts}.${rawBody}`));
  const expected = [...new Uint8Array(mac)].map((b) => b.toString(16).padStart(2, '0')).join('');
  return timingSafeEqualStr(expected, sig.toLowerCase());
}

async function findInvitationForWebhook(env, data) {
  const candidates = [
    data?.metadata?.invitation_id,
    data?.checkout_session_id,
    data?.session_id,
    data?.id,
  ].filter(Boolean);
  for (const c of candidates) {
    const row = await env.DB.prepare(`${INV_SELECT} WHERE i.id = ? OR i.saspay_checkout_id = ? OR i.saspay_transaction_id = ? OR i.slug = ?`)
      .bind(c, c, c, c).first();
    if (row) return row;
  }
  const slug = data?.metadata?.invitation_slug;
  if (slug) {
    return env.DB.prepare(`${INV_SELECT} WHERE i.slug = ?`).bind(slug).first();
  }
  // Dernier recours : la description/applied reference contient notre slug (format « invitation <slug> »)
  const hay = `${data?.description || ''} ${data?.reference || ''}`;
  const m = hay.match(/invitation\s+([A-Za-z0-9_-]{16,})/);
  if (m) return env.DB.prepare(`${INV_SELECT} WHERE i.slug = ?`).bind(m[1]).first();
  return null;
}

// ── Turnstile ─────────────────────────────────────────────────────────────────
async function verifyTurnstile(env, req, token) {
  if (!env.TURNSTILE_SECRET) return { skipped: true };
  if (!token) return { error: 'Vérification anti-robot manquante. Réessayez.' };
  const body = new URLSearchParams({
    secret: env.TURNSTILE_SECRET,
    response: token,
    remoteip: clientIp(req),
  });
  const res = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
    method: 'POST', body, headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
  }).catch(() => null);
  if (!res) return { error: 'Vérification anti-robot impossible. Réessayez.' };
  const data = await res.json().catch(() => ({}));
  return data.success ? { skipped: false } : { error: 'Vérification anti-robot refusée. Réessayez.' };
}

// ── Validation des brouillons (rien n'est jamais fait confiance au navigateur) ─
function sanitizeInvitationInput(body, { requireCore = false } = {}) {
  const out = {};
  if ('plan' in body) out.plan = ['base', 'photo', 'complet'].includes(body.plan) ? body.plan : 'base';
  if ('category' in body) out.category = clean(body.category, 40);
  if ('themeId' in body) out.themeId = clean(body.themeId, 60);
  if ('honoreeName' in body) out.honoreeName = clean(body.honoreeName, 120);
  if ('eventTitle' in body) out.eventTitle = clean(body.eventTitle, 160);
  if ('message' in body) out.message = clean(body.message, 600);
  if ('eventDate' in body) out.eventDate = /^\d{4}-\d{2}-\d{2}$/.test(body.eventDate || '') ? body.eventDate : '';
  if ('eventTime' in body) out.eventTime = clean(body.eventTime, 30);
  if ('place' in body) out.place = clean(body.place, 200);
  if ('whatsapp' in body) out.whatsapp = clean(body.whatsapp, 25);
  if (requireCore) {
    if (!out.plan) out.plan = 'base';
    if (!out.category) out.category = 'anniversaire';
    if (!out.themeId) out.themeId = 'anniversaire-solaire';
    // Valeurs par défaut : D1 refuse les `undefined` dans les binds.
    for (const k of ['honoreeName', 'eventTitle', 'message', 'eventTime', 'place', 'whatsapp']) {
      if (out[k] === undefined) out[k] = '';
    }
    if (out.eventDate === undefined) out.eventDate = '';
  }
  return out;
}

function isThemeAllowed(themeId) {
  return THEMES.some((t) => t.id === themeId);
}

async function findDraft(env, slug, token) {
  const row = await env.DB.prepare(`${INV_SELECT} WHERE i.slug = ?`).bind(slug).first();
  if (!row || !row.draft_token_hash) return null;
  const presented = await sha256Hex(token || '');
  return timingSafeEqualStr(presented, row.draft_token_hash) ? row : null;
}

async function findInvBySlug(env, slug) {
  return env.DB.prepare(`${INV_SELECT} WHERE i.slug = ?`).bind(slug).first();
}

async function deleteInvitationCascade(env, row) {
  await env.DB.prepare('INSERT INTO anon_stats (category, plan, paid, deleted_at) VALUES (?, ?, ?, ?)')
    .bind(row.category, row.plan, row.payment_status === 'paid' ? 1 : 0, Date.now()).run();
  await env.DB.batch([
    env.DB.prepare('DELETE FROM photos WHERE invitation_id = ?').bind(row.id),
    env.DB.prepare('DELETE FROM rsvps WHERE invitation_id = ?').bind(row.id),
    env.DB.prepare('DELETE FROM invitations WHERE id = ?').bind(row.id),
  ]);
}

// ── En-têtes de sécurité ──────────────────────────────────────────────────────
const PRIVATE_PREFIX = /^\/(i\/|app|admin|connexion|creer)/;
function securityHeaders(req, res) {
  const path = new URL(req.url).pathname;
  // Les réponses des assets ont des en-têtes immuables : on reconstruit la réponse.
  const out = new Response(res.body, res);
  out.headers.set('X-Content-Type-Options', 'nosniff');
  out.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  // Pas de X-Frame-Options: DENY — il empêcherait l'affichage du site dans
  // une iframe tierce (aperçu, intégrations légitimes). La protection
  // clickjacking reste assurée par la CSP sur les pages privées si besoin.
  out.headers.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  if (PRIVATE_PREFIX.test(path)) out.headers.set('X-Robots-Tag', 'noindex, nofollow');
  if (!path.startsWith('/api/')) {
    out.headers.set('Content-Security-Policy',
      "default-src 'self'; script-src 'self' https://challenges.cloudflare.com; " +
      "frame-src https://challenges.cloudflare.com; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; " +
      "font-src 'self' https://fonts.gstatic.com; img-src 'self' data: blob:; connect-src 'self' https://challenges.cloudflare.com");
  }
  return out;
}

// ── Routeur API ───────────────────────────────────────────────────────────────
async function handleApi(req, env, url) {
  const path = url.pathname;
  const method = req.method;
  const origin = url.origin;

  // GET /api/config — prix à jour + thèmes activés (lus par tout le front)
  if (path === '/api/config' && method === 'GET') {
    const { prices, themesEnabled } = await getSettings(env);
    return json({ prices, themesEnabled, turnstileSiteKey: env.TURNSTILE_SITE_KEY || '' });
  }

  if (path === '/api/healthz' && method === 'GET') return json({ ok: true });

  // ── Brouillons ──
  if (path === '/api/drafts' && method === 'POST') {
    if (!(await rateLimit(env, `draft:${await sha256Hex(clientIp(req))}`, 20, 600))) {
      return err('Trop de créations depuis ce réseau. Réessayez plus tard.', 429);
    }
    const body = await req.json().catch(() => ({}));
    const input = sanitizeInvitationInput(body, { requireCore: true });
    if (!isThemeAllowed(input.themeId)) return err('Thème inconnu.', 422);
    const now = Date.now();
    const id = uid();
    const slug = randomToken(18);
    const token = randomToken(32);
    const tokenHash = await sha256Hex(token);
    await env.DB.prepare(
      `INSERT INTO invitations (id, slug, draft_token_hash, plan, category, theme_id, honoree_name, event_title,
         message, event_date, event_time, place, whatsapp, created_at, updated_at, expires_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    ).bind(
      id, slug, tokenHash, input.plan, input.category, input.themeId, input.honoreeName, input.eventTitle,
      input.message, input.eventDate || null, input.eventTime, input.place, input.whatsapp,
      now, now, expiresAtFor(input.eventDate),
    ).run();
    const row = await findInvBySlug(env, slug);
    return json({ ...(await serialize(env, row)), token }, 201);
  }

  const draftMatch = path.match(/^\/api\/drafts\/([^/]+)(?:\/(photo|checkout))?$/);
  if (draftMatch) {
    const slug = decodeURIComponent(draftMatch[1]);
    const sub = draftMatch[2];
    const token = url.searchParams.get('token') || '';
    const draft = await findDraft(env, slug, token);
    if (!draft) return err('Brouillon introuvable ou lien expiré.', 404);

    if (!sub && method === 'GET') {
      return json({ ...(await serialize(env, draft)), token });
    }

    if (!sub && method === 'PATCH') {
      const body = await req.json().catch(() => ({}));
      const input = sanitizeInvitationInput(body);
      if (input.themeId && !isThemeAllowed(input.themeId)) return err('Thème inconnu.', 422);
      const now = Date.now();
      const fields = {
        plan: input.plan, category: input.category, theme_id: input.themeId,
        honoree_name: input.honoreeName, event_title: input.eventTitle, message: input.message,
        event_date: input.eventDate, event_time: input.eventTime, place: input.place, whatsapp: input.whatsapp,
      };
      const sets = [];
      const binds = [];
      for (const [k, v] of Object.entries(fields)) {
        if (v !== undefined) { sets.push(`${k} = ?`); binds.push(k === 'event_date' && v === '' ? null : v); }
      }
      if (input.eventDate !== undefined) { sets.push('expires_at = ?'); binds.push(expiresAtFor(input.eventDate)); }
      sets.push('updated_at = ?'); binds.push(now);
      binds.push(draft.id);
      await env.DB.prepare(`UPDATE invitations SET ${sets.join(', ')} WHERE id = ?`).bind(...binds).run();
      const row = await findInvBySlug(env, slug);
      return json(await serialize(env, row));
    }

    if (sub === 'photo' && method === 'POST') {
      return handlePhotoUpload(env, req, draft, url);
    }

    if (sub === 'checkout' && method === 'POST') {
      return handleCheckout(env, req, draft, origin);
    }
  }

  // ── Public : page invitée (contenu envoyé UNIQUEMENT si payée) ──
  const publicMatch = path.match(/^\/api\/invitations\/([^/]+)$/);
  if (publicMatch && method === 'GET') {
    const slug = decodeURIComponent(publicMatch[1]);
    const row = await findInvBySlug(env, slug);
    // Même réponse générique si inexistante, non payée, suspendue ou expirée :
    // le contenu n'est JAMAIS envoyé au navigateur dans ces cas.
    if (!row || row.payment_status !== 'paid' || row.suspended || (row.expires_at && row.expires_at < Date.now())) {
      return err('Cette invitation n’est pas disponible.', 404);
    }
    const pub = await serialize(env, row);
    delete pub.amountPaid;
    return json(pub);
  }

  // Statut de paiement (après retour SasPay) — vérifié côté serveur
  const statusMatch = path.match(/^\/api\/invitations\/([^/]+)\/payment-status$/);
  if (statusMatch && method === 'GET') {
    const slug = decodeURIComponent(statusMatch[1]);
    const row = await findInvBySlug(env, slug);
    if (!row) return err('Invitation introuvable.', 404);
    if (row.payment_status === 'paid') return json({ status: 'paid' });
    // Accès : jeton de brouillon valide ou propriétaire connecté
    const token = url.searchParams.get('token') || '';
    const draftOk = row.draft_token_hash && timingSafeEqualStr(await sha256Hex(token), row.draft_token_hash);
    const me = await getSessionUser(env, req);
    if (!draftOk && !(me && (me.id === row.user_id || me.role === 'owner'))) {
      return err('Accès refusé.', 403);
    }
    if (row.saspay_checkout_id && env.SASPAY_API_KEY) {
      const paid = await verifyPaidWithSaspay(env, row.saspay_checkout_id);
      if (paid) {
        await markPaid(env, row, { transactionId: row.saspay_checkout_id });
        return json({ status: 'paid' });
      }
    }
    return json({ status: 'pending' });
  }

  // RSVP invité
  const rsvpMatch = path.match(/^\/api\/invitations\/([^/]+)\/rsvp$/);
  if (rsvpMatch && method === 'POST') {
    const slug = decodeURIComponent(rsvpMatch[1]);
    const row = await findInvBySlug(env, slug);
    if (!row || row.payment_status !== 'paid' || row.suspended || (row.expires_at && row.expires_at < Date.now())) {
      return err('Cette invitation n’est pas disponible.', 404);
    }
    // Limite par IP (SasPay doc / Cloudflare : rate limiting Workers) + Turnstile
    const ipHash = await sha256Hex(clientIp(req));
    if (!(await rateLimit(env, `rsvp:${slug}:${ipHash}`, 5, 60)) ||
        !(await rateLimit(env, `rsvp-ip:${ipHash}`, 30, 3600))) {
      return err('Trop de confirmations depuis ce réseau. Réessayez dans un moment.', 429);
    }
    const body = await req.json().catch(() => ({}));
    const guestName = clean(body.guestName, 80);
    const guestsCount = Number(body.guestsCount);
    const message = clean(body.message, 500);
    if (guestName.length < 2) return err('Merci d’indiquer votre nom complet.');
    if (!Number.isInteger(guestsCount) || guestsCount < 1 || guestsCount > 30) {
      return err('Le nombre de personnes doit être compris entre 1 et 30.');
    }
    if (body.consent !== true) return err('Votre accord est nécessaire pour enregistrer la confirmation.');
    const ts = await verifyTurnstile(env, req, body.turnstileToken);
    if (ts.error) return err(ts.error, 403);
    await env.DB.prepare('INSERT INTO rsvps (id, invitation_id, guest_name, guests_count, message, created_at) VALUES (?, ?, ?, ?, ?, ?)')
      .bind(uid(), row.id, guestName, guestsCount, message || null, Date.now()).run();
    // NB : aucun numéro de téléphone n'est accepté ni stocké ici.
    return json({ ok: true }, 201);
  }

  // Photos (publiques si payée ; sinon jeton de brouillon ou propriétaire)
  const photoMatch = path.match(/^\/api\/photos\/([^/]+)\/(main|galerie-[0-4])$/);
  if (photoMatch && method === 'GET') {
    const [, slug, kind] = photoMatch;
    const row = await findInvBySlug(env, slug);
    if (!row) return err('Photo introuvable.', 404);
    const token = url.searchParams.get('token') || '';
    const draftOk = row.draft_token_hash && timingSafeEqualStr(await sha256Hex(token), row.draft_token_hash);
    const me = await getSessionUser(env, req);
    const paidOk = row.payment_status === 'paid' && !row.suspended;
    if (!paidOk && !draftOk && !(me && (me.id === row.user_id || me.role === 'owner'))) {
      return err('Cette invitation n’est pas disponible.', 404);
    }
    const photo = await env.DB.prepare('SELECT mime, data FROM photos WHERE invitation_id = ? AND kind = ?')
      .bind(row.id, kind).first();
    if (!photo) return err('Photo introuvable.', 404);
    // D1 peut renvoyer le BLOB comme ArrayBuffer, vue Uint8Array ou tableau :
    // on normalise toujours vers un Uint8Array autonome avant réponse.
    let bytes = photo.data;
    if (bytes instanceof ArrayBuffer) bytes = new Uint8Array(bytes);
    else if (ArrayBuffer.isView(bytes)) bytes = new Uint8Array(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    else if (Array.isArray(bytes)) bytes = Uint8Array.from(bytes);
    console.log(`photo ${kind}: ${bytes?.length ?? 0} bytes`);
    return new Response(bytes, {
      headers: {
        'Content-Type': photo.mime,
        'Cache-Control': paidOk ? 'public, max-age=300' : 'private, no-store',
        'X-Content-Type-Options': 'nosniff',
      },
    });
  }

  // ── Authentification ──
  if (path === '/api/auth/login' && method === 'POST') {
    const body = await req.json().catch(() => ({}));
    const email = clean(body.email, 160).toLowerCase();
    const password = typeof body.password === 'string' ? body.password : '';
    const user = await env.DB.prepare('SELECT * FROM users WHERE email = ?').bind(email).first();
    if (!user || !(await verifyPassword(password, user.salt, user.password_hash))) {
      return err('E-mail ou mot de passe incorrect.', 401);
    }
    const { cookie } = await createSession(env, req, user.id);
    return json({ user: { email: user.email, name: user.name, role: user.role } }, 200, { 'Set-Cookie': cookie });
  }

  if (path === '/api/auth/logout' && method === 'POST') {
    const token = parseCookies(req).session;
    if (token) {
      await env.DB.prepare('DELETE FROM sessions WHERE id = ?').bind(await sha256Hex(token)).run();
    }
    return json({ ok: true }, 200, { 'Set-Cookie': sessionCookie(req, '', 0) });
  }

  if (path === '/api/auth/me' && method === 'GET') {
    const me = await getSessionUser(env, req);
    return json({ user: me ? { email: me.email, name: me.name, role: me.role } : null });
  }

  // Création du compte PROPRIÉTAIRE (une seule fois, protégée par SETUP_TOKEN).
  // Usage : npx wrangler secret put SETUP_TOKEN, puis un appel curl (voir README).
  if (path === '/api/auth/bootstrap-owner' && method === 'POST') {
    if (!env.SETUP_TOKEN) return err('Configuration manquante (SETUP_TOKEN).', 500);
    const provided = req.headers.get('X-Setup-Token') || '';
    if (!timingSafeEqualStr(provided, env.SETUP_TOKEN)) return err('Accès refusé.', 403);
    const existing = await env.DB.prepare("SELECT COUNT(*) AS n FROM users WHERE role = 'owner'").first();
    if (existing.n > 0) return err('Le compte propriétaire existe déjà.', 409);
    const body = await req.json().catch(() => ({}));
    const email = clean(body.email, 160).toLowerCase();
    const password = typeof body.password === 'string' ? body.password : '';
    if (!email.includes('@') || password.length < 12) {
      return err('E-mail valide et mot de passe de 12 caractères minimum requis.', 422);
    }
    const { salt, hash } = await hashPassword(password);
    await env.DB.prepare('INSERT INTO users (id, email, name, password_hash, salt, role, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)')
      .bind(uid(), email, 'Propriétaire InviteMe', hash, salt, 'owner', Date.now()).run();
    return json({ ok: true }, 201);
  }

  // ── Espace organisateur ──
  const myMatch = path.match(/^\/api\/my\/invitations(?:\/([^/]+)(?:\/(rsvps))?)?$/);
  if (path.startsWith('/api/my/')) {
    const me = await getSessionUser(env, req);
    if (!me) return err('Connexion requise.', 401);

    if (path === '/api/my/invitations' && method === 'GET') {
      const { results } = await env.DB.prepare(`${INV_SELECT} WHERE i.user_id = ? ORDER BY i.created_at DESC`)
        .bind(me.id).all();
      const out = [];
      for (const r of results || []) out.push(await serialize(env, r));
      return json({ invitations: out });
    }

    if (myMatch?.[1]) {
      const id = decodeURIComponent(myMatch[1]);
      const row = await env.DB.prepare(`${INV_SELECT} WHERE i.id = ? AND i.user_id = ?`).bind(id, me.id).first()
        || await env.DB.prepare(`${INV_SELECT} WHERE i.slug = ? AND i.user_id = ?`).bind(id, me.id).first();
      if (!row) return err('Invitation introuvable.', 404);

      if (myMatch[2] === 'rsvps' && method === 'GET') {
        const { results } = await env.DB.prepare(
          'SELECT id, guest_name, guests_count, message, created_at FROM rsvps WHERE invitation_id = ? ORDER BY created_at DESC LIMIT 500',
        ).bind(row.id).all();
        return json({
          rsvps: (results || []).map((r) => ({
            id: r.id, guestName: r.guest_name, guestsCount: r.guests_count,
            message: r.message, createdAt: r.created_at,
          })),
        });
      }

      if (method === 'PATCH') {
        const body = await req.json().catch(() => ({}));
        const input = sanitizeInvitationInput(body);
        if (input.themeId && !isThemeAllowed(input.themeId)) return err('Thème inconnu.', 422);
        const fields = {
          honoree_name: input.honoreeName, event_title: input.eventTitle, message: input.message,
          event_date: input.eventDate, event_time: input.eventTime, place: input.place,
          whatsapp: input.whatsapp, theme_id: input.themeId, category: input.category,
        };
        const sets = []; const binds = [];
        for (const [k, v] of Object.entries(fields)) {
          if (v !== undefined) { sets.push(`${k} = ?`); binds.push(k === 'event_date' && v === '' ? null : v); }
        }
        if (input.eventDate !== undefined) { sets.push('expires_at = ?'); binds.push(expiresAtFor(input.eventDate)); }
        if (sets.length) {
          sets.push('updated_at = ?'); binds.push(Date.now(), row.id);
          await env.DB.prepare(`UPDATE invitations SET ${sets.join(', ')} WHERE id = ?`).bind(...binds).run();
        }
        const fresh = await findInvBySlug(env, row.slug);
        return json(await serialize(env, fresh));
      }

      if (method === 'DELETE') {
        await deleteInvitationCascade(env, row);
        return json({ ok: true });
      }
    }
    return err('Route inconnue.', 404);
  }

  // ── Super administrateur ──
  if (path.startsWith('/api/admin/')) {
    const me = await getSessionUser(env, req);
    if (!me || me.role !== 'owner') return err('Accès réservé au propriétaire.', 403);
    return handleAdmin(env, req, path, method);
  }

  return err('Route API inconnue.', 404);
}

// Upload photo d'un brouillon (1 Mo max, vérifié ici aussi ; formats validés
// par les octets magiques, pas seulement par l'en-têtedeclared du navigateur).
async function handlePhotoUpload(env, req, draft, url) {
  const form = await req.formData().catch(() => null);
  const file = form?.get('photo');
  const kind = clean(form?.get('kind') || '', 20);
  if (!(file instanceof File)) return err('Aucune photo reçue.');
  if (file.size > MAX_PHOTO_BYTES) return err('Image trop lourde : 1 Mo maximum par image.', 413);
  if (file.size === 0) return err('Image vide.');

  // Options du tarif : photo et galerie sont refusées si le tarif ne les débloque pas.
  const features = planById(draft.plan).features;
  if (kind === 'main' && features.photo < 1) return err('La photo est disponible avec le tarif Avec photo.', 403);
  const galIdx = /^galerie-([0-4])$/.exec(kind)?.[1];
  if (kind !== 'main' && galIdx === undefined) return err('Type de photo inconnu.');
  if (galIdx !== undefined && features.galerie <= Number(galIdx)) {
    return err('La galerie est disponible avec le tarif Complet.', 403);
  }

  const buf = new Uint8Array(await file.arrayBuffer());
  const mime = sniffImageMime(buf);
  if (!mime) return err('Format non pris en charge : JPG, PNG ou WebP uniquement.', 415);

  await env.DB.prepare(
    `INSERT INTO photos (id, invitation_id, kind, mime, data, created_at) VALUES (?, ?, ?, ?, ?, ?)
     ON CONFLICT(invitation_id, kind) DO UPDATE SET mime = excluded.mime, data = excluded.data, created_at = excluded.created_at`,
  ).bind(uid(), draft.id, kind, mime, buf, Date.now()).run();

  return json({ ok: true, url: `/api/photos/${draft.slug}/${kind}?token=${url.searchParams.get('token') || ''}` }, 201);
}

function sniffImageMime(buf) {
  if (buf.length >= 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return 'image/jpeg';
  if (buf.length >= 8 && buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) return 'image/png';
  if (buf.length >= 12 && String.fromCharCode(...buf.slice(0, 4)) === 'RIFF' && String.fromCharCode(...buf.slice(8, 12)) === 'WEBP') return 'image/webp';
  return null;
}

// Paiement : crée (ou rattache) le compte, puis ouvre la session SasPay.
// Le statut « payé » n'est posé QUE par le webhook vérifié ou la vérification
// serveur — jamais ici (sauf mode démo explicite avec ALLOW_MOCK_PAYMENTS).
async function handleCheckout(env, req, draft, origin) {
  const body = await req.json().catch(() => ({}));
  const me = await getSessionUser(env, req);
  let userId = draft.user_id || me?.id || null;
  let cookie = null;

  if (!userId) {
    const email = clean(body.email, 160).toLowerCase();
    const password = typeof body.password === 'string' ? body.password : '';
    if (!email.includes('@') || password.length < 8) {
      return err('E-mail valide et mot de passe de 8 caractères minimum requis pour créer votre compte au moment du paiement.');
    }
    const existing = await env.DB.prepare('SELECT * FROM users WHERE email = ?').bind(email).first();
    if (existing) {
      if (!(await verifyPassword(password, existing.salt, existing.password_hash))) {
        return err('Un compte existe déjà avec cet e-mail. Connectez-vous d’abord, puis revenez au paiement.', 409);
      }
      userId = existing.id;
    } else {
      const { salt, hash } = await hashPassword(password);
      userId = uid();
      await env.DB.prepare('INSERT INTO users (id, email, name, password_hash, salt, role, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)')
        .bind(userId, email, clean(body.name, 120) || null, hash, salt, 'organizer', Date.now()).run();
    }
    const s = await createSession(env, req, userId);
    cookie = s.cookie;
    await env.DB.prepare('UPDATE invitations SET user_id = ?, updated_at = ? WHERE id = ?')
      .bind(userId, Date.now(), draft.id).run();
  }

  const fresh = await env.DB.prepare('SELECT * FROM invitations WHERE id = ?').bind(draft.id).first();
  const headers = cookie ? { 'Set-Cookie': cookie } : {};

  // Mode démo explicite (jamais en production sans activation volontaire) :
  // aucun argent ne circule, l'invitation passe payée localement.
  const mockEnabled = env.ALLOW_MOCK_PAYMENTS === 'true';
  if (mockEnabled && !env.SASPAY_API_KEY) {
    const { prices } = await getSettings(env);
    await markPaid(env, fresh, { amount: priceFor(prices, fresh.plan) });
    return json({ mock: true, redirectUrl: null }, 200, headers);
  }
  if (!env.SASPAY_API_KEY) {
    return err('Paiement momentanément indisponible (configuration commerçant en cours). Réessayez plus tard.', 503);
  }

  const user = await env.DB.prepare('SELECT email, name FROM users WHERE id = ?').bind(userId).first();
  let session;
  try {
    session = await createCheckoutSession(env, {
      invitation: fresh,
      email: user?.email || clean(body.email, 160),
      name: user?.name || clean(body.name, 120),
      origin,
    });
  } catch (e) {
    return err(e.message || 'Impossible d’ouvrir la page de paiement SasPay.', 502);
  }
  await env.DB.prepare('UPDATE invitations SET saspay_checkout_id = ?, updated_at = ? WHERE id = ?')
    .bind(session.id, Date.now(), fresh.id).run();
  return json({ redirectUrl: session.url, checkoutId: session.id }, 201, headers);
}

async function handleAdmin(env, req, path, method) {
  if (path === '/api/admin/stats' && method === 'GET') {
    const [created, paid, revenue, active, perDayRes, perWeek, dist] = await Promise.all([
      env.DB.prepare('SELECT COUNT(*) AS n FROM invitations').first(),
      env.DB.prepare("SELECT COUNT(*) AS n FROM invitations WHERE payment_status = 'paid'").first(),
      env.DB.prepare("SELECT COALESCE(SUM(amount_paid),0) AS s FROM invitations WHERE payment_status = 'paid'").first(),
      env.DB.prepare(`SELECT COUNT(*) AS n FROM invitations WHERE payment_status='paid' AND suspended=0 AND (expires_at IS NULL OR expires_at > ?)`).bind(Date.now()).first(),
      env.DB.prepare(`SELECT date(created_at/1000,'unixepoch') AS d, COUNT(*) AS n FROM invitations
                      WHERE created_at >= ? GROUP BY d ORDER BY d`).bind(Date.now() - 14 * DAY_MS).all(),
      env.DB.prepare(`SELECT date(paid_at/1000,'unixepoch','weekday 0','-6 days') AS w, COALESCE(SUM(amount_paid),0) AS s
                      FROM invitations WHERE payment_status='paid' AND paid_at IS NOT NULL GROUP BY w ORDER BY w DESC LIMIT 12`).all(),
      env.DB.prepare('SELECT plan, COUNT(*) AS n FROM invitations GROUP BY plan').all(),
    ]);
    const planDistribution = { base: 0, photo: 0, complet: 0 };
    for (const r of dist.results || []) planDistribution[r.plan] = r.n;
    return json({
      kpis: { created: created.n, paid: paid.n, revenue: revenue.s, active: active.n },
      series: {
        createdPerDay: (perDayRes.results || []).map((r) => ({ date: r.d, count: r.n })),
        revenuePerWeek: (perWeek.results || []).reverse().map((r) => ({ week: r.w, amount: r.s })),
        planDistribution,
      },
    });
  }

  if (path === '/api/admin/invitations' && method === 'GET') {
    const { results } = await env.DB.prepare(`${INV_SELECT} ORDER BY i.created_at DESC LIMIT 200`).all();
    const out = [];
    for (const r of results || []) out.push(await serialize(env, r));
    return json({ invitations: out });
  }

  const adminInv = path.match(/^\/api\/admin\/invitations\/([^/]+)\/(suspend|unsuspend|delete)$/);
  if (adminInv && method === 'POST') {
    const id = decodeURIComponent(adminInv[1]);
    const row = await env.DB.prepare(`${INV_SELECT} WHERE i.id = ? OR i.slug = ?`).bind(id, id).first();
    if (!row) return err('Invitation introuvable.', 404);
    if (adminInv[2] === 'delete') {
      await deleteInvitationCascade(env, row);
    } else {
      await env.DB.prepare('UPDATE invitations SET suspended = ?, updated_at = ? WHERE id = ?')
        .bind(adminInv[2] === 'suspend' ? 1 : 0, Date.now(), row.id).run();
    }
    return json({ ok: true });
  }

  if (path === '/api/admin/users' && method === 'GET') {
    const { results } = await env.DB.prepare(
      'SELECT id, email, name, role, created_at FROM users ORDER BY created_at DESC LIMIT 500',
    ).all();
    return json({
      users: (results || []).map((u) => ({ id: u.id, email: u.email, name: u.name, role: u.role, createdAt: u.created_at })),
    });
  }

  if (path === '/api/admin/settings' && method === 'PATCH') {
    const body = await req.json().catch(() => ({}));
    const stmts = [];
    if (body.prices) {
      for (const p of PLANS) {
        const v = body.prices[p.id];
        if (v !== undefined) {
          const n = Math.max(0, Math.min(1000000, Math.floor(Number(v) || 0)));
          stmts.push(env.DB.prepare(
            "INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value",
          ).bind(`price_${p.id}`, String(n)));
        }
      }
    }
    if (body.themeEnabled) {
      for (const [themeId, enabled] of Object.entries(body.themeEnabled)) {
        if (!isThemeAllowed(themeId)) continue;
        stmts.push(env.DB.prepare(
          "INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value",
        ).bind(`theme:${themeId}`, enabled ? '1' : '0'));
      }
    }
    if (stmts.length) await env.DB.batch(stmts);
    const { prices, themesEnabled } = await getSettings(env);
    return json({ ok: true, prices, themesEnabled });
  }

  return err('Route admin inconnue.', 404);
}

// ── Webhook SasPay (route publique, authentifiée par signature HMAC) ─────────
async function handleWebhook(req, env) {
  const rawBody = await req.text();
  const mockEnabled = env.ALLOW_MOCK_PAYMENTS === 'true' && !env.SASPAY_API_KEY;

  if (!mockEnabled) {
    if (!env.SASPAY_WEBHOOK_SECRET) return err('Webhook non configuré.', 500);
    const valid = await verifyWebhookSignature(req, rawBody, env.SASPAY_WEBHOOK_SECRET);
    if (!valid) return err('Signature invalide.', 403);
  }

  let payload;
  try { payload = JSON.parse(rawBody); } catch { return err('Corps JSON invalide.', 400); }
  const event = payload.event || req.headers.get('X-Webhook-Event') || '';
  const data = payload.data || {};

  // Idempotence : un même événement peut être livré plusieurs fois (relances SasPay).
  const eventKey = data.id || (await sha256Hex(rawBody));
  const seen = await env.DB.prepare('SELECT id FROM webhook_events WHERE id = ?').bind(eventKey).first();
  if (seen) return json({ received: true, duplicate: true });

  let invitation = null;
  if (event === 'transaction.success' || mockEnabled) {
    invitation = await findInvitationForWebhook(env, data);
    if (invitation) {
      const amount = data.net_amount ?? data.amount ?? null;
      await markPaid(env, invitation, {
        transactionId: data.id || null,
        amount: amount !== null ? Math.round(Number(amount)) : null,
        currency: data.currency || 'XOF',
      });
    }
  }
  await env.DB.prepare('INSERT INTO webhook_events (id, invitation_id, received_at) VALUES (?, ?, ?)')
    .bind(eventKey, invitation?.id || null, Date.now()).run();
  // Répondre 2xx vite : SasPay relance en cas d'échec (5 tentatives documentées).
  return json({ received: true });
}

// ── Tâche planifiée nocturne : purge des invitations expirées ────────────────
// Cron UTC 03:00 (voir wrangler.jsonc). Doc : https://developers.cloudflare.com/workers/configuration/cron-triggers/
async function purgeExpired(env) {
  const now = Date.now();
  const { results } = await env.DB.prepare(
    `SELECT * FROM invitations
     WHERE (payment_status = 'paid' AND expires_at IS NOT NULL AND expires_at < ?)
        OR (payment_status != 'paid' AND expires_at IS NOT NULL AND expires_at < ?)
        OR (payment_status != 'paid' AND created_at < ?)`,
  ).bind(now, now, now - 30 * DAY_MS).all();

  for (const row of results || []) {
    await deleteInvitationCascade(env, row);
  }
  await env.DB.prepare('DELETE FROM sessions WHERE expires_at < ?').bind(now).run();
  await env.DB.prepare('DELETE FROM rate_limits WHERE window_start < ?').bind(Math.floor(now / 1000) - 86400).run();
  await env.DB.prepare('DELETE FROM webhook_events WHERE received_at < ?').bind(now - 90 * DAY_MS).run();
  return (results || []).length;
}

// ── Export principal ──────────────────────────────────────────────────────────
export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    try {
      if (url.pathname === '/api/webhooks/saspay' && req.method === 'POST') {
        return securityHeaders(req, await handleWebhook(req, env));
      }
      if (url.pathname.startsWith('/api/')) {
        return securityHeaders(req, await handleApi(req, env, url));
      }
      // Assets statiques (build Vite) + fallback SPA gérés par Cloudflare.
      if (env.ASSETS) {
        const res = await env.ASSETS.fetch(req);
        return securityHeaders(req, res);
      }
      return securityHeaders(req, new Response('InviteMe', { status: 200 }));
    } catch (e) {
      console.error('InviteMe worker error:', e);
      return securityHeaders(req, json({ error: 'Erreur interne. Merci de réessayer dans un instant.' }, 500));
    }
  },

  async scheduled(_event, env, ctx) {
    const purged = await purgeExpired(env);
    console.log(`InviteMe cron: ${purged} invitation(s) expirée(s) supprimée(s).`);
    ctx?.waitUntil?.(Promise.resolve());
  },
};
