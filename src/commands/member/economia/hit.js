/**
 * 🃏 /hit — pede mais uma carta no blackjack.
 */
import { PREFIX } from "../../../config.js";
import { WarningError } from "../../../errors/index.js";
import { finishBlackjack, renderTable } from "../../../utils/blackjack.js";
import { getAccount, updateAccount } from "../../../utils/economy.js";
import { blackjackValue } from "../../../utils/games.js";

export default {
  name: "hit",
  description: "🃏 Pede uma carta no blackjack.",
  commands: ["hit", "pedir", "carta"],
  usage: `${PREFIX}hit`,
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

    let game;
    updateAccount(remoteJid, userLid, (acc) => {
      acc.blackjack.player.push(acc.blackjack.deck.pop());
      game = acc.blackjack;
    }, webMessage?.pushName);

    if (blackjackValue(game.player) >= 21) {
      await sendReply(finishBlackjack(remoteJid, userLid, webMessage?.pushName));
      return;
    }

    await sendReply(renderTable(game));
  },
};
