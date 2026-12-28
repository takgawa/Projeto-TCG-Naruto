/* Pain: a atração do Banshō Ten'in e a fenda por onde os Caminhos chegam. Só visual: não muda regra nenhuma.
   - Atração: a luz é sugada para um ponto na frente do Caminho, o rival é arrancado do lugar, atravessa a mesa e bate nele.
   - Fenda: abre no espaço vazio, a carta sai de dentro dela, primeiro como silhueta, e a fenda se fecha. Um tom para cada Caminho.
   Folhas: imagens/efeitos/atracao.webp e fenda.webp, os 16 quadros em 4x4, células de 384. Sem elas, ficam o golpe e o pouso comuns. */
window.ATRACAO = (() => {
'use strict';
const L = 384, PAIN = 'chuva-pain', LUZES = ['#ffffff', '#dccfff', '#a487ff', '#7a5cff'];
const TOM = { 'ficha-caminho-animal': [255, 176, 84], 'ficha-caminho-asura': [255, 88, 84], 'ficha-caminho-preta': [84, 164, 255], 'ficha-caminho-humano': [168, 112, 255], 'ficha-caminho-naraka': [92, 222, 140] };
const limita = v => Math.max(0, Math.min(1, v)), suave = v => { const k = limita(v); return k * k * (3 - 2 * k); };
let puxa = null, fenda = null; const tingidas = {};
addEventListener('load', () => setTimeout(() => {
  const abrir = n => { const i = new Image(); i.src = `imagens/efeitos/${n}.webp?v=1`; return i.decode().then(() => i); };
  Promise.all([abrir('atracao'), abrir('fenda')]).then(l => { [puxa, fenda] = l; }, () => { /* ficam os efeitos comuns */ });
}, 2000));

// ---------- a atração ----------
const PRENDE = 680, ARRASTA = 340, FECHA = 200, SOBRA = 420, BATE = PRENDE + ARRASTA;   // ms: a luz junta e a carta resiste; atravessa; a luz se fecha no fim do trajeto; o resto depois do golpe
const doPain = (T, p) => { const n = T.G.j[p].frente.find(q => q && q.id === PAIN); return n ? T.lugar(p, n.slot) : null; };
/* a, b: os lugares do Caminho e do rival. bater(): a mesa muda e devolve o lugar do rival, já no estado novo. */
async function puxar(Q, T, e, { a, b, bater }) {
  const { x, bola, solta, rnd, um } = Q, minha = T.M, A = T.centro(a), B = T.centro(b), h = A.h, vel = T.vel || 1, dx = B.x - A.x, dy = B.y - A.y, d = Math.hypot(dx, dy) || 1, ux = dx / d, uy = dy / d;
  const perto = h * .86, fica = Math.max(0, d - perto), X = -ux * fica, Y = -uy * fica, giro = (ux >= 0 ? -1 : 1) * 9, P = { x: A.x + ux * h * .52, y: A.y + uy * h * .52 }, dono = doPain(T, e.p), volta = rnd(0, 6.28), R = h * 1.2;
  const animar = (q, l, o) => { const m = q.animate(l, { ...o, duration: o.duration / vel, fill: 'forwards' }); return Promise.race([m.finished.catch(() => {}), T.pausa(o.duration + 120)]).then(() => m); };   // com limite próprio, para nunca travar a partida
  const quadro = (i, r, alfa, g) => { if (alfa <= .01) return; x.save(); x.globalCompositeOperation = 'lighter'; x.globalAlpha = Math.min(1, alfa); x.translate(P.x, P.y); x.rotate(g); x.drawImage(puxa, i % 4 * L, Math.floor(i / 4) * L, L, L, -r, -r, r * 2, r * 2); x.restore(); };
  const luz = (o, r, alfa, cor) => { if (alfa <= .01) return; x.globalCompositeOperation = 'lighter'; x.globalAlpha = Math.min(1, alfa); x.drawImage(bola(cor), o.x - r, o.y - r, r * 2, r * 2); };
  if (dono) dono.animate([{ filter: 'none', transform: 'none' }, { filter: 'brightness(1.55) saturate(.8)', transform: 'scale(1.05)', offset: .3 }, { filter: 'brightness(1.35)', transform: 'scale(1.03)', offset: .75 }, { filter: 'none', transform: 'none' }], { duration: (BATE + 200) / vel });
  a.style.zIndex = 23; b.style.zIndex = 24;
  let u = 0;
  Q.correr(BATE + SOBRA, (k, dt) => {
    if (T.M !== minha) return; const ms = k * (BATE + SOBRA), junta = suave(ms / 420), fecha = suave((ms - BATE + FECHA) / FECHA), fim = limita((ms - BATE) / SOBRA);
    x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1; x.fillStyle = `rgba(9,6,20,${.42 * junta * (1 - suave(fim * 1.4))})`; x.fillRect(0, 0, innerWidth, innerHeight);
    if (ms < BATE) {
      luz(P, R * .9, .4 * junta * (1 - fecha), '#7a5cff');
      const nasce = limita(ms / 420) * 3, i = Math.min(2, Math.floor(nasce)); if (ms < 420) { quadro(i, R * (1.2 - .1 * (nasce - i)), (1 - (nasce - i)) * .9, volta); quadro(i + 1, R * (1.3 - .1 * (nasce - i)), nasce - i, volta); }
      // os riscos correm sempre para dentro: três cópias que encolhem, cada uma em um ponto do trajeto
      const passo = 520 - 240 * suave(ms / BATE); u += dt * 1000 / passo;
      for (let n = 0; n < 3; n++) { const q = (u + n / 3) % 1; quadro(5 + n * 2, R * (1.42 - .92 * q), Math.sin(Math.PI * q) * .62 * suave((ms - 220) / 260) * (1 - fecha), volta + n * 2.1 + q * .5); }
      if (fecha > 0) { const c = fecha * 2, j = Math.min(1, Math.floor(c)); quadro(10 + j, R * (.95 - .3 * fecha), 1 - (c - j), volta + fecha); quadro(11 + j, R * (.95 - .3 * fecha), c - j, volta + fecha); }
      luz(P, h * (.1 + .08 * junta + .03 * Math.sin(ms / 34)), junta, '#ffffff');
      if (rnd(0, 1) < dt * 110) { const g = rnd(0, 6.28), r = R * rnd(.8, 1.5), v = rnd(.24, .4), pedra = rnd(0, 1) < .3; solta({ x: P.x + Math.cos(g) * r, y: P.y + Math.sin(g) * r, vx: -Math.cos(g) * r / v, vy: -Math.sin(g) * r / v, vida: v, tam: rnd(1.5, 4), cor: pedra ? '#9a97a6' : um(LUZES), luz: pedra ? 0 : 1, forma: pedra ? 'caco' : 'bola', vg: rnd(-9, 9), firme: true }); }
      if (ms > 140 && b.isConnected) { const o = T.centro(b), n = ms < PRENDE ? 1 : 4; for (let i = 0; i < n; i++) if (rnd(0, 1) < dt * 45) { const v = rnd(.2, .4), sx = o.x + rnd(-.5, .5) * B.w, sy = o.y + rnd(-.5, .5) * B.h; solta({ x: sx, y: sy, vx: (P.x - sx) / v * .8, vy: (P.y - sy) / v * .8, vida: v, tam: rnd(2, 5), cor: um(LUZES), luz: 1 }); } }   // a luz arrancada da carta
    } else { const q = fim * 3, i = Math.min(2, Math.floor(q)); quadro(12 + i, R * (.75 + .3 * fim), 1 - (q - i), volta); if (i < 2) quadro(13 + i, R * (.75 + .3 * fim), q - i, volta); luz(P, h * (.9 - .5 * fim), Math.pow(1 - fim, 2.4), '#e4d8ff'); }
  });
  // resiste, tremendo e já inclinada para o ponto; depois é arrancada
  const t = (k, lado, s, g) => ({ transform: `translate(${X * k - uy * lado}px,${Y * k + ux * lado}px) scale(${s}) rotate(${g}deg)` }), treme = B.w * .03, presa = Array.from({ length: 11 }, (_, i) => t(i / 10 * .075, i && i < 10 ? (i % 2 ? 1 : -1) * treme * i / 10 : 0, 1 + .06 * i / 10, giro * .3 * i / 10));
  await animar(b, presa, { duration: PRENDE, easing: 'linear' }); if (T.M !== minha) return;
  // o Caminho recua e golpeia na hora em que a carta chega
  animar(a, [{ transform: 'none' }, { transform: `translate(${-ux * h * .14}px,${-uy * h * .14}px) scale(1.06)`, offset: .62, easing: 'cubic-bezier(.7,0,1,.5)' }, { transform: `translate(${ux * h * .16}px,${uy * h * .16}px) scale(1.1)` }], { duration: ARRASTA, easing: 'ease-out' });
  await animar(b, [t(.075, 0, 1.06, giro * .3), t(1, 0, 1.02, giro)], { duration: ARRASTA, easing: 'cubic-bezier(.7,0,.95,.6)' }); if (T.M !== minha) return;
  for (let i = 0; i < 34; i++) { const g = rnd(0, 6.28), v = rnd(120, 520), pedra = i % 4 === 0; solta({ x: P.x, y: P.y, vx: Math.cos(g) * v, vy: Math.sin(g) * v, freio: 2.4, vida: rnd(.3, .65), tam: rnd(2, 5), cor: pedra ? '#8d8a99' : um(LUZES), luz: pedra ? 0 : 1, forma: pedra ? 'caco' : 'bola', vg: rnd(-10, 10) }); }
  const alvo = bater(P), eu = T.lugar(e.p, e.slot), espera = [];
  if (eu && eu.querySelector('.carta')) { eu.style.zIndex = 23; espera.push(animar(eu, [{ transform: `translate(${ux * h * .16}px,${uy * h * .16}px) scale(1.1)` }, { transform: 'none' }], { duration: 360, easing: 'ease-out' }).then(q => { q.cancel(); eu.style.zIndex = ''; })); }
  if (alvo && alvo.querySelector('.carta')) {                  // sobreviveu: é jogado de volta ao lugar
    alvo.style.zIndex = 24; espera.push(animar(alvo, [t(1, 0, 1.02, giro), { ...t(.96, 0, .97, giro * 1.3), offset: .1 }, { ...t(.95, 0, 1.03, giro), offset: .34, easing: 'cubic-bezier(.35,0,.25,1)' }, { transform: 'none' }], { duration: 820, easing: 'ease-out' }).then(q => { q.cancel(); alvo.style.zIndex = ''; }));
  } else if (alvo) { const n = alvo.querySelector('.num'); if (n) n.style.translate = `${X}px ${Y}px`; espera.push(T.pausa(420)); }   // caiu: o número aparece onde ele foi golpeado
  await Promise.all(espera);
}

// ---------- a fenda ----------
const ABRE = 460, SAI = 330, VEM = 640, SOLTA = 860, SOME = 520, FIM = SOLTA + SOME;   // ms: a fenda abre; a carta começa a sair e quanto leva; a fenda começa a se fechar e quanto leva
const VAO = [0, 0, 8, 36, 42, 64, 82, 90, 87, 86, 89, 36, 32, 8, 0, 0];   // largura do rasgo em cada quadro, em 256 avos da célula
function tingir(id) {                                          // o branco das beiradas fica; o violeta vira o tom do Caminho
  if (tingidas[id]) return tingidas[id]; const c = document.createElement('canvas'); c.width = c.height = L * 4; const g = c.getContext('2d', { willReadFrequently: true }), cor = TOM[id]; g.drawImage(fenda, 0, 0, L * 4, L * 4);
  const im = g.getImageData(0, 0, L * 4, L * 4), v = im.data; for (let i = 0; i < v.length; i += 4) if (v[i + 3]) { const mx = Math.max(v[i], v[i + 1], v[i + 2]), mn = Math.min(v[i], v[i + 1], v[i + 2]), s = Math.min(1, (mx - mn) / mx * 2.1), q = c => mx * (1 - s + s * c / 255); v[i] = q(cor[0]); v[i + 1] = q(cor[1]); v[i + 2] = q(cor[2]); }
  g.putImageData(im, 0, 0); return tingidas[id] = c;
}
let rascunho = null;
/* l: o lugar onde a carta já está. A promessa termina quando ela pousa. */
function chegar(Q, T, l, id, espera) {
  const { x, bola, solta, rnd } = Q, minha = T.M, vel = T.vel || 1, folha = tingir(id), hex = '#' + TOM[id].map(v => v.toString(16).padStart(2, '0')).join(''), alto = T.centro(l).h * 1.7, larg = alto * 1.12, carta = l.querySelector('.carta'), claro = (b, s) => `brightness(${b}) saturate(${s})`;
  l.style.zIndex = 20; l.animate([{ opacity: 0, transform: 'scale(.42)', filter: claro(.12, 0) }, { opacity: 1, transform: 'scale(.6)', filter: claro(.12, 0), offset: .22 }, { opacity: 1, transform: 'scale(1.02)', filter: claro(.3, .2), offset: .55 }, { opacity: 1, transform: 'scale(1.14)', filter: claro(1.35, 1), offset: .78, easing: 'cubic-bezier(.5,0,.9,.5)' }, { opacity: 1, transform: 'none', filter: 'none' }], { duration: VEM / vel, delay: (espera + SAI) / vel, easing: 'ease-out', fill: 'backwards' }).finished.then(() => { l.style.zIndex = ''; }, () => {});
  let livre, pousou = false; const chao = new Promise(r => { livre = r; }), TOTAL = espera + FIM;
  const tarefa = Q.correr(TOTAL, (k, dt) => {
    if (T.M !== minha || !l.isConnected) { livre(); return; } const ms = k * TOTAL - espera; if (ms <= 0) return;
    const o = T.centro(l), c = { x: o.x, y: o.y, w: l.offsetWidth, h: l.offsetHeight }, r = Math.min(2, devicePixelRatio || 1), W = Math.ceil(larg * r);
    if (!rascunho) rascunho = document.createElement('canvas'); if (rascunho.width !== W) rascunho.width = rascunho.height = W; const g = rascunho.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.clearRect(0, 0, W, W);
    // dois quadros vizinhos, esticados até a mesma largura de rasgo, um virando o outro
    const q = ms < ABRE ? 7 * (1 - Math.pow(1 - ms / ABRE, 1.6)) : ms < SOLTA ? 7 + (ms - ABRE) / 125 % 4 : 10 + limita((ms - SOLTA) / SOME) * 5, i = Math.min(15, Math.floor(q)), f = suave(q - i), prox = ms >= ABRE && ms < SOLTA && i === 10 ? 7 : Math.min(15, i + 1), vao = VAO[i] + (VAO[prox] - VAO[i]) * f;
    const um = (n, a) => { if (a <= .01) return; const e = VAO[n] && vao ? Math.max(.35, Math.min(2.4, vao / VAO[n])) : 1; g.globalAlpha = a; g.globalCompositeOperation = 'lighter'; g.drawImage(folha, n % 4 * L, Math.floor(n / 4) * L, L, L, W / 2 - W / 2 * e, 0, W * e, W); };
    um(i, 1 - f); um(prox, f);
    const m = carta && carta.isConnected ? carta.getBoundingClientRect() : null, frente = suave((ms - SAI - VEM * .3) / (VEM * .35)); if (m && frente > 0) { g.globalCompositeOperation = 'destination-out'; g.globalAlpha = frente; g.fillStyle = '#000'; g.fillRect((m.left - c.x + larg / 2) * r, (m.top - c.y + larg / 2) * r, m.width * r, m.height * r); }   // a carta passa para a frente da fenda
    const some = suave((ms - SOLTA) / SOME), aberta = suave(ms / ABRE) * (1 - some); x.globalCompositeOperation = 'source-over'; x.globalAlpha = .6 * aberta * (1 - frente); if (x.globalAlpha > .01) x.drawImage(bola('#05030c'), c.x - c.w, c.y - alto * .55, c.w * 2, alto * 1.1);
    x.globalAlpha = 1; x.drawImage(rascunho, c.x - larg / 2, c.y - larg / 2, larg, larg);
    if (rnd(0, 1) < dt * 40 * aberta) { const s = rnd(0, 1) < .5 ? -1 : 1; solta({ x: c.x + s * rnd(.3, .55) * c.w, y: c.y + rnd(-.6, .6) * c.h, vx: s * rnd(15, 80), vy: rnd(-50, 20), freio: 1.2, vida: rnd(.35, .8), tam: rnd(1.5, 4), cor: rnd(0, 1) < .4 ? '#ffffff' : hex, luz: 1 }); }
    if (!pousou && ms >= SAI + VEM) {
      pousou = true; livre(); if (navigator.vibrate) try { navigator.vibrate(25); } catch (e) { /* aparelho sem vibração */ }
      solta({ x: c.x, y: c.y, forma: 'anel', tam: c.w * .5, cor: hex, vida: .35 }); for (let n = 0; n < 18; n++) { const s = n % 2 ? 1 : -1; solta({ x: c.x + s * rnd(.1, .5) * c.w, y: c.y + c.h * .48, vx: s * rnd(40, 190), vy: -rnd(5, 80), freio: 2.6, vida: rnd(.35, .75), tam: rnd(2, 6), cor: n % 3 ? hex : '#ffffff', luz: 1 }); }
    }
  });
  return Promise.race([chao, tarefa]);
}
return { puxar, chegar, vem: id => !!fenda && !!TOM[id], get pronta() { return !!(puxa && fenda); } };
})();
