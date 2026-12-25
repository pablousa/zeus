/**
 * 💰 Sistema de economia estilo UnbelievaBoat.
 *
 * Como funciona (bem didático):
 * - Cada grupo tem sua própria economia (o dinheiro de um grupo
 *   não mistura com o de outro).
 * - Cada jogador tem 💵 carteira (cash) e 🏦 banco (bank).
 *   Dinheiro na carteira pode ser roubado com /rob.
 *   Dinheiro no banco fica protegido. Use /deposit e /withdraw.
 * - Os dados ficam em database/economy.json, no mesmo padrão
 *   dos outros arquivos da pasta database do bot.
 *
 * ⚠️ No Railway, sem volume persistente, esse arquivo pode ser
 * apagado a cada deploy. Para não perder o saldo dos jogadores,
 * ative um volume no Railway apontando para a pasta database
 * (ou migre depois para um banco de dados de verdade).
 */
import fs from "node:fs";
import path from "node:path";
import { ASSETS_DIR, DATABASE_DIR } from "../config.js";

// 📁 Onde o arquivo da economia fica salvo.
// - Se existir a variável ECONOMY_DATA_DIR, usa ela.
// - No Railway, usa uma pastinha "economia" dentro do volume que
//   já existe para a sessão do WhatsApp (assets/auth/baileys),
//   assim o saldo NÃO zera a cada deploy, sem precisar configurar nada.
// - Fora do Railway (no seu computador), usa database/economy.json.
const IS_RAILWAY = Boolean(
  process.env.RAILWAY_ENVIRONMENT ||
    process.env.RAILWAY_PROJECT_ID ||
    process.env.RAILWAY_SERVICE_ID,
);
const ECONOMY_DIR =
  process.env.ECONOMY_DATA_DIR ||
  (IS_RAILWAY
    ? path.join(ASSETS_DIR, "auth", "baileys", "economia")
    : DATABASE_DIR);
const ECONOMY_FILE = path.join(ECONOMY_DIR, "economy.json");

// 🪙 Nome e emoji da moeda do servidor.
export const CURRENCY_EMOJI = "🪙";
export const CURRENCY_NAME = "moedas";

// 🎲 Aposta mínima em todos os jogos de azar.
export const MIN_BET = 100;
export const MAX_BET = 100000; // teto de aposta nos jogos

// ⏳ Cooldowns (tempo de espera entre um uso e outro).
export const COOLDOWNS = {
  daily: 24 * 60 * 60 * 1000, // 24 horas
  work: 2 * 60 * 60 * 1000, // 2 horas
  crime: 2 * 60 * 60 * 1000, // 2 horas
  rob: 2 * 60 * 60 * 1000, // 2 horas
  hack: 4 * 60 * 60 * 1000, // 4 horas
};

function readEconomy() {
  try {
    if (!fs.existsSync(ECONOMY_FILE)) {
      return {};
    }
    return JSON.parse(fs.readFileSync(ECONOMY_FILE, "utf8")) || {};
  } catch {
    return {};
  }
}

function writeEconomy(data) {
  fs.mkdirSync(ECONOMY_DIR, { recursive: true });
  fs.writeFileSync(ECONOMY_FILE, JSON.stringify(data, null, 2), "utf8");
}

/**
 * 👤 Pega a conta de um jogador neste grupo.
 * Se ele ainda não tiver conta, cria uma zerada.
 */
export function getAccount(groupId, userLid, name = "") {
  const economy = readEconomy();
  economy[groupId] ||= { members: {} };
  economy[groupId].members[userLid] ||= {
    cash: 0, // 💵 carteira
    bank: 0, // 🏦 banco
    name: name || "",
    lastDaily: 0,
    lastWork: 0,
    lastCrime: 0,
    lastRob: 0,
    lastHack: 0,
    inventory: [], // 🎒 itens comprados na /loja
  };
  economy[groupId].members[userLid].inventory ||= [];
  if (name) {
    economy[groupId].members[userLid].name = name;
  }
  writeEconomy(economy);
  return economy[groupId].members[userLid];
}

/**
 * 💾 Salva alterações na conta de um jogador.
 * Exemplo: updateAccount(grupo, jogador, (conta) => { conta.cash += 100; })
 */
