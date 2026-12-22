/**
 * 💰 /balance — mostra carteira, banco e total.
 * Uso: /balance  ou  /balance @usuario
 */
import { PREFIX } from "../../../config.js";
import { WarningError } from "../../../errors/index.js";
import { onlyNumbers } from "../../../utils/index.js";
import { formatMoney, getAccount } from "../../../utils/economy.js";

export default {
  name: "balance",
  description: "💰 Mostra seu dinheiro na carteira e no banco.",
  commands: ["balance", "bal", "carteira", "dinheiro"],
  usage: `${PREFIX}balance ou ${PREFIX}balance @usuario`,
  /**
   * @param {CommandHandleProps} props
   */
  handle: async ({ remoteJid, isGroup, userLid, args, isReply, replyLid, sendReply }) => {
    if (!isGroup) {
      throw new WarningError("💰 A economia só funciona dentro de um grupo!");
    }

    const targetLid = isReply
      ? replyLid
      : args[0]
        ? `${onlyNumbers(args[0])}@lid`
        : userLid;

    const account = getAccount(remoteJid, targetLid);
    const total = account.cash + account.bank;
    const isSelf = targetLid === userLid;

    await sendReply(
      `💰 *${isSelf ? "Seu saldo" : "Saldo do jogador"}*\n\n` +
        `💵 *Carteira:* ${formatMoney(account.cash)}\n` +
        `🏦 *Banco:* ${formatMoney(account.bank)}\n` +
        `🧮 *Total:* ${formatMoney(total)}\n\n` +
        `💡 Dinheiro na carteira pode ser roubado com ${PREFIX}rob.\n` +
        `🔒 Proteja o seu com ${PREFIX}deposit tudo`,
      isSelf ? [] : [targetLid],
    );
  },
};
