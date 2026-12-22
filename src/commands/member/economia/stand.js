/**
 * 🃏 /stand — para de pedir cartas no blackjack e revela o dealer.
 */
import { PREFIX } from "../../../config.js";
import { WarningError } from "../../../errors/index.js";
import { finishBlackjack } from "../../../utils/blackjack.js";
import { getAccount } from "../../../utils/economy.js";

export default {
  name: "stand",
  description: "🃏 Para no blackjack e revela a mão do dealer.",
  commands: ["stand", "parar", "ficar"],
  usage: `${PREFIX}stand`,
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

    await sendReply(finishBlackjack(remoteJid, userLid, webMessage?.pushName));
  },
};
