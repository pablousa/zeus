/**
 * 🎲 Utilidades dos jogos de azar (moedas fictícias).
 * Cartas, blackjack e avaliação de mão de poker.
 */

const RANKS = ["A", "2", "3", "4", "5", "6", "7", "8", "9", "10", "J", "Q", "K"];
const SUITS = ["♠️", "♥️", "♦️", "♣️"];

/**
 * 🃏 Cria um baralho embaralhado de 52 cartas.
 * Cada carta é { rank: "A", suit: "♠️" }.
 */
export function createDeck() {
  const deck = [];
  for (const suit of SUITS) {
    for (const rank of RANKS) {
      deck.push({ rank, suit });
    }
  }
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

/**
 * 🂡 Mostra as cartas bonitinhas: "A♠️ 10♥️"
 */
export function formatCards(cards) {
  return cards.map((card) => `${card.rank}${card.suit}`).join(" ");
}

function cardValue(rank) {
  if (rank === "A") {
    return 11;
  }
  if (["J", "Q", "K"].includes(rank)) {
    return 10;
  }
  return Number(rank);
}

/**
 * 🔢 Valor da mão no blackjack.
 * O Ás vale 11, mas vira 1 se a mão passar de 21.
 */
export function blackjackValue(cards) {
  let total = cards.reduce((sum, card) => sum + cardValue(card.rank), 0);
  let aces = cards.filter((card) => card.rank === "A").length;
  while (total > 21 && aces > 0) {
    total -= 10;
    aces--;
  }
  return total;
}

const RANK_ORDER = {
  2: 2, 3: 3, 4: 4, 5: 5, 6: 6, 7: 7, 8: 8, 9: 9, 10: 10,
  J: 11, Q: 12, K: 13, A: 14,
};

const HAND_NAMES = [
  "Carta alta",
  "Um par",
  "Dois pares",
  "Trinca",
  "Sequência",
  "Flush (mesmo naipe)",
  "Full house",
  "Quadra",
  "Straight flush",
  "Royal flush 👑",
];

/**
 * ♠️ Avalia uma mão de 5 cartas de poker.
 * Retorna { category, name, tiebreakers } para comparar duas mãos:
 * categoria maior ganha; se empatar, compara os tiebreakers.
 */
export function evaluatePokerHand(cards) {
  const values = cards
    .map((card) => RANK_ORDER[card.rank])
    .sort((a, b) => b - a);
  const isFlush = cards.every((card) => card.suit === cards[0].suit);

  const unique = [...new Set(values)];
  let isStraight = false;
  let straightHigh = 0;
  if (unique.length === 5) {
    if (unique[0] - unique[4] === 4) {
      isStraight = true;
      straightHigh = unique[0];
    } else if (unique.join(",") === "14,5,4,3,2") {
      // Sequência com Ás baixo: A-2-3-4-5
      isStraight = true;
      straightHigh = 5;
    }
  }

  // Agrupa valores iguais: [[quantidade, valor], ...] ordenado
  const counts = new Map();
  for (const value of values) {
    counts.set(value, (counts.get(value) || 0) + 1);
  }
  const groups = [...counts.entries()]
    .map(([value, count]) => ({ value, count }))
    .sort((a, b) => b.count - a.count || b.value - a.value);
  const tiebreakers = groups.map((group) => group.value);

  let category;
  if (isStraight && isFlush && straightHigh === 14) {
    category = 9; // Royal flush
  } else if (isStraight && isFlush) {
    category = 8; // Straight flush
  } else if (groups[0].count === 4) {
    category = 7; // Quadra
  } else if (groups[0].count === 3 && groups[1].count === 2) {
    category = 6; // Full house
  } else if (isFlush) {
    category = 5; // Flush
  } else if (isStraight) {
    category = 4; // Sequência
  } else if (groups[0].count === 3) {
    category = 3; // Trinca
  } else if (groups[0].count === 2 && groups[1].count === 2) {
    category = 2; // Dois pares
  } else if (groups[0].count === 2) {
    category = 1; // Um par
  } else {
    category = 0; // Carta alta
  }

  return {
    category,
    name: HAND_NAMES[category],
    tiebreakers: isStraight ? [straightHigh] : tiebreakers,
  };
}

/**
 * 🏆 Compara duas mãos de poker.
 * Retorna 1 se a primeira ganha, -1 se a segunda ganha, 0 se empatar.
 */
export function comparePokerHands(handA, handB) {
  if (handA.category !== handB.category) {
    return handA.category > handB.category ? 1 : -1;
  }
  const length = Math.max(handA.tiebreakers.length, handB.tiebreakers.length);
  for (let i = 0; i < length; i++) {
    const a = handA.tiebreakers[i] || 0;
    const b = handB.tiebreakers[i] || 0;
    if (a !== b) {
      return a > b ? 1 : -1;
    }
  }
  return 0;
}
