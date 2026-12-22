import fs from "node:fs";
import path from "node:path";
import { ASSETS_DIR, PREFIX } from "../../config.js";
import { menuMessage } from "../../menu.js";
import { ZEUS_BOT_IMAGE_BASE64 } from "../../assets/zeusBotImage.js";

export default {
  name: "menu",
  description: "Menu de comandos",
  commands: ["menu", "help"],
  usage: `${PREFIX}menu`,
  /**
   * @param {CommandHandleProps} props
   */
  handle: async ({ remoteJid, sendSuccessReact, sendImageFromFile }) => {
    await sendSuccessReact();

    // ⚡ Foto oficial do Zeus Bot: Zeus minimalista com o nome ZEUS BOT.
    // A imagem vem embutida no código e é gravada na primeira vez.
    const file = path.join(ASSETS_DIR, "images", "zeus-bot.png");
    if (!fs.existsSync(file)) {
      fs.mkdirSync(path.dirname(file), { recursive: true });
      fs.writeFileSync(file, Buffer.from(ZEUS_BOT_IMAGE_BASE64, "base64"));
    }

    await sendImageFromFile(file, `\n\n${menuMessage(remoteJid)}`);
  },
};