export function updateAccount(groupId, userLid, updater, name = "") {
  const economy = readEconomy();
  economy[groupId] ||= { members: {} };
  economy[groupId].members[userLid] ||= {
    cash: 0,
    bank: 0,
    name: name || "",
    lastDaily: 0,
    lastWork: 0,
    lastCrime: 0,
    lastRob: 0,
    lastHack: 0,
    inventory: [], // 🎒 itens comprados na /loja
  };
  const account = economy[groupId].members[userLid];
  account.inventory ||= [];
  if (name) {
    account.name = name;
  }
  const beforeTotal = (account.cash || 0) + (account.bank || 0);
  updater(account);
  // Nunca deixa saldo negativo.
  account.cash = Math.max(0, Math.floor(account.cash) || 0);
  account.bank = Math.max(0, Math.floor(account.bank) || 0);
  // 📋 Log da economia: registra toda movimentação de moeda.
  const delta = account.cash + account.bank - beforeTotal;
  if (delta !== 0) {
    economy[groupId].logs ||= [];
    economy[groupId].logs.push({
      at: Date.now(),
      userLid,
      delta,
      cash: account.cash,
      bank: account.bank,
    });
    // Guarda só os últimos 30 dias (e no máximo 2000 registros).
    const cutoff = Date.now() - 30 * 24 * 60 * 60 * 1000;
    economy[groupId].logs = economy[groupId].logs
      .filter((entry) => entry.at >= cutoff)
      .slice(-2000);
  }
  writeEconomy(economy);
  return account;
}

/**
 * 🏆 Ranking dos mais ricos do grupo (carteira + banco).
 */
export function getEconomyLeaderboard(groupId, limit = 10) {
  const members = readEconomy()[groupId]?.members || {};
  return Object.entries(members)
    .map(([userLid, account]) => ({
      userLid,
      name: account.name || "Membro",
      cash: account.cash || 0,
      bank: account.bank || 0,
      total: (account.cash || 0) + (account.bank || 0),
    }))
    .filter((entry) => entry.total > 0)
    .sort((a, b) => b.total - a.total)
    .slice(0, limit);
}

/**
 * 🪙 Formata um valor: 1500 vira "🪙 1.500"
 */
export function formatMoney(value) {
  return `${CURRENCY_EMOJI} ${Number(value || 0).toLocaleString("pt-BR")}`;
}

/**
 * 🔢 Entende o valor que o jogador digitou.
 * Aceita: número (ex: 500), "all"/"tudo" (tudo que tem)
 * e "half"/"metade" (metade do que tem).
 * Retorna null se não entender.
 */
export function parseAmount(text, available) {
  if (!text) {
    return null;
  }
  const clean = String(text).trim().toLowerCase();
  if (["all", "tudo", "todo"].includes(clean)) {
    return available;
  }
  if (["half", "metade"].includes(clean)) {
    return Math.floor(available / 2);
  }
  const value = Math.floor(Number(clean.replace(/[^\d]/g, "")));
  return Number.isFinite(value) && value > 0 ? value : null;
}

/**
 * ⏳ Quanto tempo falta para poder usar de novo.
 * Retorna 0 se já pode usar.
 */
export function cooldownRemaining(lastUsedAt, cooldownMs) {
  const remaining = (lastUsedAt || 0) + cooldownMs - Date.now();
  return remaining > 0 ? remaining : 0;
}

/**
 * 🕐 Formata o tempo de espera: "2h 15min", "45min", "30s".
 */
