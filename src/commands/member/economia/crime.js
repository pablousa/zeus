/**
 * 🕵️ /crime — tenta um crime: pode ganhar bem ou pagar multa.
 * A cada 2 horas. Dinheiro fictício, só do jogo. 🎮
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

const SUCCESS = [
  "🕵️ Você vendeu umas peças raras no mercado paralelo",
  "🎭 Você aplicou um golpe de mestre (no jogo!)",
  "💎 Você achou um comprador misterioso para a mercadoria",
];

const FAIL = [
  "🚨 A polícia do jogo te pegou no flagra",
  "📹 As câmeras gravaram tudo",
  "🐕 O cachorro do vizinho entregou você",
];

export default {
  name: "crime",
  description: "🕵️ Tenta um crime no jogo: ganho alto, risco de multa.",
  commands: ["crime", "cr"],
  usage: `${PREFIX}crime`,
  /**
   * @param {CommandHandleProps} props
   */
  handle: async ({ remoteJid, isGroup, userLid, webMessage, sendReply }) => {
    if (!isGroup) {
      throw new WarningError("🕵️ A economia só funciona dentro de um grupo!");
    }

    const account = getAccount(remoteJid, userLid, webMessage?.pushName);
    const remaining = cooldownRemaining(account.lastCrime, COOLDOWNS.crime);
    if (remaining > 0) {
      throw new WarningError(
        `🌡️ A polícia do jogo está de olho em você!\n\n⏳ Espere *${formatCooldown(remaining)}* para tentar de novo.`,
      );
    }

    // 🔫 Com a arminha da /loja, a chance sobe de 60% para 75%.
    const chance = hasItem(account, "arminha") ? 0.75 : 0.6;
    const succeeded = Math.random() < chance;

    if (succeeded) {
      const gain = randomBetween(200, 600);
      const updated = updateAccount(remoteJid, userLid, (acc) => {
        acc.cash += gain;
        acc.lastCrime = Date.now();
      }, webMessage?.pushName);
      const story = SUCCESS[Math.floor(Math.random() * SUCCESS.length)];
      await sendReply(
        `${story} e faturou *${formatMoney(gain)}*!\n\n` +
          `💵 Carteira: ${formatMoney(updated.cash)}\n\n` +
          `💡 Corre pro banco: ${PREFIX}deposit tudo`,
      );
      return;
    }

    const fine = randomBetween(100, 300);
    const updated = updateAccount(remoteJid, userLid, (acc) => {
      // A multa sai primeiro da carteira, depois do banco.
      const fromCash = Math.min(acc.cash, fine);
      acc.cash -= fromCash;
      acc.bank -= Math.min(acc.bank, fine - fromCash);
      acc.lastCrime = Date.now();
    }, webMessage?.pushName);
    const story = FAIL[Math.floor(Math.random() * FAIL.length)];
    await sendReply(
      `${story}!\n\n` +
        `💸 Multa: *${formatMoney(fine)}*\n` +
        `💵 Carteira: ${formatMoney(updated.cash)}\n` +
        `🏦 Banco: ${formatMoney(updated.bank)}\n\n` +
        `💡 Quer dinheiro seguro? Use ${PREFIX}work`,
    );
  },
};
