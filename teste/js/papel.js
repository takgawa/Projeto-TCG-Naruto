/* Papéis da Konan e Selos Explosivos. Só visual: não muda regra nenhuma.
   - Esconder selos: papéis em branco saem de onde veio o efeito, viram selos e entram por baixo das cartas do deck rival.
   - Dança do Papel: antes, asas de papel se montam atrás da Konan, batem uma vez, soltam os selos e se desfazem.
   - 600 Bilhões de Selos: as asas batem, e os selos que já estavam no deck saem dele, se dividem em dois e voltam.
   - Comprar carta com selos: cada selo sai da carta comprada, vai direto para a vida e explode; a vida cai a cada explosão.
   Folhas em imagens/efeitos/: papel-selos.webp (48 posições do giro com tinta e 24 em branco), papel-asa.webp (a asa esquerda em 21
   posições, da erguida à recolhida) e papel-explosao.webp (16 quadros). Sem elas, a mesa muda como antes. */
window.PAPEL = (() => {
'use strict';
const LS = 112, AS = 176, ALTO = 156, LA = 340, AA = 540, OX = 330, OY = 262, ABERTA = 236, LE = 320;   // células das folhas; altura do papel; ombro da asa e o quanto ela abre
const NOME_DANCA = 'Dança do Papel', NOME_600 = '600 Bilhões de Selos', MAX = 12, MAX_600 = 8;   // com muitos selos, cada papel vale mais de um
const VOO = 620, ENTRA = 170, PASSO = 110;                     // um selo: voo até o deck, entrada nele e intervalo para o próximo
const MONTA = 900, ABERTAS = 180, BATE = 1000, DESFAZ = 850, BATIDA = MONTA + ABERTAS, ASAS = BATIDA + BATE + DESFAZ, SOLTA = BATIDA + 330;
// ABERTAS: as asas param um instante, erguidas, antes de bater; SOLTA: os selos saem na descida da batida
const SALTA = 560, ACENDE = 130, FOGO = 760, ENTRE = 170;      // na compra: do deck à vida, o pavio, a explosão e o intervalo
const limita = v => Math.max(0, Math.min(1, v)), suave = v => { const k = limita(v); return k * k * (3 - 2 * k); }, entre = (t, a, b) => limita((t - a) / (b - a)), mistura = (a, b, k) => a + (b - a) * k;
const batida = b => b < .42 ? suave(b / .42) : 1 - suave((b - .42) / .58);   // desce mais firme do que sobe, sem tranco no começo nem no fim
let im = null;
addEventListener('load', () => setTimeout(() => {
  const abrir = n => { const i = new Image(); i.src = `imagens/efeitos/papel-${n}.webp?v=1`; return i.decode().then(() => i); };
  Promise.all([abrir('selos'), abrir('asa'), abrir('explosao')]).then(([selos, asa, fogo]) => { im = { selos, asa, fogo }; }, () => { /* fica o efeito comum */ });
}, 1800));

// ---------- desenho ----------
/* Um papel. o: h (altura), eixo (giro em torno do eixo de pé), giro (no plano da tela), tinta (0 em branco, 1 selo), alfa. */
function papel(x, px, py, o) {
  const e = o.h / ALTO, i = ((Math.round(o.eixo / Math.PI * 24) % 48) + 48) % 48, t = o.tinta === undefined ? 1 : o.tinta, alfa = o.alfa === undefined ? 1 : o.alfa; if (alfa <= .01 || o.h <= 0) return;
  const q = n => x.drawImage(im.selos, n % 12 * LS, Math.floor(n / 12) * AS, LS, AS, -LS / 2, -AS / 2, LS, AS);
  x.save(); x.translate(px, py); x.rotate(o.giro || 0); x.scale(e, e); x.globalCompositeOperation = 'source-over';
  if (t < 1) { x.globalAlpha = alfa; q(48 + i % 24); } if (t > 0) { x.globalAlpha = alfa * t; q(i); } x.restore();
}
function sombra(Q, px, py, h, alfa) { if (alfa <= .01) return; Q.x.globalCompositeOperation = 'source-over'; Q.x.globalAlpha = alfa; Q.x.drawImage(Q.bola('#0a0806'), px - h * .5, py - h * .45, h, h * 1.1); }
/* As duas asas, por trás da carta. pose: 0 erguida, 1 recolhida; feito: de 0 a 1, quanto já se montou, do ombro para a ponta. */
const quadroAsa = document.createElement('canvas'); quadroAsa.width = LA; quadroAsa.height = AA; const xa = quadroAsa.getContext('2d');
function asas(x, c, tam, pose, feito, alfa) {
  if (feito <= 0 || alfa <= .01) return; const p = limita(pose) * 20, i = Math.round(p), e = tam / ABERTA, falta = (p - i) * 4.6 * Math.PI / 180 * .7;   // falta: o pouco de giro entre uma posição e outra
  const q = (n, a) => { xa.globalAlpha = a; xa.drawImage(im.asa, n % 7 * LA, Math.floor(n / 7) * AA, LA, AA, 0, 0, LA, AA); };
  xa.globalCompositeOperation = 'source-over'; xa.clearRect(0, 0, LA, AA); q(i, 1);
  if (feito < 1) { const r = feito * 360, g = xa.createRadialGradient(OX, OY, Math.max(0, r - 70), OX, OY, r); g.addColorStop(0, '#000'); g.addColorStop(1, '#0000'); xa.globalAlpha = 1; xa.globalCompositeOperation = 'destination-in'; xa.fillStyle = g; xa.fillRect(0, 0, LA, AA); }
  x.save(); x.beginPath(); x.rect(0, 0, innerWidth, innerHeight); x.rect(c.x - c.w / 2, c.y - c.h / 2, c.w, c.h); x.clip('evenodd');
  x.globalAlpha = alfa; x.globalCompositeOperation = 'source-over';
  for (const l of [1, -1]) { x.save(); x.translate(c.x - l * c.w * .3, c.y - c.h * .06); x.scale(l * e, e); x.rotate(-falta); x.drawImage(quadroAsa, -OX, -OY); x.restore(); }
  x.restore();
}
/* A ponta de uma pena, para os papéis soltos saberem de onde sair ou aonde ir. d: 0 no ombro, 1 na ponta. */
function naAsa(c, tam, pose, l, d, desvio) { const t = (-10 + 92 * limita(pose)) * Math.pow(d, .8) * Math.PI / 180, a = Math.PI + .72 - t + desvio * .5; return { x: c.x - l * c.w * .3 + l * Math.cos(a) * d * tam * 1.15, y: c.y - c.h * .06 - Math.sin(a) * -d * tam * 1.15 }; }
function explosao(Q, ms, px, py, lado, giro) {
  const x = Q.x, T = [0, 30, 60, 90, 125, 160, 200, 250, 305, 365, 430, 500, 570, 640, 700, 760];   // o estouro é seco, e o fogo se apaga devagar
  let i = 0; while (i < 15 && ms >= T[i + 1]) i++; const f = i < 15 ? (ms - T[i]) / (T[i + 1] - T[i]) : 1, cresce = 1 + .16 * suave(ms / FOGO);
  const q = (n, a, g, e) => { if (a <= .01 || n > 15) return; x.save(); x.translate(px, py); x.rotate(g); x.scale(e, e); x.globalAlpha = a; x.globalCompositeOperation = 'source-over'; x.drawImage(im.fogo, n % 4 * LE, Math.floor(n / 4) * LE, LE, LE, -lado / 2, -lado / 2, lado, lado); x.restore(); };
  const par = (g, e, a) => { q(i, a * (i === 15 ? 1 - f : 1 - f * f), g, e); q(i + 1, a * suave(f), g, e); };
  if (i >= 4) par(giro + .55, cresce * .8, .9);                // uma segunda camada, virada, quebra a simetria do desenho
  par(giro, cresce, 1);
  const c = 1 - entre(ms, 70, 240); if (ms > 50 && c > 0) { x.globalCompositeOperation = 'lighter'; x.globalAlpha = c * .8; x.drawImage(Q.bola('#ffd9a0'), px - lado * .6, py - lado * .6, lado * 1.2, lado * 1.2); }
}

// ---------- o deck ----------
const pilha = (T, p) => document.querySelector(`#mesa .terreno.${p === T.eu ? 'meu' : 'dele'} .zdeck`);
/* A etiqueta do deck mostra os selos de antes e sobe conforme eles entram. */
function etiqueta(T, p, faltam) {
  const d = pilha(T, p), e = d && d.querySelector('.selado'); if (!e) return () => {}; const total = parseInt(e.textContent, 10) || 0; let dentro = total - faltam;
  const por = () => { e.textContent = `${dentro} selo${dentro > 1 ? 's' : ''}`; e.style.visibility = dentro > 0 ? '' : 'hidden'; };
  por(); return (n, fim) => { if (!e.isConnected) return; dentro = fim ? total : Math.min(total, dentro + n); por(); if (!fim) e.animate([{ transform: 'none' }, { transform: 'scale(1.5)', filter: 'brightness(1.8)', offset: .3 }, { transform: 'none' }], { duration: 260 }); };
}
const repartir = (v, n) => Array.from({ length: n }, (_, i) => Math.floor(v * (i + 1) / n) - Math.floor(v * i / n));
/* O selo encosta na beira do deck virada para o meio da mesa e escorrega para dentro. k: 0 fora, 1 dentro. */
const beira = (T, p, D) => { const lado = p === T.eu ? -1 : 1; return { lado, h: D.h * .62, x: D.x, y: D.y + lado * (D.h * .5 + D.h * .3) }; };
function entrar(Q, B, D, k, desvio) {
  const x = Q.x; x.save(); x.beginPath(); if (B.lado < 0) x.rect(0, 0, innerWidth, D.y - D.h * .5); else x.rect(0, D.y + D.h * .5, innerWidth, innerHeight); x.clip();
  papel(x, B.x + desvio, B.y - B.lado * D.h * .64 * k * k, { h: B.h, eixo: 0 }); x.restore();
}
function recebido(Q, d, D, B) {
  Q.solta({ x: B.x, y: D.y + B.lado * D.h * .48, forma: 'anel', tam: D.w * .45, cor: '#e2543a', vida: .32 });
  for (let i = 0; i < 6; i++) Q.solta({ x: B.x + Q.rnd(-.4, .4) * D.w, y: D.y + B.lado * D.h * .5, vx: Q.rnd(-50, 50), vy: B.lado * Q.rnd(20, 110), freio: 2, vida: Q.rnd(.2, .45), tam: Q.rnd(2, 5), cor: Q.um(['#ffb36a', '#ff6a3a', '#ffe2b0']), luz: 1 });
  d.animate([{ transform: 'none' }, { transform: `translateY(${-B.lado * 3}px) scale(1.05)`, filter: 'brightness(1.35)' }, { transform: 'none' }], { duration: 190, easing: 'ease-out' });
}
/* Papéis em branco que só enfeitam: saem de um ponto, rodopiam e somem. */
function soltos(Q, lista, ms) {
  for (const s of lista) { const k = entre(ms, s.de, s.de + s.dura); if (k <= 0 || k >= 1) continue; const f = 1 - Math.pow(1 - k, 2.2), a = s.a + s.curva * f; papel(Q.x, s.x + Math.cos(a) * s.r * f + s.vx * k, s.y + Math.sin(a) * s.r * f + s.vy * k * k, { h: s.h * Math.min(1, .3 + k * 5), eixo: s.eixo + s.gira * k, giro: s.giro + s.tomba * k, tinta: 0, alfa: Math.min(1, (1 - k) * 2.6) }); }
}
const solto = (Q, x, y, h, de, r) => ({ x, y, h: h * Q.rnd(.13, .24), de, dura: Q.rnd(520, 900), a: Q.rnd(0, 6.28), curva: Q.rnd(.5, 1.5), r: r * Q.rnd(.45, 1), vx: Q.rnd(-.2, .2) * h, vy: Q.rnd(-.1, .4) * h, eixo: Q.rnd(0, 6), gira: Q.rnd(5, 11) * (Q.rnd(0, 1) < .5 ? -1 : 1), giro: Q.rnd(-1.5, 1.5), tomba: Q.rnd(-2, 2) });
/* O voo de um selo: nasce pequeno e em branco, abre em leque, ganha a tinta e faz uma curva até a beira do deck. */
function voar(Q, s, B, D, ms) {
  const k = limita(ms / VOO), h = s.h, sai = 1 - Math.pow(1 - limita(k / .4), 2), vai = suave((k - .3) / .7), px = s.x + s.dx * sai, py = s.y + s.dy * sai;
  const cx = mistura(px, B.x, .45) + s.arco * (B.y - py), cy = mistura(py, B.y, .45) - s.arco * (B.x - px), u = vai, X = (1 - u) ** 2 * px + 2 * u * (1 - u) * cx + u * u * (B.x + s.desvio), Y = (1 - u) ** 2 * py + 2 * u * (1 - u) * cy + u * u * B.y;
  const H = mistura(h * mistura(.35, 1, sai), B.h, vai), resta = 1 - suave(k);
  sombra(Q, X + H * .1, Y + H * .22, H, .3 * (1 - vai * .6)); papel(Q.x, X, Y, { h: H, eixo: s.voltas * Math.PI * 2 * resta, giro: s.giro * (1 - vai) * sai, tinta: s.pronto ? 1 : suave((k - .12) / .3), alfa: limita(k * 9) });
}
const novoSelo = (Q, i, n, h) => { const l = n > 1 ? i / (n - 1) * 2 - 1 : 0; return { h: h * .5, dx: l * h * .62 + Q.rnd(-.06, .06) * h, dy: -h * (.5 - .16 * Math.abs(l)) + Q.rnd(-.06, .06) * h, arco: Q.rnd(.08, .2) * (i % 2 ? -1 : 1), voltas: Q.um([1, 1.5, 2]), giro: l * .5 + Q.rnd(-.25, .25), desvio: 0 }; };

/* e: o aviso do motor, { p: dono do deck, v, de: { p, slot }, por }. */
async function esconder(Q, T, e) {
  const d = pilha(T, e.p), o = T.lugar(e.de.p, e.de.slot) || T.lugar(e.de.p, 'jogador'); if (!d || !o) return;
  const minha = T.M, x = Q.x, danca = e.por === NOME_DANCA, dobra = e.por === NOME_600, asa = (danca || dobra) && typeof e.de.slot === 'number', ninja = typeof e.de.slot === 'number';
  const D = T.centro(d), B = beira(T, e.p, D), somar = etiqueta(T, e.p, e.v), alt = ninja ? o.offsetHeight : D.h, tam = alt * 1.28;
  const n = Math.min(dobra ? MAX_600 : MAX, e.v), vale = repartir(e.v, n), passo = n > 4 ? 440 / n : PASSO;
  const onde = () => T.centro(o.isConnected ? o : T.lugar(e.de.p, e.de.slot) || o); let A = onde(); const enfeite = [], lista = [];
  const inicio = asa ? SOLTA : 60, chuva = (c, de, q, r) => { for (let i = 0; i < q; i++) enfeite.push(solto(Q, c.x + Q.rnd(-.3, .3) * c.w, c.y + Q.rnd(-.35, .35) * c.h, alt, de + Q.rnd(0, 160), r * alt)); };
  if (asa) for (let i = 0; i < 26; i++) { const l = i % 2 ? 1 : -1, dd = Q.rnd(.25, 1), a = Q.rnd(0, 6.28); lista.push({ l, d: dd, desvio: Q.rnd(-.5, .5), a, r: Q.rnd(.9, 1.7) * alt, h: alt * Q.rnd(.12, .22), eixo: Q.rnd(0, 6), giro: Q.rnd(-1.5, 1.5) }); }
  // 600 Bilhões: os selos se abrem em roda, perto do deck, do lado do meio da mesa
  const R = Math.min(alt * .95, innerWidth * .27), rx = Math.max(R + alt * .25, Math.min(innerWidth - R - alt * .25, D.x + (D.x > innerWidth / 2 ? -1 : 1) * R * .9)), ry = D.y + B.lado * (D.h * .5 + R * .62), T_SAI = MONTA - 100, T_DIVIDE = SOLTA + 60, T_VOLTA = T_DIVIDE + 800;
  const selos = dobra ? Array.from({ length: n * 2 }, (_, i) => { const par = i >> 1, meia = Math.PI / n / 2, base = par / n * Math.PI * 2 - Math.PI / 2; return { par, base, abre: (i % 2 ? 1 : -1) * meia, copia: i % 2 === 1, vale: i % 2 ? vale[par] : 0, de: T_VOLTA + i * 620 / (n * 2), arco: Q.rnd(-.12, .12) }; })
    : Array.from({ length: n }, (_, i) => Object.assign(novoSelo(Q, i, n, alt), { de: inicio + i * passo, vale: vale[i] }));
  if (!asa && ninja) chuva(A, 0, 12, 1.1);
  const hr = Math.min(alt * .42, R * (n > 5 ? .5 : .62)), total = Math.max(...selos.map(s => s.de)) + (dobra ? 330 : VOO) + ENTRA + 40, dura = Math.max(total, asa ? ASAS : 960);
  let bateu = false;
  await Q.correr(dura, k => {
    if (T.M !== minha) return; const ms = k * dura; if (ninja && ms < inicio + 200) A = onde();
    if (dobra) { const a = .42 * suave(ms / 300) * (1 - suave((ms - T_VOLTA) / 500)); x.globalAlpha = 1; x.fillStyle = `rgba(8,8,16,${a})`; x.fillRect(0, 0, innerWidth, innerHeight); }
    if (asa) {
      const m = ms / MONTA, b = entre(ms, BATIDA, BATIDA + BATE), f = entre(ms, BATIDA + BATE, ASAS), pose = ms < MONTA ? mistura(.85, .1, suave((m - .25) / .75)) : b < 1 ? .1 + .62 * batida(b) : .1 - .06 * f, fora = suave(f);
      const c = { x: A.x, y: A.y, w: A.w, h: A.h };
      asas(x, c, tam, pose, ms < MONTA ? suave((m - .15) / .85) * 1.05 : 1.05 * (1 - fora), 1);
      for (const q of lista) {                                 // as folhas chegam à asa, viram pena e, no fim, se soltam
        const chega = .3 + q.d * .55, g = limita((m - chega + .42) / .42), alvo = naAsa(c, tam, pose, q.l, q.d, q.desvio);
        if (g > 0 && g < 1) { const s = suave(g), a = q.a + (1 - s) * 2.2; papel(x, alvo.x + Math.cos(a) * q.r * (1 - s), alvo.y + Math.sin(a) * q.r * (1 - s), { h: q.h, eixo: q.eixo + g * 7, giro: q.giro * (1 - s), tinta: 0, alfa: limita(g * 4) * (1 - suave((g - .85) / .15)) }); }
        const w = (f - (1 - q.d) * .5) / .5; if (w > 0 && w < 1) papel(x, alvo.x + q.l * -alt * .5 * w, alvo.y + alt * (.7 * w * w - .15 * w), { h: q.h, eixo: q.eixo + w * 6, giro: q.giro * w, tinta: 0, alfa: 1 - w * w });
      }
      if (!bateu && ms >= SOLTA - 60) { bateu = true; for (const l of [1, -1]) for (let i = 0; i < 6; i++) { const q = naAsa(c, tam, .6, l, Q.rnd(.4, 1), 0); enfeite.push(solto(Q, q.x, q.y, alt, ms, alt * .9)); } if (navigator.vibrate) try { navigator.vibrate(25); } catch (z) { /* aparelho sem vibração */ } }
    }
    soltos(Q, enfeite, ms);
    selos.forEach((s, i) => {
      let t = ms - s.de;
      if (dobra) {
        if (s.copia && ms < T_DIVIDE) return; const sai = suave(entre(ms, T_SAI + s.par * 26, T_SAI + s.par * 26 + 400)), div = suave(entre(ms, T_DIVIDE, T_DIVIDE + 420)); if (sai <= 0) return;
        const a = s.base + s.abre * div + ms * .00035, X = mistura(D.x, rx + Math.cos(a) * R * .8, sai), Y = mistura(D.y, ry + Math.sin(a) * R * .62, sai), h = hr * (.4 + .6 * sai) * (1 + .22 * Math.sin(Math.PI * div));
        if (t < 330) { const u = suave(t / 330), PX = mistura(X, B.x, u), PY = mistura(Y, B.y, u); sombra(Q, PX + h * .1, PY + h * .2, h, .3 * sai); papel(x, PX, PY, { h: mistura(h, B.h, u), eixo: (1 - sai) * 6.28 + (s.copia ? 1 : -1) * div * (1 - div) * 5, giro: Math.sin(a) * .16 * (1 - u), alfa: limita(sai * 4) }); return; }
        t -= 330;
      } else { if (t <= 0) return; if (s.x === undefined) { const q = asa ? naAsa(A, tam, .55, i % 2 ? -1 : 1, .75, 0) : A; s.x = q.x; s.y = q.y; if (asa) { s.dx *= .4; s.dy *= .6; } } if (t < VOO) { voar(Q, s, B, D, t); return; } t -= VOO; }
      if (t < ENTRA) entrar(Q, B, D, t / ENTRA, 0); else if (!s.fim) { s.fim = true; if (s.vale) somar(s.vale); recebido(Q, d, D, B); }
    });
  });
  if (T.M === minha) somar(0, true);
}
/* Depois de a mesa mudar: um aviso de cada vez por deck. */
function contar(Q, T, eventos) {
  if (!im) return null; const l = eventos.filter(e => e.t === 'selos'); if (!l.length) return null;
  const junto = []; for (const e of l) { const i = junto.find(j => j.p === e.p && j.por === e.por && j.de.p === e.de.p && j.de.slot === e.de.slot); if (i) i.v += e.v; else junto.push(Object.assign({}, e)); }
  const so = [0, 1].map(p => { const m = junto.filter(e => e.p === p); if (m.length < 2) return m; const v = m.reduce((s, e) => s + e.v, 0), e = m.find(q => q.por === NOME_600 || q.por === NOME_DANCA) || m[0]; return [Object.assign({}, e, { v })]; });   // dois efeitos na mesma jogada: um voo só, com a soma
  return Promise.all(so.flat().map(e => esconder(Q, T, e)));
}

// ---------- a compra ----------
const intervalo = n => n > 4 ? 680 / n : ENTRE;
/* Quanto a carta comprada precisa segurar, perto de quem comprou, para todos os selos saírem dela. */
const partida = v => { const n = Math.min(MAX_600, v); return 130 + (n - 1) * intervalo(n) + 150; };
/* Cada selo sai da carta comprada, vai direto para a vida, acende e explode. vida(): onde bater; ferir(v): chamada em cada explosão;
   carta: de js/efeitos.js, { onde, mostra, solta, tremer }. Sem ela (mão cheia, ou muitas cartas de uma vez), os selos saem do deck. */
async function explodir(Q, T, e, vida, ferir, carta) {
  const d = pilha(T, e.p), B0 = vida(); if (!d || !B0) return false; const minha = T.M, x = Q.x, D = T.centro(d), B = beira(T, e.p, D), n = Math.min(MAX_600, e.v), vale = repartir(e.v, n), H = Math.max(D.h * .62, 44), lado = Math.max(120, Math.min(230, D.h * 1.9));
  const vaga = n > 1 ? Math.min(H * .5, innerWidth * .5 / n) : 0, passo = intervalo(n);
  const S = vale.map((v, i) => ({ v, de: (carta ? carta.solta : 120) + i * passo, naCarta: [((i % 3) - 1) * (n > 1 ? .27 : 0) + (n === 2 ? .135 : 0), n > 3 ? (Math.floor(i / 3) - (Math.ceil(n / 3) - 1) / 2) * .26 : -.06, Q.rnd(-.2, .2)], ex: (i - (n - 1) / 2) * vaga, ey: (i % 2 ? 1 : -1) * (n > 1 ? H * .16 : 0), arco: Q.rnd(.1, .24) * (i % 2 ? -1 : 1), giro: Q.rnd(-.35, .35), g: Q.rnd(0, 6.28), voltas: Q.um([1, 1.5]) }));
  const alvo = (s, V) => ({ x: Math.max(H * .3, Math.min(innerWidth - H * .3, V.x + s.ex)), y: Math.max(H * .4, Math.min(innerHeight - H * .4, V.y + s.ey)) }), dura = S[n - 1].de + SALTA + ACENDE + FOGO;
  let chegou, faltam = n; const livre = new Promise(r => { chegou = r; });
  const tarefa = Q.correr(dura, k => {
    if (T.M !== minha) return; const ms = k * dura, V = vida() || B0;
    const w = carta && carta.onde();
    for (const s of S) {
      const t = ms - s.de, P = alvo(s, V);
      if (t <= 0) {                                            // ainda colado na carta: aparece com ela e esquenta antes de sair
        if (!w) continue; const a = limita((ms - carta.mostra) / 120), quente = limita(1 + t / 220), h = w.h * (n > 3 ? .3 : .42), X = w.x + s.naCarta[0] * w.w, Y = w.y + s.naCarta[1] * w.h; s.x = X; s.y = Y; s.h = h;
        if (a <= 0) continue; papel(x, X, Y, { h: h * (1 + .16 * quente * quente), eixo: 0, giro: s.naCarta[2] * (1 - quente), alfa: a });
        if (quente > 0) { x.globalCompositeOperation = 'lighter'; x.globalAlpha = quente * .55 * a; x.drawImage(Q.bola('#ff8a3a'), X - h * .55, Y - h * .65, h * 1.1, h * 1.3); }
        continue;
      }
      if (carta && !s.saiu) { s.saiu = true; carta.tremer(); }
      if (carta && s.x !== undefined && t < SALTA) {            // da carta, direto para a vida
        const k = t / SALTA, u = k * k * (1.9 - .9 * k), X = mistura(s.x, P.x, u) + s.arco * .5 * (P.y - s.y) * Math.sin(Math.PI * u), Y = mistura(s.y, P.y, u) - s.arco * .5 * (P.x - s.x) * Math.sin(Math.PI * u), h = mistura(s.h * 1.16, H, limita(k * 2));
        sombra(Q, X + h * .1, Y + h * .2, h, .3); papel(x, X, Y, { h, eixo: s.voltas * Math.PI * 2 * u, giro: s.giro * u });
        x.globalCompositeOperation = 'lighter'; x.globalAlpha = .4; x.drawImage(Q.bola('#ff8a3a'), X - h * .5, Y - h * .6, h, h * 1.2);
        for (let i = 0; i < 2; i++) Q.solta({ x: X + Q.rnd(-.2, .2) * h, y: Y + Q.rnd(-.3, .3) * h, vx: Q.rnd(-20, 20), vy: -30, g: -60, vida: Q.rnd(.2, .45), tam: Q.rnd(2, 6), cor: Q.um(Q.FOGO), luz: 1 });
        continue;
      }
      if (t < SALTA) {                                         // sobe do deck e parte para a vida, cada vez mais rápido
        const a = suave(t / 170), u = Math.pow(entre(t, 130, SALTA), 1.7), y0 = mistura(D.y, B.y, a), mx = mistura(B.x, P.x, .5) + s.arco * (P.y - y0), my = mistura(y0, P.y, .5) - s.arco * (P.x - B.x), X = (1 - u) ** 2 * B.x + 2 * u * (1 - u) * mx + u * u * P.x, Y = (1 - u) ** 2 * y0 + 2 * u * (1 - u) * my + u * u * P.y;
        sombra(Q, X + H * .1, Y + H * .2, H, .3); papel(x, X, Y, { h: H, eixo: s.voltas * Math.PI * 2 * u, giro: s.giro * u, alfa: limita(a * 3) });
        if (Q.rnd(0, 1) < .5) Q.solta({ x: X + Q.rnd(-.2, .2) * H, y: Y + Q.rnd(-.3, .3) * H, vy: -30, g: -60, vida: Q.rnd(.2, .4), tam: Q.rnd(2, 5), cor: Q.um(Q.FOGO), luz: 1 });
        continue;
      }
      const f = t - SALTA, some = 1 - suave((f - ACENDE + 40) / 70);
      if (some > 0) { const treme = Math.sin(f * .9) * 1.5; papel(x, P.x + treme, P.y, { h: H * (1 + .12 * limita(f / ACENDE)), eixo: s.voltas * Math.PI * 2, giro: s.giro, alfa: some }); x.globalCompositeOperation = 'lighter'; x.globalAlpha = limita(f / ACENDE) * .9 * some; x.drawImage(Q.bola('#ff8a3a'), P.x - H * .6, P.y - H * .7, H * 1.2, H * 1.4); }
      if (f < FOGO + ACENDE) explosao(Q, Math.max(0, f - ACENDE + 90), P.x, P.y, lado, s.g);
      if (f >= ACENDE && !s.fim) {
        s.fim = true; ferir(s.v); for (let i = 0; i < 12; i++) { const a = Q.rnd(0, 6.28), v = Q.rnd(90, 330); Q.solta({ x: P.x, y: P.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 160, freio: 2.4, vida: Q.rnd(.35, .8), tam: Q.rnd(2, 5), cor: Q.um(Q.FOGO), luz: 1 }); }
        if (!--faltam) chegou();
      }
    }
  });
  await Promise.race([livre, tarefa]); return true;            // a partida segue no último golpe; o fogo se apaga por cima
}
return { contar, explodir, partida, get pronta() { return !!im; } };
})();
