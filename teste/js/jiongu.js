/* Habilidades do Kakuzu. Máscaras Elementais: os fios saem dele, erguem uma máscara, os olhos se acendem, a boca abre e dispara.
   Jiongu: uma máscara para cada Coração gasto, cada uma no seu alvo, e todas acertam juntas. Corações Roubados: ao ganhar um, os fios
   tecem e costuram o coração, que bate e entra na carta; quando ele cairia, um coração se rompe e os fios fecham a carta.
   Só visual: não muda regra nenhuma. Folhas em imagens/efeitos/, 4 x 4 quadros de 352 px, sempre no mesmo lugar: jiongu-coracao.webp (0 a 7
   se forma, 10 a 15 se rompe), jiongu-mascaras.webp (uma linha por máscara: fogo, raio, vento, água; apagada, acesa, meia boca, boca aberta) e
   jiongu-fios.webp (5 feixe fechado, 6 a 8 se abre, 12 tenso; nasce embaixo, no meio). Sem elas, fica o raio comum. */
window.JIONGU = (() => {
'use strict';
const L = 352, T_ABRE = 1000, T_FECHA = 420, T_GANHA = 1560, T_SALVA = 2150, FECHOU = 1560;   // em ms; T_ABRE: até a boca disparar; FECHOU: a carta costurada
const ELEMENTO = [{ cor: '#ff6a1f', dura: 770 }, { cor: '#ffd84a', dura: 330 }, { cor: '#d8f5ea', dura: 480 }, { cor: '#38b6e8', dura: 560 }];   // dura: do disparo até o alvo
/* [quadro, quando começa a entrar, quanto leva]. Um entra por cima do outro, que só então some. */
const FORMA = [[0, 0, 90], [1, 130, 130], [2, 270, 120], [3, 400, 110], [4, 530, 130], [5, 690, 90], [6, 800, 90], [7, 920, 110]];
const ROMPE = [[7, 0, 140], [10, 330, 170], [11, 640, 50], [12, 750, 70], [13, 860, 80], [14, 980, 110], [15, 1130, 140]];
const SANGUE = ['#ff8a70', '#d8322c', '#7a1014'], AGUA = ['#eafcff', '#8fdcf5', '#38b6e8', '#1b6fb5'], VENTO = ['#ffffff', '#d8f5ea', '#a8dcc8'], RAIO = ['#ffffff', '#fff2a8', '#ffd84a'];
const limita = v => Math.max(0, Math.min(1, v)), suave = v => { const k = limita(v); return k * k * (3 - 2 * k); }, passa = k => 1 + 2.2 * Math.pow(k - 1, 3) + 1.2 * Math.pow(k - 1, 2);   // passa: chega, passa um pouco e volta
const F = {}; let prontas = 0;
addEventListener('load', () => setTimeout(() => ['coracao', 'mascaras', 'fios'].forEach(n => { const i = new Image(); i.src = `imagens/efeitos/jiongu-${n}.webp?v=1`; i.decode().then(() => { F[n] = i; prontas++; }, () => { /* fica o raio comum */ }); }), 1800));
const pronta = () => prontas === 3;
function camadas(lista, ms) {
  let i = 0; while (i + 1 < lista.length && ms >= lista[i + 1][1]) i++;
  const [q, de, leva] = lista[i], k = suave((ms - de) / leva), r = []; if (i && k < 1) r.push([lista[i - 1][0], Math.min(1, (1 - k) / .4)]); r.push([q, k]); return r;
}
function mesaTreme(f, ms, vel) { const m = document.getElementById('mesa'); if (m) m.animate([[0, 0], [-.3, 1], [.5, -.6], [-.4, .4], [.2, -.2], [0, 0]].map(q => ({ transform: `translate(${q[0] * f}px,${q[1] * f}px)` })), { duration: ms / vel }); }
const luz = (Q, cor, px, py, r, a) => { if (a <= 0) return; const { x, bola } = Q; x.globalCompositeOperation = 'lighter'; x.globalAlpha = Math.min(1, a); x.drawImage(bola(cor), px - r, py - r, r * 2, r * 2); x.globalCompositeOperation = 'source-over'; };
const quadro = (Q, folha, q, px, py, lado, a) => { if (a <= 0) return; const { x } = Q; x.globalCompositeOperation = 'source-over'; x.globalAlpha = Math.min(1, a); x.drawImage(F[folha], q % 4 * L, Math.floor(q / 4) * L, L, L, px - lado / 2, py - lado / 2, lado, lado); };
const sombra = (Q, a) => { if (a <= 0) return; const { x } = Q; x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1; x.fillStyle = `rgba(8,6,14,${a})`; x.fillRect(0, 0, innerWidth, innerHeight); };

/* O feixe vai de P até R. Os fios ondulam: a folha é desenhada em fatias, cada uma um pouco para o lado. */
function feixe(Q, P, R, cresce, camada, ms, onda) {
  if (cresce <= .02) return; const { x } = Q, d = Math.hypot(R.x - P.x, R.y - P.y), alto = d / .72, larg = Math.min(alto * .9, 190), N = 16, f = L / N, h = alto * cresce;
  x.save(); x.translate(P.x, P.y); x.rotate(Math.atan2(R.y - P.y, R.x - P.x) + Math.PI / 2); x.globalCompositeOperation = 'source-over';
  for (const [q, a] of camada) { x.globalAlpha = a; for (let i = 0; i < N; i++) { const s = 1 - (i + .5) / N, lado = Math.sin(ms * .006 + s * 5 + onda) * larg * .06 * s; x.drawImage(F.fios, q % 4 * L, Math.floor(q / 4) * L + i * f, L, f, -larg / 2 + lado, -h + i * h / N, larg, h / N + .6); } }
  x.restore();
}

// ---------- os quatro disparos ----------
function risco(Q, A, B, larg, cor) {
  const { x, rnd } = Q, dx = B.x - A.x, dy = B.y - A.y, n = Math.max(5, Math.round(Math.hypot(dx, dy) / 20)), g = Math.atan2(dy, dx) + Math.PI / 2; x.beginPath(); x.moveTo(A.x, A.y);
  for (let i = 1; i < n; i++) { const k = i / n, o = rnd(-14, 14) * Math.sin(Math.PI * k); x.lineTo(A.x + dx * k + Math.cos(g) * o, A.y + dy * k + Math.sin(g) * o); }
  x.lineTo(B.x, B.y); x.globalCompositeOperation = 'lighter'; x.lineCap = x.lineJoin = 'round'; x.strokeStyle = cor + '66'; x.lineWidth = larg * 3.6; x.stroke(); x.strokeStyle = '#ffffff'; x.lineWidth = larg; x.stroke(); x.globalCompositeOperation = 'source-over';
}
const DISPARO = [
  (Q, A, B, w) => window.HOSENKA && HOSENKA.pronta ? HOSENKA.lancar(Q, { x: A.x, y: A.y, w }, () => B, 1) : Q.correr(770, k => { luz(Q, '#ff6a1f', A.x + (B.x - A.x) * k, A.y + (B.y - A.y) * k, 40, 1); if (k === 1) Q.estouro('katon', B, 24); }),
  (Q, A, B) => {                                               // o raio corre até o alvo e continua ligado a ele um instante
    const { x, solta, rnd, um } = Q, d = Math.hypot(B.x - A.x, B.y - A.y); let bateu = false;
    return Promise.race([Q.correr(720, (k, dt) => {
      const ms = k * 720, c = suave(ms / 300), P = { x: A.x + (B.x - A.x) * c, y: A.y + (B.y - A.y) * c }, some = 1 - suave((ms - 480) / 240); if (some <= 0) return;
      x.globalAlpha = some; risco(Q, A, P, 3.2 * some + .4, '#ffd84a'); if (Math.random() < .75) risco(Q, A, P, 1.4, '#fff2a8'); luz(Q, '#ffd84a', P.x, P.y, 34 + 26 * c, .8 * some);
      if (ms > 300) { if (!bateu) { bateu = true; Q.estouro('raiton', B, 14, 320); for (let i = 0; i < 16; i++) { const g = rnd(0, 6.28), v = rnd(120, 380); solta({ x: B.x, y: B.y, vx: Math.cos(g) * v, vy: Math.sin(g) * v, freio: 3, vida: rnd(.25, .55), tam: rnd(2, 5), cor: um(RAIO), luz: 1 }); } } x.globalAlpha = some; for (let i = 0; i < 4; i++) { const g = rnd(0, 6.28), r = Math.min(d * .3, B.w * rnd(.45, .85)); risco(Q, B, { x: B.x + Math.cos(g) * r, y: B.y + Math.sin(g) * r }, 1.5, '#ffd84a'); } }
    }), new Promise(r => setTimeout(r, 330 / Q.vel))]);
  },
  (Q, A, B) => {                                               // lâminas de ar em espiral
    const { x, solta, rnd, um } = Q, g = Math.atan2(B.y - A.y, B.x - A.x); let bateu = false;
    const lamina = (px, py, r, giro, a) => { x.save(); x.translate(px, py); x.rotate(giro); x.globalCompositeOperation = 'source-over'; x.globalAlpha = a; x.beginPath(); x.arc(0, 0, r, -1.15, 1.15); x.quadraticCurveTo(r * .72, 0, r * Math.cos(1.15), -r * Math.sin(1.15)); x.closePath(); x.fillStyle = '#eafff6'; x.fill(); x.strokeStyle = '#7fc4ad'; x.lineWidth = 1.4; x.stroke(); x.restore(); };
    return Promise.race([Q.correr(820, (k, dt) => {
      const ms = k * 820;
      for (let i = 0; i < 4; i++) { const u = limita((ms - i * 50) / 400); if (u <= 0 || u >= 1) continue; const v = u * u * .5 + u * .5, o = Math.sin(u * 7 + i * 1.57) * 26 * Math.sin(Math.PI * u), px = A.x + (B.x - A.x) * v - Math.sin(g) * o, py = A.y + (B.y - A.y) * v + Math.cos(g) * o; lamina(px, py, B.w * (.2 + .22 * u), g, .92 * suave(u * 6)); if (Math.random() < dt * 60) solta({ x: px, y: py, vx: rnd(-30, 30), vy: rnd(-30, 30), vida: .35, tam: rnd(2, 5), cor: um(VENTO), luz: 1 }); }
      if (ms > 400) { if (!bateu) { bateu = true; Q.estouro('vento', B, 20, 300); } const t = (ms - 400) / 420, a = 1 - suave((t - .45) / .55); for (let i = 0; i < 5; i++) lamina(B.x, B.y, B.w * (.28 + .5 * suave(t * 1.3)) * (i % 2 ? .75 : 1), i * 1.257 + t * 7 * (i % 2 ? -1 : 1), a * .85); }
    }), new Promise(r => setTimeout(r, 480 / Q.vel))]);
  },
  (Q, A, B) => {                                               // um jato que sai fino da boca, engrossa e quebra no alvo
    const { x, solta, rnd, um } = Q, dx = B.x - A.x, dy = B.y - A.y, d = Math.hypot(dx, dy) || 1, nx = -dy / d, ny = dx / d; let conta = 0, bateu = false;
    return Promise.race([Q.correr(1000, (k, dt) => {
      const ms = k * 1000, frente = suave(ms / 420), cauda = suave((ms - 660) / 300), N = 22;
      const faixa = (larg, cor, a, fase) => { x.beginPath(); for (const s of [1, -1]) for (let i = 0; i <= N; i++) { const j = s > 0 ? i : N - i, u = cauda + (frente - cauda) * j / N, r = larg * (.35 + .65 * u) * Math.min(1, (N - j) / 3 + .45) * (1 + .16 * Math.sin(u * 22 - ms * .035 + s)), o = Math.sin(u * 9 - ms * .02 + fase) * 5 * Math.sin(Math.PI * u) + s * r; x.lineTo(A.x + dx * u + nx * o, A.y + dy * u + ny * o); } x.closePath(); x.globalCompositeOperation = 'source-over'; x.globalAlpha = a; x.fillStyle = cor; x.fill(); };
      if (cauda < 1) { const w = B.w * .17; faixa(w * 1.25, '#1b6fb5', .85, 0); faixa(w * .92, '#38b6e8', .95, .4); faixa(w * .5, '#a9ecfb', .9, .9); faixa(w * .18, '#ffffff', .95, 1.4); }
      if (frente > .97 && !bateu) { bateu = true; solta({ x: B.x, y: B.y, forma: 'anel', tam: B.w * .55, cor: '#8fdcf5', vida: .5 }); }
      if (frente > .95 && cauda < .9 && (conta += dt * 130) > 1) for (; conta > 1; conta--) { const g = Math.atan2(-dy, -dx) + rnd(-1.7, 1.7), v = rnd(90, 330); solta({ x: B.x, y: B.y, vx: Math.cos(g) * v, vy: Math.sin(g) * v, g: 620, vida: rnd(.35, .7), tam: rnd(3, 8), cor: um(AGUA), firme: true }); }
    }), new Promise(r => setTimeout(r, 560 / Q.vel))]);
  },
];

/* a: o lugar do Kakuzu; alvos: lugares; primeira: o elemento da primeira máscara. A promessa termina quando os golpes chegam. */
async function lancar(Q0, T, a, alvos, primeira) {
  const Q = Object.assign({}, Q0, { vel: T.vel }), { x, solta, correr, rnd } = Q, A = T.centro(a), n = alvos.length, l = alvos.map(T.centro).sort((p, q) => p.x - q.x);
  const dir = l.reduce((s, b) => s + b.y, 0) / n < A.y ? -1 : 1, M = Math.max(92, Math.min(170, A.w * 1.5)) * (n > 2 ? .88 : 1), passo = n > 1 ? Math.min(M * .98, (innerWidth - 12 - M) / (n - 1)) : 0, meio = Math.max(6 + M / 2 + passo * (n - 1) / 2, Math.min(innerWidth - 6 - M / 2 - passo * (n - 1) / 2, A.x));
  const mascaras = l.map((B, i) => { const o = i - (n - 1) / 2, X = meio + o * passo, Y = Math.max(M / 2 + 4, Math.min(innerHeight - M / 2 - 4, A.y + dir * (A.h * .3 - Math.abs(o) * M * .13))), e = (primeira + i) % 4; return { B, e, x: X, y: Y, boca: { x: X, y: Y + M * .23 }, at: i * 45 }; });
  const chega = Math.max(...mascaras.map(m => ELEMENTO[m.e].dura)), total = T_ABRE + chega + 160 + T_FECHA, base = { x: A.x, y: A.y - dir * A.h * .46 };
  const golpes = mascaras.map(async m => { await T.pausa(T_ABRE + chega - ELEMENTO[m.e].dura); m.disparou = true; mesaTreme(2, 160, T.vel); await DISPARO[m.e](Q, m.boca, m.B, A.w); });
  const carta = a.querySelector('.carta'); if (carta) carta.animate([{ filter: 'none' }, { filter: 'brightness(.55)', offset: .15 }, { filter: 'brightness(.55)', offset: .8 }, { filter: 'none' }], { duration: total / T.vel });
  correr(total, (k, dt) => {
    const ms = k * total, volta = suave((ms - total + T_FECHA) / T_FECHA); sombra(Q, .5 * suave(ms / 300) * (1 - volta));
    for (const m of mascaras) {
      const t = ms - m.at, sobe = suave(t / 420), abre = t - 380, pesa = m.disparou ? 1 : 0; m.coice = (m.coice || 0) + ((pesa ? 1 : 0) - (m.coice || 0)) * Math.min(1, dt * 22); m.solto = (m.solto || 0) + (pesa ? dt * 1000 : 0);
      const c = m.coice * Math.exp(-m.solto / 170), R = { x: m.x, y: m.y - dir * c * 13 + Math.sin(ms * .004 + m.at) * 2.5 };
      feixe(Q, base, R, volta ? 1 - volta : sobe, volta > .02 ? [[12, 1]] : abre < 0 ? [[5, 1]] : camadas([[5, 0, 1], [6, 0, 80], [7, 90, 80], [8, 180, 90]], abre), ms, m.at);
    }
    for (const m of mascaras) {
      const t = ms - m.at, surge = limita((t - 300) / 300); if (surge <= 0) continue;
      const c = m.coice * Math.exp(-m.solto / 170), tam = M * passa(surge) * (1 + .09 * c) * (1 - .85 * volta), px = m.x + (base.x - m.x) * volta, py = m.y - dir * c * 13 + Math.sin(ms * .004 + m.at) * 2.5 + (base.y - m.y) * volta, q = m.e * 4, cor = ELEMENTO[m.e].cor, acesa = suave((t - 620) / 120), some = suave(surge * 2.5) * (1 - suave((volta - .55) / .45));
      luz(Q, cor, px, py, tam * (.78 + .05 * Math.sin(ms * .03)), acesa * .55 * some); quadro(Q, 'mascaras', q, px, py, tam, some); quadro(Q, 'mascaras', q + 1, px, py, tam, acesa * some); quadro(Q, 'mascaras', q + 2, px, py, tam, suave((t - 780) / 70) * some * (1 - volta)); quadro(Q, 'mascaras', q + 3, px, py, tam, suave((t - 860) / 70) * some * (1 - volta));
      const carga = suave((t - 860) / 130) * (1 - suave(m.solto / 260)); luz(Q, cor, px, py + tam * .23, tam * (.16 + .1 * carga), carga * some); luz(Q, '#ffffff', px, py + tam * .23, tam * .1, carga * some);
      if (carga > .1 && !m.disparou && Math.random() < dt * 50) { const g = rnd(0, 6.28), r = tam * rnd(.35, .55); solta({ x: px + Math.cos(g) * r, y: py + tam * .23 + Math.sin(g) * r, vx: -Math.cos(g) * r * 3.4, vy: -Math.sin(g) * r * 3.4, vida: .27, tam: rnd(2, 4.5), cor, luz: 1 }); }
    }
  });
  await Promise.all(golpes);
}

// ---------- Corações Roubados ----------
const lado = B => Math.max(120, Math.min(250, B.h * 1.25));
/* Ganhou um: a promessa termina quando o coração entra na carta. */
async function ganhar(Q, T, p, slot, rotular) {
  const l0 = T.lugar(p, slot); if (!l0) return; const { x, solta, correr, rnd, um } = Q; let B = T.centro(l0), entrou = false; const D = lado(B);
  rotular('Corações Roubados', { x: Math.max(118, Math.min(innerWidth - 118, B.x)), y: B.y + D * .52 });
  await correr(T_GANHA, k => {
    const ms = k * T_GANHA, l = T.lugar(p, slot); if (l) B = T.centro(l); const vai = suave((ms - 1330) / 230), bate = t => { const u = (ms - t) / 190; return u > 0 && u < 1 ? Math.sin(Math.PI * u) * (1 - u * .4) : 0; }, pulso = bate(1010) + bate(1180) * .8, G = D * (.92 + .08 * suave(ms / 500) + .13 * pulso) * (1 - .8 * vai);
    x.globalCompositeOperation = 'source-over'; x.globalAlpha = .5 * suave(ms / 250) * (1 - vai); x.fillStyle = '#0c0408'; x.fillRect(B.x - B.w / 2, B.y - B.h / 2, B.w, B.h);
    luz(Q, '#d8322c', B.x, B.y, G * (.6 + .3 * pulso), (.18 * suave(ms / 500) + .55 * pulso + .4 * vai) * (1 - suave((ms - 1500) / 60)));
    for (const [q, a] of camadas(FORMA, ms)) quadro(Q, 'coracao', q, B.x, B.y, G, a * (1 - suave((vai - .75) / .25)));
    if (vai > .85 && !entrou) { entrou = true; solta({ x: B.x, y: B.y, forma: 'anel', tam: B.w * .5, cor: '#ff5a48', vida: .45 }); for (let i = 0; i < 18; i++) { const g = rnd(0, 6.28), v = rnd(60, 230); solta({ x: B.x, y: B.y, vx: Math.cos(g) * v, vy: Math.sin(g) * v, freio: 2.4, vida: rnd(.3, .65), tam: rnd(3, 6), cor: um(SANGUE), luz: 1 }); } if (l) l.animate([{ transform: 'none', filter: 'none' }, { transform: 'scale(1.07)', filter: 'brightness(1.5) saturate(1.4)', offset: .3 }, { transform: 'none', filter: 'none' }], { duration: 380 / T.vel }); }
  });
}
/* Cairia: o coração escurece e arrebenta, um corte se abre na carta e os fios o costuram. */
async function salvar(Q, T, p, slot, rotular) {
  const l0 = T.lugar(p, slot); if (!l0) return; const { x, solta, correr, rnd, um } = Q; let B = T.centro(l0), rompeu = false, fechou = false; const D = lado(B), carta = l0.querySelector('.carta'), torto = Array.from({ length: 9 }, () => rnd(-1, 1));
  if (carta) { const k = ms => ms / T_SALVA, morta = 'grayscale(1) brightness(.4)'; carta.animate([{ filter: 'none' }, { filter: 'none', offset: k(260) }, { filter: morta, offset: k(640) }, { filter: morta, offset: k(FECHOU - 60) }, { filter: 'brightness(1.8) saturate(1.4)', offset: k(FECHOU + 60) }, { filter: 'none' }], { duration: T_SALVA / T.vel }); }
  const fim = correr(T_SALVA, k => {
    const ms = k * T_SALVA, l = T.lugar(p, slot); if (l) B = T.centro(l); const some = 1 - suave((ms - FECHOU - 200) / 380), X = B.x, Y = B.y;
    sombra(Q, .45 * suave(ms / 300) * (1 - suave((ms - FECHOU) / 400)));
    if (ms > 640) {                                              // o corte na carta e os pontos
      const abre = suave((ms - 640) / 160), aperta = suave((ms - 1420) / 140), P = i => { const v = i / 8 - .5; return { x: X - v * B.w * .5 + torto[i] * B.w * .035, y: Y + v * B.h * .82 }; }, vao = B.w * .085 * abre * (1 - aperta);
      x.globalCompositeOperation = 'source-over'; x.globalAlpha = some; x.beginPath(); for (let i = 0; i < 9; i++) { const q = P(i); x.lineTo(q.x + vao * Math.sin(Math.PI * i / 8), q.y); } for (let i = 8; i >= 0; i--) { const q = P(i); x.lineTo(q.x - vao * Math.sin(Math.PI * i / 8), q.y); } x.closePath(); x.fillStyle = '#14050a'; x.fill(); x.strokeStyle = '#d8322c'; x.lineWidth = 1.6; x.lineJoin = x.lineCap = 'round'; x.stroke();
      const ponto = (S, R, u) => { const E = { x: S.x + (R.x - S.x) * u, y: S.y + (R.y - S.y) * u }; for (const [w, c] of [[4.6, '#17181c'], [2.8, '#4a4d55'], [.9, '#a9adb8']]) { x.strokeStyle = c; x.lineWidth = w; x.beginPath(); x.moveTo(S.x, S.y); x.lineTo(E.x, E.y); x.stroke(); } }, w = B.w * (.17 - .035 * aperta), h = B.h * .045;
      for (let i = 1; i < 8; i++) { const q = P(i), u = (ms - 960 - i * 58) / 90; if (u > 0) ponto({ x: q.x - w, y: q.y - h }, { x: q.x + w, y: q.y + h }, suave(u)); if (u > .6) ponto({ x: q.x + w, y: q.y - h }, { x: q.x - w, y: q.y + h }, suave(u - .6)); }
    }
    const bate = ms > 130 && ms < 330 ? Math.sin(Math.PI * (ms - 130) / 200) : 0, treme = ms > 380 && ms < 700 ? Math.sin(ms * .2) * D * .012 : 0, some2 = 1 - suave((ms - 1250) / 170);
    if (some2 > 0) { luz(Q, '#d8322c', X, Y, D * (.6 + .2 * bate), .35 * (1 - suave((ms - 330) / 200)) + .7 * (ms > 640 ? 1 - suave((ms - 640) / 260) : 0)); for (const [q, a] of camadas(ROMPE, ms)) quadro(Q, 'coracao', q, X + treme, Y, D * (1 + .1 * bate + .12 * suave((ms - 640) / 500) + .1 * (1 - suave(ms / 200))), a * some2); }
    if (ms >= 640 && !rompeu) { rompeu = true; mesaTreme(6, 260, T.vel); for (let i = 0; i < 26; i++) { const g = rnd(0, 6.28), v = rnd(80, 330); solta({ x: X, y: Y, vx: Math.cos(g) * v, vy: Math.sin(g) * v, g: 260, freio: 1.6, vida: rnd(.35, .75), tam: rnd(2.5, 6), cor: um(SANGUE), luz: i % 2 }); } }
    if (ms >= FECHOU && !fechou) { fechou = true; mesaTreme(3, 200, T.vel); rotular('Coração Roubado', { x: Math.max(110, Math.min(innerWidth - 110, X)), y: Y + B.h * .5 }); solta({ x: X, y: Y, forma: 'anel', tam: D * .34, cor: '#ff5a48', vida: .5 }); for (let i = 0; i < 18; i++) { const g = rnd(0, 6.28), v = rnd(80, 280); solta({ x: X, y: Y, vx: Math.cos(g) * v, vy: Math.sin(g) * v, freio: 2.6, vida: rnd(.3, .7), tam: rnd(3, 6), cor: um(SANGUE), luz: 1 }); } }
  });
  await Promise.race([fim, T.pausa(FECHOU + 260)]);
}
/* Depois de a mesa mudar. O número do dano aparece antes; perder vem antes de ganhar, na ordem em que aconteceu. */
function contar(Q, T, novos, rotular) {
  if (!pronta()) return null; const l = novos.filter(e => e.t === 'coracao'); if (!l.length) return null; const minha = T.M, por = {};
  l.forEach(e => { const s = e.p + '-' + e.slot, f = por[s] = por[s] || []; if (!f.some(o => o.v === e.v)) f.push(e); });
  return Promise.all(Object.values(por).map(async f => {
    await T.pausa(novos.some(e => e.t === 'dano' || e.t === 'morte') ? 480 : 150);
    for (const e of f) { const n = T.M === minha && T.G.j[e.p].frente[e.slot]; if (!n || n.id !== 'chuva-kakuzu') return; await (e.v > 0 ? ganhar : salvar)(Q, T, e.p, e.slot, rotular); }
  }));
}
return { lancar, contar, get pronta() { return pronta(); } };
})();
