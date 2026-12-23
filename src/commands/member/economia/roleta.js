/**
 * 🎡 /roleta <valor> <vermelho|preto|zero|número> — roleta europeia.
 * Exemplos: /roleta 500 vermelho | /roleta 100 17 | /roleta tudo zero
 * Pagamentos (valor total que volta):
 * - 🔴 Vermelho ou ⚫ preto: 2x
 * - 🟢 Zero ou número exato: 36x
 */
import { PREFIX } from "../../../config.js";
import { InvalidParameterError, WarningError } from "../../../errors/index.js";
import {
  formatMoney,
  getAccount,
  parseAmount,
  randomBetween,
  updateAccount,
  MAX_BET,
  MIN_BET,
} from "../../../utils/economy.js";

// 🔴 Números vermelhos da roleta europeia.
const RED_NUMBERS = new Set([
  1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36,
]);

function colorOf(number) {
  if (number === 0) {
    return { name: "verde", emoji: "🟢" };
  }
  return RED_NUMBERS.has(number)
    ? { name: "vermelho", emoji: "🔴" }
    : { name: "preto", emoji: "⚫" };
}

export default {
  name: "roleta",
  description: "🎡 Roleta: vermelho, preto, zero ou número exato.",
  commands: ["roleta", "roulette", "rol"],
  usage: `${PREFIX}roleta 500 vermelho`,
  /**
   * @param {CommandHandleProps} props
   */
  handle: async ({ remoteJid, isGroup, userLid, fullArgs, webMessage, sendReply }) => {
    if (!isGroup) {
      throw new WarningError("🎡 A economia só funciona dentro de um grupo!");
    }

    const tokens = String(fullArgs || "").trim().toLowerCase().split(/\s+/).filter(Boolean);
    const [amountToken, choiceToken] = tokens;

    const isColor = ["vermelho", "preto", "verde", "zero"].includes(choiceToken);
    const chosenNumber =
      choiceToken !== undefined && /^\d{1,2}$/.test(choiceToken)
        ? Number(choiceToken)
        : null;
    const isNumber = chosenNumber !== null && chosenNumber >= 0 && chosenNumber <= 36;

    if (!amountToken || (!isColor && !isNumber)) {
      throw new InvalidParameterError(
        `🎡 Como apostar na roleta:\n\n` +
          `👉 ${PREFIX}roleta 500 vermelho — paga 2x 🔴\n` +
          `👉 ${PREFIX}roleta 500 preto — paga 2x ⚫\n` +
          `👉 ${PREFIX}roleta 100 zero — paga 36x 🟢\n` +
          `👉 ${PREFIX}roleta 100 17 — número exato paga 36x 🎯`,
      );
    }

    const account = getAccount(remoteJid, userLid, webMessage?.pushName);
    const bet = parseAmount(amountToken, account.cash);
    if (!bet || bet <= 0) {
      throw new InvalidParameterError(
        `🎡 Valor inválido!\n\n👉 Exemplo: ${PREFIX}roleta 500 vermelho`,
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
        `💸 Você só tem ${formatMoney(account.cash)} na carteira!\n\n` +
          `💡 Saque do banco com ${PREFIX}w tudo ou aposte menos.`,
      );
    }

    const result = randomBetween(0, 36);
    const color = colorOf(result);

    let multiplier = 0;
    if (isNumber && result === chosenNumber) {
      multiplier = 36;
    } else if (choiceToken === "zero" || choiceToken === "verde") {
      multiplier = result === 0 ? 36 : 0;
    } else if (choiceToken === color.name) {
      multiplier = 2;
    }

    const profit = multiplier > 0 ? bet * multiplier - bet : -bet;
    const updated = updateAccount(remoteJid, userLid, (acc) => {
      acc.cash += profit;
    }, webMessage?.pushName);

    await sendReply(
      `🎡 A bolinha girou... e caiu no *${result}* ${color.emoji} (${color.name})!\n\n` +
        (multiplier > 0
          ? `🎉 Você ganhou *${formatMoney(profit)}* de lucro! (${multiplier}x)\n`
          : `😢 Não foi dessa vez. Você perdeu *${formatMoney(bet)}*.\n`) +
        `💵 Carteira: ${formatMoney(updated.cash)}`,
    );
  },
};
