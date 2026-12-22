/**
 * 💼 /work — trabalha e ganha moedas (a cada 2 horas).
 */
import { PREFIX } from "../../../config.js";
import { WarningError } from "../../../errors/index.js";
import {
  COOLDOWNS,
  cooldownRemaining,
  formatCooldown,
  formatMoney,
  getAccount,
  hasItem,
  randomBetween,
  updateAccount,
} from "../../../utils/economy.js";

const JOBS = [
  "🚗 Você fez umas corridas de aplicativo",
  "🍔 Você trabalhou no turno da lanchonete",
  "📦 Você entregou encomendas pela cidade",
  "🔧 Você ajudou na oficina do bairro",
  "💻 Você fez um freela rápido no computador",
  "🎣 Você vendeu peixe na feira",
  "🏪 Você cobriu o turno da lojinha",
  "🚕 Você rodou de táxi a tarde toda",
  "🛵 Você fez entregas de moto no horário de pico",
  "💈 Você cortou cabelo na barbearia do bairro",
  "🧹 Você fez uma faxina caprichada",
  "🎮 Você vendeu uma conta de jogo rara",
  "📱 Você consertou a tela do celular de um cliente",
  "🌽 Você vendeu milho cozido na praia",
  "🏗️ Você ajudou na obra do vizinho",
  "🎤 Você cantou num barzinho e ganhou gorjeta",
];

export default {
  name: "work",
  description: "💼 Trabalha para ganhar moedas.",
  commands: ["work", "trabalhar", "trabalho", "wrk"],
  usage: `${PREFIX}work`,
  /**
   * @param {CommandHandleProps} props
   */
  handle: async ({ remoteJid, isGroup, userLid, webMessage, sendReply }) => {
    if (!isGroup) {
      throw new WarningError("💼 A economia só funciona dentro de um grupo!");
    }

    const account = getAccount(remoteJid, userLid, webMessage?.pushName);
    const remaining = cooldownRemaining(account.lastWork, COOLDOWNS.work);
    if (remaining > 0) {
      throw new WarningError(
        `😴 Você está cansado do último turno!\n\n⏳ Volte em *${formatCooldown(remaining)}* para trabalhar de novo.`,
      );
    }

    // 🎒 Com a mochila da /loja, o salário sobe +50%.
    const basePay = randomBetween(150, 350);
    const pay = hasItem(account, "mochila") ? Math.floor(basePay * 1.5) : basePay;
    const job = JOBS[Math.floor(Math.random() * JOBS.length)];

    const updated = updateAccount(remoteJid, userLid, (acc) => {
      acc.cash += pay;
      acc.lastWork = Date.now();
    }, webMessage?.pushName);

    await sendReply(
      `${job} e ganhou *${formatMoney(pay)}*!\n\n` +
        `💵 Carteira: ${formatMoney(updated.cash)}\n` +
        `🏦 Banco: ${formatMoney(updated.bank)}\n\n` +
        `💡 Guarde no banco com ${PREFIX}dep tudo`,
    );
  },
};
