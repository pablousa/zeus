/**
 * 🏦 /deposit valor — guarda moedas da carteira no banco.
 * Uso: /deposit 500  |  /deposit tudo  |  /deposit metade
 */
import { PREFIX } from "../../../config.js";
import { InvalidParameterError, WarningError } from "../../../errors/index.js";
import {
  formatMoney,
  getAccount,
  parseAmount,
  updateAccount,
} from "../../../utils/economy.js";

export default {
  name: "deposit",
  description: "🏦 Deposita moedas da carteira no banco (protegido de roubo).",
  commands: ["deposit", "depositar", "dep"],
  usage: `${PREFIX}deposit 500 ou ${PREFIX}deposit tudo`,
  /**
   * @param {CommandHandleProps} props
   */
  handle: async ({ remoteJid, isGroup, userLid, fullArgs, webMessage, sendReply }) => {
    if (!isGroup) {
      throw new WarningError("🏦 A economia só funciona dentro de um grupo!");
    }

    const account = getAccount(remoteJid, userLid, webMessage?.pushName);
    const amount = parseAmount(fullArgs, account.cash);

    if (!amount) {
      throw new InvalidParameterError(
        `🏦 Quanto você quer depositar?\n\n` +
          `👉 ${PREFIX}deposit 500\n` +
          `👉 ${PREFIX}deposit tudo\n` +
          `👉 ${PREFIX}deposit metade\n\n` +
          `💵 Sua carteira: ${formatMoney(account.cash)}`,
      );
    }
    if (amount > account.cash) {
      throw new WarningError(
        `💵 Você só tem ${formatMoney(account.cash)} na carteira!\n\n💡 Tente ${PREFIX}deposit tudo`,
      );
    }

    const updated = updateAccount(remoteJid, userLid, (acc) => {
      acc.cash -= amount;
      acc.bank += amount;
    }, webMessage?.pushName);

    await sendReply(
      `🏦 *Depósito feito!*\n\n` +
        `✅ Depositado: *${formatMoney(amount)}*\n` +
        `💵 Carteira: ${formatMoney(updated.cash)}\n` +
        `🏦 Banco: ${formatMoney(updated.bank)}\n\n` +
        `🔒 Agora esse dinheiro está protegido de roubo!`,
    );
  },
};
