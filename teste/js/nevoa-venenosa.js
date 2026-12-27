/* Névoa Venenosa do Hanzō. Tomar o campo: a névoa estoura de um ponto e engole de repente todo o lado do rival, com os espaços vazios e a
   fileira de trás; depois se rasga e some. Resto: enquanto o ninja está envenenado, por qualquer carta, um pouco dela dá a volta por trás
   da carta e sobe pelo pé da arte, por baixo do nome e dos números; engrossa quando o veneno fere. Só visual: não muda regra nenhuma.
   A folha imagens/efeitos/nevoa-venenosa.webp tem 32 quadros de 300 px, em 8 colunas: 0 a 7 nasce, 8 a 23 repete, 24 a 31 se desfaz.
   Sem a folha, fica só a etiqueta Veneno, como antes. */
window.NEVOA_VENENOSA = (() => {
'use strict';
const L = 300, COLUNAS = 8, REPETE = 8, VOLTA = 16, FIM = 24, QUADRO = 62;                 // QUADRO: ms de cada desenho da repetição
const T_VOO = 340, ATRASO = 170, COBRE = 540, SEGURA = 380, T_RASGA = 820, LIVRE = 1350;   // a névoa no campo; COBRE: tudo escondido; LIVRE: o duelo pode seguir
const T_PEGA = 650, T_APAGA = 600, T_CRESCE = 1100, PASSEIO = 11000, INTERVALO = 32;       // o resto na carta; PASSEIO: uma volta inteira
const SOBRA = .42;                                                                       // quanto a tela de trás passa da carta, em larguras dela
const folha = new Image(); folha.src = 'imagens/efeitos/nevoa-venenosa.webp?v=1';
const pronta = () => folha.complete && folha.naturalWidth > 0;
const limita = v => Math.max(0, Math.min(1, v)), suave = v => { const k = limita(v); return k * k * (3 - 2 * k); };

function desenho(x, i, lado) { x.drawImage(folha, i % COLUNAS * L, Math.floor(i / COLUNAS) * L, L, L, -lado / 2, -lado / 2, lado, lado); }
/* Uma nuvem com o centro em cx, cy. v é o quadro com fração: um desenho se funde no seguinte. */
function nuvem(x, v, cx, cy, lado, giro, alfa, vira) {
  if (alfa <= .01 || lado <= 0) return; const i = Math.floor(v), f = v - i, prox = i >= 31 ? 31 : i === FIM - 1 ? REPETE : i + 1;
  x.save(); x.translate(cx, cy); x.rotate(giro); if (vira) x.scale(-1, 1); x.globalCompositeOperation = 'source-over'; x.globalAlpha = Math.min(1, alfa) * (1 - f * f); desenho(x, i, lado); if (f > .02) { x.globalAlpha = Math.min(1, alfa) * (1 - (1 - f) * (1 - f)); desenho(x, prox, lado); } x.restore();
}
const laco = (ms, fase) => REPETE + ((ms / QUADRO + fase) % VOLTA + VOLTA) % VOLTA;

/* O lado inteiro de um jogador: os cinco ninjas e a fileira de trás. */
function campo(T, p) {
  const l = [...document.querySelectorAll(`#mesa .terreno.${p === T.eu ? 'meu' : 'dele'} :is(.linha,.tras)>:is(.lugar,.esp)`)].map(e => e.getBoundingClientRect()).filter(r => r.width); if (!l.length) return null;
  const e = Math.min(...l.map(r => r.left)), d = Math.max(...l.map(r => r.right)), c = Math.min(...l.map(r => r.top)), b = Math.max(...l.map(r => r.bottom)); return { x: e, y: c, w: d - e, h: b - c, carta: Math.max(...l.map(r => r.height)) };
}
/* Q: o pincel de js/efeitos.js; p: quem é coberto; A: de onde a névoa sai; espera: ms antes do estouro.
   Devolve duas promessas: coberto, quando nada mais aparece por baixo, e livre, quando ela já se abriu. */
function tomar(Q, T, p, A, espera = 0) {
  const R = campo(T, p), minha = T.M; if (!R || !pronta()) return { coberto: Promise.resolve(), livre: Promise.resolve() };
  const { x, bola, rnd, solta, um } = Q, h = R.carta, passo = h * .72, cols = Math.max(3, Math.round(R.w / passo)), lins = Math.max(2, Math.round(R.h / passo)), l = [];
  for (let c = 0; c < cols; c++) for (let r = 0; r < lins; r++) l.push({ x: R.x + (c + .5 + rnd(-.25, .25)) / cols * R.w, y: R.y + (r + .5 + rnd(-.22, .22)) / lins * R.h, lado: h * rnd(1.75, 2.25), cheia: 1 });
  for (let i = 0; i < 9; i++) l.push({ x: R.x + (i + rnd(.2, .8)) / 9 * R.w, y: R.y + rnd(.1, .9) * R.h, lado: h * rnd(2.3, 2.9), cheia: 0 });   // por cima, maiores e mais finas
  const longe = Math.max(...l.map(n => Math.hypot(n.x - A.x, n.y - A.y))) || 1;
  l.forEach(n => Object.assign(n, { at: Math.hypot(n.x - A.x, n.y - A.y) / longe * ATRASO + rnd(0, 40), giro: rnd(0, 6.28), roda: rnd(.35, .9), fase: rnd(0, VOLTA), vira: Math.random() < .3, rasga: rnd(0, 260), sx: rnd(-.25, .25) * h, sy: rnd(-.45, -.1) * h }));
  const TOTAL = COBRE + SEGURA + 260 + T_RASGA; let estourou = false;
  const tocar = () => Q.correr(TOTAL, k => {
    if (T.M !== minha) return; const ms = k * TOTAL, fim = COBRE + SEGURA;
    if (!estourou) { estourou = true; for (let i = 0; i < 40; i++) { const n = um(l), d = Math.hypot(n.x - A.x, n.y - A.y) || 1, v = rnd(.9, 2.2) * d; solta({ x: A.x, y: A.y, vx: (n.x - A.x) / d * v * 1.4 + rnd(-60, 60), vy: (n.y - A.y) / d * v * 1.4 + rnd(-60, 60), freio: 1.8, vida: rnd(.5, 1.1), tam: rnd(2, 5), cor: um(['#e3b5ff', '#b05ad8', '#7a2fb0']), luz: 1 }); } }
    for (const n of l) {
      const t = ms - n.at; if (t <= 0) continue; const v = limita(t / T_VOO), u = 1 - Math.pow(1 - v, 3), some = limita((ms - fim - n.rasga) / T_RASGA), s = suave(some);
      const px = A.x + (n.x - A.x) * u + n.sx * s, py = A.y + (n.y - A.y) * u + n.sy * s, lado = n.lado * (.3 + .7 * u + .06 * limita(t / 900) + .22 * s), a = limita(t / 90) * (1 - suave((some - .75) / .25));
      if (n.cheia && some < 1) { const r = lado * .46; x.globalCompositeOperation = 'source-over'; x.globalAlpha = .8 * a * (1 - suave(some * 1.7)); x.drawImage(bola('#3b1458'), px - r, py - r, r * 2, r * 2); }   // o corpo escuro, que esconde a mesa
      nuvem(x, some > 0 ? Math.min(31, FIM + some * 7) : laco(ms, n.fase), px, py, lado, n.giro + ms / 1000 * n.roda + (1 - u) * 1.2, a * (n.cheia ? .95 : .6), n.vira);
    }
  });
  const inicio = espera ? T.pausa(espera) : Promise.resolve(); inicio.then(() => { if (T.M === minha) tocar(); });
  return { coberto: inicio.then(() => T.pausa(COBRE)), livre: inicio.then(() => T.pausa(LIVRE)) };
}
/* Uma nuvem só, que se fecha sobre a carta e se desfaz. */
function envolver(Q, c, forca = 1, ms = 900) {
  const { x, rnd } = Q, l = [0, 1, 2].map(i => ({ dx: rnd(-.12, .12) * c.w, dy: (i - 1) * c.h * .24, g: rnd(0, 6), r: i % 2 ? .9 : -.7, f: rnd(0, VOLTA) }));
  return Q.correr(ms, k => { const nasce = limita(k / .22), some = limita((k - .5) / .5); for (const n of l) nuvem(x, some > 0 ? Math.min(31, FIM + some * 7) : laco(k * ms, n.f), c.x + n.dx, c.y + n.dy - some * c.h * .12, c.h * 1.15 * (.45 + .55 * suave(nasce) + .2 * some), n.g + k * n.r, forca * nasce * (1 - suave((some - .7) / .3)), n.r < 0); });
}

// ---------- o resto, em cada ninja envenenado ----------
const ativos = new Map(); let partida = null, ultima = null, rodando = false, antes = 0, relogio = 0;
const nova = classe => { const t = document.createElement('canvas'); t.className = classe; t.setAttribute('aria-hidden', 'true'); return t; };
function ajustar(t, w, h, css) { const d = Math.min(2, devicePixelRatio || 1), W = Math.round(w * d), H = Math.round(h * d); if (t.width !== W || t.height !== H) { t.width = W; t.height = H; } t.style.cssText = css; }
function prender(a, l) {
  const c = l.offsetWidth, h = l.offsetHeight, s = SOBRA * c, carta = l.querySelector('.carta'); a.c = c; a.h = h; if (a.lugar && a.lugar !== l) a.lugar.classList.remove('comNevoa', 'esperaNevoa'); a.lugar = l; l.classList.add('comNevoa'); l.classList.toggle('esperaNevoa', a.modo === 'fica' && a.ms < 0);
  ajustar(a.atras, c + 2 * s, h + 2 * s, `left:${l.offsetLeft - s}px;top:${l.offsetTop - s}px;width:${c + 2 * s}px;height:${h + 2 * s}px`); l.parentElement.append(a.atras);   // na fileira, e não na carta, para passar por trás também das vizinhas
  if (carta) { const w = carta.clientWidth, H = carta.clientHeight - c * .32; ajustar(a.dentro, w, H, `left:0;top:0;width:${w}px;height:${H}px`); const i = carta.querySelector('.ilus'); if (i) i.after(a.dentro); else carta.prepend(a.dentro); } else a.dentro.remove();
  pintar(a);
}
function soltar(a) { a.atras.remove(); a.dentro.remove(); if (a.lugar) a.lugar.classList.remove('comNevoa', 'esperaNevoa'); }
/* Ponto do contorno da carta, com u de 0 a 1, no sentido do relógio. */
function volta(u, w, h) { let d = (u % 1 + 1) % 1 * 2 * (w + h); if (d < w) return [d, 0]; d -= w; if (d < h) return [w, d]; d -= h; if (d < w) return [w - d, h]; return [0, h - (d - w)]; }
function pintar(a) {
  const d = Math.min(2, devicePixelRatio || 1), limpa = t => { const x = t.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, t.width, t.height); x.setTransform(d, 0, 0, d, 0, 0); return x; };
  const { c, h } = a, s = SOBRA * c, f = a.cresce >= 0 ? Math.sin(Math.PI * Math.pow(a.cresce / T_CRESCE, .55)) : 0, some = a.modo === 'apaga' ? limita(a.ms / T_APAGA) : 0, tem = a.modo === 'apaga' ? 1 : suave(a.ms / T_PEGA), t = relogio + a.fase * 997;
  const v = n => some ? Math.min(31, FIM + some * 7) : laco(t, n * 5.3), alfa = tem * (1 - suave((some - .6) / .4));
  let x = limpa(a.atras);
  for (let i = 0; i < 7; i++) { const [px, py] = volta(i / 7 + t / PASSEIO, c, h), lado = c * (.86 + .1 * Math.sin(t / 900 + i * 2) + .22 * f) * (.5 + .5 * tem); nuvem(x, v(i), s + c / 2 + (px - c / 2) * .93, s + h / 2 + (py - h / 2) * .95, lado, i * 1.9 + t / 1500, alfa * (.82 + .18 * f), false); }
  if (!a.dentro.isConnected) return; x = limpa(a.dentro); const w = a.dentro.width / d, H = a.dentro.height / d;
  for (let i = 0; i < 3; i++) nuvem(x, v(i + 9), w * (.08 + .42 * i) + Math.sin(t / 1300 + i * 2.2) * w * .06, H * (1.03 - .1 * f) + Math.cos(t / 1100 + i) * H * .02, w * (.72 + .3 * f) * (.4 + .6 * tem), (i % 2 ? -1 : 1) * t / 2100 + i, alfa * (.72 + .25 * f), i === 1);
}
function acordar() { if (!rodando) { rodando = true; antes = performance.now(); requestAnimationFrame(passo); } }
function passo(agora) {
  if (!ultima || ultima[1] || !ativos.size) { rodando = false; return; }
  const dt = Math.min(80, Math.max(0, agora - antes)), vel = ultima[0].vel; if (dt < INTERVALO - 4) { requestAnimationFrame(passo); return; } antes = agora; relogio += dt * vel;
  for (const [uid, a] of [...ativos]) {
    a.ms += dt * vel; if (a.cresce >= 0 && (a.cresce += dt * vel) >= T_CRESCE) a.cresce = -1;
    if (a.modo === 'apaga' && a.ms >= T_APAGA) { soltar(a); ativos.delete(uid); continue; }
    if (a.modo === 'fica' && a.ms >= 0 && a.lugar) a.lugar.classList.remove('esperaNevoa'); if (a.lugar && a.lugar.isConnected && a.ms > 0) pintar(a);
  }
  requestAnimationFrame(passo);
}
/* Chamada por js/efeitos.js a cada redesenho. calmo: "Reduzir efeitos", com a névoa parada. */
function mesa(T, calmo) {
  ultima = [T, calmo]; const G = T.G; if (!pronta() || !G) return; let nova1 = false; if (partida !== T.M) { limpar(); partida = T.M; ultima = [T, calmo]; nova1 = true; }   // partida nova ou pulo no replay: já aparece inteira
  const tem = new Set();
  G.j.forEach((P, p) => P.frente.forEach((n, slot) => {
    if (!n || !n.veneno) return; const l = T.lugar(p, slot); if (!l) return; tem.add(n.uid);
    let a = ativos.get(n.uid); if (a && a.modo === 'apaga') { soltar(a); a = null; } if (!a) ativos.set(n.uid, a = { modo: 'fica', ms: nova1 ? T_PEGA : 0, cresce: -1, fase: n.uid * 7 % 40, atras: nova('nevoaAtras'), dentro: nova('nevoaDentro') });
    if (calmo) { a.ms = T_PEGA; a.cresce = -1; } a.p = p; a.slot = slot; prender(a, l);
  }));
  for (const [uid, a] of [...ativos]) if (!tem.has(uid)) {       // curado, derrotado ou fora de campo
    const l = T.lugar(a.p, a.slot), n = G.j[a.p].frente[a.slot]; if (calmo || !l || n) { soltar(a); ativos.delete(uid); if (!n || calmo) continue; if (n.veneno) continue; ativos.set(uid, a); }
    if (a.modo !== 'apaga') { a.modo = 'apaga'; a.ms = 0; a.cresce = -1; } prender(a, l);
  }
  if (ativos.size && !calmo) acordar();
}
/* Depois de a mesa mudar: no início do turno do dono, quem está envenenado sofre 1, e a névoa engrossa e passa pela frente da carta. */
function contar(Q, T, eventos) {
  for (const a of ativos.values()) if (a.modo === 'fica' && eventos.some(e => e.t === 'turno' && e.p === a.p) && eventos.some(e => e.t === 'dano' && e.p === a.p && e.slot === a.slot)) { a.cresce = 0; envolver(Q, T.centro(a.lugar), .3, 900); acordar(); }
}
/* O resto só aparece depois que a névoa grande cobriu o campo de p. */
function atrasar(p, ms) { for (const a of ativos.values()) if (a.p === p && a.modo === 'fica' && a.ms < T_PEGA * .2) { a.ms = -ms; if (a.lugar) { a.lugar.classList.add('esperaNevoa'); for (const t of [a.atras, a.dentro]) t.getContext('2d').clearRect(0, 0, t.width, t.height); } } }
function limpar() { for (const a of ativos.values()) soltar(a); ativos.clear(); partida = ultima = null; }
addEventListener('resize', () => { if (ultima && ativos.size) mesa(...ultima); });
folha.decode().then(() => { if (ultima) mesa(...ultima); }).catch(() => { /* fica só a etiqueta */ });
return { mesa, contar, tomar, envolver, atrasar, limpar, nuvem, laco, campo, COBRE, get pronta() { return pronta(); } };
})();
