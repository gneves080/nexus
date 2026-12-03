/* NEXUS · app.js — estado, navegação, módulos e efeitos visuais */
"use strict";

/* ========== CONFIGURAÇÃO (edite aqui) ========== */
const CONFIG = {
  nome: "AMIGO",          // nome exibido no painel
  codigo: "SERASFINE",    // código de acesso
  minMissoes: 3           // missões necessárias para liberar o Arquivo 001
};
const MSG = "Você acaba de descobrir que este sistema inteiro foi desenvolvido exclusivamente para você.\n\n" +
  "Não existe nenhuma inteligência artificial secreta, nenhuma operação confidencial e nenhum segredo governamental.\n\n" +
  "Existe apenas alguém que decidiu usar programação para te parabenizar pelo seu dia e tornar seu dia um pouco mais divertido.\n\n" +
  "Parabéns pelo seu dia Renato. Que você continue sendo essa pessoa incrível. Você desbloqueou a classificação máxima:\n\nAMIZADE LENDÁRIA — NÍVEL S+.";

/* ========== UTILIDADES E ESTADO ========== */
const KEY = "nexus.v1";
const $ = s => document.querySelector(s);
const RM = matchMedia("(prefers-reduced-motion: reduce)").matches;
const sleep = ms => new Promise(r => setTimeout(r, RM ? 0 : ms));
const fresh = () => ({ auth: false, xp: 0, done: [], mission: null, identity: null, unlocked: false, screen: "dash" });
let S = fresh();
try { S = { ...S, ...JSON.parse(localStorage.getItem(KEY)) }; } catch (e) { /* progresso inválido: começa do zero */ }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* armazenamento indisponível */ } };

const LV = ["VISITANTE", "AGENTE", "OPERADOR", "ELITE", "LENDÁRIO"];
const lvl = () => Math.min(5, 1 + Math.floor(S.xp / 150));
const pct = () => Math.round(S.done.length / MISSIONS.length * 100);
const rank = () => !S.xp ? "—" : S.xp >= 400 ? "S+" : S.xp >= 250 ? "S" : S.xp >= 100 ? "A" : "B";
const byId = id => MISSIONS.find(m => m.id === id);

/* ========== NOTIFICAÇÕES E SONS ========== */
function notify(msg, type = "info") {
  const t = document.createElement("div");
  t.className = "toast " + type; t.textContent = msg;
  $("#toasts").append(t); setTimeout(() => t.remove(), 3800);
}
const Snd = { on: false, vol: .4, ctx: null,
  beep(f = 600, d = .08, type = "sine") {
    if (!this.on || !this.vol) return;
    const c = this.ctx || (this.ctx = new (window.AudioContext || window.webkitAudioContext)());
    const o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.value = f; g.gain.value = this.vol * .2;
    o.connect(g); g.connect(c.destination); o.start();
    g.gain.exponentialRampToValueAtTime(.0001, c.currentTime + d); o.stop(c.currentTime + d);
  },
  tick() { this.beep(1200, .03, "square"); },
  ok() { this.beep(660, .1); setTimeout(() => this.beep(990, .15), 90); },
  err() { this.beep(160, .25, "sawtooth"); }
};

/* ========== EFEITO TERMINAL ========== */
async function typeTo(el, text, ms = 20) {
  if (RM) { el.textContent += text; return; }
  for (const ch of text) { el.textContent += ch; el.scrollTop = el.scrollHeight; await sleep(ms); }
}
const typeLines = async (el, lines, ms) => { for (const l of lines) await typeTo(el, l + "\n", ms); };

