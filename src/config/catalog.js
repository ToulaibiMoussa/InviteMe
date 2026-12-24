// ─────────────────────────────────────────────────────────────────────────────
// CATALOGUE InviteMe — source de vérité unique du front.
// Chaque tarif est une LISTE D'OPTIONS (features) : le formulaire, les thèmes
// et la page d'invitation lisent ces options et n'affichent/activent que ce qui
// est débloqué (architecture obligatoire du cahier des charges).
// Ajouter une catégorie ou un thème = ajouter une entrée ci-dessous + une image
// de fond dans public/themes/. Aucun autre code à toucher.
// Les PRIX par défaut vivent ici ; ils sont surchargés par la base D1
// (table settings) modifiée depuis la page super administrateur — l'API
// /api/config renvoie les prix à jour.
// ─────────────────────────────────────────────────────────────────────────────

// Musique : NON livrée dans cette version (droits d'auteur). L'architecture est
// prête : poser cette option à `true` pour le tarif Complet débloque le champ
// du formulaire et la lecture sur la page d'invitation, sans autre changement.
export const MUSIC_ENABLED = false;

// ── Catégories (extensibles : ajouter un objet = nouvelle fête au catalogue) ─
export const CATEGORIES = [
  { id: 'anniversaire', name: 'Anniversaire', glyph: '✦', tagline: 'Souffler les bougies, grand comme on veut.' },
  { id: 'mariage', name: 'Mariage', glyph: '❀', tagline: 'Le plus beau jour, annoncé avec douceur.' },
  { id: 'noel', name: 'Noël', glyph: '✶', tagline: 'La magie des fêtes, sous la neige ou au coin du feu.' },
];

