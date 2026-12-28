/* Rasenshuriken do Naruto (Modo Sábio): o chakra se fecha nele, as lâminas de vento crescem, o disco voa girando e se abre no alvo em uma
   esfera de cortes. Cada clone em campo manda um fio de chakra para o disco, que fica um pouco maior. Só visual: não muda regra nenhuma.
   Folhas em imagens/efeitos/: rasenshuriken-disco.webp tem 10 quadros de 480 px, em 5 colunas (0 a 7 as lâminas crescem, 8 inteiro, 9 borrado
   pelo giro); rasenshuriken-esfera.webp tem 10 de 420 px, em 5 colunas (0 clarão, 1 e 2 abre, 3 a 5 repete, 6 a 8 se rasga, 9 bolinha).
   O giro e os cortes soltos são feitos aqui. Sem as folhas, o jutsu usa o vento comum. */
window.RASENSHURIKEN = (() => {
'use strict';
const T_FORMA = 640, T_SEGURA = 190, T_VOA = 340, T_GOLPE = 1240, SEGUE = 600, SOMBRA = .55;   // tempos em ms; SEGUE: quando a mesa muda, com a esfera no auge
const INTEIRO = 8, BORRADO = 9, BOLINHA = 9, RAIOS = [.5, .48, .68, .8, .82, .82, .86, .86, .86];   // RAIOS: tamanho do desenho em cada quadro da esfera
const COR = ['#ffffff', '#d8f1ff', '#7fc4ff'], limita = v => Math.max(0, Math.min(1, v)), suave = v => { const k = limita(v); return k * k * (3 - 2 * k); };
let disco = null, esfera = null;
addEventListener('load', () => setTimeout(() => { const abre = n => { const i = new Image(); i.src = `imagens/efeitos/rasenshuriken-${n}.webp?v=1`; return i.decode().then(() => i); }; Promise.all([abre('disco'), abre('esfera')]).then(l => { [disco, esfera] = l; }, () => { /* fica o vento comum */ }); }, 1700));

/* Q: o pincel de js/efeitos.js; A: quem lança; B: o alvo; carta: a do alvo, que treme; clones: o centro de cada clone de quem lança.
   A promessa termina com a esfera no auge; o resto segue sozinho por cima da mesa. */
async function lancar(Q, A, B, carta, clones, pausa) {
  const { x, bola, solta, correr, rnd, um } = Q, dx = B.x - A.x, dy = B.y - A.y, ang = Math.atan2(dy, dx), D = Math.max(150, Math.min(300, B.w * 2.3)) * (1 + .06 * Math.min(4, clones.length));   // D: diâmetro do disco
  const sombra = a => { if (a > 0) { x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; x.fillStyle = `rgba(4,9,20,${a})`; x.fillRect(0, 0, innerWidth, innerHeight); } };
  const luz = (px, py, r, a) => { if (a <= 0) return; x.globalCompositeOperation = 'lighter'; x.globalAlpha = Math.min(1, a); x.drawImage(bola('#3f97e6'), px - r, py - r, r * 2, r * 2); };
  const quadro = (folha, L, i, px, py, lado, alfa, giro, deita = 1, vira = 1) => {
    if (alfa <= .01 || lado <= 0) return; const e = lado / L; x.save(); x.translate(px, py); x.scale(e, e * deita); x.rotate(giro); if (vira < 0) x.scale(-1, 1); x.globalCompositeOperation = 'source-over'; x.globalAlpha = Math.min(1, alfa);
    x.drawImage(folha, i % 5 * L, Math.floor(i / 5) * L, L, L, -L / 2, -L / 2, L, L); x.restore();
  };
  /* O disco girando: o borrão por baixo e as lâminas por cima, com um rastro curto. v: quadro com fração; forte: quanto já gira. */
  const roda = (v, px, py, lado, giro, forte, deita) => {
    const i = Math.min(INTEIRO, Math.floor(v)), f = i < INTEIRO ? v - i : 0;
    quadro(disco, 480, BORRADO, px, py, lado, .6 * forte, giro, deita);
    if (forte > .3) quadro(disco, 480, i, px, py, lado, .28 * forte, giro - .2, deita);
    quadro(disco, 480, i, px, py, lado, 1 - .15 * forte, giro, deita); if (f) quadro(disco, 480, i + 1, px, py, lado, f, giro, deita);
  };
  const volta = ms => { const t = ms / 1000; return t * 5 + t * t * 9; };          // o giro começa devagar e acelera
  const fio = (C, k) => {                                      // chakra de um clone até o disco
    const m = { x: (C.x + A.x) / 2 + (A.y - C.y) * .22, y: (C.y + A.y) / 2 - Math.abs(A.x - C.x) * .22 - 20 }, em = t => ({ x: (1 - t) ** 2 * C.x + 2 * t * (1 - t) * m.x + t * t * A.x, y: (1 - t) ** 2 * C.y + 2 * t * (1 - t) * m.y + t * t * A.y });
    const de = suave(k * 1.7 - .7), ate = suave(k * 1.7); if (ate <= de) return; x.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 26; i++) { const u = i / 25, p = em(de + (ate - de) * u), r = 3 + 11 * Math.sin(Math.PI * u) ** .8; x.globalAlpha = .5 * Math.sin(Math.PI * Math.min(1, u * 1.1)); x.drawImage(bola('#4fa8f0'), p.x - r, p.y - r, r * 2, r * 2); x.drawImage(bola('#ffffff'), p.x - r * .4, p.y - r * .4, r * .8, r * .8); }
  };

  const T1 = T_FORMA + T_SEGURA, T = T1 + T_VOA; let antes = null;
  await correr(T, q => {
    const ms = q * T, giro = volta(ms);
    if (ms < T1) {
      const k = limita(ms / T_FORMA), cresce = suave((k - .3) / .7), a = suave(k * 3); sombra(SOMBRA * suave(k * 1.5)); clones.forEach((c, i) => fio(c, limita((ms - 40 - i * 45) / 520)));
      luz(A.x, A.y, D * (.3 + .5 * k), .55 * a); if (k < .5) quadro(esfera, 420, BOLINHA, A.x, A.y, D * (.5 + 1.1 * suave(k * 2.6)), a * (1 - suave((k - .3) / .2)), giro * 1.4);
      if (k > .22) roda(cresce * INTEIRO, A.x, A.y, D * (.86 + .14 * cresce), giro, suave((ms - 380) / 380), 1); quadro(disco, 480, 0, A.x, A.y, D * .86, suave((k - .22) / .12) * (1 - cresce * 4), giro);
      const g = rnd(0, 6.28), d = rnd(.5, .85) * D; solta({ x: A.x + Math.cos(g) * d, y: A.y + Math.sin(g) * d, vx: -Math.cos(g) * d * 2.6 - Math.sin(g) * 170, vy: -Math.sin(g) * d * 2.6 + Math.cos(g) * 170, vida: .3, tam: rnd(2, 4.5), cor: um(COR), luz: 1 });
      return;
    }
    const k = (ms - T1) / T_VOA, r = k * k * (.35 + .65 * k) - .1 * Math.sin(Math.PI * Math.min(1, k * 2.4)), P = { x: A.x + dx * r, y: A.y + dy * r }, deita = 1 - .3 * Math.sin(Math.PI * Math.min(1, k * 1.05));   // recua um pouco, dispara e se inclina no caminho
    sombra(SOMBRA); luz(P.x, P.y, D * .85, .5);
    if (antes) for (let i = 3; i; i--) quadro(disco, 480, BORRADO, P.x - (P.x - antes.x) * i * .7, P.y - (P.y - antes.y) * i * .7, D * (1 - i * .06), .26 - i * .05, giro, deita);
    roda(INTEIRO, P.x, P.y, D, giro, 1, deita); antes = P;
    for (let i = 0; i < 3; i++) { const g = rnd(0, 6.28); solta({ x: P.x + Math.cos(g) * D * .45, y: P.y + Math.sin(g) * D * .45 * deita, vx: -Math.sin(g) * 220 - Math.cos(ang) * 90, vy: Math.cos(g) * 220 - Math.sin(ang) * 90, freio: 2, vida: rnd(.18, .4), tam: rnd(2, 4), cor: um(COR), luz: 1 }); }
  });

  const mesa = document.getElementById('mesa'); if (mesa) mesa.animate([{ transform: 'none' }, { transform: 'translate(-7px,5px)' }, { transform: 'translate(7px,-4px)' }, { transform: 'translate(-5px,-3px)' }, { transform: 'translate(3px,2px)' }, { transform: 'none' }], { duration: 340 });
  if (carta) carta.animate(Array.from({ length: 13 }, (_, i) => ({ transform: i % 12 ? `translate(${rnd(-4, 4)}px,${rnd(-4, 4)}px) rotate(${rnd(-2, 2)}deg)` : 'none' })), { duration: 520, delay: 70 });
  for (let i = 0; i < 30; i++) { const g = rnd(0, 6.28), v = rnd(.4, 1) * D * 2.6; solta({ x: B.x, y: B.y, vx: Math.cos(g) * v, vy: Math.sin(g) * v, freio: 2.6, vida: rnd(.3, .7), tam: rnd(2, 5), cor: um(COR), luz: 1 }); }
  const R = D * .56, giro0 = volta(T), cortes = []; let ultimo = 0;
  const corte = (c, ms) => {                                   // um traço fino, que atravessa a esfera e some
    const k = (ms - c.t) / c.dura; if (k < 0 || k >= 1) return; const p = Math.min(1, k * 2.6), de = suave((k - .4) / .6), L = c.l, a = -L + 2 * L * de, b = -L + 2 * L * p, m = (a + b) / 2, h = u => c.curva * (1 - (u / L) ** 2), w = c.w * (1 - k * .6);
    x.save(); x.translate(B.x, B.y); x.rotate(c.g); x.translate(0, c.y); x.globalCompositeOperation = 'lighter';
    for (const [cor, e, al] of [['#4fa8f0', 3.4, .4], ['#ffffff', 1, 1]]) { x.globalAlpha = al * (1 - k * k); x.fillStyle = cor; x.beginPath(); x.moveTo(a, h(a)); x.quadraticCurveTo(m, 2 * h(m) - (h(a) + h(b)) / 2 - w * e, b, h(b)); x.quadraticCurveTo(m, 2 * h(m) - (h(a) + h(b)) / 2 + w * e, a, h(a)); x.fill(); } x.restore();
  };
  const resto = correr(T_GOLPE, q => {
    const ms = q * T_GOLPE, abre = 1 - (1 - limita(ms / 300)) ** 3, r = R * (.22 + .78 * abre) * (1 + .1 * limita((ms - 300) / 900)), fim = limita((ms - 700) / (T_GOLPE - 700));
    sombra(SOMBRA * (1 - suave((ms - 450) / 500))); luz(B.x, B.y, r * 1.55, .75 * (1 - suave((ms - 350) / 500)));
    const poe = (i, a, g, vira) => quadro(esfera, 420, i, B.x, B.y, r * 2 / RAIOS[i], a, g, 1, vira);
    if (ms < 90) roda(INTEIRO, B.x, B.y, D * (1 - .55 * suave(ms / 90)), giro0 + ms * .02, 1 - ms / 90, 1);
    if (ms < 720) { const f = suave((ms - 40) / 160) * (1 - suave((ms - 560) / 160)); x.globalCompositeOperation = 'source-over'; x.globalAlpha = .55 * f; x.drawImage(bola('#0d3a6b'), B.x - r * 1.25, B.y - r * 1.25, r * 2.5, r * 2.5); }   // o fundo azul do domo
    poe(1, suave((ms - 30) / 60) * (1 - suave((ms - 130) / 90)), ms * .004); poe(2, suave((ms - 110) / 80) * (1 - suave((ms - 220) / 90)), ms * .003);
    if (ms > 190 && ms < 800) {                                // cada desenho gira para um lado e se funde no seguinte
      const n = Math.floor((ms - 190) / 85), f = (ms - 190) / 85 - n, um1 = (j, a) => { if (j >= 0) poe(3 + j % 3, a * (1 - suave((ms - 640) / 150)), j * 1.3 + (j % 2 ? -1 : 1) * ms * .0016, j % 2 ? -1 : 1); };
      um1(n - 1, 1 - suave(f * 1.3 - .3)); um1(n, suave(f * 1.6) * suave((ms - 190) / 70));
    }
    [[6, 640, 940], [7, 830, 1090], [8, 980, 1240]].forEach(([i, de, ate]) => { if (ms > de && ms < ate) poe(i, suave((ms - de) / 90) * (1 - suave((ms - ate + 130) / 130)), .4 + ms * .0011); });
    if (ms < 170) quadro(esfera, 420, 0, B.x, B.y, D * (.9 + 1.1 * suave(ms / 170)), 1 - suave((ms - 60) / 110), .3);
    while (ultimo < ms && ultimo < 690) { ultimo += 30; if (ultimo > 80) { const y = rnd(-.75, .75) * R; cortes.push({ t: ultimo, dura: rnd(130, 210), g: rnd(0, 6.28), y, l: Math.sqrt(R * R - y * y) * rnd(.95, 1.25), curva: rnd(-.28, .28) * R, w: rnd(1.2, 2.8) }); } }
    cortes.forEach(c => corte(c, ms));
    const o = limita((ms - 20) / 420); if (o < 1 && o) { x.globalCompositeOperation = 'lighter'; x.globalAlpha = .8 * (1 - o) ** 1.5; x.strokeStyle = '#cfeaff'; x.lineWidth = 1 + 7 * (1 - o); x.beginPath(); x.arc(B.x, B.y, R * (.4 + 1.6 * (1 - (1 - o) ** 2)), 0, 7); x.stroke(); }
    if (ms > 200 && ms < 900) { const g = rnd(0, 6.28); solta({ x: B.x + Math.cos(g) * r, y: B.y + Math.sin(g) * r, vx: -Math.sin(g) * 260 + Math.cos(g) * 60, vy: Math.cos(g) * 260 + Math.sin(g) * 60 - 60 * fim, freio: 2, vida: rnd(.25, .5), tam: rnd(1.5, 4), cor: um(COR), luz: 1 }); }
  });
  await Promise.race([resto, pausa(SEGUE)]);
}
/* O ninja derrotado dentro da esfera: a cópia da carta é cortada em tiras, que saem girando com o vento. k: a cópia feita por js/efeitos.js. */
function retalhar(Q, k) {
  const { solta, rnd, um } = Q, cx = 5, cy = 14, w = k.w / cx, h = k.h / cy;
  for (let i = 0; i < cx; i++) for (let j = 0; j < cy; j++) {
    const px = (i + .5) * w - k.w / 2, py = (j + .5) * h - k.h / 2, d = Math.hypot(px, py) || 1, v = rnd(130, 300);
    solta({ forma: 'pedaco', img: k.img, sx: i * w * 1.5, sy: j * h * 1.5, sw: w * 1.5, sh: h * 1.5, w, h, x: k.x + px, y: k.y + py, firme: true, atraso: rnd(0, .16), vida: rnd(.4, .75), vx: (px * .55 - py * .9) / d * v, vy: (py * .55 + px * .9) / d * v, freio: 1.2, vg: rnd(3, 10),
      aoSair: p => solta({ x: p.x, y: p.y, vx: p.vx * 1.3, vy: p.vy * 1.3, vida: rnd(.25, .5), tam: rnd(1.5, 3.5), cor: um(COR), luz: 1 }) });
  }
}
return { get pronta() { return !!(disco && esfera); }, lancar, retalhar };
})();
