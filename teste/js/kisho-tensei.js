/* Kishō Tensei, da Chiyo. As mãos de chakra se fecham sobre o ninja sacrificado e juntam a vida dele em uma esfera, que fica no lugar dele
   enquanto o jogador escolhe quem volta. Depois ela atravessa a mesa e ergue o ninja, na luz de js/rinne-tensei.js pintada de azul.
   Só visual: não muda regra nenhuma. O motor avisa com os eventos vida, revive e semVolta.
   Folhas em imagens/efeitos/: kisho-maos.webp, 4 x 2 quadros de 384 px (0 faíscas, 1 nascendo, 2 mãos, 3 a 5 com fios, 6 e 7 se desfazendo);
   kisho-esfera.webp. Sem elas, a mesa muda como antes. */
window.KISHO_TENSEI = (() => {
'use strict';
const L = 384, NOME = 'Kishō Tensei', BOLA = .53;              // BOLA: quanto da imagem a esfera ocupa
const FECHA = 760, SUGA = 1620, TOTAL = 2080, VOA = 780, CAI = 420;   // em ms. FECHA: as mãos chegam; SUGA: a esfera está cheia; TOTAL: as mãos sumiram
const AZUIS = ['#f2fcff', '#a8e6ff', '#4fb8f0', '#2380c8'], TOM = { cores: AZUIS, halo: '#2a8fd0', anel: '#a8e6ff', fundo: '#020a14' };
const limita = v => Math.max(0, Math.min(1, v)), suave = v => { const k = limita(v); return k * k * (3 - 2 * k); };
let maos = null, bolaDeVida = null, solta1 = null;             // solta1: a esfera à espera { e: elemento, M, p, slot, turno, tam }
addEventListener('load', () => setTimeout(() => {
  const abrir = n => { const i = new Image(); i.src = `imagens/efeitos/kisho-${n}.webp?v=1`; return i.decode().then(() => i); };
  Promise.all(['maos', 'esfera'].map(abrir)).then(([m, e]) => { maos = m; bolaDeVida = e; }, () => { /* fica o efeito comum */ });
}, 1900));
/* As folhas do Nagato em azul, feitas só na primeira vez que a Chiyo usa a habilidade. */
function pintar() {
  if (TOM.luz || !window.RINNE_TENSEI || !RINNE_TENSEI.pronta) return;
  for (const n of ['luz', 'alma']) {
    const i = RINNE_TENSEI.folha(n), c = document.createElement('canvas'), x = c.getContext('2d'); c.width = i.naturalWidth; c.height = i.naturalHeight;
    x.drawImage(i, 0, 0); x.globalCompositeOperation = 'hue'; x.fillStyle = '#2aa0f0'; x.fillRect(0, 0, c.width, c.height); x.globalCompositeOperation = 'destination-in'; x.drawImage(i, 0, 0); TOM[n] = c;
  }
}
/* As duas metades de um quadro, cada mão com a sua distância do meio. */
function mao(x, q, cx, cy, S, longe, alfa) {
  if (alfa <= .01) return; const sx = q % 4 * L, sy = Math.floor(q / 4) * L; x.globalCompositeOperation = 'source-over'; x.globalAlpha = Math.min(1, alfa);
  x.drawImage(maos, sx, sy, L / 2, L, cx - S / 2 - longe, cy - S / 2, S / 2, S); x.drawImage(maos, sx + L / 2, sy, L / 2, L, cx + longe, cy - S / 2, S / 2, S);
}
function esfera(Q, cx, cy, d, giro, alfa) {
  if (alfa <= .01 || d < 1) return; const { x, bola } = Q, t = d / BOLA, r = d * 1.15; x.globalCompositeOperation = 'lighter'; x.globalAlpha = .5 * alfa; x.drawImage(bola('#2a8fd0'), cx - r, cy - r, r * 2, r * 2);
  x.save(); x.translate(cx, cy); x.rotate(giro); x.globalCompositeOperation = 'source-over'; x.globalAlpha = alfa; x.drawImage(bolaDeVida, -t / 2, -t / 2, t, t); x.restore();
}
const tamanho = (c, dela) => c.w * (dela ? .86 : .66);
/* Enquanto o jogador pensa, a esfera é um elemento parado no lugar do sacrificado, abaixo dos painéis. */
function pousarEsfera(T, p, slot, dela) {
  tirar(); const l = T.lugar(p, slot); if (!l) return; const c = T.centro(l), d = tamanho(c, dela), t = d / BOLA, e = document.createElement('canvas'); e.width = e.height = 320; e.getContext('2d').drawImage(bolaDeVida, 0, 0); e.setAttribute('aria-hidden', 'true');
  e.style.cssText = `position:fixed;z-index:8;pointer-events:none;width:${t}px;height:${t}px;left:${c.x - t / 2}px;top:${c.y - t / 2}px`; document.getElementById('efeitos').before(e);
  e.animate([{ transform: 'none', filter: 'brightness(1)' }, { transform: 'translateY(-5%) scale(1.06)', filter: 'brightness(1.25)' }], { duration: 900, direction: 'alternate', iterations: Infinity, easing: 'ease-in-out' });
  solta1 = { e, M: T.M, p, slot, dela, turno: T.G.turno };
}
function tirar() { if (solta1) solta1.e.remove(); solta1 = null; }
/* A cada redesenho: acompanha a mesa e nunca sobra depois da jogada. */
function mesa(T, parado) {
  const s = solta1; if (!s) return; const l = !parado && T.M === s.M && !T.G.fim && T.G.turno === s.turno && T.lugar(s.p, s.slot); if (!l) { tirar(); return; }
  const c = T.centro(l), t = parseFloat(s.e.style.width); s.e.style.left = c.x - t / 2 + 'px'; s.e.style.top = c.y - t / 2 + 'px';
}
/* Antes de a mesa mudar: v é o evento vida. */
async function antes(Q, T, novos, rotular) {
  const v = maos && novos.find(e => e.t === 'vida'), l = v && T.lugar(v.p, v.slot); if (!l) return; pintar(); tirar();
  const { x, rnd, solta, um } = Q, minha = T.M, c = T.centro(l), dela = v.slot === v.de, S = c.h * 2.15, D = tamanho(c, dela), carta = l.querySelector('.carta'), vel = T.vel || 1, chiyo = T.lugar(v.p, v.de); rotular(NOME, chiyo || l);
  if (chiyo && !dela) chiyo.animate([{ filter: 'none' }, { filter: 'brightness(1.6) drop-shadow(0 0 10px #4fb8f0)', offset: .4 }, { filter: 'none' }], { duration: 1300 / vel });
  if (carta) carta.animate([{ filter: 'none', transform: 'none' }, { filter: 'none', transform: 'none', offset: .3 }, { filter: 'brightness(1.4) saturate(.6)', transform: 'scale(1.03)', offset: .4 }, { filter: 'brightness(.4) saturate(0)', transform: 'scale(.96)', offset: .8 }, { filter: 'brightness(.4) saturate(0)', transform: 'scale(.96)' }], { duration: (TOTAL + 300) / vel });
  await Q.correr(TOTAL, (k, dt) => {
    if (T.M !== minha) return; const ms = k * TOTAL, chega = suave((ms - 260) / (FECHA - 260)), some = suave((ms - SUGA) / (TOTAL - SUGA)), longe = S * (.17 * (1 - chega) - .012 * Math.sin(ms / 130) * chega + .07 * some), cy = c.y - c.h * .02;
    x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1; x.fillStyle = `rgba(2,8,16,${.45 * suave(ms / 300) * (1 - some)})`; x.fillRect(0, 0, innerWidth, innerHeight);
    // as mãos: faíscas, nascem, firmes; os fios dos dedos repetem de 3 a 5 e, no fim, elas se desfazem
    mao(x, 0, c.x, cy, S, longe, suave(ms / 120) * (1 - suave((ms - 200) / 140))); mao(x, 1, c.x, cy, S, longe, suave((ms - 90) / 150) * (1 - suave((ms - 330) / 120)));
    const firme = suave((ms - 230) / 150) * (1 - suave((some - .12) / .3)), fios = suave((ms - 520) / 200), z = ms / 120 % 3, i = Math.floor(z), f = z - i; mao(x, 2, c.x, cy, S, longe, firme * (1 - .85 * fios)); mao(x, 3 + i, c.x, cy, S, longe, firme * fios * (1 - f * f)); mao(x, 3 + (i + 1) % 3, c.x, cy, S, longe, firme * fios * (1 - (1 - f) ** 2));
    mao(x, 6, c.x, cy, S, longe, suave(some / .22) * (1 - suave((some - .4) / .3))); mao(x, 7, c.x, cy, S, longe * 1.2, suave((some - .35) / .25) * (1 - suave((some - .7) / .3)));
    const g = suave((ms - FECHA + 60) / (SUGA - FECHA + 60)), pulsa = 1 + .05 * Math.sin(ms / 70) * g; if (g > 0) esfera(Q, c.x, c.y, D * (.12 + .88 * g) * pulsa, ms / 900 * (1 - some), suave(g * 6));
    if (ms > FECHA - 100 && ms < SUGA && rnd(0, 1) < dt * 90) { const a = rnd(0, 6.28), px = Math.cos(a) * c.w * rnd(.4, .62), py = Math.sin(a) * c.h * rnd(.4, .6); solta({ x: c.x + px, y: c.y + py, vx: -px * 2.3, vy: -py * 2.3, vida: .42, tam: rnd(2.5, 6), cor: um(AZUIS), luz: 1 }); }   // a vida sai da carta para a esfera
  });
  if (T.M === minha) { if (navigator.vibrate) try { navigator.vibrate(25); } catch (e) { /* aparelho sem vibração */ } pousarEsfera(T, v.p, v.slot, dela); }
}
/* A carta sem vida se desfaz em luz azul. k: a cópia da carta, de js/efeitos.js. */
function apagar(Q, k) {
  const e = k.img; e.style.cssText = `position:fixed;z-index:7;pointer-events:none;left:${k.x - k.w / 2}px;top:${k.y - k.h / 2}px;width:${k.w}px;height:${k.h}px`; document.getElementById('efeitos').before(e);   // atrás da esfera
  e.animate([{ opacity: 1, transform: 'scale(.96)', filter: 'brightness(.4) saturate(0)' }, { opacity: 0, transform: 'translateY(6%) scale(.9)', filter: 'brightness(.8) saturate(0)' }], { duration: 620, easing: 'ease-in', fill: 'forwards' }).onfinish = () => e.remove();
  for (let i = 0; i < 30; i++) Q.solta({ x: k.x + Q.rnd(-.5, .5) * k.w, y: k.y + Q.rnd(-.5, .5) * k.h, vx: Q.rnd(-14, 14), vy: -Q.rnd(20, 90), vida: Q.rnd(.4, .9), atraso: Q.rnd(0, .4), tam: Q.rnd(2, 5), cor: Q.um(AZUIS), luz: 1 });
}
const volta = novos => novos.find(e => e.t === 'revive' && e.por === NOME);
/* Depois de a mesa mudar: a esfera vai até quem volta e o ergue. */
function contar(Q, T, novos) {
  const s = solta1, r = volta(novos), l = r && T.lugar(r.p, r.slot), { x, solta, rnd, um } = Q;
  if (!l || !maos || !window.RINNE_TENSEI || !RINNE_TENSEI.pronta) {   // ninguém voltou: a vida se perde no ar
    if (s && (r || novos.some(e => e.t === 'semVolta' && e.por === NOME))) { const o = s.e.getBoundingClientRect(); for (let i = 0; i < 26; i++) { const a = rnd(0, 6.28), v = rnd(30, 150); solta({ x: o.left + o.width / 2, y: o.top + o.height / 2, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 30, freio: 1.6, vida: rnd(.4, 1), tam: rnd(2, 6), cor: um(AZUIS), luz: 1 }); } tirar(); }
    return null;
  }
  pintar(); const minha = T.M, c = T.centro(l), de = s && T.lugar(s.p, s.slot), A = de ? T.centro(de) : c, B = { x: c.x, y: c.y + c.h * .4 }, D = tamanho(c, s && s.dela), junto = Math.hypot(A.x - c.x, A.y - c.y) < c.w * .5, dura = junto ? CAI : VOA; let velha = s && s.e; solta1 = null;
  const C = RINNE_TENSEI.caminho(A, B, junto ? -c.h * .2 : c.h * .75), comp = Math.max(c.h * 1.1, Math.min(C.total * .8, c.h * 2.2));
  Q.correr(dura + 420, k => {
    if (velha) { velha.remove(); velha = null; }               // só sai quando a desenhada já ocupa o lugar dela, para não piscar
    if (T.M !== minha) return; const ms = k * (dura + 420), u = limita(ms / dura), frente = C.total * (u * .35 + .65 * u * u), q = C.em(Math.min(C.total, frente));
    if (!junto && ms > 60) { RINNE_TENSEI.alma(x, RINNE_TENSEI.laco(ms, 38), C, C.total * (ms / dura) ** 1.6, comp, c.h * .7, 1, TOM); RINNE_TENSEI.alma(x, RINNE_TENSEI.laco(ms + 500, 45), C, C.total * (ms / dura) ** 1.6 - comp * .08, comp * .85, c.h * .4, .7, TOM); }
    if (u < 1) { esfera(Q, q.x, q.y, D * (1 - .35 * u), ms / 260, 1 - suave((u - .9) / .1)); if (Math.random() < .7) solta({ x: q.x + rnd(-6, 6), y: q.y + rnd(-6, 6), vx: rnd(-30, 30), vy: rnd(-30, 30), vida: rnd(.3, .6), tam: rnd(2, 5), cor: um(AZUIS), luz: 1 }); }
  });
  return RINNE_TENSEI.erguer(Q, T, r.p, r.slot, 'alma', dura - 80, TOM);
}
return { get pronta() { return !!maos; }, antes, contar, mesa, apagar, limpar: tirar, ergue: (novos, p, slot) => { const r = maos && window.RINNE_TENSEI && RINNE_TENSEI.pronta && volta(novos); return !!r && r.p === p && r.slot === slot; }, sacrificado: (novos, s) => !!maos && novos.some(e => e.t === 'vida' && e.p === s.p && e.slot === s.slot) };
})();
