// ─────────────────────────────────────────────────────────────────────────────
// Pages légales publiques : politique de confidentialité, mentions légales et
// conditions d'utilisation. Textes rédigés en français simple, conformes à la
// loi sénégalaise n° 2008-12 du 25 janvier 2008 sur les données personnelles
// (Commission de protection des données personnelles — CDP).
//
// IMPORTANT (transparence) : ces pages décrivent fidèlement le fonctionnement
// réel du service (données collectées, durées, purge automatique, paiement
// SasPay, hébergement Cloudflare). Elles ne remplacent pas une vérification
// juridique professionnelle, recommandée avant le lancement public —
// mention portée dans chaque page.
//
// Mise à jour des textes : modifier ce fichier, puis dater la nouvelle
// version (« Dernière mise à jour » ci-dessous). Les coordonnées de contact
// utilisent contact@inviteme.cc : créer/vérifier cette boîte avant lancement.
// ─────────────────────────────────────────────────────────────────────────────
import { motion } from 'framer-motion';

const UPDATED = '18 décembre 2026';
const CONTACT = 'contact@inviteme.cc';

function H2({ id, children }) {
  return (
    <h2 id={id} className="mt-10 scroll-mt-24 font-display text-[clamp(1.45rem,4.5vw,1.9rem)] font-bold leading-snug text-encre">
      {children}
    </h2>
  );
}

function P({ children }) {
  return <p className="mt-3 text-[clamp(0.9375rem,2.75vw,1.0625rem)] leading-[1.75] text-encre/85 sm:text-[clamp(0.9375rem,2.75vw,1rem)]">{children}</p>;
}

function UL({ children }) {
  return <ul className="mt-3 list-disc space-y-1.5 pl-6 text-[clamp(0.9375rem,2.75vw,1.0625rem)] leading-relaxed text-encre/85 marker:text-or sm:text-[clamp(0.9375rem,2.75vw,1rem)]">{children}</ul>;
}

