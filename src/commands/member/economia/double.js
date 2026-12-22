/**
 * 🃏 /double — dobra a aposta do blackjack, recebe 1 carta e para.
 * Só pode nas 2 primeiras cartas.
 */
import { PREFIX } from "../../../config.js";
import { WarningError } from "../../../errors/index.js";
import { finishBlackjack } from "../../../utils/blackjack.js";
import { formatMoney, getAccount, updateAccount } from "../../../utils/economy.js";

export default {
  name: "double",
  description: "🃏 Dobra a aposta do blackjack e recebe 1 carta.",
  commands: ["double", "dobrar"],
  usage: `${PREFIX}double`,
  /**
   * @param {CommandHandleProps} props
   */
  handle: async ({ remoteJid, isGroup, userLid, webMessage, sendReply }) => {
    if (!isGroup) {
      throw new WarningError("🃏 A economia só funciona dentro de um grupo!");
    }

    const account = getAccount(remoteJid, userLid, webMessage?.pushName);
    if (!account.blackjack) {
      throw new WarningError(
        `🃏 Você não tem partida de blackjack em andamento.\n\n👉 Comece com ${PREFIX}bj 500`,
      );
    }
    if (account.blackjack.player.length !== 2) {
      throw new WarningError(
        `🃏 Só dá para dobrar nas 2 primeiras cartas!\n\n👉 Use ${PREFIX}hit ou ${PREFIX}stand`,
      );
    }
    if (account.cash < account.blackjack.bet) {
      throw new WarningError(
        `💸 Para dobrar você precisa de mais ${formatMoney(account.blackjack.bet)} na carteira, mas só tem ${formatMoney(account.cash)}.`,
      );
    }

    updateAccount(remoteJid, userLid, (acc) => {
      acc.cash -= acc.blackjack.bet;
      acc.blackjack.bet *= 2;
      acc.blackjack.player.push(acc.blackjack.deck.pop());
    }, webMessage?.pushName);

    await sendReply(finishBlackjack(remoteJid, userLid, webMessage?.pushName));
  },
};
