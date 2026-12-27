/* Caixão de Areia do Gaara: a areia corre até o ninja, sobe em faixas e fecha um casulo em volta da carta.
   Na paralisia, o casulo se abre e a areia fica só em volta da carta, por trás dela, até a paralisia acabar.
   No Funeral de Areia, o casulo é esmagado e estoura junto com o dano. Só visual: não muda regra nenhuma.
   A folha imagens/efeitos/caixao-de-areia.webp tem 16 quadros, em 4 colunas de 352 px: 1 a 10 sobem, 11 e 12 esmagam, 13 a 16 estouram.
   Para não saltar de um quadro ao outro, os dois são esticados até a mesma medida enquanto um se funde no outro.
   A mesa é refeita a cada jogada, então as telas são guardadas e presas de novo, como as do Círculo da Maldição. */
window.CAIXAO_DE_AREIA = (() => {
'use strict';
const LADO = 352, MEIO = LADO / 2, ALTURA = 250, BASE = MEIO + ALTURA / 2;   // na folha: lado do quadro, altura do casulo fechado e linha do chão
const COBRE = 1.26, APERTA = .8;                                 // altura do casulo em relação à carta; quanto a carta encolhe lá dentro
const RESTO = 4, RESTO_ALTO = 1.02, RESTO_LARGO = 1.42;          // a areia que fica: quadro, altura e largura em relação à carta
/* Medida do desenho em cada quadro, da largura e da altura, para a conta de esticar. */
const LARG = [0, 115, 169, 176, 181, 186, 188, 186, 188, 188, 185, 168, 147], ALT = [0, 65, 121, 176, 217, 227, 236, 244, 246, 249, 250, 240, 227];
/* Ritmo: [quadro, ms até chegar ao seguinte]. O último é o que fica. */
const CORRE = 230;                                               // a areia sai do Gaara antes de o casulo começar
const PRENDE = [[1, 85], [2, 85], [3, 80], [4, 75], [5, 75], [6, 80], [7, 80], [8, 80], [9, 90], [10, 200]];
const ESMAGA = [[1, 50], [2, 50], [3, 50], [4, 45], [5, 45], [6, 45], [7, 45], [8, 50], [9, 60], [10, 170], [11, 150], [12, 90]];
const ABRE = [[10, 70], [9, 60], [8, 70], [7, 70], [6, 75], [5, 80], [4, 200]];
const ESTOURO = [[13, 95, .94, 1.08], [14, 150, .82, 1.12], [15, 230, .96, 1.22], [16, 260, 1, 1.1]];   // quadro, ms, tamanho no começo e no fim
const LIMITE = 5000;                                             // nunca fica preso na mesa
const folha = new Image(); folha.src = 'imagens/efeitos/caixao-de-areia.webp?v=1';
const pronta = () => folha.complete && folha.naturalWidth > 0;
const limita = v => Math.max(0, Math.min(1, v)), suave = k => k * k * (3 - 2 * k), entre = (a, b, k) => a + (b - a) * k;
const soma = l => l.reduce((t, q) => t + q[1], 0);
const AREIA = ['#e8cd94', '#c99a55', '#a3763c', '#f1ddb0'];

/* Desenha o quadro n esticado em torno do ponto (MEIO, y). */
function quadro(x, n, alfa, sx = 1, sy = 1, y = BASE) {
  if (alfa <= 0) return; const e = x.canvas.width / LADO, i = n - 1; x.globalAlpha = Math.min(1, alfa);
  x.setTransform(e * sx, 0, 0, e * sy, MEIO * e * (1 - sx), y * e * (1 - sy)); x.drawImage(folha, i % 4 * LADO, Math.floor(i / 4) * LADO, LADO, LADO, 0, 0, LADO, LADO);
}
const apagar = x => { x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.clearRect(0, 0, x.canvas.width, x.canvas.height); };
/* Toca a lista: o próximo entra por cima, e o anterior só some depois, os dois na mesma medida. */
function tocar(x, lista, ms) {
  let i = 0; while (i < lista.length - 1 && ms >= lista[i][1]) ms -= lista[i++][1];
  const n = lista[i][0], prox = lista[i + 1] && lista[i + 1][0], f = limita(ms / lista[i][1]), y = n > 9 && prox > 10 ? MEIO : BASE;
  if (!prox) { quadro(x, n, 1, 1, 1, y); return; }
  const l = entre(LARG[n], LARG[prox], f), a = entre(ALT[n], ALT[prox], f), nasce = n === 1 ? limita(f * 2.5) : 1;
  quadro(x, n, nasce * (1 - limita((f - .65) / .35)), l / LARG[n], a / ALT[n], y); quadro(x, prox, limita(f / .65), l / LARG[prox], a / ALT[prox], y);
}
function tocarEstouro(x, ms) {                                   // os pedaços continuam se abrindo de um quadro para o outro
  let t = 0; quadro(x, 12, 1 - ms / 70, 1 + ms / 700, 1 + ms / 700, MEIO); ESTOURO.forEach(([n, d, de, ate], i) => {
    const antes = i ? 45 : 0, k = (ms - t + antes) / (d + antes + 70); t += d; if (k < 0 || k >= 1) return;
    const s = entre(de, ate, 1 - (1 - k) ** 2); quadro(x, n, (i ? limita(k * 5) : 1) * (1 - limita((k - .55) / .45)), s, s, MEIO);
  });
}

// ---------- o casulo ----------
const casulos = new Set();
/* achar devolve o lugar da carta, que muda de elemento quando a mesa é refeita. */
function criar(T, p, slot, funeral) {
  const tela = document.createElement('canvas'), x = tela.getContext('2d'); tela.className = 'caixaoFrente'; tela.setAttribute('aria-hidden', 'true');
  const a = { p, slot, funeral, fase: 'fecha', ms: 0, carta: null, lugar: null }; let antes = performance.now(), avisar = null, terminar = null;
  a.fechou = new Promise(r => { avisar = r; }); a.acabou = new Promise(r => { terminar = r; });
  const lista = funeral ? ESMAGA : PRENDE, total = soma(lista), fecha = total - (funeral ? 410 : 200), abre = soma(ABRE), estoura = soma(ESTOURO);
  const vestir = (tam, alfa) => { const c = a.lugar && a.lugar.querySelector('.carta'); if (a.carta && a.carta !== c) a.carta.style.scale = a.carta.style.opacity = ''; a.carta = c; if (c) { c.style.scale = tam === 1 ? '' : tam; c.style.opacity = alfa === 1 ? '' : alfa; } };
  a.prender = () => {
    const l = T.lugar(p, slot); if (!l) { a.tirar(); return; } if (a.lugar === l && tela.parentNode === l) return; a.lugar = l;
    const h = l.offsetHeight, w = h * COBRE / ALTURA * LADO, d = Math.min(2, devicePixelRatio || 1);
    if (!tela.style.width) tela.width = tela.height = Math.min(LADO * 1.5, Math.round(w * d));
    tela.style.cssText = `width:${w}px;height:${w}px;left:${l.offsetWidth / 2 - w / 2}px;top:${h / 2 - w / 2}px`; l.append(tela); l.style.zIndex = 8; pintar();
  };
  a.tirar = () => { if (!casulos.delete(a)) return; clearTimeout(a.fim); vestir(1, 1); tela.remove(); if (a.lugar) a.lugar.style.zIndex = ''; avisar(); terminar(); };
  /* A mesa já mudou: abre e deixa a areia em volta, ou estoura. */
  a.soltar = () => { if (a.fase === 'fecha') { a.fase = funeral ? 'estoura' : 'abre'; a.ms = 0; pintar(); } return a.acabou; };
  a.resto = () => a.fase === 'abre' ? limita((a.ms - abre * .45) / (abre * .4)) : 0;   // quanto da areia que fica já aparece
  function pintar() {
    apagar(x); const { ms } = a;
    if (a.fase === 'fecha') {
      const k = suave(limita(ms / fecha)), s = ms > fecha ? limita((ms - fecha) / (total - fecha)) : 0, treme = funeral && s ? Math.sin(ms * .09) * 3.5 * s : 0;
      tela.style.translate = `${treme}px 0`; vestir(entre(1, APERTA, k), ms >= fecha ? 0 : 1); tocar(x, lista, ms);
      if (!funeral && s) { apagar(x); const q = 1 - .035 * Math.sin(s * Math.PI); quadro(x, 10, 1, q, q, MEIO); }   // o aperto, já fechado
    } else if (a.fase === 'abre') {
      const k = limita(ms / abre); vestir(entre(APERTA, 1, suave(limita(k * 1.6))), 1); tocar(x, ABRE, ms); tela.style.translate = `0 ${6 * k}px`; tela.style.opacity = 1 - limita((k - .62) / .38);
    } else { tela.style.translate = ''; vestir(1, limita((ms - 60) / 160)); tocarEstouro(x, ms); }
  }
  function passo(agora) {
    if (!casulos.has(a)) return; a.ms += Math.min(50, Math.max(0, agora - antes)) * T.vel; antes = agora;
    try {
      if (a.fase === 'fecha') { if (a.ms >= total) { a.ms = total; avisar(); } } else if (a.ms >= (a.fase === 'abre' ? abre : estoura)) { a.fase = 'fim'; mostrarResto(a); a.tirar(); return; }
      pintar(); mostrarResto(a);
    } catch (_) { a.tirar(); return; }
    requestAnimationFrame(passo);
  }
  a.fim = setTimeout(a.tirar, LIMITE); a.espera = total; casulos.add(a); a.prender(); requestAnimationFrame(passo); return a;
}
/* A areia corre do Gaara até o ninja, junto do chão, e o casulo se fecha. Termina quando a mesa já pode mudar. Q é o pincel de js/efeitos.js. */
async function lancar(Q, T, origem, p, slot, funeral) {
  const minha = T.M, l = T.lugar(p, slot); if (!l) return; const A = T.centro(origem), B = T.centro(l), pe = B.y + B.h * .42, dx = B.x - A.x, dy = pe - A.y;
  Q.correr(CORRE + 260, k => {
    for (let i = 0; i < 6; i++) { const q = limita(k * 1.25 - Q.rnd(0, .22)), onda = Math.sin(q * 9 + i) * 11 * (1 - q); if (q > 0 && q < 1) Q.solta({ x: A.x + dx * q + onda + Q.rnd(-7, 7), y: A.y + dy * q + Q.rnd(-7, 7), vx: dx * .5, vy: dy * .5, freio: 2, vida: Q.rnd(.2, .42), tam: Q.rnd(2.5, 6), cor: Q.um(AREIA), forma: 'grao', vg: Q.rnd(-6, 6) }); }
  });
  await T.pausa(CORRE); if (T.M !== minha || !T.lugar(p, slot)) return;
  const a = criar(T, p, slot, funeral); await Promise.race([a.fechou, T.pausa(a.espera + 500)]);
}
const achar = (p, slot) => [...casulos].find(a => a.p === p && a.slot === slot);
/* O ninja caiu no Funeral: os pedaços da carta saem de dentro do estouro, em vez de a carta aparecer inteira outra vez. */
function despedacar(Q, p, slot, k) {
  const a = achar(p, slot); if (!a || !a.funeral) return false; const cx = 6, cy = 8, w = k.w / cx, h = k.h / cy;
  for (let i = 0; i < cx; i++) for (let j = 0; j < cy; j++) {
    const X = (i + .5 - cx / 2) * w * APERTA, Y = (j + .5 - cy / 2) * h * APERTA, g = Math.atan2(Y, X), v = Q.rnd(90, 330);
    Q.solta({ forma: 'pedaco', img: k.img, sx: i * w * 1.5, sy: j * h * 1.5, sw: w * 1.5, sh: h * 1.5, w: w * APERTA, h: h * APERTA, x: k.x + X, y: k.y + Y, firme: true, atraso: 0, vida: Q.rnd(.4, .75), quente: .45, corQuente: '#c99a55', vx: Math.cos(g) * v, vy: Math.sin(g) * v - 50, freio: 1.2, g: 420, vg: Q.rnd(-9, 9) });
  }
  return true;
}
/* Depois de a mesa mudar. Termina quando a areia baixa. */
function contar(Q, T) {
  return Promise.all([...casulos].map(a => {
    const l = T.lugar(a.p, a.slot), c = l && T.centro(l);
    if (c && a.funeral) for (let i = 0; i < 46; i++) { const g = Q.rnd(0, 6.28), v = Q.rnd(80, 380); Q.solta({ x: c.x, y: c.y, vx: Math.cos(g) * v, vy: Math.sin(g) * v - 60, freio: 1.6, g: 420, vida: Q.rnd(.4, .9), tam: Q.rnd(2, 6), cor: Q.um(AREIA), forma: 'grao', vg: Q.rnd(-8, 8), firme: true }); }
    else if (c) for (let i = 0; i < 40; i++) { const lado = Q.rnd(-1, 1); Q.solta({ x: c.x + lado * c.w * .62, y: c.y + Q.rnd(-c.h * .5, c.h * .3), vx: lado * 40, vy: Q.rnd(0, 40), g: 380, vida: Q.rnd(.3, .6), atraso: Q.rnd(0, .4), tam: Q.rnd(2, 5), cor: Q.um(AREIA), forma: 'grao', firme: true }); }
    return Promise.race([a.soltar(), T.pausa(LIMITE)]);
  }));
}

// ---------- a areia que fica ----------
const restos = new Map(); let ultima = null, partida = null;
/* Preso pelo Caixão até a paralisia acabar: o motor guarda em caixao o turno do Gaara em que ele prendeu. */
const presoAqui = (G, n) => !!n.par && n.caixao !== undefined && n.caixao === G.j[1 - n.dono].turnos;
function criarResto() {
  const t = document.createElement('canvas'), x = t.getContext('2d'); t.width = t.height = LADO; t.className = 'caixaoResto'; t.setAttribute('aria-hidden', 'true'); quadro(x, RESTO, 1); return t;
}
function mostrarResto(a) { const l = a.lugar, r = l && [...restos.values()].find(q => q.p === a.p && q.slot === a.slot); if (r) r.tela.style.opacity = a.fase === 'fim' ? '' : a.resto(); }
/* Chamada por js/efeitos.js a cada redesenho. */
function mesa(T, calmo) {
  const G = T.G; if (!pronta() || !G) { ultima = [T, calmo]; return; }
  if (partida !== T.M) { limpar(); partida = T.M; } ultima = [T, calmo];
  if (calmo) [...casulos].forEach(a => a.tirar()); else casulos.forEach(a => a.prender());
  const agora = new Set();
  G.j.forEach((P, p) => P.frente.forEach((n, s) => {
    if (!n || !presoAqui(G, n)) return; const l = T.lugar(p, s); if (!l) return; agora.add(n.uid);
    let r = restos.get(n.uid); if (!r) restos.set(n.uid, r = { tela: criarResto() }); r.p = p; r.slot = s;
    const alto = l.offsetHeight * RESTO_ALTO / ALT[RESTO] * LADO, largo = l.offsetWidth * RESTO_LARGO / LARG[RESTO] * LADO, e = alto / LADO;
    r.tela.style.cssText = `width:${largo}px;height:${alto}px;left:${l.offsetWidth / 2 - largo / 2}px;top:${l.offsetHeight * 1.05 - BASE * e}px`;
    l.prepend(r.tela); l.classList.add('naAreia'); const a = achar(p, s); if (a) mostrarResto(a);
  }));
  for (const [uid, r] of restos) if (!agora.has(uid)) {         // a paralisia acabou, ou ele saiu de campo
    restos.delete(uid); const l = T.lugar(r.p, r.slot); if (calmo || !l || document.hidden || !l.querySelector('.carta')) { r.tela.remove(); continue; }
    l.prepend(r.tela); r.tela.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(6%) scaleY(.45)' }], { duration: 520, easing: 'ease-in', fill: 'forwards' }); const t = r.tela; setTimeout(() => t.remove(), 560);
  }
}
function limpar() { [...casulos].forEach(a => a.tirar()); restos.forEach(r => r.tela.remove()); restos.clear(); partida = ultima = null; }
addEventListener('resize', () => { if (ultima && restos.size) mesa(...ultima); });
folha.decode().then(() => { if (ultima) mesa(...ultima); }).catch(() => { /* ficam as partículas de areia e os raios da paralisia */ });
return { lancar, contar, despedacar, mesa, limpar, get pronta() { return pronta(); } };
})();
