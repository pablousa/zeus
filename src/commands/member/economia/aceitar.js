/**
 * ✅ /aceitar — aceita um desafio de poker ♠️ ou rinha 🐓.
 * A aposta sai da sua carteira e a partida acontece na hora!
 */
import { PREFIX } from "../../../config.js";
import { WarningError } from "../../../errors/index.js";
import { onlyNumbers } from "../../../utils/index.js";
import { CHALLENGE_TTL_MS } from "../../../utils/challenge.js";
import {
  clearChallenge,
  formatMoney,
  getAccount,
  getChallenge,
  hasItem,
  randomBetween,
  updateAccount,
} from "../../../utils/economy.js";
import {
  comparePokerHands,
  createDeck,
  evaluatePokerHand,
  formatCards,
} from "../../../utils/games.js";

function playPoker(challenge, targetLid) {
  const deck = createDeck();
  const challengerCards = deck.splice(0, 5);
  const targetCards = deck.splice(0, 5);
  const challengerHand = evaluatePokerHand(challengerCards);
  const targetHand = evaluatePokerHand(targetCards);
  const result = comparePokerHands(challengerHand, targetHand);

  const text =
    `♠️ *POKER* — pote de ${formatMoney(challenge.bet * 2)}\n` +
    `━━━━━━━━━━━━━━━━━━\n` +
    `⚔️ @${onlyNumbers(challenge.from)}: ${formatCards(challengerCards)}\n` +
    `   👉 *${challengerHand.name}*\n\n` +
    `🛡️ @${onlyNumbers(targetLid)}: ${formatCards(targetCards)}\n` +
    `   👉 *${targetHand.name}*\n` +
    `━━━━━━━━━━━━━━━━━━\n`;

  if (result === 0) {
    return { winnerLid: null, text: text + `🤝 *Empate!* As apostas foram devolvidas.` };
  }
  const winnerLid = result > 0 ? challenge.from : targetLid;
  return {
    winnerLid,
    text: text + `🏆 @${onlyNumbers(winnerLid)} venceu e levou *${formatMoney(challenge.bet * 2)}*!`,
  };
}

function healthBar(hp, maxHp) {
  const filled = Math.max(0, Math.round((hp / maxHp) * 10));
  return "🟩".repeat(filled) + "⬜".repeat(10 - filled);
}

function playRinha(groupId, challenge, targetLid) {
  const challenger = getAccount(groupId, challenge.from);
  const target = getAccount(groupId, targetLid);

  // 🐓 Quem tem o Galo de briga da /loja luta com mais vida e dano.
  const fighters = [
    {
      lid: challenge.from,
      icon: "🐓",
      maxHp: hasItem(challenger, "galo") ? 130 : 100,
      bonusDamage: hasItem(challenger, "galo") ? 5 : 0,
    },
    {
      lid: targetLid,
      icon: "🐔",
      maxHp: hasItem(target, "galo") ? 130 : 100,
      bonusDamage: hasItem(target, "galo") ? 5 : 0,
    },
  ];
  fighters[0].hp = fighters[0].maxHp;
  fighters[1].hp = fighters[1].maxHp;

  const moves = ["bicada certeira", "esporada voadora", "ataque giratório", "bicada na crista", "investida furiosa"];
  const rounds = [];
  let turn = Math.random() < 0.5 ? 0 : 1;

  while (fighters[0].hp > 0 && fighters[1].hp > 0 && rounds.length < 30) {
    const attacker = fighters[turn];
    const defender = fighters[1 - turn];
    const critical = Math.random() < 0.15;
    let damage = randomBetween(8, 20) + attacker.bonusDamage;
    if (critical) {
      damage = Math.floor(damage * 1.8);
    }
    defender.hp = Math.max(0, defender.hp - damage);
    rounds.push(
      `${attacker.icon} @${onlyNumbers(attacker.lid)} deu uma ${moves[Math.floor(Math.random() * moves.length)]}${critical ? " 💥 *CRÍTICO!*" : ""} (-${damage} ❤️)`,
    );
    turn = 1 - turn;
  }

  const winner = fighters[0].hp > fighters[1].hp ? fighters[0] : fighters[1];
  const loser = winner === fighters[0] ? fighters[1] : fighters[0];

  const text =
    `🐓 *RINHA DE GALO* — pote de ${formatMoney(challenge.bet * 2)}\n` +
    `━━━━━━━━━━━━━━━━━━\n` +
    rounds.join("\n") +
    `\n━━━━━━━━━━━━━━━━━━\n` +
    `${fighters[0].icon} @${onlyNumbers(fighters[0].lid)}: ${healthBar(fighters[0].hp, fighters[0].maxHp)} ${fighters[0].hp}❤️\n` +
    `${fighters[1].icon} @${onlyNumbers(fighters[1].lid)}: ${healthBar(fighters[1].hp, fighters[1].maxHp)} ${fighters[1].hp}❤️\n\n` +
    `🏆 O galo de @${onlyNumbers(winner.lid)} venceu! @${onlyNumbers(loser.lid)} ficou no chão. 💫\n` +
    `💰 Prêmio: *${formatMoney(challenge.bet * 2)}*`;

  return { winnerLid: winner.lid, text };
}

export default {
  name: "aceitar",
  description: "✅ Aceita um desafio de poker ou rinha.",
  commands: ["aceitar", "accept"],
  usage: `${PREFIX}aceitar`,
  /**
   * @param {CommandHandleProps} props
   */
  handle: async ({ remoteJid, isGroup, userLid, webMessage, sendReply }) => {
    if (!isGroup) {
      throw new WarningError("✅ A economia só funciona dentro de um grupo!");
    }

    const challenge = getChallenge(remoteJid, userLid);
    if (!challenge) {
      throw new WarningError(
        `🤔 Ninguém te desafiou ainda.\n\n👉 Desafie alguém com ${PREFIX}poker @usuario 500 ou ${PREFIX}rinha @usuario 500`,
      );
    }

    if (Date.now() - challenge.createdAt >= CHALLENGE_TTL_MS) {
      updateAccount(remoteJid, challenge.from, (acc) => {
        acc.cash += challenge.bet;
      });
      clearChallenge(remoteJid, userLid);
      throw new WarningError(
        `⏳ Esse desafio já expirou e a aposta foi devolvida para @${onlyNumbers(challenge.from)}.`,
      );
    }

    const account = getAccount(remoteJid, userLid, webMessage?.pushName);
    if (account.cash < challenge.bet) {
      throw new WarningError(
        `💸 Para aceitar você precisa de ${formatMoney(challenge.bet)} na carteira, mas só tem ${formatMoney(account.cash)}.\n\n` +
          `💡 Saque do banco com ${PREFIX}w tudo e tente de novo.`,
      );
    }

    // Separa a aposta de quem aceitou e apaga o desafio.
    updateAccount(remoteJid, userLid, (acc) => {
      acc.cash -= challenge.bet;
    }, webMessage?.pushName);
    clearChallenge(remoteJid, userLid);

    const { winnerLid, text } =
      challenge.type === "poker"
        ? playPoker(challenge, userLid)
        : playRinha(remoteJid, challenge, userLid);

    if (winnerLid) {
      updateAccount(remoteJid, winnerLid, (acc) => {
        acc.cash += challenge.bet * 2;
      });
    } else {
      // Empate: devolve as duas apostas.
      updateAccount(remoteJid, challenge.from, (acc) => {
        acc.cash += challenge.bet;
      });
      updateAccount(remoteJid, userLid, (acc) => {
        acc.cash += challenge.bet;
      });
    }

    await sendReply(text, [challenge.from, userLid]);
  },
};
