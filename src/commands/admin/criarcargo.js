/**
 * 🎖️ /criarcargo — cria um cargo novo no grupo (só admins).
 * Exemplo: /criarcargo 👑 Rei do Grupo
 */
import { PREFIX } from "../../config.js";
import { WarningError } from "../../errors/index.js";
import { createRole } from "../../utils/economy.js";

export default {
  name: "criarcargo",
  description: "🎖️ Cria um cargo novo no grupo.",
  commands: ["criarcargo", "novocargo"],
  usage: `${PREFIX}criarcargo 👑 Rei do Grupo`,
  /**
   * @param {CommandHandleProps} props
   */
  handle: async ({ remoteJid, isGroup, fullArgs, sendReply }) => {
    if (!isGroup) {
      throw new WarningError("🎖️ Cargos só funcionam dentro de um grupo!");
    }

    const tokens = String(fullArgs || "").trim().split(/\s+/).filter(Boolean);
    if (!tokens.length) {
      throw new WarningError(
        `🎖️ Como criar um cargo:\n\n` +
          `👉 ${PREFIX}criarcargo 👑 Rei do Grupo\n` +
          `👉 ${PREFIX}criarcargo Ladrão Profissional\n\n` +
          `💡 O emoji é opcional. Depois dê o cargo com ${PREFIX}darcargo @usuario Rei do Grupo`,
      );
    }

    // Se o primeiro token não tem letra nem número, é o emoji do cargo.
    let emoji = "🎖️";
    if (!/[\p{L}\p{N}]/u.test(tokens[0])) {
      emoji = tokens.shift();
    }
    const name = tokens.join(" ").trim();
    if (!name) {
      throw new WarningError(`🎖️ Faltou o nome do cargo!\n\n👉 Exemplo: ${PREFIX}criarcargo 👑 Rei do Grupo`);
    }
    if (name.length > 40) {
      throw new WarningError("🎖️ Nome muito longo! Use no máximo 40 letras.");
    }

    const role = createRole(remoteJid, name, emoji);
    if (!role) {
      throw new WarningError(`⚠️ Já existe um cargo chamado *${name}* neste grupo!`);
    }

    await sendReply(
      `🎉 Cargo criado: ${role.emoji} *${role.name}*\n\n` +
        `👉 Dê ele para alguém com:\n${PREFIX}darcargo @usuario ${role.name}\n\n` +
        `📋 Veja todos com ${PREFIX}cargos`,
    );
  },
};
