/**
 * 👤 /perfil — perfil do jogador: cargo 🎖️, economia 💰, itens 🎒 e nível ⭐.
 * Exemplo: /perfil ou /perfil @usuario
 */
import { PREFIX } from "../../config.js";
import { InvalidParameterError } from "../../errors/index.js";
import { getProfileImageData } from "../../services/profile.js";
import { detectImageMimetype } from "../../services/imageOptimizer.js";
import { isGroup, onlyNumbers } from "../../utils/index.js";
import {
  getLevelFromXp,
  getMemberXp,
  isLevelingEnabled,
} from "../../utils/database.js";
import {
  SHOP_ITEMS,
  formatMoney,
  getAccount,
  getEconomyLeaderboard,
  getRolesOf,
  getWealthTitle,
} from "../../utils/economy.js";

export default {
  name: "perfil",
  description: "👤 Perfil do jogador: cargo, moedas, itens e nível.",
  commands: ["perfil", "profile"],
  usage: `${PREFIX}perfil ou ${PREFIX}perfil @usuario`,
  /**
   * @param {CommandHandleProps} props
   */
  handle: async ({
    args,
    socket,
    remoteJid,
    userLid,
    isReply,
    replyLid,
    webMessage,
    sendErrorReply,
    sendWaitReply,
    sendSuccessReact,
  }) => {
    if (!isGroup(remoteJid)) {
      throw new InvalidParameterError("👤 Este comando só pode ser usado em grupo.");
    }

    const targetLid = isReply
      ? replyLid
      : args?.[0]
        ? `${onlyNumbers(args[0])}@lid`
        : userLid;

    await sendWaitReply("👤 Carregando perfil...");

    try {
      const { buffer: imageBuffer } = await getProfileImageData(socket, targetLid);

      const groupMetadata = await socket.groupMetadata(remoteJid);
      const participant = groupMetadata.participants.find(
        (p) => p.id === targetLid,
      );
      const groupRole = participant?.admin ? "👑 Administrador" : "👥 Membro";

      const account = getAccount(
        remoteJid,
        targetLid,
        targetLid === userLid ? webMessage?.pushName : "",
      );
      const personRoles = getRolesOf(remoteJid, account);
      const total = (account.cash || 0) + (account.bank || 0);

      const leaderboard = getEconomyLeaderboard(remoteJid, 1000);
      const position = leaderboard.findIndex((e) => e.userLid === targetLid) + 1;

      const items = (account.inventory || [])
        .filter((id) => SHOP_ITEMS[id])
        .map((id) => SHOP_ITEMS[id].emoji)
        .join(" ");

      let levelLine = "";
      try {
        if (isLevelingEnabled(remoteJid)) {
          const xp = getMemberXp(remoteJid, targetLid) || 0;
          const { level } = getLevelFromXp(xp);
          levelLine = `\n⭐ *Nível:* ${level} (${xp} XP)`;
        }
      } catch {
        // Se o level não estiver disponível, o perfil sai sem ele.
      }

      const wealthTitle = getWealthTitle(total);
      const beautyLevel = Math.floor(Math.random() * 100) + 1;

      const mensagem =
        `👤 *PERFIL* — @${onlyNumbers(targetLid)}\n` +
        `━━━━━━━━━━━━━━━━━━\n` +
        (personRoles.length
          ? `🎖️ *Cargos:*\n` +
            personRoles.map((r) => `   ${r.emoji} ${r.name}`).join("\n") +
            `\n`
          : "") +
        `🏷️ *No grupo:* ${groupRole}\n` +
        (wealthTitle ? `👑 *Título:* ${wealthTitle.emoji} ${wealthTitle.name}\n` : "") +
        `\n` +
        `💵 *Carteira:* ${formatMoney(account.cash)}\n` +
        `🏦 *Banco:* ${formatMoney(account.bank)}\n` +
        `💰 *Total:* ${formatMoney(total)}` +
        (position > 0 ? `\n🏆 *Ranking:* #${position} mais rico` : "") +
        levelLine +
        `\n🎒 *Itens:* ${items || "nenhum ainda"}\n` +
        `✨ *Beleza:* ${beautyLevel}%`;

      await sendSuccessReact();
      const mimetype = await detectImageMimetype(imageBuffer, "image/jpeg");
      await socket.sendMessage(remoteJid, {
        image: imageBuffer,
        mimetype,
        caption: mensagem,
        mentions: [targetLid],
      });
    } catch (error) {
      console.error(error);
      sendErrorReply("😢 Ocorreu um erro ao tentar verificar o perfil.");
    }
  },
};
