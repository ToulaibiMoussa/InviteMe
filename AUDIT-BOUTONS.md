# Audit boutons & navigation — InviteMe

Audit réalisé le 2026-12-24 sur la branche `arena/956792ab-inviteme`.
Objectif : **aucun bouton sans destination précise** ; les boutons
d'authentification changent selon l'état de session (connecté / anonyme).

## Règle de routage vérifiée

`App.jsx` → `go(to)` : `pushState` + re-rendu (jamais de rechargement).
Gardes : `/app`, `/admin`, `/connexion` exigent une session ; sans session,
`/app` et `/admin` affichent la page de connexion (pas de page cassée).
`/connexion` quand connecté → redirection `/app` (ou `/admin` pour l'owner).
La session est re-vérifiée (`api.me()`) à chaque changement de chemin.

## En-tête d'accueil (`SiteHeader`, Landing)

| Bouton | Anonyme | Connecté | Statut |
|---|---|---|---|
| Logo « InviteMe » | `/` | `/` | OK |
| Accueil / Comment ça marche / Thèmes / Tarifs | ancres `#accueil`, `#comment-ca-marche`, `#themes`, `#tarifs` | idem | OK |
| « Connexion » / « Se connecter » | `/connexion` | remplacé par « Mon espace » / « Mon tableau de bord » → `/app` | OK (dynamique) |
| « Créer » / « Créer mon invitation » | `/creer` | `/creer` (créer une autre invitation) | OK |

## Pied de page (Landing)

- **Colonne Compte — CORRIGÉ** : avant, « Mon espace » (`/app`) était visible
  même anonyme. Désormais dynamique :
  - anonyme → « Créer mon invitation », « Se connecter »
  - connecté → « Créer mon invitation », « Mon tableau de bord », « Se déconnecter »
- Explorer : ancres de sections + « Créer » / « Se connecter » → OK.
- Légal : `/confidentialite`, `/mentions-legales`, `/conditions` → OK.

## Barre latérale droite organisateur (`OrganizerRail`) — NOUVEAU

Visible uniquement quand `loggedIn` (masquée sous `lg`), à droite, centrée
verticalement : **📊 Tableau de bord** → `/app`, **✨ Nouvelle invitation**
→ `/creer`, **⏻ Déconnexion** → `logout()`.

## Page d'invitation (`/i/:slug`, `SimpleHeader`)

| Bouton | Anonyme | Connecté | Statut |
|---|---|---|---|
| Logo | `/` | `/` | OK |
| « Se connecter » | `/connexion` | remplacé par « Mon espace » → `/app` (ou `/admin` si owner) | OK (dynamique) |
| « Créer mon invitation » | `/creer` | `/creer` | OK |
| « Confirmer ma présence » (héros, barre mobile) | ancre `#inviteme-rsvp` | idem | OK |
| « Ajouter au calendrier » | génère `.ics` local | idem | OK |
| Partage (WhatsApp / Facebook / Telegram / SMS / copie) | ouvre le canal avec le lien | idem | OK |
| « Réessayer » (erreur de chargement) | recharge l'invitation | idem | OK |
| « Créer ma propre invitation » (erreur) | `/` via `go()` (avant : `<a href="/">` rechargement) | CORRIGÉ | OK |

## Créateur (`/creer`, Wizard)

- « ← Retour à l'accueil » → `/` ; navigation d'étapes interne → OK.
- Après paiement : « Copier le lien » (presse-papiers), « Voir la page
  invitée » → `/i/<slug>`, « Aller au tableau de bord » → `/app`
  (le compte est créé par `api.checkout` ; `App` re-vérifie la session).
  ⚠️ À revérifier en production réelle (Worker + SasPay) : cookie de
  session posé par le Worker au moment du paiement.

## Tableau de bord (`/app`, Dashboard)

- **« ← Accueil » — AJOUTÉ** (absent avant).
- « + Nouvelle invitation » → `/creer` ; « Se déconnecter » → `logout()` → `/`.
- Par invitation : « Copier le lien », « Voir la page », afficher les
  confirmations, modifier, supprimer (avec confirmation) → actions réelles.
- Sans invitation : « Créer mon invitation » → `/creer`.

## Administration (`/admin`, Admin)

- « Se déconnecter » → `/` ; actions Suspendre / Réactiver / Supprimer
  (invitations), activation des thèmes → API réelle. Pas de lien « accueil » :
  acceptable (zone owner, accès par `/admin`).

## Connexion (`/connexion`, Auth)

- « ← Accueil » → `/` ; « Créer mon invitation » → `/creer` ;
  soumission → `onLoggedIn` → `/app` (ou `/admin` si owner). OK.

## Points faibles restants (notés, non corrigés ici)

1. **Session après paiement** : dépend du cookie posé par le Worker dans
   `api.checkout` — à tester en staging/production.
2. **Barre latérale organisateur** : masquée sous `lg` (mobile/tablette) ;
   l'accès passe alors par l'en-tête et le pied de page (dynamiques).
3. **Admin sans retour accueil** : volontaire (zone restreinte).
4. **Aucun `href="#"`, aucun `onClick` vide, aucun `alert()`** dans le code.
