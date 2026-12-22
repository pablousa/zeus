/**
 * 🛍️ /comprar <item> — compra um item da /loja.
 * Exemplo: /comprar arminha
 */
import { PREFIX } from "../../../config.js";
import { InvalidParameterError, WarningError } from "../../../errors/index.js";
import {
  SHOP_ITEMS,
  formatMoney,
  getAccount,
  hasItem,
  updateAccount,
} from "../../../utils/economy.js";

export default {
  name: "comprar",
  description: "🛍️ Compra um item da loja.",
  commands: ["comprar", "buy"],
  usage: `${PREFIX}comprar arminha`,
  /**
   * @param {CommandHandleProps} props
   */
  handle: async ({ remoteJid, isGroup, userLid, fullArgs, args, webMessage, sendReply }) => {
    if (!isGroup) {
      throw new WarningError("🛍️ A economia só funciona dentro de um grupo!");
    }

    const itemId = String(fullArgs || args?.[0] || "")
      .trim()
      .toLowerCase()
      .split(/\s+/)[0];
    const item = SHOP_ITEMS[itemId];

    if (!item) {
      throw new InvalidParameterError(
        `🛍️ Qual item você quer comprar?\n\n` +
          `👉 Exemplo: ${PREFIX}comprar arminha\n` +
          `📋 Veja todos os itens com ${PREFIX}loja`,
      );
    }

    const account = getAccount(remoteJid, userLid, webMessage?.pushName);
    if (hasItem(account, itemId)) {
      throw new WarningError(
        `${item.emoji} Você já tem *${item.name}*!\n\n💡 Cada item só precisa comprar uma vez.`,
      );
    }
    if (account.cash < item.price) {
      throw new WarningError(
        `💸 Faltam moedas!\n\n` +
          `${item.emoji} *${item.name}* custa ${formatMoney(item.price)}\n` +
          `💵 Sua carteira: ${formatMoney(account.cash)}\n\n` +
          `💡 Se tiver dinheiro no banco, saque com ${PREFIX}w tudo`,
      );
    }

    const updated = updateAccount(remoteJid, userLid, (acc) => {
      acc.cash -= item.price;
      acc.inventory.push(itemId);
    }, webMessage?.pushName);

    await sendReply(
      `🎉 *Compra feita!*\n\n` +
        `${item.emoji} Você comprou *${item.name}* por ${formatMoney(item.price)}\n` +
        `✨ ${item.description}\n\n` +
        `💵 Carteira agora: ${formatMoney(updated.cash)}\n` +
        `🎒 Seus itens: ${PREFIX}inv`,
    );
  },
};
