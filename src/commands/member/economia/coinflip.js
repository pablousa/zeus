/**
 * 🪙 /cf <valor> <cara|coroa> — cara ou coroa.
 * Exemplo: /cf 500 cara
 * Acertou: recebe o dobro. Errou: perde a aposta.
 */
import { PREFIX } from "../../../config.js";
import { InvalidParameterError, WarningError } from "../../../errors/index.js";
import {
  formatMoney,
  getAccount,
  parseAmount,
  updateAccount,
  MAX_BET,
  MIN_BET,
} from "../../../utils/economy.js";

export default {
  name: "coinflip",
  description: "🪙 Cara ou coroa valendo moedas.",
  commands: ["coinflip", "cf", "caraoucoroa"],
  usage: `${PREFIX}cf 500 cara`,
  /**
   * @param {CommandHandleProps} props
   */
  handle: async ({ remoteJid, isGroup, userLid, fullArgs, webMessage, sendReply }) => {
    if (!isGroup) {
      throw new WarningError("🪙 A economia só funciona dentro de um grupo!");
    }

    const tokens = String(fullArgs || "").trim().toLowerCase().split(/\s+/).filter(Boolean);
    const choice = tokens.find((token) => ["cara", "coroa"].includes(token));
    const amountToken = tokens.find((token) => token !== choice);

    if (!choice || !amountToken) {
      throw new InvalidParameterError(
        `🪙 Como apostar no cara ou coroa:\n\n` +
          `👉 ${PREFIX}cf 500 cara\n` +
          `👉 ${PREFIX}cf tudo coroa\n\n` +
          `💡 Acertou, recebe o dobro!`,
      );
    }

    const account = getAccount(remoteJid, userLid, webMessage?.pushName);
    const bet = parseAmount(amountToken, account.cash);
    if (!bet || bet <= 0) {
      throw new InvalidParameterError(
        `🪙 Valor inválido!\n\n👉 Exemplo: ${PREFIX}cf 500 cara`,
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

    const result = Math.random() < 0.5 ? "cara" : "coroa";
    const won = result === choice;
    const updated = updateAccount(remoteJid, userLid, (acc) => {
      acc.cash += won ? bet : -bet;
    }, webMessage?.pushName);

    await sendReply(
      `🪙 A moeda girou... e caiu *${result.toUpperCase()}*! ${result === "cara" ? "😀" : "👑"}\n\n` +
        (won
          ? `🎉 Você acertou e ganhou *${formatMoney(bet)}*!\n`
          : `😢 Você escolheu ${choice} e perdeu *${formatMoney(bet)}*.\n`) +
        `💵 Carteira: ${formatMoney(updated.cash)}`,
    );
  },
};
