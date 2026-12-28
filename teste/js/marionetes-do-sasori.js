/* Habilidades do Sasori. Marionete Humana: o pergaminho se desenrola no espaço vazio, o ninja sai do cemitério rival para dentro do selo, volta na
   fumaça de js/clones.js, os fios de chakra o erguem e a carta vira madeira. Núcleo Vivo: o núcleo salta do Sasori e pulsa (também enquanto o dono
   escolhe), a marionete se despedaça e a vida dela volta para o núcleo, que racha e entra na carta. Terceiro Kazekage: chega em um redemoinho de
   areia de ferro e, quando ataca, espinhos brotam no alvo e nos vizinhos feridos pelo Golpe em Área. Só visual: não muda regra nenhuma.
   Folhas em imagens/efeitos/: sasori-pergaminho.webp, 2 x 2 de 512 px (amarrado, cordão solto, aberto, selo aceso); sasori-nucleo.webp, 4 x 4 de 320
   (0 a 7 acende, 8 a 11 bate, 12 a 15 racha); sasori-ferro.webp, 4 x 4 de 384 (0 a 5 cresce, 6 abre, 7 anel, 8 a 12 espinhos, 13 a 15 areia);
   sasori-pecas.webp (bloco, estouro e as peças soltas de PECAS). Sem elas, as cartas pousam e caem como as outras. */
