/**
 * ♠️ /poker @usuario <valor> — duelo de poker (5 cartas).
 * Exemplo: /poker @usuario 500
 * O desafiado aceita com /aceitar. Melhor mão leva o pote!
 */
import { PREFIX } from "../../../config.js";
import { WarningError } from "../../../errors/index.js";
import { createChallenge, parseChallengeArgs } from "../../../utils/challenge.js";

export default {
  name: "poker",
  description: "♠️ Desafia alguém para um duelo de poker.",
  commands: ["poker", "pk"],
  usage: `${PREFIX}poker @usuario 500`,
  /**
   * @param {CommandHandleProps} props
   */
  handle: async (props) => {
    const { remoteJid, isGroup, userLid, webMessage, sendReply } = props;
    if (!isGroup) {
      throw new WarningError("♠️ A economia só funciona dentro de um grupo!");
    }

    const { targetLid, amountToken } = parseChallengeArgs({
      ...props,
      emoji: "♠️",
      example: `${PREFIX}poker @usuario 500`,
    });

    const message = createChallenge({
      groupId: remoteJid,
      challengerLid: userLid,
      challengerName: webMessage?.pushName,
      targetLid,
      amountToken,
      type: "poker",
      emoji: "♠️",
      title: "DESAFIO DE POKER",
    });

    await sendReply(message, [userLid, targetLid]);
  },
};