function LegalShell({ go, kicker, title, intro, sommaire, children }) {
  return (
    <div className="texture-papier min-h-screen overflow-x-clip bg-papier text-encre antialiased">
      {/* Barre supérieure simple : retour à l'accueil, sans navigation cassée */}
      <header className="mx-auto flex max-w-3xl items-center justify-between gap-[clamp(0.75rem,3vw,1rem)] px-[clamp(1rem,4vw,1.5rem)] pt-[clamp(1rem,4vw,1.25rem)]">
        <button onClick={() => go('/')} className="flex items-center gap-2 font-display text-[clamp(1.25rem,4vw,1.4rem)] font-black" aria-label="InviteMe — retour à l'accueil">
          <span className="grid h-8 w-8 place-items-center rounded-full bg-encre text-papier" aria-hidden="true">
            <span className="font-display text-[clamp(0.75rem,2.5vw,0.8125rem)] font-black italic text-or">i</span>
          </span>
          Invite<span className="-ml-1 italic text-corail">Me</span>
        </button>
        <button onClick={() => go('/')} className="inline-flex min-h-[44px] items-center rounded-lg border border-encre/30 px-[clamp(0.75rem,2vw,0.875rem)] py-[clamp(0.375rem,1.25vw,0.5rem)] text-[clamp(0.875rem,2.75vw,0.9375rem)] font-bold transition hover:bg-encre hover:text-papier">
          ← Accueil
        </button>
      </header>

      <main className="mx-auto max-w-3xl px-4 pb-20 pt-10 sm:px-6 sm:pt-14">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}>
          <p className="text-[clamp(0.75rem,2.5vw,0.8125rem)] font-black uppercase tracking-[0.28em] text-corail">{kicker}</p>
          <h1 className="mt-3 font-display text-[clamp(2rem,8vw,3.1rem)] font-black leading-[1.08]">{title}</h1>
          <p className="mt-3 text-[clamp(0.875rem,2.75vw,0.9375rem)] font-semibold text-encre-soft">Dernière mise à jour : {UPDATED}</p>
          <p className="mt-5 text-[clamp(0.9375rem,2.75vw,1.0625rem)] leading-[1.75] text-encre/85 sm:text-[clamp(0.9375rem,2.75vw,1rem)]">{intro}</p>
        </motion.div>

        <nav className="mt-8 rounded-2xl border border-ligne bg-creme p-5 shadow-[0_12px_32px_rgba(35,32,28,0.06)]" aria-label="Sommaire">
          <p className="text-[clamp(0.75rem,2.5vw,0.8125rem)] font-black uppercase tracking-[0.24em] text-encre-soft">Sommaire</p>
          <ol className="mt-3 grid gap-2 sm:grid-cols-2">
            {sommaire.map((s, i) => (
              <li key={s.id}>
                <a href={`#${s.id}`} className="group flex items-baseline gap-2 text-[clamp(0.9375rem,2.75vw,1.0625rem)] font-semibold text-encre transition hover:text-corail">
                  <span className="font-display text-[clamp(0.875rem,2.75vw,0.9375rem)] font-bold italic text-or">{String(i + 1).padStart(2, '0')}</span>
                  <span className="underline-offset-4 group-hover:underline">{s.label}</span>
                </a>
              </li>
            ))}
          </ol>
        </nav>

        {children}

        <div className="mt-14 rounded-2xl border border-or/50 bg-creme p-5 text-[clamp(0.875rem,2.75vw,0.9375rem)] leading-relaxed text-encre-soft">
          Ces textes sont rédigés en langage simple pour être compris par toutes et tous. Ils décrivent le
          fonctionnement réel d’InviteMe. Une vérification juridique complète est en cours avant le lancement
          public ; en cas d’écart entre une version antérieure et ce texte, la version affichée ici fait foi.
          Questions : <a className="font-bold text-corail underline-offset-4 hover:underline" href={`mailto:${CONTACT}`}>{CONTACT}</a>.
        </div>
      </main>

      <footer className="border-t border-encre/10">
        <div className="mx-auto flex max-w-3xl flex-col items-center gap-3 px-4 py-8 text-center sm:px-6">
          <nav className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-[clamp(0.875rem,2.75vw,0.9375rem)] font-bold" aria-label="Pages légales">
            <button onClick={() => go('/confidentialite')} className="text-encre-soft transition hover:text-corail">Confidentialité</button>
            <button onClick={() => go('/mentions-legales')} className="text-encre-soft transition hover:text-corail">Mentions légales</button>
            <button onClick={() => go('/conditions')} className="text-encre-soft transition hover:text-corail">Conditions d’utilisation</button>
            <button onClick={() => go('/')} className="text-encre-soft transition hover:text-corail">Accueil</button>
          </nav>
          <p className="text-[clamp(0.75rem,2.5vw,0.8125rem)] text-encre-soft/80">© {new Date().getFullYear()} InviteMe — inviteme.cc · Paiement sécurisé par SasPay</p>
        </div>
      </footer>
    </div>
  );
}