// ── Thèmes ────────────────────────────────────────────────────────────────────
// Chaque thème a son propre univers complet : image de fond (générée pour
// InviteMe, voir README « Images »), police distinctive, palette, type de
// mouvement décoratif et disposition différente — jamais la même mise en page
// recolorée (guide Anthropic, Claude Cookbook « Prompting for frontend
// aesthetics » : typographie, couleur, mouvement et arrière-plans travaillés
// axe par axe, sans les défauts « fait par IA »).
export const THEMES = [
  {
    id: 'anniversaire-solaire',
    category: 'anniversaire',
    name: 'Soleil & confettis',
    tagline: 'Solaire, très coloré : confettis et lumières de fête.',
    image: '/themes/anniversaire-solaire.jpg',
    imageAlt: 'Fond d’invitation d’anniversaire ensoleillé avec confettis colorés, ballons et guirlande lumineuse',
    fonts: { display: "'Baloo 2', cursive", body: "'Nunito', sans-serif" },
    palette: { bg: '#fff3df', ink: '#3a2410', accent: '#e4572e', accent2: '#177e70', soft: '#ffd9a8', card: 'rgba(255,250,240,0.92)' },
    motion: 'confettis',
    layout: 'festif',
  },
  {
    id: 'anniversaire-nuit-doree',
    category: 'anniversaire',
    name: 'Nuit dorée',
    tagline: 'Élégant : étoiles et reflets dorés dans la nuit.',
    image: '/themes/anniversaire-nuit-doree.jpg',
    imageAlt: 'Fond d’invitation d’anniversaire nuit dorée avec étoiles scintillantes et reflets dorés',
    fonts: { display: "'Playfair Display', serif", body: "'Jost', sans-serif" },
    palette: { bg: '#0d1526', ink: '#f7ecd2', accent: '#d9a441', accent2: '#ffe9b8', soft: '#233453', card: 'rgba(13,21,38,0.82)' },
    motion: 'etoiles',
    layout: 'editorial',
  },
  {
    id: 'anniversaire-enfant',
    category: 'anniversaire',
    name: 'Douceur d’enfant',
    tagline: 'Formes douces et petits animaux qui bougent.',
    image: '/themes/anniversaire-enfant.jpg',
    imageAlt: 'Fond d’anniversaire pour enfant avec formes douces, animaux mignons, étoiles et nuages pastel',
    fonts: { display: "'Baloo 2', cursive", body: "'Nunito', sans-serif" },
    palette: { bg: '#fdf0e4', ink: '#4a2f4f', accent: '#ff7d6b', accent2: '#3fa796', soft: '#ffe3c2', card: 'rgba(255,251,245,0.94)' },
    motion: 'doux',
    layout: 'festif',
  },
  {
    id: 'mariage-romantique',
    category: 'mariage',
    name: 'Jardin romantique',
    tagline: 'Des fleurs fraîches et des pétales qui tombent.',
    image: '/themes/mariage-romantique.jpg',
    imageAlt: 'Fond de mariage romantique bordé de pivoines et roses pastel, pétales flottants',
    fonts: { display: "'Cormorant Garamond', serif", body: "'Jost', sans-serif" },
    palette: { bg: '#fdf6f1', ink: '#5b3a3a', accent: '#c4767f', accent2: '#8a9a5b', soft: '#f6ddd8', card: 'rgba(255,252,248,0.94)' },
    motion: 'petales',
    layout: 'editorial',
  },
  {
    id: 'mariage-blanc-or',
    category: 'mariage',
    name: 'Blanc & or',
    tagline: 'Classique et lumineux : soie blanche, ornements dorés.',
    image: '/themes/mariage-blanc-or.jpg',
    imageAlt: 'Fond de mariage blanc et or, soie lumineuse et reflets dorés de bougies',
    fonts: { display: "'Marcellus', serif", body: "'Jost', sans-serif" },
    palette: { bg: '#fbf7ee', ink: '#4c3f22', accent: '#b08a2e', accent2: '#8a6d1d', soft: '#efe3c4', card: 'rgba(255,253,247,0.95)' },
    motion: 'lueur',
    layout: 'centre',
  },
  {
    id: 'mariage-moderne',
    category: 'mariage',
    name: 'Lignes modernes',
    tagline: 'Épuré et géométrique, calme et contemporain.',
    image: '/themes/mariage-moderne.jpg',
    imageAlt: 'Fond de mariage moderne et épuré, lignes fines géométriques sur fond ivoire et sauge',
    fonts: { display: "'Instrument Serif', serif", body: "'Archivo', sans-serif" },
    palette: { bg: '#f4f2ec', ink: '#2b2f2a', accent: '#5f7052', accent2: '#b08a2e', soft: '#e3e6da', card: 'rgba(250,249,245,0.95)' },
    motion: 'lignes',
    layout: 'decale',
  },
  {
    id: 'noel-neige',
    category: 'noel',
    name: 'Neige & lumières',
    tagline: 'Flocons qui tombent et guirlandes scintillantes.',
    image: '/themes/noel-neige.jpg',
    imageAlt: 'Fond de Noël nocturne sous la neige, branches de sapin enneigées et guirlandes lumineuses',
    fonts: { display: "'Mountains of Christmas', cursive", body: "'Nunito', sans-serif" },
    palette: { bg: '#101d33', ink: '#eef4ff', accent: '#e8b64c', accent2: '#7fc4e8', soft: '#22395c', card: 'rgba(16,29,51,0.85)' },
    motion: 'neige',
    layout: 'editorial',
  },
  {
    id: 'noel-rouge-or',
    category: 'noel',
    name: 'Rouge & or',
    tagline: 'Chaleureux, comme un repas de famille au coin du feu.',
    image: '/themes/noel-rouge-or.jpg',
    imageAlt: 'Fond de Noël rouge et or chaleureux, bougies, guirlande de sapin et boules dorées',
    fonts: { display: "'Playfair Display', serif", body: "'Nunito', sans-serif" },
    palette: { bg: '#2a0f12', ink: '#fbeedd', accent: '#d9a441', accent2: '#e4572e', soft: '#4a1a20', card: 'rgba(42,15,18,0.86)' },
    motion: 'braises',
    layout: 'festif',
  },
  {
    id: 'noel-enfant',
    category: 'noel',
    name: 'Étoiles des enfants',
    tagline: 'Bonhomme de neige, petit renne et étoiles qui dansent.',
    image: '/themes/noel-enfant.jpg',
    imageAlt: 'Fond de Noël pour enfants avec bonhomme de neige souriant, petit renne, étoiles et cadeaux',
    fonts: { display: "'Baloo 2', cursive", body: "'Nunito', sans-serif" },
    palette: { bg: '#123a4d', ink: '#fdf3e0', accent: '#f2c14e', accent2: '#ff8a70', soft: '#1d5468', card: 'rgba(18,58,77,0.85)' },
    motion: 'jouet',
    layout: 'festif',
  },
];

