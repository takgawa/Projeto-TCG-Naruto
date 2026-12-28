/* Habilidades da Temari. Três luas: a cada ninja devolvido, o leque se abre mais uma parte em cima da carta, e a lua nova acende e entra nela.
   Kamaitachi: o golpe do leque solta um redemoinho, que arranca o alvo e o joga na mão do dono, e estoura em lâminas que cortam os outros junto
   com o dano. Kirikiri Mai: a Kamatari salta do leque aberto e corta um alvo de cada vez; o vento leva cada um para a mão do dono.
   Só visual: não muda regra nenhuma. Sem as folhas, fica o efeito comum. Folhas em imagens/efeitos/: temari-leque.webp (720x408 cada: em cima,
   o leque sem a haste da direita; embaixo, a haste deitada), temari-redemoinho.webp (6 colunas de 320 px: 0 a 2 nasce, 3 aperta, 4 e 5 estoura,
   6 a 17 gira) e temari-kamatari.webp (3x3 de 448 px, uma pose em cada). */
window.TEMARI = (() => {
'use strict';
const abrir = n => { const i = new Image(); i.src = `imagens/efeitos/temari-${n}.webp?v=1`; return i; }, F = {};
addEventListener('load', () => setTimeout(() => ['leque', 'redemoinho', 'kamatari'].forEach(n => { F[n] = abrir(n); }), 1500));
const pronta = () => ['leque', 'redemoinho', 'kamatari'].every(n => F[n] && F[n].complete && F[n].naturalWidth);
const limita = v => Math.max(0, Math.min(1, v)), suave = v => { const k = limita(v); return k * k * (3 - 2 * k); }, passa = v => { const k = limita(v) - 1; return 1 + 2.4 * k * k * k + 1.4 * k * k; };   // passa: chega, vai um pouco além e volta
const VENTO = ['#ffffff', '#d8f5ea', '#a8dcc8'], GRAU = Math.PI / 180;
let levados = new Set(), escondidas = [];

// ---------- peças ----------
const luz = (x, bola, cor, px, py, r, a) => { if (a <= 0) return; x.globalCompositeOperation = 'lighter'; x.globalAlpha = Math.min(1, a); x.drawImage(bola(cor), px - r, py - r, r * 2, r * 2); x.globalCompositeOperation = 'source-over'; };
const EIXO = [360, 354], RAIO = 322, ABRE = [184, 246, 304.5, 354], LUA = [[214.6, 230], [270, 233], [325.4, 230]];   // na folha: o eixo, o raio, a haste com 0 a 3 luas à mostra e onde fica cada lua
const haste = aberto => { const i = Math.min(2, Math.floor(aberto)); return ABRE[i] + (ABRE[i + 1] - ABRE[i]) * (aberto - i); }, reto = aberto => (270 - (ABRE[0] + haste(aberto)) / 2) * GRAU;   // reto: o giro que deixa o meio do leque para cima
/* aberto vai de 0 a 3 luas; acesa[i] é o brilho da lua i. px, py: o eixo. */
function leque(Q, px, py, r, aberto, giro, alfa, acesa = []) {
  if (alfa <= .01) return; const { x, bola } = Q, s = r / RAIO, g = haste(aberto), im = F.leque;
  x.save(); x.translate(px, py); x.rotate(giro); x.scale(s, s); x.globalAlpha = alfa;
  x.save(); x.beginPath(); x.moveTo(0, 0); x.arc(0, 0, 420, 178 * GRAU, (g + .4) * GRAU); x.closePath(); x.clip(); x.drawImage(im, 0, 0, 720, 408, -EIXO[0], -EIXO[1], 720, 408); x.restore();
  const nos = limita(aberto); if (nos > .05) x.drawImage(im, 310, 354, 100, 50, -50 * nos, 0, 100 * nos, 50);
  x.save(); x.rotate(g * GRAU); x.drawImage(im, 0, 408, 720, 408, -EIXO[0], -EIXO[1], 720, 408); x.restore();
  LUA.forEach(([a, d], n) => { const k = acesa[n] || 0; if (!k) return; const X = Math.cos(a * GRAU) * d, Y = Math.sin(a * GRAU) * d; luz(x, bola, '#b45cff', X, Y, 110, k * .9 * alfa); luz(x, bola, '#f3dcff', X, Y, 62, k * .75 * alfa); });
  x.restore();
}
const ondeLua = (n, px, py, r, giro) => { const [a, d] = LUA[n], s = r / RAIO, g = a * GRAU + giro; return { x: px + Math.cos(g) * d * s, y: py + Math.sin(g) * d * s }; };
/* px, py: a ponta de baixo; alto: a altura do quadro inteiro. */
function vento(x, q, px, py, alto, alfa, larg = 1, meio) { if (alfa <= .01) return; x.globalCompositeOperation = 'source-over'; x.globalAlpha = Math.min(1, alfa); x.drawImage(F.redemoinho, q % 6 * 320, Math.floor(q / 6) * 320, 320, 320, px - alto * larg / 2, py - alto * (meio ? .5 : .95), alto * larg, alto); }
const gira = ms => 6 + Math.floor(ms / 30) % 12;
/* O redemoinho nasce, gira e se inclina para onde vai. t: ms desde que nasceu. */
function redemoinho(x, t, px, py, alto, alfa, tomba) {
  x.save(); x.translate(px, py); x.transform(1, 0, -tomba, 1, 0, 0); const l = 1 + .05 * Math.sin(t * .021);
  if (t < 180) { const q = Math.min(2, Math.floor(t / 60)); vento(x, q, 0, 0, alto, alfa * limita(t / 50), l); } else { if (t < 220) vento(x, 2, 0, 0, alto, alfa, l); vento(x, gira(t), 0, 0, alto, alfa * limita((t - 170) / 50), l); }
  x.restore();
}
function lamina(x, px, py, tam, giro, alfa) { if (alfa <= .01) return; x.save(); x.translate(px, py); x.rotate(giro); x.globalAlpha = Math.min(1, alfa); x.drawImage(F.redemoinho, 5 * 320 + 134, 6, 60, 102, -tam * .29, -tam * .5, tam * .59, tam); x.restore(); }
/* O risco de um corte: abre depressa de ponta a ponta e afina até sumir. t vai de 0 a 1. */
function corte(Q, c, g, comp, t) {
  if (t <= 0 || t >= 1) return; const { x } = Q, abre = suave(t / .25), fino = 1 - suave((t - .25) / .75), l = comp / 2;
  x.save(); x.translate(c.x, c.y); x.rotate(g); x.globalCompositeOperation = 'source-over';
  for (const [w, cor, a] of [[.085, '#1d5b60', .75], [.055, '#a8e6dc', 1], [.028, '#ffffff', 1]]) { const h = comp * w * fino; x.globalAlpha = a * Math.min(1, fino * 2); x.fillStyle = cor; x.beginPath(); x.moveTo(-l, 0); x.quadraticCurveTo(-l + comp * abre * .5, -h * 1.6, -l + comp * abre, 0); x.quadraticCurveTo(-l + comp * abre * .5, h * .5, -l, 0); x.fill(); }
  x.restore();
}
const brisa = (Q, px, py, n, forca) => { for (let i = 0; i < n; i++) { const g = Q.rnd(0, 6.28), v = Q.rnd(.3, 1) * forca; Q.solta({ x: px, y: py, vx: Math.cos(g) * v, vy: Math.sin(g) * v, freio: 2.6, vida: Q.rnd(.25, .6), tam: Q.rnd(2, 6), cor: Q.um(VENTO), luz: 1 }); } };
const tremer = (T, f, ms) => { const m = document.getElementById('mesa'); if (m) m.animate([[0, 0], [f, -f * .5], [-f * .7, f * .4], [f * .3, -f * .2], [0, 0]].map(q => ({ transform: `translate(${q[0]}px,${q[1]}px)` })), { duration: ms / T.vel }); };
const sombra = (x, a) => { if (a <= 0) return; x.globalCompositeOperation = 'destination-over'; x.globalAlpha = 1; x.fillStyle = `rgba(6,14,20,${a})`; x.fillRect(0, 0, innerWidth, innerHeight); x.globalCompositeOperation = 'source-over'; };

// ---------- a carta arrancada ----------
function esconder(T, p, slot) { const l = T.lugar(p, slot); if (l) l.querySelectorAll('.carta,.telaBarreira').forEach(c => { c.style.opacity = 0; escondidas.push(c); }); }
const mao = (T, p) => { const m = p === T.eu && document.querySelector('.mao'), l = m || T.lugar(p, 'jogador'), c = l ? T.centro(l) : { x: innerWidth / 2, y: p === T.eu ? innerHeight : 0, h: 0 }; return { x: c.x, y: Math.max(10, Math.min(innerHeight - 30, c.y)) }; };
/* De pé no redemoinho, a carta gira como um pião; solta, faz um arco até a mão. A ficha não tem mão: se desfaz no ar. u: 0 a 1. */
function pintarCarta(x, k, px, py, tam, volta, giro, alfa) { if (alfa <= .01) return; const c = Math.cos(volta), l = Math.max(.06, Math.abs(c)); x.save(); x.translate(px, py); x.rotate(giro); x.scale(l * tam, tam); x.globalCompositeOperation = 'source-over'; x.globalAlpha = Math.min(1, alfa); x.drawImage(k.img, -k.w / 2, -k.h / 2, k.w, k.h); x.globalAlpha *= .5 * (1 - l); x.fillStyle = '#0b2226'; x.fillRect(-k.w / 2, -k.h / 2, k.w, k.h); x.restore(); }
function voo(Q, o, u, dt) {
  const { x } = Q, v = suave(u), { de, ate, k } = o, lado = ate.x > de.x ? 1 : -1; if (u <= 0 || u >= 1) return;
  if (o.ficha) { pintarCarta(x, k, de.x + Math.sin(u * 9) * 8, de.y - k.h * .7 * v, .8 * (1 - .4 * v), o.volta + u * 9, u, 1 - suave(u * 1.5)); if (Math.random() < dt * 90) brisa(Q, de.x, de.y - k.h * .7 * v, 1, 120); return; }
  const mx = (de.x + ate.x) / 2 + lado * k.w * .6, my = de.y + (ate.y > de.y ? -k.h * .8 : k.h * .3), a = (1 - v) * (1 - v), b = 2 * v * (1 - v), c = v * v, px = a * de.x + b * mx + c * ate.x, py = a * de.y + b * my + c * ate.y;
  pintarCarta(x, k, px, py, .8 - .35 * v, o.volta + u * 6.6, lado * u * 1.4, 1 - suave((u - .8) / .2)); if (Math.random() < dt * 80) Q.solta({ x: px, y: py, vx: Q.rnd(-40, 40), vy: Q.rnd(-40, 40), vida: .4, tam: Q.rnd(3, 6), cor: Q.um(VENTO), luz: 1 });
}
/* Roda f até o fim. A promessa devolvida termina quando f chama solte(), ou no fim. */
function encenar(Q, T, ms, f) {
  const minha = T.M; let solte; const livre = new Promise(r => { solte = r; });
  Q.correr(ms, (k, dt) => { if (T.M !== minha) { solte(); return; } Q.x.save(); try { f(k * ms, dt, solte); } finally { Q.x.restore(); } }).then(solte); return livre;
}

// ---------- Kamaitachi ----------
const GOLPE = 430, PEGA = 900, SOLTA = 1330, ESTOURA = 1500, VOO_LAMINA = 300, T_KAMA = 2250;
/* o: { origem, p, slot, luas, carta, ficha, outros: lugares cortados pela lufada }. A promessa termina quando as lâminas chegam. */
function kamaitachi(Q, T, o) {
  const { x, rnd } = Q, A = T.centro(o.origem), B = T.centro(T.lugar(o.p, o.slot)), h = o.origem.offsetHeight, k = o.carta, l = o.outros.map(T.centro), lado = B.x >= A.x ? 1 : -1, cima = B.y < A.y ? -1 : 1, R = Math.min(150, A.w * 1.35), alto = h * 1.9, chao = B.y + h * .55, luas = Math.min(3, Math.max(1, o.luas + 1));
  const nasce = { x: A.x + lado * A.w * .3, y: A.y + h * .3 }, ate = mao(T, o.p), voa = { de: { x: B.x, y: B.y - h * .62 }, ate, k, ficha: o.ficha, volta: 0 }; let pegou = false, bateu = false, estourou = false, golpeou = false;
  levados.add(o.p + '-' + o.slot);
  return encenar(Q, T, T_KAMA, (ms, dt, solte) => {
    sombra(x, .42 * suave(ms / 300) * (1 - suave((ms - ESTOURA - VOO_LAMINA) / 350)));
    // o leque abre, recua e desce no golpe
    const some = 1 - suave((ms - 760) / 180), recua = suave((ms - 200) / 180), bate = suave((ms - GOLPE + 60) / 170), giro = lado * (-.42 * recua + 1.25 * bate);
    if (some > 0) {
      const px = Math.max(R * .7, Math.min(innerWidth - R * .7, A.x)) + lado * 10 * bate, py = A.y + h * .28, abre = luas * suave(ms / 260), r0 = reto(abre); if (bate > .05 && bate < 1) for (let i = 1; i < 4; i++) leque(Q, px, py, R, luas, r0 + giro - lado * i * .17, some * .16);
      leque(Q, px, py, R * passa(ms / 240), abre, r0 + giro, some * limita(ms / 90), [0, 1, 2].map(i => i < luas ? .35 : 0));
    }
    if (ms > GOLPE && !golpeou) { golpeou = true; tremer(T, 4, 200); for (let i = 0; i < 22; i++) { const g = Math.atan2(B.y - A.y, B.x - A.x) + rnd(-.7, .7), v = rnd(200, 620); Q.solta({ x: nasce.x, y: nasce.y, vx: Math.cos(g) * v, vy: Math.sin(g) * v, freio: 2, vida: rnd(.25, .55), tam: rnd(2, 6), cor: Q.um(VENTO), luz: 1 }); } }
    // a carta dentro do redemoinho, que fica por cima dela, um pouco transparente
    const t = ms - GOLPE, vai = suave((ms - GOLPE - 60) / (PEGA - GOLPE - 60)), px = nasce.x + (B.x - nasce.x) * vai + Math.sin(vai * Math.PI) * lado * -14, py = nasce.y + (chao - nasce.y) * vai, sobe = suave((ms - PEGA) / 380);
    if (ms >= PEGA && !pegou) { pegou = true; esconder(T, o.p, o.slot); brisa(Q, B.x, B.y, 18, 260); }
    if (pegou && ms < SOLTA) { voa.volta = (ms - PEGA) ** 1.35 * .0032; redemoinho(x, t, px, py, alto, .9, 0); pintarCarta(x, k, B.x + Math.sin(ms * .02) * 5, B.y - h * .62 * sobe, 1 - .2 * sobe, voa.volta, Math.sin(ms * .013) * .16, 1); }
    if (t > 0 && ms < SOLTA + 60) redemoinho(x, t, px, py, alto * (.42 + .58 * vai), pegou ? .5 : 1, (1 - Math.abs(vai * 2 - 1)) * lado * .28);
    if (t > 0 && ms < ESTOURA && Math.random() < dt * 70) { const g = rnd(0, 6.28); Q.solta({ x: px + Math.cos(g) * h * .5, y: py - rnd(0, .9) * alto * vai, vx: -Math.sin(g) * 200, vy: rnd(-90, -10), vida: .35, tam: rnd(2, 5), cor: Q.um(VENTO), luz: 1 }); }
    if (ms >= SOLTA && ms < ESTOURA + 30) vento(x, 3, px, py, alto, limita((ms - SOLTA) / 60), 1 - .3 * suave((ms - SOLTA) / 170));   // aperta
    voo(Q, voa, (ms - SOLTA) / (T_KAMA - 320 - SOLTA), dt);
    // estoura, e uma lâmina vai em cada um dos outros
    const e = ms - ESTOURA, meio = chao - alto * .45;
    if (e >= 0) {
      if (!estourou) { estourou = true; tremer(T, 7, 280); brisa(Q, B.x, meio, 26, 420); Q.solta({ x: B.x, y: meio, forma: 'anel', tam: h * .8, cor: '#d8f5ea', vida: .4 }); }
      const u = 1 - (1 - limita(e / 420)) ** 2; x.save(); x.translate(B.x, meio); x.rotate(u * .7); if (e < 150) vento(x, 4, 0, 0, alto * (.7 + .5 * u), 1 - suave((e - 60) / 90), 1, true); vento(x, 5, 0, 0, alto * (.75 + 1.1 * u), limita((e - 40) / 60) * (1 - suave((e - 170) / 250)), 1, true); x.restore();
      l.forEach((c, i) => {
        const v = limita(e / VOO_LAMINA) ** 1.25, g = Math.atan2(c.y - meio, c.x - B.x); if (v < 1) for (let j = 3; j >= 0; j--) { const w = Math.max(0, v - j * .055); lamina(x, B.x + (c.x - B.x) * w, meio + (c.y - meio) * w, h * (.55 + .35 * w), g, limita(e / 60) * (j ? .28 - j * .06 : 1)); }
        const m = (e - VOO_LAMINA + 30) / 420; corte(Q, c, (i % 2 ? 1 : -1) * .75, h * 1.15, m); corte(Q, c, (i % 2 ? 1 : -1) * .5 + .12, h * .8, m - .12);
      });
      if (!bateu && e >= VOO_LAMINA) { bateu = true; if (l.length) tremer(T, 6, 260); l.forEach(c => brisa(Q, c.x, c.y, 10, 260)); solte(); }
    }
  });
}

// ---------- Kirikiri Mai ----------
const POSE = 448, CORTE = 820, ENTRE = 560, LEVA = 640;          // o primeiro corte; de um corte ao outro; do corte até a mão
/* [quando, pose, giro no começo e no fim] em volta de cada corte, em ms. */
const SALTO = [[-500, 0, -.9, 0], [-330, 1, 0, .1], [-150, 2, -.12, -.2], [-62, 3, -.25, .05], [0, 4, -.06, .08], [70, 5, 0, .5]], CAMBALHOTA = [[160, 6, -1.1, .3], [290, 7, -.3, 1.3], [400, 2, -.35, -.2], [498, 3, -.25, .05]], FORA = [[160, 6, -1.1, .3], [290, 7, -.3, 1.3], [400, 8, -.1, -.25]];
/* o: { origem, alvos: [{ p, slot, carta, ficha }] }. A promessa termina quando a última carta chega à mão. */
function kirikiri(Q, T, o) {
  const { x, rnd } = Q, A = T.centro(o.origem), h = T.lugar(o.alvos[0].p, 2).offsetHeight, w = h * .72, D = Math.max(215, Math.min(400, h * 2.5)), R = Math.max(105, Math.min(200, w * 1.9)), n = o.alvos.length, ultimo = CORTE + (n - 1) * ENTRE, total = ultimo + LEVA + 260;
  const eixo = { x: Math.max(R + 6, Math.min(innerWidth - R - 6, A.x)), y: Math.max(R + 10, Math.min(innerHeight - 24, A.y + Math.min(A.h, h) * .3)) }, sai = { x: eixo.x, y: eixo.y - R * .55 };
  const alvos = o.alvos.map(a => Object.assign({}, a, T.centro(T.lugar(a.p, a.slot)))).sort((a, b) => Math.abs(a.x - A.x) - Math.abs(b.x - A.x));   // o mais perto primeiro
  let antes = sai.x; const lado = i => { const d = alvos[i].x - (i ? alvos[i - 1].x : antes); return d < -4 ? -1 : 1; };
  const golpes = alvos.map((a, i) => { const s = lado(i); levados.add(a.p + '-' + a.slot); return Object.assign(a, { s, at: CORTE + i * ENTRE, cx: a.x - s * D * .2, cy: a.y - D * .17, voa: { de: { x: a.x, y: a.y - h * .4 }, ate: mao(T, a.p), k: a.carta, ficha: a.ficha, volta: 0 } }); }), fim = golpes[n - 1], rasto = [];
  const poses = [...SALTO.map(q => [CORTE + q[0], q[1], q[2], q[3], golpes[0].s])]; golpes.slice(1).forEach((g, i) => { const c = golpes[i].at; CAMBALHOTA.forEach(q => poses.push([c + q[0], q[1], q[2], q[3], g.s])); poses.push([g.at, 4, -.06, .08, g.s], [g.at + 70, 5, 0, .5, g.s]); }); FORA.forEach(q => poses.push([fim.at + q[0], q[1], q[2], q[3], fim.s]));
  const pose = (i, px, py, tam, giro, s, alfa) => { x.save(); x.translate(px, py); x.scale(s, 1); x.rotate(giro); x.globalCompositeOperation = 'source-over'; x.globalAlpha = Math.min(1, alfa); x.drawImage(F.kamatari, i % 3 * POSE, Math.floor(i / 3) * POSE, POSE, POSE, -tam / 2, -tam / 2, tam, tam); x.restore(); };
  /* Por onde ela passa: do leque ao primeiro alvo, de um alvo ao outro por cima, e para fora da tela. No corte, segura um instante. */
  const lugar = ms => {
    const arco = (P, S, u, alto) => ({ x: P.x + (S.x - P.x) * u, y: P.y + (S.y - P.y) * u - Math.sin(Math.PI * u) * alto }), C = g => ({ x: g.cx, y: g.cy }), desliza = (g, t) => ({ x: g.cx + g.s * D * .1 * suave(t / 160), y: g.cy + D * .03 * suave(t / 160) });
    if (ms < CORTE) { const u = limita((ms - CORTE + 500) / 500); return arco(sai, C(golpes[0]), u * u * (1.6 - .6 * u), D * .22); }
    let i = 0; while (i < n - 1 && ms >= golpes[i + 1].at) i++; const g = golpes[i], t = ms - g.at; if (t < 160) return desliza(g, t);
    const S = desliza(g, 160); if (i < n - 1) { const P = arco(S, C(golpes[i + 1]), suave((t - 160) / (ENTRE - 160)), D * .42); P.y = Math.max(P.y, Math.min(D * .4, S.y)); return P; }
    const u = limita((t - 160) / 560); return { x: S.x + g.s * u * u * (innerWidth * .5 + D), y: S.y - Math.sin(Math.PI * Math.min(.5, u)) * D * .5 - u * u * h * .8 };
  };
  let acendeu = 0;
  return encenar(Q, T, total, (ms, dt, solte) => {
    sombra(x, .5 * suave(ms / 300) * (1 - suave((ms - ultimo - 300) / 400)));
    const some = 1 - suave((ms - CORTE + 60) / 240); if (some > 0) leque(Q, eixo.x, eixo.y, R * passa(ms / 260) * (1 + .06 * suave((ms - 300) / 80) * (1 - suave((ms - 380) / 160))), 3 * suave((ms - 40) / 300), 0, some * limita(ms / 90), [0, 1, 2].map(i => suave((ms - 110 - i * 80) / 90) * (.45 + .5 * (1 - suave((ms - 250 - i * 80) / 200)))));
    if (ms > 320 && !acendeu) { acendeu = 1; tremer(T, 4, 200); brisa(Q, sai.x, sai.y, 26, 380); Q.solta({ x: sai.x, y: sai.y, forma: 'anel', tam: R * .5, cor: '#d8f5ea', vida: .4 }); }
    // cada alvo: o vento o ergue e o joga na mão
    golpes.forEach(g => {
      const t = ms - g.at; if (t < 0) return; if (!g.foi) { g.foi = true; esconder(T, g.p, g.slot); tremer(T, 7, 240); brisa(Q, g.x, g.y, 22, 380); if (navigator.vibrate) try { navigator.vibrate(25); } catch (_) { /* aparelho sem vibração */ } }
      const v = 1 - suave((t - 330) / 170), sobe = suave(t / 250); if (v > 0) redemoinho(x, 200 + t, g.x, g.y + h * .55, h * 1.7 * (.6 + .4 * suave(t / 160)), v * .85 * limita(t / 60), 0);
      if (t < 250) { g.voa.volta = t ** 1.3 * .0045; pintarCarta(x, g.carta, g.x, g.y - h * .4 * sobe, 1 - .2 * sobe, g.voa.volta, Math.sin(t * .03) * .1, 1); } else voo(Q, g.voa, (t - 250) / (LEVA - 250), dt);
      if (v > 0) redemoinho(x, 200 + t, g.x, g.y + h * .55, h * 1.7 * (.6 + .4 * suave(t / 160)), v * .35 * limita(t / 60), 0);
    });
    // a Kamatari, com o rastro dos lugares por onde acabou de passar
    let i = 0; while (i + 1 < poses.length && ms >= poses[i + 1][0]) i++; const q = poses[i], prox = poses[i + 1];
    if (ms >= q[0]) {
      const P = lugar(ms), dura = (prox ? prox[0] : q[0] + 260) - q[0], giro = q[2] + (q[3] - q[2]) * limita((ms - q[0]) / dura), tam = D * (.3 + .7 * suave((ms - CORTE + 500) / 260)), a = 1 - suave((ms - fim.at - 520) / 200);
      if (!rasto.length || ms - rasto[rasto.length - 1].ms >= 26) rasto.push({ ms, i: q[1], P, giro, tam, s: q[4] }); while (rasto.length && ms - rasto[0].ms > 110) rasto.shift();
      rasto.forEach(r => pose(r.i, r.P.x, r.P.y, r.tam, r.giro, r.s, .2 * a * (1 - (ms - r.ms) / 120)));
      const velha = i && ms - q[0] < 34 && poses[i - 1]; if (velha && velha[4] === q[4]) pose(velha[1], P.x, P.y, tam, velha[3], q[4], a * (1 - (ms - q[0]) / 34)); pose(q[1], P.x, P.y, tam, giro, q[4], a * (velha ? .5 + .5 * (ms - q[0]) / 34 : 1));
      if (Math.random() < dt * 60) Q.solta({ x: P.x + rnd(-.2, .2) * D, y: P.y + rnd(-.15, .25) * D, vx: -q[4] * rnd(40, 200), vy: rnd(-30, 30), vida: .4, tam: rnd(2, 5), cor: Q.um(VENTO), luz: 1 });
    }
    golpes.forEach(g => { const t = ms - g.at + 25; corte(Q, g, g.s * .62, h * 2.1, t / 400); corte(Q, { x: g.x, y: g.y + h * .1 }, g.s * .4, h * 1.4, (t - 45) / 360); });
    if (ms >= ultimo + LEVA) solte();
  });
}

// ---------- as três luas ----------
const T_LUA = 460;
/* Depois de a mesa mudar: o leque abre da lua que já havia até a nova, e cada lua acesa entra na carta. */
function contar(Q, T, novos, rotular) {
  levados.clear(); escondidas.forEach(c => { c.style.opacity = ''; }); escondidas = [];
  const l = novos.filter(e => e.t === 'lua'); if (!l.length || !pronta()) return null; const donos = {}; l.forEach(e => { (donos[e.p + '-' + e.slot] = donos[e.p + '-' + e.slot] || []).push(e.v); });
  return Promise.all(Object.entries(donos).map(async ([q, vs]) => {
    const [p, slot] = q.split('-').map(Number), minha = T.M; await T.pausa(novos.some(e => e.t === 'dano') ? 420 : 220); const l0 = T.M === minha && T.lugar(p, slot), n0 = l0 && T.G.j[p].frente[slot]; if (!n0 || n0.id !== 'vento-temari-jonin') return;
    const B = T.centro(l0), h = l0.offsetHeight, R = Math.max(96, Math.min(170, B.w * 1.55)), de = vs[0] - 1, n = vs.length, fim = 260 + n * T_LUA, total = fim + 420, meia = R * (de + n > 2 ? 1 : .8) + 6, X = Math.max(meia, Math.min(innerWidth - meia, B.x)), Y = Math.max(R + 8, Math.min(innerHeight - 20, B.y + h * .32)), chegou = [];
    await encenar(Q, T, total, (ms, dt) => {
      const some = 1 - suave((ms - fim + 40) / 260), t = ms - 200, i = Math.max(0, Math.min(n - 1, Math.floor(t / T_LUA))), u = t < 0 ? 0 : passa((t - i * T_LUA) / 250), aberto = Math.max(0, Math.min(3, de + i + u));
      const acesa = [0, 1, 2].map(j => { if (j >= de + n || t < 0) return j < de ? .25 : 0; if (j < de) return .25; const v = t - (j - de) * T_LUA - 130; return v <= 0 ? 0 : suave(v / 90) * (.4 + .75 * (1 - suave((v - 90) / 300))); });
      leque(Q, X, Y, R * passa(ms / 230), aberto, reto(aberto), some * limita(ms / 80), acesa);
      vs.forEach((v, j) => {
        const s = (t - j * T_LUA - 290) / 260, L = ondeLua(v - 1, X, Y, R, reto(aberto)); if (s <= 0) return;
        if (s < 1) { const m = s * s, px = L.x + (B.x - L.x) * m, py = L.y + (B.y - L.y) * m; luz(Q.x, Q.bola, '#b45cff', px, py, R * .3 * (1 - .4 * m), 1); luz(Q.x, Q.bola, '#ffffff', px, py, R * .13, 1); }
        else if (!chegou[j]) { chegou[j] = true; if (j === n - 1) rotular(n > 1 ? `${n} luas: +${n}/+${n}` : `${v}ª lua: +1/+1`, { x: Math.max(80, Math.min(innerWidth - 80, B.x)), y: B.y + h * .62 }); Q.solta({ x: B.x, y: B.y, forma: 'anel', tam: h * .42, cor: '#d9a4ff', vida: .45 }); for (let a = 0; a < 16; a++) { const g = Q.rnd(0, 6.28), f = Q.rnd(60, 230); Q.solta({ x: B.x, y: B.y, vx: Math.cos(g) * f, vy: Math.sin(g) * f, freio: 2.4, vida: Q.rnd(.3, .65), tam: Q.rnd(3, 6), cor: Q.um(['#f3dcff', '#c98bff', '#8b3fd0']), luz: 1 }); } const c = T.lugar(p, slot); if (c) c.animate([{ filter: 'none', transform: 'none' }, { filter: 'brightness(1.5)', transform: 'scale(1.07)', offset: .3 }, { filter: 'none', transform: 'none' }], { duration: 360 / T.vel }); }
      });
    });
  }));
}
const limpar = () => { levados.clear(); escondidas.forEach(c => { c.style.opacity = ''; }); escondidas = []; };
return { kamaitachi, kirikiri, contar, limpar, levou: (p, slot) => levados.has(p + '-' + slot), cuida: nome => (nome === 'Kamaitachi' || nome === 'Kirikiri Mai') && pronta(), get pronta() { return pronta(); } };
})();
