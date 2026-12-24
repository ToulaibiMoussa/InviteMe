// ─────────────────────────────────────────────────────────────────────────────
// Registre des ouvertures : ajouter un thème = un dossier dans src/themes/
// + une ligne ici. Le moteur (GuestInvitationPage) reste intact.
// Les ouvertures sont chargées à la demande (code-splitting) : la page
// d'invitation n'embarque que celle du thème choisi.
// ─────────────────────────────────────────────────────────────────────────────
import { lazy } from 'react';

export const OPENINGS = {
  'anniversaire-solaire': lazy(() => import('./a1-solaire/index.jsx')),
  'anniversaire-nuit-doree': lazy(() => import('./a2-nuit-doree/index.jsx')),
  'anniversaire-enfant': lazy(() => import('./a3-enfant/index.jsx')),
  'mariage-romantique': lazy(() => import('./m1-romantique/index.jsx')),
  'mariage-blanc-or': lazy(() => import('./m2-blanc-or/index.jsx')),
  'mariage-moderne': lazy(() => import('./m3-moderne/index.jsx')),
  'noel-neige': lazy(() => import('./n1-neige/index.jsx')),
  'noel-rouge-or': lazy(() => import('./n2-rouge-or/index.jsx')),
  'noel-enfant': lazy(() => import('./n3-enfant/index.jsx')),
};

export const openingFor = (themeId) => OPENINGS[themeId] || null;
