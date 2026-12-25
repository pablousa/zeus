/**
 * 🎟️ /loteria — loteria semanal do grupo.
 * - /loteria            → mostra o pote, teus bilhetes e o sorteio
 * - /loteria comprar 3  → compra 3 bilhetes (🪙 500 cada, da carteira)
 * - /loteria 3          → também compra 3 bilhetes
 * Sorteio domingo às 20h: ganhador leva 90% do pote. 🎉
 */
import { PREFIX } from "../../../config.js";
import { WarningError } from "../../../errors/index.js";
import { onlyNumbers } from "../../../utils/index.js";
import {
  LOTTERY_TICKET_PRICE,
  buyLotteryTickets,
  drawLotteryIfDue,
  formatMoney,
  getAccount,
  getLottery,
  updateAccount,
} from "../../../utils/economy.js";

export default {
  name: "loteria",
  description: "🎟️ Loteria semanal do grupo: bilhete de 🪙 500, sorteio domingo.",
  commands: ["loteria", "lottery", "bilhete"],
  usage: `${PREFIX}loteria ou ${PREFIX}loteria comprar 3`,
  /**
   * @param {CommandHandleProps} props
   */
  handle: async ({ remoteJid, isGroup, userLid, fullArgs, webMessage, sendReply }) => {
    if (!isGroup) {
      throw new WarningError("🎟️ A economia só funciona dentro de um grupo!");
    }

    // 🎲 Se o sorteio de domingo já venceu, sorteia antes de tudo.
    const drawn = drawLotteryIfDue(remoteJid);
    if (drawn) {
      await sendReply(
        `🎟️ *RESULTADO DA LOTERIA!* 🎉\n` +
          `━━━━━━━━━━━━━━━━━━\n` +
          `🏆 Ganhador: @${onlyNumbers(drawn.winnerLid)}\n` +
          `💰 Prêmio: *${formatMoney(drawn.prize)}* (90% do pote de ${formatMoney(drawn.pot)})\n` +
          `🎟️ Bilhetes vendidos: ${drawn.totalTickets}\n\n` +
          `💡 Nova loteria já começou! Compre com ${PREFIX}loteria comprar 1`,
        [drawn.winnerLid],
      );
    }

    const tokens = (fullArgs || "").trim().toLowerCase().split(/\s+/).filter(Boolean);
    const wantsBuy = tokens[0] === "comprar" || /^\d+$/.test(tokens[0] || "");

    if (!wantsBuy) {
      const lottery = getLottery(remoteJid);
      const myTickets = lottery.tickets[userLid] || 0;
      const totalTickets = Object.values(lottery.tickets).reduce((s, n) => s + n, 0);
      const drawDate = new Date(lottery.endsAt).toLocaleString("pt-BR", {
        timeZone: "America/Sao_Paulo",
        weekday: "long",
        day: "2-digit",
        month: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
      });
      await sendReply(
        `🎟️ *LOTERIA DO GRUPO* 🎟️\n` +
          `━━━━━━━━━━━━━━━━━━\n` +
          `💰 Pote atual: *${formatMoney(lottery.pot)}*\n` +
          `🏆 Prêmio do ganhador: *${formatMoney(Math.floor(lottery.pot * 0.9))}* (90% do pote)\n` +
          `🎟️ Bilhetes vendidos: ${totalTickets}\n` +
          `🙋 Seus bilhetes: ${myTickets}\n` +
          `📅 Sorteio: ${drawDate}\n\n` +
          `👉 Comprar: ${PREFIX}loteria comprar 1 (bilhete ${formatMoney(LOTTERY_TICKET_PRICE)}, da carteira)\n` +
          `💡 Quanto mais bilhetes, mais chance de ganhar!`,
      );
      return;
    }

    const quantityToken = tokens[0] === "comprar" ? tokens[1] : tokens[0];
    const quantity = Math.floor(Number(quantityToken)) || 1;
    if (quantity < 1 || quantity > 1000) {
      throw new WarningError(
        `🎟️ Quantidade inválida!\n\n👉 Exemplo: ${PREFIX}loteria comprar 3`,
      );
    }

    const cost = quantity * LOTTERY_TICKET_PRICE;
    const account = getAccount(remoteJid, userLid, webMessage?.pushName);
    if (account.cash < cost) {
      throw new WarningError(
        `💸 Você só tem ${formatMoney(account.cash)} na carteira!\n\n` +
          `🎟️ ${quantity} bilhete(s) custam ${formatMoney(cost)}.\n` +
          `💡 Saque do banco com ${PREFIX}w tudo ou compre menos.`,
      );
    }

    updateAccount(remoteJid, userLid, (acc) => {
      acc.cash -= cost;
    }, webMessage?.pushName);
    const lottery = buyLotteryTickets(remoteJid, userLid, quantity, webMessage?.pushName);

    await sendReply(
      `🎟️ *Bilhete comprado!* 🍀\n\n` +
        `🎟️ Você comprou *${quantity}* bilhete(s) por ${formatMoney(cost)}\n` +
        `🙋 Seus bilhetes na loteria: ${lottery.tickets[userLid]}\n` +
        `💰 Pote atual: *${formatMoney(lottery.pot)}*\n\n` +
        `📅 Sorteio domingo às 20h. Boa sorte! 🤞`,
    );
  },
};
