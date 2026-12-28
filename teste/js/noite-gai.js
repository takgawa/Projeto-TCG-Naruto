/* Noite Gai: com o 8º portão do Maito Gai aberto, o rosto de um dragão de energia se forma em volta da carta, com ele na boca, e fica atrás
   dela durante o turno. Nos dois ataques, a carta avança dentro da cabeça do dragão; quando ele cai, o dragão se apaga junto. Só visual: não
   lê nem muda regra nenhuma. A folha imagens/efeitos/noite-gai.webp tem 15 quadros de 416 px, em 4 colunas: 0 a 7 o rosto de frente, em
   ciclo; 8 a energia que gira; 9 o rosto se formando; 10 a 12 a cabeça de perfil, para a direita; 13 e 14 se desfazendo.
   A mesa é refeita a cada jogada, então as telas são guardadas e presas de novo, como as dos portões. */
window.NOITE_GAI = (() => {
'use strict';
const GAI = 'fogo-maito-gai-jonin', L = 416, BOCA = .69, CORTE = [.665, .72];   // BOCA: a altura do meio da boca; entre os CORTES, a boca se estica para caber a carta
const ESPERA = 260, FORMA = 1000, RUGE = 1180, ASSENTA = 1850, ABRE = 2300, VOLTA = 520, CICLO = 95;   // tempos em ms
const ROSTO = 3.05, PARADO = 2.45, PERFIL = 3.5, CX = .33, CY = .55;   // tamanhos em larguras da carta; CX e CY: onde a carta fica dentro da cabeça de perfil
const COR = ['#ffe3e3', '#ff6a6a', '#ff2a2a', '#b30d14'];
const limita = v => Math.max(0, Math.min(1, v)), suave = v => { const k = limita(v); return k * k * (3 - 2 * k); }, entre = (a, b, k) => a + (b - a) * k;
const folha = new Image(); let pronta = false; folha.src = 'imagens/efeitos/noite-gai.webp?v=1';
const novaTela = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h || w; return c; };
const poe = (x, n, a, dx, dy, dw, dh, sy = 0, sh = L) => { if (a > .004) { x.globalAlpha = Math.min(1, a); x.drawImage(folha, n % 4 * L, Math.floor(n / 4) * L + sy, L, sh, dx, dy, dw, dh); } };

/* O rosto de frente, com o meio da boca em (px, py): F é o lado do desenho e abre, quanto a boca se estica. so: 'dentes' desenha só as presas. */
function rosto(x, px, py, F, abre, alfa, ms, forma = 1) {
  const e = F / L, a = Math.round(CORTE[0] * L), b = Math.round(CORTE[1] * L), topo = py - (BOCA * F) - abre / 2, v = ms / CICLO, n = Math.floor(v) % 8, f = v - Math.floor(v);
  const um = (q, al) => { const X = px - F / 2, y1 = topo + a * e, y2 = y1 + (b - a) * e + abre; poe(x, q, al, X, topo, F, a * e, 0, a); poe(x, q, al, X, y1, F, y2 - y1, a, b - a); poe(x, q, al, X, y2, F, (L - b) * e, b, L - b); };
  if (forma < 1) um(9, alfa * suave(forma / .55) * (1 - suave((forma - .6) / .4)));
  const c = alfa * (forma < 1 ? suave((forma - .3) / .5) : 1); um(n, c); um((n + 1) % 8, c * f);
}
/* A cabeça de perfil, com a crina ondulando para trás. */
const perfilTela = novaTela(L), veu = novaTela(L);
function perfil(ms) {
  const g = perfilTela.getContext('2d'); g.clearRect(0, 0, L, L); const v = ms / 110, q = [0, 1, 2, 1], n = Math.floor(v) % 4, f = v - Math.floor(v), W = 8;
  for (const [k, al] of [[q[n], 1], [q[(n + 1) % 4], f]]) { g.globalAlpha = al; const i = 10 + k, sx = i % 4 * L, sy = Math.floor(i / 4) * L; for (let X = 0; X < L; X += W) { const r = limita(1 - X / (L * .58)), dy = Math.sin(ms * .021 + X * .028) * 15 * r ** 1.4; g.drawImage(folha, sx + X, sy, W, L, X, dy, W, L); } }
}
/* A parte da frente: some no meio, para a carta aparecer dentro da cabeça. */
function deFrente(raio) {
  const g = veu.getContext('2d'); g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, L, L); g.drawImage(perfilTela, 0, 0); g.globalCompositeOperation = 'destination-out'; const r = g.createRadialGradient(CX * L, CY * L, raio * .55, CX * L, CY * L, raio * 1.5); r.addColorStop(0, '#000000d8'); r.addColorStop(1, '#0000'); g.fillStyle = r; g.fillRect(0, 0, L, L);
}