/* ========== PARTÍCULAS DE FUNDO E CONFETE ========== */
const cv = $("#fx"), cx = cv.getContext("2d");
let W, H, nodes = [], conf = [], raf = null;
function fit() {
  const d = Math.min(devicePixelRatio || 1, 1.5);
  W = innerWidth; H = innerHeight; cv.width = W * d; cv.height = H * d; cx.setTransform(d, 0, 0, d, 0, 0);
  nodes = Array.from({ length: Math.min(60, (W * H / 24000) | 0) }, () =>
    ({ x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - .5) * .3, vy: (Math.random() - .5) * .3 }));
}
function frame() {
  cx.clearRect(0, 0, W, H);
  for (let i = 0; i < nodes.length; i++) {
    const p = nodes[i];
    if (!RM) { p.x += p.vx; p.y += p.vy; if (p.x < 0 || p.x > W) p.vx *= -1; if (p.y < 0 || p.y > H) p.vy *= -1; }
    cx.fillStyle = "rgba(25,240,255,.6)"; cx.fillRect(p.x - 1, p.y - 1, 2, 2);
    for (let j = i + 1; j < nodes.length; j++) {
      const q = nodes[j], dx = p.x - q.x, dy = p.y - q.y, d = dx * dx + dy * dy;
      if (d < 14400) {
        cx.strokeStyle = "rgba(168,85,247," + (.25 * (1 - Math.sqrt(d) / 120)).toFixed(3) + ")";
        cx.beginPath(); cx.moveTo(p.x, p.y); cx.lineTo(q.x, q.y); cx.stroke();
      }
    }
  }
  conf = conf.filter(c => c.y < H + 20);
  for (const c of conf) { c.x += c.vx; c.y += c.vy; c.vy += .25; cx.fillStyle = c.col; cx.fillRect(c.x, c.y, 6, 3); }
  raf = RM ? null : requestAnimationFrame(frame);
}
function celebrate() {
  if (RM) return;
  const cols = ["#19f0ff", "#a855f7", "#39ff88", "#ffffff"];
  for (let i = 0; i < 160; i++) conf.push({ x: W / 2, y: H * .6, vx: (Math.random() - .5) * 12, vy: -Math.random() * 12 - 3, col: cols[i % 4] });
}

/* ========== TELA 01 · AUTENTICAÇÃO ========== */
async function showAuth() {
  document.querySelectorAll(".screen").forEach(s => s.hidden = true);
  $("#bar").hidden = true; $("#s-auth").hidden = false;
  const term = $("#term"); term.textContent = ""; $("#authf").hidden = true; $("#code").value = "";
  $("#bootbar").style.width = "0"; setTimeout(() => $("#bootbar").style.width = "100%", 50);
  await typeLines(term, ["> NEXUS CORE v1.0 ............ OK", "> CANAL CRIPTOGRAFADO ........ OK", "> VARREDURA DE SEGURANÇA ..... OK", "",
    "ACESSO RESTRITO. IDENTIDADE NÃO RECONHECIDA. INICIE O PROTOCOLO DE AUTENTICAÇÃO."], 16);
  $("#authf").hidden = false; $("#code").focus();
}
$("#authf").onsubmit = async e => {
  e.preventDefault();
  const f = e.currentTarget, btn = f.querySelector("button"), term = $("#term"), v = $("#code").value.trim().toUpperCase();
  btn.disabled = true;
  if (v === CONFIG.codigo) {
    Snd.ok(); await typeTo(term, "\n> VALIDANDO CÓDIGO ... OK\nACESSO AUTORIZADO. BEM-VINDO AO NEXUS.\n", 18);
    S.auth = true; save(); await sleep(900);
    document.body.classList.add("warp"); await sleep(600); document.body.classList.remove("warp"); enter();
  } else {
    Snd.err(); notify("Código incorreto.", "err"); f.classList.add("shake");
    await typeTo(term, "\n> VALIDANDO CÓDIGO ... FALHA\nACESSO NEGADO. TENTE NOVAMENTE.\n", 14);
    await sleep(400); f.classList.remove("shake"); $("#code").value = ""; btn.disabled = false; $("#code").focus();
  }
};

