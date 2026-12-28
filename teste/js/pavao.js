/* Pavão da Manhã do Maito Gai: um leque de penas de fogo se abre atrás da carta, e cada pena solta uma bola de fogo: as de fora nos ninjas
   vizinhos, as outras no alvo, com a do meio por último e maior. Só visual: não muda regra nenhuma. A folha imagens/efeitos/pavao.webp tem
   7 quadros de 512 px, em 4 colunas: 0 a 3 o leque aceso, em ciclo; 4 a 6 se desfaz. A abertura é feita aqui, pena por pena, a partir do
   quadro 0. As bolas e as explosões são as de imagens/efeitos/hosenka.webp. Sem as folhas, o jutsu usa o fogo comum. */
window.PAVAO = (() => {
'use strict';
const L = 512, BX = 256, BY = 470, RAIO = 200, GRAU = Math.PI / 180, PENAS = [-75.5, -59, -43.3, -28, -14, 0, 14, 28, 43.3, 59, 75.5], OLHO = [88, 104, 115, 127, 132, 141, 132, 127, 115, 104, 88].map(v => v * 2);   // ângulo de cada pena e distância do olho azul até a base
const ABRE = 700, ACENDE = 250, ENTRE = 55, VOO = 400, MAIOR = 130, DESFAZ = 620, APAGA = 420, CICLO = 95;   // tempos em ms; MAIOR: a pausa antes da última bola; APAGA: quanto a pena leva para sumir depois de atirar
const B = 320, MIOLO = 200, VOA = 3, QUADROS = 24, EXPLODE = 27, T_EXPLODE = 620, SEQ = [[0, 0, 110, .85], [1, 45, 210, .95], [2, 130, 340, 1], [3, 250, 450, 1.08], [4, 370, 540, 1.14], [5, 470, 600, 1.18], [6, 540, 620, 1.2]];   // como em js/hosenka.js
const limita = v => Math.max(0, Math.min(1, v)), suave = v => { const k = limita(v); return k * k * (3 - 2 * k); }, passa = v => { const k = limita(v) - 1; return 1 + 2.2 * k * k * k + 1.2 * k * k; };
let folha = null, fogo = null, penas = null, junta = null;
addEventListener('load', () => setTimeout(() => { const a = new Image(), b = new Image(); a.src = 'imagens/efeitos/pavao.webp?v=1'; b.src = 'imagens/efeitos/hosenka.webp?v=1'; Promise.all([a.decode(), b.decode()]).then(() => { folha = a; fogo = b; }, () => { /* fica o fogo comum */ }); }, 1700));

/* Separa as 11 penas do leque: juntas, elas refazem o desenho inteiro. */
function separar() {
  const c = document.createElement('canvas'); c.width = c.height = L; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(folha, 0, 0, L, L, 0, 0, L, L); const d = g.getImageData(0, 0, L, L).data, meia = 2.5, corte = PENAS.slice(1).map((v, i) => (v + PENAS[i]) / 2);
  const l = PENAS.map(() => new ImageData(L, L));
  for (let y = 0, i = 0; y < L; y++) for (let x = 0; x < L; x++, i += 4) {
    if (!d[i + 3]) continue; const a = Math.atan2(x - BX, BY - y) / GRAU; let n = 0; while (n < 10 && a > corte[n] + meia) n++;
    const poe = (k, p) => { const q = l[k].data; q[i] = d[i]; q[i + 1] = d[i + 1]; q[i + 2] = d[i + 2]; q[i + 3] = d[i + 3] * p; }, f = n < 10 ? limita((a - corte[n] + meia) / (2 * meia)) : 0; poe(n, 1 - f); if (f) poe(n + 1, f);
  }
  penas = l.map(q => { const t = document.createElement('canvas'); t.width = t.height = L; t.getContext('2d').putImageData(q, 0, 0); return t; }); junta = document.createElement('canvas'); junta.width = junta.height = L;
}
/* A: o centro do Gai; alvos: os centros dos atingidos, o principal primeiro. A promessa termina quando a última bola acerta; o resto segue por cima da mesa. */
async function lancar(Q, A, alvos) {
  const { x, bola, solta, correr, rnd, um, FOGO } = Q; if (!penas) separar();
  const alvo = alvos[0], lado = alvo.y > A.y ? -1 : 1, D = Math.min(A.w * 4.6, innerWidth * 1.05, innerHeight * .8), e = D / L, base = { x: A.x, y: A.y + lado * A.h * .3 }, G = Math.max(120, Math.min(220, A.w * 1.8));   // lado: o leque se abre para o rival; G: tamanho da bola
  const olho = i => { const a = PENAS[i] * GRAU, r = OLHO[i] * e; return { x: base.x + lado * Math.sin(a) * r, y: base.y - lado * Math.cos(a) * r }; };
  /* Quem recebe cada pena: duas de fora para cada vizinho, as outras para o alvo; a do meio fica por último. */
  const destino = PENAS.map(() => alvo); alvos.slice(1).forEach(v => { const dir = Math.sign(v.x - alvo.x) * lado; [0, 1].forEach(k => { destino[dir > 0 ? 10 - k : k] = v; }); });
  const tiros = [0, 10, 1, 9, 2, 8, 3, 7, 4, 6, 5].map((i, k) => { const fim = i === 5; return { i, em: ABRE + ACENDE + k * ENTRE + (fim ? MAIOR : 0), de: olho(i), para: destino[i], tam: fim ? 1.5 : destino[i] === alvo ? .8 : .72, fim, torto: fim ? 0 : PENAS[i] / 75 * lado, desvio: fim ? [0, 0] : [rnd(-.24, .24), rnd(-.24, .24)] }; });
  const ultimo = tiros[10].em + VOO + 60, T = ultimo + DESFAZ, quando = [];
  tiros.forEach(t => { quando[t.i] = t.em; });
  const bolaDeFogo = (n, px, py, larg, alfa, giro, cx, vira) => { if (alfa <= 0) return; x.save(); x.translate(px, py); x.rotate(giro); x.scale(larg / B, larg / B * (vira || 1)); x.globalCompositeOperation = 'source-over'; x.globalAlpha = Math.min(1, alfa); x.drawImage(fogo, n % 8 * B, Math.floor(n / 8) * B, B, B, -cx, -B / 2, B, B); x.restore(); };
  const luz = (px, py, r, a, cor) => { if (a <= 0) return; x.globalCompositeOperation = 'lighter'; x.globalAlpha = Math.min(1, a); x.drawImage(bola(cor), px - r, py - r, r * 2, r * 2); };
  const leque = (im, sx, sy, alfa, esc) => { if (alfa <= 0) return; x.save(); x.translate(base.x, base.y); x.scale(e * lado * esc, e * lado * esc); x.globalCompositeOperation = 'source-over'; x.globalAlpha = Math.min(1, alfa); x.drawImage(im, sx, sy, L, L, -BX, -BY, L, L); x.restore(); };
  const mesa = document.getElementById('mesa'), treme = (f, ms) => { if (mesa) mesa.animate([[0, 0], [-1, .6], [.9, -.7], [-.6, .5], [.35, -.2], [0, 0]].map(q => ({ transform: `translate(${q[0] * f}px,${q[1] * f}px)` })), { duration: ms }); };
  const estourar = t => {
    const tam = G * (t.fim ? 1.7 : .8), giro = rnd(0, 6.28), P = t.onde; if (t.fim) { treme(10, 340); solta({ x: P.x, y: P.y, forma: 'anel', tam: A.w * .8, cresce: 2, cor: '#ffd58a', vida: .5 }); }
    for (let i = 0; i < (t.fim ? 34 : 9); i++) { const g = rnd(0, 6.28), v = rnd(.3, 1) * tam * 1.9; solta({ x: P.x, y: P.y, vx: Math.cos(g) * v, vy: Math.sin(g) * v, g: 90, freio: 2.6, vida: rnd(.35, .8), tam: rnd(2, 5), cor: um(FOGO), luz: 1 }); }
    const dura = T_EXPLODE * (t.fim ? 1.15 : .72); correr(dura, k => { const ms = k * T_EXPLODE; luz(P.x, P.y, tam * .8, .6 * (1 - suave(ms / 380)), FOGO[2]); for (const [i, de, ate, s] of SEQ) { if (ms < de || ms >= ate) continue; const f = (ms - de) / (ate - de); bolaDeFogo(EXPLODE + i, P.x, P.y, tam * s * (i ? .93 + .1 * f : .7 + .35 * suave(f * 1.5)), (de ? suave(f / .35) : 1) * (1 - suave((f - .6) / .4)), giro, B / 2); } });
  };
  let acertou, avisou = false, aceso = false; const golpe = new Promise(r => { acertou = r; });
  const tudo = correr(T, q => {
    const ms = q * T, sai = suave((ms - tiros[10].em) / APAGA);
    x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1; x.fillStyle = `rgba(14,6,8,${.6 * suave(ms / 300) * (1 - suave((ms - ultimo) / 350))})`; x.fillRect(0, 0, innerWidth, innerHeight);
    const pulsa = 1 + .012 * Math.sin(ms * .02), brilho = suave(ms / ABRE) * (1 - sai); luz(base.x, base.y, D * .5, .4 * brilho, '#ff6a1f');
    if (ms < ABRE + 60) {                                        // as penas saem juntas do meio e se abrem para os lados
      const g = junta.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, L, L); g.globalCompositeOperation = 'lighter';
      PENAS.forEach((a, i) => { const longe = Math.abs(i - 5) / 5, sobe = suave(ms / 230), k = passa((ms - 110 - longe * 50) / (ABRE - 170)), s = Math.max(.02, sobe * (.62 + .38 * suave((ms - 110) / (ABRE - 150)))); g.setTransform(1, 0, 0, 1, BX, BY); g.rotate(-a * GRAU * (1 - k)); g.scale(s * (.55 + .45 * limita(k)), s); g.globalAlpha = i === 5 ? 1 : limita((ms - 90) / 120); g.drawImage(penas[i], -BX, -BY); });
      leque(junta, 0, 0, 1, 1);
    } else if (sai < 1) {                                        // o leque arde; cada pena se gasta quando atira, e o alvo vai aparecendo
      const g = junta.getContext('2d'), v = ms / CICLO, n = Math.floor(v) % 4, f = v - Math.floor(v); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, L, L);
      PENAS.forEach((_, i) => {
        const d = limita((ms - quando[i]) / APAGA) * 3; if (d >= 3) return; const j = Math.floor(d), h = d - j, de = i ? (PENAS[i - 1] + PENAS[i]) / 2 : -115, ate = i < 10 ? (PENAS[i] + PENAS[i + 1]) / 2 : 115, p = (q, al) => { if (al > 0) { g.globalAlpha = al; g.drawImage(folha, q % 4 * L, Math.floor(q / 4) * L, L, L, 0, 0, L, L); } };
        g.save(); g.beginPath(); g.moveTo(BX, BY); g.arc(BX, BY, L, (de - 90.3) * GRAU, (ate - 89.7) * GRAU); g.closePath(); g.clip(); if (!d) { p(n, 1); p((n + 1) % 4, f); } else { p(j ? 3 + j : n, 1 - suave((h - .3) / .7)); p(4 + j, j < 2 ? suave(h / .6) : 1 - suave(h)); } g.restore();
      });
      leque(junta, 0, 0, 1, pulsa);
    }
    const olhos = suave((ms - ABRE + 40) / 120) * (1 - suave((ms - ABRE - 120) / 260)); if (olhos > 0) PENAS.forEach((_, i) => { const p = olho(i); luz(p.x, p.y, A.w * .42, .9 * olhos, '#58b8ff'); luz(p.x, p.y, A.w * .16, olhos, '#ffffff'); });
    if (!aceso && ms > ABRE) { aceso = true; treme(4, 260); for (let i = 0; i < 40; i++) { const a = PENAS[i % 11] * GRAU + rnd(-.08, .08), v = rnd(.5, 1.6) * D; solta({ x: base.x + lado * Math.sin(a) * D * .3, y: base.y - lado * Math.cos(a) * D * .3, vx: lado * Math.sin(a) * v, vy: -lado * Math.cos(a) * v, freio: 3.4, vida: rnd(.3, .7), tam: rnd(1.5, 4), cor: um(FOGO), luz: 1 }); } }
    x.globalCompositeOperation = 'destination-out'; x.globalAlpha = 1; x.fillStyle = '#000'; x.beginPath(); x.roundRect ? x.roundRect(A.x - A.w / 2, A.y - A.h / 2, A.w, A.h, 6) : x.rect(A.x - A.w / 2, A.y - A.h / 2, A.w, A.h); x.fill();   // a carta dele fica na frente do leque
    for (const t of tiros) {
      const z = ms - t.em; if (z < -90 || t.foi) continue; const P = t.para, R = { x: P.x + t.desvio[0] * P.w, y: P.y + t.desvio[1] * P.h }, dur = VOO + (t.fim ? 60 : 0), tam = G * t.tam;
      if (z < 0) { luz(t.de.x, t.de.y, A.w * .5 * (1 + z / 90), .9, FOGO[1]); continue; }   // a pena se carrega
      if (z >= dur) { t.foi = true; t.onde = R; estourar(t); if (t.fim && !avisou) { avisou = true; acertou(); } continue; }
      const dx = R.x - t.de.x, dy = R.y - t.de.y, abre = t.torto * A.w * 1.3, mx = (t.de.x + R.x) / 2 + abre, my = (t.de.y + R.y) / 2 - lado * Math.min(60, Math.hypot(dx, dy) * .2) * (t.fim ? 0 : 1), pt = u => { const v = 1 - u; return { x: v * v * t.de.x + 2 * v * u * mx + u * u * R.x, y: v * v * t.de.y + 2 * v * u * my + u * u * R.y }; };
      const k = z / dur, u = k * (.35 + .65 * k), p = pt(u), a = pt(Math.max(0, u - .02)), b = pt(Math.min(1, u + .02)), giro = Math.atan2(b.y - a.y, b.x - a.x); luz(p.x, p.y, tam * .5, .45, FOGO[2]);
      bolaDeFogo(VOA + (Math.floor(ms / 16) + t.i * 7) % QUADROS, p.x, p.y, tam * (.55 + .45 * suave(k * 3)), suave(k * 6), giro, MIOLO, t.i % 2 ? -1 : 1);
      if (Math.random() < .7) solta({ x: p.x - Math.cos(giro) * tam * .2 + rnd(-.08, .08) * tam, y: p.y - Math.sin(giro) * tam * .2 + rnd(-.08, .08) * tam, vx: -Math.cos(giro) * rnd(10, 90), vy: -Math.sin(giro) * rnd(10, 90), g: -50, vida: rnd(.25, .55), tam: rnd(1.5, 4), cor: um(FOGO), luz: 1 });
    }
  });
  await Promise.race([golpe, tudo]);
}
return { get pronta() { return !!folha && !!fogo; }, lancar };
})();
