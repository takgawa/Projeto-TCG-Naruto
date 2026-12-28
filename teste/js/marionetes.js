/* Habilidades do Kankurō. Invocar Marionete: o pergaminho cai no espaço vazio, se desenrola, o selo se acende e estoura em fumaça (js/clones.js),
   com a marionete dentro; os fios que a prendem são de js/fios-de-chakra.js. Kuro Higi com Karasu e Kuroari em campo: a Kuroari engole o alvo e se
   fecha, e as partes do Karasu a atravessam com as lâminas; sem as duas, só um braço com lâmina voa até o alvo. Só visual: não muda regra nenhuma.
   Folhas em imagens/efeitos/, em 4 colunas: kuroari.webp (16 de 384 px: 1 a 5 abre, 6 a 9 fecha, 10 e 11 treme, 12 fendas, 13 lascas, 14 se abre),
   laminas-do-karasu.webp (16 de 320: cabeça, antebraço, braço e perna; em cada linha a lâmina sai, sempre para cima) e pergaminho.webp (8 de 352:
   fechado, cordão solto, papel em branco, três do selo, aceso, em brasa). Sem elas, a marionete pousa como as outras e fica o golpe comum. */
window.MARIONETES = (() => {
'use strict';
const abrir = n => { const i = new Image(); i.src = `imagens/efeitos/${n}.webp?v=1`; i.decode().catch(() => { /* fica o efeito comum */ }); return i; };
const kuroari = abrir('kuroari'), partes = abrir('laminas-do-karasu'), papel = abrir('pergaminho'), tem = i => i.complete && i.naturalWidth > 0;
const limita = v => Math.max(0, Math.min(1, v)), suave = v => { const k = limita(v); return k * k * (3 - 2 * k); }, mistura = (a, b, k) => a + (b - a) * k, passa = v => { const k = limita(v) - 1; return 1 + 2.4 * k ** 3 + 1.4 * k * k; };
const MADEIRA = ['#d9b27c', '#a97c4a', '#6e4a2a', '#c89a62'], ROXO = ['#f3dcff', '#c77dff', '#8a2be2'];
const vibrar = p => { if (navigator.vibrate) try { navigator.vibrate(p); } catch (e) { /* aparelho sem vibração */ } };
const tremer = (px, ms, vel) => { const m = document.getElementById('mesa'); if (m) m.animate([[0, 0], [px, -px * .4], [-px * .7, px * .3], [px * .35, 0], [0, 0]].map(q => ({ transform: `translate(${q[0]}px,${q[1]}px)` })), { duration: ms / vel }); };

// ---------- Invocar Marionete ----------
const T_CAI = 170, T_CORDAO = 110, T_ABRE = 300, T_SELO = 330, T_ACENDE = 220, ESTOURA = T_CAI + T_CORDAO + T_ABRE + T_SELO + T_ACENDE, L = 352, U = L / 256;   // U: a folha foi medida em quadros de 256
/* vao: distância entre os rolos, de 0 a 147. */
function pergaminho(x, cx, cy, lado, vao, selo, aceso, brasa) {
  const e = lado / 256, corta = (q, sy, sh, y) => { if (sh > 0) x.drawImage(papel, q % 4 * L, Math.floor(q / 4) * L + sy * U, L, sh * U, cx - lado / 2, cy + y * e, lado, sh * e); };
  corta(2, 128 - vao / 2, vao, -vao / 2);                      // o papel aparece entre os rolos, em branco
  const tinta = (q, a, r) => { if (a <= 0) return; const g = x.globalAlpha; x.save(); x.beginPath(); x.rect(cx - lado / 2, cy - vao / 2 * e, lado, vao * e); x.clip(); if (r < 1) { x.beginPath(); x.arc(cx, cy, 86 * r * e, 0, 7); x.clip(); } x.globalAlpha = g * a; corta(q, 55, 147, -73.5); x.restore(); };
  tinta(5, selo > 0 ? 1 : 0, selo); tinta(6, aceso, 1); tinta(7, brasa, 1);
  corta(6, 21, 35, -vao / 2 - 34); corta(6, 201, 35, vao / 2 - 1);   // os dois rolos
}
/* A promessa termina quando a fumaça vai estourar: é a hora de a mesa mudar. */
async function invocar(Q, T, p, slot) {
  const l = T.lugar(p, slot); if (!l) return; const { x, bola, solta, rnd, um } = Q, c = T.centro(l), lado = c.w * 1.62, minha = T.M, SOME = 130, TOTAL = ESTOURA + SOME; let pousou = false, acendeu = false;
  Q.correr(TOTAL, (k, dt) => {
    if (T.M !== minha) return; const ms = k * TOTAL, cai = suave(ms / T_CAI), t2 = T_CAI + T_CORDAO, t3 = t2 + T_ABRE, t4 = t3 + T_SELO, abre = limita((ms - t2) / T_ABRE), some = suave((ms - ESTOURA) / SOME), aceso = suave((ms - t4) / 120), brasa = suave((ms - t4 - 100) / 120);
    const y = c.y - (1 - cai) * c.h * .55, e = lado * mistura(1.28, 1, cai) * (1 + .05 * brasa), treme = brasa * (1 - some) * 1.6;
    x.save(); x.globalCompositeOperation = 'source-over'; x.globalAlpha = .4 * cai * (1 - some); x.fillStyle = '#0a0612'; x.beginPath(); x.ellipse(c.x, c.y + c.h * .03, lado * .47, lado * mistura(.17, .44, suave(abre)), 0, 0, 7); x.fill();   // a sombra no chão
    const luz = (r, a, cor) => { if (a <= 0) return; x.globalCompositeOperation = 'lighter'; x.globalAlpha = Math.min(1, a); x.drawImage(bola(cor), c.x - r, c.y - r, r * 2, r * 2); x.globalCompositeOperation = 'source-over'; };
    luz(lado * .85, .5 * aceso * (1 - some), '#8a2be2');
    x.translate(c.x + rnd(-treme, treme), y + rnd(-treme, treme)); x.rotate((1 - cai) * -.16); x.globalAlpha = Math.min(1, ms / 60) * (1 - some);
    if (ms < t2) x.drawImage(papel, (ms < T_CAI ? 0 : 1) * L, 0, L, L, -e / 2, -e / 2, e, e); else pergaminho(x, 0, 0, e, 147 * passa(abre), suave((ms - t3 + 60) / T_SELO), aceso, brasa);
    x.restore(); luz(lado * (.3 + .4 * brasa), brasa * .38 * (1 - some), '#b45cff'); luz(lado * .62, Math.sin(Math.PI * some), '#ffffff');
    if (!pousou && ms > T_CAI) { pousou = true; for (let i = 0; i < 12; i++) { const s = i % 2 ? 1 : -1; solta({ x: c.x + s * lado * .36, y: c.y + c.h * .1, vx: s * rnd(30, 130), vy: rnd(-45, 5), freio: 3, vida: rnd(.3, .6), tam: rnd(5, 10), cresce: 1, alfa: .6, cor: um(['#e8cd94', '#c99a55']) }); } }
    if (aceso > .2 && !acendeu) { acendeu = true; solta({ x: c.x, y: c.y, forma: 'anel', tam: lado * .34, cor: '#c77dff', vida: .4 }); vibrar(20); }
    if (aceso > 0 && some < .5 && Math.random() < dt * 90) { const g = rnd(0, 6.28), r = lado * rnd(.1, .28); solta({ x: c.x + Math.cos(g) * r, y: c.y + Math.sin(g) * r, vx: Math.cos(g) * 40, vy: rnd(-120, -40), vida: rnd(.25, .5), tam: rnd(2, 4.5), cor: um(ROXO), luz: 1 }); }
  });
  await T.pausa(ESTOURA);
}

// ---------- Kuro Higi ----------
const K = 384, P = 320, PONTA = .455;                           // lados dos quadros; PONTA: do meio do quadro até a ponta da lâmina
const mao = c => FIOS.mao(c), agarra = (A, c, w, h) => FIOS.pontas(A, { x: c.x, y: c.y, w, h }, .8);
function peca(x, linha, lamina, cx, cy, lado, giro, alfa) {
  if (alfa <= .01) return; x.save(); x.translate(cx, cy); x.rotate(giro); x.globalCompositeOperation = 'source-over'; x.globalAlpha = alfa; x.drawImage(partes, Math.round(limita(lamina) * 3) * P, linha * P, P, P, -lado / 2, -lado / 2, lado, lado); x.restore();
}
function lascas(Q, c, n, forca) { for (let i = 0; i < n; i++) { const g = Q.rnd(0, 6.28), v = Q.rnd(.3, 1) * forca; Q.solta({ x: c.x, y: c.y, vx: Math.cos(g) * v, vy: Math.sin(g) * v - 60, g: 620, freio: 1.2, vida: Q.rnd(.35, .8), tam: Q.rnd(2.5, 6.5), cor: Q.um(MADEIRA), forma: i % 3 ? 'folha' : 'grao', giro: Q.rnd(0, 6), vg: Q.rnd(-14, 14), firme: true }); } }
const faisca = (Q, c, n) => { for (let i = 0; i < n; i++) { const g = Q.rnd(0, 6.28), v = Q.rnd(120, 420); Q.solta({ x: c.x, y: c.y, vx: Math.cos(g) * v, vy: Math.sin(g) * v, g: 240, freio: 2, vida: Q.rnd(.2, .45), tam: Q.rnd(2, 4.5), cor: Q.um(['#ffffff', '#ffe3a1', '#c8d0d4']), luz: 1 }); } };

/* Um braço só, puxado pelos fios: sai da carta, mostra a lâmina e voa. */
function braco(Q, T, de, p, slot) {
  const A0 = T.centro(de), B0 = T.centro(T.lugar(p, slot)), { x } = Q, minha = T.M, lado = B0.w * 2.2, dir = B0.y < A0.y ? -1 : 1, H = { x: Math.max(lado * .32, Math.min(innerWidth - lado * .32, A0.x + (B0.x > A0.x ? -1 : 1) * A0.w * .55)), y: A0.y + dir * A0.h * .35 }, giro = Math.atan2(B0.y - H.y, B0.x - H.x) + Math.PI / 2;
  const ERGUE = 300, SAI = 130, MIRA = 90, VOA = 200, GOLPE = ERGUE + SAI + MIRA + VOA, CRAVA = 130, VOLTA = 330, TOTAL = GOLPE + CRAVA + VOLTA; let bateu = null, cravou = false; const hora = new Promise(r => { bateu = r; });
  Q.correr(TOTAL, k => {
    if (T.M !== minha) { bateu(); return; } const ms = k * TOTAL, l = T.lugar(p, slot), B = l ? T.centro(l) : B0, D = Math.hypot(B.x - H.x, B.y - H.y) || 1, ux = (B.x - H.x) / D, uy = (B.y - H.y) / D, ate = { x: B.x - ux * lado * PONTA * .72, y: B.y - uy * lado * PONTA * .72 };
    const s = passa(ms / ERGUE), v = limita((ms - ERGUE - SAI - MIRA) / VOA), recuo = Math.sin(Math.PI * limita((ms - ERGUE - SAI + 30) / (MIRA + 60))) * lado * .1, vai = v * v * v, volta = suave((ms - GOLPE - CRAVA) / VOLTA), u = vai * (1 - volta * .9);
    const X = mistura(mistura(A0.x, H.x, s), ate.x, u) - ux * recuo, Y = mistura(mistura(A0.y, H.y, s), ate.y, u) - uy * recuo, alfa = Math.min(1, ms / 90) * (1 - suave((volta - .5) / .5)), tam = lado * mistura(.45, 1, s);
    if (vai > 0 && vai < 1) for (let i = 1; i < 4; i++) peca(x, 1, 1, X - ux * i * 26 * vai, Y - uy * i * 26 * vai, tam, giro, .16 * alfa);
    peca(x, 1, (ms - ERGUE) / SAI, X, Y, tam, giro + (1 - s) * -1.4, alfa);
    const M = { x: X - ux * lado * .28, y: Y - uy * lado * .28 }; FIOS.feixe(Q, mao(A0), agarra(mao(A0), M, lado * .42, lado * .2), { ms, frouxo: .5 * (1 - vai) + .4 * volta, brilho: vai * (1 - volta), alfa, cresce: suave(ms / 180), grossura: 1.3 });
    if (ms >= ERGUE && ms - ERGUE < 60) { x.globalCompositeOperation = 'lighter'; x.globalAlpha = .8; const r = lado * .16; x.drawImage(Q.bola('#ffffff'), X + ux * lado * .3 - r, Y + uy * lado * .3 - r, r * 2, r * 2); }
    if (ms >= GOLPE && !cravou) { cravou = true; const c = { x: B.x, y: B.y }; faisca(Q, c, 22); lascas(Q, c, 6, 220); Q.solta({ x: c.x, y: c.y, forma: 'anel', tam: B.w * .45, cor: '#ffffff', vida: .3 }); tremer(5, 240, T.vel || 1); vibrar(40); bateu(); }
  }).then(bateu);
  return hora;
}

/* A prisão. Ritmo, em ms. */
const VEM = 430, ABRIU = VEM + 260, ENGOLE = 240, FECHA = ABRIU + 200, FECHOU = FECHA + 230, CERCO = FECHOU + 420, MOSTRA = CERCO + 170, GOLPE = MOSTRA + 200, SOLTA = GOLPE + 330, FORA = SOLTA + 330, FIM = FORA + 300;
const QUADRO = [[0, 0], [VEM, 1], [VEM + 60, 2], [VEM + 125, 3], [VEM + 185, 4], [ABRIU, 5], [FECHA, 6], [FECHA + 60, 7], [FECHA + 120, 8], [FECHOU - 40, 9], [FECHOU + 60, 10], [FECHOU + 135, 11], [FECHOU + 210, 10], [FECHOU + 280, 9], [CERCO, 12], [GOLPE, 13], [SOLTA, 14], [FORA + 40, 15]];
let atual = null;
const vestir = (o, tam, alfa) => { const l = o.T.lugar(o.p, o.slot); if (!l) return; l.classList.toggle('naMarionete', alfa < 1 || tam !== 1); l.querySelectorAll('.carta,.telaBarreira').forEach(c => { c.style.scale = tam === 1 ? '' : tam; c.style.opacity = alfa === 1 ? '' : alfa; }); };
/* As duas marionetes estão no golpe: as cartas delas ficam apagadas. */
const apagar = (o, a) => [o.karasu, o.kuroari].forEach(s => { const l = o.T.lugar(o.de, s), c = l && l.querySelector('.carta'); if (c) c.style.filter = a > 0 ? `grayscale(${.8 * a}) brightness(${1 - .55 * a})` : ''; });
function soltar(o) { if (o.fim) return; o.fim = true; vestir(o, 1, 1); apagar(o, 0); o.muda(); o.acaba(); if (o.cai) { o.cai(); o.cai = null; } if (atual === o) atual = null; }
function prisao(Q, T, q) {
  if (atual) soltar(atual); const { x, bola, solta, rnd } = Q, minha = T.M, o = atual = Object.assign({ T, fim: false }, q); o.livre = new Promise(r => { o.muda = r; }); o.acabou = new Promise(r => { o.acaba = r; });
  const B = T.centro(T.lugar(q.p, q.slot)), A = mao(T.centro(q.a)), C0 = T.centro(T.lugar(q.de, q.kuroari)), D0 = T.centro(T.lugar(q.de, q.karasu)), S = Math.min(B.w * 3.7, innerWidth * .8, innerHeight * .8), cx = B.x, cy = Math.max(S * .43, Math.min(innerHeight - S * .43, B.y - S * .09)), VENTRE = { x: cx, y: cy + S * .12 }, lado = S * .62;
  const pecas = [[2, -2.62], [0, -.52], [3, 2.55], [1, .6]].map(([linha, g], i) => { const m = lado * .3, X = Math.max(m, Math.min(innerWidth - m, VENTRE.x + Math.cos(g) * S * .6)), Y = Math.max(m, Math.min(innerHeight - m, VENTRE.y + Math.sin(g) * S * .52)), d = Math.hypot(VENTRE.x - X, VENTRE.y - Y), ux = (VENTRE.x - X) / d, uy = (VENTRE.y - Y) / d; return { linha, X, Y, ux, uy, d, giro: Math.atan2(uy, ux) + Math.PI / 2, at: FECHOU + 40 + i * 55 }; });
  const feito = {}, uma = (n, f) => { if (!feito[n]) { feito[n] = true; f(); } };
  Q.correr(FIM, (k, dt) => {
    if (o.fim) return; if (T.M !== minha) { soltar(o); return; } const ms = k * FIM, sai = suave((ms - FORA) / (FIM - FORA)); o.ms = ms;
    x.save(); x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1; x.fillStyle = `rgba(7,5,12,${.58 * suave(ms / 350) * (1 - suave((ms - SOLTA - 80) / 420))})`; x.fillRect(0, 0, innerWidth, innerHeight);
    apagar(o, suave(ms / 200) * (1 - sai));
    // o alvo é engolido, e só volta a aparecer quando ela se abre
    if (ms < SOLTA) { const e = limita((ms - ABRIU + 40) / ENGOLE); vestir(o, mistura(1, .3, e * e), 1 - suave((e - .55) / .45)); } else { const e = (ms - SOLTA - 60) / 230; vestir(o, e >= 1 ? 1 : mistura(.35, 1, passa(e)), suave(e * 2.4)); }
    // a Kuroari
    const v = suave(ms / VEM), arco = Math.sin(Math.PI * v) * Math.min(70, S * .2), pul = ms > GOLPE ? Math.exp(-(ms - GOLPE) / 90) : 0, aperta = ms > FECHOU - 40 ? Math.exp(-(ms - FECHOU + 40) / 110) : 0, bamba = ms > FECHOU && ms < CERCO ? Math.sin((ms - FECHOU) * .055) * S * .014 : 0, tenso = ms > MOSTRA && ms < GOLPE ? rnd(-1.4, 1.4) : 0;
    const X = mistura(C0.x, cx, v) + bamba + tenso, Y = mistura(C0.y, cy, v) - arco * (cy < C0.y ? 1 : -1) * .4 - sai * S * .1 + Math.sin(ms * .005) * 2, tam = S * mistura(.3, 1, passa(v) * .3 + v * .7) * (1 + .05 * pul - .045 * aperta), al = Math.min(1, ms / 110) * (1 - sai);
    let i = 0; while (i + 1 < QUADRO.length && ms >= QUADRO[i + 1][0]) i++;
    const topo = { x: X, y: Y - tam * .16 }; if (ms < SOLTA + 200) FIOS.feixe(Q, A, agarra(A, topo, tam * .5, tam * .24), { ms, cresce: suave(ms / 220), frouxo: .45 * (1 - v) + .12 * (ms < CERCO ? 1 : 0), brilho: Math.max(pul, aperta), alfa: al * (1 - suave((ms - SOLTA) / 180)) });
    // as partes do Karasu passam por trás dela, e as lâminas somem lá dentro
    for (const r of pecas) {
      const t = ms - r.at; if (t <= 0) continue; const s = passa(t / 330), g = limita((ms - GOLPE + 70) / 70), re = Math.sin(Math.PI * limita((ms - GOLPE + 170) / 200)) * lado * .08, volta = suave((ms - SOLTA + 40) / 260), entra = g * g * Math.max(0, r.d - lado * .3) * (1 - volta), px = mistura(D0.x, r.X, s) + r.ux * (entra - re), py = mistura(D0.y, r.Y, s) + r.uy * (entra - re), a = Math.min(1, t / 80) * (1 - suave((volta - .35) / .65));
      const fio = { x: px - r.ux * lado * .2, y: py - r.uy * lado * .2 }; FIOS.feixe(Q, A, agarra(A, fio, lado * .22, lado * .1), { ms: ms + r.at * 3, frouxo: .3 * (1 - g), brilho: g * (1 - volta), alfa: a * .75, cresce: suave(t / 160), grossura: .9 });
      if (g > 0 && g < 1) for (let j = 1; j < 3; j++) peca(x, r.linha, 1, px - r.ux * j * 22, py - r.uy * j * 22, lado, r.giro, .2);
      peca(x, r.linha, (ms - CERCO) / 120, px, py, lado * mistura(.5, 1, s), r.giro + (1 - s) * (r.ux > 0 ? 3 : -3), a);
      if (ms > CERCO + 90 && ms < CERCO + 220) { x.globalCompositeOperation = 'lighter'; x.globalAlpha = 1 - Math.abs(ms - CERCO - 155) / 65; const b = lado * .13, q2 = PONTA * .8 * lado; x.drawImage(bola('#ffffff'), px + r.ux * q2 - b, py + r.uy * q2 - b, b * 2, b * 2); }
    }
    const q0 = QUADRO[i][1]; x.globalCompositeOperation = 'source-over'; x.globalAlpha = al; x.drawImage(kuroari, q0 % 4 * K, Math.floor(q0 / 4) * K, K, K, X - tam / 2, Y - tam / 2, tam, tam);
    if (ms > ABRIU - 60 && ms < FECHA && Math.random() < dt * 90) { const g = rnd(0, 6.28), r = S * rnd(.3, .5); solta({ x: VENTRE.x + Math.cos(g) * r, y: VENTRE.y + Math.sin(g) * r, vx: -Math.cos(g) * r * 3.6, vy: -Math.sin(g) * r * 3.6, vida: .26, tam: rnd(3, 7), cor: '#1a0f24' }); }
    if (ms > FECHOU - 40) uma('fecha', () => { tremer(6, 260, T.vel || 1); vibrar(35); lascas(Q, VENTRE, 10, 260); });
    if (ms > GOLPE) uma('golpe', () => { tremer(11, 380, T.vel || 1); vibrar([50, 30, 60]); lascas(Q, VENTRE, 34, 520); pecas.forEach(r => faisca(Q, { x: VENTRE.x - r.ux * S * .17, y: VENTRE.y - r.uy * S * .2 }, 9)); solta({ x: VENTRE.x, y: VENTRE.y, forma: 'anel', tam: S * .26, cor: '#ffffff', vida: .35 }); });
    const cl = ms > GOLPE ? 1 - (ms - GOLPE) / 130 : 0; if (cl > 0) { x.globalCompositeOperation = 'lighter'; x.globalAlpha = cl * .7; const r = S * .55; x.drawImage(bola('#ffe9c8'), VENTRE.x - r, VENTRE.y - r, r * 2, r * 2); }
    if (ms > GOLPE + 60) uma('muda', o.muda);
    if (ms > SOLTA) uma('solta', () => { tremer(5, 220, T.vel || 1); lascas(Q, VENTRE, 14, 380); if (o.cai) { o.cai(); o.cai = null; } });
    x.restore();
  }).then(() => soltar(o));
  return o.livre;
}
/* a: o lugar de onde o golpe sai (o Kankurō). karasu e kuroari: onde estão, ou -1. A promessa termina na hora do dano. */
function kuroHigi(Q, T, a, de, karasu, kuroari_, p, slot) { return karasu >= 0 && kuroari_ >= 0 ? prisao(Q, T, { a, de, karasu, kuroari: kuroari_, p, slot }) : braco(Q, T, a, p, slot); }
/* O ninja caiu lá dentro: a carta só se desfaz quando a Kuroari se abre. */
function segurar(p, slot, cai) { const o = atual; if (!o || o.fim || o.p !== p || o.slot !== slot || o.ms > SOLTA) return false; o.cai = cai; return true; }
/* Depois de a mesa mudar: a carta nova continua lá dentro até ela se abrir, e a jogada seguinte espera. */
function contar(T) { const o = atual; if (!o || o.fim || o.T.M !== T.M) return null; vestir(o, .35, 0); apagar(o, 1); return Promise.race([o.acabou, T.pausa(FIM - GOLPE + 200)]); }
function limpar() { if (atual) { atual.cai = null; soltar(atual); } }
return { get invoca() { return tem(papel) && !!window.CLONES && CLONES.pronta; }, get pronta() { return tem(kuroari) && tem(partes) && !!window.FIOS; }, invocar, kuroHigi, segurar, contar, limpar };
})();
