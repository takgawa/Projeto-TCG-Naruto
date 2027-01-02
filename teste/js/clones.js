/* Clones das Sombras. Fumaça: o clone surge dentro de uma nuvem que estoura, e some do mesmo jeito quando é derrotado ou sacrificado, venha
   de que carta vier. Experiência Compartilhada, do Naruto (Modo Sábio): a energia dourada se junta onde o clone caiu, corre até cada clone
   que ficou mais forte e sobe em volta dele. Só visual: não muda regra nenhuma. Sem as folhas, os clones pousam e se desfazem como os outros.
   Folhas em imagens/efeitos/, em 8 colunas: fumaca.webp tem 31 quadros de 300 px (estoura, enche até o 12 e se rasga); energia-sabia.webp tem 34
   de 320 px (0 a 6 junta, 7 ponto, 8 clarão, 9 a 24 aura que repete, 25 a 32 sobe e some, 33 a aura nascendo). */
window.CLONES = (() => {
'use strict';
const T_FUMACA = 1050, APARECE = 190, SOME = 110;              // APARECE: a carta já está escondida pela nuvem; SOME: idem, ao cair
const JUNTA = 430, SAI = 500, VAI = 340, AURA = 1150, SEGUE = 1150;   // Experiência Compartilhada, em ms; SEGUE: quando o duelo continua
const abre = n => { const i = new Image(); i.src = `imagens/efeitos/${n}.webp?v=1`; i.decode().catch(() => { /* fica o efeito comum */ }); return i; }, fumaca = abre('fumaca'), energia = abre('energia-sabia');
const tem = i => i.complete && i.naturalWidth > 0, limita = v => Math.max(0, Math.min(1, v)), suave = v => { const k = limita(v); return k * k * (3 - 2 * k); };
function carimbo(x, folha, L, i, w, h) { x.drawImage(folha, i % 8 * L, Math.floor(i / 8) * L, L, L, -w / 2, -h / 2, w, h); }
/* Um desenho se funde no seguinte. v: quadro com fração. */
function funde(x, folha, L, v, prox, cx, cy, w, h, giro, alfa, vira) {
  if (alfa <= .01) return; const i = Math.floor(v), f = v - i; x.save(); x.translate(cx, cy); x.rotate(giro); if (vira) x.scale(-1, 1); x.globalCompositeOperation = 'source-over';
  x.globalAlpha = Math.min(1, alfa) * (1 - f * f); carimbo(x, folha, L, i, w, h); if (f > .02) { x.globalAlpha = Math.min(1, alfa) * (1 - (1 - f) * (1 - f)); carimbo(x, folha, L, prox, w, h); } x.restore();
}
/* Em que quadro a nuvem está: estoura depressa, segura cheia e se rasga devagar. */
const RITMO = [[0, 0], [60, 4], [130, 7], [330, 12], [560, 17], [T_FUMACA, 30]];
function quando(ms) { for (let i = 1; i < RITMO.length; i++) if (ms < RITMO[i][0]) { const [a, q] = RITMO[i - 1], [b, r] = RITMO[i]; return q + (r - q) * (ms - a) / (b - a); } return 30; }
/* c: centro e tamanho da carta. Três nuvens de tamanhos e giros diferentes, para o desenho nunca sair igual. */
function nuvem(Q, c, forca = 1) {
  const { x, bola, rnd, solta } = Q, g = rnd(0, 6.28), l = [[0, .1, 1.62, 0, 1], [-.22, .3, 1.2, 25, 0], [.24, -.26, 1.24, 45, 1]].map(([px, py, t, at, v], i) => ({ px: px * c.w, py: py * c.h, t: t * c.h * forca, at, vira: v, g: g + i * 2.2, r: rnd(-.35, .35) }));
  for (let i = 0; i < 16; i++) { const a = rnd(0, 6.28), v = rnd(120, 330) * forca; solta({ x: c.x, y: c.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v * .9, freio: 3.2, g: -30, vida: rnd(.4, .85), tam: rnd(6, 13), cresce: 1.3, alfa: .5, cor: i % 2 ? '#f4f5f7' : '#c9ccd2' }); }
  return Q.correr(T_FUMACA + 50, k => {
    const t0 = k * (T_FUMACA + 50), miolo = suave(t0 / 90) * (1 - suave((t0 - 280) / 170)); if (miolo > 0) { x.globalCompositeOperation = 'source-over'; x.globalAlpha = miolo; const r = c.h * .72 * forca; x.drawImage(bola('#dfe2e7'), c.x - r, c.y - r, r * 2, r * 2); }   // o corpo da nuvem, que esconde a carta
    for (const n of [l[1], l[2], l[0]]) { const ms = t0 - n.at; if (ms <= 0) continue; const v = Math.min(30, quando(ms)), s = limita((ms - 330) / 700); funde(x, fumaca, 300, v, Math.min(30, Math.floor(v) + 1), c.x + n.px * (1 + .5 * s), c.y + n.py * (1 + .3 * s) - s * c.h * .2, n.t * (.88 + .12 * suave(ms / 200) + .16 * s), n.t * (.88 + .12 * suave(ms / 200) + .16 * s), n.g + n.r * ms / 1000, 1 - suave((s - .55) / .45), n.vira); }
  });
}
/* O clone entra: a nuvem estoura no espaço, e a carta já está lá quando ela se abre. */
function surgir(Q, T, l, ordem) {
  const carta = l.querySelector('.carta'), at = ordem * 130, vel = T.vel || 1, minha = T.M; if (!carta) return;
  carta.animate([{ opacity: 0, transform: 'scale(.9)' }, { opacity: 0, transform: 'scale(.9)', offset: .6 }, { opacity: 1, transform: 'scale(1.04)', offset: .8 }, { opacity: 1, transform: 'none' }], { duration: (APARECE + 130) / vel, delay: at / vel, fill: 'backwards' });
  T.pausa(at).then(() => { if (T.M === minha && l.isConnected) nuvem(Q, T.centro(l)); });
}
/* O clone cai: k é a cópia da carta feita por js/efeitos.js. Ela fica até a nuvem a esconder. */
function sumir(Q, k) {
  const x = Q.x; Q.correr(SOME, q => { x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1; const w = k.w * (1 - .08 * q), h = k.h * (1 - .08 * q); x.drawImage(k.img, k.x - w / 2, k.y - h / 2, w, h); });
  nuvem(Q, k, .92);
}
/* O: de onde a energia sai; alvos: funções que dizem onde está cada clone agora; espera: ms até a fumaça da queda se abrir. */
function compartilhar(Q, T, O, alvos, espera) {
  const { x, bola, solta, rnd, um } = Q, minha = T.M, OURO = ['#fff6d8', '#ffd873', '#f0a43a'], onde = alvos.map(f => T.centro(f())), TOTAL = SAI + VAI + AURA, letra = getComputedStyle(document.documentElement).getPropertyValue('--estreita') || 'sans-serif';
  const brilho = (px, py, r, a) => { if (a <= 0) return; x.globalCompositeOperation = 'lighter'; x.globalAlpha = Math.min(1, a); x.drawImage(bola('#c97a1c'), px - r, py - r, r * 2, r * 2); };
  const tocar = () => Q.correr(TOTAL, k => {
    if (T.M !== minha) return; const ms = k * TOTAL, L = O.h * 1.5;
    if (ms < JUNTA + 60) { const j = limita(ms / JUNTA), v = Math.min(6, j * 6.2), a = 1 - suave((ms - JUNTA + 40) / 100), l = L * (1.1 - .55 * suave((j - .55) / .45)); brilho(O.x, O.y, L * .4, .4 * j * a); funde(x, energia, 320, v, Math.min(6, Math.floor(v) + 1), O.x, O.y, l, l, j * j * 2.4, a); }
    if (ms > JUNTA - 60 && ms < SAI + 260) { const e = (ms - JUNTA + 60) / 100, a = suave(e) * (1 - suave((ms - SAI - 60) / 200)); brilho(O.x, O.y, L * .45, .6 * a); funde(x, energia, 320, ms < SAI - 20 ? 7 : 8, 8, O.x, O.y, L, L, 0, a); }
    alvos.forEach((f, i) => {
      const l = f(); if (l) onde[i] = T.centro(l); const c = onde[i], t = ms - SAI - i * 50, dx = c.x - O.x, dy = c.y - O.y, d = Math.hypot(dx, dy) || 1; if (t <= 0) return;
      const m = { x: (O.x + c.x) / 2 - dy / d * d * .16, y: (O.y + c.y) / 2 + dx / d * d * .16 - 26 }, em = u => ({ x: (1 - u) ** 2 * O.x + 2 * u * (1 - u) * m.x + u * u * c.x, y: (1 - u) ** 2 * O.y + 2 * u * (1 - u) * m.y + u * u * c.y });
      if (t < VAI * 1.35) {                                    // o fio de luz que leva a experiência
        const ate = suave(t / VAI), de = suave(t / VAI - .38); x.globalCompositeOperation = 'lighter';
        for (let q = 0; q < 30; q++) { const u = q / 29, p = em(de + (ate - de) * u), r = 2 + 13 * u; x.globalAlpha = .55 * u; x.drawImage(bola('#e8962a'), p.x - r, p.y - r, r * 2, r * 2); x.drawImage(bola('#fff6d8'), p.x - r * .42, p.y - r * .42, r * .84, r * .84); }
        if (ate < 1) { const p = em(ate); solta({ x: p.x, y: p.y, vx: rnd(-50, 50), vy: rnd(-50, 50), vida: rnd(.25, .5), tam: rnd(2, 4), cor: um(OURO), luz: 1 }); }
      }
      const z = t - VAI; if (z <= 0) return;
      const w = c.w * 2.75, h = c.h * 1.62, cy = c.y - c.h * .1, REP = 9, some = limita((z - 640) / 420); brilho(c.x, c.y, c.h * .85, .16 * suave(z / 130) * (1 - suave((z - 500) / 400)));   // a aura abraça a carta, com o meio vazio
      if (z < 150) { const s = suave(z / 130); funde(x, energia, 320, 33, 33, c.x, cy + c.h * .2 * (1 - s), w * (.6 + .4 * s), h * (.6 + .4 * s), 0, suave(z / 50) * (1 - suave((z - 70) / 80))); }
      if (z > 50 && some < .12) { const v = (z / 42) % 16; funde(x, energia, 320, REP + v, REP + (Math.floor(v) + 1) % 16, c.x, cy, w, h, 0, suave((z - 50) / 110) * (1 - suave(some / .12))); }
      if (some > 0) { const v = 25 + some * 7; funde(x, energia, 320, Math.min(32, v), Math.min(32, Math.floor(v) + 1), c.x, cy - some * c.h * .16, w, h, 0, suave(some / .12) * (1 - suave((some - .7) / .3))); }
      const e = limita(z / 160), n = c.h * .2 * (1.5 - .5 * suave(e)); x.save(); x.translate(c.x, c.y - c.h * (.04 + .12 * suave(z / 900))); x.globalCompositeOperation = 'source-over'; x.globalAlpha = suave(e) * (1 - suave((z - 750) / 250));   // o bônus, por cima da aura
      x.font = `800 ${n}px ${letra}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.lineWidth = n * .28; x.strokeStyle = '#1b1a17'; x.strokeText('+1/+1', 0, 0); x.fillStyle = '#ffe9a8'; x.fillText('+1/+1', 0, 0); x.restore();
      if (z < 700 && Math.random() < .6) solta({ x: c.x + rnd(-.6, .6) * c.w, y: c.y + rnd(0, .5) * c.h, vx: rnd(-8, 8), vy: rnd(-150, -60), vida: rnd(.4, .8), tam: rnd(1.5, 3.5), cor: um(OURO), luz: 1 });
    });
  });
  (espera ? T.pausa(espera) : Promise.resolve()).then(() => { if (T.M === minha) tocar(); });
  return T.pausa(espera + (alvos.length ? SEGUE : SAI + 150));
}
return { get pronta() { return tem(fumaca); }, get energia() { return tem(energia); }, surgir, sumir, compartilhar, nuvem };
})();
