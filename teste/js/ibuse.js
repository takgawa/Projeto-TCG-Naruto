/* A salamandra Ibuse do Hanzō. Sopro de Ibuse: ela surge da névoa em cima da carta dele, enche o papo, abre a boca e sopra um jato que envolve o alvo.
   Invocação: Ibuse: ela surge grande no meio da névoa, sopra, a névoa toma o campo rival, e ela vira a carta que entra na mesa.
   Só visual: não muda regra nenhuma. Usa a névoa de js/nevoa-venenosa.js. Folhas, em imagens/efeitos/:
   ibuse.webp, 12 desenhos de 600 x 468 em 4 colunas: 0 parada, 1 a 3 enche o papo, 4 a 6 abre a boca, 7 a 9 sopra, 10 e 11 fecha;
   sopro-de-ibuse.webp, 32 quadros de 400 x 200 em 6 colunas: 0 a 7 sai da boca, 8 a 23 repete, 24 a 31 se solta. */
window.IBUSE = (() => {
'use strict';
const W = 600, H = 468, BOCA = [252, 158], PE = 452, JW = 400, JH = 200, PONTA = 8, ALCANCE = 345;   // nas folhas: a boca e os pés dela; onde o jato nasce e até onde vai
const limita = v => Math.max(0, Math.min(1, v)), suave = v => { const k = limita(v); return k * k * (3 - 2 * k); }, passou = v => { const k = limita(v) - 1; return 1 + 2.4 * k * k * k + 1.4 * k * k; };   // passou: chega, passa um pouco e volta
let bicho = null, jato = null;
addEventListener('load', () => setTimeout(() => {
  const abrir = n => { const i = new Image(); i.src = `imagens/efeitos/${n}.webp?v=1`; return i.decode().then(() => i); };
  Promise.all([abrir('ibuse'), abrir('sopro-de-ibuse')]).then(l => { [bicho, jato] = l; }, () => { /* fica só a névoa */ });
}, 1700));
const nevoa = () => window.NEVOA_VENENOSA, pronta = () => !!(bicho && jato && nevoa() && nevoa().pronta);

/* Ela com os pés em cx, py e largura larg. v: desenho com fração; na troca, o seguinte entra depressa por cima. incha: respiração. */
function ibuse(x, v, cx, py, larg, alfa, incha = 0) {
  if (alfa <= .01) return; const e = larg / W, i = Math.floor(v), f = suave((v - i - .45) / .5), um = (n, a) => { x.globalAlpha = alfa * a; x.drawImage(bicho, n % 4 * W, Math.floor(n / 4) * H, W, H, -W / 2, -PE, W, H); };
  x.save(); x.translate(cx, py); x.scale(e * (1 + incha * .35), e * (1 + incha)); x.globalCompositeOperation = 'source-over'; um(i, 1); if (f > 0 && i < 11) um(i + 1, f); x.restore();
}
const boca = (cx, py, larg, incha = 0) => ({ x: cx + (BOCA[0] - W / 2) / W * larg, y: py - (PE - BOCA[1]) / W * larg * (1 + incha) });
function sopro(x, v, A, B, abre, alfa) {                       // o jato de A até B; abre: a altura dele em relação ao comprimento
  if (alfa <= .01) return; const i = Math.floor(v), f = v - i, c = Math.hypot(B.x - A.x, B.y - A.y), prox = i === 23 ? 8 : Math.min(31, i + 1), um = (n, a) => { x.globalAlpha = alfa * a; x.drawImage(jato, n % 6 * JW, Math.floor(n / 6) * JH, JW, JH, -PONTA, -JH / 2, JW, JH); };
  x.save(); x.translate(A.x, A.y); x.rotate(Math.atan2(B.y - A.y, B.x - A.x)); x.scale(c / ALCANCE, c / ALCANCE * abre); x.globalCompositeOperation = 'source-over'; um(i, 1 - f * f); if (f > .02) um(prox, 1 - (1 - f) * (1 - f)); x.restore();
}
const lacoJato = ms => 8 + ms / 42 % 16;
/* O tempo dela, em ms, vira o desenho: enche o papo, abre a boca e segura. */
function gesto(t, enche, abre) { return t < 0 ? 0 : t < enche ? t / enche * 3.4 : t < enche + abre ? 3.4 + (t - enche) / abre * 3.1 : 6.5 + Math.min(2.4, (t - enche - abre) / 170); }

/* Sopro de Ibuse. a: o lugar do Hanzō; b: o do alvo. A promessa termina com o alvo coberto, na hora de a mesa mudar. */
const S_SOBE = 330, S_ENCHE = 360, S_ABRE = 170, S_JATO = 230, S_SOPRA = 520, S_DESCE = 300;
async function soprar(Q, T, a, b) {
  const { x, bola, rnd, solta, um } = Q, N = nevoa(), minha = T.M, A = T.centro(a), B = T.centro(b), c = A.w, larg = c * 3.3, cima = B.y < A.y, cx = Math.max(larg * .47, Math.min(innerWidth - larg * .47, A.x + larg * .08)), py = Math.max(larg * .78, A.y + A.h / 2 + c * (cima ? .45 : .1));   // a cabeça fica à esquerda do desenho, então ele vai um pouco para a direita
  const T1 = S_SOBE + S_ENCHE + S_ABRE, T2 = T1 + S_JATO, T3 = T2 + S_SOPRA, TOTAL = T3 + S_DESCE; let bateu = false;
  const nuvens = Array.from({ length: 9 }, (_, i) => ({ dx: (i / 8 - .5) * larg * .86, dy: rnd(-.12, .1) * c, l: c * rnd(1.15, 1.6), g: rnd(0, 6), f: rnd(0, 16), at: rnd(0, 90) }));
  await Q.correr(TOTAL, k => {
    if (T.M !== minha) return; const ms = k * TOTAL, sobe = passou(ms / S_SOBE), desce = suave((ms - T3) / S_DESCE), t = ms - S_SOBE * .8, incha = ms < T1 ? .07 * suave(t / S_ENCHE) : .07 * (1 - suave((ms - T1) / 260)) + .008 * Math.sin(ms / 28);
    const sombra = suave(ms / 260) * (1 - desce); x.globalCompositeOperation = 'source-over'; x.globalAlpha = .75 * sombra; const r = larg * .85; x.drawImage(bola('#12061c'), cx - r, py - larg * .35 - r * .8, r * 2, r * 1.6);   // escurece só em volta dela
    ibuse(x, ms > T3 ? Math.min(11, 9 + desce * 3) : gesto(t, S_ENCHE, S_ABRE), cx, py + larg * .12 * (1 - sobe) + larg * .1 * desce, larg * (.55 + .45 * sobe - .25 * desce), limita((ms - 60) / 130) * (1 - suave((desce - .3) / .7)), incha);
    const chega = limita(ms / 160), vai = suave((ms - T3 + 40) / (S_DESCE + 20)), cobre = 1 - suave((ms - 120) / 320), topo = desce > 0 ? desce * .55 : cobre;   // a névoa a esconde ao surgir e ao sumir, e no meio fica só nos pés
    for (const n of nuvens) N.nuvem(x, vai ? Math.min(31, 24 + vai * 7) : N.laco(ms, n.f), cx + n.dx * (.45 + .55 * chega) * (1 - .3 * topo), py + n.dy - topo * larg * .3 * (1 + n.dy / c), n.l * (.4 + .6 * chega + .5 * topo), n.g + ms / 1000, limita((ms - n.at) / 100) * .95, n.dx < 0);
    const M = boca(cx, py, larg, incha);
    if (ms > S_SOBE && ms < T1) for (let i = 0; i < 2; i++) { const q = rnd(0, 6.28), d = rnd(.7, 1.5) * c; solta({ x: M.x + Math.cos(q) * d, y: M.y + Math.sin(q) * d, vx: -Math.cos(q) * d * 3.4, vy: -Math.sin(q) * d * 3.4, vida: .28, tam: rnd(2, 5), cor: um(['#e3b5ff', '#b05ad8']), luz: 1 }); }   // ela puxa o ar
    if (ms >= T1) {
      const longe = Math.hypot(B.x - M.x, B.y - M.y) || 1, mais = Math.min(.25, B.h * .55 / longe), alem = { x: B.x + (B.x - M.x) * mais, y: B.y + (B.y - M.y) * mais }, dist = Math.hypot(alem.x - M.x, alem.y - M.y), abre = Math.max(.8, Math.min(1.6, B.w * 1.3 / (dist * .5)));
      if (ms > T1 + S_JATO * .75 && !bateu) { bateu = true; N.envolver(Q, B, 1, 1250); b.animate([0, 5, -4, 3, -2, 1, 0].map(q => ({ transform: `translateX(${q}px)` })), { duration: 420 }); if (navigator.vibrate) try { navigator.vibrate(25); } catch (e) { /* aparelho sem vibração */ } }
      sopro(x, ms < T2 ? (ms - T1) / S_JATO * 7.9 : ms < T3 ? lacoJato(ms - T2) : Math.min(31, 24 + desce * 7), M, alem, abre, 1);
    }
  });
}

/* Invocação: Ibuse. p: quem invoca; slot: onde a carta entra, se houver lugar. A promessa termina com o campo rival coberto. */
const I_SURGE = 460, I_PARA = 200, I_ENCHE = 420, I_ABRE = 170, I_SOPRA = 640, I_VIRA = 330, SOMBRA = .55;
async function invocar(Q, T, p, slot) {
  const { x, bola, rnd, solta, um } = Q, N = nevoa(), minha = T.M, R = N.campo(T, p), D = N.campo(T, 1 - p); if (!R || !D) return;
  const larg = Math.min(innerWidth * .94, innerHeight * .64, R.w * 1.1), cx = R.x + R.w / 2, py = Math.max(larg * .8, Math.min(innerHeight - 8, R.y + R.h + larg * .06)), lugar = slot === undefined ? null : T.lugar(p, slot), C = lugar ? T.centro(lugar) : { x: cx, y: py, w: 0, h: 0 };
  const T1 = I_SURGE + I_PARA, T2 = T1 + I_ENCHE + I_ABRE, T3 = T2 + I_SOPRA, TOTAL = T3 + I_VIRA, meio = py - larg * .3;
  const nuvens = Array.from({ length: 13 }, (_, i) => { const a = i / 13 * 6.28; return { dx: Math.cos(a) * larg * .36, dy: Math.sin(a) * larg * .2, l: larg * rnd(.5, .72), g: rnd(0, 6), f: rnd(0, 16), at: rnd(0, 90), pe: Math.sin(a) > -.1 }; }), jatos = [-.36, 0, .36].map((q, i) => ({ q, at: [50, 0, 90][i] }));
  let campo = null;
  await Q.correr(TOTAL, k => {
    if (T.M !== minha) return; const ms = k * TOTAL, vira = suave((ms - T3) / I_VIRA), t = ms - T1, incha = ms < T2 ? .06 * suave(t / I_ENCHE) + .006 * Math.sin(ms / 160) : .06 * (1 - suave((ms - T2) / 300)) + .006 * Math.sin(ms / 26);
    x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1; x.fillStyle = `rgba(12,5,22,${SOMBRA * suave(ms / 300) * (1 - vira)})`; x.fillRect(0, 0, innerWidth, innerHeight);
    const chega = suave(ms / 230), abre1 = suave((ms - 330) / 420);
    const nuvem = n => N.nuvem(x, n.pe ? vira ? Math.min(31, 24 + vira * 7) : N.laco(ms, n.f) : Math.min(31, abre1 ? 24 + abre1 * 7 : N.laco(ms, n.f)), cx + n.dx * (.3 + .7 * chega + .35 * abre1), meio + n.dy * (.3 + .7 * chega) + (n.pe ? larg * .24 * abre1 : 0), n.l * (.35 + .65 * chega + .1 * abre1), n.g + ms / 1100, limita((ms - n.at) / 110) * (n.pe ? 1 - .25 * abre1 : 1 - suave((abre1 - .7) / .3)), n.dx < 0);
    nuvens.filter(n => n.dy < 0).forEach(nuvem);                // atrás dela
    const s = passou((ms - 170) / 330), px = cx + (C.x - cx) * vira, pyy = py + (C.y + C.h * .4 - py) * vira, l = larg * (.72 + .28 * s) * (1 - vira) + C.w * 1.1 * vira;
    x.globalAlpha = limita((ms - 170) / 200) * (1 - vira) * .55; const r = larg * .75; x.globalCompositeOperation = 'lighter'; x.drawImage(bola('#6a1f9a'), cx - r, meio - r, r * 2, r * 2);
    ibuse(x, ms > T3 ? Math.min(11, 9 + vira * 3) : gesto(t, I_ENCHE, I_ABRE), px, pyy, l, limita((ms - 150) / 170) * (1 - suave((vira - .6) / .4)), incha);
    nuvens.filter(n => n.dy >= 0).forEach(nuvem);               // na frente, cobrindo os pés
    const M = boca(px, pyy, l, incha);
    if (t > 0 && ms < T2) for (let i = 0; i < 2; i++) { const q = rnd(0, 6.28), d = rnd(.25, .55) * larg; solta({ x: M.x + Math.cos(q) * d, y: M.y + Math.sin(q) * d, vx: -Math.cos(q) * d * 3.2, vy: -Math.sin(q) * d * 3.2, vida: .3, tam: rnd(2, 6), cor: um(['#e3b5ff', '#b05ad8', '#8a3cc0']), luz: 1 }); }
    if (ms >= T2) {
      if (!campo) { campo = N.tomar(Q, T, 1 - p, M, 90); const m = document.getElementById('mesa'); if (m) m.animate([[0, 0], [5, -6], [-5, 5], [4, -3], [-3, 2], [0, 0]].map(([a, b]) => ({ transform: `translate(${a}px,${b}px)` })), { duration: 520 }); if (navigator.vibrate) try { navigator.vibrate([30, 40, 80]); } catch (e) { /* idem */ } }
      for (const j of jatos) { const u = ms - T2 - j.at; if (u <= 0) continue; const sobe = D.y + D.h / 2 < M.y, B = { x: D.x + D.w * (.5 + j.q * 1.35), y: sobe ? D.y + D.h * .12 : D.y + D.h * .88 }; sopro(x, u < 210 ? u / 210 * 7.9 : ms < T3 ? lacoJato(u) : Math.min(31, 24 + vira * 7), M, B, 1.35, .95); }
    }
  });
}
return { soprar, invocar, get pronta() { return pronta(); } };
})();