// ---------- o dragão na mesa ----------
const ativas = new Map(); let ultima = null, partida = null;
function criar(uid) {
  const nova = c => { const t = novaTela(1); t.className = 'telaDragao ' + c; t.setAttribute('aria-hidden', 'true'); return t; }, atras = nova(''), frente = nova('naFrente'), x = atras.getContext('2d'), y = frente.getContext('2d');
  const a = { uid, fase: 'abre', ms: 0, p: 0, slot: 0, k: null }; let lugar = null, g = null, rodando = false, antes = 0, pintou = 0, vida = 0, junto = null, ang = 0, vira = 1, rugiu = false, avisar; a.pronto = new Promise(r => { avisar = r; });
  function medir() {
    const w = lugar.offsetWidth, h = lugar.offsetHeight; if (!w) return; const D = Math.min(1.5, devicePixelRatio || 1), S = Math.round(w * PERFIL * 1.4); g = { w, h, D, S };
    for (const c of [atras, frente]) { c.style.width = c.style.height = S + 'px'; c.style.left = (w - S) / 2 + 'px'; c.style.top = (h - S) / 2 + 'px'; const q = Math.round(S * D); if (c.width !== q) c.width = c.height = q; } if (atras.parentNode) colocar(junto);
  }
  /* Parado, o rosto fica na .linha, atrás de todas as cartas; quando se forma ou ataca, vai para dentro do lugar da carta e anda com ela. */
  function colocar(dentro) {
    junto = dentro; const pai = dentro ? lugar : lugar.parentNode; if (atras.parentNode !== pai) pai.append(atras); atras.style.zIndex = dentro ? -1 : 1; lugar.classList.toggle('comDragao', !!dentro);
    atras.style.left = (dentro ? 0 : lugar.offsetLeft) + (g.w - g.S) / 2 + 'px'; atras.style.top = (dentro ? 0 : lugar.offsetTop) + (g.h - g.S) / 2 + 'px'; if (dentro) { if (frente.parentNode !== lugar) lugar.append(frente); } else frente.remove();
  }
  const cobrir = (F, w) => Math.max(0, g.h * .98 - F * .25);      // quanto a boca se abre a mais para morder a carta
  function dentes(F, abre, alfa, forma) {                        // só as presas passam por cima da carta
    if (alfa <= .01) return; const c = g.S / 2, w = F * .2; y.save(); y.beginPath(); y.rect(c - w / 2, c - g.h * .56, w, g.h * .27); y.rect(c - w / 2, c + g.h * .27, w, g.h * .3); y.clip(); rosto(y, c, c, F, abre, alfa, vida, forma); y.restore();
  }
  function pintar() {
    for (const q of [x, y]) { q.setTransform(1, 0, 0, 1, 0, 0); q.clearRect(0, 0, q.canvas.width, q.canvas.height); q.setTransform(g.D, 0, 0, g.D, 0, 0); q.globalAlpha = 1; }
    const c = g.S / 2, w = g.w, ms = a.ms, sopro = 1 + .015 * Math.sin(vida * .004);
    if (a.fase === 'fica') { const F = PARADO * w * sopro; rosto(x, c, c, F, cobrir(F), .96, vida); return; }
    if (a.fase === 'abre') {
      const t = ms - ESPERA, gira = limita(t / FORMA), k = suave((t - 420) / (FORMA - 420)), ruge = ms > RUGE ? Math.sin(Math.min(1, (ms - RUGE) / 520) * Math.PI) : 0, r = suave((ms - ASSENTA) / (ABRE - ASSENTA));
      if (t > 0 && gira < 1) { const s = w * entre(4.2, 2.5, suave(gira)); x.save(); x.translate(c, c); x.rotate(gira * 7); poe(x, 8, suave(gira * 4) * (1 - suave((gira - .62) / .38)), -s / 2, -s / 2, s, s); x.restore(); }
      if (k > 0) { const F = w * entre(entre(ROSTO * .8, ROSTO, k), PARADO, r) * (1 + .13 * ruge), ab = cobrir(F) * k + ruge * w * .16; rosto(x, c, c, F, ab, limita(k * 1.5), vida, k); dentes(F, ab, k * (1 - r), k); }
      return;
    }
    if (a.fase === 'volta') { const k = suave((ms - 330) / (VOLTA - 100)); if (k > 0) { const F = PARADO * w * entre(1.25, 1, k); rosto(x, c, c, F, cobrir(F), k * .96, vida); } return; }
    const k = suave(ms / 300), m = suave((ms - 130) / 330);      // ataque: o rosto vira de perfil
    if (k < 1) { const F = PARADO * w * entre(1, .82, k); rosto(x, c, c, F, cobrir(F), 1 - k, vida); }
    if (m > 0) {
      perfil(vida); const P = PERFIL * w * entre(.72, 1, m); deFrente(L * g.h * .5 / P);
      for (const [q, im] of [[x, perfilTela], [y, veu]]) { q.save(); q.translate(c, c); q.rotate(ang); q.scale(P / L, P / L * vira); q.globalAlpha = m; q.drawImage(im, -CX * L, -CY * L); q.restore(); }
    }
  }
  function passo(agora) {
    if (!lugar || !atras.isConnected || !g || !ativas.has(uid)) { rodando = false; return; }
    if (a.fase === 'fica' && agora - pintou < 30) { requestAnimationFrame(passo); return; }
    const dt = Math.min(60, Math.max(0, agora - antes)) * ((ultima && ultima[0].vel) || 1); antes = pintou = agora; a.ms += dt; vida += dt;
    if (a.fase === 'abre') { if (!rugiu && a.ms > RUGE) { rugiu = true; rugir(lugar); } if (a.ms >= ABRE) { a.fase = 'fica'; colocar(false); avisar(); } }
    if (a.fase === 'volta' && a.ms >= 330 + VOLTA) { a.fase = 'fica'; colocar(false); }
    pintar(); requestAnimationFrame(passo);
  }
  const andar = () => { if (!rodando) { rodando = true; antes = performance.now(); requestAnimationFrame(passo); } };
  a.prender = l => { lugar = l; medir(); if (!g) return; if (a.fase === 'ataca') { a.fase = 'volta'; a.ms = 0; } colocar(a.fase === 'abre'); if (a.fase === 'volta') frente.remove(); pintar(); andar(); const r = l.getBoundingClientRect(); a.k = { x: r.left + r.width / 2, y: r.top + r.height / 2, w: g.w, h: g.h }; };
  a.atacar = (l, g1) => { lugar = l; medir(); if (!g) return false; ang = g1; vira = Math.cos(g1) < -.01 ? -1 : 1; a.fase = 'ataca'; a.ms = 0; avisar(); colocar(true); pintar(); andar(); return true; };
  a.parar = () => { a.fase = 'fica'; avisar(); };
  a.tirar = () => { ativas.delete(uid); atras.remove(); frente.remove(); if (lugar) lugar.classList.remove('comDragao'); avisar(); };
  return a;
}
let Q = null;
const treme = (f, ms) => { const m = document.getElementById('mesa'); if (m) m.animate([[0, 0], [-1, .6], [.9, -.7], [-.7, .5], [.5, -.4], [-.3, .2], [0, 0]].map(q => ({ transform: `translate(${q[0] * f}px,${q[1] * f}px)` })), { duration: ms }); };
function brasas(p, w, n, forca) { for (let i = 0; i < n; i++) { const g = Q.rnd(0, 6.28), v = Q.rnd(.3, 1) * forca * w; Q.solta({ x: p.x + Math.cos(g) * w * .5, y: p.y + Math.sin(g) * w * .6, vx: Math.cos(g) * v, vy: Math.sin(g) * v, g: -60, freio: 2.4, vida: Q.rnd(.4, 1), tam: Q.rnd(2, 5.5), cor: Q.um(COR), luz: 1 }); } }
function rugir(l) {                                             // a energia sai em ondas
  if (!Q) return; const r = l.getBoundingClientRect(), p = { x: r.left + r.width / 2, y: r.top + r.height / 2 }; treme(8, 520); brasas(p, r.width, 60, 6);
  for (let i = 0; i < 3; i++) Q.solta({ x: p.x, y: p.y, forma: 'anel', tam: r.width * 1.1, cresce: 2.4, cor: i ? '#ff3a3a' : '#ffd0d0', vida: .7, atraso: i * .13 });
}
/* Chamada por js/efeitos.js a cada redesenho. Com "Reduzir efeitos", o dragão não aparece. */
function mesa(T, calmo, pincel) {
  ultima = [T, calmo, pincel]; Q = pincel; const G = T.G; if (!pronta || !G) return; const nova = partida !== T.M; if (nova) { tirarTudo(); partida = T.M; } if (calmo) { tirarTudo(); return; } const vistos = new Set();
  G.j.forEach((P, p) => P.frente.forEach((n, s) => {
    if (!n || n.id !== GAI || n.portoes !== 8) return; const l = T.lugar(p, s); if (!l) return; vistos.add(n.uid); let a = ativas.get(n.uid);
    if (!a) { ativas.set(n.uid, a = criar(n.uid)); if (nova || document.hidden) a.parar(); else a.novo = true; } a.p = p; a.slot = s; a.prender(l);
  }));
  for (const [uid, a] of [...ativas]) if (!vistos.has(uid)) { a.tirar(); if (a.k && !document.hidden && !nova) apagar(a.k); }
}
/* O sacrifício: o rosto brilha uma última vez, vira energia que gira e sobe com as cinzas da carta. */
function apagar(k) {
  const x = Q.x, T = 1250; brasas(k, k.w, 30, 3);
  Q.correr(T, q => {
    const ms = q * T, s = suave((ms - 180) / 620), F = PARADO * k.w * (1 + .16 * suave(ms / 700)), py = k.y - k.h * .35 * suave(ms / T); x.globalCompositeOperation = 'source-over';
    rosto(x, k.x, py, F, Math.max(0, k.h * .98 - F * .25), 1 - s, ms); const g = suave((ms - 260) / 260) * (1 - suave((ms - 700) / 550)), S = k.w * entre(2.4, 4.4, q); x.save(); x.translate(k.x, py); x.rotate(-ms * .004); poe(x, 8, g * .9, -S / 2, -S / 2, S, S); x.restore();
    if (Math.random() < .8) Q.solta({ x: k.x + Q.rnd(-.8, .8) * k.w, y: k.y + Q.rnd(-.6, .6) * k.h, vx: Q.rnd(-25, 25), vy: Q.rnd(-150, -50), vida: Q.rnd(.5, 1.1), tam: Q.rnd(2, 5), cor: Q.um(COR), luz: 1 });
  });
}
/* A investida: a é o lugar da carta e ang, a direção do alvo. Devolve true se o dragão vai junto. */
const atacar = (uid, a, ang) => { const d = ativas.get(uid); return !!d && d.atacar(a, ang); };
function rastro(a, ang, ms) {                                   // riscos vermelhos atrás dele
  const ux = Math.cos(ang), uy = Math.sin(ang), l = []; Q.correr(ms, () => {
    if (!a.isConnected) return; const r = a.getBoundingClientRect(), w = r.width, p = { x: r.left + w / 2, y: r.top + r.height / 2 }; l.push(p); if (l.length > 14) l.shift(); const x = Q.x; x.globalCompositeOperation = 'lighter'; x.lineCap = 'round';
    for (const [o, cor, g, al] of [[-.62, '#ff2a2a', .05, .7], [.55, '#ff2a2a', .06, .7], [-.3, '#ff7a7a', .03, .8], [.2, '#ffb0b0', .025, .8], [.85, '#c01018', .04, .6], [-.95, '#c01018', .04, .6]]) { const q0 = l[0], gr = x.createLinearGradient(q0.x - ux * w, q0.y - uy * w, p.x - ux * w * .9, p.y - uy * w * .9 + .01); gr.addColorStop(0, cor + '00'); gr.addColorStop(1, cor); x.strokeStyle = gr; x.lineWidth = Math.max(1, g * w); x.globalAlpha = al; x.beginPath(); l.forEach((q, i) => { const X = q.x - ux * w * 1.1 - uy * o * w, Y = q.y - uy * w * 1.1 + ux * o * w; i ? x.lineTo(X, Y) : x.moveTo(X, Y); }); x.stroke(); }
    for (let i = 0; i < 5; i++) { const o = Q.rnd(-1, 1) * w, v = Q.rnd(60, 260); Q.solta({ x: p.x - ux * w * Q.rnd(0, 1.2) - uy * o, y: p.y - uy * w * Q.rnd(0, 1.2) + ux * o, vx: -ux * v, vy: -uy * v, vida: Q.rnd(.3, .65), tam: Q.rnd(2, 6), cor: Q.um(COR), luz: 1 }); }
  });
}
/* O golpe: a cabeça atravessa o alvo e se parte em riscos e brasas. */
function bater(p, ang, w) {
  const x = Q.x, T = 760, ux = Math.cos(ang), uy = Math.sin(ang), vira = ux < -.01 ? -1 : 1, P = PERFIL * w * 1.08; treme(13, 420); brasas(p, w, 60, 6.5);
  for (let i = 0; i < 3; i++) Q.solta({ x: p.x, y: p.y, forma: 'anel', tam: w * (1 + i * .25), cresce: 2.2, cor: i === 1 ? '#ffd0d0' : '#ff2a2a', vida: .55, atraso: i * .07 });
  Q.correr(T, q => {
    const ms = q * T, s = 1 - (1 - q) ** 3, px = p.x + ux * w * (1.15 * s - .75), py = p.y + uy * w * (1.15 * s - .75);
    x.globalCompositeOperation = 'source-over'; const r = w * 2.2, g = x.createRadialGradient(p.x, p.y, 0, p.x, p.y, r); g.addColorStop(0, '#1a0206'); g.addColorStop(1, '#1a020600'); x.globalAlpha = .55 * (1 - suave(q)); x.fillStyle = g; x.fillRect(p.x - r, p.y - r, r * 2, r * 2);
    x.save(); x.translate(px, py); x.rotate(ang); const e = P / L * (1 + .22 * s); x.scale(e, e * vira); const X = -CX * L, Y = -CY * L;
    const c = 1 - suave((ms - 90) / 170), b = suave((ms - 60) / 130) * (1 - suave((ms - 270) / 230)), f = suave((ms - 280) / 160) * (1 - suave((ms - 480) / 280)); if (c > 0) { perfil(ms); x.globalAlpha = c; x.drawImage(perfilTela, X, Y); } poe(x, 13, b, X, Y, L, L); poe(x, 14, f, X, Y, L, L); x.restore();
    x.globalCompositeOperation = 'lighter'; const z = 1 - suave(ms / 260); if (z > 0) { x.globalAlpha = z; const R = w * 1.5; x.drawImage(Q.bola('#ff5a5a'), p.x - R, p.y - R, R * 2, R * 2); x.drawImage(Q.bola('#ffffff'), p.x - R * .45, p.y - R * .45, R * .9, R * .9); }
  });
}
/* A próxima jogada espera o rosto se formar. novo: o lugar de quem acabou de abrir o portão, para mostrar o nome. */
function contar() { const l = [...ativas.values()].filter(a => a.novo); l.forEach(a => { a.novo = false; }); return { lugares: l.map(a => [a.p, a.slot]), espera: l.length ? Promise.race([Promise.all(l.map(a => a.pronto)), ultima[0].pausa(ABRE + 400)]) : null }; }
function tirarTudo() { [...ativas.values()].forEach(a => a.tirar()); }
function limpar() { tirarTudo(); ultima = partida = null; }
addEventListener('resize', () => { if (ultima && ativas.size) mesa(...ultima); });
folha.decode().then(() => { pronta = true; if (ultima) mesa(...ultima); }).catch(() => { /* fica só a aura do portão */ });
return { mesa, contar, limpar, atacar, rastro, bater, get pronta() { return pronta; } };
})();
