# Avancement — refonte des pages d'invitation (9 thèmes)

Mis à jour le 2026-12-24. En cas d'interruption, reprendre depuis ici.

## Moteur (fait)

- [x] Forfaits = listes d'options activables (`options` dans `PLANS`) :
      Base `decor-2d`, Avec photo `+ parallaxe + photo`, Complet
      `+ galerie, particules, celebration`.
- [x] Galerie portée à **5** photos : `catalog.js` (`galerie: 5`),
      `worker/index.js` (`galerie-[0-4]` ×3), `Wizard.jsx` (5 emplacements).
- [x] Registre d'ouvertures `src/themes/registry.js` (code-splitting,
      un chunk par thème), coquille commune `OpeningShell.jsx`
      (tactile + clavier, `prefers-reduced-motion`).
- [x] Gating par options dans `InvitationHero` : photo, parallaxe/Tilt,
      particules, galerie. Ouverture sur la page invitée uniquement
      (aperçu du créateur inchangé).
- [x] Célébration finale (Complet) après confirmation RSVP.
- [x] `formatDateFR` déplacé dans `src/lib/format.js` (aucun cycle d'import).

## Thèmes (ouvertures)

| Thème | Ouverture | Décor / effet signature | État |
|---|---|---|---|
| A1 Solaire coloré | Cadeau qui éclate | Confettis au toucher, ballons | ✅ fait, build OK |
| A2 Nuit dorée | Rideau qui s'ouvre | Poussière d'étoiles scintillante | ✅ fait, build OK |
| A3 Enfant | Porte magique | Porte 3D, personnages | ✅ fait, build OK |
| M1 Romantique | Enveloppe scellée | Sceau de cire, pétales (burst) | ✅ fait, build OK |
| M2 Blanc & or | Portail | Anneaux dorés en 3D | ✅ fait, build OK |
| M3 Moderne épuré | Lignes qui se dessinent | Géométrie SVG, grande typo | ✅ fait, build OK |
| N1 Neige & lumières | Vitre givrée à essuyer | Flocons, guirlandes (fond thème) | ✅ fait, build OK |
| N2 Rouge & or | Boîte à ruban | Ruban qui tombe, lueur bougies | ✅ fait, build OK |
| N3 Enfant | Livre qui s'ouvre | Pages 3D, étoiles | ✅ fait, build OK |

## Reste à faire (limites assumées)

- [ ] Vérification visuelle des 9 ouvertures sur vrai téléphone
      (aucun navigateur headless dans le bac à sable) — à faire sur
      l'aperçu en direct, forfait par forfait.
- [ ] Particules « interactives » au pointeur (le `ParticleField`
      réagit encore à la visibilité, pas au curseur) — amélioration
      prévue du moteur 3D, sans refonte.
- [ ] Galerie 5 photos : à re-tester en staging (Worker déployé).
- [ ] Musique : option déjà prévue (`MUSIC_ENABLED = false`, droits).

## Journal

- 2026-12-24 — Moteur + 9 ouvertures + gating + célébration, build OK.
