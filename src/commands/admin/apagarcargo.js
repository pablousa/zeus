/**
 * 🎖️ /apagarcargo — apaga um cargo do grupo (só admins).
 * Exemplo: /apagarcargo Rei do Grupo
 */
import { PREFIX } from "../../config.js";
import { WarningError } from "../../errors/index.js";
import { deleteRole } from "../../utils/economy.js";

export default {
  name: "apagarcargo",
  description: "🎖️ Apaga um cargo do grupo.",
  commands: ["apagarcargo", "excluircargo"],
  usage: `${PREFIX}apagarcargo Rei do Grupo`,
  /**
   * @param {CommandHandleProps} props
   */
  handle: async ({ remoteJid, isGroup, fullArgs, sendReply }) => {
    if (!isGroup) {
      throw new WarningError("🎖️ Cargos só funcionam dentro de um grupo!");
    }

    const name = String(fullArgs || "").trim();
    if (!name) {
      throw new WarningError(`🎖️ Qual cargo apagar?\n\n👉 Exemplo: ${PREFIX}apagarcargo Rei do Grupo`);
    }

    const removed = deleteRole(remoteJid, name);
    if (!removed) {
      throw new WarningError(`⚠️ Não existe cargo chamado *${name}* neste grupo!`);
    }

    await sendReply(
      `🗑️ Cargo ${removed.emoji} *${removed.name}* apagado.\n` +
        `Quem tinha ele ficou sem cargo.`,
    );
  },
};
