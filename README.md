# InviteMe ✉️

> Plus d'enveloppes d'invitation — des **landing pages** élégantes qui invitent vraiment.

InviteMe génère des pages d'invitation complètes pour **tous les types d'événements** :
mariage, anniversaire, baptême, fiançailles, gala / soirée et événements professionnels.
Le style de la page dépend entièrement du **thème choisi** (couleurs, typographies, décorations animées).

## ✨ Fonctionnalités

- **6 thèmes** : Mariage (ivoire & or), Anniversaire (orange festif), Baptême (bleu pastel),
  Fiançailles (rose romantique), Corporate (bleu nuit), Gala (noir & or)
- **Compte à rebours** en direct
- **RSVP** intégré : confirmation, nombre d'invités, compteur et liste des réponses (localStorage)
- **Programme** en frise chronologique
- **Galerie photos** avec visionneuse plein écran
- **Lieu** : adresse, carte Google Maps intégrée, itinéraire
- **Partage** : WhatsApp, Facebook, X, copie du lien, export calendrier `.ics`
- **Créateur** : formulaire pour publier sa propre landing page (thème, infos, programme, photos)

## 🚀 Lancer en local

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # build de production dans dist/
```

## 🧩 Structure

```
src/
├── data/
│   ├── themes.js        # Définition des 6 thèmes (couleurs, polices, décor)
│   └── demoEvents.js    # Événement de démonstration par thème
├── components/
│   ├── Hero.jsx         # En-tête de l'invitation
│   ├── Countdown.jsx    # Compte à rebours
│   ├── Program.jsx      # Frise du programme
│   ├── Gallery.jsx      # Galerie + lightbox
│   ├── Location.jsx     # Lieu + carte
│   ├── Rsvp.jsx         # Formulaire de confirmation
│   ├── ShareBar.jsx     # Partage social + .ics
│   └── Decorations.jsx  # Confettis, étoiles, cœurs, motifs par thème
└── pages/
    ├── Home.jsx         # Accueil + sélection des thèmes
    ├── LandingPage.jsx  # Page d'invitation complète
    └── Creator.jsx      # Formulaire de création
```

Stack : **Vite + React 18 + Tailwind CSS**.
