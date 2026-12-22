/**
 * 🎖️ /removercargo — tira o cargo de uma pessoa (só admins).
 * Exemplo: /removercargo @usuario
 */
import { PREFIX } from "../../config.js";
import { WarningError } from "../../errors/index.js";
import { onlyNumbers } from "../../utils/index.js";
import { getAccount, getRoleOf, updateAccount } from "../../utils/economy.js";

export default {
  name: "removercargo",
  description: "🎖️ Tira o cargo de uma pessoa.",
  commands: ["removercargo", "tirarcargo"],
  usage: `${PREFIX}removercargo @usuario`,
  /**
   * @param {CommandHandleProps} props
   */
  handle: async ({ remoteJid, isGroup, args, isReply, replyLid, sendReply }) => {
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
    const role = getRoleOf(remoteJid, account);
    if (!role) {
      throw new WarningError(`🤔 @${onlyNumbers(targetLid)} não tem nenhum cargo.`);
    }

    updateAccount(remoteJid, targetLid, (acc) => {
      delete acc.role;
    });

    await sendReply(
      `🗑️ @${onlyNumbers(targetLid)} perdeu o cargo ${role.emoji} *${role.name}*.`,
      [targetLid],
    );
  },
};
