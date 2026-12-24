// ── InviteMe · Données de démonstration par thème ───────────────────────────

export const DEMO_EVENTS = {
  mariage: {
    themeId: 'mariage',
    title: 'Mariage',
    subtitle: 'Nous nous marions !',
    names: 'Aïcha & Moussa',
    date: '2026-08-15T16:00:00',
    location: 'Jardin des Roses, Thiès',
    address: 'Quartier Randoulène, Thiès, Sénégal',
    mapQuery: 'Thiès, Sénégal',
    message: 'Avec immense joie, nous vous invitons à célébrer avec nous le début de notre nouvelle vie. Votre présence est le plus beau des cadeaux.',
    program: [
      { time: '16:00', title: 'Cérémonie', desc: 'Échange des vœux dans le jardin' },
      { time: '17:30', title: 'Photos de groupe', desc: 'Séance photo avec tous les invités' },
      { time: '19:00', title: 'Réception & dîner', desc: 'Buffet, musique live et danse' },
      { time: '22:00', title: 'Soirée dansante', desc: 'DJ et piste ouverte jusqu\'au bout de la nuit' }
    ],
    gallery: [
      'https://images.unsplash.com/photo-1519741497674-611481863552?w=800&q=80',
      'https://images.unsplash.com/photo-1511285560929-80b456fea0bc?w=800&q=80',
      'https://images.unsplash.com/photo-1465495976277-4387d4b0b4c6?w=800&q=80',
      'https://images.unsplash.com/photo-1522673607200-164d1b6ce486?w=800&q=80',
      'https://images.unsplash.com/photo-1520854221256-17451cc331bf?w=800&q=80',
      'https://images.unsplash.com/photo-1469371670807-013ccf25f16a?w=800&q=80'
    ],
    dressCode: 'Tenue de soirée — couleurs pastel bienvenues',
    contact: '+221 77 000 00 00'
  },
  anniversaire: {
    themeId: 'anniversaire',
    title: 'Anniversaire',
    subtitle: '30 ans, ça se fête !',
    names: 'Fatou fête ses 30 ans',
    date: '2026-07-20T18:00:00',
    location: 'Terrasse Le Baobab, Dakar',
    address: 'Almadies, Dakar, Sénégal',
    mapQuery: 'Almadies, Dakar, Sénégal',
    message: 'Une décennie de plus, une raison de plus de faire la fête ! Rejoins-moi pour une soirée pleine de surprises, de rires et de gâteau.',
    program: [
      { time: '18:00', title: 'Accueil & apéro', desc: 'Cocktails de bienvenue' },
      { time: '19:00', title: 'Discours & surprises', desc: 'Montage photo et messages' },
      { time: '20:00', title: 'Dîner & gâteau', desc: 'Souffler les bougies !' },
      { time: '21:30', title: 'Karaoké & danse', desc: 'Micro ouvert pour les courageux' }
    ],
    gallery: [
      'https://images.unsplash.com/photo-1530103862676-de8c9debad1d?w=800&q=80',
      'https://images.unsplash.com/photo-1464349153735-7db50ed83c84?w=800&q=80',
      'https://images.unsplash.com/photo-1527529482837-4698179dc6ce?w=800&q=80',
      'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=800&q=80',
      'https://images.unsplash.com/photo-1513151233558-d860c5398176?w=800&q=80',
      'https://images.unsplash.com/photo-1478146896981-b80fe463b330?w=800&q=80'
    ],
    dressCode: 'Tenue décontractée chic — sourires obligatoires',
    contact: '+221 77 111 11 11'
  },
  bapteme: {
    themeId: 'bapteme',
    title: 'Baptême',
    subtitle: 'Bienvenue dans la famille',
    names: 'Baptême de Ibrahim',
    date: '2026-09-05T11:00:00',
    location: 'Maison familiale, Mbour',
    address: 'Quartier Darou Salam, Mbour, Sénégal',
    mapQuery: 'Mbour, Sénégal',
    message: 'Notre petit Ibrahim reçoit le sacrement du baptême. Entouré de sa famille et de ses proches, il commence son chemin de foi.',
    program: [
      { time: '11:00', title: 'Cérémonie du baptême', desc: 'À l\'église paroissiale' },
      { time: '12:30', title: 'Photos de famille', desc: 'Souvenirs avec bébé' },
      { time: '13:00', title: 'Repas convivial', desc: 'Déjeuner en famille' },
      { time: '15:00', title: 'Café & douceurs', desc: 'Gâteau de baptême' }
    ],
    gallery: [
      'https://images.unsplash.com/photo-1519689680058-324335c77eba?w=800&q=80',
      'https://images.unsplash.com/photo-1492725764893-90b379c2b6e7?w=800&q=80',
      'https://images.unsplash.com/photo-1555252333-9f8e92e65df9?w=800&q=80',
      'https://images.unsplash.com/photo-1602052577122-f73b9710adba?w=800&q=80',
      'https://images.unsplash.com/photo-1519340241574-2cec6aef0c01?w=800&q=80',
      'https://images.unsplash.com/photo-1476703993599-0035a21b17a9?w=800&q=80'
    ],
    dressCode: 'Tenue claire et élégante',
    contact: '+221 77 222 22 22'
  },
  fiancailles: {
    themeId: 'fiancailles',
    title: 'Fiançailles',
    subtitle: 'Elle a dit oui !',
    names: 'Mariam & Cheikh',
    date: '2026-10-10T17:00:00',
    location: 'Salle des Fêtes, Rufisque',
    address: 'Centre-ville, Rufisque, Sénégal',
    mapQuery: 'Rufisque, Sénégal',
    message: 'Deux cœurs, une promesse. Nous célébrons nos fiançailles entourés de ceux que nous aimons. La grande aventure commence !',
    program: [
      { time: '17:00', title: 'Accueil des invités', desc: 'Thé et petits fours' },
      { time: '18:00', title: 'Cérémonie des fiançailles', desc: 'Échange des bagues' },
      { time: '19:00', title: 'Dîner', desc: 'Menu festif' },
      { time: '21:00', title: 'Danse & célébration', desc: 'Ouverture du bal' }
    ],
    gallery: [
      'https://images.unsplash.com/photo-1515934751635-c81c6bc9a2d8?w=800&q=80',
      'https://images.unsplash.com/photo-1529636798458-92182e662485?w=800&q=80',
      'https://images.unsplash.com/photo-1523438885200-e635ba2c371e?w=800&q=80',
      'https://images.unsplash.com/photo-1511285560929-80b456fea0bc?w=800&q=80',
      'https://images.unsplash.com/photo-1465495976277-4387d4b0b4c6?w=800&q=80',
      'https://images.unsplash.com/photo-1522673607200-164d1b6ce486?w=800&q=80'
    ],
    dressCode: 'Tenue élégante — rose et or bienvenus',
    contact: '+221 77 333 33 33'
  },
  corporate: {
    themeId: 'corporate',
    title: 'Événement pro',
    subtitle: 'Lancement produit 2026',
    names: 'TechSummit Dakar',
    date: '2026-11-18T09:00:00',
    location: 'King Fahd Palace, Dakar',
    address: 'Corniche Ouest, Dakar, Sénégal',
    mapQuery: 'King Fahd Palace, Dakar, Sénégal',
    message: 'Rejoignez les leaders de la tech africaine pour une journée de conférences, de networking et de démonstrations exclusives.',
    program: [
      { time: '09:00', title: 'Ouverture & keynote', desc: 'Vision 2030 par le CEO' },
      { time: '11:00', title: 'Panels & ateliers', desc: 'IA, Fintech, EdTech' },
      { time: '14:00', title: 'Démonstrations live', desc: 'Nouveautés produits' },
      { time: '17:00', title: 'Networking & cocktail', desc: 'Rencontres B2B' }
    ],
    gallery: [
      'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800&q=80',
      'https://images.unsplash.com/photo-1505373877841-8d25f7d46678?w=800&q=80',
      'https://images.unsplash.com/photo-1587825140708-dfaf72ae4b04?w=800&q=80',
      'https://images.unsplash.com/photo-1559223607-a43c990c692c?w=800&q=80',
      'https://images.unsplash.com/photo-1515187029135-18ee286d815b?w=800&q=80',
      'https://images.unsplash.com/photo-1523580494863-6f3031224c94?w=800&q=80'
    ],
    dressCode: 'Business casual',
    contact: 'contact@techsummit.sn'
  },
  gala: {
    themeId: 'gala',
    title: 'Gala / Soirée',
    subtitle: 'Une nuit d\'exception',
    names: 'Gala de Charité 2026',
    date: '2026-12-12T20:00:00',
    location: 'Hôtel Terrou Bi, Dakar',
    address: 'Corniche Est, Dakar, Sénégal',
    mapQuery: 'Terrou Bi, Dakar, Sénégal',
    message: 'Une soirée caritative glamour au profit de l\'éducation des jeunes filles. Dîner gastronomique, ventes aux enchères et spectacle live.',
    program: [
      { time: '20:00', title: 'Tapis rouge', desc: 'Accueil & photos' },
      { time: '21:00', title: 'Dîner gastronomique', desc: 'Menu du chef étoilé' },
      { time: '22:30', title: 'Vente aux enchères', desc: 'Pièces d\'art exclusives' },
      { time: '23:30', title: 'Spectacle & after', desc: 'Concert live' }
    ],
    gallery: [
      'https://images.unsplash.com/photo-1519167758481-83f550bb49b3?w=800&q=80',
      'https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?w=800&q=80',
      'https://images.unsplash.com/photo-1478146896981-b80fe463b330?w=800&q=80',
      'https://images.unsplash.com/photo-1519671482749-fd09be7ccebf?w=800&q=80',
      'https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?w=800&q=80',
      'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=800&q=80'
    ],
    dressCode: 'Black tie — smoking & robe de soirée',
    contact: '+221 77 444 44 44'
  }
}
