/**
 * 📋 /logs — últimas movimentações de moeda do grupo (só admin).
 * - /logs           → últimas 20 movimentações
 * - /logs @usuario  → movimentações daquela pessoa
 * Registros guardados por 30 dias. 🪙
 */
import { PREFIX } from "../../config.js";
import { WarningError } from "../../errors/index.js";
import { onlyNumbers } from "../../utils/index.js";
import { formatMoney, getEconomyLogs } from "../../utils/economy.js";

export default {
  name: "logs",
  description: "📋 Últimas movimentações de moeda do grupo (só admin).",
  commands: ["logs", "log", "historico"],
  usage: `${PREFIX}logs ou ${PREFIX}logs @usuario`,
  /**
   * @param {CommandHandleProps} props
   */
  handle: async ({ remoteJid, isGroup, args, isReply, replyLid, sendReply }) => {
    if (!isGroup) {
      throw new WarningError("📋 A economia só funciona dentro de um grupo!");
    }

    const targetLid = isReply
      ? replyLid
      : args?.[0]
        ? `${onlyNumbers(args[0])}@lid`
        : null;

    const logs = getEconomyLogs(remoteJid, { userLid: targetLid, limit: 20 });
    if (!logs.length) {
      throw new WarningError(
        "📋 Nenhuma movimentação registrada ainda neste grupo.\n\n" +
          "💡 Assim que alguém ganhar ou gastar moedas, aparece aqui.",
      );
    }

    const lines = logs.map((entry) => {
      const when = new Date(entry.at).toLocaleString("pt-BR", {
        day: "2-digit",
        month: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
      });
      const sign = entry.delta > 0 ? "🟢 +" : "🔴 −";
      return (
        `${when} • @${onlyNumbers(entry.userLid)} ${sign}${formatMoney(Math.abs(entry.delta))}` +
        ` (💵 ${formatMoney(entry.cash)} | 🏦 ${formatMoney(entry.bank)})`
      );
    });

    await sendReply(
      `📋 *LOGS DA ECONOMIA* 📋\n` +
        `━━━━━━━━━━━━━━━━━━\n` +
        (targetLid ? `👤 Movimentações de @${onlyNumbers(targetLid)}\n\n` : "") +
        lines.join("\n") +
        `\n\n💡 Registros dos últimos 30 dias. ` +
        `Use ${PREFIX}logs @usuario pra filtrar por pessoa.`,
      [...new Set(logs.map((entry) => entry.userLid))],
    );
  },
};
