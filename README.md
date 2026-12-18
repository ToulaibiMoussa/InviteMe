# InviteMe — inviteme.cc

**Des invitations en ligne qui donnent envie de venir.** Anniversaire, mariage, Noël : le client choisit un tarif et un thème, remplit un formulaire, voit un aperçu gratuit de sa vraie invitation, paie une seule fois (Mobile Money ou carte, via SasPay), puis partage son lien. Les invités ouvrent la page, la regardent, et confirment leur présence — sans jamais donner leur numéro de téléphone.

- Lancement au Sénégal, conception internationale, site en français simple.
- Paiement **par invitation**, pas d'abonnement : Base 1 000 FCFA · Avec photo 2 000 FCFA · Complet 3 500 FCFA (prix modifiables depuis l'administration, sans redéploiement).
- Aucun compte requis pour essayer : le compte (e-mail + mot de passe) est créé **au moment du paiement**.

---

## Stack technique (versions vérifiées le 18/12/2026)

| Élément | Technologie | Version |
|---|---|---|
| Front | React + Vite | React 19.3 · Vite 8.4 |
| Styles | Tailwind CSS v4 (thème surchargé : polices, couleurs, espacements — aucun réglage par défaut) | 4.3 |
| 3D | three.js via React Three Fiber | three 0.187 · R3F 9.8 |
| Animation | Framer Motion | 12.43 |
| Back-end | Worker Cloudflare en JavaScript pur (notre code, zéro dépendance) | — |
| Base de données | Cloudflare D1 (SQLite) | migrations dans `migrations/` |
| Hébergement | Cloudflare Workers (assets statiques + API, même origine) | — |
| Paiement | SasPay — checkout hébergé + webhook signé | API v1 |
| Tâche planifiée | Cron Trigger nocturne (purge des données expirées) | 03:00 UTC |
| Déploiement | Wrangler 4.176 ; dépôt GitHub connecté à Cloudflare (redéploiement automatique à chaque push) | — |

Le projet n'utilise que des niveaux **gratuits** de Cloudflare et reste déployable tel quel sur le plan payant, sans réécriture.

**Sources officielles consultées** (chaque choix important est commenté dans le code avec sa source) :