window.SASORI = (() => {
'use strict';
const SASORI = 'vento-sasori-areia-vermelha', KAZEKAGE = 'ficha-terceiro-kazekage';
const PECAS = [[0,384,71,72,-34,36],[71,384,67,71,72,60],[138,384,75,71,-88,86],[213,384,79,66,44,-32],[292,384,69,59,-46,-34],[361,384,58,58,-31,-81],[419,384,60,58,96,-80],[479,384,55,57,-98,-80],[534,384,35,54,-134,9],[569,384,51,54,100,95],[620,384,46,46,23,-80],[666,384,43,44,26,26],[709,384,41,43,20,92],[0,456,52,43,-28,92],[52,456,30,41,53,-118],[82,456,28,37,56,124],[110,456,57,36,110,-3],[167,456,23,35,-52,130],[190,456,33,33,-88,32],[223,456,20,28,-59,-118],[243,456,34,27,-89,-14],[277,456,37,25,134,-44],[314,456,36,24,-136,-39],[350,456,27,20,-134,57],[377,456,29,19,128,48],[406,456,20,19,5,62],[426,456,15,18,-8,-39],[441,456,21,18,66,12],[462,456,18,14,-59,1]];   // [x, y, largura, altura] na folha e o lugar no corpo, a partir do centro
const RUBRO = ['#ffd0c0', '#ff5a48', '#d8322c', '#8a1016'], FERRO = ['#5d626e', '#34373f', '#8b93a6', '#1d1e23'], MADEIRA = ['#b98a55', '#8a5c34', '#d9b07a', '#5f3d22'];
const limita = v => Math.max(0, Math.min(1, v)), suave = v => { const k = limita(v); return k * k * (3 - 2 * k); }, passa = v => { const k = limita(v) - 1; return 1 + 2.2 * k * k * k + 1.2 * k * k; };   // passa: chega, passa um pouco e volta
const F = {}; let prontas = 0; const pronta = () => prontas === 4, $ = s => document.querySelector(s);
addEventListener('load', () => setTimeout(() => ['pergaminho', 'nucleo', 'ferro', 'pecas'].forEach(n => { const i = new Image(); i.src = `imagens/efeitos/sasori-${n}.webp?v=1`; i.decode().then(() => { F[n] = i; prontas++; }, () => { /* fica o efeito comum */ }); }), 2100));
/* Lista de [quadro, quando entra, quanto leva]: um entra por cima do outro, que só então some. */
function camadas(lista, ms) { let i = 0; while (i + 1 < lista.length && ms >= lista[i + 1][1]) i++; const [q, de, leva] = lista[i], k = suave((ms - de) / leva), r = []; if (i && k < 1) r.push([lista[i - 1][0], Math.min(1, (1 - k) / .4)]); r.push([q, k]); return r; }
const luz = (Q, cor, px, py, r, a) => { if (a <= 0 || r <= 0) return; const { x, bola } = Q; x.globalCompositeOperation = 'lighter'; x.globalAlpha = Math.min(1, a); x.drawImage(bola(cor), px - r, py - r, r * 2, r * 2); x.globalCompositeOperation = 'source-over'; };
const sombra = (Q, a) => { if (a <= 0) return; const { x } = Q; x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1; x.fillStyle = `rgba(10,6,12,${a})`; x.fillRect(0, 0, innerWidth, innerHeight); };
function quadro(Q, folha, L, q, px, py, w, h, a, giro = 0) { if (a <= .01) return; const { x } = Q; x.save(); x.translate(px, py); if (giro) x.rotate(giro); x.globalCompositeOperation = 'source-over'; x.globalAlpha = Math.min(1, a); x.drawImage(F[folha], q % 4 * L, Math.floor(q / 4) * L, L, L, -w / 2, -h / 2, w, h); x.restore(); }
const mesaTreme = (f, ms, vel) => { const m = $('#mesa'); if (m) m.animate([[0, 0], [-.4, 1], [.5, -.6], [-.3, .4], [0, 0]].map(q => ({ transform: `translate(${q[0] * f}px,${q[1] * f}px)` })), { duration: ms / vel }); };
const vibrar = v => { if (navigator.vibrate) try { navigator.vibrate(v); } catch (e) { /* aparelho sem vibração */ } };
const dentro = (c, m) => Math.max(m, Math.min(innerWidth - m, c));
const rotulo = (c, y) => ({ x: dentro(c.x, 122), y: Math.max(20, Math.min(innerHeight - 20, y)) });

/* Os fios de chakra de js/fios-de-chakra.js, da carta em A até a carta em c. cresce: até onde chegaram; tenso: 0 ondulam, 1 esticados. */
function fios(Q, A, c, cresce, tenso, ms, alfa) { if (!window.FIOS) return; const m = FIOS.mao(A); FIOS.feixe(Q, m, FIOS.pontas(m, c), { ms, cresce, frouxo: (1 - tenso) * .8, luz: tenso > .9 ? ms % 620 / 620 : 0, brilho: tenso * .4, alfa }); }
const doSasori = (T, p) => { const n = T.G.j[p].frente.find(q => q && q.id === SASORI); return n ? () => T.lugar(p, n.slot) : null; };
/* A carta em l sobe presa nos fios, balança e cai na mesa. */
function erguer(T, l, at, ms) {
  const v = T.vel || 1, k = q => q; l.style.zIndex = 22;
  l.animate([{ transform: 'none', easing: 'ease-out' }, { transform: 'translateY(-15%) scale(1.13) rotate(-3.5deg)', offset: k(.2), easing: 'ease-in-out' }, { transform: 'translateY(-11%) scale(1.12) rotate(3deg)', offset: k(.45), easing: 'ease-in-out' }, { transform: 'translateY(-15%) scale(1.13) rotate(-1.5deg)', offset: k(.68), easing: 'ease-in-out' }, { transform: 'translateY(-16%) scale(1.14)', offset: k(.84), easing: 'cubic-bezier(.7,0,1,.6)' }, { transform: 'none' }], { duration: ms / v, delay: at / v }).finished.then(() => { l.style.zIndex = ''; }, () => {});
}
function poeira(Q, c, cores, n) { const { solta, rnd, um } = Q; for (let i = 0; i < n; i++) { const s = i % 2 ? 1 : -1; solta({ x: c.x + s * rnd(0, c.w * .5), y: c.y + c.h * .46, vx: s * rnd(40, 210), vy: rnd(-110, -5), g: 260, freio: 2, vida: rnd(.3, .65), tam: rnd(2, 5), cor: um(cores), forma: 'grao', vg: rnd(-6, 6) }); } }

// ---------- Marionete Humana ----------
const P = 512, X0 = 48, X1 = 464, ROLO = 54, Y0 = 89, Y1 = 432, SELO = 100;   // no pergaminho aberto: as pontas, a largura de cada rolo, a altura e o raio do selo
const ABERTO = 620, ENGOLE = 1000, SAI = 1160, LIGA = 1430, SOBE = 1640, DURA = 1050, CAI = SOBE + DURA;   // em ms; ENGOLE: o ninja entra no selo; SAI: a fumaça; DURA: tempo suspenso
function pergaminho(Q, cx, cy, e, abre, aceso, alfa) {
  if (alfa <= .01) return; const { x } = Q, im = F.pergaminho, alto = (Y1 - Y0) * e, topo = cy - alto / 2, meia = ((X1 - X0) / 2 - ROLO) * abre, larg = meia * e, rolo = ROLO * e; x.save(); x.globalCompositeOperation = 'source-over'; x.globalAlpha = alfa;
  const meio = q => x.drawImage(im, q % 2 * P + P / 2 - meia - 1, P + Y0, meia * 2 + 2, Y1 - Y0, cx - larg - e, topo, larg * 2 + e * 2, alto);
  if (meia > 1) { meio(2); if (aceso > 0) { x.save(); x.beginPath(); x.arc(cx, cy, Math.max(1, aceso * SELO * 1.3 * e), 0, 7); x.clip(); meio(3); x.restore(); } }
  x.drawImage(im, X0, P + Y0, ROLO, Y1 - Y0, cx - larg - rolo, topo, rolo, alto); x.drawImage(im, X1 - ROLO, P + Y0, ROLO, Y1 - Y0, cx + larg, topo, rolo, alto); x.restore();
}
async function transformar(Q, T, p, slot, rotular) {
  const l = T.lugar(p, slot), carta = l && l.querySelector('.carta'); if (!carta) return; const { x, solta, rnd, um } = Q, minha = T.M, vel = T.vel || 1, c = T.centro(l), im = carta.querySelector('.ilus'), dono = doSasori(T, p);
  const e = Math.max(c.h * 1.25, 118) / (Y1 - Y0), O = { x: dentro(c.x, (X1 - X0) / 2 * e + 6), y: Math.max((Y1 - Y0) / 2 * e + 4, Math.min(innerHeight - (Y1 - Y0) / 2 * e - 4, c.y)) }, cem = $(`.terreno.${p === T.eu ? 'dele' : 'meu'} .zcem`), Z = cem ? T.centro(cem) : { x: O.x, y: O.y - c.h * 2, w: c.w }, FIM = CAI + 160;
  let brasa = false, saiu = false, caiu = false; rotular('Marionete Humana', rotulo(O, O.y - (Y1 - Y0) / 2 * e - 14));
  carta.animate([{ opacity: 0 }, { opacity: 0 }], { duration: SAI / vel + 40 }); erguer(T, l, SOBE, DURA);
  if (im) {                                                    // a arte ainda viva por cima, que a madeira apaga de cima para baixo
    const viva = im.cloneNode(); viva.style.cssText += ';filter:none;pointer-events:none'; const s = getComputedStyle(im); if (s.position === 'static') { im.parentNode.style.position = 'relative'; viva.style.cssText += `;position:absolute;left:${im.offsetLeft}px;top:${im.offsetTop}px;width:${im.offsetWidth}px;height:${im.offsetHeight}px`; }
    im.after(viva); viva.animate([{ clipPath: 'inset(0 0 0 0)' }, { clipPath: 'inset(100% 0 0 0)' }], { duration: 560 / vel, delay: (SOBE + 260) / vel, fill: 'both' }).finished.then(() => viva.remove(), () => viva.remove());
  }
  const fim = Q.correr(FIM, (k, dt) => {
    if (T.M !== minha) return; const ms = k * FIM, fecha = suave((ms - SAI - 60) / 300), a = suave(ms / 120) * (1 - suave((ms - SAI - 260) / 160)), y = O.y - c.h * .35 * (1 - passa(ms / 260)), preso = 1 - suave((ms - 210) / 70), solto = suave((ms - 200) / 70) * (1 - suave((ms - 310) / 80));
    sombra(Q, .42 * suave(ms / 250) * (1 - .6 * suave((ms - SAI - 200) / 400)) * (1 - suave((ms - CAI + 260) / 260)));
    const inteiro = (q, b) => { if (b > .01) { x.globalCompositeOperation = 'source-over'; x.globalAlpha = b; x.drawImage(F.pergaminho, q * P, 0, P, P, O.x - P / 2 * e, y - (Y0 + Y1) / 2 * e, P * e, P * e); } };
    if (ms > 300) { const ac = suave((ms - ENGOLE + 170) / 260); pergaminho(Q, O.x, y, e, suave((ms - 310) / (ABERTO - 310)) * (1 - fecha), ac, a); luz(Q, '#ff4a35', O.x, y, SELO * e * 1.7, .55 * ac * (1 - fecha) * a); }
    inteiro(0, a * preso); inteiro(1, a * solto);
    const u = (ms - 430) / (ENGOLE - 430);                      // o ninja voa do cemitério rival e some no selo
    if (u > 0 && u < 1 && im && im.complete && im.naturalWidth) {
      const v = suave(u), w = c.w * (.62 + .5 * Math.sin(Math.PI * u)) * (1 - .82 * suave((u - .62) / .38)), h = w * 1.3, px = Z.x + (O.x - Z.x) * v, py = Z.y + (y - Z.y) * v - Math.sin(Math.PI * v) * c.h * .3, r = Math.max(w / im.naturalWidth, h / im.naturalHeight), sw = w / r, sh = h / r;
      x.save(); x.translate(px, py); x.rotate((1 - u) * .5 + 5 * suave((u - .6) / .4)); x.globalCompositeOperation = 'source-over'; x.globalAlpha = Math.min(1, u * 8) * (1 - suave((u - .9) / .1)); x.fillStyle = '#15131a'; x.fillRect(-w / 2 - 2, -h / 2 - 2, w + 4, h + 4); x.drawImage(im, (im.naturalWidth - sw) / 2, (im.naturalHeight - sh) * .14, sw, sh, -w / 2, -h / 2, w, h); x.fillStyle = `rgba(120,20,30,${.25 + .5 * suave((u - .5) / .5)})`; x.fillRect(-w / 2, -h / 2, w, h); x.restore();
      if (Math.random() < dt * 60) solta({ x: px + rnd(-w, w) * .4, y: py + rnd(-h, h) * .4, vx: rnd(-20, 20), vy: rnd(-20, 20), vida: rnd(.25, .5), tam: rnd(3, 6), cor: um(RUBRO), luz: 1 });
    }
    if (ms > ENGOLE && !brasa) { brasa = true; vibrar(25); solta({ x: O.x, y, forma: 'anel', tam: SELO * e, cor: '#ff5a48', vida: .4 }); for (let i = 0; i < 24; i++) { const g = rnd(0, 6.28), v = rnd(80, 280); solta({ x: O.x, y, vx: Math.cos(g) * v, vy: Math.sin(g) * v, freio: 2.6, vida: rnd(.3, .6), tam: rnd(3, 6), cor: um(RUBRO), luz: 1 }); } }
    if (ms > SAI && !saiu) { saiu = true; if (l.isConnected && window.CLONES && CLONES.pronta) CLONES.surgir(Q, T, l, 0); }
    const de = dono && dono();
    if (de && ms > LIGA) { const A = T.centro(de), B = T.centro(l), larga = suave((ms - CAI + 170) / 170); fios(Q, A, { x: B.x, y: B.y, w: c.w, h: B.h }, suave((ms - LIGA) / 190) * (1 - larga), suave((ms - SOBE) / 120), ms, 1 - larga); }
    const t = (ms - SOBE - 260) / 560;                          // a linha da madeira desce pela carta
    if (t > 0 && t < 1) { const B = T.centro(l), ly = B.y - B.h * .46 + B.h * .72 * t; luz(Q, '#e8b060', B.x, ly, B.w * .42, .5 * Math.sin(Math.PI * t)); for (let i = 0; i < 3; i++) if (Math.random() < dt * 60) solta({ x: B.x + rnd(-.46, .46) * B.w, y: ly, vx: rnd(-70, 70), vy: rnd(-90, 10), g: 420, vida: rnd(.35, .7), tam: rnd(2, 5), cor: um(MADEIRA), forma: 'grao', vg: rnd(-9, 9), firme: true }); }
    if (ms > CAI && !caiu) { caiu = true; poeira(Q, c, MADEIRA, 22); mesaTreme(4, 180, vel); vibrar(35); }
  });
  await Promise.race([fim, T.pausa(FIM)]);
}

// ---------- Terceiro Kazekage: a chegada ----------
const CRESCE = [[0, 0, 60], [1, 90, 90], [2, 200, 100], [3, 320, 110], [4, 450, 120], [5, 590, 130]], ABRE = 900, SURGE = 980, PRENDE = 1080, TETO = 1230, SOLTA = 1980;
function redemoinho(Q, q, a, px, base, S, ms) {                 // em fatias, cada uma um pouco para o lado: a coluna de ferro gira
  if (a <= .01) return; const { x } = Q, N = 26, f = 384 / N; x.globalCompositeOperation = 'source-over'; x.globalAlpha = Math.min(1, a); const topo = base - S * .93;
  for (let i = 0; i < N; i++) { const s = 1 - i / N, o = Math.sin(ms * .021 + i * .55) * S * .022 * s; x.drawImage(F.ferro, q % 4 * 384, Math.floor(q / 4) * 384 + i * f, 384, f, px - S / 2 + o, topo + i * S / N, S, S / N + .7); }
}
async function chegar(Q, T, p, slot, espera, rotular) {
  const l = T.lugar(p, slot), carta = l && l.querySelector('.carta'); if (!carta) return; const { x, solta, rnd, um } = Q, minha = T.M, vel = T.vel || 1, c = T.centro(l), S = Math.max(c.h * 1.75, 150), base = c.y + c.h * .56, dono = doSasori(T, p), FIM = SOLTA + 200; let caiu = false;
  carta.animate([{ opacity: 0 }, { opacity: 0 }], { duration: (espera + SURGE) / vel + 30 });
  if (espera) await T.pausa(espera); if (T.M !== minha) return; rotular('Terceiro Kazekage', rotulo(c, c.y + c.h * .74));
  carta.animate([{ opacity: 0, filter: 'brightness(.1)' }, { opacity: 0, filter: 'brightness(.1)', offset: SURGE / 1500 }, { opacity: 1, filter: 'brightness(.25)', offset: (SURGE + 90) / 1500 }, { opacity: 1, filter: 'none' }], { duration: 1500 / vel }); erguer(T, l, TETO, SOLTA - TETO);
  const graos = Array.from({ length: 34 }, () => ({ g: rnd(0, 6.28), v: rnd(.009, .016), h: rnd(.05, .95), t: rnd(1.6, 4), c: um(FERRO) }));
  const volta = (tras, ms, a) => { x.globalCompositeOperation = 'source-over'; for (const q of graos) { const w = q.g + ms * q.v; if (Math.sin(w) < 0 !== tras) continue; const cresce = suave(ms / 650), r = S * (.16 + .27 * q.h) * cresce; x.globalAlpha = a; x.fillStyle = q.c; x.fillRect(c.x + Math.cos(w) * r - q.t / 2, base - S * .82 * q.h * cresce + Math.sin(w) * r * .22, q.t * 1.7, q.t * .8); } };
  const fim = Q.correr(FIM, k => {
    if (T.M !== minha) return; const ms = k * FIM, vai = suave((ms - ABRE) / 130), a = 1 - suave((ms - ABRE - 60) / 110);
    sombra(Q, .4 * suave(ms / 300) * (1 - suave((ms - 1250) / 400)));
    if (a > 0) { x.globalAlpha = .45 * suave(ms / 300) * a; x.drawImage(Q.bola('#000000'), c.x - S * .4, base - S * .1, S * .8, S * .2); volta(true, ms, a); for (const [q, b] of camadas(CRESCE, ms)) redemoinho(Q, q, b * a, c.x, base, S * (.94 + .06 * suave(ms / 700)), ms); volta(false, ms, a); }
    if (vai > 0) {                                              // a coluna vira uma roda de ferro, que se abre e mostra a carta
      const t = ms - ABRE, r = passa(t / 260), some = suave((t - 220) / 150), s6 = S * (.62 + .45 * r), s7 = S * (1.05 + .75 * suave((t - 200) / 450)), g = t * .0052;
      quadro(Q, 'ferro', 384, 6, c.x, c.y, s6, s6, vai * (1 - some), g); quadro(Q, 'ferro', 384, 7, c.x, c.y, s7, s7, suave((t - 190) / 110) * (1 - suave((t - 430) / 230)), g);
      if (t < 360) for (let i = 0; i < 3; i++) { const w = rnd(0, 6.28), v = rnd(140, 420); solta({ x: c.x + Math.cos(w) * S * .3, y: c.y + Math.sin(w) * S * .3, vx: Math.cos(w + .9) * v, vy: Math.sin(w + .9) * v, g: 240, freio: 1.8, vida: rnd(.35, .75), tam: rnd(1.6, 4.2), cor: um(FERRO), forma: 'grao', firme: true }); }
    }
    const de = dono && dono(); if (de && ms > PRENDE) { const B = T.centro(l), larga = suave((ms - SOLTA + 150) / 150); fios(Q, T.centro(de), { x: B.x, y: B.y, w: c.w, h: B.h }, suave((ms - PRENDE) / 170) * (1 - larga), suave((ms - TETO) / 120), ms, 1 - larga); }
    if (ms > SOLTA && !caiu) { caiu = true; poeira(Q, c, FERRO, 30); mesaTreme(6, 220, vel); vibrar(45); }
  });
  await Promise.race([fim, T.pausa(FIM)]);
}
/* Os espinhos do ataque: c, a carta ferida; forca: 1 no alvo, menos nos vizinhos. */
const BROTA = [[8, 0, 30], [9, 40, 40], [10, 85, 45], [11, 135, 50], [12, 200, 80]], RACHA = [[12, 0, 1], [13, 0, 90], [14, 130, 110], [15, 290, 140]], FICA = 560, ESPINHOS = 1120;
function brotar(Q, T, c, forca, at, preso) {              // preso: a imagem da carta derrotada, que os espinhos atravessam e levam para a areia
  const { solta, rnd, um } = Q, minha = T.M, S = Math.max(c.h * 1.5, 120) * forca, base = c.y + c.h * .52; let abriu = false, ruiu = false;
  return Q.correr(ESPINHOS + at, k => {
    const ms = k * (ESPINHOS + at) - at; if (T.M !== minha) return;
    if (preso) { const { x } = Q, cai = suave((ms - FICA) / 330), y = preso.y - preso.h * .05 * passa(ms / 200) + preso.h * .3 * cai, w = preso.w, h = preso.h * (1 - .45 * cai); x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1 - suave((ms - FICA - 90) / 260); x.drawImage(preso.img, preso.x - w / 2, y - h / 2, w, h); x.globalAlpha *= .72 * suave((ms - 60) / 380); x.fillStyle = '#16171c'; x.fillRect(preso.x - w / 2, y - h / 2, w, h); }
    if (ms <= 0) return; const cresce = passa(ms / 230), h = S * (.55 + .45 * cresce), a = 1 - suave((ms - ESPINHOS + 260) / 260);
    for (const [q, b] of ms < FICA ? camadas(BROTA, ms) : camadas(RACHA, ms - FICA)) quadro(Q, 'ferro', 384, q, c.x, base - h * .4, S, h, a * b);
    if (!abriu && ms > 60) { abriu = true; for (let i = 0; i < 16; i++) { const g = -1.57 + rnd(-1.1, 1.1), v = rnd(120, 420); solta({ x: c.x + rnd(-.3, .3) * S, y: base - S * .05, vx: Math.cos(g) * v, vy: Math.sin(g) * v, g: 760, vida: rnd(.35, .7), tam: rnd(1.8, 4.5), cor: um(FERRO), forma: 'grao', firme: true, vg: rnd(-8, 8) }); } }
    if (!ruiu && ms > FICA + 40) { ruiu = true; for (let i = 0; i < 22; i++) solta({ x: c.x + rnd(-.4, .4) * S, y: base - rnd(.1, .7) * S, vx: rnd(-60, 60), vy: rnd(-60, 20), g: 640, vida: rnd(.35, .6), tam: rnd(1.6, 4), cor: um(FERRO), forma: 'grao', firme: true }); }
  });
}

// ---------- Núcleo Vivo ----------
const NASCE = 1040, RAIO = 230, RACHOU = 300, ESTOURA = 640, VOLTA = 330, QUEBRA = 1040, ENTRA = 1560, ACABA = 1840;   // NASCE: aceso e fora da carta; o resto conta de quando a marionete cai
const ACENDE = [[0, 0, 80], [1, 230, 90], [2, 330, 90], [3, 430, 90], [4, 530, 80], [5, 620, 90], [6, 720, 90], [7, 820, 110]], PARTE = [[12, 0, 90], [13, 130, 90], [14, 270, 110], [15, 420, 90]];
const cenas = {}, presas = {};                                 // por jogador: o núcleo que está na tela; a imagem da marionete que vai se despedaçar
function risco(Q, A, B, de, ate, ms, a) {                       // a vida correndo entre o núcleo e a marionete
  const { x, bola } = Q, dx = B.x - A.x, dy = B.y - A.y, d = Math.hypot(dx, dy) || 1; if (ate <= de) return; x.save(); x.lineCap = x.lineJoin = 'round'; let P;
  for (let f = -1; f < 2; f++) {
    x.beginPath(); for (let i = 0; i <= 24; i++) { const u = de + (ate - de) * i / 24, o = Math.sin(Math.PI * u) * (f * d * .06 + Math.sin(u * 9 + ms * .02 + f * 2) * 7 - Math.min(40, d * .16)); P = { x: A.x + dx * u - dy / d * o, y: A.y + dy * u + dx / d * o }; x.lineTo(P.x, P.y); }
    for (const [w, cor, k] of [[13, '#a01018', .35], [5.5, '#ff4a35', .8], [2, '#ffe2d6', 1]]) { x.globalCompositeOperation = w > 10 ? 'lighter' : 'source-over'; x.globalAlpha = a * k; x.strokeStyle = cor; x.lineWidth = w * (f ? .7 : 1); x.stroke(); }
    x.globalCompositeOperation = 'lighter'; x.globalAlpha = a; x.drawImage(bola('#ff7a5a'), P.x - 13, P.y - 13, 26, 26);
  }
  x.restore();
}
function despedacar(Q, T, m) {                                 // cada peça da folha voa sozinha, com peso
  const { solta, rnd, um } = Q, e = m.S / 384; for (const [sx, sy, w, h, px, py] of PECAS) { const g = Math.atan2(py, px) + rnd(-.25, .25), v = rnd(130, 330) * (w > 40 ? .8 : 1.2); solta({ forma: 'pedaco', img: F.pecas, sx, sy, sw: w, sh: h, w: w * e, h: h * e, x: m.x + px * e * .7, y: m.y + py * e * .7, vx: Math.cos(g) * v, vy: Math.sin(g) * v - 150, g: 820, freio: .5, vida: rnd(.75, 1.15), vg: rnd(-8, 8), firme: true }); }
  for (let i = 0; i < 26; i++) { const g = rnd(0, 6.28), v = rnd(60, 320); solta({ x: m.x, y: m.y, vx: Math.cos(g) * v, vy: Math.sin(g) * v - 60, g: 460, freio: 1.4, vida: rnd(.35, .8), tam: rnd(2, 5), cor: um(MADEIRA), forma: 'grao', vg: rnd(-9, 9), firme: true }); }
  solta({ x: m.x, y: m.y, forma: 'anel', tam: m.S * .34, cor: '#ffd9a0', vida: .4 }); mesaTreme(7, 260, T.vel || 1); vibrar([30, 20, 50]);
}
function marionete(Q, T, s, t) {                                // a que cai: a carta trinca, vira o bloco de peças e estoura
  const m = s.m, { x } = Q; if (!m || m.foi) return; const treme = t > RACHOU - 60 ? Math.sin(t * .19) * m.w * .025 : 0, b = suave((t - RACHOU) / 130), h = m.h * (1 + .05 * suave((t - RACHOU) / 300));
  if (t >= ESTOURA) { m.foi = true; despedacar(Q, T, m); return; }
  x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1; x.drawImage(m.img, m.x - m.w / 2 + treme, m.y - h / 2, m.w, h);
  if (b > 0) { const v = suave((t - ESTOURA + 90) / 90), S = m.S; x.globalAlpha = b * (1 - v * .9); x.drawImage(F.pecas, 0, 0, 384, 384, m.x - S * .5 + treme, m.y - S * .55, S, S * 1.12); if (v > 0) { x.globalAlpha = v; x.drawImage(F.pecas, 384, 0, 384, 384, m.x - S * .55, m.y - S * .55, S * 1.1, S * 1.1); } }
  luz(Q, '#ff6a48', m.x, m.y, m.h * .7, .5 * suave((t - RAIO) / 100) + .4 * suave((t - ESTOURA + 120) / 120));
}
function desenhar(Q, T, s, dt) {
  s.ms += dt * 1000; const { x, solta, rnd, um } = Q, ms = s.ms, l = T.lugar(s.p, s.slot); if (l && l.querySelector('.carta')) s.B = T.centro(l); const B = s.B, D = Math.max(112, Math.min(230, B.h * 1.3));
  if (s.cai === undefined && s.pedido && ms >= NASCE) s.cai = ms; const t = s.cai === undefined ? -1 : ms - s.cai, entra = t < 0 ? 0 : suave((t - ENTRA) / 240), some = s.sai === undefined ? 1 : 1 - suave((ms - s.sai) / 250);
  sombra(Q, .4 * suave(ms / 300) * (1 - entra) * some * (t < 0 && ms > NASCE ? .45 : 1));
  x.globalAlpha = .6 * suave(ms / 200) * (1 - entra) * some; x.fillStyle = '#0c0408'; x.fillRect(B.x - B.w / 2, B.y - B.h / 2, B.w, B.h);
  const nasce = passa(ms / 420), O = { x: B.x, y: B.y - B.h * .1 * nasce * (1 - entra) + Math.sin(ms * .004) * 3 }, ciclo = (ms - NASCE) % 820, bate = ms < NASCE - 60 ? 0 : Math.max(0, Math.sin(Math.PI * Math.min(1, ciclo / 210))) + .6 * Math.max(0, Math.sin(Math.PI * limita((ciclo - 230) / 190))), quebrou = t > QUEBRA;
  if (s.m) marionete(Q, T, s, t);
  if (s.m && t > 0 && t < ESTOURA) risco(Q, O, s.m, suave((t - RAIO) / 250), suave(t / RAIO), ms, 1);
  if (s.m && t > ESTOURA + 40 && t < ESTOURA + VOLTA + 200) risco(Q, s.m, O, suave((t - ESTOURA - 220) / 260), suave((t - ESTOURA - 40) / (VOLTA - 60)), ms, 1);
  const forte = quebrou ? 0 : Math.max(bate, t > ESTOURA + VOLTA - 60 ? 1.1 : t > 0 && t < RAIO ? .9 : 0), W = D * (.3 + .7 * nasce) * (1 + .07 * Math.min(1, forte)) * (1 - .75 * entra), a = suave(ms / 110) * (1 - suave((entra - .7) / .3)) * some, tr = quebrou && t < QUEBRA + 380 ? Math.sin(ms * .2) * D * .012 : 0;
  luz(Q, '#d8322c', O.x, O.y, W * (.62 + .16 * forte), (quebrou ? .3 * (1 - suave((t - QUEBRA) / 400)) + .5 * entra : .28 * suave((ms - 300) / 500) + .45 * forte) * a);
  if (quebrou) for (const [q, b] of camadas(PARTE, t - QUEBRA)) quadro(Q, 'nucleo', 320, q, O.x + tr, O.y, W, W, a * b);
  else { for (const [q, b] of camadas(ACENDE, ms)) quadro(Q, 'nucleo', 320, q, O.x, O.y, W, W, a * b); quadro(Q, 'nucleo', 320, 9, O.x, O.y, W, W, a * Math.min(1, forte)); }
  if (quebrou && !s.rachou) { s.rachou = true; mesaTreme(4, 200, T.vel || 1); for (let i = 0; i < 16; i++) { const g = rnd(-2.6, -.5), v = rnd(70, 260); solta({ x: O.x + D * .12, y: O.y - D * .3, vx: Math.cos(g) * v, vy: Math.sin(g) * v, g: 620, vida: rnd(.35, .7), tam: rnd(2, 5), cor: um(['#3a3032', '#1b1618', '#ff5a48']), forma: 'grao', vg: rnd(-8, 8), firme: true }); } }
  if (entra > .85 && !s.entrou) { s.entrou = true; solta({ x: B.x, y: B.y, forma: 'anel', tam: B.w * .5, cor: '#ff5a48', vida: .45 }); for (let i = 0; i < 16; i++) { const g = rnd(0, 6.28), v = rnd(60, 220); solta({ x: B.x, y: B.y, vx: Math.cos(g) * v, vy: Math.sin(g) * v, freio: 2.4, vida: rnd(.3, .6), tam: rnd(3, 6), cor: um(RUBRO), luz: 1 }); } if (l) l.animate([{ transform: 'none', filter: 'none' }, { transform: 'scale(1.07)', filter: 'brightness(1.5) saturate(1.4)', offset: .3 }, { transform: 'none', filter: 'none' }], { duration: 380 / (T.vel || 1) }); }
  return t > ACABA || some <= 0;
}
/* A cena dura o quanto o dono demorar para escolher: um trecho emenda no outro, sem apagar a tela. */
function abrir(Q, T, p, slot, B) {
  const s = cenas[p] = { M: T.M, p, slot, B, ms: 0 }; s.fim = new Promise(r => { s.livre = r; });
  const passo = (k, dt) => { if (s.morta) return; if (T.M !== s.M || cenas[p] !== s || desenhar(Q, T, s, dt)) { s.morta = true; if (cenas[p] === s) delete cenas[p]; s.livre(); return; } if (k >= 1) Q.correr(4000, passo); };
  Q.correr(4000, passo); return s;
}
/* A marionete que cai no lugar dele fica na tela até se despedaçar. s: a carta que saiu, com a imagem dela em s.k. */
const golpe = (novos, V) => { const g = novos.find(e => e.t === 'impacto' && !e.puxado && typeof e.alvo === 'number'), n = g && V.j[g.p].frente[g.slot]; return n && n.id === KAZEKAGE ? g : null; };   // o ataque do Terceiro Kazekage
let furados = {};
function segurar(novos, s, V) { if (!pronta()) return false; const g = golpe(novos, V); if (g && s.p !== g.p && Math.abs(s.slot - g.alvo) < 2 && !novos.some(e => e.t === 'nucleoCai' && e.p === s.p && e.slot === s.slot)) { furados[s.slot] = s.k; return true; } if (!novos.some(e => e.t === 'nucleoCai' && e.p === s.p && e.slot === s.slot)) return false; presas[s.p] = Object.assign({ S: Math.max(s.k.h * 1.12, s.k.w * 1.5) }, s.k); return true; }
async function nucleo(Q, T, novos, p, rotular) {
  const e = novos.find(q => q.t === 'nucleo' && q.p === p), cai = novos.some(q => q.t === 'nucleoCai' && q.p === p), m = presas[p], minha = T.M; delete presas[p]; let s = cenas[p];
  if (s && !e && !cai) { if (s.sai === undefined && !s.pedido) s.sai = s.ms; return; }
  if (e) {
    const l = T.lugar(p, e.slot); if (!l) { if (m) despedacar(Q, T, m); return; }
    let segura = !!m; if (m) Q.correr(480, () => { if (segura) { Q.x.globalCompositeOperation = 'source-over'; Q.x.globalAlpha = 1; Q.x.drawImage(m.img, m.x - m.w / 2, m.y - m.h / 2, m.w, m.h); } });   // a marionete espera na mesa
    await T.pausa(440); segura = false; if (T.M !== minha) return; const B = T.centro(l); rotular('Núcleo Vivo', rotulo(B, B.y + B.h * .74)); vibrar(30); s = abrir(Q, T, p, e.slot, B);
  }
  if (cai) { if (!s) { if (m) despedacar(Q, T, m); return; } s.m = m; s.pedido = true; await Promise.race([s.fim, T.pausa(NASCE + ACABA + 300)]); } else await T.pausa(NASCE);
}

/* Depois de a mesa mudar. */
const doTipo = (T, e, f) => { const n = e.t === 'entra' && T.G.j[e.p].frente[e.slot]; return !!n && f(n.id); }, humana = T => id => !!(T.C[id] || {}).humana, terceiro = id => id === KAZEKAGE;
function entra(T, e) { return pronta() && (doTipo(T, e, humana(T)) || doTipo(T, e, terceiro)); }
function contar(Q, T, novos, V, rotular) {
  if (!pronta()) return null; const r = [], unicos = novos.filter((e, i) => entra(T, e) && novos.findIndex(o => o.t === 'entra' && o.p === e.p && o.slot === e.slot) === i);
  unicos.forEach((e, i) => r.push(doTipo(T, e, terceiro) ? chegar(Q, T, e.p, e.slot, i * 200, rotular) : transformar(Q, T, e.p, e.slot, rotular)));
  const g = golpe(novos, V), feitos = furados; furados = {};
  if (g) {
    const feridos = [g.alvo, g.alvo - 1, g.alvo + 1].filter((s, i) => !i || novos.some(e => (e.t === 'dano' || e.t === 'barreira') && e.p !== g.p && e.slot === s)).filter(s => T.lugar(1 - g.p, s));
    feridos.forEach((s, i) => brotar(Q, T, T.centro(T.lugar(1 - g.p, s)), i ? .82 : 1, i ? 110 : 0, feitos[s])); r.push(T.pausa(ESPINHOS - 200));
  }
  for (const p of [0, 1]) if (cenas[p] || presas[p] || novos.some(e => e.t === 'nucleo' && e.p === p)) r.push(nucleo(Q, T, novos, p, rotular));
  return r.length ? Promise.all(r) : null;
}
return { get pronta() { return pronta(); }, entra, segurar, contar, limpar() { furados = {}; for (const p of [0, 1]) { delete cenas[p]; delete presas[p]; } } };
})();
