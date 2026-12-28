/* Dez Marionetes, da Chiyo. O pergaminho se desenrola na frente do campo, os dez selos se acendem do meio para as pontas e uma marionete salta
   dele para cada espaço vazio, presa aos fios de chakra dela; a carta aparece na fumaça de js/clones.js. Só visual: não muda regra nenhuma.
   Folhas em imagens/efeitos/: pergaminho-marionetes.webp, 2 x 2 quadros de 512 px (amarrado, cordão solto, aberto, selos vermelhos);
   dez-marionetes.webp, 4 x 4 de 384 px, uma linha por marionete (encolhida, abrindo, combate, pendurada). Sem elas, as cartas pousam. */
window.DEZ_MARIONETES = (() => {
'use strict';
const NOME = 'Dez Marionetes', FICHA = 'ficha-marionete', CHIYO = 'vento-chiyo-ancia-de-suna', P = 512, L = 384;
const X0 = 24, X1 = 488, ROLO = 48, Y0 = 122, Y1 = 390;        // no quadro aberto: as pontas, a largura de cada rolo e a altura do desenho
const SELOS = 1000, PRONTO = 1430, ENTRE = 190, SALTO = 780, FECHA = 380;   // em ms. SELOS: já aberto; PRONTO: a mesa muda; SALTO: do pergaminho ao espaço
const limita = v => Math.max(0, Math.min(1, v)), suave = v => { const k = limita(v); return k * k * (3 - 2 * k); }, passa = k => 1 + 2.2 * Math.pow(limita(k) - 1, 3) + 1.2 * Math.pow(limita(k) - 1, 2);
let papel = null, bonecas = null, esperando = null, cena = null;   // esperando: quem usou a magia e ainda aguarda a resposta do rival; cena: o pergaminho aberto
addEventListener('load', () => setTimeout(() => {
  const abrir = n => { const i = new Image(); i.src = `imagens/efeitos/${n}.webp?v=1`; return i.decode().then(() => i); };
  Promise.all(['pergaminho-marionetes', 'dez-marionetes'].map(abrir)).then(([a, b]) => { papel = a; bonecas = b; }, () => { /* as cartas pousam */ });
}, 2000));
/* O pergaminho com o meio em cx, cy. e: px por ponto da folha; abre: 0 fechado, 1 todo aberto; aceso: 0 a 1, os selos do meio para as pontas. */
function pergaminho(x, cx, cy, e, abre, aceso, alfa) {
  if (alfa <= .01) return; const alto = (Y1 - Y0) * e, topo = cy - alto / 2, meia = ((X1 - X0) / 2 - ROLO) * abre, rolo = ROLO * e, larg = meia * e; x.globalCompositeOperation = 'source-over'; x.globalAlpha = alfa;
  const faixa = (q, a, b) => { if (b - a > .5) x.drawImage(papel, q % 2 * P + a, Math.floor(q / 2) * P + Y0, b - a, Y1 - Y0, cx + (a - P / 2) * e, topo, (b - a) * e, alto); };
  faixa(2, P / 2 - meia - 1, P / 2 + meia + 1); const luz = meia * limita(aceso); if (luz > 1) faixa(3, P / 2 - luz, P / 2 + luz);
  x.drawImage(papel, X0, P + Y0, ROLO, Y1 - Y0, cx - larg - rolo, topo, rolo, alto); x.drawImage(papel, X1 - ROLO, P + Y0, ROLO, Y1 - Y0, cx + larg, topo, rolo, alto);
}
function boneca(x, q, linha, cx, cy, t, giro, alfa, vira) { if (alfa <= .01) return; x.save(); x.translate(cx, cy); x.rotate(giro); if (vira) x.scale(-1, 1); x.globalCompositeOperation = 'source-over'; x.globalAlpha = Math.min(1, alfa); x.drawImage(bonecas, q * L, linha * L, L, L, -t / 2, -t / 2, t, t); x.restore(); }
/* s: { c, A, i }: o espaço, de onde sai e qual marionete; u: 0 a 1. */
function saltar(Q, s, ms) {
  const { x, bola } = Q, u = limita(ms / SALTO), c = s.c, v = 1 - (1 - u) ** 1.7, sobe = Math.sin(Math.PI * Math.min(1, u * 1.08)) * c.h * .85, px = s.A.x + (c.x - s.A.x) * v, py = s.A.y + (c.y - s.A.y) * v - sobe, lado = c.x < s.A.x ? -1 : 1, some = 1 - suave((ms - SALTO - 110) / 90);
  const t = c.h * (.55 + 1.35 * suave(u / .45) - .3 * suave((u - .7) / .3)), POSE = [0, .24, .46, .8]; let i = 3; while (u < POSE[i]) i--; const f = i ? suave((u - POSE[i]) / .07) : 1, giro = lado * (i < 2 ? (1 - u / .46) * -1.6 : .22 * Math.sin((u - .46) * 5) * (1 - suave((u - .75) / .2)));
  const b = c.w * .5 * suave(u); x.globalCompositeOperation = 'source-over'; x.globalAlpha = .4 * suave((u - .4) / .5) * some; x.drawImage(bola('#000000'), c.x - b, c.y + c.h * .42 - b * .3, b * 2, b * .6);   // a sombra no chão
  const fios = window.FIOS && s.mao && u > .2 ? { ms: ms + s.i * 90, cresce: suave((u - .2) / .24), frouxo: .7 * (1 - suave((u - .5) / .35)), brilho: suave((u - .72) / .2), alfa: some, grossura: 1.1 } : null;
  if (f < 1) boneca(x, i - 1, s.i % 4, px, py, t, giro, some * Math.min(1, (1 - f) * 2.2), lado < 0); boneca(x, i, s.i % 4, px, py, t, giro, some * suave(u * 9) * Math.min(1, f * 1.8), lado < 0);
  if (fios) FIOS.feixe(Q, s.mao, FIOS.pontas(s.mao, { x: px, y: py - t * .12, w: t * .62, h: t * .3 }, .9), fios);   // js/fios-de-chakra.js: a Chiyo as segura no ar até pousarem
}
/* As marionetes que esta jogada criou. Se o rival ainda pode responder, elas vêm em outra leva de eventos. */
function criadas(T, novos) {
  const k = novos.findIndex(e => e.t === 'usa' && e.nome === NOME), p = k >= 0 ? novos[k].p : esperando && esperando.M === T.M && esperando.turno === T.G.turno ? esperando.p : -1; if (p < 0) return null;
  const l = novos.slice(Math.max(0, k)).filter(e => e.t === 'entra' && e.p === p && T.G.j[p].frente[e.slot] && T.G.j[p].frente[e.slot].id === FICHA); return { p, l };
}
/* Antes de a mesa mudar: termina quando os selos estão acesos; o pergaminho segue na tela até a última saltar. */
async function antes(Q, T, novos, rotular) {
  if (!papel) return; const r = criadas(T, novos); if (!r) return; if (!r.l.length) { esperando = { M: T.M, p: r.p, turno: T.G.turno }; return; } esperando = null;
  const meio = T.lugar(r.p, 2), ponta = T.lugar(r.p, 0); if (!meio || !ponta) return; const { x, solta, rnd, um } = Q, minha = T.M, vel = T.vel || 1, c = T.centro(meio), outro = T.lugar(1 - r.p, 2), sinal = outro && T.centro(outro).y < c.y ? -1 : 1;
  const W = Math.min(innerWidth * .9, Math.abs(c.x - T.centro(ponta).x) * 2 + c.w * .4, innerHeight * .8), e = W / (X1 - X0), O = { x: c.x, y: c.y + sinal * c.h * .32 }, n = r.l.length, SAI = PRONTO + ENTRE * (n - 1) + 260, TUDO = PRONTO + ENTRE * (n - 1) + SALTO + 320, esta = cena = { M: minha, p: r.p, O, saltos: null, t0: 0 }; let abriu = false, fagulhas = 0;
  rotular(NOME, { x: O.x, y: O.y - sinal * (Y1 - Y0) * e * .5 - sinal * 16 }); let livre; const pronto = new Promise(q => { livre = q; });
  const fim = Q.correr(TUDO, k => {
    if (T.M !== minha || cena !== esta) { livre(); return; } const ms = k * TUDO, fecha = suave((ms - SAI) / FECHA), some = suave((ms - SAI - FECHA + 60) / 160);
    x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1; x.fillStyle = `rgba(14,6,8,${.42 * suave(ms / 260) * (1 - fecha)})`; x.fillRect(0, 0, innerWidth, innerHeight);
    const entra = passa(ms / 300), y = O.y + sinal * c.h * .5 * (1 - entra), a = suave(ms / 130) * (1 - some), preso = 1 - suave((ms - 300) / 90), frouxo = suave((ms - 290) / 80) * (1 - suave((ms - 440) / 110)), abre = suave((ms - 430) / (SELOS - 460)) * (1 - fecha);
    const inteiro = (q, b) => { if (b > .01) { x.globalCompositeOperation = 'source-over'; x.globalAlpha = b; x.drawImage(papel, q * P, 0, P, P, O.x - P / 2 * e, y - P / 2 * e, P * e, P * e); } };
    if (ms > 420) pergaminho(x, O.x, y, e, abre, (ms - SELOS) / (PRONTO - SELOS), a); inteiro(0, a * preso); inteiro(1, a * frouxo);
    if (ms > SELOS && ms < PRONTO) while (fagulhas < (ms - SELOS) / (PRONTO - SELOS) * 5) { const d = (fagulhas + .5) * 36 * e; for (const s of [-1, 1]) for (let i = 0; i < 5; i++) solta({ x: O.x + s * d, y, vx: rnd(-60, 60), vy: rnd(-90, 20), vida: rnd(.25, .5), tam: rnd(2, 5), cor: um(['#ff8a70', '#ff4a35', '#ffd0a0']), luz: 1 }); fagulhas++; }
    if (!abriu && ms >= PRONTO) { abriu = true; livre(); if (navigator.vibrate) try { navigator.vibrate(30); } catch (q) { /* aparelho sem vibração */ } }
    if (esta.saltos) esta.saltos.forEach((s, i) => { const t = ms - PRONTO - i * ENTRE; if (t > 0) saltar(Q, s, t); });
  });
  fim.then(() => { if (cena === esta) cena = null; livre(); }); await Promise.race([pronto, T.pausa(PRONTO + 400 / vel)]);
}
/* Depois de a mesa mudar: as cartas esperam escondidas até a marionete delas chegar. */
function contar(Q, T, novos) {
  const s = cena; if (!s || s.saltos || s.M !== T.M) return null; const vel = T.vel || 1, minha = T.M, l = novos.filter(e => entra(T, novos, e));
  const k = T.G.j[s.p].frente.find(n => n && n.id === CHIYO), dela = k && T.lugar(s.p, k.slot), mao = dela && window.FIOS ? FIOS.mao(T.centro(dela)) : null;
  s.saltos = l.map((e, i) => ({ mao, c: T.centro(T.lugar(e.p, e.slot)), A: { x: s.O.x + (i - (l.length - 1) / 2) * 26, y: s.O.y }, i: i + T.G.turno }));
  return Promise.all(l.map((e, i) => {
    const o = T.lugar(e.p, e.slot), carta = o.querySelector('.carta'), at = i * ENTRE + SALTO; if (carta) carta.animate([{ opacity: 0 }, { opacity: 0 }], { duration: at / vel + 30 });
    return T.pausa(at).then(() => { if (T.M !== minha || !o.isConnected) return null; if (window.CLONES && CLONES.pronta) CLONES.surgir(Q, T, o, 0); return T.pausa(420); });
  }));
}
/* Esta carta chega pelo pergaminho? */
function entra(T, novos, e) { return !!cena && cena.M === T.M && e.t === 'entra' && e.p === cena.p && !!T.G.j[e.p].frente[e.slot] && T.G.j[e.p].frente[e.slot].id === FICHA; }
return { get pronta() { return !!papel; }, antes, contar, entra, limpar() { cena = esperando = null; } };
})();
