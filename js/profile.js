/* NEXUS · profile.js — gerador de identidade fictícia */
const PROFILE = {
  prefixes: ["GHOST", "VORTEX", "NOVA", "CIPHER", "PHANTOM", "ZENITH", "RAVEN", "ECHO", "BLAZE", "QUANTUM"],
  classes: ["AGENTE IMPREVISÍVEL", "ESTRATEGISTA CAÓTICO", "HACKER DO BOM HUMOR", "LENDA URBANA EM TEMPO REAL", "MESTRE DA IMPROVISAÇÃO", "ARQUITETO DE RISADAS"],
  skills: [
    "TRANSFORMAR QUALQUER SITUAÇÃO EM ENTRETENIMENTO.",
    "ENCONTRAR UMA SOLUÇÃO CRIATIVA ATÉ ONDE NÃO EXISTE PROBLEMA.",
    "FAZER QUALQUER GRUPO RIR NO PIOR MOMENTO POSSÍVEL.",
    "DAR ÓTIMOS CONSELHOS COM UM TOQUE DE LOUCURA.",
    "TRANSFORMAR O ORDINÁRIO EM MEMÓRIA INESQUECÍVEL.",
    "DESARMAR QUALQUER TENSÃO COM UMA ÚNICA FRASE."
  ],
  pick: a => a[Math.floor(Math.random() * a.length)],
  stat: () => 70 + Math.floor(Math.random() * 31), // 70 a 100

  /** Gera um perfil aleatório; a classificação vem da média dos atributos. */
  generate() {
    const cre = this.stat(), int = this.stat(), car = this.stat();
    const avg = (cre + int + car) / 3;
    return {
      codename: this.pick(this.prefixes) + "_" + String(1 + Math.floor(Math.random() * 99)).padStart(2, "0"),
      classe: this.pick(this.classes), cre, int, car,
      skill: this.pick(this.skills),
      rank: avg >= 95 ? "S+" : avg >= 88 ? "S" : avg >= 80 ? "A" : "B"
    };
  }
};