// ── Politique de confidentialité ─────────────────────────────────────────────
export function ConfidentialitePage({ go }) {
  return (
    <LegalShell
      go={go}
      kicker="Données personnelles"
      title="Politique de confidentialité"
      intro="InviteMe crée des invitations en ligne pour les anniversaires, les mariages et Noël. Cette page explique, en langage simple, quelles données nous collectons, pourquoi, combien de temps nous les conservons et quels sont vos droits. Aucune donnée n’est vendue, jamais."
      sommaire={[
        { id: 'donnees', label: 'Quelles données collectons-nous ?' },
        { id: 'finalites', label: 'À quoi servent ces données ?' },
        { id: 'durees', label: 'Combien de temps les conservons-nous ?' },
        { id: 'partage', label: 'Qui peut voir ces données ?' },
        { id: 'securite', label: 'Comment les protégeons-nous ?' },
        { id: 'droits', label: 'Vos droits' },
        { id: 'cookies', label: 'Cookies et stockage sur votre appareil' },
        { id: 'mineurs', label: 'Enfants et invitations familiales' },
        { id: 'contact', label: 'Nous contacter' },
      ]}
    >
      <H2 id="donnees">1. Quelles données collectons-nous ?</H2>
      <P>Nous ne collectons que ce qui est nécessaire au service, et rien d’autre :</P>
      <UL>
        <li><strong>Pour l’organisateur (celui qui crée l’invitation) :</strong> adresse e-mail et nom lors de la création du compte au moment du paiement ; mot de passe stocké uniquement sous forme chiffrée (jamais en clair, jamais visible par nous) ; le contenu de l’invitation (nom de la personne fêtée, message, date, heure, lieu) ; la photo éventuelle selon le tarif choisi ; et le numéro WhatsApp que l’organisateur choisit d’indiquer pour recevoir les confirmations.</li>
        <li><strong>Pour les invités (ceux qui confirment leur présence) :</strong> nom complet, nombre de personnes annoncées (par exemple « 2 » si l’invité vient accompagné d’une autre personne), message éventuel destiné à l’organisateur, et la case de consentement cochée librement. <strong>Nous ne demandons jamais le numéro de téléphone des invités</strong> et nous ne le stockons jamais. Les messages personnels restent sur WhatsApp, entre l’invité et l’organisateur.</li>
        <li><strong>Données techniques :</strong> journaux minimalistes de sécurité (par exemple le nombre de tentatives sur les formulaires), indispensables pour lutter contre les abus. Le paiement est traité par SasPay : InviteMe ne voit pas et ne stocke ni votre numéro Mobile Money complet, ni vos coordonnées bancaires.</li>
      </UL>

      <H2 id="finalites">2. À quoi servent ces données ?</H2>
      <UL>
        <li>afficher l’invitation aux personnes qui ouvrent le lien, uniquement après paiement confirmé ;</li>
        <li>permettre aux invités de confirmer leur présence et à l’organisateur de voir, dans son tableau de bord, les noms et le nombre total de personnes annoncées ;</li>
        <li>ouvrir le bouton WhatsApp de l’invitation, qui utilise uniquement le numéro de l’organisateur, saisi volontairement par lui ;</li>
        <li>gérer le compte, le paiement et la sécurité du service (protection contre les abus et les robots).</li>
      </UL>
      <P>Nous n’utilisons aucune donnée pour de la publicité ciblée. Nous ne vendons et ne louons aucune donnée personnelle, à personne.</P>

      <H2 id="durees">3. Combien de temps les conservons-nous ?</H2>
      <P>C’est simple : une invitation vit jusqu’à la fin de l’événement, plus 7 jours au maximum.</P>
      <UL>
        <li>À l’expiration de ce délai, la page d’invitation, son contenu, ses photos et les noms des invités sont <strong>supprimés automatiquement</strong> par un nettoyage nocturne.</li>
        <li>L’organisateur peut aussi supprimer son invitation à tout moment depuis son tableau de bord : la suppression est immédiate.</li>
        <li>Après suppression, seules des <strong>statistiques anonymes</strong> peuvent être conservées (par exemple : nombre d’invitations par catégorie et par tarif). Ces statistiques ne contiennent aucune information personnelle et ne permettent pas d’identifier quelqu’un.</li>
        <li>Le compte de l’organisateur est conservé tant qu’il est actif. Vous pouvez demander sa suppression à tout moment (voir « Vos droits »).</li>
      </UL>

      <H2 id="partage">4. Qui peut voir ces données ?</H2>
      <UL>
        <li><strong>L’organisateur</strong> voit les confirmations de sa propre invitation (noms, nombre de personnes, messages) dans son tableau de bord, jusqu’à la fin de l’événement.</li>
        <li><strong>Les invités</strong> voient uniquement la page d’invitation publique. Ils ne voient ni les autres confirmations, ni le tableau de bord.</li>
        <li><strong>SasPay</strong> traite le paiement (lorsque vous payez par Mobile Money ou carte) selon ses propres règles de confidentialité.</li>
        <li><strong>Cloudflare</strong> héberge le site et la base de données (voir les mentions légales). Les données peuvent être traitées sur des serveurs situés hors du Sénégal.</li>
      </UL>
      <P>Nous ne transmettons des données à des tiers que lorsque la loi l’exige, ou pour faire fonctionner le service comme décrit ci-dessus.</P>

      <H2 id="securite">5. Comment les protégeons-nous ?</H2>
      <UL>
        <li>connexion chiffrée (HTTPS) sur tout le site ;</li>
        <li>mots de passe chiffrés avec un algorithme reconnu, jamais stockés en clair ;</li>
        <li>chaque invitation possède un lien avec un identifiant long et aléatoire, impossible à deviner ;</li>
        <li>aucun contenu d’invitation n’est accessible avant que le paiement soit confirmé côté serveur — jamais sur la seule foi du navigateur ;</li>
        <li>formulaires protégés contre les abus (limitation des envois, vérification anti-robot) ;</li>
        <li>suppression automatique et définitive à la fin de la durée de vie de l’invitation.</li>
      </UL>

      <H2 id="droits">6. Vos droits</H2>
      <P>Conformément à la loi sénégalaise n° 2008-12 du 25 janvier 2008 portant sur la protection des données à caractère personnel, vous disposez d’un droit d’accès, de rectification, d’effacement et d’opposition concernant vos données.</P>
      <UL>
        <li>Un organisateur peut corriger son invitation, la supprimer, ou demander la suppression de son compte en nous écrivant.</li>
        <li>Un invité peut demander la suppression de sa confirmation (nom, nombre, message) en nous écrivant : précisez le nom de la personne fêtée et la date de l’événement pour nous aider à retrouver la confirmation.</li>
      </UL>
      <P>Écrivez à <a className="font-bold text-corail underline-offset-4 hover:underline" href={`mailto:${CONTACT}`}>{CONTACT}</a> : nous répondons dans les meilleurs délais. Si vous estimez que vos droits ne sont pas respectés, vous pouvez aussi saisir la Commission de protection des données personnelles (CDP) du Sénégal.</P>

      <H2 id="cookies">7. Cookies et stockage sur votre appareil</H2>
      <P>InviteMe utilise uniquement ce qui est nécessaire au fonctionnement :</P>
      <UL>
        <li>un cookie de session, pour vous garder connecté(e) à votre compte ;</li>
        <li>le stockage local de votre navigateur, pendant la création, pour conserver votre brouillon si vous fermez la page avant de payer.</li>
      </UL>
      <P>Aucun cookie publicitaire, aucun traceur tiers pour le marketing.</P>

      <H2 id="mineurs">8. Enfants et invitations familiales</H2>
      <P>Le compte et le paiement sont réservés aux adultes (ou aux personnes autorisées par un parent ou un représentant légal). Pour une fête d’enfant, l’organisateur choisit lui-même la photo éventuelle selon son tarif : il lui appartient de s’assurer qu’il a le droit de la publier et l’accord des parents ou des titulaires de l’autorité parentale. Les invitations ne collectent aucune donnée directement auprès des enfants.</P>

      <H2 id="contact">9. Nous contacter</H2>
      <P>Pour toute question sur cette politique ou sur vos données : <a className="font-bold text-corail underline-offset-4 hover:underline" href={`mailto:${CONTACT}`}>{CONTACT}</a>. En cas de modification importante de cette politique, la nouvelle version sera publiée sur cette page avec sa date de mise à jour.</P>
    </LegalShell>
  );
}

