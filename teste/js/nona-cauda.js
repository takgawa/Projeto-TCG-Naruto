/* Naruto Jinchūriki. Só visual: não muda regra nenhuma.
   - Cauda nova: a energia vermelha se junta nele, explode e gira em volta da carta, maior a cada cauda.
   - Vitória com nove caudas: a energia estoura, a tela escurece e surge um selo de pedra. As oito marcas dele acendem uma por uma, e o meio
     é a nona. O selo racha e se quebra, dois olhos de luz se abrem atrás dele e a energia toma tudo.
   Folhas em imagens/efeitos/: selo-de-pedra.webp, 4 desenhos de 640 px (apagado, aceso, rachado, em pedaços); energia-rubra.webp, 8 colunas, 34 quadros de 320 px: 0 a 6 junta, 7 a 18 explode, 19 a 24 anel, 25 a 33 se desfaz.
   Sem a energia, ficam as faíscas de antes e o golpe final comum; sem o selo, só os olhos. As caudas são de js/caudas.js. */
window.NONA_CAUDA = (() => {
'use strict';
const NARUTO = 'fogo-naruto-uzumaki-jinchuriki-da-kyubi', L = 320, CORES = ['#fff0e0', '#ff8a5c', '#ff3b2e', '#c4161c'];
const JUNTA = 260, EXPLODE = 330, GIRA = 330, SOLTA = 420, T_CAUDA = JUNTA + EXPLODE + GIRA + SOLTA;
const ESCURO = 1150, SELO = 1120, MARCA = 1650, ENTRE = 115, NONA = 2640, RACHA = 2860, QUEBRA = 3420;   // vitória, em ms: tela preta; o selo surge, a 1ª marca, de uma à outra, o meio, racha, quebra
const ABRE = 3470, ANEL = 3750, CHAMA = 4700, ESTOURA = 5000, VOLTA = 5700, T_VITORIA = 6650;         // os olhos, a energia em volta, ela chega, estoura, a mesa volta
const limita = v => Math.max(0, Math.min(1, v)), suave = v => { const k = limita(v); return k * k * (3 - 2 * k); };
const folha = new Image(); folha.src = 'imagens/efeitos/energia-rubra.webp?v=1'; folha.decode().catch(() => { /* ficam as faíscas comuns */ });
const pedra = new Image(); pedra.src = 'imagens/efeitos/selo-de-pedra.webp?v=1'; pedra.decode().catch(() => { /* ficam só os olhos */ });
const pronta = () => folha.complete && folha.naturalWidth > 0;

/* v: quadro com fração; o desenho se funde no seguinte. */
function energia(x, v, cx, cy, tam, giro, alfa) {
  if (alfa <= .01) return; const i = Math.min(33, Math.floor(v)), f = i < 33 ? v - i : 0, um = (n, a) => { x.globalAlpha = Math.min(1, alfa) * a; x.drawImage(folha, n % 8 * L, Math.floor(n / 8) * L, L, L, -tam / 2, -tam / 2, tam, tam); };
  x.save(); x.translate(cx, cy); x.rotate(giro); x.globalCompositeOperation = 'source-over'; um(i, 1 - f * f); if (f > .02) um(i + 1, 1 - (1 - f) * (1 - f)); x.restore();
}
/* Junta, explode, gira e se desfaz. O anel já aparece por baixo enquanto a explosão se apaga. */
function erupcao(x, ms, cx, cy, tam, giro, alfa) {
  const b = ms - JUNTA, a = b - EXPLODE, s = a - GIRA;
  if (b < 0) { energia(x, limita(ms / JUNTA) * 6, cx, cy, tam * (1.1 - .3 * suave(ms / JUNTA)), giro - ms * .004, alfa * suave(ms / 90)); return; }
  if (b > EXPLODE * .55) { const g = giro + b * .0032; energia(x, s < 0 ? 19 + limita(a / GIRA) * 5 : 25 + limita(s / SOLTA) * 8, cx, cy, tam * (.86 + .22 * suave((b - EXPLODE * .55) / (T_CAUDA - JUNTA - EXPLODE * .55))), g, alfa * suave((b - EXPLODE * .55) / 170)); }
  if (a < 170) energia(x, 7 + limita(b / EXPLODE) * 11, cx, cy, tam * (.72 + .3 * suave(b / EXPLODE)), giro, alfa * (1 - suave(a / 170)));
}
function gotas(Q, c, q, forca) { for (let i = 0; i < q; i++) { const a = Q.rnd(0, 6.28), v = Q.rnd(90, 340) * forca; Q.solta({ x: c.x, y: c.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, freio: 2.4, g: -40, vida: Q.rnd(.4, .9), tam: Q.rnd(2, 6), cor: Q.um(CORES), luz: 1 }); } }

/* n: quantas caudas ele tem agora; espera: quando é ele quem ataca, o tempo de voltar ao lugar. A promessa termina quando a cauda já se abriu; o anel se desfaz por cima do jogo. */
async function ganhar(Q, T, p, slot, n, espera) {
  const era = T.M; if (espera) { await T.pausa(espera); if (T.M !== era) return; }
  const l = T.lugar(p, slot); if (!l) return; const { x, bola } = Q, c = T.centro(l), minha = T.M, giro = Q.rnd(0, 6.28), tam = c.h * (1.5 + .09 * n); let foi = false;
  Q.correr(T_CAUDA, k => {
    if (T.M !== minha) return; const ms = k * T_CAUDA, luz = suave(ms / JUNTA) * (1 - suave((ms - JUNTA - 80) / 500)), r = tam * .5;
    x.globalCompositeOperation = 'lighter'; x.globalAlpha = .55 * luz; x.drawImage(bola('#ff3b2e'), c.x - r, c.y - r, r * 2, r * 2); erupcao(x, ms, c.x, c.y, tam, giro, .96);
    if (!foi && ms >= JUNTA) { foi = true; gotas(Q, c, 16 + n * 3, .8 + n * .06); Q.solta({ x: c.x, y: c.y, forma: 'anel', tam: tam * .3, cor: '#ff8a5c', vida: .42 }); if (navigator.vibrate) try { navigator.vibrate(18 + n * 5); } catch (e) { /* aparelho sem vibração */ } }
  });
  await T.pausa(JUNTA + EXPLODE);
}

/* Um olho de luz, sem pupila: do canto de dentro, baixo, ao de fora, alto. abre: 0 fechado, 1 aberto. lado: -1 esquerdo, 1 direito. */
function olho(x, bola, cx, cy, w, lado, abre, brilho) {
  if (abre <= .01) return; x.save(); x.translate(cx, cy); x.scale(lado, 1); x.rotate(-.34);
  x.globalCompositeOperation = 'lighter'; x.globalAlpha = .5 * brilho * abre; x.drawImage(bola('#ff5a1f'), -w * 1.25, -w * .8, w * 2.5, w * 1.6); x.globalAlpha = .55 * brilho * abre; x.drawImage(bola('#ffb347'), -w * .8, -w * .38, w * 1.6, w * .76);
  const forma = (k, h) => { x.beginPath(); x.moveTo(-w * .5 * k, h * .5); x.bezierCurveTo(-w * .34 * k, h * .02, w * .16 * k, -h * .5, w * .78 * k, -h * .74); x.bezierCurveTo(w * .5 * k, h * .1, w * .1, h * 1.05, -w * .5 * k, h * .5); x.closePath(); };
  x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1; const h = w * .36 * abre, g = x.createLinearGradient(-w * .5, h * .4, w * .66, -h * .6); g.addColorStop(0, '#ff7a22'); g.addColorStop(.3, '#ffe09a'); g.addColorStop(.55, '#fffdf2'); g.addColorStop(.8, '#ffd27a'); g.addColorStop(1, '#ff5a1f');
  x.globalAlpha = .4; forma(1.07, h * 1.2); x.fillStyle = '#e8481a'; x.fill(); x.globalAlpha = 1; forma(1, h); x.fillStyle = g; x.fill(); x.restore();
}
/* O selo com o meio em cx, cy. tam: a célula inteira; o disco ocupa 93% dela. */
function selo(x, bola, ms, cx, cy, tam) {
  const M = 640, um = (n, t, a) => { if (a <= .01) return; x.globalCompositeOperation = 'source-over'; x.globalAlpha = Math.min(1, a); x.drawImage(pedra, n % 2 * M, (n >> 1) * M, M, M, cx - t / 2, cy - t / 2, t, t); };
  const brilho = (cor, px, py, r, a) => { if (a <= .01) return; x.globalCompositeOperation = 'lighter'; x.globalAlpha = Math.min(1, a); x.drawImage(bola(cor), px - r, py - r, r * 2, r * 2); };
  if (ms >= QUEBRA) { const q = (ms - QUEBRA) / 620; if (q < 1) um(3, tam * (1.02 + 1.7 * q * (2 - q) * .8), 1 - suave((q - .35) / .65)); brilho('#ffb48a', cx, cy, tam * .75, 1 - limita((ms - QUEBRA) / 260)); return; }
  const chega = suave((ms - SELO) / 480), racha = suave((ms - RACHA) / 130), pulsa = racha * (.5 + .5 * Math.sin((ms - RACHA) / 34)); um(0, tam, chega);
  for (let k = 0; k < 8; k++) {
    const t = ms - MARCA - k * ENTRE, a = suave(t / 150); if (a <= 0) break; const g = k * Math.PI / 4 - Math.PI / 2, d = tam * .27, clarao = a * (1 - limita(t / 420));
    x.save(); x.beginPath(); x.moveTo(cx, cy); x.arc(cx, cy, tam * .5, g - Math.PI / 8 - .008, g + Math.PI / 8 + .008); x.closePath(); x.clip(); um(1, tam, a); x.restore(); brilho('#ff5a2b', cx + Math.cos(g) * d, cy + Math.sin(g) * d, tam * .2, clarao * .9);
  }
  um(2, tam, racha); const nona = suave((ms - NONA) / 170); brilho('#ff3b2e', cx, cy, tam * .24, nona * (.75 + .25 * pulsa)); brilho('#fff0e0', cx, cy, tam * .13, nona * (.6 + .4 * racha));
  brilho('#ff3b2e', cx, cy, tam * .72, .35 * pulsa * racha);
}
const vencedor = G => { const v = G && G.fim ? G.fim.vencedor : -1, n = v >= 0 && G.j[v].frente.find(q => q && q.id === NARUTO && q.caudas >= 9); return n ? { p: v, slot: n.slot } : null; };
async function vitoria(Q, T, v) {
  const { x, bola, rnd, solta, um } = Q, minha = T.M, m = document.getElementById('mesa'), r = m ? m.getBoundingClientRect() : { left: 0, width: innerWidth }, de = Math.max(0, r.left), larg = Math.min(innerWidth, r.left + r.width) - de, W = innerWidth, H = innerHeight;
  const l = T.lugar(v.p, v.slot), meio = { x: de + larg / 2, y: H * .46 }, c = l ? T.centro(l) : { x: meio.x, y: meio.y, w: larg * .2, h: larg * .28 }, S = Math.min(larg, H * .95), tudo = Math.hypot(W, H) * 1.35, giro = rnd(0, 6.28), vel = T.vel || 1; let passo = 0, marcas = 0; const tem = pedra.complete && pedra.naturalWidth > 0;
  const tremer = (q, ms) => m && m.animate([[0, 0], [q, -q], [-q, q * .8], [q * .7, q * .5], [-q * .5, -q * .4], [q * .2, 0], [0, 0]].map(([a, b]) => ({ transform: `translate(${a}px,${b}px)` })), { duration: ms / vel }), vibrar = q => { if (navigator.vibrate) try { navigator.vibrate(q); } catch (e) { /* idem */ } };
  await Q.correr(T_VITORIA, (k, dt) => {
    if (T.M !== minha) return; const ms = k * T_VITORIA, fecha = suave(ms / ESCURO), volta = suave((ms - VOLTA) / 600), noite = fecha * (1 - volta);
    // o escuro se fecha em volta dele, até apagar tudo
    if (noite > 0) {
      x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1; const luz = Math.max(1, tudo * .75 * (1 - fecha) + c.h * .5 * (1 - suave((ms - ESCURO + 150) / 350)));
      if (ms < ESCURO + 250) { const g = x.createRadialGradient(c.x, c.y, luz * .35, c.x, c.y, luz); g.addColorStop(0, `rgba(5,1,3,${suave((ms - ESCURO + 200) / 350)})`); g.addColorStop(1, `rgba(5,1,3,${Math.min(1, fecha * 1.25)})`); x.fillStyle = g; } else x.fillStyle = `rgba(5,1,3,${1 - volta})`;
      x.fillRect(0, 0, W, H);
    }
    if (ms < 1500) erupcao(x, ms * T_CAUDA / 1500, c.x, c.y, c.h * 2.9, giro, 1);
    if (!passo && ms >= JUNTA * 1.15) { passo = 1; gotas(Q, c, 60, 1.6); tremer(5, 420); vibrar([40, 40, 60]); }
    if (tem && ms > SELO && ms < QUEBRA + 640) {
      const t = ms < QUEBRA ? 1.2 * suave((ms - MARCA) / 300) + 5 * suave((ms - RACHA) / (QUEBRA - RACHA)) : 0; selo(x, bola, ms, meio.x + Math.sin(ms / 12) * t, meio.y + Math.cos(ms / 10) * t, S * .98 * (.94 + .06 * limita((ms - SELO) / (QUEBRA - SELO))));
      while (marcas < 9 && ms >= (marcas < 8 ? MARCA + marcas * ENTRE : NONA)) { vibrar(marcas < 8 ? 14 : 40); marcas++; }
      if (marcas === 9 && ms >= RACHA) { marcas = 10; vibrar([30, 30, 30, 30, 60]); }
      if (marcas === 10 && ms >= QUEBRA) { marcas = 11; vibrar(110); gotas(Q, meio, 80, S / 260); solta({ x: meio.x, y: meio.y, forma: 'anel', tam: S * .08, cresce: 12, cor: '#ff8a5c', vida: .5 }); }
    }
    // os olhos: abrem devagar, estreitam e se acendem quando a energia chega
    const aceso = suave((ms - CHAMA) / (ESTOURA - CHAMA)), abre = suave((ms - ABRE) / 380) * (1 - .3 * Math.sin(Math.PI * limita((ms - ANEL - 200) / 420))) * (1 + .45 * aceso) * (1 - suave((ms - ESTOURA - 60) / 160)), zoom = 1 + .1 * limita((ms - ABRE) / (ESTOURA - ABRE)) + .12 * aceso;
    if (ms > ABRE && ms < ESTOURA + 260) {
      const t = aceso * 4, ox = meio.x + Math.sin(ms / 13) * t, oy = meio.y + Math.cos(ms / 11) * t, g = S * .8 * zoom, pulsa = .85 + .15 * Math.sin(ms / 130);
      x.globalCompositeOperation = 'lighter'; x.globalAlpha = .3 * suave((ms - ABRE) / 900) * pulsa; x.drawImage(bola('#7a0d10'), ox - g, oy - g * .8, g * 2, g * 1.6);
      const anel = suave((ms - ANEL) / 900) * (1 - suave((ms - ESTOURA) / 120)); energia(x, 19 + (ms / 70) % 5, ox, oy, S * (2.1 - .65 * suave((ms - ANEL) / (ESTOURA - ANEL))), giro + ms * .0011 + aceso * .5, .8 * anel);
      for (const s of [-1, 1]) olho(x, bola, ox + s * S * .2 * zoom, oy, S * .25 * zoom, s, abre, pulsa + aceso * .6);
    }
    if (ms > ESCURO && ms < ESTOURA && rnd(0, 1) < dt * (18 + 60 * aceso)) solta({ x: meio.x + rnd(-.6, .6) * S, y: H * rnd(.55, 1), vx: rnd(-14, 14), vy: -rnd(50, 190), vida: rnd(.6, 1.3), tam: rnd(1.5, 4), cor: um(CORES), luz: 1 });
    // o estouro toma a tela, vira anel e passa por ela
    if (passo === 1 && ms >= ESTOURA) { passo = 2; gotas(Q, meio, 120, 3.2); for (let i = 0; i < 3; i++) solta({ x: meio.x, y: meio.y, forma: 'anel', tam: S * .09, cresce: 14 - i * 3, cor: i ? '#ff5a3c' : '#ffe3c8', vida: .6, atraso: i * .1 }); tremer(11, 700); vibrar([90, 50, 220]); }
    if (ms >= ESTOURA) {
      const q = ms - ESTOURA, abriu = suave(q / 620), clarao = 1 - limita(q / 420); energia(x, 7 + limita(q / 560) * 11, meio.x, meio.y, tudo * (.35 + .95 * abriu), giro, 1 - suave((q - 430) / 330));
      if (q > 380) energia(x, q < 900 ? 19 + (q - 380) / 520 * 5 : 25 + limita((q - 900) / 700) * 8, meio.x, meio.y, tudo * (.85 + .75 * suave((q - 380) / 1200)), giro + q * .0012, suave((q - 380) / 260));
      x.globalCompositeOperation = 'lighter'; x.globalAlpha = clarao * clarao; const f = tudo * .62; x.drawImage(bola('#ffb48a'), meio.x - f, meio.y - f, f * 2, f * 2); x.globalAlpha *= .8; x.drawImage(bola('#fff0e0'), meio.x - f * .5, meio.y - f * .5, f, f);
    }
  });
}
return { ganhar, vitoria, vencedor, T_VITORIA, get pronta() { return pronta(); } };
})();
