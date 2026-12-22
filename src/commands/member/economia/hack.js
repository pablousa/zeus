/**
 * 💻 /hack @usuario — tenta invadir o BANCO de outro jogador.
 * O banco não é 100% seguro, mas é bem mais difícil que a carteira:
 * - Chance base: 10%
 * - Com 💻 Computador da /loja: 25%
 * - Se a vítima tiver 🛡️ Antivírus: -10% de chance
 * A cada 4 horas. Se falhar, multa pesada. Dinheiro fictício. 🎮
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
  name: "hack",
  description: "💻 Tenta invadir o banco de outro jogador.",
  commands: ["hack", "hackear", "invadir"],
  usage: `${PREFIX}hack @usuario`,
  /**
   * @param {CommandHandleProps} props
   */
  handle: async ({ remoteJid, isGroup, userLid, args, isReply, replyLid, webMessage, sendReply }) => {
    if (!isGroup) {
      throw new WarningError("💻 A economia só funciona dentro de um grupo!");
    }

    const targetLid = isReply
      ? replyLid
      : args[0]
        ? `${onlyNumbers(args[0])}@lid`
        : null;

    if (!targetLid) {
      throw new InvalidParameterError(
        `💻 Quem você quer hackear?\n\n👉 Exemplo: ${PREFIX}hack @usuario\n💡 Ou responda a mensagem da pessoa com ${PREFIX}hack`,
      );
    }
    if (targetLid === userLid) {
      throw new WarningError("🤦 Você não pode hackear você mesmo!");
    }

    const account = getAccount(remoteJid, userLid, webMessage?.pushName);
    const remaining = cooldownRemaining(account.lastHack, COOLDOWNS.hack);
    if (remaining > 0) {
      throw new WarningError(
        `🌡️ Seu IP foi rastreado no último hack!\n\n⏳ Espere *${formatCooldown(remaining)}* para tentar de novo.`,
      );
    }

    const target = getAccount(remoteJid, targetLid);
    if (target.bank < 500) {
      throw new WarningError(
        `🏦 @${onlyNumbers(targetLid)} tem só ${formatMoney(target.bank)} no banco.\n\n💡 Não vale o risco: precisa ter pelo menos ${formatMoney(500)} no banco.`,
      );
    }

    // 🎯 Chance de sucesso: base 10%, +15% com computador,
    // -10% se a vítima tiver antivírus.
    let chance = 0.1;
    if (hasItem(account, "computador")) {
      chance += 0.15;
    }
    if (hasItem(target, "antivirus")) {
      chance -= 0.1;
    }
    chance = Math.max(0.02, chance);

    const succeeded = Math.random() < chance;

    if (succeeded) {
      const percent = randomBetween(5, 15);
      const stolen = Math.max(1, Math.floor((target.bank * percent) / 100));
      updateAccount(remoteJid, targetLid, (acc) => {
        acc.bank -= stolen;
      });
      const updated = updateAccount(remoteJid, userLid, (acc) => {
        acc.cash += stolen;
        acc.lastHack = Date.now();
      }, webMessage?.pushName);
      await sendReply(
        `💻 *Hack bem-sucedido!* 🏦💸\n\n` +
          `Você invadiu o banco de @${onlyNumbers(targetLid)} e levou *${formatMoney(stolen)}*\n` +
          `💵 Sua carteira: ${formatMoney(updated.cash)}\n\n` +
          `💡 Deposite rápido: ${PREFIX}dep tudo`,
        [targetLid],
      );
      return;
    }

    const fine = randomBetween(300, 600);
    const updated = updateAccount(remoteJid, userLid, (acc) => {
      const fromCash = Math.min(acc.cash, fine);
      acc.cash -= fromCash;
      acc.bank -= Math.min(acc.bank, fine - fromCash);
      acc.lastHack = Date.now();
    }, webMessage?.pushName);
    await sendReply(
      `🚨 *O banco bloqueou seu hack em @${onlyNumbers(targetLid)}!*\n\n` +
        `💸 Multa: *${formatMoney(fine)}*\n` +
        `💵 Carteira: ${formatMoney(updated.cash)}\n` +
        `🏦 Banco: ${formatMoney(updated.bank)}\n\n` +
        `💡 Um 💻 Computador da ${PREFIX}loja aumenta sua chance!`,
      [targetLid],
    );
  },
};
