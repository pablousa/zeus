/**
 * ⚔️ Desafios entre jogadores (poker ♠️ e rinha 🐓).
 * Quem desafia já deixa a aposta separada. O outro jogador
 * aceita com /aceitar ou recusa com /recusar (aposta devolvida).
 * O desafio expira em 5 minutos.
 */
import { PREFIX } from "../config.js";
import { InvalidParameterError, WarningError } from "../errors/index.js";
import { onlyNumbers } from "./index.js";
import {
  clearChallenge,
  formatMoney,
  getAccount,
  getChallenge,
  parseAmount,
  setChallenge,
  updateAccount,
  MAX_BET,
  MIN_BET,
} from "./economy.js";

export const CHALLENGE_TTL_MS = 5 * 60 * 1000;

/**
 * 🎯 Lê @usuario + valor dos argumentos do comando.
 * Aceita: /poker @usuario 500 | responder a mensagem com /poker 500
 */
export function parseChallengeArgs({ args, fullArgs, isReply, replyLid, emoji, example }) {
  const tokens = String(fullArgs || "").trim().split(/\s+/).filter(Boolean);
  let targetLid = null;
  let amountToken = null;

  for (const token of tokens) {
    const digits = onlyNumbers(token);
    // Menção chega como @<numero longo>: isso é a pessoa, não o valor.
    if (!targetLid && token.startsWith("@") && digits.length >= 10) {
      targetLid = `${digits}@lid`;
    } else if (!amountToken && (/^\d+$/.test(token) || ["tudo", "all", "metade", "half"].includes(token.toLowerCase()))) {
      amountToken = token.toLowerCase();
    }
  }
  if (isReply && replyLid) {
    targetLid = replyLid;
    amountToken = tokens[0]?.toLowerCase() || null;
  }
  if (!targetLid && args?.[0] && onlyNumbers(args[0]).length >= 10) {
    targetLid = `${onlyNumbers(args[0])}@lid`;
  }

  if (!targetLid || !amountToken) {
    throw new InvalidParameterError(
      `${emoji} Como desafiar:\n\n👉 ${example}\n💡 Ou responda a mensagem da pessoa com o valor da aposta.`,
    );
  }
  return { targetLid, amountToken };
}

/**
 * 📩 Cria o desafio e separa a aposta de quem desafiou.
 * Retorna o texto do desafio para enviar no grupo.
 */
export function createChallenge({
  groupId,
  challengerLid,
  challengerName,
  targetLid,
  amountToken,
  type,
  emoji,
  title,
}) {
  if (targetLid === challengerLid) {
    throw new WarningError("🤦 Você não pode desafiar você mesmo!");
  }

  const existing = getChallenge(groupId, targetLid);
  if (existing && Date.now() - existing.createdAt < CHALLENGE_TTL_MS) {
    throw new WarningError(
      `⏳ @${onlyNumbers(targetLid)} já tem um desafio esperando resposta!\n\n💡 Espere ele aceitar/recusar ou o desafio expirar.`,
    );
  }
  if (existing) {
    // Desafio vencido: devolve a aposta de quem desafiou.
    updateAccount(groupId, existing.from, (acc) => {
      acc.cash += existing.bet;
    });
    clearChallenge(groupId, targetLid);
  }

  const account = getAccount(groupId, challengerLid, challengerName);
  const bet = parseAmount(amountToken, account.cash);
  if (!bet || bet <= 0) {
    throw new InvalidParameterError(
      `${emoji} Valor inválido!\n\n👉 Exemplo: ${PREFIX}${type} @usuario 500`,
    );
  }
  if (bet < MIN_BET) {
    throw new WarningError(
      `🎲 A aposta mínima é de *${formatMoney(MIN_BET)}*!\n\n` +
        `💡 Aposte ${formatMoney(MIN_BET)} ou mais para jogar.`,
    );
  }
  if (bet > MAX_BET) {
    throw new WarningError(
      `🎲 A aposta máxima é de *${formatMoney(MAX_BET)}*!\n\n` +
        `💡 Aposte até ${formatMoney(MAX_BET)} para jogar.`,
    );
  }
  if (bet > account.cash) {
    throw new WarningError(
      `💸 Você só tem ${formatMoney(account.cash)} na carteira!\n\n💡 Saque do banco com ${PREFIX}w tudo ou aposte menos.`,
    );
  }

  updateAccount(groupId, challengerLid, (acc) => {
    acc.cash -= bet;
  }, challengerName);
  setChallenge(groupId, targetLid, {
    type,
    from: challengerLid,
    fromName: challengerName || "",
    bet,
    createdAt: Date.now(),
  });

  return (
    `${emoji} *${title}!* ${emoji}\n` +
    `━━━━━━━━━━━━━━━━━━\n` +
    `⚔️ @${onlyNumbers(challengerLid)} desafiou @${onlyNumbers(targetLid)}\n` +
    `💰 Aposta: *${formatMoney(bet)}* de cada um (pote de ${formatMoney(bet * 2)})\n\n` +
    `👉 @${onlyNumbers(targetLid)}, responda ${PREFIX}aceitar para lutar\n` +
    `👉 ou ${PREFIX}recusar para fugir 🏃\n` +
    `⏳ O desafio expira em 5 minutos.`
  );
}