- SasPay : <https://docs.saspay.me/quickstart> · webhooks · référence API (enveloppe `{success, data}`, checkout hébergé, signature HMAC-SHA256 sur `timestamp.body`, tolérance 5 min, idempotence `Idempotency-Key`)
- Cloudflare : [Workers](https://developers.cloudflare.com/workers/) · [D1](https://developers.cloudflare.com/workers/configuration/d1/) · [Cron Triggers](https://developers.cloudflare.com/workers/configuration/cron-triggers/) · [Turnstile](https://developers.cloudflare.com/turnstile/get-started/server-side-validation/) · [Wrangler](https://developers.cloudflare.com/workers/wrangler/configuration/)
- three.js : <https://threejs.org> (+ documentation React Three Fiber, <https://r3f.docs.pmnd.rs>)
- Anthropic, *Prompting for frontend aesthetics* (Claude Cookbook) : typographie distinctive (jamais Inter/Roboto/Arial), palette cohérente en variables CSS, mouvement orchestré, arrière-plans à couches — appliqué axe par axe dans `src/index.css` et `src/config/catalog.js`
- Google Search Central : [données structurées](https://developers.google.com/search/docs/appearance/structured-data/intro-structured-data) (JSON-LD recommandé, prix visibles = prix balisés), SEO JavaScript (contenu dans le HTML initial), sitemap/robots.txt. Google n'exige rien de spécial pour ses fonctions IA au-delà d'un bon SEO : nous appliquons les bonnes pratiques classiques, **sans astuce**.

---

## Structure du projet

```
InviteMe/
├── index.html                  # Page publique PRÉ-RENDUE (texte complet pour Google/IA sans JS)
│                               # + meta SEO/OG, JSON-LD Service+Offres, polices par thème
├── vite.config.js              # React + Tailwind v4 ; proxy /api → Worker en dev local complet
├── wrangler.jsonc              # Config Cloudflare : Worker, assets, D1, cron, domaine inviteme.cc
├── package.json
├── migrations/
│   └── 0001_init.sql           # Schéma D1 (voir plus bas)
├── public/
│   ├── themes/*.jpg            # 9 arrière-plans de thèmes (générés pour InviteMe, voir « Images »)
│   ├── favicon.svg · robots.txt · sitemap.xml
├── src/
│   ├── main.jsx · App.jsx      # Routage des vues
│   ├── config/catalog.js       # ★ CATALOGUE : catégories, thèmes, tarifs = listes d'options
│   ├── index.css               # Design system (variables, Tailwind @theme, accessibilité)
│   ├── lib/
│   │   ├── api.js              # Client API (+ mode démo local si l'API est injoignable)
│   │   └── images.js           # Compression WebP + limite 1 Mo (navigateur ET serveur)
│   ├── three/
│   │   ├── OpeningCard.jsx     # Hero 3D : invitation qui s'ouvre (React Three Fiber)
│   │   └── ParticleField.jsx   # Particules thématiques légères (1 draw call, pause hors écran)
│   └── components/
│       ├── Landing.jsx         # Bloc 1 — page publique unique défilante
│       ├── Wizard.jsx          # Bloc 4 — création en 5 étapes
│       ├── InvitationView.jsx  # Page invitée + aperçu (univers par thème) + RSVP
│       ├── Dashboard.jsx       # Bloc 2 — espace organisateur
│       ├── Admin.jsx           # Bloc 3 — super administrateur (propriétaire)
│       └── Auth.jsx            # Connexions (organisateur / propriétaire séparée)
└── src/worker/
    └── index.js                # ★ Backend complet : API, SasPay, webhook, RSVP, admin, cron
```

### Routes

| Route | Contenu | Indexation |
|---|---|---|
| `/` | Page publique (accueil, comment ça marche, thèmes, tarifs, politique de données) | ✅ indexée |
| `/creer` | Parcours de création en 5 étapes | noindex |
| `/connexion` | Connexion organisateur | noindex |
| `/app` | Tableau de bord organisateur | noindex |
| `/admin/connexion` · `/admin` | Administration propriétaire | noindex |
| `/i/<slug>` | Page d'invitation d'un client (lien long et aléatoire) | **noindex** (+ `X-Robots-Tag`) |
| `/api/...` | API du Worker | — |

---

## Tarifs et options (architecture obligatoire)

Chaque tarif est une **liste d'options** (`features`) dans `src/config/catalog.js`. Le formulaire, les aperçus et la page invitée lisent cette liste : un champ verrouillé s'affiche grisé avec un message honnête du type *« Disponible avec le tarif Avec photo — 2 000 FCFA »* (aucune fausse urgence). Le serveur revérifie chaque option (refus d'upload photo/galerie si le tarif ne l'inclut pas).

| Option | Base 1 000 | Avec photo 2 000 | Complet 3 500 |
|---|---|---|---|
| Thème au choix + texte personnalisé | ✅ | ✅ | ✅ |
| Photo de la personne fêtée | — | ✅ (1) | ✅ (1) |
| Galerie de photos supplémentaires | — | — | ✅ (jusqu'à 3) |
| Décors animés | standard | standard | renforcés |
| Musique | — | — | 🔒 bientôt (droits) |
| Confirmations de présence | ✅ | ✅ | ✅ |

**Musique** : non livrée dans cette version (droits d'auteur). L'architecture est prête : la constante `MUSIC_ENABLED` (catalogue) et l'option `musique` du tarif Complet sont déjà en place ; le jour où les droits seront réglés, passer l'option à `true` débloque le champ du formulaire, et la page invitée lira le champ `musicUrl` si présent. Aucune réécriture.

**Prix** : valeurs par défaut dans le catalogue, surchargées par la table `settings` de D1. Depuis `/admin`, le propriétaire modifie les trois prix et active/masque les thèmes — effet immédiat, sans déployer.

---

## Ajouter une catégorie ou un thème

1. **Nouveau thème** : déposer l'image de fond dans `public/themes/<id>.jpg`, puis ajouter une entrée dans `THEMES` (`src/config/catalog.js`) avec son univers complet (polices, palette, type de mouvement, disposition). C'est tout : la galerie, le parcours de création, la page invitée et l'administration le lisent automatiquement.
2. **Nouvelle catégorie** (ex. baby shower plus tard) : ajouter un objet dans `CATEGORIES` + ses thèmes ci-dessus. Le formulaire propose déjà « toute autre fête pourra être ajoutée » par construction (les catégories sont des données, pas du code).
3. **Nouvelle option tarifaire** : ajouter la clé dans `features` de chaque plan, puis le champ verrouillé correspondant dans `Wizard.jsx` avec `LOCK_NOTES`.

---

## Les neuf thèmes de lancement

| Catégorie | Thème | Univers |
|---|---|---|
| Anniversaire | Soleil & confettis | Solaire et très coloré, confettis en 3D, police Baloo 2 |
| Anniversaire | Nuit dorée | Étoiles et reflets dorés, Playfair Display italique (sombre) |
| Anniversaire | Douceur d'enfant | Formes douces, animaux, pastel (Baloo 2) |
| Mariage | Jardin romantique | Fleurs fraîches, pétales qui tombent, Cormorant Garamond |
| Mariage | Blanc & or | Soie blanche et ornements dorés, Marcellus |
| Mariage | Lignes modernes | Géométrie épurée ivoire/sauge, Instrument Serif + Archivo |
| Noël | Neige & lumières | Flocons 3D, guirlandes, Mountains of Christmas (sombre) |
| Noël | Rouge & or | Braises et bougies, repas de famille, Playfair Display (sombre) |
| Noël | Étoiles des enfants | Bonhomme de neige et renne, étoiles qui dansent (Baloo 2) |

Chaque thème a sa propre image de fond (jamais un simple aplat), ses polices, sa palette, son mouvement et sa disposition — pas la même mise en page recolorée. Symboles universels (lumière, nuit, nature, fête), aucune dépendance à un pays.

### Images

Les 9 arrière-plans ont été **générés pour InviteMe** (aucune licence tierce à vérifier ; aucune image provenant de Pexels/Pixabay/Unsplash n'est utilisée). Ils sont légers (53–262 Ko). Les photos téléversées par les utilisateurs sont compressées par le site (redimensionnement max 1200 px + WebP, 1 Mo maximum vérifié navigateur **et** serveur) avant stockage.

---

## Base de données D1 — schéma

| Table | Rôle |
|---|---|
| `users` | Comptes organisateurs + propriétaire (`role`). Mots de passe PBKDF2-SHA256, 100 000 itérations, sel unique — jamais en clair. |
| `sessions` | Sessions (jeton aléatoire, seule son empreinte SHA-256 est stockée) |
| `settings` | Prix des tarifs + thèmes activés (modifiés depuis `/admin`) |
| `invitations` | Une invitation : contenu, tarif, thème, statut de paiement, dates, slug public |
| `photos` | Photos téléversées (BLOB ≤ 1 Mo compressé), clés `main`, `galerie-0..2` |
| `rsvps` | Confirmations : nom complet, nombre de personnes, message éventuel. **Aucun téléphone, jamais.** |
| `webhook_events` | Idempotence des webhooks SasPay (par id de transaction) |
| `rate_limits` | Limite de requêtes par IP (fenêtres fixes) |
| `anon_stats` | Statistiques anonymes conservées après suppression (catégorie + tarif uniquement) |

**Durée de vie** : une invitation payée vit jusqu'à la fin de l'événement **+ 7 jours** (`expires_at`). Chaque nuit à 03:00 UTC, le Cron Trigger supprime les invitations expirées (page, informations de l'organisateur, photos, noms des invités) et ne conserve que la ligne `anon_stats`. Les brouillons non payés sont purgés après 30 jours. L'organisateur peut aussi tout supprimer immédiatement depuis son tableau de bord. Après la fête, le tableau de bord affiche le message de fin prévu avec le compte à rebours réel (il diminue chaque jour).

---

## Sécurité (résumé)

- Tout en HTTPS ; cookies `HttpOnly`, `Secure` (en HTTPS), `SameSite=Lax` ; en-têtes de sécurité + CSP.
- Lien d'invitation : slug aléatoire de 22 caractères, impossible à deviner.
- **La page publique ne sert le contenu que si l'invitation est payée**, non suspendue et non expirée ; sinon réponse unique « Cette invitation n'est pas disponible » — le contenu n'est jamais envoyé au navigateur avant paiement.
- Le statut **« payé »** n'est posé que par le webhook SasPay vérifié (HMAC-SHA256 + horodatage ≤ 5 min, corps brut, comparaison à temps constant, idempotence) ou par une vérification serveur auprès de SasPay — jamais depuis le navigateur.
- Confirmations protégées : limite de requêtes par IP côté Worker (D1) + Cloudflare Turnstile (vérification serveur `siteverify`) quand le secret est configuré. Le total des personnes reste une **estimation** déclarative par les invités.
- Administration séparée : `/admin/connexion` n'accepte que le compte propriétaire.
- Aucun numéro de téléphone d'invité n'est demandé, reçu, ni stocké. Le lien `wa.me` ne contient que le numéro de l'organisateur ; l'invité écrit depuis son propre WhatsApp.

---

## Développement local

Prérequis : Node.js 20+ (testé avec Node 22) et un compte Cloudflare pour le déploiement.

```bash
npm install                 # installer les dépendances
npm run build               # build du front (dist/)
npm run db:migrate:local    # appliquer les migrations D1 en local
cp .dev.vars.example .dev.vars   # puis ajuster (paiement simulé en local)
npm run dev:worker          # Worker + API + site sur http://localhost:8787
# OU, pour le front seul avec rechargement rapide (l'API est relayée sur 8787) :
npm run dev                 # Vite sur http://localhost:5173
```

En local, avec `ALLOW_MOCK_PAYMENTS=true` et **sans** clé SasPay, le paiement est simulé (aucun argent ne circule) pour tester tout le parcours. Si l'API est injoignable, le front bascule en « mode démo » local (données temporaires dans le navigateur, toujours signalé à l'écran) — utile pour explorer l'interface sans Worker.

---

## Déploiement sur Cloudflare (Windows inclus)

Le dépôt GitHub doit être connecté à Cloudflare (Workers Builds) : **chaque push redéploie automatiquement**. Une seule préparation manuelle au tout premier déploiement :

### 1. Préparation Windows (PowerShell)

```powershell
# Node.js 20+ doit être installé. Dans le dossier du projet :
npm install
npm run build

# Connexion Cloudflare (ouvre le navigateur)
npx wrangler login

# Créer la base D1 (une seule fois)
npx wrangler d1 create inviteme-db
```

### 2. Renseigner l'identifiant de la base

La commande précédente affiche un `database_id`. Copiez-le dans `wrangler.jsonc`, à la place du placeholder `00000000-...` :

```jsonc
"d1_databases": [{ "binding": "DB", "database_name": "inviteme-db", "database_id": "<VOTRE_ID>", ... }]
```

### 3. Appliquer le schéma et poser les secrets

```powershell
npm run db:migrate                                  # migrations D1 distantes

npx wrangler secret put SASPAY_API_KEY              # clé sk_test_… (sandbox) puis sk_live_…
npx wrangler secret put SASPAY_WEBHOOK_SECRET       # secret de signature du webhook (voir §5)
npx wrangler secret put TURNSTILE_SECRET            # secret Turnstile (widget à créer dans le tableau de bord Cloudflare)
npx wrangler secret put SETUP_TOKEN                 # un secret aléatoire long, juste pour créer le propriétaire
```

Variables **publiques** éventuelles dans `wrangler.jsonc` → `vars` : `TURNSTILE_SITE_KEY` (clé publique du widget Turnstile), `SASPAY_ENV`. **Ne mettez jamais `ALLOW_MOCK_PAYMENTS=true` en production.**

### 4. Créer le compte propriétaire (une seule fois)

```powershell
$env:SETUP_TOKEN = "votre-secret-aleatoire"
Invoke-RestMethod -Method Post -Uri "https://inviteme.cc/api/auth/bootstrap-owner" `
  -Headers @{ "X-Setup-Token" = $env:SETUP_TOKEN } `
  -ContentType "application/json" `
  -Body '{"email":"proprietaire@inviteme.cc","password":"un-mot-de-passe-long-de-12-caracteres-minimum"}'
```

Ensuite, **retirez le secret** : `npx wrangler secret delete SETUP_TOKEN`. Connectez-vous sur `https://inviteme.cc/admin/connexion`.

### 5. Configurer SasPay

1. Dans le tableau de bord SasPay (app.saspay.me), récupérez la clé API (section Développeur) — `sk_test_…` pour tester sur le sandbox (`https://sandbox-api.saspay.me`), `sk_live_…` en production. Le code choisit l'environnement selon le préfixe de la clé.
2. Créez un webhook vers **`https://inviteme.cc/api/webhooks/saspay`**, abonné à **`transaction.success`** (et, si utile, `transaction.failed` / `transaction.cancelled`).
3. **Copiez le `signing_secret` au moment de la création** (il n'est plus jamais affichable) et posez-le via `npx wrangler secret put SASPAY_WEBHOOK_SECRET`.
4. Effectuez un paiement de test en sandbox et vérifiez dans les logs du Worker (`npx wrangler tail`) la réception du webhook.

### 6. Domaine et déploiement automatique

- Le domaine `inviteme.cc` doit être un **zone dans le même compte Cloudflare** (les `routes` personnalisées sont déjà dans `wrangler.jsonc`).
- Connectez le dépôt GitHub à Cloudflare (Workers & Pages → Create → déployer depuis Git) : commande de build `npm run build`, commande de déploiement `npx wrangler deploy`. Chaque `git push` redéploie front + Worker.
- Sans Git : `npm run deploy` depuis Windows déploie manuellement.

### Variables d'environnement récapitulatives

| Nom | Type | Rôle |
|---|---|---|
| `SASPAY_API_KEY` | secret | Clé marchand SasPay (`sk_test_…` sandbox / `sk_live_…` production) |
| `SASPAY_WEBHOOK_SECRET` | secret | Signature HMAC des webhooks SasPay |
| `TURNSTILE_SECRET` | secret | Validation serveur anti-robot |
| `SETUP_TOKEN` | secret (temporaire) | Création unique du compte propriétaire, à supprimer ensuite |
| `TURNSTILE_SITE_KEY` | var publique | Clé publique du widget Turnstile (affichée aux navigateurs) |
| `SASPAY_API_BASE` | var (optionnel) | Forcer l'URL de base SasPay (par défaut déduite du préfixe de clé) |
| `ALLOW_MOCK_PAYMENTS` | var | `true` uniquement en développement local sans clé SasPay |

---

## Performance 3D sur téléphone (mesures appliquées)

Budget visé : Android d'entrée de gamme, page invitée ouverte depuis WhatsApp. Les chiffres « < 100 draw calls », « textures ≤ 2048 px », « pixel ratio ≤ 2 (1 sur petit écran) » proviennent des guides de bonnes pratiques three.js/R3F — la documentation officielle three.js recommande les mêmes gestes (`dispose()`, instancing, plafonnement du pixel ratio, pause hors écran) ; ils sont appliqués et mesurables dans les DevTools (`renderer.info`).

- **Particules en un seul `InstancedMesh`** = 1 draw call pour 55–180 particules selon l'appareil et le tarif ; aucun post-traitement (pas de bloom).
- **Pixel ratio plafonné** : 1–1,5 sur mobile, 1–2 sur desktop ; antialias désactivé pour les particules.
- **Textures ≤ 1024 px** (carte du hero) ; images du site compressées (WebP, ≤ 1200 px).
- **three.js chargé à la demande** (`React.lazy`) : le texte et les images s'affichent sans attendre la 3D (chunk séparé ~920 Ko minifiés, chargé seulement quand une scène est visible).
- **Pause automatique** quand la scène sort de l'écran (`IntersectionObserver` → `frameloop="demand"`), et **respect de `prefers-reduced-motion`** (rendu statique).
- **Libération mémoire explicite** : géométries, matériaux et textures créés impérativement sont `dispose()` au démontage.

## SEO / GEO (dès le départ)

- La page publique est **pré-rendue dans `index.html`** : tout son texte (accroche, étapes, thèmes, tarifs, FAQ, politique de données) est présent avant tout JavaScript — Google et les assistants IA le lisent sans exécuter le JS. React remplace ensuite ce bloc par la version interactive (mêmes textes).
- `title`/description soignés, Open Graph/Twitter, images avec texte alternatif, `sitemap.xml`, `robots.txt`.
- **JSON-LD** `Service` + `OfferCatalog` (les trois tarifs en XOF) + `Organization`/`WebSite`, conforme à Google Search Central (les prix balisés sont ceux affichés sur la page).
- Pages d'invitation privées : `noindex` (meta + en-tête `X-Robots-Tag` côté Worker) et `Disallow` dans robots.txt. Aucune « optimisation IA » spéciale : Google indique qu'un bon SEO classique suffit — c'est ce qui est appliqué.

---

## Données personnelles — politique et vérification juridique

Le pied de page de la page publique contient une politique en français simple, alignée sur la **loi sénégalaise n° 2008-12 du 25 janvier 2008** sur la protection des données à caractère personnel (consentement, durées limitées à la finalité, droits d'accès/rectification/suppression) et les principes de la CDP. **Une vérification juridique complète par un professionnel est conseillée avant le lancement public** (déclarations éventuelles auprès de la CDP, mentions légales, conditions de vente) — voir le rapport de livraison.

## Tests effectués lors de la livraison

Parcours API complet testés en local (Worker + D1 locale) : création de brouillon → refus d'accès public avant paiement → upload photo (et refus galerie hors tarif) → paiement → lecture publique → confirmation RSVP → tableau de bord → bootstrap propriétaire → statistiques admin → modification des prix/thèmes → webhook SasPay signé (signature valide / invalide / horodatage expiré / rejeu idempotent) → purge nocturne d'une invitation expirée (photos et RSVP supprimés, statistique anonyme conservée). Tous verts.

## Points d'attention pour le propriétaire (à vérifier avant lancement)

1. **SasPay** : valider en sandbox le mapping webhook complet (notre code cherche l'invitation via `metadata.invitation_id`, puis l'id de session de checkout, puis le slug dans la description — à confirmer avec un vrai événement `transaction.success`). Vérifier aussi que la redirection `return_url` ramène bien sur le site avec la clé live.
2. **Statut de session SasPay** : la documentation publique ne documente pas clairement un endpoint `GET /checkout-sessions/{id}/` ; le code le tente, puis `GET /payments/{id}/verify/`, et s'en remet surtout au webhook. À confirmer en sandbox.
3. **Juridique** : faire relire la politique de données et les conditions de vente (CDP Sénégal), et décider des mentions légales (éditeur, hébergeur, médiateur).
4. **Turnstile** : créer le widget sur le domaine `inviteme.cc`, poser `TURNSTILE_SITE_KEY` (var) et `TURNSTILE_SECRET` (secret).
5. **Images des thèmes** : générées pour InviteMe — aucune licence tierce. Si vous préférez des photos libres de droits (Pexels/Pixabay/Unsplash), vérifiez chaque licence commerciale et gardez-en la trace avant remplacement.
6. **Musique** : activation future = droits à régler, puis `MUSIC_ENABLED`/`features.musique` à `true` pour le tarif Complet (déjà prévu).
