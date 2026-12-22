/**
 * 🎒 /inv — seus itens comprados na /loja.
 */
import { PREFIX } from "../../../config.js";
import { WarningError } from "../../../errors/index.js";
import {
  SHOP_ITEMS,
  formatMoney,
  getAccount,
} from "../../../utils/economy.js";

export default {
  name: "inventario",
  description: "🎒 Seus itens da loja.",
  commands: ["inventario", "inv", "itens"],
  usage: `${PREFIX}inv`,
  /**
   * @param {CommandHandleProps} props
   */
  handle: async ({ remoteJid, isGroup, userLid, webMessage, sendReply }) => {
    if (!isGroup) {
      throw new WarningError("🎒 A economia só funciona dentro de um grupo!");
    }

    const account = getAccount(remoteJid, userLid, webMessage?.pushName);
    const owned = (account.inventory || [])
      .filter((id) => SHOP_ITEMS[id])
      .map((id) => {
        const item = SHOP_ITEMS[id];
        return `${item.emoji} *${item.name}* — ${item.description}`;
      });

    await sendReply(
      `🎒 *SEU INVENTÁRIO*\n` +
        `━━━━━━━━━━━━━━━━━━\n\n` +
        (owned.length
          ? owned.join("\n")
          : `😢 Você ainda não tem nenhum item.\n\n🛒 Veja a loja com ${PREFIX}loja`) +
        `\n\n💵 Carteira: ${formatMoney(account.cash)}\n` +
        `🏦 Banco: ${formatMoney(account.bank)}`,
    );
  },
};
