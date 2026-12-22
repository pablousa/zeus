/**
 * 🎁 /give @usuario valor — transfere moedas da sua carteira.
 * Uso: /give @usuario 500
 */
import { PREFIX } from "../../../config.js";
import { InvalidParameterError, WarningError } from "../../../errors/index.js";
import { onlyNumbers } from "../../../utils/index.js";
import {
  formatMoney,
  getAccount,
  parseAmount,
  updateAccount,
} from "../../../utils/economy.js";

export default {
  name: "give",
  description: "🎁 Transfere moedas da sua carteira para outro jogador.",
  commands: ["give", "pagar", "transferir", "pay", "gv"],
  usage: `${PREFIX}give @usuario 500`,
  /**
   * @param {CommandHandleProps} props
   */
  handle: async ({ remoteJid, isGroup, userLid, fullArgs, isReply, replyLid, webMessage, sendReply }) => {
    if (!isGroup) {
      throw new WarningError("🎁 A economia só funciona dentro de um grupo!");
    }

    const tokens = String(fullArgs || "").trim().split(/\s+/).filter(Boolean);
    const targetLid = isReply
      ? replyLid
      : tokens[0]
        ? `${onlyNumbers(tokens[0])}@lid`
        : null;
    const amountText = isReply ? tokens[0] : tokens[1];

    if (!targetLid || !amountText) {
      throw new InvalidParameterError(
        `🎁 Para quem e quanto você quer transferir?\n\n` +
          `👉 Exemplo: ${PREFIX}give @usuario 500\n` +
          `💡 Ou responda a mensagem da pessoa com ${PREFIX}give 500`,
      );
    }
    if (targetLid === userLid) {
      throw new WarningError("🤦 Você não pode transferir para você mesmo!");
    }

    const account = getAccount(remoteJid, userLid, webMessage?.pushName);
    const amount = parseAmount(amountText, account.cash);
    if (!amount) {
      throw new InvalidParameterError(
        `🔢 Valor inválido!\n\n👉 Exemplo: ${PREFIX}give @usuario 500`,
      );
    }
    if (amount > account.cash) {
      throw new WarningError(
        `💵 Você só tem ${formatMoney(account.cash)} na carteira!\n\n` +
          `💡 Saque do banco primeiro: ${PREFIX}withdraw ${amount}`,
      );
    }

    updateAccount(remoteJid, targetLid, (acc) => {
      acc.cash += amount;
    });
    const updated = updateAccount(remoteJid, userLid, (acc) => {
      acc.cash -= amount;
    }, webMessage?.pushName);

    await sendReply(
      `🎁 *Transferência feita!*\n\n` +
        `💸 Você enviou *${formatMoney(amount)}* para @${onlyNumbers(targetLid)}\n` +
        `💵 Sua carteira: ${formatMoney(updated.cash)}`,
      [targetLid],
    );
  },
};
