// ─────────────────────────────────────────────────────────────────────────────
// Accès au stockage web en mode sûr.
// Dans une iframe tierce (aperçu, intégration), le navigateur peut REFUSER
// l'accès à sessionStorage/localStorage (protection du stockage tiers :
// Edge/Chrome peuvent lever une DOMException « Access is denied »).
// Tous les accès passent donc par ces helpers qui dégradent proprement en
// « stockage indisponible » (valeur null / opération ignorée) au lieu de
// planter l'application dès le premier rendu.
// ─────────────────────────────────────────────────────────────────────────────

function safeGet(storageName, key) {
  try {
    return window[storageName].getItem(key);
  } catch {
    return null;
  }
}

function safeSet(storageName, key, value) {
  try {
    window[storageName].setItem(key, value);
  } catch {
    /* stockage refusé : on continue sans persistance */
  }
}

function safeRemove(storageName, key) {
  try {
    window[storageName].removeItem(key);
  } catch {
    /* ignoré */
  }
}

export const sessionGet = (key) => safeGet('sessionStorage', key);
export const sessionSet = (key, value) => safeSet('sessionStorage', key, value);
export const sessionRemove = (key) => safeRemove('sessionStorage', key);
export const localGet = (key) => safeGet('localStorage', key);
export const localSet = (key, value) => safeSet('localStorage', key, value);