/* ========== NAVEGAÇÃO ========== */
const VIEWS = { dash: vDash, id: vId, mis: vMis, sta: vSta, arc: vArc };
function go(name) {
  S.screen = name; save();
  document.querySelectorAll(".screen").forEach(s => s.hidden = true);
  const sec = $("#s-" + name); sec.hidden = false; sec.classList.remove("in"); void sec.offsetWidth; sec.classList.add("in");
  VIEWS[name]();
  document.querySelectorAll("#bar nav button").forEach(b => b.setAttribute("aria-current", b.dataset.go === name ? "page" : "false"));
  sec.querySelector("h2")?.focus({ preventScroll: true });
  scrollTo(0, 0);
}
function enter() { $("#bar").hidden = false; go(VIEWS[S.screen] ? S.screen : "dash"); }
document.addEventListener("click", e => {
  if (e.target.closest("button")) Snd.tick();
  const b = e.target.closest("[data-go]"); if (b) go(b.dataset.go);
});

/* ========== TELA 02 · DASHBOARD ========== */
function tick() {
  const t = $("#time"), d = $("#date"), n = new Date();
  if (t) t.textContent = n.toLocaleTimeString("pt-BR");
  if (d) d.textContent = n.toLocaleDateString("pt-BR", { weekday: "long", day: "2-digit", month: "long", year: "numeric" }).toUpperCase();
}
function vDash() {
  const h = new Date().getHours(), g = h < 12 ? "BOM DIA" : h < 18 ? "BOA TARDE" : "BOA NOITE";
  const arc = S.unlocked ? "DESBLOQUEADO" : S.done.length >= CONFIG.minMissoes ? "PRONTO PARA DESBLOQUEIO" : "BLOQUEADO";
  const mods = [["id", "01", "IDENTIDADE DIGITAL", "Gere seu perfil de agente."], ["mis", "02", "MISSÕES SECRETAS", "Aceite desafios e ganhe XP."],
    ["sta", "03", "ESTATÍSTICAS", "Acompanhe seus indicadores."], ["arc", "04", "ARQUIVO CONFIDENCIAL", "Status: " + arc]];
  $("#s-dash").innerHTML = `<div class="panel"><div class="row"><div><span class="sub">${g}</span><h2 tabindex="-1">${CONFIG.nome}</h2></div>
    <div class="clock"><span id="date"></span><b id="time"></b></div></div>
    <div class="chips"><span class="chip"><i class="dot"></i>SISTEMA ONLINE</span><span class="chip">ACESSO: <b>NÍVEL ${lvl()} · ${LV[lvl() - 1]}</b></span><span class="chip">XP: <b>${S.xp}</b></span></div>
    <span class="k">PROGRESSO DAS ATIVIDADES · ${pct()}%</span><div class="bar"><i style="width:${pct()}%"></i></div></div>
    <div class="grid">${mods.map(m => `<button type="button" class="card" data-go="${m[0]}"><small>MÓDULO ${m[1]}</small><h3>${m[2]}</h3><p>${m[3]}</p></button>`).join("")}</div>`;
  tick();
}

/* ========== TELA 03 · IDENTIDADE DIGITAL ========== */
function vId() {
  $("#s-id").innerHTML = `<div class="panel"><h2 tabindex="-1">IDENTIDADE DIGITAL</h2><span class="sub">ANÁLISE DE PERFIL · ${CONFIG.nome}</span>
    <button type="button" class="btn" id="gen">GERAR IDENTIDADE</button><div id="idOut"></div></div>`;
  if (S.identity) showId(S.identity);
  $("#gen").onclick = async () => {
    const b = $("#gen"); b.disabled = true; $("#idOut").innerHTML = '<pre class="term" id="scan"></pre>';
    await typeLines($("#scan"), ["> ESCANEANDO PERFIL ...", "> CRUZANDO DADOS ...", "> IDENTIDADE ENCONTRADA."], 18);
    S.identity = PROFILE.generate(); save(); showId(S.identity); Snd.ok(); notify("Identidade gerada: " + S.identity.codename, "ok"); b.disabled = false;
  };
}
function showId(p) {
  const bars = [["CRIATIVIDADE", p.cre], ["INTELIGÊNCIA", p.int], ["CARISMA", p.car]]
    .map(([n, v]) => `<div class="stat"><span>${n}</span><div class="bar"><i style="width:${v}%"></i></div><b>${v}/100</b></div>`).join("");
  $("#idOut").innerHTML = `<div class="holo"><span class="k">CODINOME</span><p class="big">${p.codename}</p><p>CLASSE: <b>${p.classe}</b></p>${bars}
    <p>HABILIDADE ESPECIAL: <b>${p.skill}</b></p><p>CLASSIFICAÇÃO GERAL: <b class="rank">${p.rank}</b></p></div>`;
}