// ── Mentions légales ─────────────────────────────────────────────────────────
export function MentionsLegalesPage({ go }) {
  return (
    <LegalShell
      go={go}
      kicker="Informations légales"
      title="Mentions légales"
      intro="Cette page présente l’éditeur du site inviteme.cc, son hébergeur et les règles de propriété intellectuelle qui s’appliquent à InviteMe."
      sommaire={[
        { id: 'editeur', label: 'Éditeur du site' },
        { id: 'hebergement', label: 'Hébergement' },
        { id: 'propriete', label: 'Propriété intellectuelle' },
        { id: 'marques', label: 'Marques tierces citées' },
        { id: 'donnees', label: 'Données personnelles' },
        { id: 'contact', label: 'Nous contacter' },
      ]}
    >
      <H2 id="editeur">1. Éditeur du site</H2>
      <UL>
        <li><strong>Nom du site :</strong> InviteMe</li>
        <li><strong>Adresse :</strong> inviteme.cc</li>
        <li><strong>Éditeur :</strong> le responsable du site InviteMe (propriétaire du service)</li>
        <li><strong>Activité :</strong> création et hébergement d’invitations en ligne personnalisées (anniversaires, mariages, Noël), payées par invitation.</li>
      </UL>

      <H2 id="hebergement">2. Hébergement</H2>
      <P>Le site, ses pages et sa base de données sont hébergés par <strong>Cloudflare, Inc.</strong> (infrastructure Cloudflare Workers et D1). Les certificats de sécurité et la diffusion du site sont également assurés par Cloudflare. Les données peuvent être traitées sur des serveurs situés hors du Sénégal, dans le respect de la loi sénégalaise sur les données personnelles.</P>

      <H2 id="propriete">3. Propriété intellectuelle</H2>
      <P>Les textes, l’identité visuelle, les neuf thèmes (images de fond, palettes, polices assemblées, mises en page), le logo et la structure du site InviteMe sont la propriété de l’éditeur ou lui sont concédés sous licence, et sont protégés par le droit d’auteur et le droit des marques. Toute reproduction, copie ou réutilisation sans autorisation écrite préalable est interdite.</P>
      <P>Les contenus créés par les organisateurs (textes des invitations, photos envoyées, noms et messages des invités) appartiennent à leurs auteurs. En publiant une invitation sur InviteMe, l’organisateur autorise le service à les afficher le temps de vie de l’invitation, et lui seul en garantit les droits (voir nos <button onClick={() => go('/conditions')} className="font-bold text-corail underline-offset-4 hover:underline">conditions d’utilisation</button>).</P>

      <H2 id="marques">4. Marques tierces citées</H2>
      <P>Les noms « SasPay » et « WhatsApp » désignent les services de leurs propriétaires respectifs. Ils sont cités uniquement pour informer les utilisateurs que le paiement est traité par SasPay et que les boutons de confirmation peuvent ouvrir WhatsApp. InviteMe n’est ni affilié ni sponsorisé par ces services.</P>

      <H2 id="donnees">5. Données personnelles</H2>
      <P>Le traitement des données personnelles sur InviteMe est décrit en détail dans notre <button onClick={() => go('/confidentialite')} className="font-bold text-corail underline-offset-4 hover:underline">politique de confidentialité</button>, conformément à la loi sénégalaise n° 2008-12 du 25 janvier 2008. La Commission de protection des données personnelles (CDP) est l’autorité de contrôle au Sénégal.</P>

      <H2 id="contact">6. Nous contacter</H2>
      <P>Pour toute question sur le site, son contenu ou vos droits : <a className="font-bold text-corail underline-offset-4 hover:underline" href={`mailto:${CONTACT}`}>{CONTACT}</a>.</P>
    </LegalShell>
  );
}

