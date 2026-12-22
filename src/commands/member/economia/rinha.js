/**
 * 🐓 /rinha @usuario <valor> — rinha de galo valendo moedas.
 * Exemplo: /rinha @usuario 500
 * O desafiado aceita com /aceitar. Quem tiver o 🐓 Galo de briga
 * da /loja luta com vantagem!
 */
import { PREFIX } from "../../../config.js";
import { WarningError } from "../../../errors/index.js";
import { createChallenge, parseChallengeArgs } from "../../../utils/challenge.js";

export default {
  name: "rinha",
  description: "🐓 Desafia alguém para uma rinha de galo.",
  commands: ["rinha", "galo"],
  usage: `${PREFIX}rinha @usuario 500`,
  /**
   * @param {CommandHandleProps} props
   */
  handle: async (props) => {
    const { remoteJid, isGroup, userLid, webMessage, sendReply } = props;
    if (!isGroup) {
      throw new WarningError("🐓 A economia só funciona dentro de um grupo!");
    }

    const { targetLid, amountToken } = parseChallengeArgs({
      ...props,
      emoji: "🐓",
      example: `${PREFIX}rinha @usuario 500`,
    });

    const message = createChallenge({
      groupId: remoteJid,
      challengerLid: userLid,
      challengerName: webMessage?.pushName,
      targetLid,
      amountToken,
      type: "rinha",
      emoji: "🐓",
      title: "DESAFIO DE RINHA DE GALO",
    });

    await sendReply(message, [userLid, targetLid]);
  },
};
