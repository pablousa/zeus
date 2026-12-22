/**
 * 🎖️ /removercargo — tira o cargo de uma pessoa (só admins).
 * Exemplo: /removercargo @usuario
 */
import { PREFIX } from "../../config.js";
import { WarningError } from "../../errors/index.js";
import { onlyNumbers } from "../../utils/index.js";
import {
  getAccount,
  getAccountRoleKeys,
  getRoles,
  getRolesOf,
  normalizeRoleKey,
  updateAccount,
} from "../../utils/economy.js";

export default {
  name: "removercargo",
  description: "🎖️ Tira o cargo de uma pessoa.",
  commands: ["removercargo", "tirarcargo"],
  usage: `${PREFIX}removercargo @usuario [nome do cargo]`,
  /**
   * @param {CommandHandleProps} props
   */
  handle: async ({ remoteJid, isGroup, args, fullArgs, isReply, replyLid, sendReply }) => {
    if (!isGroup) {
      throw new WarningError("🎖️ Cargos só funcionam dentro de um grupo!");
    }

    const targetLid = isReply
      ? replyLid
      : args?.[0]
        ? `${onlyNumbers(args[0])}@lid`
        : null;
    if (!targetLid) {
      throw new WarningError(`🎖️ Marque a pessoa!\n\n👉 Exemplo: ${PREFIX}removercargo @usuario`);
    }

    const account = getAccount(remoteJid, targetLid);
    const personRoles = getRolesOf(remoteJid, account);
    if (!personRoles.length) {
      throw new WarningError(`🤔 @${onlyNumbers(targetLid)} não tem nenhum cargo.`);
    }

    // Nome do cargo depois da pessoa (opcional).
    const tokens = String(fullArgs || "").trim().split(/\s+/).filter(Boolean);
    if (tokens.length && /\d{5,}/.test(tokens[0])) {
      tokens.shift();
    }
    const roleName = tokens.join(" ").trim();

    if (roleName) {
      const key = normalizeRoleKey(roleName);
      const role = getRoles(remoteJid)[key];
      if (!role || !getAccountRoleKeys(account).includes(key)) {
        throw new WarningError(
          `🤔 @${onlyNumbers(targetLid)} não tem o cargo *${roleName}*.`,
        );
      }
      updateAccount(remoteJid, targetLid, (acc) => {
        acc.roles = getAccountRoleKeys(acc).filter((k) => k !== key);
        delete acc.role;
      });
      await sendReply(
        `🗑️ @${onlyNumbers(targetLid)} perdeu o cargo ${role.emoji} *${role.name}*.`,
        [targetLid],
      );
      return;
    }

    updateAccount(remoteJid, targetLid, (acc) => {
      acc.roles = [];
      delete acc.role;
    });
    await sendReply(
      `🗑️ @${onlyNumbers(targetLid)} perdeu todos os cargos:\n` +
        personRoles.map((r) => `${r.emoji} ${r.name}`).join("\n"),
      [targetLid],
    );
  },
};