export const themeById = (id) => THEMES.find((t) => t.id === id) || THEMES[0];
export const themesOfCategory = (catId) => THEMES.filter((t) => t.category === catId);

// ── Tarifs : chaque tarif = liste d'options ──────────────────────────────────
// features (contrôle serveur, envoi des photos) :
//   theme            : un thème au choix (tous les tarifs)
//   texte            : message personnalisé (tous les tarifs)
//   photo            : nombre de photos de la personne fêtée (0 / 1)
//   galerie          : photos supplémentaires (0 / 5)
//   musique          : false tant que MUSIC_ENABLED=false (droits d'auteur) ;
//                      l'option « Complet » l'activera sans refonte
//   decors           : 'standard' | 'renforces'
//   confirmations    : confirmations de présence des invités (tous les tarifs)
// options (rendu client, pilotent les effets de la landing générée) :
//   decor-2d : décor animé 2D (tous les tarifs)
//   parallaxe : parallaxe du héros + tilt 3D de la photo (photo et complet)
//   particules : scène 3D (three.js) + particules (complet)
//   celebration : animation finale après confirmation RSVP (complet)
export const PLANS = [
  {
    id: 'base',
    name: 'Base',
    defaultPrice: 1000,
    tagline: 'L’essentiel, simple et beau.',
    highlight: false,
    features: {
      theme: true,
      texte: true,
      photo: 0,
      galerie: 0,
      musique: false,
      decors: 'standard',
      confirmations: true,
    },
    options: ['decor-2d', 'confirmations'],
    included: ['Un thème au choix parmi les 9', 'Votre texte personnalisé', 'Page d’invitation avec lien à partager', 'Confirmations de présence des invités'],
    excluded: ['Photo de la personne fêtée', 'Galerie de photos', 'Musique (bientôt)'],
  },
  {
    id: 'photo',
    name: 'Avec photo',
    defaultPrice: 2000,
    tagline: 'Votre visage à l’honneur.',
    highlight: true,
    features: {
      theme: true,
      texte: true,
      photo: 1,
      galerie: 0,
      musique: false,
      decors: 'standard',
      confirmations: true,
    },
    options: ['decor-2d', 'parallaxe', 'photo', 'confirmations'],
    included: ['Tout le tarif Base', 'La photo de la personne fêtée sur la page'],
    excluded: ['Galerie de photos supplémentaires', 'Musique (bientôt)'],
  },
  {
    id: 'complet',
    name: 'Complet',
    defaultPrice: 3500,
    tagline: 'Toutes les options premium.',
    highlight: false,
    features: {
      theme: true,
      texte: true,
      photo: 1,
      galerie: 5,
      musique: MUSIC_ENABLED, // ← s'activera ici plus tard, sans réécriture
      decors: 'renforces',
      confirmations: true,
    },
    options: ['decor-2d', 'parallaxe', 'photo', 'galerie', 'particules', 'celebration', 'confirmations'],
    included: ['Tout le tarif Avec photo', 'Galerie : jusqu’à 5 photos supplémentaires', 'Décors animés renforcés'],
    excluded: ['Musique : bientôt disponible (droits en cours)'],
  },
];

// Options activées par un tarif (rendu client) ; [] si tarif inconnu.
export const planOptions = (plan) => new Set(plan?.options || []);

export const planById = (id, prices) =>
  PLANS.find((p) => p.id === id) || PLANS[0];

export const priceOf = (plan, prices) =>
  prices && typeof prices[plan.id] === 'number' ? prices[plan.id] : plan.defaultPrice;

export const formatFCFA = (n) =>
  new Intl.NumberFormat('fr-FR').format(Number(n) || 0).replace(/[\u202f\u00a0]/g, ' ') + ' FCFA';

// Libellés honnêtes des options verrouillées (« disponible avec le tarif… »).
// Aucune fausse urgence, aucune pression : juste l'information.
export const LOCK_NOTES = {
  photo: (prices) =>
    `Disponible avec le tarif Avec photo — ${formatFCFA(priceOf(PLANS[1], prices))}.`,
  galerie: (prices) =>
    `Disponible avec le tarif Complet — ${formatFCFA(priceOf(PLANS[2], prices))}.`,
  musique: () =>
    'La musique arrivera bientôt dans le tarif Complet (droits en cours de règlement).',
};

export const categoriesWithThemes = () =>
  CATEGORIES.map((c) => ({ ...c, themes: themesOfCategory(c.id) }));
