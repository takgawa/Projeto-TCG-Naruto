/* Habilidades do Hidan. Autossacrifício: a lança surge acima dele, acende, desce de uma vez e crava; a dor se abre em um anel vermelho e
   a lança se desfaz em brasas. Imortal: quando ele cairia, a caveira de Jashin racha e se apaga por cima da carta, os pedaços voltam e os
   olhos se acendem. Só visual: não muda regra nenhuma. O Círculo da Maldição fica em js/circulo-da-maldicao.js.
   Folhas em imagens/efeitos/, em 4 colunas, todas com os quadros no mesmo lugar:
   jashin-lanca.webp, 12 quadros de 384 x 528, com a ponta em (192, 432): 0 a 2 fria, acesa, carregada; 3 a 5 impacto; 6 a 10 cravada, até
   se desfazer; 11 brasas. jashin-anel.webp, 4 de 384, com raio 144. jashin-caveira.webp, 16 de 384. Sem elas, tudo fica como antes. */
window.JASHIN = (() => {
'use strict';
const L = 384, ALTO = 528, PX = 192, PY = 432, RAIO = 144;
const T_SURGE = 260, T_CARREGA = 260, T_CAI = 110, BATE = T_SURGE + T_CARREGA + T_CAI, SOLTA = BATE + 520, T_LANCA = BATE + 1120;   // em ms; SOLTA: quando a mesa muda e o dano aparece
/* [quadro, quando começa a entrar, quanto leva]. Um entra por cima do outro, que só então some. */
const CRAVADA = [[6, 0, 1], [7, 90, 130], [8, 280, 220], [9, 530, 130], [10, 670, 130], [11, 800, 150]];
const CAVEIRA = [[0, 0, 110], [1, 90, 130], [2, 210, 120], [4, 320, 130], [5, 600, 70], [6, 680, 70], [7, 760, 70], [8, 870, 1], [9, 980, 170], [10, 1340, 130], [11, 1470, 130], [12, 1610, 110], [13, 1730, 60], [14, 1900, 260], [15, 2330, 240]];
const PARTE = 870, ACENDE = 1730, T_CAVEIRA = 2900;
const BRASAS = ['#ffd0b8', '#ff5a40', '#e0141c', '#8a0810'], OSSO = ['#efe6d2', '#c9bda4', '#8d2a24'];
const limita = v => Math.max(0, Math.min(1, v)), suave = v => { const k = limita(v); return k * k * (3 - 2 * k); };
const F = {}; let prontas = 0;
addEventListener('load', () => setTimeout(() => ['lanca', 'anel', 'caveira'].forEach(n => { const i = new Image(); i.src = `imagens/efeitos/jashin-${n}.webp?v=1`; i.decode().then(() => { F[n] = i; prontas++; }, () => { /* fica o dano comum */ }); }), 1700));
const pronta = () => prontas === 3;
function mesaTreme(f, ms, vel) { const m = document.getElementById('mesa'); if (m) m.animate([[0, 0], [-.3, 1], [.5, -.6], [-.4, .4], [.2, -.2], [0, 0]].map(q => ({ transform: `translate(${q[0] * f}px,${q[1] * f}px)` })), { duration: ms / vel }); }
/* Em que quadro a sequência está: devolve [quadro, força] de baixo para cima. */
function camadas(lista, ms) {
  let i = 0; while (i + 1 < lista.length && ms >= lista[i + 1][1]) i++;
  const [q, de, leva] = lista[i], k = suave((ms - de) / leva), r = []; if (i && k < 1) r.push([lista[i - 1][0], Math.min(1, (1 - k) / .3)]); r.push([q, k]); return r;
}

// ---------- Autossacrifício ----------
/* A promessa termina quando a mesa pode mudar; a lança acaba de se desfazer por cima do dano. */
async function sacrificar(Q, T, p, slot) {
  const { x, bola, solta, correr, rnd, um } = Q, l0 = T.lugar(p, slot); if (!l0) return; let B = T.centro(l0), bateu = false, conta = 0;
  const D = Math.max(150, Math.min(320, B.h * 1.55)), e = D / L, sobe = B.h * .62;
  const quadro = (i, py, alfa, tam = 1) => { if (alfa <= 0) return; const g = e * tam; x.globalAlpha = Math.min(1, alfa); x.drawImage(F.lanca, i % 4 * L, Math.floor(i / 4) * ALTO, L, ALTO, B.x - PX * g, py - PY * g, L * g, ALTO * g); };
  const luz = (px, py, r, a) => { if (a <= 0) return; x.globalCompositeOperation = 'lighter'; x.globalAlpha = Math.min(1, a); x.drawImage(bola('#ff2a20'), px - r, py - r, r * 2, r * 2); x.globalCompositeOperation = 'source-over'; };
  const fim = correr(T_LANCA, (k, dt) => {
    const ms = k * T_LANCA, l = T.lugar(p, slot); if (l) B = T.centro(l); const Y = B.y + B.h * .1, some = 1 - suave((ms - SOLTA) / 420);
    x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1; x.fillStyle = `rgba(14,0,4,${.5 * suave(ms / 300) * some})`; x.fillRect(0, 0, innerWidth, innerHeight);
    if (ms < BATE) {                                             // perto do alto da tela ela sobe menos, para a lâmina não sumir
      const c = limita((ms - T_SURGE) / T_CARREGA), cai = limita((ms - T_SURGE - T_CARREGA) / T_CAI), alto = Math.min(sobe, Math.max(B.h * .3, (Y - D * .5) / 1.3)) * (1 - .25 * (1 - suave(ms / T_SURGE)) + .3 * suave(c)), y = Y - alto * (1 - cai * cai);
      luz(B.x, y, D * (.2 + .22 * c), .5 * suave(c * 2));
      if (cai > 0) for (const a of [.3, .16]) quadro(1, y - alto * a * cai, .3);   // o vulto da descida
      quadro(0, y, suave(ms / 170)); quadro(1, y, suave((ms - 130) / 180)); quadro(2, y, suave((c - .25) / .6));
      if (c > 0 && !cai && (conta += dt * 60) > 1) { conta = 0; const g = rnd(0, 6.28), r = D * rnd(.25, .45); solta({ x: B.x + Math.cos(g) * r, y: y - D * .12 + Math.sin(g) * r, vx: -Math.cos(g) * r * 3, vy: -Math.sin(g) * r * 3, vida: .28, tam: rnd(2, 4.5), cor: um(BRASAS), luz: 1 }); }
      return;
    }
    const t = ms - BATE;
    if (!bateu) {
      bateu = true; mesaTreme(9, 320, T.vel);
      if (l) l.animate([{ transform: 'none', filter: 'none' }, { transform: 'scale(.9)', filter: 'brightness(1.9) saturate(1.5)', offset: .15 }, { transform: 'scale(1.03)', offset: .5 }, { transform: 'none', filter: 'none' }], { duration: 420 / T.vel, easing: 'ease-out' });
      for (let i = 0; i < 34; i++) { const g = rnd(Math.PI, 2 * Math.PI) + rnd(-.4, .4), v = rnd(90, 430); solta({ x: B.x, y: Y, vx: Math.cos(g) * v, vy: Math.sin(g) * v, g: 380, freio: 1.8, vida: rnd(.3, .75), tam: rnd(2.5, 6), cor: um(BRASAS), luz: 1 }); }
    }
    const r = limita((t - 30) / 640);                            // o anel: abre depressa e freia, afinando até se partir
    if (r > 0 && r < 1) { const raio = D * (.12 + .62 * (1 - Math.pow(1 - r, 2.6))), g = raio / RAIO; for (const [q, a] of camadas([[0, 0, 1], [1, .2, .2], [2, .42, .22], [3, .68, .16]], r)) { x.save(); x.translate(B.x, Y); x.rotate(r * .25); x.globalAlpha = a * (1 - suave((r - .8) / .2)); x.drawImage(F.anel, q * L, 0, L, L, -L / 2 * g, -L / 2 * g, L * g, L * g); x.restore(); } }
    const treme = t < 160 ? Math.sin(t * .11) * 3 * (1 - t / 160) : 0; x.save(); x.translate(treme, 0);
    const fora = t > 930 ? 1 - suave((t - 930) / 180) : 1; for (const [q, a] of camadas(CRAVADA, t)) quadro(q, Y, a * fora); x.restore();
    luz(B.x, Y, D * .5, .75 * (1 - suave(t / 420)));
    quadro(3, Y, 1 - suave((t - 40) / 50)); quadro(4, Y, suave((t - 25) / 35) * (1 - suave((t - 110) / 80)), .9 + t / 900); quadro(5, Y, suave((t - 70) / 50) * (1 - suave((t - 150) / 200)), .86 + .3 * suave(t / 330));
    if (t > 480 && t < 880 && (conta += dt * 90) > 1) { conta = 0; const alto = D * 1.05 * (1 - suave((t - 480) / 370)); solta({ x: B.x + rnd(-.05, .05) * D, y: Y - alto, vx: rnd(-26, 26), vy: rnd(-90, -25), vida: rnd(.35, .75), tam: rnd(2, 5), cor: um(BRASAS), luz: 1 }); }   // de cima para baixo
  });
  await Promise.race([fim, T.pausa(SOLTA)]);
}

// ---------- Imortal ----------
/* A promessa termina quando os olhos se acendem; as brasas seguem por cima da mesa. */
async function erguer(Q, T, p, slot, espera, rotular) {
  const { x, bola, solta, correr, rnd, um } = Q, minha = T.M; if (espera) await T.pausa(espera); const l0 = T.lugar(p, slot); if (T.M !== minha || !l0) return;
  let B = T.centro(l0), partiu = false, acendeu = false, conta = 0; const D = Math.max(160, Math.min(330, B.h * 1.6)), carta = l0.querySelector('.carta');
  if (carta) { const k = ms => ms / T_CAVEIRA, morta = 'grayscale(1) brightness(.4)'; carta.animate([{ filter: 'none' }, { filter: 'none', offset: k(320) }, { filter: morta, offset: k(PARTE) }, { filter: morta, offset: k(ACENDE - 60) }, { filter: 'brightness(1.9) saturate(1.4)', offset: k(ACENDE + 60) }, { filter: 'none', offset: k(ACENDE + 700) }, { filter: 'none' }], { duration: T_CAVEIRA / T.vel }); }
  const fim = correr(T_CAVEIRA, (k, dt) => {
    const ms = k * T_CAVEIRA, l = T.lugar(p, slot); if (l) B = T.centro(l); const sai = suave((ms - 2330) / 560), X = B.x, Y = B.y - B.h * .03;
    x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1; x.fillStyle = `rgba(8,0,3,${.55 * suave(ms / 350) * (1 - suave((ms - ACENDE - 150) / 500))})`; x.fillRect(0, 0, innerWidth, innerHeight);
    const brilho = ms < ACENDE ? .22 * suave(ms / 400) * (1 - suave((ms - PARTE) / 160)) + .5 * suave((ms - 1340) / 380) : (1 - .55 * suave((ms - ACENDE - 80) / 420)) * (1 - sai);
    if (brilho > 0) { const r = D * (ms < ACENDE ? .55 : .85); x.globalCompositeOperation = 'lighter'; x.globalAlpha = brilho; x.drawImage(bola('#e0141c'), X - r, Y - r, r * 2, r * 2); x.globalCompositeOperation = 'source-over'; }
    const racha = ms > 600 && ms < PARTE + 130 ? D * (ms < PARTE ? .008 : .02) : 0, puxa = ms > 1340 && ms < ACENDE ? D * .006 : 0, dx = Math.sin(ms * .19) * (racha + puxa), dy = Math.cos(ms * .23) * racha * .6;
    const tam = 1 + .1 * (1 - suave(ms / 420)) + (ms > PARTE ? .035 * (1 - suave((ms - PARTE) / 200)) : 0) + (ms > ACENDE ? .09 * (1 - suave((ms - ACENDE) / 320)) : 0), G = D * tam;
    for (const [q, a] of camadas(CAVEIRA, ms)) { x.globalAlpha = a * (q === 15 ? 1 - suave((ms - 2560) / 330) : 1); x.drawImage(F.caveira, q % 4 * L, Math.floor(q / 4) * L, L, L, X - G / 2 + dx, Y - G / 2 + dy - D * .1 * sai * (q === 15 ? 1 : 0), G, G); }
    if (ms >= PARTE && !partiu) { partiu = true; mesaTreme(6, 260, T.vel); for (let i = 0; i < 22; i++) { const g = rnd(0, 6.28), v = rnd(60, 280); solta({ x: X + Math.cos(g) * D * .22, y: Y + Math.sin(g) * D * .28, vx: Math.cos(g) * v, vy: Math.sin(g) * v - 40, g: 480, vida: rnd(.4, .8), tam: rnd(2, 5), cor: um(OSSO), forma: 'grao', giro: rnd(0, 6), vg: rnd(-9, 9), firme: true }); } }
    if (ms > 1340 && ms < ACENDE - 60 && (conta += dt * 80) > 1) { conta = 0; const g = rnd(0, 6.28), r = D * rnd(.45, .7); solta({ x: X + Math.cos(g) * r, y: Y + Math.sin(g) * r, vx: -Math.cos(g) * r * 2.6, vy: -Math.sin(g) * r * 2.6, vida: .34, tam: rnd(2.5, 5), cor: um(BRASAS), luz: 1 }); }   // a vida sendo puxada de volta
    if (ms >= ACENDE && !acendeu) { acendeu = true; mesaTreme(4, 220, T.vel); rotular('Imortal', { x: Math.max(80, Math.min(innerWidth - 80, X)), y: Y + D * .5 }); solta({ x: X, y: Y, forma: 'anel', tam: D * .42, cor: '#ff3a30', vida: .5 }); for (let i = 0; i < 30; i++) { const g = rnd(0, 6.28), v = rnd(80, 340); solta({ x: X + Math.cos(g) * D * .2, y: Y + Math.sin(g) * D * .25, vx: Math.cos(g) * v, vy: Math.sin(g) * v, freio: 2.6, vida: rnd(.35, .8), tam: rnd(3, 7), cor: um(BRASAS), luz: 1 }); } }
  });
  await Promise.race([fim, T.pausa(ACENDE + 260)]);
}
/* Depois de a mesa mudar. O número do dano e a dor do Ritual aparecem antes da caveira. */
function contar(Q, T, novos, rotular) {
  if (!pronta()) return null; novos.forEach(e => { const l = e.t === 'sacrificio' && T.lugar(e.p, e.slot); if (l) l.classList.add('cravado'); });   // o número espera a lança se desfazer
  const l = novos.filter(e => e.t === 'imortal' && T.G.j[e.p].frente[e.slot] && T.G.j[e.p].frente[e.slot].id === 'chuva-hidan'); if (!l.length) return null;
  return Promise.all(l.map(e => erguer(Q, T, e.p, e.slot, novos.some(o => o.t === 'dano' && o.de && o.de.p === e.p && /^(ritual|circulo)$/.test(o.de.por)) ? 720 : 300, rotular)));
}
return { sacrificar, contar, get pronta() { return pronta(); } };
})();
