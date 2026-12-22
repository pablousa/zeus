/**
 * 🃏 Lógica compartilhada do blackjack (/bj, /hit, /stand, /double).
 * A partida em andamento fica guardada na conta do jogador
 * (account.blackjack), então ela não se perde entre mensagens.
 */
import { PREFIX } from "../config.js";
import { formatMoney, updateAccount } from "./economy.js";
import { blackjackValue, formatCards } from "./games.js";

/**
 * 📋 Mostra a mesa durante a partida (uma carta do dealer escondida).
 */
export function renderTable(game) {
  const playerValue = blackjackValue(game.player);
  return (
    `🃏 *BLACKJACK* — aposta: ${formatMoney(game.bet)}\n` +
    `━━━━━━━━━━━━━━━━━━\n` +
    `🎩 Dealer: ${formatCards([game.dealer[0]])} 🂠\n` +
    `🧑 Você: ${formatCards(game.player)} = *${playerValue}*\n` +
    `━━━━━━━━━━━━━━━━━━\n` +
    `👉 ${PREFIX}hit — pedir carta\n` +
    `👉 ${PREFIX}stand — parar\n` +
    (game.player.length === 2
      ? `👉 ${PREFIX}double — dobrar a aposta e receber 1 carta\n`
      : "") +
    `💡 Chegue perto de 21 sem passar!`
  );
}

/**
 * 🏁 Encerra a partida: dealer joga (para no 17),
 * compara as mãos e paga ou cobra do jogador.
 * Retorna o texto final da partida.
 */
export function finishBlackjack(groupId, userLid, name = "") {
  let message = "";
  updateAccount(groupId, userLid, (acc) => {
    const game = acc.blackjack;
    if (!game) {
      return;
    }

    const playerValue = blackjackValue(game.player);
    const playerBlackjack = game.player.length === 2 && playerValue === 21;

    // 🎩 Dealer compra cartas até chegar a 17 ou mais
    // (só joga se o jogador não estourou).
    if (playerValue <= 21) {
      while (blackjackValue(game.dealer) < 17 && game.deck.length > 0) {
        game.dealer.push(game.deck.pop());
      }
    }
    const dealerValue = blackjackValue(game.dealer);
    const dealerBlackjack = game.dealer.length === 2 && dealerValue === 21;

    let resultText;
    let payout = 0; // quanto volta para a carteira do jogador

    if (playerValue > 21) {
      resultText = `💥 Você estourou com ${playerValue}! Perdeu ${formatMoney(game.bet)}.`;
    } else if (playerBlackjack && dealerBlackjack) {
      payout = game.bet;
      resultText = `🤝 Os dois fizeram blackjack! Empate, aposta devolvida.`;
    } else if (playerBlackjack) {
      payout = Math.floor(game.bet * 2.5);
      resultText = `👑 *BLACKJACK!* Você ganhou ${formatMoney(payout - game.bet)} de lucro!`;
    } else if (dealerBlackjack) {
      resultText = `🎩 O dealer fez blackjack! Você perdeu ${formatMoney(game.bet)}.`;
    } else if (dealerValue > 21) {
      payout = game.bet * 2;
      resultText = `💥 O dealer estourou com ${dealerValue}! Você ganhou ${formatMoney(game.bet)}!`;
    } else if (playerValue > dealerValue) {
      payout = game.bet * 2;
      resultText = `🎉 Você venceu por ${playerValue} a ${dealerValue} e ganhou ${formatMoney(game.bet)}!`;
    } else if (playerValue < dealerValue) {
      resultText = `😢 O dealer venceu por ${dealerValue} a ${playerValue}. Você perdeu ${formatMoney(game.bet)}.`;
    } else {
      payout = game.bet;
      resultText = `🤝 Empate em ${playerValue}! Aposta devolvida.`;
    }

    acc.cash += payout;
    acc.blackjack = null;

    message =
      `🃏 *BLACKJACK* — aposta: ${formatMoney(game.bet)}\n` +
      `━━━━━━━━━━━━━━━━━━\n` +
      `🎩 Dealer: ${formatCards(game.dealer)} = *${dealerValue}*\n` +
      `🧑 Você: ${formatCards(game.player)} = *${playerValue}*\n` +
      `━━━━━━━━━━━━━━━━━━\n` +
      `${resultText}\n` +
      `💵 Carteira: ${formatMoney(acc.cash)}\n\n` +
      `👉 Jogar de novo: ${PREFIX}bj ${game.bet}`;
  }, name);
  return message;
}
