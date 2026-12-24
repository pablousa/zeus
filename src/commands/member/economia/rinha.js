/**
 * 🐓 /rinha @usuario <valor> — rinha de galo valendo moedas.
 * Exemplo: /rinha @usuario 500
 * O desafiado aceita com /aceitar. Quem tiver o 🐓 Galo de briga
 * da /loja luta com vantagem!
 *
 * 🤖 /rinha bot <valor> — luta sozinho contra o galo do Zeus Bot.
 * Exemplo: /rinha bot 500 → se ganhar, recebe o dobro!
 */
import { PREFIX } from "../../../config.js";
import { InvalidParameterError, WarningError } from "../../../errors/index.js";
import { onlyNumbers } from "../../../utils/index.js";
import { createChallenge, parseChallengeArgs } from "../../../utils/challenge.js";
import {
  formatMoney,
  getAccount,
  hasItem,
  parseAmount,
  randomBetween,
  updateAccount,
  MAX_BET,
  MIN_BET,
} from "../../../utils/economy.js";

function playRinhaBot(groupId, userLid, bet) {
  const account = getAccount(groupId, userLid);
  // 🤖 O bot espelha o Galo de briga: sem isso, quem tem o item
  // venceria ~99% das lutas solo e viraria impressora de moeda.
  const temGalo = hasItem(account, "galo");
  const fighters = [
    {
      name: `@${onlyNumbers(userLid)}`,
      icon: "🐓",
      maxHp: temGalo ? 130 : 100,
      bonusDamage: temGalo ? 5 : 0,
    },
    {
      name: temGalo ? "Zeus Bot (campeão)" : "Zeus Bot",
      icon: "🤖🐔",
      maxHp: temGalo ? 130 : 100,
      bonusDamage: temGalo ? 5 : 0,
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
    if (critical) damage = Math.floor(damage * 1.8);
    defender.hp = Math.max(0, defender.hp - damage);
    rounds.push(
      `${attacker.icon} ${attacker.name} deu uma ${moves[Math.floor(Math.random() * moves.length)]}${critical ? " 💥 *CRÍTICO!*" : ""} (-${damage} ❤️)`,
    );
    turn = 1 - turn;
  }

  const playerWon = fighters[0].hp > fighters[1].hp;
  const bar = (fighter) => {
    const filled = Math.round((fighter.hp / fighter.maxHp) * 10);
    return "🟩".repeat(filled) + "⬜".repeat(10 - filled);
  };

  if (playerWon) {
    updateAccount(groupId, userLid, (acc) => {
      acc.cash += bet * 2;
    });
  }

  const after = getAccount(groupId, userLid);
  return (
    `🐓 *RINHA DE GALO vs ZEUS BOT* 🤖 — aposta de ${formatMoney(bet)}\n` +
    (temGalo ? `🤖 O Zeus Bot viu seu Galo de briga e trouxe o campeão dele! 🐓👑\n` : "") +
    `━━━━━━━━━━━━━━━━━━\n` +
    rounds.join("\n") +
    `\n━━━━━━━━━━━━━━━━━━\n` +
    `🐓 @${onlyNumbers(userLid)}: ${bar(fighters[0])} ${fighters[0].hp} ❤️\n` +
    `🤖🐔 ${fighters[1].name}: ${bar(fighters[1])} ${fighters[1].hp} ❤️\n\n` +
    (playerWon
      ? `🏆 *Você venceu e ganhou ${formatMoney(bet * 2)}!* 🎉`
      : `💀 O galo do Zeus Bot venceu... você perdeu ${formatMoney(bet)}.`) +
    `\n💵 Carteira: ${formatMoney(after.cash)} | 🏦 Banco: ${formatMoney(after.bank)}` +
    `\n\n💡 Revanche? ${PREFIX}rinha bot ${bet}`
  );
}

export default {
  name: "rinha",
  description: "🐓 Desafia alguém (ou o bot) para uma rinha de galo.",
  commands: ["rinha", "galo"],
  usage: `${PREFIX}rinha @usuario 500 ou ${PREFIX}rinha bot 500`,
  /**
   * @param {CommandHandleProps} props
   */
  handle: async (props) => {
    const { remoteJid, isGroup, userLid, webMessage, sendReply, fullArgs } = props;
    if (!isGroup) {
      throw new WarningError("🐓 A economia só funciona dentro de um grupo!");
    }

    const tokens = String(fullArgs || "").trim().split(/\s+/).filter(Boolean);

    // 🤖 Modo solo: /rinha bot <valor>
    if (tokens[0]?.toLowerCase() === "bot") {
      const account = getAccount(remoteJid, userLid);
      const bet = parseAmount(tokens[1]?.toLowerCase(), account.cash);
      if (!bet || bet <= 0) {
        throw new InvalidParameterError(
          `🐓 Como lutar contra o bot:\n\n👉 ${PREFIX}rinha bot 500\n💡 Se ganhar, recebe o dobro!`,
        );
      }
      if (bet < MIN_BET) {
        throw new WarningError(
          `🐓 A aposta mínima é de ${formatMoney(MIN_BET)}!\n\n💡 Aposte pelo menos ${formatMoney(MIN_BET)} para jogar.`,
        );
      }
      if (bet > MAX_BET) {
        throw new WarningError(
          `🐓 A aposta máxima é de ${formatMoney(MAX_BET)}!\n\n💡 Aposte até ${formatMoney(MAX_BET)} para jogar.`,
        );
      }
      if (bet > account.cash) {
        throw new WarningError(
          `💸 Você não tem ${formatMoney(bet)} na carteira!\n\n` +
            `💵 Carteira: ${formatMoney(account.cash)}\n` +
            `💡 Tire do banco com ${PREFIX}w tudo ou aposte menos.`,
        );
      }
      updateAccount(remoteJid, userLid, (acc) => {
        acc.cash -= bet;
      });
      await sendReply(playRinhaBot(remoteJid, userLid, bet), [userLid]);
      return;
    }

    const { targetLid, amountToken } = parseChallengeArgs({
      ...props,
      emoji: "🐓",
      example: `${PREFIX}rinha @usuario 500 ou ${PREFIX}rinha bot 500`,
    });

    const message = createChallenge({
      groupId: remoteJid,
      challengerLid: userLid,
      challengerName: webMessage?.pushName,
      targetLid,
      amountToken,
      type: "rinha",
      emoji: "🐓",
      title: "DESAFIO DE RINHA DE GALO",
    });

    await sendReply(message, [userLid, targetLid]);
  },
};
