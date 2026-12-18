// ─────────────────────────────────────────────────────────────────────────────
// Client API InviteMe.
// Deux modes :
//  • réel — le Worker Cloudflare sert front + API sur la même origine (HTTPS).
//  • démo — si /api est injoignable (aperçu, test sans Worker), les données sont
//    simulées localement (localStorage) pour explorer tout le parcours.
//    Le mode démo est toujours signalé visuellement dans l'interface.
// Le statut « payé » n'est jamais décidé ici : en mode réel, seul le webhook
// SasPay vérifié côté serveur (ou la vérification serveur) peut le poser.
// ─────────────────────────────────────────────────────────────────────────────
import { PLANS, THEMES, priceOf } from '../config/catalog.js';
import { localGet, localSet } from './storage.js';

let demo = false;
let probed = false;

async function fetchJson(url, options = {}, timeoutMs = 3000) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(url, { credentials: 'same-origin', signal: ctrl.signal, ...options });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      const err = new Error(data.error || `Erreur ${res.status}`);
      err.status = res.status;
      err.data = data;
      throw err;
    }
    return data;
  } finally {
    clearTimeout(t);
  }
}

const json = (body) => ({
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(body),
});

// ── Mode démo (localStorage) ──────────────────────────────────────────────────
const DEMO_KEY = 'inviteme_demo_v1';
const loadDemo = () => {
  try {
    return JSON.parse(localGet(DEMO_KEY) || 'null') || { invitations: [], user: null, session: null, rsvps: {} };
  } catch {
    return { invitations: [], user: null, session: null, rsvps: {} };
  }
};
const saveDemo = (d) => localSet(DEMO_KEY, JSON.stringify(d));
const demoSlug = () => 'demo-' + Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);

const demoConfig = () => ({
  prices: Object.fromEntries(PLANS.map((p) => [p.id, p.defaultPrice])),
  themesEnabled: Object.fromEntries(THEMES.map((t) => [t.id, true])),
  turnstileSiteKey: import.meta.env.VITE_TURNSTILE_SITE_KEY || '',
  demo: true,
});

const DEMO_OWNER = { email: 'proprietaire@inviteme.cc', password: 'admin1234' };
const DEMO_USER = { email: 'demo@inviteme.cc', password: 'demo1234', name: 'Awa Diop' };

