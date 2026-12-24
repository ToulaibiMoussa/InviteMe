// ── InviteMe · Système de thèmes ─────────────────────────────────────────────
// Chaque thème définit entièrement le look d'une landing page d'invitation.
// Le style dépend du thème choisi (comme demandé).

export const THEMES = {
  mariage: {
    id: 'mariage',
    label: 'Mariage',
    tagline: 'Élégance intemporelle',
    description: 'Ivoire, or et typographie raffinée pour le plus beau jour.',
    colors: {
      bg: '#FDFBF7',
      bgAlt: '#F7F2E7',
      primary: '#B08D4F',
      primaryDark: '#8A6D3B',
      accent: '#C9A96A',
      text: '#2C2418',
      textSoft: '#6B5D45',
      card: '#FFFFFF',
      border: '#E8DCC3',
      heroGradient: 'linear-gradient(160deg, #FDFBF7 0%, #F7F2E7 45%, #EFE6D2 100%)',
      heroText: '#2C2418',
      heroSub: '#6B5D45',
      badge: '#F3EAD3'
    },
    fonts: { heading: 'Playfair Display', body: 'Inter', script: 'Great Vibes' },
    heroStyle: 'classic',
    decoration: 'floral',
    emoji: '💍',
    icon: '💍'
  },
  anniversaire: {
    id: 'anniversaire',
    label: 'Anniversaire',
    tagline: 'Fête & couleurs',
    description: 'Énergie, confettis et bonne humeur pour souffler les bougies.',
    colors: {
      bg: '#FFF7ED',
      bgAlt: '#FFEDD5',
      primary: '#EA580C',
      primaryDark: '#C2410C',
      accent: '#F59E0B',
      text: '#431407',
      textSoft: '#9A3412',
      card: '#FFFFFF',
      border: '#FED7AA',
      heroGradient: 'linear-gradient(160deg, #FFF7ED 0%, #FFEDD5 50%, #FDE68A 100%)',
      heroText: '#431407',
      heroSub: '#9A3412',
      badge: '#FFEDD5'
    },
    fonts: { heading: 'Poppins', body: 'Inter', script: 'Great Vibes' },
    heroStyle: 'fun',
    decoration: 'confetti',
    emoji: '🎂',
    icon: '🎉'
  },
  bapteme: {
    id: 'bapteme',
    label: 'Baptême',
    tagline: 'Douceur & lumière',
    description: 'Pastels tendres et blanc pur pour accueillir bébé.',
    colors: {
      bg: '#FDFEFF',
      bgAlt: '#F0F9FF',
      primary: '#7DD3FC',
      primaryDark: '#0284C7',
      accent: '#FDE68A',
      text: '#0C4A6E',
      textSoft: '#0369A1',
      card: '#FFFFFF',
      border: '#E0F2FE',
      heroGradient: 'linear-gradient(160deg, #FDFEFF 0%, #F0F9FF 50%, #E0F2FE 100%)',
      heroText: '#0C4A6E',
      heroSub: '#0369A1',
      badge: '#E0F2FE'
    },
    fonts: { heading: 'Playfair Display', body: 'Inter', script: 'Great Vibes' },
    heroStyle: 'soft',
    decoration: 'stars',
    emoji: '👶',
    icon: '🕊️'
  },
  fiancailles: {
    id: 'fiancailles',
    label: 'Fiançailles',
    tagline: 'Romantique & rose',
    description: 'Rose poudré et romantisme pour célébrer le oui.',
    colors: {
      bg: '#FFF1F2',
      bgAlt: '#FFE4E6',
      primary: '#E11D48',
      primaryDark: '#BE123C',
      accent: '#FB7185',
      text: '#4C0519',
      textSoft: '#9F1239',
      card: '#FFFFFF',
      border: '#FECDD3',
      heroGradient: 'linear-gradient(160deg, #FFF1F2 0%, #FFE4E6 50%, #FECDD3 100%)',
      heroText: '#4C0519',
      heroSub: '#9F1239',
      badge: '#FFE4E6'
    },
    fonts: { heading: 'Playfair Display', body: 'Inter', script: 'Great Vibes' },
    heroStyle: 'romantic',
    decoration: 'hearts',
    emoji: '💎',
    icon: '💕'
  },
  corporate: {
    id: 'corporate',
    label: 'Événement pro',
    tagline: 'Professionnel & net',
    description: 'Bleu nuit et gris ardoise pour conférences et lancements.',
    colors: {
      bg: '#F8FAFC',
      bgAlt: '#F1F5F9',
      primary: '#1E40AF',
      primaryDark: '#1E3A8A',
      accent: '#38BDF8',
      text: '#0F172A',
      textSoft: '#475569',
      card: '#FFFFFF',
      border: '#E2E8F0',
      heroGradient: 'linear-gradient(160deg, #0F172A 0%, #1E3A8A 60%, #1E40AF 100%)',
      heroText: '#F8FAFC',
      heroSub: '#CBD5E1',
      badge: '#E2E8F0'
    },
    fonts: { heading: 'Poppins', body: 'Inter', script: 'Inter' },
    heroStyle: 'dark',
    decoration: 'grid',
    emoji: '💼',
    icon: '🚀'
  },
  gala: {
    id: 'gala',
    label: 'Gala / Soirée',
    tagline: 'Noir & or, luxe',
    description: 'Noir profond et doré pour une soirée d\'exception.',
    colors: {
      bg: '#0A0A0A',
      bgAlt: '#171717',
      primary: '#D4AF37',
      primaryDark: '#B8962E',
      accent: '#F5D67B',
      text: '#FAFAF9',
      textSoft: '#A8A29E',
      card: '#1C1C1C',
      border: '#333333',
      heroGradient: 'linear-gradient(160deg, #0A0A0A 0%, #1C1C1C 55%, #292524 100%)',
      heroText: '#FAFAF9',
      heroSub: '#D6D3D1',
      badge: '#292524'
    },
    fonts: { heading: 'Playfair Display', body: 'Inter', script: 'Great Vibes' },
    heroStyle: 'luxury',
    decoration: 'sparkles',
    emoji: '🥂',
    icon: '✨'
  }
}

export const THEME_LIST = Object.values(THEMES)