export function formatCooldown(ms) {
  const totalSeconds = Math.ceil(ms / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  if (hours > 0) {
    return `${hours}h ${minutes}min`;
  }
  if (minutes > 0) {
    return `${minutes}min ${seconds}s`;
  }
  return `${seconds}s`;
}

/**
 * 🎲 Número aleatório entre min e max (incluindo os dois).
 */
export function randomBetween(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

// 🛒 Itens da loja: o dinheiro tem onde ser gasto!
// Cada item é permanente (compra uma vez) e dá uma vantagem.
export const SHOP_ITEMS = {
  arminha: {
    emoji: "🔫",
    name: "Arminha",
    price: 3000,
    description: "Chance do /crime sobe de 60% para 75%",
  },
  computador: {
    emoji: "💻",
    name: "Computador",
    price: 8000,
    description: "Chance do /hack sobe de 10% para 25%",
  },
  antivirus: {
    emoji: "🛡️",
    name: "Antivírus",
    price: 6000,
    description: "Quem tentar te roubar ou hackear tem -10% de chance",
  },
  mochila: {
    emoji: "🎒",
    name: "Mochila de entregador",
    price: 3000,
    description: "O /work paga +50% a mais",
  },
  galo: {
    emoji: "🐓",
    name: "Galo de briga",
    price: 4000,
    description: "Seu galo fica mais forte na /rinha",
  },
  trevo: {
    emoji: "🍀",
    name: "Trevo da sorte",
    price: 2500,
    description: "O /daily dá +🪙 250 de bônus todo dia",
  },
};

/**
 * 🎒 O jogador tem esse item?
 */
export function hasItem(account, itemId) {
  return Array.isArray(account?.inventory) && account.inventory.includes(itemId);
}

/**
 * ⚔️ Desafios entre jogadores (poker e rinha).
 * O desafio fica guardado esperando o outro jogador aceitar
 * com /aceitar ou recusar com /recusar. Expira em 5 minutos.
 */
export function getChallenge(groupId, targetLid) {
  const challenge = readEconomy()[groupId]?.challenges?.[targetLid];
  if (!challenge) {
    return null;
  }
  return challenge;
}

export function setChallenge(groupId, targetLid, challenge) {
  const economy = readEconomy();
  economy[groupId] ||= { members: {} };
  economy[groupId].challenges ||= {};
  economy[groupId].challenges[targetLid] = challenge;
  writeEconomy(economy);
}

export function clearChallenge(groupId, targetLid) {
  const economy = readEconomy();
  if (economy[groupId]?.challenges) {
    delete economy[groupId].challenges[targetLid];
    writeEconomy(economy);
  }
}

/**
 * 🎖️ CARGOS do grupo (criados pelos admins, aparecem no /perfil).
 * Ficam salvos por grupo: economy[grupo].roles = { chave: { name, emoji } }
 * e cada conta guarda account.role = chave do cargo.
 */
export function normalizeRoleKey(name) {
  return String(name || "")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .trim()
    .replace(/\s+/g, " ");
}

export function getRoles(groupId) {
  return readEconomy()[groupId]?.roles || {};
}

export function createRole(groupId, name, emoji = "🎖️") {
  const economy = readEconomy();
  economy[groupId] ||= { members: {} };
  economy[groupId].roles ||= {};
  const key = normalizeRoleKey(name);
  if (economy[groupId].roles[key]) {
    return null; // já existe
  }
  economy[groupId].roles[key] = { name: name.trim(), emoji };
  writeEconomy(economy);
  return economy[groupId].roles[key];
}

export function deleteRole(groupId, name) {
  const economy = readEconomy();
  const key = normalizeRoleKey(name);
  if (!economy[groupId]?.roles?.[key]) {
    return null;
  }
  const removed = economy[groupId].roles[key];
  delete economy[groupId].roles[key];
  // Tira o cargo de quem tinha ele.
  for (const account of Object.values(economy[groupId].members || {})) {
    account.roles = getAccountRoleKeys(account).filter((k) => k !== key);
    delete account.role;
  }
  writeEconomy(economy);
  return removed;
}

export function getAccountRoleKeys(account) {
  const keys = Array.isArray(account?.roles) ? [...account.roles] : [];
  if (account?.role && !keys.includes(account.role)) {
    keys.push(account.role);
  }
  return keys;
}

export function getRolesOf(groupId, account) {
  const roles = getRoles(groupId);
  return getAccountRoleKeys(account)
    .map((key) => roles[key])
    .filter(Boolean);
}

export function getRoleOf(groupId, account) {
  return getRolesOf(groupId, account)[0] || null;
}

export function countRoleMembers(groupId, key) {
  const members = readEconomy()[groupId]?.members || {};
  return Object.values(members).filter((account) =>
    getAccountRoleKeys(account).includes(key),
  ).length;
}

// 👑 Títulos de riqueza automáticos (aparecem no /perfil).
export const WEALTH_TITLES = [
  { min: 1000000, emoji: "⚡", name: "Lenda do Olimpo" },
  { min: 500000, emoji: "👑", name: "Rei do Grupo" },
  { min: 250000, emoji: "💎", name: "Diamante" },
  { min: 100000, emoji: "🥇", name: "Ouro do Grupo" },
  { min: 50000, emoji: "🥈", name: "Prata do Grupo" },
  { min: 10000, emoji: "🥉", name: "Bronze do Grupo" },
];

export function getWealthTitle(total) {
  return WEALTH_TITLES.find((title) => total >= title.min) || null;
}

// 🎟️ Loteria semanal do grupo: bilhete 🪙 500, sorteio domingo 20h,
// ganhador leva 90% do pote e 10% somem (segura a inflação).
export const LOTTERY_TICKET_PRICE = 500;

// 🕗 Domingo 20h no horário de Maceió, independente do relógio
// do servidor (Railway roda em UTC, 3h na frente).
function partsInSP(date) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/Sao_Paulo",
    weekday: "short",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date);
  const out = {};
  for (const part of parts) out[part.type] = part.value;
  return out;
}

