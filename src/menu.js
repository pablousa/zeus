/**
 * Menu do bot — versão resumida do Zeus Bot ⚡
 */
import pkg from "../package.json" with { type: "json" };
import { BOT_NAME } from "./config.js";
import { getPrefix } from "./utils/database.js";
import { readMore } from "./utils/index.js";

function menuHeader(prefix) {
  const date = new Date();

  return `╭━━⪩ ⚡ ${BOT_NAME} ⚡ ⪨━━${readMore()}
▢
▢ • Data: ${date.toLocaleDateString("pt-br")}
▢ • Hora: ${date.toLocaleTimeString("pt-br")}
▢ • Prefixo: ${prefix}
▢ • Versão: ${pkg.version}
▢
╰━━─「🪐」─━━`;
}

export function menuMessage(groupJid) {
  const prefix = getPrefix(groupJid);

  return `${menuHeader(prefix)}

╭━━⪩ 💰 ECONOMIA ⪨━━
▢
▢ • ${prefix}eco — menu completo da economia
▢ • ${prefix}dia — recompensa diária
▢ • ${prefix}bal — seu saldo
▢ • ${prefix}wrk — trabalhar e ganhar moedas
▢ • ${prefix}loja — comprar itens
▢ • ${prefix}lb — ranking dos mais ricos
▢
╰━━─「🪙」─━━

╭━━⪩ 🎲 JOGOS ⪨━━
▢
▢ • ${prefix}bj 500 — blackjack
▢ • ${prefix}poker @usuario 500
▢ • ${prefix}rinha @usuario 500
▢ • ${prefix}roleta 500 vermelho
▢ • ${prefix}cf 500 cara — cara ou coroa
▢
╰━━─「🎰」─━━

╭━━⪩ 🚀 PRINCIPAL ⪨━━
▢
▢ • ${prefix}sticker — fazer figurinha
▢ • ${prefix}perfil — seu perfil e cargo
▢ • ${prefix}cargos — cargos do grupo
▢ • ${prefix}level — seu nível
▢ • ${prefix}rank — ranking de XP
▢ • ${prefix}ping — velocidade do bot
▢
╰━━─「⚡」─━━

╭━━⪩ 🎶 DOWNLOADS ⪨━━
▢
▢ • ${prefix}playaudio — baixar música
▢ • ${prefix}playvideo — baixar vídeo
▢ • ${prefix}tiktok — baixar do TikTok
▢ • ${prefix}instagram — baixar do Instagram
▢
╰━━─「📥」─━━

╭━━⪩ 🎡 BRINCADEIRAS ⪨━━
▢
▢ • ${prefix}abracar @usuario
▢ • ${prefix}beijar @usuario
▢ • ${prefix}lutar @usuario
▢ • ${prefix}dado — rolar o dado
▢
╰━━─「😄」─━━

╭━━⪩ 🛡️ ADMINISTRAÇÃO ⪨━━
▢
▢ • ${prefix}menuadmin — comandos de admin
▢
╰━━─「👑」─━━`;
}

export function adminMenuMessage(groupJid) {
  const prefix = getPrefix(groupJid);

  return `${menuHeader(prefix)}

╭━━⪩ DONO ⪨━━
▢
▢ • ${prefix}exec
▢ • ${prefix}getgroupid
▢ • ${prefix}off
▢ • ${prefix}on
▢ • ${prefix}setlinkertoken
▢ • ${prefix}setmenugif
▢ • ${prefix}setmenuimage
▢ • ${prefix}setprefix
▢ • ${prefix}setspiderapitoken
▢ • ${prefix}tema
▢
╰━━─「🌌」─━━

╭━━⪩ 🎖️ CARGOS ⪨━━
▢
▢ • ${prefix}criarcargo 👑 Rei do Grupo
▢ • ${prefix}darcargo @usuario Rei do Grupo
▢ • ${prefix}removercargo @usuario
▢ • ${prefix}apagarcargo Rei do Grupo
▢ • ${prefix}cargos — lista de cargos
▢ • ${prefix}logs — movimentações de moeda 📋
▢ • ${prefix}addmoedas @usuario 1000
▢ • ${prefix}tirarmoedas @usuario 1000
▢
╰━━─「🎖️」─━━

╭━━⪩ ADMINS ⪨━━
▢
▢ • ${prefix}abrir
▢ • ${prefix}addautoresponder
▢ • ${prefix}agendarmensagem
▢ • ${prefix}antiaudio (1/0)
▢ • ${prefix}anticall (1/0)
▢ • ${prefix}antidocument (1/0)
▢ • ${prefix}antievent (1/0)
▢ • ${prefix}antigemidao (1/0)
▢ • ${prefix}antiimage (1/0)
▢ • ${prefix}antilink (1/0)
▢ • ${prefix}antilottiesticker (1/0)
▢ • ${prefix}antipayment (1/0)
▢ • ${prefix}antiproduct (1/0)
▢ • ${prefix}antistealth (1/0)
▢ • ${prefix}antisticker (1/0)
▢ • ${prefix}antistickeraudio (1/0)
▢ • ${prefix}antistatusgrupo (1/0)
▢ • ${prefix}antivideo (1/0)
▢ • ${prefix}autoresponder (1/0)
▢ • ${prefix}autosticker (1/0)
▢ • ${prefix}ban
▢ • ${prefix}delete
▢ • ${prefix}deleteautoresponder
▢ • ${prefix}exit (1/0)
▢ • ${prefix}fechar
▢ • ${prefix}hidetag
▢ • ${prefix}legendabv
▢ • ${prefix}legendasaiu
▢ • ${prefix}leveling (1/0)
▢ • ${prefix}limparchat
▢ • ${prefix}linkgrupo
▢ • ${prefix}listautoresponder
▢ • ${prefix}mute
▢ • ${prefix}onlyadmin (1/0)
▢ • ${prefix}promover
▢ • ${prefix}rebaixar
▢ • ${prefix}revelar
▢ • ${prefix}saldo
▢ • ${prefix}unmute
▢ • ${prefix}welcome (1/0)
▢
╰━━─「⭐」─━━`;
}
