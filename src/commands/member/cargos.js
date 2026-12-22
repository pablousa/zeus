/**
 * 🎖️ /cargos — lista os cargos do grupo.
 */
import { PREFIX } from "../../config.js";
import { WarningError } from "../../errors/index.js";
import { countRoleMembers, getRoles } from "../../utils/economy.js";

export default {
  name: "cargos",
  description: "🎖️ Lista os cargos do grupo.",
  commands: ["cargos", "roles"],
  usage: `${PREFIX}cargos`,
  /**
   * @param {CommandHandleProps} props
   */
  handle: async ({ remoteJid, isGroup, sendReply }) => {
    if (!isGroup) {
      throw new WarningError("🎖️ Cargos só funcionam dentro de um grupo!");
    }

    const roles = getRoles(remoteJid);
    const entries = Object.entries(roles);
    if (!entries.length) {
      await sendReply(
        `🎖️ *CARGOS DO GRUPO*\n━━━━━━━━━━━━━━━━━━\n\n` +
          `😢 Ainda não tem nenhum cargo aqui.\n\n` +
          `👑 Admins podem criar com:\n${PREFIX}criarcargo 👑 Rei do Grupo`,
      );
      return;
    }

    const lines = entries.map(([key, role]) => {
      const count = countRoleMembers(remoteJid, key);
      return `${role.emoji} *${role.name}* — ${count} ${count === 1 ? "pessoa" : "pessoas"}`;
    });

    await sendReply(
      `🎖️ *CARGOS DO GRUPO*\n━━━━━━━━━━━━━━━━━━\n\n` +
        lines.join("\n") +
        `\n\n👤 Seu cargo aparece no ${PREFIX}perfil`,
    );
  },
};
