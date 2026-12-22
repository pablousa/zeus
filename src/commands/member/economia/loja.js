/**
 * 🛒 /loja — itens para comprar com as moedas do jogo.
 * Cada item é permanente e dá uma vantagem. 🎮
 */
import { PREFIX } from "../../../config.js";
import { WarningError } from "../../../errors/index.js";
import {
  SHOP_ITEMS,
  formatMoney,
  getAccount,
  hasItem,
} from "../../../utils/economy.js";

export default {
  name: "loja",
  description: "🛒 Loja de itens da economia.",
  commands: ["loja", "shop", "store"],
  usage: `${PREFIX}loja`,
  /**
   * @param {CommandHandleProps} props
   */
  handle: async ({ remoteJid, isGroup, userLid, webMessage, sendReply }) => {
    if (!isGroup) {
      throw new WarningError("🛒 A economia só funciona dentro de um grupo!");
    }

    const account = getAccount(remoteJid, userLid, webMessage?.pushName);
    const lines = Object.entries(SHOP_ITEMS).map(([id, item]) => {
      const owned = hasItem(account, id) ? " ✅ *você já tem*" : "";
      return (
        `${item.emoji} *${item.name}* — ${formatMoney(item.price)}${owned}\n` +
        `   ${item.description}\n` +
        `   👉 ${PREFIX}comprar ${id}`
      );
    });

    await sendReply(
      `🛒 *LOJA DO GRUPO* 🛒\n` +
        `━━━━━━━━━━━━━━━━━━\n\n` +
        lines.join("\n\n") +
        `\n\n━━━━━━━━━━━━━━━━━━\n` +
        `💵 Sua carteira: ${formatMoney(account.cash)}\n` +
        `💡 A compra sai da carteira. Se o dinheiro estiver no banco, saque antes com ${PREFIX}w tudo\n` +
        `🎒 Veja seus itens com ${PREFIX}inv`,
    );
  },
};