/* ========== TELA 04 · MISSÕES SECRETAS ========== */
function vMis() {
  $("#s-mis").innerHTML = `<div class="panel"><h2 tabindex="-1">MISSÕES SECRETAS</h2>
    <span class="sub">CONCLUÍDAS: ${S.done.length}/${MISSIONS.length} · XP ${S.xp}</span><button type="button" class="btn" id="gm">GERAR MISSÃO</button><div id="mOut"></div></div>`;
  $("#gm").onclick = () => {
    if (S.mission?.accepted) return notify("Conclua a missão atual antes de gerar outra.", "err");
    const m = pickMission(S.done, S.mission?.id);
    if (!m) return notify(S.mission ? "Não há outras missões disponíveis." : "Todas as missões foram concluídas!", "ok");
    S.mission = { id: m.id, accepted: false }; save(); showMission();
  };
  showMission();
}
function showMission() {
  const o = $("#mOut"), m = S.mission && byId(S.mission.id);
  if (!m) { o.innerHTML = ""; return; }
  const a = S.mission.accepted;
  o.innerHTML = `<div class="holo"><span class="k">MISSÃO #${m.id} · DIFICULDADE: ${m.dif}</span><p class="big">${m.nome}</p><p>${m.desc}</p>
    <p>RECOMPENSA: <b class="rank">+${m.xp} XP</b></p><div class="acts">
    <button type="button" class="btn" id="acc" ${a ? "disabled" : ""}>${a ? "MISSÃO ACEITA" : "ACEITAR MISSÃO"}</button>
    <button type="button" class="btn alt" id="fin" ${a ? "" : "disabled"}>CONCLUIR MISSÃO</button></div></div>`;
  $("#acc").onclick = () => { S.mission.accepted = true; save(); Snd.ok(); notify("Missão aceita: " + m.nome); showMission(); };
  $("#fin").onclick = () => {
    const before = lvl(); S.xp += m.xp; S.done.push(m.id); S.mission = null; save(); Snd.ok();
    notify(`Missão concluída! +${m.xp} XP`, "ok");
    if (lvl() > before) notify("NOVO NÍVEL DE ACESSO: " + LV[lvl() - 1], "ok");
    if (S.done.length === CONFIG.minMissoes) notify("ARQUIVO CONFIDENCIAL 001 DISPONÍVEL.", "ok");
    vMis();
  };
}

/* ========== TELA 05 · ESTATÍSTICAS ========== */
function vSta() {
  const d = S.done.map(byId);
  const bars = [["ÍNDICE DE CRIATIVIDADE", 98, "98%"], ["POTENCIAL DE CAUSAR CONFUSÃO", 100, "100%"],
    ["PROGRESSO DAS MISSÕES", pct(), pct() + "%"], ["NÍVEL DE ACESSO", lvl() * 20, "NÍVEL " + lvl()]]
    .map(([n, v, t]) => `<div class="stat"><span>${n}</span><div class="bar"><i style="width:${v}%"></i></div><b>${t}</b></div>`).join("");
  const facts = [["NÍVEL DE AMIZADE", "LENDÁRIO"], ["HABILIDADES DESBLOQUEADAS", Math.min(7, 4 + d.length)], ["EXPERIÊNCIA ACUMULADA", S.xp + " XP"],
    ["MISSÕES CONCLUÍDAS", d.length], ["CLASSIFICAÇÃO", rank()]].map(([k, v]) => `<div><span class="k">${k}</span><b>${v}</b></div>`).join("");
  const chart = d.length ? `<div class="chart" role="img" aria-label="XP por missão concluída">${d.slice(-7).map(m => `<div style="height:${Math.round(m.xp / 160 * 100)}%" title="${m.nome}">${m.xp}</div>`).join("")}</div>`
    : '<p class="sub">Conclua missões para ver o gráfico de XP.</p>';
  $("#s-sta").innerHTML = `<div class="panel"><h2 tabindex="-1">ESTATÍSTICAS</h2><span class="sub">CENTRAL DE INDICADORES</span>${bars}
    <div class="facts">${facts}</div><span class="k" style="margin-top:20px">XP POR MISSÃO CONCLUÍDA</span>${chart}</div>`;
}

