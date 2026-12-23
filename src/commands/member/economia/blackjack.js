/**
 * 🃏 /bj <valor> — blackjack contra o bot.
 * Exemplo: /bj 500
 * Depois use /hit (pedir), /stand (parar) ou /double (dobrar).
 * Blackjack natural paga 2,5x. Dealer para no 17.
 */
import { PREFIX } from "../../../config.js";
import { InvalidParameterError, WarningError } from "../../../errors/index.js";
import { finishBlackjack, renderTable } from "../../../utils/blackjack.js";
import {
  formatMoney,
  getAccount,
  parseAmount,
  updateAccount,
  MAX_BET,
  MIN_BET,
} from "../../../utils/economy.js";
import { blackjackValue, createDeck } from "../../../utils/games.js";

export default {
  name: "blackjack",
  description: "🃏 Blackjack contra o bot valendo moedas.",
  commands: ["blackjack", "bj", "21"],
  usage: `${PREFIX}bj 500`,
  /**
   * @param {CommandHandleProps} props
   */
  handle: async ({ remoteJid, isGroup, userLid, fullArgs, webMessage, sendReply }) => {
    if (!isGroup) {
      throw new WarningError("🃏 A economia só funciona dentro de um grupo!");
    }

    const account = getAccount(remoteJid, userLid, webMessage?.pushName);
    if (account.blackjack) {
      throw new WarningError(
        `🃏 Você já tem uma partida de blackjack em andamento!\n\n` +
          renderTable(account.blackjack),
      );
    }

    const amountToken = String(fullArgs || "").trim().toLowerCase().split(/\s+/)[0];
    const bet = parseAmount(amountToken, account.cash);
    if (!bet || bet <= 0) {
      throw new InvalidParameterError(
        `🃏 Como jogar blackjack:\n\n` +
          `👉 ${PREFIX}bj 500 — aposta 500 moedas\n` +
          `👉 ${PREFIX}bj metade — aposta metade da carteira\n\n` +
          `💡 Chegue perto de 21 sem passar. Blackjack paga 2,5x!`,
      );
    }
    if (bet < MIN_BET) {
      throw new WarningError(
        `🎲 A aposta mínima é de *${formatMoney(MIN_BET)}*!\n\n` +
          `💡 Aposte ${formatMoney(MIN_BET)} ou mais para jogar.`,
      );
    }
    if (bet > MAX_BET) {
      throw new WarningError(
        `🎲 A aposta máxima é de *${formatMoney(MAX_BET)}*!\n\n` +
          `💡 Aposte até ${formatMoney(MAX_BET)} para jogar.`,
      );
    }
    if (bet > account.cash) {
      throw new WarningError(
        `💸 Você só tem ${formatMoney(account.cash)} na carteira!\n\n` +
          `💡 Saque do banco com ${PREFIX}w tudo ou aposte menos.`,
      );
    }

    const deck = createDeck();
    const game = {
      bet,
      player: [deck.pop(), deck.pop()],
      dealer: [deck.pop(), deck.pop()],
      deck,
    };

    updateAccount(remoteJid, userLid, (acc) => {
      acc.cash -= bet;
      acc.blackjack = game;
    }, webMessage?.pushName);

    // 👑 Blackjack de cara: resolve na hora.
    if (blackjackValue(game.player) === 21) {
      await sendReply(finishBlackjack(remoteJid, userLid, webMessage?.pushName));
      return;
    }

    await sendReply(renderTable(game));
  },
};
