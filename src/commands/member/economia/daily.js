/**
 * 🎁 /daily — recompensa diária (a cada 24 horas).
 */
import { PREFIX } from "../../../config.js";
import { WarningError } from "../../../errors/index.js";
import {
  COOLDOWNS,
  cooldownRemaining,
  formatCooldown,
  formatMoney,
  getAccount,
  hasItem,
  randomBetween,
  updateAccount,
} from "../../../utils/economy.js";

export default {
  name: "daily",
  description: "🎁 Coleta sua recompensa diária de moedas.",
  commands: ["daily", "diario", "recompensa", "dia"],
  usage: `${PREFIX}daily`,
  /**
   * @param {CommandHandleProps} props
   */
  handle: async ({ remoteJid, isGroup, userLid, webMessage, sendReply }) => {
    if (!isGroup) {
      throw new WarningError("🎁 A economia só funciona dentro de um grupo!");
    }

    const account = getAccount(remoteJid, userLid, webMessage?.pushName);
    const remaining = cooldownRemaining(account.lastDaily, COOLDOWNS.daily);
    if (remaining > 0) {
      throw new WarningError(
        `⏳ Você já coletou hoje!\n\n🎁 Volte em *${formatCooldown(remaining)}* para coletar de novo.`,
      );
    }

    // 🍀 Com o trevo da sorte da /loja, +250 de bônus.
    const total = randomBetween(500, 1000) + (hasItem(account, "trevo") ? 250 : 0);

    const updated = updateAccount(remoteJid, userLid, (acc) => {
      acc.cash += total;
      acc.lastDaily = Date.now();
    }, webMessage?.pushName);

    await sendReply(
      `🎁 *Recompensa diária coletada!*\n\n` +
        `🪙 Você ganhou *${formatMoney(total)}*\n` +
        `💵 Carteira agora: ${formatMoney(updated.cash)}\n\n` +
        `💡 Deposite no banco com ${PREFIX}deposit tudo para ninguém roubar!`,
    );
  },
};