// ── Conditions d'utilisation ─────────────────────────────────────────────────
export function ConditionsPage({ go }) {
  return (
    <LegalShell
      go={go}
      kicker="Règles du service"
      title="Conditions d’utilisation"
      intro="Bienvenue sur InviteMe. Ces conditions expliquent comment fonctionne le service, ce que vous payez, ce que vous pouvez (et ne pouvez pas) publier, et comment vos invitations sont protégées. En créant un compte ou en publiant une invitation, vous acceptez ces conditions."
      sommaire={[
        { id: 'objet', label: 'Objet du service' },
        { id: 'compte', label: 'Votre compte organisateur' },
        { id: 'creation', label: 'Création et aperçu gratuit' },
        { id: 'paiement', label: 'Paiement unique par invitation' },
        { id: 'lien', label: 'Lien d’invitation et durée de vie' },
        { id: 'contenu', label: 'Contenu interdit et suspension' },
        { id: 'vos-contenus', label: 'Vos textes et vos photos' },
        { id: 'remboursement', label: 'Remboursement' },
        { id: 'responsabilite', label: 'Disponibilité et responsabilité' },
        { id: 'modifications', label: 'Modification de ces conditions' },
        { id: 'litiges', label: 'Droit applicable et litiges' },
      ]}
    >
      <H2 id="objet">1. Objet du service</H2>
      <P>InviteMe permet de créer une invitation en ligne personnalisée (page animée avec thème, texte, date, lieu et photo selon le tarif), de la partager par un lien, et de recevoir les confirmations de présence des invités. Le service s’adresse aux organisateurs d’événements privés : anniversaires, mariages et fêtes de Noël au lancement.</P>

      <H2 id="compte">2. Votre compte organisateur</H2>
      <UL>
        <li>Le compte (e-mail et mot de passe) est créé uniquement au moment du paiement, jamais avant.</li>
        <li>Vous devez avoir au moins 18 ans, ou utiliser le service avec l’autorisation d’un parent ou d’un représentant légal.</li>
        <li>Vous êtes responsable de la confidentialité de votre mot de passe et des actions faites depuis votre compte. Prévenez-nous rapidement en cas d’accès suspect.</li>
        <li>Le plan gratuit n’existe pas : l’aperçu est gratuit, la mise en ligne est payée par invitation (voir §4).</li>
      </UL>

      <H2 id="creation">3. Création et aperçu gratuit</H2>
      <P>La création se fait en cinq étapes : choix du tarif, choix de la catégorie et du thème, formulaire (seules les options incluses dans votre tarif sont débloquées), aperçu gratuit de votre vraie invitation, puis paiement. L’aperçu est entièrement gratuit et ne nécessite aucun compte. Votre brouillon est conservé sur votre appareil pendant la création ; aucune invitation n’est publique avant paiement confirmé.</P>

      <H2 id="paiement">4. Paiement unique par invitation</H2>
      <UL>
        <li>Le tarif est <strong>unique, par invitation</strong> : aucun abonnement, aucune reconduction automatique, aucun frais caché.</li>
        <li>Les prix sont affichés en francs CFA (FCFA) avant le paiement. Ils peuvent être modifiés pour les invitations futures ; le prix affiché au moment de votre paiement est celui qui s’applique à votre invitation.</li>
        <li>Le paiement est traité par <strong>SasPay</strong> (Mobile Money ou carte bancaire). InviteMe ne stocke pas vos coordonnées de paiement complètes.</li>
        <li>Votre page ne devient publique qu’après réception d’une confirmation de paiement vérifiée côté serveur. Le retour affiché par votre navigateur ne suffit jamais, à lui seul, à activer une invitation.</li>
      </UL>

      <H2 id="lien">5. Lien d’invitation et durée de vie</H2>
      <UL>
        <li>Après paiement, vous recevez un lien unique à partager avec vos invités (par exemple sur WhatsApp). Ce lien donne accès à la page d’invitation : gardez-le pour vos destinataires si la fête est privée.</li>
        <li>L’invitation reste en ligne jusqu’à la fin de l’événement, puis 7 jours au maximum. Passé ce délai, elle est supprimée automatiquement (page, informations, photos, noms des invités). Après l’événement, un message de fin et un compte à rebours réel s’affichent sur votre tableau de bord, et vous pouvez supprimer l’invitation immédiatement.</li>
        <li>La confirmation de présence par un invité est toujours facultative et ne crée aucune obligation.</li>
      </UL>

      <H2 id="contenu">6. Contenu interdit et suspension</H2>
      <P>Sont interdits sur InviteMe : tout contenu illégal, trompeur, offensant ou portant atteinte aux droits d’autrui ; l’usurpation d’identité ; les photos sans droits ou sans consentement ; l’envoi massif ou automatisé de confirmations ; et tout contournement des protections du service. En cas d’abus, l’éditeur peut suspendre ou supprimer une invitation sans préavis. Les invités ne peuvent rien modifier sur une invitation.</P>

      <H2 id="vos-contenus">7. Vos textes et vos photos</H2>
      <P>Vous restez propriétaire de vos textes et de vos photos. Vous autorisez InviteMe à les afficher et à les traiter le temps de vie de l’invitation, uniquement pour fournir le service. Vous garantissez détenir les droits et les consentements nécessaires, notamment pour la photo de la personne fêtée : pour une fête d’enfant, l’accord des parents ou des titulaires de l’autorité parentale est requis. Les thèmes, images de fond et éléments de design fournis par InviteMe restent sa propriété et ne peuvent pas être réutilisés ailleurs.</P>

      <H2 id="remboursement">8. Remboursement</H2>
      <P>Si votre paiement est confirmé mais que votre invitation n’est jamais activée par notre faute, vous êtes intégralement remboursé(e). Une fois la page activée et le lien publié, le service est considéré comme fourni ; toute demande particulière peut néanmoins nous être adressée à <a className="font-bold text-corail underline-offset-4 hover:underline" href={`mailto:${CONTACT}`}>{CONTACT}</a>, et nous l’étudierons de bonne foi (par exemple en cas de dysfonctionnement grave avéré).</P>

      <H2 id="responsabilite">9. Disponibilité et responsabilité</H2>
      <P>InviteMe est fourni « en l’état ». Nous faisons notre possible pour garder le service disponible, mais des interruptions (maintenance, panne de nos prestataires) peuvent survenir sans préavis. InviteMe n’est pas responsable :</P>
      <UL>
        <li>du contenu des messages rédigés par les organisateurs et les invités, ni de l’exactitude des dates et lieux saisis ;</li>
        <li>des échanges qui se poursuivent ensuite sur WhatsApp entre invités et organisateur ;</li>
        <li>des conséquences d’un lien d’invitation partagé publiquement par l’organisateur.</li>
      </UL>
      <P>Notre responsabilité, si elle est engagée, est limitée au montant payé pour l’invitation concernée.</P>

      <H2 id="modifications">10. Modification de ces conditions</H2>
      <P>Ces conditions peuvent évoluer, notamment pour des raisons légales ou d’amélioration du service. La version publiée sur cette page est celle qui s’applique, avec sa date de mise à jour. Les invitations déjà payées restent régies par les conditions en vigueur au moment de leur paiement pour leur durée de vie.</P>

      <H2 id="litiges">11. Droit applicable et litiges</H2>
      <P>Ces conditions sont régies par le droit du Sénégal. En cas de désaccord, nous vous invitons d’abord à nous écrire à <a className="font-bold text-corail underline-offset-4 hover:underline" href={`mailto:${CONTACT}`}>{CONTACT}</a> : nous chercherons une solution amiable. À défaut, les tribunaux compétents du Sénégal seront les seuls habilités à trancher.</P>
      <P>Pour vos données personnelles, voir aussi notre <button onClick={() => go('/confidentialite')} className="font-bold text-corail underline-offset-4 hover:underline">politique de confidentialité</button>.</P>
    </LegalShell>
  );
}
