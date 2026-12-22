/**
 * 🏆 /leaderboard — ranking dos mais ricos do grupo.
 */
import { PREFIX } from "../../../config.js";
import { WarningError } from "../../../errors/index.js";
import { onlyNumbers } from "../../../utils/index.js";
import { formatMoney, getEconomyLeaderboard } from "../../../utils/economy.js";

const MEDALS = ["🥇", "🥈", "🥉"];

export default {
  name: "leaderboard",
  description: "🏆 Mostra os jogadores mais ricos do grupo.",
  commands: ["leaderboard", "ricos", "topricos", "lb", "top"],
  usage: `${PREFIX}leaderboard`,
  /**
   * @param {CommandHandleProps} props
   */
  handle: async ({ remoteJid, isGroup, sendReply }) => {
    if (!isGroup) {
      throw new WarningError("🏆 A economia só funciona dentro de um grupo!");
    }

    const ranking = getEconomyLeaderboard(remoteJid, 10);
    if (!ranking.length) {
      await sendReply(
        `🏆 *Ranking de riqueza*\n\n` +
          `😴 Ainda ninguém tem moedas neste grupo.\n\n` +
          `🎁 Comece com ${PREFIX}daily\n` +
          `💼 Ou trabalhe com ${PREFIX}work`,
      );
      return;
    }

    // Marca a pessoa (@) em vez de depender do nome salvo:
    // assim aparece o nome de verdade mesmo se ela nunca usou a economia.
    const lines = ranking.map(
      (entry, index) =>
        `${MEDALS[index] || `${index + 1}º`} @${onlyNumbers(entry.userLid)} — ${formatMoney(entry.total)}`,
    );

    await sendReply(
      `🏆 *Os mais ricos do grupo*\n\n${lines.join("\n")}\n\n` +
        `💡 Quer subir no ranking? ${PREFIX}daily todo dia + ${PREFIX}work`,
      ranking.map((entry) => entry.userLid),
    );
  },
};
