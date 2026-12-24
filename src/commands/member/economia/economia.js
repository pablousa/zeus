/**
 * 💰 /economia — menu didático da economia, estilo UnbelievaBoat.
 */
import { PREFIX } from "../../../config.js";

export default {
  name: "economia",
  description: "💰 Menu da economia: todos os comandos de moedas.",
  commands: ["economia", "eco", "menueconomia"],
  usage: `${PREFIX}economia`,
  /**
   * @param {CommandHandleProps} props
   */
  handle: async ({ sendReply }) => {
    await sendReply(
      `💰 *ECONOMIA DO GRUPO* 💰\n` +
        `━━━━━━━━━━━━━━━━━━\n\n` +
        `🎁 *Ganhar moedas*\n` +
        `• ${PREFIX}daily (ou ${PREFIX}dia) — recompensa diária (24h)\n` +
        `• ${PREFIX}work (ou ${PREFIX}wrk) — trabalhar (1h)\n` +
        `• ${PREFIX}crime (ou ${PREFIX}cr) — crime no jogo: ganha bem ou paga multa (2h)\n\n` +
        `💵 *Seu dinheiro*\n` +
        `• ${PREFIX}balance (ou ${PREFIX}bal) — carteira + banco\n` +
        `• ${PREFIX}dep tudo — guarda no banco 🏦\n` +
        `• ${PREFIX}w 500 — saca do banco 🏧\n\n` +
        `👥 *Com outros jogadores*\n` +
        `• ${PREFIX}give @usuario 500 (ou ${PREFIX}gv) — transfere moedas 🎁\n` +
        `• ${PREFIX}rob @usuario — tenta roubar a carteira 🥷\n` +
        `• ${PREFIX}hack @usuario — tenta invadir o banco 💻 (difícil!)\n` +
        `• ${PREFIX}leaderboard (ou ${PREFIX}lb) — os mais ricos 🏆\n\n` +
        `🎲 *Jogos de azar* (aposta de 🪙100 até 🪙100.000)\n` +
        `• ${PREFIX}bj 500 — blackjack 🃏 (${PREFIX}hit/${PREFIX}stand/${PREFIX}double)\n` +
        `• ${PREFIX}poker @usuario 500 — duelo de cartas ♠️\n` +
        `• ${PREFIX}rinha @usuario 500 — rinha de galo 🐓 (ou ${PREFIX}rinha bot 500 pra lutar sozinho 🤖)\n` +
        `• ${PREFIX}roleta 500 vermelho — roleta 🎡\n` +
        `• ${PREFIX}cf 500 cara — cara ou coroa 🪙\n` +
        `• ${PREFIX}aceitar / ${PREFIX}recusar — responder desafio ✅🏃\n\n` +
        `🛒 *Loja*\n` +
        `• ${PREFIX}loteria — loteria semanal do grupo 🎟️ (bilhete 🪙500, sorteio domingo)\n` +
        `• ${PREFIX}loja — itens que dão vantagem 🔫💻🛡️\n` +
        `• ${PREFIX}inv — seus itens 🎒\n\n` +
        `━━━━━━━━━━━━━━━━━━\n` +
        `💡 *Dica de ouro:* dinheiro na 💵 carteira pode ser roubado.\n` +
        `🏦 No banco é bem mais seguro, mas não 100%: podem te hackear!`,
    );
  },
};
