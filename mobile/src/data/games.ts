/**
 * The fox's mini-games (Apprendre tab). Winning one pays a cash bonus, once a day per game.
 * Rewrite the content freely: the games pick from these lists at random.
 */
import { dayKey } from '@/lib/progress';

export type GameId = 'memory' | 'word' | 'truefalse';

export type GameInfo = { id: GameId; title: string; pitch: string; rule: string; reward: number; glyph: string; color: string };

export const GAMES: GameInfo[] = [
  {
    id: 'memory',
    title: 'Les paires',
    pitch: 'Retrouve chaque mot et sa définition.',
    rule: 'Retourne deux cartes : si le mot et sa définition vont ensemble, elles restent visibles. Trouve les 6 paires.',
    reward: 200,
    glyph: '▦',
    color: '#627EEA',
  },
  {
    id: 'word',
    title: 'Le mot mystère',
    pitch: 'Devine le mot crypto, lettre par lettre.',
    rule: "Lis l'indice et propose des lettres. Tu as droit à 6 erreurs.",
    reward: 200,
    glyph: 'A?',
    color: '#F57C1F',
  },
  {
    id: 'truefalse',
    title: 'Vrai ou faux chrono',
    pitch: '10 affirmations, 60 secondes.',
    rule: 'Réponds vrai ou faux le plus vite possible. Il faut au moins 8 bonnes réponses pour gagner.',
    reward: 300,
    glyph: '⏱',
    color: '#0E9F5B',
  },
];

/** Memory: a term and its short definition. */
export const PAIRS: { term: string; definition: string }[] = [
  { term: 'Blockchain', definition: 'Registre public des transactions' },
  { term: 'Wallet', definition: 'Portefeuille pour ranger ses cryptos' },
  { term: 'HODL', definition: 'Garder longtemps sans vendre' },
  { term: 'Bull market', definition: 'Marché qui monte' },
  { term: 'Bear market', definition: 'Marché qui baisse' },
  { term: 'Seed phrase', definition: '12 mots secrets pour récupérer son wallet' },
  { term: 'Stablecoin', definition: 'Crypto qui vaut toujours environ 1 $' },
  { term: 'Satoshi', definition: '0,00000001 bitcoin' },
  { term: 'FOMO', definition: "Peur de rater l'occasion" },
  { term: 'Minage', definition: 'Valider les transactions avec des ordinateurs' },
];

/** Mystery word: letters only, no accents (the keyboard has none). */
export const WORDS: { word: string; clue: string }[] = [
  { word: 'BLOCKCHAIN', clue: 'Le grand registre public où sont notées toutes les transactions.' },
  { word: 'WALLET', clue: "L'endroit où tu ranges tes cryptos (en anglais)." },
  { word: 'MINAGE', clue: 'Faire travailler des ordinateurs pour valider les transactions du Bitcoin.' },
  { word: 'SATOSHI', clue: 'Le pseudo du créateur (ou des créateurs) du Bitcoin.' },
  { word: 'ETHEREUM', clue: 'La 2e crypto du monde, celle des smart contracts.' },
  { word: 'VOLATILITE', clue: "À quel point un prix bouge. Plus c'est élevé, plus c'est risqué." },
  { word: 'ARNAQUE', clue: 'Des gains « garantis » de 20 % par mois ? C’est sûrement une…' },
  { word: 'HALVING', clue: 'Tous les 4 ans environ, la récompense des mineurs de Bitcoin est divisée par deux.' },
  { word: 'DIVERSIFIER', clue: 'Répartir son argent sur plusieurs placements pour limiter les risques.' },
  { word: 'SOLANA', clue: 'Une blockchain très rapide, dont la crypto est le SOL.' },
];

/** True or false: `answer` = true when the statement is right. */
export const STATEMENTS: { text: string; answer: boolean; explanation: string }[] = [
  { text: 'Il n’existera jamais plus de 21 millions de bitcoins.', answer: true, explanation: 'Le nombre maximum est fixé dans le code du Bitcoin.' },
  { text: 'Une crypto est garantie par l’État.', answer: false, explanation: 'Aucun État ni aucune banque ne garantit une crypto.' },
  { text: 'Si tu perds ta seed phrase, ta banque peut te la renvoyer.', answer: false, explanation: 'Personne ne peut la retrouver pour toi : garde-la précieusement.' },
  { text: 'Le prix d’une crypto dépend de l’offre et de la demande.', answer: true, explanation: 'Plus de gens veulent acheter que vendre, le prix monte. Et inversement.' },
  { text: 'Une plateforme qui promet +20 % par mois garantis est sûrement une arnaque.', answer: true, explanation: 'Aucun placement sérieux ne garantit de tels gains.' },
  { text: 'Le Bitcoin a été lancé en 2009.', answer: true, explanation: 'Le premier bloc a été créé en janvier 2009.' },
  { text: 'Diversifier, c’est mettre tout son argent sur une seule crypto.', answer: false, explanation: 'C’est l’inverse : répartir pour limiter la casse.' },
  { text: 'N’importe qui peut modifier une blockchain.', answer: false, explanation: 'Une fois validée, une transaction est quasiment impossible à modifier.' },
  { text: 'Ethereum permet de créer des smart contracts.', answer: true, explanation: 'Ce sont des programmes qui s’exécutent tout seuls sur la blockchain.' },
  { text: 'Un stablecoin cherche à garder une valeur stable, souvent 1 $.', answer: true, explanation: 'Il est adossé à une monnaie comme le dollar.' },
  { text: 'Une perte devient réelle seulement quand tu vends.', answer: true, explanation: 'Avant la vente, on parle de perte « latente » : elle peut encore changer.' },
  { text: 'Solana est plus ancienne que Bitcoin.', answer: false, explanation: 'Solana a été lancée en 2020, Bitcoin en 2009.' },
  { text: 'Le support d’une plateforme peut te demander ta seed phrase.', answer: false, explanation: 'Jamais. Quelqu’un qui la demande essaie de te voler.' },
  { text: 'Un bull market, c’est quand le marché baisse.', answer: false, explanation: 'Bull = taureau = hausse. La baisse, c’est le bear market (l’ours).' },
  { text: 'Le halving du Bitcoin a lieu environ tous les 4 ans.', answer: true, explanation: 'Il réduit de moitié la création de nouveaux bitcoins.' },
  { text: 'Acheter parce que tout le monde achète, c’est le FOMO.', answer: true, explanation: 'Fear Of Missing Out : la peur de rater le coche.' },
];

/** Shuffles a copy of a list (Fisher–Yates). */
export function shuffle<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/** A win is saved like a lesson with a daily id, so the bonus can only be won once a day per game. */
export const gameDayId = (id: GameId) => `game-${id}-${dayKey()}`;
