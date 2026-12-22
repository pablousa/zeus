/**
 * 🏃 /recusar — recusa um desafio de poker ♠️ ou rinha 🐓.
 * A aposta de quem desafiou é devolvida.
 */
import { PREFIX } from "../../../config.js";
import { WarningError } from "../../../errors/index.js";
import { onlyNumbers } from "../../../utils/index.js";
import {
  clearChallenge,
  formatMoney,
  getChallenge,
  updateAccount,
} from "../../../utils/economy.js";

export default {
  name: "recusar",
  description: "🏃 Recusa um desafio de poker ou rinha.",
  commands: ["recusar", "refuse"],
  usage: `${PREFIX}recusar`,
  /**
   * @param {CommandHandleProps} props
   */
  handle: async ({ remoteJid, isGroup, userLid, sendReply }) => {
    if (!isGroup) {
      throw new WarningError("🏃 A economia só funciona dentro de um grupo!");
    }

    const challenge = getChallenge(remoteJid, userLid);
    if (!challenge) {
      throw new WarningError("🤔 Ninguém te desafiou ainda.");
    }

    updateAccount(remoteJid, challenge.from, (acc) => {
      acc.cash += challenge.bet;
    });
    clearChallenge(remoteJid, userLid);

    await sendReply(
      `🏃 @${onlyNumbers(userLid)} recusou o desafio de @${onlyNumbers(challenge.from)}!\n\n` +
        `💸 A aposta de ${formatMoney(challenge.bet)} foi devolvida.`,
      [challenge.from, userLid],
    );
  },
};
