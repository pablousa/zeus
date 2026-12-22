/**
 * 🪙 /tirarmoedas — admin retira moedas de alguém (carteira, depois banco).
 * Exemplo: /tirarmoedas @usuario 1000
 */
import { PREFIX } from "../../config.js";
import { WarningError } from "../../errors/index.js";
import { onlyNumbers } from "../../utils/index.js";
import {
  formatMoney,
  getAccount,
  parseAmount,
  updateAccount,
} from "../../utils/economy.js";

export default {
  name: "tirarmoedas",
  description: "🪙 Admin retira moedas de uma pessoa.",
  commands: ["tirarmoedas", "removemoedas", "removecoins"],
  usage: `${PREFIX}tirarmoedas @usuario 1000`,
  /**
   * @param {CommandHandleProps} props
   */
  handle: async ({ remoteJid, isGroup, fullArgs, isReply, replyLid, userLid, sendReply }) => {
    if (!isGroup) {
      throw new WarningError("🪙 A economia só funciona dentro de um grupo!");
    }

    const tokens = String(fullArgs || "").trim().split(/\s+/).filter(Boolean);
    let targetLid = isReply ? replyLid : null;
    // "eu"/"mim" = o próprio admin; só o valor também é pra ele mesmo.
    if (!targetLid && tokens.length && /^(eu|mim)$/i.test(tokens[0])) {
      targetLid = userLid;
      tokens.shift();
    } else if (!targetLid && tokens.length === 1 && /^\d/.test(tokens[0])) {
      targetLid = userLid;
    }
    if (!targetLid && tokens.length && /\d{5,}/.test(tokens[0])) {
      targetLid = `${onlyNumbers(tokens.shift())}@lid`;
    } else if (targetLid && tokens.length && /\d{5,}/.test(tokens[0])) {
      tokens.shift();
    }

    const account = targetLid ? getAccount(remoteJid, targetLid) : null;
    const total = account ? account.cash + account.bank : 0;
    const amount = parseAmount(tokens[0], total);
    if (!targetLid || !amount || amount <= 0) {
      throw new WarningError(
        `🪙 Como retirar moedas (só admin):\n\n` +
          `👉 ${PREFIX}tirarmoedas @usuario 1000\n` +
          `👉 ${PREFIX}tirarmoedas @usuario tudo\n\n` +
          `💡 Pra você mesmo: ${PREFIX}tirarmoedas eu 1000 ou só ${PREFIX}tirarmoedas 1000`,
      );
    }
    if (amount > total) {
      throw new WarningError(
        `💸 @${onlyNumbers(targetLid)} só tem ${formatMoney(total)} no total!`,
      );
    }

    const updated = updateAccount(remoteJid, targetLid, (acc) => {
      const fromCash = Math.min(acc.cash, amount);
      acc.cash -= fromCash;
      acc.bank -= amount - fromCash;
    });

    await sendReply(
      `🪙 O admin retirou *${formatMoney(amount)}* de @${onlyNumbers(targetLid)}.\n\n` +
        `💵 Carteira: ${formatMoney(updated.cash)}\n` +
        `🏦 Banco: ${formatMoney(updated.bank)}`,
      [targetLid],
    );
  },
};