/* ========== TELA 06 · ARQUIVO CONFIDENCIAL ========== */
function vArc() {
  const n = S.done.length, need = CONFIG.minMissoes;
  let body;
  if (S.unlocked) body = '<pre class="term" id="msg"></pre><button type="button" class="btn alt" id="party">COMEMORAR</button>';
  else if (n < need) body = `<div class="lock"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>
    <p class="big">ARQUIVO 001 BLOQUEADO</p><p>Conclua ${need} missões para liberar o acesso.</p><div class="bar"><i style="width:${Math.min(100, n / need * 100)}%"></i></div>
    <span class="k" style="margin-top:8px">${n}/${need} MISSÕES</span><button type="button" class="btn alt" data-go="mis">IR PARA MISSÕES</button></div>`;
  else body = '<button type="button" class="btn pulse" id="unl">DESBLOQUEAR ARQUIVO 001</button><pre class="term" id="msg"></pre>';
  $("#s-arc").innerHTML = `<div class="panel"><h2 tabindex="-1">ARQUIVO CONFIDENCIAL</h2><span class="sub">CLASSIFICAÇÃO: MÁXIMA</span>${body}</div>`;
  if (S.unlocked) { $("#msg").textContent = MSG; $("#party").onclick = celebrate; }
  const u = $("#unl"); if (!u) return;
  u.onclick = async () => {
    u.disabled = true; u.classList.remove("pulse"); const t = $("#msg"); Snd.ok();
    await typeLines(t, ["> INICIANDO DESCRIPTOGRAFIA ...", "> CHAVE 001 ............ VALIDADA", "> INTEGRIDADE ........... 100%", "> ACESSO TOTAL CONCEDIDO", ""], 20);
    await sleep(500); t.textContent = ""; S.unlocked = true; save();
    await typeTo(t, MSG, 16); celebrate(); Snd.ok(); notify("ARQUIVO 001 DESBLOQUEADO!", "ok");
    $("#s-arc .panel").insertAdjacentHTML("beforeend", '<button type="button" class="btn alt" id="party">COMEMORAR</button>'); $("#party").onclick = celebrate;
  };
}

/* ========== CONTROLES GERAIS ========== */
$("#snd").onclick = e => {
  Snd.on = !Snd.on; e.currentTarget.setAttribute("aria-pressed", Snd.on);
  e.currentTarget.textContent = "SOM: " + (Snd.on ? "ON" : "OFF"); if (Snd.on) Snd.ok();
};
$("#vol").oninput = e => { Snd.vol = e.target.value / 100; };
$("#rst").onclick = () => {
  if (!confirm("Reiniciar toda a experiência? O progresso será apagado.")) return;
  try { localStorage.removeItem(KEY); } catch (err) { /* ignora */ }
  S = fresh(); conf = []; notify("Sistema reiniciado."); showAuth();
};

/* ========== INICIALIZAÇÃO ========== */
let rt; fit();
addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(fit, 200); });
document.addEventListener("visibilitychange", () => {
  if (document.hidden) { cancelAnimationFrame(raf); raf = null; } else if (!RM && !raf) raf = requestAnimationFrame(frame);
});
frame(); setInterval(tick, 1000);
S.auth ? enter() : showAuth();
