/* Raikiri do Kakashi: o raio se junta no punho dele, puxa para trás, atravessa o alvo de uma vez e deixa o corte aberto. Só visual: não
   muda regra nenhuma. A folha imagens/efeitos/raikiri.webp tem 24 quadros de 448 x 320, em 6 colunas. 0 a 15, a carga, com o núcleo em
   x = 316 e a frente para a direita: 0 a 4 forma, 5 a 13 acesa. 16 a 23, o corte, com o centro no meio: 16 e 17 a linha, 18 a 20 abre,
   21 a 23 se desfaz. O rastro e as correntes soltas são traçados aqui. Sem a folha, o jutsu usa o raio comum. */
window.RAIKIRI = (() => {
'use strict';
const LW = 448, LH = 320, NX = 316, T_FORMA = 520, T_SEGURA = 300, T_PUXA = 130, T_CORRE = 190, T_CORTE = 900, TROCA = 52, SOMBRA = .68;   // tempos em ms; TROCA: quanto dura cada desenho do raio
const LINHA = 110, SEGUE = 260, CORTE = [[16, 0, 60], [17, 20, 260], [18, 100, 340], [19, 240, 480], [20, 370, 610], [21, 510, 730], [22, 640, 830], [23, 750, 900]];   // [quadro, entra, sai]; LINHA: a pausa antes de o corte abrir
const COR = ['#ffffff', '#cfe6ff', '#6fa8ff', '#3a63e0'], limita = v => Math.max(0, Math.min(1, v)), suave = v => { const k = limita(v); return k * k * (3 - 2 * k); };
let folha = null;
addEventListener('load', () => setTimeout(() => { const i = new Image(); i.src = 'imagens/efeitos/raikiri.webp?v=1'; i.decode().then(() => { folha = i; }, () => { /* fica o raio comum */ }); }, 1600));

/* Recebe as ferramentas de js/efeitos.js. A promessa termina quando o corte se abre; o resto segue sozinho por cima da mesa. */
async function lancar(Q, A, B, pausa) {
  const { x, bola, solta, correr, rnd, um } = Q, dx = B.x - A.x, dy = B.y - A.y, L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, ang = Math.atan2(dy, dx), D = Math.max(190, Math.min(360, B.w * 3)), alem = B.h * .75;   // D: largura do quadro; alem: quanto ele passa do alvo
  const sombra = a => { if (a > 0) { x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; x.fillStyle = `rgba(2,4,16,${a})`; x.fillRect(0, 0, innerWidth, innerHeight); } };
  const luz = (px, py, r, a, cor) => { if (a <= 0) return; x.globalCompositeOperation = 'lighter'; x.globalAlpha = Math.min(1, a); x.drawImage(bola(cor || '#1b3a8c'), px - r, py - r, r * 2, r * 2); };
  const quadro = (i, px, py, larg, alfa, vira = 1, cx = NX, alto = 1) => {
    if (alfa <= 0) return; const e = larg / LW; x.save(); x.translate(px, py); x.rotate(ang); x.scale(e, e * vira * alto); x.globalCompositeOperation = 'source-over'; x.globalAlpha = Math.min(1, alfa);
    x.drawImage(folha, i % 6 * LW, Math.floor(i / 6) * LH, LW, LH, -cx, -LH / 2, LW, LH); x.restore();
  };
  /* A carga acesa: a cada troca, outro desenho, ora de um lado, ora do outro; o anterior ainda brilha enquanto o novo entra. */
  const carga = (ms, px, py, larg, alfa = 1) => {
    const n = Math.floor(ms / TROCA), f = ms / TROCA - n, um1 = (k, a) => quadro(6 + k * 3 % 8, px, py, larg * (1 + .035 * Math.sin(k * 2.1)), a * alfa, k % 2 ? -1 : 1);
    if (n > 0) um1(n - 1, 1 - suave(f * 1.6)); um1(n, .55 + .45 * suave(f * 2.4));
  };
  const risco = (P, R, larg, torto, alfa) => {                   // um raio que se quebra de P até R
    let l = [P, R]; for (let v = 0, o = torto; v < 5; v++, o *= .55) { const m = [l[0]]; for (let i = 1; i < l.length; i++) { const a = l[i - 1], b = l[i], c = Math.hypot(b.x - a.x, b.y - a.y) || 1, q = rnd(-o, o); m.push({ x: (a.x + b.x) / 2 - (b.y - a.y) / c * q, y: (a.y + b.y) / 2 + (b.x - a.x) / c * q }, b); } l = m; }
    x.globalCompositeOperation = 'lighter'; x.lineCap = x.lineJoin = 'round'; x.beginPath(); l.forEach((p, i) => i ? x.lineTo(p.x, p.y) : x.moveTo(p.x, p.y));
    for (const [cor, w, a] of [['#2346d8', 6, .3], ['#7fb4ff', 2.2, .65], ['#ffffff', .9, 1]]) { x.globalAlpha = limita(alfa * a); x.strokeStyle = cor; x.lineWidth = larg * w; x.stroke(); }
  };
  /* O sulco por onde o golpe passou: uma faixa cheia, afilada nas duas pontas. */
  const sulco = (P, R, larg, alfa) => {
    if (alfa <= 0) return; const mx = (P.x + R.x) / 2, my = (P.y + R.y) / 2; x.globalCompositeOperation = 'lighter';
    for (const [cor, w, a] of [['#1c37c0', 3.2, .4], ['#5f98ff', 1.7, .6], ['#ffffff', .8, 1]]) { const o = larg * w; x.globalAlpha = limita(alfa * a); x.fillStyle = cor; x.beginPath(); x.moveTo(P.x, P.y); x.quadraticCurveTo(mx - uy * o, my + ux * o, R.x, R.y); x.quadraticCurveTo(mx + uy * o, my - ux * o, P.x, P.y); x.fill(); }
  };
  const faisca = (px, py, v, o) => { const g = rnd(0, 6.28), f = rnd(.3, 1) * v; solta(Object.assign({ x: px, y: py, vx: Math.cos(g) * f, vy: Math.sin(g) * f, freio: 3, vida: rnd(.18, .42), tam: rnd(2, 4.5), cor: um(COR), luz: 1 }, o)); };
  const no = r => ({ x: A.x + ux * r, y: A.y + uy * r });
  const mesa = document.getElementById('mesa'), treme = (f, ms) => { if (mesa) mesa.animate([[0, 0], [-1, .6], [.9, -.7], [-.6, .5], [.35, -.2], [0, 0]].map(q => ({ transform: `translate(${q[0] * f}px,${q[1] * f}px)` })), { duration: ms }); };

  const T1 = T_FORMA + T_SEGURA, T2 = T1 + T_PUXA, T = T2 + T_CORRE; let soltos = [], troca = -1, vibrou = false;
  await correr(T, q => {
    const ms = q * T, puxa = -Math.min(26, L * .1) * suave((ms - T1) / T_PUXA);
    if (ms < T2) {
      const P = no(puxa); sombra(SOMBRA * suave(ms / T_FORMA)); luz(P.x, P.y, D * (.25 + .3 * limita(ms / T_FORMA)) * rnd(.94, 1.06), .5 * suave(ms / T_FORMA));
      if (ms < T_FORMA) { const v = ms / T_FORMA * 5, i = Math.floor(v), f = v - i, tam = [.7, .78, .84, .92, .97][i]; quadro(i, P.x, P.y, D * (tam + .06 * f), 1 - suave((f - .55) / .45)); if (i < 4) quadro(i + 1, P.x, P.y, D * (tam + .07 * f), suave((f - .3) / .55)); else carga(0, P.x, P.y, D * (.9 + .1 * f), suave(f * 1.6)); }
      else carga(ms - T_FORMA, P.x, P.y, D * (1 - .1 * suave((ms - T1) / T_PUXA)));
      if (ms > T_FORMA * .6) {                                   // a corrente é forte demais e escapa para o chão, atrás dele
        if (!vibrou && ms > T_FORMA) { vibrou = true; treme(3, T_SEGURA + T_PUXA); }
        const n = Math.floor(ms / 60); if (n !== troca) { troca = n; soltos = [0, 1, 2].map(() => { const g = ang + Math.PI + rnd(-1.25, 1.25), r = D * rnd(.4, .72); return { x: P.x + Math.cos(g) * r, y: P.y + Math.sin(g) * r }; }); }
        soltos.forEach(R => { risco(P, R, .8, D * .07, .7 * suave((ms - T_FORMA * .6) / 200)); if (Math.random() < .3) faisca(R.x, R.y, 130); });
      }
      return;
    }
    const k = (ms - T2) / T_CORRE, r = puxa + (L - puxa) * k * k * k, P = no(r); sombra(SOMBRA); sulco(no(Math.max(puxa, r - L * .8)), P, D * .035, .9 * suave(k * 2)); luz(P.x, P.y, D * .55, .55);
    for (const a of [.16, .08]) if (r > L * a) carga(ms - T_FORMA, A.x + ux * (r - L * a), A.y + uy * (r - L * a), D * .9, .35);   // o vulto do avanço
    risco(no(Math.max(puxa, r - L * .7)), P, 1.6, L * .05, .9); carga(ms - T_FORMA, P.x, P.y, D * .9);
    for (let i = 0; i < 4; i++) faisca(P.x, P.y, 90, { vx: -ux * rnd(80, 380) + rnd(-110, 110), vy: -uy * rnd(80, 380) + rnd(-110, 110) });
  });
  treme(11, 340); const G = Math.max(B.h * 2.35, B.w * 2.9), fim = no(L + alem), ini = no(Math.max(0, L - alem * 1.5)); let abriu = false, arcos = [], tr = -1;
  const resto = correr(T_CORTE, k => {                           // tudo para um instante na linha branca; depois o corte abre e se parte
    const ms = k * T_CORTE, a = suave((ms - LINHA) / 420); sombra(SOMBRA + .1 * (1 - a) - (SOMBRA + .1) * a); luz(B.x, B.y, G * .5, .6 * (1 - suave(ms / 480)));
    if (ms < 130) { const f = ms / 130, P = no(L + alem * suave(f)); carga(ms, P.x, P.y, D * .85, 1 - suave(f)); }   // ele sai do outro lado
    sulco(ini, fim, D * .04 * (1 - .7 * limita(ms / 260)), 1 - suave((ms - 60) / 200));
    for (const [i, de, ate] of CORTE) { if (ms < de || ms >= ate) continue; const f = (ms - de) / (ate - de); quadro(i, B.x, B.y, G * (i === 16 ? .8 + .2 * f : 1 + .05 * f), (de ? suave(f / .28) : 1) * (1 - suave((f - .6) / .4)), 1, LW / 2, i < 18 ? 1.5 : 1.35 + .15 * f); }
    if (ms >= LINHA && !abriu) { abriu = true; for (let i = 0; i < 44; i++) { const t = rnd(-.42, .42) * G, s = i % 2 ? 1 : -1, v = rnd(80, 420), w = rnd(-90, 90); solta({ x: B.x + ux * t, y: B.y + uy * t, vx: -uy * s * v + ux * w, vy: ux * s * v + uy * w, freio: 3.2, vida: rnd(.25, .6), tam: rnd(2, 5), cor: um(COR), luz: 1 }); } }
    if (ms > 200 && ms < 760) {                                  // a corrente ainda corre pelas bordas do corte
      const n = Math.floor(ms / 65); if (n !== tr) { tr = n; arcos = [-1, 1].map(s => { const t = rnd(-.36, .1) * G, u = t + rnd(.12, .28) * G, o = s * B.w * rnd(.06, .3); return [{ x: B.x + ux * t - uy * o * .3, y: B.y + uy * t + ux * o * .3 }, { x: B.x + ux * u - uy * o, y: B.y + uy * u + ux * o }]; }); }
      arcos.forEach(([p, r]) => risco(p, r, .9, B.w * .12, 1 - suave((ms - 480) / 280)));
    }
  });
  await Promise.race([resto, pausa(SEGUE)]);
}
return { get pronta() { return !!folha; }, lancar };
})();
