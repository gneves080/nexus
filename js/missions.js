/* NEXUS · missions.js — catálogo de missões secretas */
const MISSIONS = [
  { id: 1,  nome: "OPERAÇÃO IMPREVISTO",       dif: "MÉDIA",   xp: 120, desc: "Faça algo completamente inesperado hoje." },
  { id: 2,  nome: "SINAL PERDIDO",             dif: "FÁCIL",   xp: 80,  desc: "Envie uma mensagem para alguém com quem você não conversa há muito tempo." },
  { id: 3,  nome: "PROTOCOLO DANÇA",           dif: "MÉDIA",   xp: 100, desc: "Escolha uma música aleatória e dance por 30 segundos." },
  { id: 4,  nome: "TEORIA ABSURDA",            dif: "FÁCIL",   xp: 90,  desc: "Crie uma teoria absurda sobre alguma coisa e defenda-a com seriedade." },
  { id: 5,  nome: "RISADA SEM EXPLICAÇÃO",     dif: "DIFÍCIL", xp: 150, desc: "Faça alguém rir sem explicar o motivo." },
  { id: 6,  nome: "AGENTE ELOGIO",             dif: "FÁCIL",   xp: 70,  desc: "Faça um elogio sincero a alguém que não espera por isso." },
  { id: 7,  nome: "ROTA ALTERNATIVA",          dif: "FÁCIL",   xp: 60,  desc: "Volte para casa por um caminho diferente do habitual." },
  { id: 8,  nome: "DOCUMENTÁRIO DO COTIDIANO", dif: "MÉDIA",   xp: 110, desc: "Narre em voz alta, como em um documentário, uma tarefa simples do seu dia." },
  { id: 9,  nome: "MEMÓRIA CLASSIFICADA",      dif: "MÉDIA",   xp: 100, desc: "Conte a um amigo uma lembrança engraçada que vocês viveram juntos." },
  { id: 10, nome: "DESAFIO DE CARISMA",        dif: "DIFÍCIL", xp: 160, desc: "Puxe assunto com alguém novo e descubra algo curioso sobre a pessoa." }
];

/** Sorteia uma missão que ainda não foi concluída (ou null se não restar nenhuma). */
function pickMission(doneIds, currentId) {
  const pool = MISSIONS.filter(m => !doneIds.includes(m.id) && m.id !== currentId);
  return pool.length ? pool[Math.floor(Math.random() * pool.length)] : null;
}