function spWallToUtc(year, month, day, hour) {
  let guess = Date.UTC(year, month - 1, day, hour, 0, 0);
  for (let i = 0; i < 2; i++) {
    const seenParts = partsInSP(new Date(guess));
    const seen = Date.UTC(
      +seenParts.year,
      +seenParts.month - 1,
      +seenParts.day,
      +seenParts.hour,
      +seenParts.minute,
      +seenParts.second,
    );
    guess += Date.UTC(year, month - 1, day, hour, 0, 0) - seen;
  }
  return guess;
}

function nextSundayDraw(from = new Date()) {
  const now = partsInSP(from);
  const dayOfWeek = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 }[now.weekday];
  const add = (7 - dayOfWeek) % 7;
  let timestamp = spWallToUtc(+now.year, +now.month, +now.day + add, 20);
  if (timestamp <= from.getTime()) {
    timestamp = spWallToUtc(+now.year, +now.month, +now.day + add + 7, 20);
  }
  return timestamp;
}

// Corrige o horário de uma loteria já salva (criada antes do ajuste
// de fuso) sem mexer em pote nem bilhetes.
function normalizeLotteryEndsAt(lottery) {
  if (lottery && lottery.endsAt > Date.now()) {
    lottery.endsAt = nextSundayDraw();
  }
  return lottery;
}

export function getLottery(groupId) {
  const data = readEconomy();
  const group = data[groupId] || {};
  const lottery = group.lottery || { pot: 0, tickets: {}, endsAt: nextSundayDraw() };
  return normalizeLotteryEndsAt(lottery);
}

export function buyLotteryTickets(groupId, userLid, quantity, name = "") {
  const data = readEconomy();
  if (!data[groupId]) data[groupId] = { members: {} };
  if (!data[groupId].lottery) {
    data[groupId].lottery = { pot: 0, tickets: {}, endsAt: nextSundayDraw() };
  }
  const lottery = normalizeLotteryEndsAt(data[groupId].lottery);
  lottery.tickets[userLid] = (lottery.tickets[userLid] || 0) + quantity;
  lottery.pot += quantity * LOTTERY_TICKET_PRICE;
  writeEconomy(data);
  return lottery;
}

// 🎲 Se o sorteio venceu e tem bilhete, sorteia e zera o pote.
// Retorna { winnerLid, prize, pot, totalTickets } ou null.
export function drawLotteryIfDue(groupId) {
  const data = readEconomy();
  const lottery = data[groupId]?.lottery;
  if (!lottery) return null;
  normalizeLotteryEndsAt(lottery);
  if (Date.now() < lottery.endsAt) return null;
  const entries = Object.entries(lottery.tickets || {}).filter(([, n]) => n > 0);
  const totalTickets = entries.reduce((sum, [, n]) => sum + n, 0);
  if (!totalTickets || !lottery.pot) {
    lottery.endsAt = nextSundayDraw();
    writeEconomy(data);
    return null;
  }
  let roll = Math.floor(Math.random() * totalTickets);
  let winnerLid = entries[0][0];
  for (const [lid, count] of entries) {
    if (roll < count) { winnerLid = lid; break; }
    roll -= count;
  }
  const pot = lottery.pot;
  const prize = Math.floor(pot * 0.9);
  data[groupId].lottery = { pot: 0, tickets: {}, endsAt: nextSundayDraw() };
  writeEconomy(data);
  updateAccount(groupId, winnerLid, (acc) => { acc.cash += prize; });
  return { winnerLid, prize, pot, totalTickets };
}

// 📋 Últimas movimentações de moeda do grupo (mais recentes primeiro).
export function getEconomyLogs(groupId, { userLid = null, limit = 20 } = {}) {
  const logs = readEconomy()[groupId]?.logs || [];
  return logs
    .filter((entry) => !userLid || entry.userLid === userLid)
    .slice(-limit)
    .reverse();
}
