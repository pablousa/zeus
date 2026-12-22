/**
 * 🎖️ /darcargo — dá um cargo para uma pessoa (só admins).
 * Exemplo: /darcargo @usuario Rei do Grupo
 */
import { PREFIX } from "../../config.js";
import { WarningError } from "../../errors/index.js";
import { onlyNumbers } from "../../utils/index.js";
import {
  getAccountRoleKeys,
  getRoles,
  normalizeRoleKey,
  updateAccount,
} from "../../utils/economy.js";

export default {
  name: "darcargo",
  description: "🎖️ Dá um cargo para uma pessoa.",
  commands: ["darcargo", "setcargo"],
  usage: `${PREFIX}darcargo @usuario Rei do Grupo`,
  /**
   * @param {CommandHandleProps} props
   */
  handle: async ({ remoteJid, isGroup, fullArgs, isReply, replyLid, sendReply }) => {
    if (!isGroup) {
      throw new WarningError("🎖️ Cargos só funcionam dentro de um grupo!");
    }

    const tokens = String(fullArgs || "").trim().split(/\s+/).filter(Boolean);
    let targetLid = isReply ? replyLid : null;
    if (!targetLid && tokens.length && /\d{5,}/.test(tokens[0])) {
      targetLid = `${onlyNumbers(tokens.shift())}@lid`;
    } else if (targetLid && tokens.length && /\d{5,}/.test(tokens[0])) {
      tokens.shift();
    }

    const roleName = tokens.join(" ").trim();
    if (!targetLid || !roleName) {
      throw new WarningError(
        `🎖️ Como dar um cargo:\n\n` +
          `👉 ${PREFIX}darcargo @usuario Rei do Grupo\n\n` +
          `💡 O cargo precisa existir antes. Crie com ${PREFIX}criarcargo 👑 Rei do Grupo\n` +
          `📋 Veja os cargos com ${PREFIX}cargos`,
      );
    }

    const roles = getRoles(remoteJid);
    const key = normalizeRoleKey(roleName);
    const role = roles[key];
    if (!role) {
      const list = Object.values(roles).map((r) => `${r.emoji} ${r.name}`).join("\n");
      throw new WarningError(
        `⚠️ Não existe cargo chamado *${roleName}* neste grupo!\n\n` +
          (list ? `📋 Cargos que existem:\n${list}\n\n` : "") +
          `👉 Crie com ${PREFIX}criarcargo ${roleName}`,
      );
    }

    let alreadyHad = false;
    updateAccount(remoteJid, targetLid, (acc) => {
      const keys = getAccountRoleKeys(acc);
      alreadyHad = keys.includes(key);
      if (!alreadyHad) {
        keys.push(key);
      }
      acc.roles = keys;
      delete acc.role;
    });
    if (alreadyHad) {
      throw new WarningError(
        `🤔 @${onlyNumbers(targetLid)} já tem o cargo ${role.emoji} *${role.name}*!`,
      );
    }

    await sendReply(
      `🎉 @${onlyNumbers(targetLid)} agora é ${role.emoji} *${role.name}*!\n\n` +
        `👤 Todos os cargos dele aparecem no ${PREFIX}perfil.`,
      [targetLid],
    );
  },
};
