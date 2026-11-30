/**
 * Legal texts and support contact, shown in "Mon compte".
 * Change the values in LEGAL_INFO and every screen updates.
 */
export const LEGAL_INFO = {
  appName: 'CryptoCoach',
  editor: 'Camélia El Rhabi',
  status: 'Entrepreneuse individuelle (micro-entreprise)',
  siret: '939 687 141 00019',
  city: 'Rouen, France',
  address: '[Adresse de domiciliation à compléter]',
  phone: '+33 6 14 44 11 41',
  minAge: 15,
  supportEmail: 'support.cryptocoach@gmail.com',
  responseTime: 'sous 48 heures (jours ouvrés)',
  updatedAt: '30 novembre 2026',
} as const;

export type LegalDocId = 'mentions' | 'cgu' | 'privacy' | 'deletion';

export type LegalDoc = { id: LegalDocId; title: string; intro?: string; sections: { title: string; body: string }[] };

const I = LEGAL_INFO;

export const LEGAL_DOCS: Record<LegalDocId, LegalDoc> = {
  mentions: {
    id: 'mentions',
    title: 'Mentions légales',
    sections: [
      {
        title: 'Éditrice',
        body: `${I.appName} est éditée par ${I.editor}, ${I.status}.\nSIRET : ${I.siret}\nAdresse : ${I.address}\nTéléphone : ${I.phone}\nContact : ${I.supportEmail}\nDirectrice de la publication : ${I.editor}.`,
      },
      {
        title: 'Hébergement',
        body: "Les données des comptes sont hébergées par Supabase, Inc., 3500 S. DuPont Highway, Dover, DE 19901, États-Unis (supabase.com, legal@supabase.io), sur des serveurs situés en Irlande (Union européenne). L'application est distribuée par Apple (App Store) et Google (Google Play). Les prix des cryptomonnaies sont fournis par l'API publique CoinGecko (coingecko.com). Les réponses du Coach sont générées par le service Gemini de Google (ai.google.dev).",
      },
      {
        title: 'Avertissement',
        body: `${I.appName} est un outil pédagogique. Tout l'argent utilisé dans l'application est fictif : aucun achat ou vente réel de cryptomonnaie n'est effectué, et aucune somme réelle ne peut être gagnée ou perdue.\n\nLes contenus de l'application, y compris les réponses du Coach, ne constituent ni un conseil en investissement, ni une recommandation personnalisée. L'éditrice n'est ni prestataire de services sur actifs numériques (PSAN), ni conseillère en investissements financiers. Investir dans des cryptomonnaies comporte un risque de perte totale du capital.`,
      },
      {
        title: 'Propriété intellectuelle',
        body: `Le nom ${I.appName}, le logo, le personnage du renard, les textes, leçons et jeux sont la propriété de l'éditrice. Toute reproduction sans autorisation est interdite.`,
      },
    ],
  },

  cgu: {
    id: 'cgu',
    title: "Conditions d'utilisation",
    intro: `En créant un compte, tu acceptes ces conditions. Dernière mise à jour : ${I.updatedAt}.`,
    sections: [
      {
        title: '1. Le service',
        body: `${I.appName} permet d'apprendre le fonctionnement des cryptomonnaies avec un portefeuille fictif de 10 000 $, des leçons, des mini-jeux et un coach basé sur l'intelligence artificielle. L'application est gratuite.`,
      },
      {
        title: '2. Âge minimum',
        body: `L'application est réservée aux personnes de ${I.minAge} ans et plus. En créant un compte, tu confirmes avoir au moins ${I.minAge} ans.`,
      },
      {
        title: '3. Ton compte',
        body: "Tu te connectes avec ton compte Google ou Apple. Tu es responsable de l'usage de ton compte. Un compte est personnel.",
      },
      {
        title: '4. Argent fictif',
        body: "Le cash virtuel, les cryptos du portefeuille et les primes gagnées n'ont aucune valeur réelle. Ils ne peuvent être ni retirés, ni échangés, ni convertis en argent.",
      },
      {
        title: '5. Le Coach (IA)',
        body: "Les réponses du Coach sont générées automatiquement et peuvent contenir des erreurs. Elles ne remplacent pas l'avis d'un professionnel. N'écris jamais d'informations sensibles (mots de passe, phrase de récupération, coordonnées bancaires) dans le Coach.",
      },
      {
        title: '6. Bon usage',
        body: "Il est interdit de tenter de perturber le service, d'en contourner les limites (par exemple pour multiplier les primes) ou d'utiliser le Coach pour produire des contenus illicites. En cas d'abus, le compte peut être suspendu.",
      },
      {
        title: '7. Disponibilité',
        body: "L'éditrice fait de son mieux pour que l'application fonctionne, mais ne peut garantir une disponibilité permanente, notamment en cas de panne des services de prix ou d'IA.",
      },
      {
        title: '8. Fin du service',
        body: "Tu peux supprimer ton compte à tout moment depuis « Mon compte ». L'éditrice peut faire évoluer ou arrêter l'application ; tu en serais alors informé·e à l'avance.",
      },
      {
        title: '9. Droit applicable',
        body: `Ces conditions sont soumises au droit français. Pour toute question ou réclamation : ${I.supportEmail}.`,
      },
    ],
  },

  privacy: {
    id: 'privacy',
    title: 'Politique de confidentialité',
    intro: `Dernière mise à jour : ${I.updatedAt}. Responsable du traitement : ${I.editor} (${I.supportEmail}).`,
    sections: [
      {
        title: 'Les données utilisées',
        body: "• Ton adresse email, ton prénom et ton nom, transmis par Google ou Apple à la connexion (avec Apple, tu peux masquer ton email).\n• Ton portefeuille fictif : cash virtuel, achats et ventes fictifs.\n• Ta progression : leçons, scores, XP, jeux gagnés.\n• Les questions que tu poses au Coach.",
      },
      {
        title: 'Pourquoi',
        body: "Uniquement pour faire fonctionner l'application : retrouver ta progression sur tous tes appareils, t'accueillir par ton prénom et répondre à tes questions. Base légale : l'exécution du service que tu as demandé.",
      },
      {
        title: 'Le Coach',
        body: "Ton message et un résumé de ton portefeuille fictif (sans ton nom ni ton email) sont envoyés à Google Gemini pour générer la réponse. Nous ne conservons pas l'historique de tes conversations.",
      },
      {
        title: 'Où vont tes données',
        body: "Ton compte, ton portefeuille fictif et ta progression sont stockés par Supabase sur des serveurs en Irlande (Union européenne). Les questions posées au Coach sont traitées par Google (Gemini), qui peut les traiter hors de l'Union européenne, notamment aux États-Unis. Ce transfert est encadré par les garanties prévues par le RGPD (clauses contractuelles types de la Commission européenne et Data Privacy Framework UE–États-Unis).",
      },
      {
        title: 'Âge minimum',
        body: `L'application est réservée aux ${I.minAge} ans et plus, l'âge à partir duquel on peut consentir seul au traitement de ses données en France.`,
      },
      {
        title: 'Ce que nous ne faisons pas',
        body: 'Pas de publicité, pas de revente de données, pas de suivi entre applications, pas de localisation, pas de données bancaires.',
      },
      {
        title: 'Durée de conservation',
        body: 'Tes données sont conservées tant que ton compte existe, et effacées dès que tu le supprimes.',
      },
      {
        title: 'Tes droits',
        body: `Tu peux accéder à tes données, les corriger, les supprimer ou t'opposer à leur traitement en écrivant à ${I.supportEmail}. Tu peux aussi saisir la CNIL (cnil.fr).`,
      },
    ],
  },

  deletion: {
    id: 'deletion',
    title: 'Suppression du compte',
    intro: "Conformément au RGPD (article 17, droit à l'effacement), tu peux supprimer ton compte et tes données à tout moment, gratuitement, directement depuis l'application.",
    sections: [
      {
        title: 'Ce qui est effacé',
        body: '• Ton compte de connexion (email, nom)\n• Ton portefeuille fictif et tout ton historique de trades\n• Ta progression : leçons, XP, série, primes des jeux',
      },
      {
        title: 'Quand',
        body: "Immédiatement. La suppression est définitive : il n'est pas possible de récupérer un compte supprimé. Si tu te reconnectes plus tard, un nouveau compte vierge sera créé.",
      },
      {
        title: 'Connexion avec Apple',
        body: "Si tu t'es connecté·e avec Apple, tu peux aussi retirer l'accès de CryptoCoach à ton identifiant Apple : Réglages → [ton nom] → Connexion et sécurité → Se connecter avec Apple → CryptoCoach → Ne plus utiliser.",
      },
      {
        title: 'Une difficulté ?',
        body: `Si tu n'arrives plus à te connecter et veux quand même supprimer tes données, écris à ${I.supportEmail} depuis l'adresse de ton compte. Nous traitons la demande ${I.responseTime}.`,
      },
    ],
  },
};
