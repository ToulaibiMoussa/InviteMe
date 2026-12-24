# Ajouter un thème, une catégorie, une option

Le moteur des pages d'invitation est séparé des thèmes :

- **Moteur** : `src/components/InvitationView.jsx` (bannière, infos,
  compte à rebours, message, galerie, partage, RSVP, ouverture).
  Il ne connaît que les données (`data`), le `theme` et les options
  du forfait. Ne pas y coder de visuel propre à un thème.
- **Registre des thèmes** : `src/config/catalog.js` (`THEMES`,
  `CATEGORIES`, `PLANS`).
- **Ouvertures** : un dossier par thème dans `src/themes/<id>/index.jsx`,
  enregistré dans `src/themes/registry.js` (chargement différé).

## Ajouter un thème

1. Créez `public/themes/<id>.jpg` (1280×720 recommandé) et notez sa
   licence ci-dessous. Licence actuelle des 9 images : **générées pour
   InviteMe** — libres d'usage dans le produit, à remplacer par des
   images libres de droits documentées si besoin.
2. Ajoutez une entrée dans `THEMES` (`catalog.js`) :
   `id`, `category`, `name`, `tagline`, `image`, `imageAlt`, `fonts`
   (display/body), `palette` (`bg`, `ink`, `accent`, `accent2`, `soft`,
   `card`), `motion` (clé de `src/three/ParticleField.jsx`), `layout`
   (`festif` | `editorial` | `centre` | `decale`).
3. Créez `src/themes/<id>/index.jsx` exportant
   `export default function Opening({ data, theme, onOpen })` qui rend
   `<OpeningShell data theme onOpen>{({ opened }) => …}</OpeningShell>`.
   L'ouverture doit être déclenchée au toucher, utilisable au clavier
   (Entrée/Espace) et instantanée sous `prefers-reduced-motion`.
4. Ajoutez une ligne dans `src/themes/registry.js` : `'<id>': lazy(() => import('./<id>/index.jsx'))`.
5. Vérifiez : les 3 forfaits (Base sans photo ni particules ; Avec photo
   + parallaxe ; Complet + galerie 5, particules, célébration), un nom
   très long, une date passée, un message long.

## Ajouter une catégorie

Ajoutez une entrée dans `CATEGORIES` (`catalog.js`) puis des thèmes
avec cette `category`. Le créateur et l'accueil la lisent automatiquement
(`categoriesWithThemes`).

## Ajouter une option de forfait

1. Ajoutez la clé à `options` du forfait concerné (`PLANS`).
2. Activez-la dans le moteur : `const opts = planOptions(planById(planId))`
   puis `opts.has('ma-cle')` autour de l'effet concerné.
3. Si l'option concerne l'envoi de données (photo, galerie…), ajoutez le
   contrôle dans `src/worker/index.js` et l'interface dans `Wizard.jsx`.
4. Ajoutez la mention dans `included`/`excluded` et `LOCK_NOTES`.

## Vérification

```bash
npm run build   # doit passer, 9 chunks d'ouverture générés
```
