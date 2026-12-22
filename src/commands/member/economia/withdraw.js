/**
 * 🏧 /withdraw valor — saca moedas do banco para a carteira.
 * Uso: /withdraw 500  |  /withdraw tudo  |  /withdraw metade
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
  name: "withdraw",
  description: "🏧 Saca moedas do banco para a carteira.",
  commands: ["withdraw", "sacar", "with", "wd", "sac", "w"],
  usage: `${PREFIX}withdraw 500 ou ${PREFIX}withdraw tudo`,
  /**
   * @param {CommandHandleProps} props
   */
  handle: async ({ remoteJid, isGroup, userLid, fullArgs, webMessage, sendReply }) => {
    if (!isGroup) {
      throw new WarningError("🏧 A economia só funciona dentro de um grupo!");
    }

    const account = getAccount(remoteJid, userLid, webMessage?.pushName);
    const amount = parseAmount(fullArgs, account.bank);

    if (!amount) {
      throw new InvalidParameterError(
        `🏧 Quanto você quer sacar?\n\n` +
          `👉 ${PREFIX}withdraw 500\n` +
          `👉 ${PREFIX}withdraw tudo\n` +
          `👉 ${PREFIX}withdraw metade\n\n` +
          `🏦 Seu banco: ${formatMoney(account.bank)}`,
      );
    }
    if (amount > account.bank) {
      throw new WarningError(
        `🏦 Você só tem ${formatMoney(account.bank)} no banco!\n\n💡 Tente ${PREFIX}withdraw tudo`,
      );
    }

    const updated = updateAccount(remoteJid, userLid, (acc) => {
      acc.bank -= amount;
      acc.cash += amount;
    }, webMessage?.pushName);

    await sendReply(
      `🏧 *Saque feito!*\n\n` +
        `✅ Sacado: *${formatMoney(amount)}*\n` +
        `💵 Carteira: ${formatMoney(updated.cash)}\n` +
        `🏦 Banco: ${formatMoney(updated.bank)}\n\n` +
        `⚠️ Cuidado: dinheiro na carteira pode ser roubado com ${PREFIX}rob!`,
    );
  },
};