// ── API publique ──────────────────────────────────────────────────────────────
export const api = {
  isDemo: () => demo,

  async probe() {
    if (probed) return demo;
    probed = true;
    try {
      await fetchJson('/api/config', {}, 2500);
      demo = false;
    } catch {
      demo = true;
    }
    return demo;
  },

  async getConfig() {
    if (await this.probe()) return demoConfig();
    return fetchJson('/api/config', {}, 8000);
  },

  // Brouillons (création avant compte)
  async createDraft(payload) {
    if (demo) {
      const d = loadDemo();
      const inv = {
        id: demoSlug(), slug: demoSlug(), status: 'draft', paymentStatus: 'pending',
        draftToken: demoSlug() + demoSlug(), plan: payload.plan || 'base',
        category: payload.category, themeId: payload.themeId,
        honoreeName: payload.honoreeName || '', eventTitle: payload.eventTitle || '',
        message: payload.message || '', eventDate: payload.eventDate || '', eventTime: payload.eventTime || '',
        place: payload.place || '', whatsapp: payload.whatsapp || '',
        photos: { main: null, galerie: [] }, rsvpCount: 0, rsvpTotal: 0,
        createdAt: Date.now(),
      };
      d.invitations.unshift(inv);
      saveDemo(d);
      return inv;
    }
    return fetchJson('/api/drafts', json(payload));
  },

  async getDraft(slug, token) {
    if (demo) {
      const d = loadDemo();
      const inv = d.invitations.find((i) => i.slug === slug);
      if (!inv) throw new Error('Invitation introuvable');
      return inv;
    }
    return fetchJson(`/api/drafts/${slug}?token=${encodeURIComponent(token)}`, {}, 8000);
  },

  async updateDraft(slug, token, patch) {
    if (demo) {
      const d = loadDemo();
      const inv = d.invitations.find((i) => i.slug === slug);
      Object.assign(inv, patch);
      saveDemo(d);
      return inv;
    }
    return fetchJson(`/api/drafts/${slug}?token=${encodeURIComponent(token)}`, {
      method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(patch),
    }, 8000);
  },

  // Photo : `kind` = 'main' | 'galerie-0' … ; le fichier est déjà compressé (≤1 Mo).
  async uploadPhoto(slug, token, kind, blob) {
    if (demo) {
      const dataUrl = await blobToDataUrl(blob);
      const d = loadDemo();
      const inv = d.invitations.find((i) => i.slug === slug);
      if (kind === 'main') inv.photos.main = dataUrl;
      else {
        const idx = Number(kind.split('-')[1] || 0);
        inv.photos.galerie[idx] = dataUrl;
        inv.photos.galerie = inv.photos.galerie.filter(Boolean).slice(0, 3);
      }
      saveDemo(d);
      return { ok: true, url: dataUrl };
    }
    const form = new FormData();
    form.append('photo', blob, 'photo.webp');
    form.append('kind', kind);
    const res = await fetch(`/api/drafts/${slug}/photo?token=${encodeURIComponent(token)}`, {
      method: 'POST', credentials: 'same-origin', body: form,
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || 'Envoi de la photo impossible');
    return data;
  },

  // Paiement : crée le compte (e-mail + mot de passe) puis la session SasPay.
  async checkout(slug, token, { email, password, name }) {
    if (demo) {
      const d = loadDemo();
      d.user = { email, name: name || email.split('@')[0] };
      d.session = { email, role: 'organizer' };
      await new Promise((r) => setTimeout(r, 900)); // simulation honnête, affichée comme démo
      const inv = d.invitations.find((i) => i.slug === slug);
      inv.status = 'paid'; inv.paymentStatus = 'paid';
      saveDemo(d);
      return { mock: true, redirectUrl: null };
    }
    return fetchJson(`/api/drafts/${slug}/checkout?token=${encodeURIComponent(token)}`, json({ email, password, name }), 20000);
  },

  async paymentStatus(slug, token) {
    if (demo) {
      const d = loadDemo();
      const inv = d.invitations.find((i) => i.slug === slug);
      return { status: inv?.paymentStatus || 'pending' };
    }
    return fetchJson(`/api/invitations/${slug}/payment-status?token=${encodeURIComponent(token || '')}`, {}, 15000);
  },

  // Page publique invitée — le serveur ne renvoie le contenu que si payée.
  async getPublicInvitation(slug) {
    if (demo) {
      const inv = loadDemo().invitations.find((i) => i.slug === slug);
      if (!inv || inv.paymentStatus !== 'paid') {
        const e = new Error('Cette invitation n’est pas disponible.'); e.status = 404; throw e;
      }
      return inv;
    }
    return fetchJson(`/api/invitations/${slug}`, {}, 10000);
  },

  async rsvp(slug, payload) {
    if (demo) {
      const d = loadDemo();
      const inv = d.invitations.find((i) => i.slug === slug);
      if (!inv || inv.paymentStatus !== 'paid') throw new Error('Cette invitation n’est pas disponible.');
      const list = (d.rsvps[slug] ||= []);
      list.push({ ...payload, createdAt: Date.now() });
      inv.rsvpCount = list.length;
      inv.rsvpTotal = list.reduce((s, r) => s + Number(r.guestsCount || 1), 0);
      saveDemo(d);
      return { ok: true };
    }
    return fetchJson(`/api/invitations/${slug}/rsvp`, json(payload), 15000);
  },

  // Authentification
  async login(email, password) {
    if (demo) {
      const d = loadDemo();
      if (email === DEMO_OWNER.email && password === DEMO_OWNER.password) {
        d.session = { email, role: 'owner' }; saveDemo(d);
        return { user: { email, role: 'owner' } };
      }
      if ((d.user && d.user.email === email && password) || (email === DEMO_USER.email && password === DEMO_USER.password)) {
        d.session = { email, role: 'organizer' }; saveDemo(d);
        return { user: { email: d.user?.email || email, role: 'organizer' } };
      }
      throw new Error('E-mail ou mot de passe incorrect (mode démo : demo@inviteme.cc / demo1234).');
    }
    return fetchJson('/api/auth/login', json({ email, password }), 15000);
  },

  async logout() {
    if (demo) { const d = loadDemo(); d.session = null; saveDemo(d); return { ok: true }; }
    return fetchJson('/api/auth/logout', { method: 'POST' }, 8000);
  },

  async me() {
    if (demo) {
      const s = loadDemo().session;
      return s ? { user: { ...s, name: s.email.split('@')[0] } } : { user: null };
    }
    try { return await fetchJson('/api/auth/me', {}, 8000); } catch { return { user: null }; }
  },

  // Tableau de bord organisateur
  async myInvitations() {
    if (demo) return { invitations: loadDemo().invitations.filter((i) => i.paymentStatus === 'paid') };
    return fetchJson('/api/my/invitations', {}, 10000);
  },

  async myRsvps(id) {
    if (demo) {
      const d = loadDemo();
      const inv = d.invitations.find((i) => i.id === id || i.slug === id);
      return { rsvps: d.rsvps[inv?.slug] || [] };
    }
    return fetchJson(`/api/my/invitations/${id}/rsvps`, {}, 10000);
  },

  async updateMyInvitation(id, patch) {
    if (demo) {
      const d = loadDemo();
      const inv = d.invitations.find((i) => i.id === id);
      Object.assign(inv, patch); saveDemo(d); return inv;
    }
    return fetchJson(`/api/my/invitations/${id}`, {
      method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(patch),
    }, 10000);
  },

  async deleteMyInvitation(id) {
    if (demo) {
      const d = loadDemo();
      d.invitations = d.invitations.filter((i) => i.id !== id);
      saveDemo(d); return { ok: true };
    }
    return fetchJson(`/api/my/invitations/${id}`, { method: 'DELETE' }, 10000);
  },

  // Super administrateur
  async adminStats() {
    if (demo) {
      const d = loadDemo();
      const paid = d.invitations.filter((i) => i.paymentStatus === 'paid');
      return {
        kpis: { created: d.invitations.length, paid: paid.length, revenue: paid.reduce((s, i) => s + priceOf(PLANS.find((p) => p.id === i.plan) || PLANS[0]), 0), active: paid.length },
        series: { createdPerDay: [], revenuePerWeek: [], planDistribution: dist(paid) },
        demo: true,
      };
    }
    return fetchJson('/api/admin/stats', {}, 10000);
  },

  async adminInvitations() {
    if (demo) return { invitations: loadDemo().invitations };
    return fetchJson('/api/admin/invitations', {}, 10000);
  },

  async adminUsers() {
    if (demo) {
      const d = loadDemo();
      return { users: d.user ? [{ email: d.user.email, name: d.user.name, role: 'organizer', createdAt: Date.now() }] : [] };
    }
    return fetchJson('/api/admin/users', {}, 10000);
  },

  async adminAction(id, action) {
    if (demo) {
      const d = loadDemo();
      const inv = d.invitations.find((i) => i.id === id);
      if (action === 'delete') d.invitations = d.invitations.filter((i) => i.id !== id);
      else if (inv) inv.suspended = action === 'suspend';
      saveDemo(d); return { ok: true };
    }
    return fetchJson(`/api/admin/invitations/${id}/${action}`, { method: 'POST' }, 10000);
  },

  async adminSetPrices(prices) {
    if (demo) return { ok: true, prices };
    return fetchJson('/api/admin/settings', {
      method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ prices }),
    }, 10000);
  },

  async adminSetThemeEnabled(themeId, enabled) {
    if (demo) return { ok: true };
    return fetchJson('/api/admin/settings', {
      method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ themeEnabled: { [themeId]: enabled } }),
    }, 10000);
  },
};

function dist(list) {
  const out = { base: 0, photo: 0, complet: 0 };
  list.forEach((i) => { if (out[i.plan] !== undefined) out[i.plan]++; });
  return out;
}

function blobToDataUrl(blob) {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(r.result);
    r.onerror = reject;
    r.readAsDataURL(blob);
  });
}

export const DEMO_HINTS = { owner: DEMO_OWNER, user: DEMO_USER };
