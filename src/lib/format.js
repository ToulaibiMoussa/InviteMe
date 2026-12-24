// Formatage partagé (dates françaises) — importé par l'aperçu, le tableau
// de bord et les ouvertures de thèmes, sans cycle d'imports.
export function formatDateFR(dateStr, timeStr) {
  if (!dateStr) return '';
  const d = new Date(dateStr + 'T12:00:00');
  if (Number.isNaN(d.getTime())) return dateStr;
  const label = d.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  return timeStr ? `${label} · ${timeStr}` : label;
}
