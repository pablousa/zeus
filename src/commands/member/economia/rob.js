/**
 * 🥷 /rob @usuario — tenta roubar a carteira de outro jogador.
 * Só rouba o que está na 💵 carteira. Para o banco, use /hack.
 * A cada 2 horas. Se falhar, paga multa.
 */
import { PREFIX } from "../../../config.js";
import { InvalidParameterError, WarningError } from "../../../errors/index.js";
import { onlyNumbers } from "../../../utils/index.js";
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
  name: "rob",
  description: "🥷 Tenta roubar moedas da carteira de outro jogador.",
  commands: ["rob", "roubar"],
  usage: `${PREFIX}rob @usuario`,
  /**
   * @param {CommandHandleProps} props
   */
  handle: async ({ remoteJid, isGroup, userLid, args, isReply, replyLid, webMessage, sendReply }) => {
    if (!isGroup) {
      throw new WarningError("🥷 A economia só funciona dentro de um grupo!");
    }

    const targetLid = isReply
      ? replyLid
      : args[0]
        ? `${onlyNumbers(args[0])}@lid`
        : null;

    if (!targetLid) {
      throw new InvalidParameterError(
        `🥷 Quem você quer roubar?\n\n👉 Exemplo: ${PREFIX}rob @usuario\n💡 Ou responda a mensagem da pessoa com ${PREFIX}rob`,
      );
    }
    if (targetLid === userLid) {
      throw new WarningError("🤦 Você não pode roubar você mesmo!");
    }

    const account = getAccount(remoteJid, userLid, webMessage?.pushName);
    const remaining = cooldownRemaining(account.lastRob, COOLDOWNS.rob);
    if (remaining > 0) {
      throw new WarningError(
        `🌡️ Você está sendo vigiado depois do último roubo!\n\n⏳ Espere *${formatCooldown(remaining)}* para tentar de novo.`,
      );
    }

    const target = getAccount(remoteJid, targetLid);
    if (target.cash < 100) {
      throw new WarningError(
        `🪙 @${onlyNumbers(targetLid)} tem só ${formatMoney(target.cash)} na carteira.\n\n💡 Não vale o risco: precisa ter pelo menos ${formatMoney(100)} na carteira.`,
      );
    }

    // 🛡️ Se a vítima tiver antivírus, sua chance cai 10%.
    const chance = hasItem(target, "antivirus") ? 0.35 : 0.45;
    const succeeded = Math.random() < chance;

    if (succeeded) {
      const percent = randomBetween(10, 30);
      const stolen = Math.max(1, Math.floor((target.cash * percent) / 100));
      updateAccount(remoteJid, targetLid, (acc) => {
        acc.cash -= stolen;
      });
      const updated = updateAccount(remoteJid, userLid, (acc) => {
        acc.cash += stolen;
        acc.lastRob = Date.now();
      }, webMessage?.pushName);
      await sendReply(
        `🥷 *Roubo bem-sucedido!*\n\n` +
          `💸 Você roubou *${formatMoney(stolen)}* de @${onlyNumbers(targetLid)}\n` +
          `💵 Sua carteira: ${formatMoney(updated.cash)}\n\n` +
          `💡 Deposite rápido antes que roubem de você: ${PREFIX}deposit tudo`,
        [targetLid],
      );
      return;
    }

    const fine = randomBetween(100, 300);
    const updated = updateAccount(remoteJid, userLid, (acc) => {
      const fromCash = Math.min(acc.cash, fine);
      acc.cash -= fromCash;
      acc.bank -= Math.min(acc.bank, fine - fromCash);
      acc.lastRob = Date.now();
    }, webMessage?.pushName);
    await sendReply(
      `🚨 *Você foi pego tentando roubar @${onlyNumbers(targetLid)}!*\n\n` +
        `💸 Multa: *${formatMoney(fine)}*\n` +
        `💵 Carteira: ${formatMoney(updated.cash)}\n` +
        `🏦 Banco: ${formatMoney(updated.bank)}`,
      [targetLid],
    );
  },
};
