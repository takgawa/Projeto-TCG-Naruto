/* Habilidades do Nagato. Só visual: não muda regra nenhuma.
   - Rinne Tensei: a luz da vida sobe do chão e ergue o ninja que volta. No início do turno, mais curta.
   - Força Vital: a vida sai do Nagato como um fio de luz e entra no aliado, que brilha enquanto se cura.
   - Sacrifício Final: a estátua surge enorme e engole a vida do Nagato. Depois fica ao fundo, atrás da mesa, enquanto o jogador escolhe,
     e solta uma alma para cada ninja que volta.
   Folhas em imagens/efeitos/: rinne-luz.webp e rinne-alma.webp, 37 quadros (0 a 7 nasce, 8 a 28 repete, 29 a 36 se desfaz);
   rinne-estatua.webp, o corpo; rinne-boca.webp, 9 desenhos do rosto, da boca fechada à aberta. Sem elas, a mesa muda como antes. */
window.RINNE_TENSEI = (() => {
'use strict';
const LW = 250, LH = 400, BASE = 367, AW = 384, AH = 168, PONTA = 327;   // células; a base da luz; a ponta da alma
const E = 640, FX = 155, FY = 295, FW = 330, FH = 345, BOCA = [320, 452];   // a estátua, o lugar do rosto e o meio da boca
const VERDES = ['#eafff2', '#9dffc4', '#4be08a', '#1fa862'], FINAL = 'Sacrifício Final';
const VERDE = { cores: VERDES, halo: '#2fbf74', anel: '#8dffc0', fundo: '#02100a' };   // o tom da luz; js/kisho-tensei.js traz o dela, com as folhas em outra cor
const limita = v => Math.max(0, Math.min(1, v)), suave = v => { const k = limita(v); return k * k * (3 - 2 * k); }, passou = v => { const k = limita(v) - 1; return 1 + 1.9 * k * k * k + .9 * k * k; };
let im = null, chamando = 0, vigia = 0;
addEventListener('load', () => setTimeout(() => {
  const abrir = n => { const i = new Image(); i.src = `imagens/efeitos/rinne-${n}.webp?v=1`; return i.decode().then(() => i); };
  Promise.all(['luz', 'alma', 'estatua', 'boca'].map(abrir)).then(([luz, alma, estatua, boca]) => { im = { luz, alma, estatua, boca }; }, () => { /* fica o efeito comum */ });
}, 1900));

// ---------- desenho ----------
const laco = (ms, passo) => 8 + ms / passo % 21, depoisDe = i => i === 28 ? 8 : Math.min(36, i + 1);
/* O pilar com a base em px, py. v: quadro com fração; o que sai e o que entra somam sempre a mesma luz. */
function luz(x, v, px, py, alto, larg, alfa, tom) {
  if (alfa <= .01) return; const i = Math.floor(v), f = v - i, e = alto / BASE, um = (n, a) => { if (a <= .01) return; x.globalAlpha = alfa * a; x.drawImage((tom && tom.luz) || im.luz, n % 8 * LW, Math.floor(n / 8) * LH, LW, LH, px - LW / 2 * e * larg, py - BASE * e, LW * e * larg, LH * e); };
  x.globalCompositeOperation = 'lighter'; um(i, 1 - f); um(depoisDe(i), f);
}
/* Caminho curvo de A a B, medido em pixels, para a alma se dobrar sobre ele. */
function caminho(A, B, sobe) {
  const cx = (A.x + B.x) / 2, cy = Math.min(A.y, B.y) - sobe, l = [];
  for (let i = 0; i <= 48; i++) { const u = i / 48, w = 1 - u, q = { x: w * w * A.x + 2 * u * w * cx + u * u * B.x, y: w * w * A.y + 2 * u * w * cy + u * u * B.y }, a = l[i - 1]; q.d = a ? a.d + Math.hypot(q.x - a.x, q.y - a.y) : 0; l.push(q); }
  const total = l[48].d || 1;
  return { total, em(d) { let i = 1; while (i < 48 && l[i].d < d) i++; const a = l[i - 1], b = l[i], k = limita((d - a.d) / (b.d - a.d || 1)); return { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k, g: Math.atan2(b.y - a.y, b.x - a.x) }; } };
}
/* A alma, em fatias ao longo do caminho. frente: onde está a ponta; só aparece o que já saiu de A e ainda não entrou em B. */
const FATIAS = 32;
function alma(x, v, C, frente, comp, gross, alfa, tom) {
  const i = Math.floor(v), f = v - i, sw = AW / FATIAS, e = comp / PONTA, beira = Math.min(26, C.total * .12); x.globalCompositeOperation = 'lighter';
  for (let k = 0; k < FATIAS; k++) {
    const d = frente - (PONTA - (k + .5) * sw) * e; if (d <= 0 || d >= C.total) continue;
    const q = C.em(d), a = alfa * limita(d / beira) * limita((C.total - d) / beira); if (a <= .01) continue;
    x.save(); x.translate(q.x, q.y); x.rotate(q.g);
    for (const [n, b] of [[i, 1 - f], [depoisDe(i), f]]) if (b > .01) { x.globalAlpha = a * b; x.drawImage((tom && tom.alma) || im.alma, n % 6 * AW + k * sw, Math.floor(n / 6) * AH, sw, AH, -sw * e / 2 - .3, -gross / 2, sw * e + .6, gross); }
    x.restore();
  }
}
/* A estátua com o meio em cx, cy. boca: 0 fechada, 1 acende, 6 aberta, 7 e 8 a luz no máximo. */
function estatua(x, cx, cy, tam, boca, alfa) {
  if (alfa <= .01) return; const e = tam / E, m = Math.max(0, Math.min(8, boca)), i = Math.floor(m), f = suave((m - i - .25) / .6);
  const rosto = (n, a) => { if (n < 1 || a <= .01) return; n--; x.globalAlpha = alfa * a; x.drawImage(im.boca, n % 3 * FW, Math.floor(n / 3) * FH, FW, FH, cx + (FX - E / 2) * e, cy + (FY - E / 2) * e, FW * e, FH * e); };
  x.globalCompositeOperation = 'source-over'; x.globalAlpha = alfa; x.drawImage(im.estatua, cx - tam / 2, cy - tam / 2, tam, tam); rosto(i, 1); rosto(Math.min(8, i + 1), f);
}
const respira = ms => 6.9 + .9 * Math.sin(ms / 210);           // a boca aberta: a luz de dentro oscila
function lugarDela() {                                         // no meio da mesa, sem o painel do replay
  const m = document.getElementById('mesa'), r = m ? m.getBoundingClientRect() : { left: 0, width: innerWidth }, de = Math.max(0, r.left), w = Math.min(innerWidth, r.left + r.width) - de, tam = Math.min(w * 1.06, innerHeight * .86);
  return { x: de + w / 2, y: innerHeight * .47, tam, boca: { x: de + w / 2 + (BOCA[0] / E - .5) * tam, y: innerHeight * .47 + (BOCA[1] / E - .5) * tam } };
}

// ---------- a estátua ao fundo, atrás da mesa ----------
const fundo = { c: null, alfa: 0, boca: 6, alvo: 0, abre: 6, roda: false, t: 0 };
function pintarFundo(agora) {
  const F = fundo, dt = Math.min(60, Math.max(0, agora - F.t)); F.t = agora;
  const anda = (v, a, ms) => v < a ? Math.min(a, v + dt / ms) : Math.max(a, v - dt / ms); F.alfa = anda(F.alfa, F.alvo, 480); F.boca = anda(F.boca, F.abre, 75);
  if (!F.alvo && !F.alfa) { F.roda = false; if (F.c) F.c.remove(); F.c = null; return; }
  if (!F.c) { F.c = document.createElement('canvas'); F.c.setAttribute('aria-hidden', 'true'); F.c.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:-1'; document.body.append(F.c); }
  const d = Math.min(1.5, devicePixelRatio || 1), W = Math.round(innerWidth * d), H = Math.round(innerHeight * d); if (F.c.width !== W || F.c.height !== H) { F.c.width = W; F.c.height = H; }
  const x = F.c.getContext('2d'), L = lugarDela(), a = suave(F.alfa); x.setTransform(d, 0, 0, d, 0, 0); x.clearRect(0, 0, innerWidth, innerHeight);
  x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1; x.fillStyle = `rgba(3,12,9,${.62 * a})`; x.fillRect(0, 0, innerWidth, innerHeight);
  estatua(x, L.x, L.y, L.tam, F.boca >= 6 && F.abre >= 6 ? respira(agora) : F.boca, a * .92);
  const parada = F.alfa === F.alvo && F.boca === F.abre && !chamando; if (parada) F.roda = false; else requestAnimationFrame(pintarFundo);   // enquanto o jogador pensa, ela fica parada
}
function aoFundo(alvo, abre) { fundo.alvo = alvo; fundo.abre = abre; if (!fundo.roda && (alvo || fundo.alfa)) { fundo.roda = true; fundo.t = performance.now(); requestAnimationFrame(pintarFundo); } }
const escolhendo = T => !!(T.M && T.M.pedido && String(T.M.pedido.txt || '').startsWith(FINAL));
function mesa(T, parado) { if (parado || !im) { aoFundo(0, 0); return; } if (!chamando) aoFundo(escolhendo(T) ? 1 : 0, escolhendo(T) ? 3 : 0); }

// ---------- o ninja que volta ----------
const TEMPO = {                                                // nasce: a luz sobe; carta: quando surge e quanto leva; solta: a luz se desfaz
  cheio: { nasce: 480, carta: 380, sobe: 1450, solta: 1650, fim: 700, alto: 2.15 },
  alma: { nasce: 360, carta: 230, sobe: 1250, solta: 1330, fim: 650, alto: 2.15 },
  curto: { nasce: 280, carta: 190, sobe: 900, solta: 930, fim: 520, alto: 1.7 },
  leve: { nasce: 220, carta: 0, sobe: 0, solta: 560, fim: 480, alto: 1.35 },
};
/* A promessa termina quando a carta pousa; a luz acaba de se desfazer por cima do jogo. */
function erguer(Q, T, p, slot, modo, at, tom = VERDE) {
  const l = T.lugar(p, slot); if (!l) return Promise.resolve(); const t = TEMPO[modo], { x, bola, rnd, solta, um } = Q, minha = T.M, c = T.centro(l), vel = T.vel || 1, pe = c.y + c.h * .56, TOTAL = at + t.solta + t.fim, pousa = at + t.carta + t.sobe;
  if (t.sobe) {
    l.style.zIndex = 20; const claro = (b, s) => `brightness(${b}) saturate(${s})`;
    l.animate([{ opacity: 0, transform: 'translateY(16%) scale(.84)', filter: claro(5, 0) }, { opacity: 1, transform: 'translateY(4%) scale(.94)', filter: claro(4, .1), offset: .24 }, { transform: 'translateY(-19%) scale(1.07)', filter: claro(1.7, .8), offset: .62 }, { transform: 'translateY(-21%) scale(1.07)', filter: claro(1.1, 1), offset: .8, easing: 'cubic-bezier(.5,0,.9,.5)' }, { opacity: 1, transform: 'none', filter: 'none' }], { duration: t.sobe / vel, delay: (at + t.carta) / vel, easing: 'ease-in-out', fill: 'backwards' }).finished.then(() => { l.style.zIndex = ''; }, () => {});
  } else l.animate([{ filter: 'none' }, { filter: 'brightness(1.7)' }, { filter: 'none' }], { duration: 900 / vel, delay: at / vel });
  let livre, pousou = false; const chao = new Promise(r => { livre = r; });
  const tarefa = Q.correr(TOTAL, (k, dt) => {
    if (T.M !== minha) { livre(); return; } const ms = k * TOTAL - at; if (ms <= 0) return;
    const some = suave((ms - t.solta) / t.fim), chega = suave(ms / t.nasce), coberta = t.sobe ? suave((ms - t.carta) / (t.sobe * .5)) : 1, r = c.w * 1.25;
    x.globalCompositeOperation = 'source-over'; x.globalAlpha = .7 * chega * (1 - coberta); if (x.globalAlpha > .01) x.drawImage(bola(tom.fundo), c.x - r, c.y - c.h * 1.15, r * 2, c.h * 2.3);   // escurece o lugar vazio, para a luz aparecer
    x.globalCompositeOperation = 'lighter'; x.globalAlpha = .55 * chega * (1 - some); x.drawImage(bola(tom.halo), c.x - r, pe - c.h * .3, r * 2, c.h * .6);
    luz(x, ms < t.nasce ? ms / t.nasce * 8 : ms < t.solta ? laco(ms - t.nasce, 46) : Math.min(36, 29 + (ms - t.solta) / t.fim * 7), c.x, pe, c.h * t.alto, c.w * 1.5 / (c.h * t.alto * .42), (t.sobe ? 1 - .3 * coberta : .8) * (1 - .5 * some), tom);
    if (rnd(0, 1) < dt * 34 * (1 - some)) solta({ x: c.x + rnd(-.5, .5) * c.w, y: pe - rnd(0, .3) * c.h, vx: rnd(-8, 8), vy: -rnd(70, 190), vida: rnd(.5, 1), tam: rnd(2, 5), cor: um(tom.cores), luz: 1 });
    if (!pousou && ms >= pousa - at) {
      pousou = true; livre(); if (!t.sobe) return;
      solta({ x: c.x, y: pe - c.h * .06, forma: 'anel', tam: c.w * .34, cor: tom.anel, vida: .4 }); if (navigator.vibrate) try { navigator.vibrate(25); } catch (e) { /* aparelho sem vibração */ }
      for (let i = 0; i < 18; i++) { const s = i % 2 ? 1 : -1; solta({ x: c.x + s * rnd(.1, .5) * c.w, y: pe - c.h * .06, vx: s * rnd(40, 190), vy: -rnd(10, 90), freio: 2.6, vida: rnd(.35, .8), tam: rnd(2, 6), cor: um(tom.cores), luz: 1 }); }
    }
  });
  return Promise.race([chao, tarefa]);
}

// ---------- Força Vital ----------
/* Antes de a mesa mudar: a vida sai do Nagato (a) e entra no aliado (b). */
async function forca(Q, T, a, b) {
  const { x, bola, rnd, solta, um } = Q, minha = T.M, A = T.centro(a), B = T.centro(b), vel = T.vel || 1, C = caminho(A, B, Math.max(A.h * 1.35, Math.hypot(B.x - A.x, B.y - A.y) * .3)), comp = Math.max(A.h * 1.5, Math.min(C.total * .85, A.h * 2.6)), SAI = 260, VOA = 1050, TOTAL = SAI + VOA;
  a.animate([{ filter: 'none', transform: 'none' }, { filter: 'brightness(1.5) saturate(.6)', transform: 'scale(1.05)', offset: .2 }, { filter: 'brightness(.5) saturate(.3)', transform: 'scale(.97)', offset: .7 }, { filter: 'none', transform: 'none' }], { duration: (TOTAL + 250) / vel });
  await Q.correr(TOTAL, (k, dt) => {
    if (T.M !== minha) return; const ms = k * TOTAL, u = limita((ms - SAI * .5) / (TOTAL - SAI * .5)), frente = (C.total + comp) * (u * .55 + .45 * suave(u)), brilho = suave(ms / SAI) * (1 - suave((frente - comp) / (C.total * .3))), r = A.w * .95;
    x.globalCompositeOperation = 'lighter'; x.globalAlpha = .6 * brilho; x.drawImage(bola('#2fbf74'), A.x - r, A.y - r, r * 2, r * 2);
    alma(x, laco(ms, 40), C, frente, comp, A.h * .72, 1); alma(x, laco(ms + 420, 47), C, frente - A.h * .12, comp * .9, A.h * .42, .7);
    const nela = limita((frente - C.total) / comp * 2.5); x.globalCompositeOperation = 'lighter'; x.globalAlpha = .75 * suave(nela); if (nela) x.drawImage(bola('#4be08a'), B.x - r, B.y - r, r * 2, r * 2);
    if (rnd(0, 1) < dt * 50 && frente > 0) { const q = C.em(Math.min(C.total, Math.max(0, frente - rnd(0, .7) * comp))); solta({ x: q.x + rnd(-.1, .1) * A.h, y: q.y + rnd(-.1, .1) * A.h, vx: rnd(-20, 20), vy: rnd(-30, 20), vida: rnd(.3, .7), tam: rnd(2, 4), cor: um(VERDES), luz: 1 }); }
  });
}

// ---------- Sacrifício Final ----------
/* Antes de a mesa mudar: ela surge na frente de tudo, abre a boca, engole a vida do Nagato (a) e recua para trás da mesa. */
const SURGE = 760, ABRE = 620, ABERTA = SURGE + ABRE, ENGOLE = ABERTA + 520, RECUA = ENGOLE + 380, FIM = RECUA + 520;
async function invocar(Q, T, a) {
  const { x, bola, rnd, solta, um } = Q, minha = T.M, L = lugarDela(), A = a && T.centro(a), vel = T.vel || 1, C = A && caminho(A, L.boca, L.tam * .06), comp = A && Math.max(A.h * 1.6, Math.min(C.total * .8, L.tam * .5)), SAI = SURGE * .8; let engoliu = false;
  if (a) a.animate([{ filter: 'none' }, { filter: 'brightness(1.9) saturate(.5)', offset: .35 }, { filter: 'brightness(.45) saturate(.1)', offset: .8 }, { filter: 'brightness(.45) saturate(.1)' }], { duration: FIM / vel });
  await Q.correr(FIM, (k, dt) => {
    if (T.M !== minha) return; const ms = k * FIM, sobe = passou(ms / SURGE), sai = suave((ms - RECUA) / (FIM - RECUA)), treme = ms < SURGE ? Math.sin(ms / 17) * 3 * (1 - ms / SURGE) : ms > ENGOLE ? Math.sin(ms / 15) * 5 * (1 - limita((ms - ENGOLE) / 380)) : 0;
    x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1; x.fillStyle = `rgba(3,12,9,${.8 * suave(ms / 380) * (1 - sai)})`; x.fillRect(0, 0, innerWidth, innerHeight);
    const cy = L.y + L.tam * .3 * (1 - sobe), g = L.tam * .62; x.globalCompositeOperation = 'lighter'; x.globalAlpha = .4 * suave(ms / SURGE) * (1 - sai); x.drawImage(bola('#17804a'), L.x - g, cy - g, g * 2, g * 2);   // a luz por trás dela
    const boca = ms < SURGE * .7 ? 0 : ms < ABERTA ? suave((ms - SURGE * .7) / (ABERTA - SURGE * .7)) * 6 : ms < ENGOLE ? 6 : respira(ms) + .3; estatua(x, L.x + treme, cy, L.tam * (.9 + .1 * sobe), boca, suave(ms / 420) * (1 - sai));
    x.globalCompositeOperation = 'source-over'; for (let i = 0; i < 7; i++) { const s = L.tam * .3; x.globalAlpha = .8 * suave(ms / 300) * (1 - sai); x.drawImage(bola('#030c09'), L.x + (i / 6 - .5) * L.tam * .95 - s + Math.sin(ms / 400 + i) * 8, cy + L.tam * .5 - s * .55, s * 2, s * 1.1); }   // a sombra de onde ela sai
    const aberta = suave((ms - SURGE) / ABRE) * (1 - sai), b = L.tam * (.17 + .02 * Math.sin(ms / 70)); x.globalCompositeOperation = 'lighter'; x.globalAlpha = .42 * aberta; x.drawImage(bola('#4be08a'), L.boca.x - b, L.boca.y - b * 1.2, b * 2, b * 2.4);
    if (C) {
      const r = A.w * 1.1, u = limita((ms - SAI) / (ENGOLE + 260 - SAI)), frente = (C.total + comp) * (u * .4 + .6 * u * u); x.globalAlpha = .75 * suave(ms / 300) * (1 - suave((u - .45) / .4)); x.drawImage(bola('#4be08a'), A.x - r, A.y - r, r * 2, r * 2);   // o Nagato, aceso no escuro
      luz(x, laco(ms, 46), A.x, A.y + A.h * .55, A.h * 1.5, 1.05, .8 * suave((ms - 150) / 300) * (1 - suave((u - .35) / .35)));
      if (u > 0) { alma(x, laco(ms, 38), C, frente, comp, L.tam * .17, 1); alma(x, laco(ms + 500, 45), C, frente - comp * .1, comp * .85, L.tam * .1, .8); }
    }
    if (ms > SURGE && ms < RECUA && rnd(0, 1) < dt * 60) { const q = rnd(0, 6.28), d = L.tam * rnd(.2, .5); solta({ x: L.boca.x + Math.cos(q) * d, y: L.boca.y + Math.sin(q) * d, vx: -Math.cos(q) * d * 1.9, vy: -Math.sin(q) * d * 1.9, vida: .5, tam: rnd(2, 5), cor: um(VERDES), luz: 1 }); }   // ela puxa a vida para dentro
    if (!engoliu && ms >= ENGOLE) {
      engoliu = true; for (let i = 0; i < 46; i++) { const q = rnd(0, 6.28), v = rnd(120, 620); solta({ x: L.boca.x, y: L.boca.y, vx: Math.cos(q) * v, vy: Math.sin(q) * v, freio: 2, vida: rnd(.4, 1), tam: rnd(2, 7), cor: um(VERDES), luz: 1 }); }
      solta({ x: L.boca.x, y: L.boca.y, forma: 'anel', tam: L.tam * .24, cor: '#b8ffd6', vida: .55 }); const m = document.getElementById('mesa'); if (m) m.animate([[0, 0], [5, -6], [-5, 5], [4, -3], [-3, 2], [0, 0]].map(([p, q]) => ({ transform: `translate(${p}px,${q}px)` })), { duration: 480 / vel }); if (navigator.vibrate) try { navigator.vibrate([30, 40, 90]); } catch (e) { /* idem */ }
    }
    if (engoliu && ms >= ENGOLE) { const f = 1 - limita((ms - ENGOLE) / 420), s = L.tam * .6; x.globalCompositeOperation = 'lighter'; x.globalAlpha = f * f * .8; x.drawImage(bola('#9dffc4'), L.boca.x - s, L.boca.y - s, s * 2, s * 2); }
    if (sai > 0 && !fundo.alvo) { fundo.boca = 6; aoFundo(1, 6); }
  });
}
/* Depois de a mesa mudar: uma alma sai da boca para cada ninja que volta. */
async function chamar(Q, T, l) {
  const { x, bola, rnd, solta, um } = Q, minha = T.M, L = lugarDela(), ABRIR = 300, ENTRE = 430, VOA = 760, turno = ++vigia; chamando++; aoFundo(1, 6);
  const S = l.map((e, i) => { const o = T.lugar(e.p, e.slot); if (!o) return null; const c = T.centro(o), B = { x: c.x, y: c.y + c.h * .4 }, C = caminho(L.boca, B, -Math.abs(B.y - L.boca.y) * .1 + c.h * .3); return { e, c, C, comp: Math.max(c.h * 1.3, Math.min(C.total * .8, c.h * 2.4)), de: ABRIR + i * ENTRE }; }).filter(Boolean);
  if (!S.length) { chamando--; mesa(T, false); return; }
  const TOTAL = S[S.length - 1].de + VOA + 420;
  Q.correr(TOTAL, (k, dt) => {
    if (T.M !== minha) return; const ms = k * TOTAL, b = L.tam * .13, a = suave(ms / ABRIR) * (1 - suave((ms - S[S.length - 1].de - 350) / 400)); x.globalCompositeOperation = 'lighter'; x.globalAlpha = .6 * a; x.drawImage(bola('#4be08a'), L.boca.x - b, L.boca.y - b * 1.2, b * 2, b * 2.4);
    for (const s of S) { const t = ms - s.de; if (t <= 0) continue; const u = t / VOA, frente = s.C.total * (u * .5 + .5 * u * u); if (frente > s.C.total + s.comp) continue; alma(x, laco(ms, 38), s.C, frente, s.comp, s.c.h * .8, 1); alma(x, laco(ms + 500, 45), s.C, frente - s.comp * .1, s.comp * .85, s.c.h * .48, .8);
      if (rnd(0, 1) < dt * 40) { const q = s.C.em(Math.min(s.C.total, frente)); solta({ x: q.x, y: q.y, vx: rnd(-30, 30), vy: rnd(-30, 30), vida: rnd(.3, .7), tam: rnd(2, 5), cor: um(VERDES), luz: 1 }); } }
  });
  try { await Promise.all(S.map(s => erguer(Q, T, s.e.p, s.e.slot, 'alma', s.de + VOA - 60))); } finally { chamando = Math.max(0, chamando - 1); if (turno === vigia && T.M === minha) mesa(T, false); }
}

/* O Nagato banido: a carta, já sem vida, se desfaz em luz verde. k: a cópia da carta, de js/efeitos.js. */
function banir(Q, k) {
  const e = k.img; e.style.cssText = `position:absolute;left:${k.x - k.w / 2}px;top:${k.y - k.h / 2}px;width:${k.w}px;height:${k.h}px`; document.getElementById('efeitos').append(e);
  e.animate([{ opacity: 1, transform: 'none', filter: 'brightness(.45) saturate(.1)' }, { opacity: 0, transform: 'translateY(-14%) scale(.96)', filter: 'brightness(1.6) saturate(0)' }], { duration: 800, easing: 'ease-in', fill: 'forwards' }).onfinish = () => e.remove();
  for (let i = 0; i < 44; i++) Q.solta({ x: k.x + Q.rnd(-.5, .5) * k.w, y: k.y + Q.rnd(-.5, .5) * k.h, vx: Q.rnd(-14, 14), vy: -Q.rnd(30, 130), vida: Q.rnd(.5, 1.1), atraso: Q.rnd(0, .6), tam: Q.rnd(2, 5), cor: Q.um(VERDES), luz: 1 });
}
const pares = l => l.filter((e, i) => l.findIndex(o => o.p === e.p && o.slot === e.slot) === i);
const revividos = novos => im ? pares(novos.filter(e => e.t === 'revive' && e.por !== 'Kishō Tensei')) : [];   // a Chiyo tem a luz dela
/* A Força Vital desta jogada: de quem saiu e quem se curou. */
function vital(novos) { const i = novos.findIndex(e => e.t === 'usa' && e.nome === 'Força Vital'); if (i < 0) return null; const p = novos[i].p, de = novos.slice(i).find(e => e.t === 'dano' && e.p === p && typeof e.slot === 'number'), para = novos.slice(i).find(e => e.t === 'cura' && e.p === p && typeof e.slot === 'number'); return de && para && de.slot !== para.slot ? { p, de: de.slot, para: para.slot } : null; }
/* Antes de a mesa mudar. slot: onde o Nagato estava. */
async function antes(Q, T, novos, slot, rotular) {
  if (!im) return; const v = vital(novos), s = novos.find(e => e.t === 'usa' && e.nome === FINAL);
  if (v) { const a = T.lugar(v.p, v.de), b = T.lugar(v.p, v.para); if (a && b) { rotular('Força Vital', a); await forca(Q, T, a, b); } }
  if (s && novos.some(e => e.t === 'morte' && e.p === s.p)) { const n = slot(s.p), a = n === undefined ? null : T.lugar(s.p, n); await invocar(Q, T, a); }
}
/* Depois de a mesa mudar. */
function contar(Q, T, novos) {
  if (!im) return null; const l = revividos(novos), v = vital(novos), fim = l.filter(e => e.por === FINAL), espera = novos.some(e => e.t === 'turno') ? 700 : 0, tarefas = l.filter(e => e.por !== FINAL).map((e, i) => erguer(Q, T, e.p, e.slot, e.fraco ? 'curto' : 'cheio', espera + i * 260));
  if (fim.length) tarefas.push(chamar(Q, T, fim)); if (v) tarefas.push(erguer(Q, T, v.p, v.para, 'leve', 0)); return tarefas.length ? Promise.all(tarefas) : null;
}
function limpar() { vigia++; chamando = 0; fundo.alvo = fundo.alfa = 0; if (fundo.c) fundo.c.remove(); fundo.c = null; }
return { antes, contar, banir, erguer, alma, caminho, laco, folha: n => im && im[n], banido: (novos, s) => !!im && s.id === 'chuva-nagato' && novos.some(e => e.t === 'usa' && e.p === s.p && e.nome === FINAL), mesa, limpar, ergue: (novos, p, slot) => revividos(novos).some(e => e.p === p && e.slot === slot), get pronta() { return !!im; } };
})();
