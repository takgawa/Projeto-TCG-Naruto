/* Aura dos portões do Rock Lee e do Maito Gai: chamas em volta da carta, que mudam de cor e de altura a cada portão.
   Só visual: não lê nem muda regra nenhuma. Se a folha não carregar, fica a aura comum do estilo.css.
   A folha imagens/efeitos/portoes.webp é cinza sobre preto, em 4 colunas de 352 px: 11 quadros da abertura, uma vaga vazia e 12 da aura contínua.
   A cor é aplicada aqui: para mudar uma, basta trocar o código dela em ESTAGIOS.
   A mesa é refeita a cada jogada, então as telas são guardadas e presas de novo: as chamas não recomeçam. */
window.PORTOES = (() => {
'use strict';
/* topo e lado: tamanho das chamas (1 = o do desenho); forca: opacidade; ms: duração de cada um dos 12 quadros. */
const LEE = 'fogo-rock-lee-genin', GAI = 'fogo-maito-gai-jonin';
const ESTAGIOS = {
  [LEE]: {
    1: { cor: '#4be86a', topo: .5, lado: .6, forca: .8, ms: 63 }, 2: { cor: '#4be86a', topo: .66, lado: .7, forca: .85, ms: 61 },
    3: { cor: '#4be86a', topo: .86, lado: .85, forca: .92, ms: 55 }, 4: { cor: '#4be86a', topo: 1.08, lado: 1, forca: 1, ms: 50 },
    5: { cor: '#b6ff3c', topo: 1.3, lado: 1.1, forca: 1, ms: 36, solta: 'faisca', treme: true }
  },
  [GAI]: {
    6: { cor: '#22d65b', topo: 1.12, lado: 1.05, forca: 1, ms: 47 }, 7: { cor: '#3aa8ff', topo: 1.26, lado: 1.1, forca: 1, ms: 44, solta: 'vapor' },
    8: { cor: '#ff2a1a', topo: 1.45, lado: 1.2, forca: 1, ms: 36, solta: 'brasa' }
  }
};
const N = 416, L = 352, COL = 4, NA = 11, AURA = 12, NC = 12, X0 = 126, X1 = 289, Y0 = 133, Y1 = 360;            // quadro do desenho (na folha, reduzido a L) e, nele, o vão da carta
const soma = l => l.reduce((a, b) => a + b, 0), ABRE = [50, 50, 55, 55, 55, 55, 115, 90, 85, 70, 70], ESTOURO = 6, FORMA = 8, EXPLODE = soma(ABRE.slice(0, ESTOURO)), T_ABRE = soma(ABRE), VOLTA = 7, T_APAGA = 550;
const TOPO = 1.55, LADO = 1.3;                                    // folga da tela em volta da carta
const folha = new Image(); let pronta = false, ultima = null;
const rnd = (a, b) => a + Math.random() * (b - a), limita = (v, a, b) => Math.max(a, Math.min(b, v)), mistura = (a, b, k) => a + (b - a) * k;

/* ---------- cor ---------- */
const tintas = new Map();
/* Do cinza para a cor: preto some, cinza vira a cor cheia, branco vira o centro claro. */
function tinta(cor) {
  let c = tintas.get(cor); if (c) return c;
  const b = [1, 3, 5].map(i => parseInt(cor.slice(i, i + 2), 16)), claro = b.map(v => mistura(v, 255, .84)), lut = new Uint32Array(256);
  for (let v = 0; v < 256; v++) { const k = Math.pow(limita((v - 128) / 118, 0, 1), 1.15), q = b.map((n, i) => Math.round(mistura(n, claro[i], k))); lut[v] = Math.round(255 * Math.min(1, v / 118)) << 24 | q[2] << 16 | q[1] << 8 | q[0]; }
  c = document.createElement('canvas'); c.width = folha.naturalWidth; c.height = folha.naturalHeight; const x = c.getContext('2d', { willReadFrequently: true });
  x.drawImage(folha, 0, 0); const d = x.getImageData(0, 0, c.width, c.height), p = new Uint32Array(d.data.buffer); for (let i = 0; i < p.length; i++) p[i] = lut[p[i] & 255];
  x.putImageData(d, 0, 0); tintas.set(cor, c); return c;
}
/* As cores do ninja ficam prontas assim que ele entra em campo, uma por vez, para a abertura não engasgar. */
function preparar(id) { const l = [...new Set(Object.values(ESTAGIOS[id]).map(e => e.cor))].filter(c => !tintas.has(c)); l.forEach((c, i) => setTimeout(() => { if (ativas.size) tinta(c); }, 500 + i * 350)); }
const nevoa = document.createElement('canvas'); nevoa.width = nevoa.height = 48;
{ const x = nevoa.getContext('2d'), g = x.createRadialGradient(24, 24, 0, 24, 24, 24); g.addColorStop(0, '#dff1ffff'); g.addColorStop(.5, '#a9d8ff70'); g.addColorStop(1, '#6fbaff00'); x.fillStyle = g; x.fillRect(0, 0, 48, 48); }

/* ---------- uma aura ---------- */
function criar(id) {
  const nova = c => { const t = document.createElement('canvas'); t.className = c; t.setAttribute('aria-hidden', 'true'); return t; };
  const atras = nova('telaPortoes'), frente = nova('telaPortoes naFrente'), x = atras.getContext('2d'), y = frente.getContext('2d'), soltos = [];
  let lugar = null, n = 0, est = null, velho = null, abre = -1, apaga = -1, fase = 0, antes = 0, pintou = 0, ligado = false, calmo = false, teto = 2, lentos = 0, g = null, resto = 0, junto = false;

  function medir() {
    if (!lugar || !lugar.isConnected || !lugar.offsetWidth) return;
    const w = lugar.offsetWidth, h = lugar.offsetHeight, e = w / (X1 - X0), f = h / (Y1 - Y0), D = Math.min(teto, devicePixelRatio || 1);
    const l = Math.ceil(X0 * e * LADO), t = Math.ceil(Y0 * f * TOPO), b = Math.ceil((N - Y1) * f), W = Math.round((w + l * 2) * D), H = Math.round((h + t + b) * D), r = w * .03;
    g = { D, e, f, W, H, w, h, l, t, x0: Math.round((l + r) * D), x1: Math.round((l + w - r) * D), y0: Math.round((t + r) * D), y1: Math.round((t + h - r) * D) };
    for (const c of [atras, frente]) { c.style.cssText = `left:${-l}px;top:${-t}px;width:${W / D}px;height:${H / D}px`; if (c.width !== W || c.height !== H) { c.width = W; c.height = H; } }
    if (atras.parentNode) colocar(junto);
  }
  /* Parada, a aura fica na .linha, atrás de todas as cartas. Na abertura e enquanto a carta se mexe, vai para dentro do lugar dela e anda junto. */
  function colocar(dentro) {
    junto = dentro; const pai = dentro ? lugar : lugar.parentNode; if (atras.parentNode !== pai) pai.append(atras);
    atras.style.left = (dentro ? 0 : lugar.offsetLeft) - g.l + 'px'; atras.style.top = (dentro ? 0 : lugar.offsetTop) - g.t + 'px'; atras.style.zIndex = dentro ? -1 : 1;
  }
  const seguir = () => { const d = abre >= 0 || lugar.getAnimations().length > 0; if (d !== junto) colocar(d); };
  /* O vão do desenho encaixa na carta; topo, lados e base esticam cada um por si. */
  function quadro(c, cor, k, alfa, topo, lado, dentro) {
    if (alfa <= .004) return; const im = tinta(cor), sx = k % COL * L, sy = Math.floor(k / COL) * L, q = L / N, D = g.D; c.globalAlpha = Math.min(1, alfa);
    if (dentro) { c.drawImage(im, sx + (X0 + 2) * q, sy + (Y0 + 2) * q, (X1 - X0 - 4) * q, (Y1 - Y0 - 4) * q, g.x0, g.y0, g.x1 - g.x0, g.y1 - g.y0); return; }
    const base = Math.min(1, mistura(.7, 1, lado)), dx = [Math.round(g.x0 - X0 * g.e * lado * D), g.x0, g.x1, Math.round(g.x1 + (N - X1) * g.e * lado * D)], dy = [Math.round(g.y0 - Y0 * g.f * topo * D), g.y0, g.y1, Math.round(g.y1 + (N - Y1) * g.f * base * D)], ox = [0, X0, X1, N].map(v => v * q), oy = [0, Y0, Y1, N].map(v => v * q);
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) if (i !== 1 || j !== 1) c.drawImage(im, sx + ox[i], sy + oy[j], ox[i + 1] - ox[i], oy[j + 1] - oy[j], dx[i], dy[j], dx[i + 1] - dx[i], dy[j + 1] - dy[j]);
  }
  function chamas(e, alfa, k) {                                   // a aura contínua, passando de um quadro ao outro
    const p = fase % NC, i = Math.floor(p), m = limita((p - i - .3) / .7, 0, 1), sopro = calmo ? 1 : 1 + .05 * Math.sin(fase * .55) + .025 * Math.sin(fase * 1.3);
    x.globalCompositeOperation = 'lighter'; quadro(x, e.cor, AURA + i, alfa * (1 - m), e.topo * sopro * k, e.lado * k); quadro(x, e.cor, AURA + (i + 1) % NC, alfa * m, e.topo * sopro * k, e.lado * k); x.globalCompositeOperation = 'source-over';
  }
  function soltar(dt) {
    const tipo = !calmo && est && apaga < 0 && est.solta, w = g.w, h = g.h; resto = tipo ? resto + dt * { faisca: 20, vapor: 9, brasa: 24 }[tipo] : 0;
    for (; resto >= 1; resto--) {
      const l = Math.random() < .5 ? -1 : 1, cima = Math.random() < .55, px = g.l + w / 2 + (cima ? rnd(-.5, .5) * w : l * w * rnd(.5, .68)), py = g.t + (cima ? -h * rnd(0, .12) : h * rnd(.1, .95));
      soltos.push(tipo === 'vapor' ? { tipo, x: px, y: py, vx: rnd(-5, 5), vy: -h * rnd(.22, .42), t: 0, v: rnd(.9, 1.5), r: w * rnd(.13, .22) }
        : tipo === 'brasa' ? { tipo, x: px, y: py, vx: rnd(-9, 9), vy: -h * rnd(.35, .75), t: 0, v: rnd(.6, 1.2), r: w * rnd(.012, .027), f: rnd(0, 6) }
          : { tipo, x: px, y: py, vx: l * rnd(20, 90), vy: -rnd(30, 150), t: 0, v: rnd(.16, .38), r: w * rnd(.011, .019) });
    }
    for (let i = soltos.length; i--;) {
      const p = soltos[i], D = g.D; p.t += dt; if (p.t > p.v) { soltos.splice(i, 1); continue; } const k = p.t / p.v; p.x += p.vx * dt; p.y += p.vy * dt;
      if (p.tipo === 'vapor') { const r = p.r * (1 + k * 1.3) * D; x.globalAlpha = .62 * Math.sin(k * Math.PI); x.drawImage(nevoa, p.x * D - r, p.y * D - r, r * 2, r * 2); }
      else if (p.tipo === 'brasa') { const r = p.r * (1 - k * .5) * D; x.globalAlpha = 1 - k * k; x.fillStyle = k < .35 ? '#ffd27a' : '#ff8a2a'; x.beginPath(); x.arc((p.x + Math.sin(p.f + p.t * 6) * 2) * D, p.y * D, r, 0, 7); x.fill(); }
      else { x.globalAlpha = 1 - k; x.strokeStyle = '#f4ffb0'; x.lineWidth = Math.max(1, p.r * 2 * D); x.beginPath(); x.moveTo(p.x * D, p.y * D); x.lineTo((p.x - p.vx * .06) * D, (p.y - p.vy * .06) * D); x.stroke(); }
    }
  }
  function pintar(dt) {
    x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.clearRect(0, 0, g.W, g.H); if (frente.isConnected) { y.globalAlpha = 1; y.clearRect(0, 0, g.W, g.H); }
    if (apaga >= 0) { const k = 1 - apaga / T_APAGA; if (est) chamas(est, est.forca * k, .35 + .65 * k); soltar(dt); return; }
    if (!est) return;
    if (abre < 0) { chamas(est, est.forca, 1); soltar(dt); return; }
    let i = 0, ms = abre; while (i < NA - 1 && ms >= ABRE[i]) ms -= ABRE[i++];
    const f = limita(ms / ABRE[i], 0, 1), m = limita((f - .5) / .5, 0, 1), topo = Math.max(1, est.topo), lado = Math.max(1, est.lado);
    if (abre < EXPLODE && velho) chamas(velho, velho.forca, 1);     // a aura do portão anterior segue até a explosão
    /* os três últimos quadros já têm a forma da aura e chegam ao tamanho do portão novo */
    const t = q => { const k = limita((q - FORMA + 1) / (NA - FORMA), 0, 1); return [mistura(topo, est.topo, k), mistura(lado, est.lado, k)]; };
    x.globalCompositeOperation = 'lighter'; quadro(x, est.cor, i, 1 - m, ...t(i)); if (i < NA - 1) quadro(x, est.cor, i + 1, m, ...t(i + 1)); x.globalCompositeOperation = 'source-over';
    if (i === NA - 1 && m) { fase = VOLTA; chamas(est, est.forca * m, 1); }
    y.globalCompositeOperation = 'lighter'; if (i > 1 && i <= FORMA) { quadro(y, est.cor, i, .9 * (1 - m), 1, 1, true); if (i < FORMA) quadro(y, est.cor, i + 1, .9 * m, 1, 1, true); } y.globalCompositeOperation = 'source-over';
    soltar(dt);
  }
  function passo(agora) {
    if (!g || !lugar || !atras.isConnected) { ligado = false; return; }
    const dt = limita((agora - antes) / 1000, 0, .1); seguir();
    if (abre < 0 && agora - pintou < 30 && !calmo) { requestAnimationFrame(passo); return; }   // a aura contínua não precisa de 60 quadros por segundo
    antes = agora; pintou = agora;
    lentos = Math.max(0, lentos + (dt > .05 ? 1 : -1)); if (lentos > 25 && teto > 1.2) { teto = 1.2; lentos = 0; medir(); }   // celular lento: desenha com menos pontos
    if (abre >= 0) { abre += dt * 1000; if (abre >= T_ABRE) { abre = -1; velho = null; fase = VOLTA; frente.remove(); if (lugar) lugar.classList.remove('abrindoPortao'); } }
    else if (est && !calmo) fase += dt * 1000 / est.ms;
    if (apaga >= 0) { apaga += dt * 1000; if (apaga >= T_APAGA) { apaga = -1; est = null; soltos.length = 0; atras.remove(); ligado = false; return; } }
    pintar(calmo ? 0 : dt);
    if (calmo && apaga < 0 && !junto) ligado = false; else requestAnimationFrame(passo);
  }
  function acordar() { if (!ligado) { ligado = true; antes = pintou = performance.now() - 16; requestAnimationFrame(passo); } }
  return {
    get n() { return n; }, acordar, medir() { medir(); if (est) acordar(); },
    prender(l, q, quieto) {                                       // l: o .lugar da mesa recém-desenhada; q: portões abertos
      const subiu = q > n; lugar = l; calmo = quieto;
      if (q !== n) {
        const novo = q ? ESTAGIOS[id][q] || null : null; n = q;
        if (novo) { velho = apaga < 0 ? est : null; est = novo; apaga = -1; abre = subiu && !calmo ? 0 : -1; } else if (est) { abre = -1; apaga = calmo ? T_APAGA : 0; }
      }
      if (calmo) { abre = -1; soltos.length = 0; }
      if (!est) { atras.remove(); frente.remove(); return false; }
      junto = abre >= 0; (junto ? l : l.parentNode).append(atras); if (abre >= 0) l.append(frente); else frente.remove(); l.classList.toggle('abrindoPortao', abre >= 0);
      medir(); acordar(); return subiu && abre === 0;
    },
    get treme() { return !!(est && est.treme && apaga < 0); },
    soltar() { atras.remove(); frente.remove(); lugar = null; }
  };
}

/* ---------- ligação com a mesa ---------- */
const ativas = new Map();
/* Chamada por js/efeitos.js a cada redesenho. T: as ferramentas da tela; calmo: "Reduzir efeitos". */
function mesa(T, calmo) {
  ultima = [T, calmo]; const G = T.M && T.M.G; if (!pronta || !G) return; const vistos = new Set();
  G.j.forEach((P, p) => P.frente.forEach((n, s) => {
    if (!n || !ESTAGIOS[n.id]) return; const l = T.lugar(p, s); if (!l) return;
    vistos.add(n.uid); let a = ativas.get(n.uid); if (!a) { ativas.set(n.uid, a = criar(n.id)); preparar(n.id); }
    const abriu = a.prender(l, n.portoes || 0, calmo); l.classList.toggle('comPortoes', n.portoes > 0); l.classList.toggle('tremePortao', a.treme);
    if (abriu) l.querySelector('.carta').animate([{ transform: 'none', filter: 'none' }, { transform: 'scale(.97)', filter: 'brightness(.85)', offset: .3 }, { transform: 'scale(1.1)', filter: 'brightness(1.55)', offset: .48 }, { transform: 'none', filter: 'none' }], { duration: T_ABRE, easing: 'ease-out' });
  }));
  for (const [uid, a] of ativas) if (!vistos.has(uid)) { a.soltar(); ativas.delete(uid); }   // saiu de campo
  if (!ativas.size) tintas.clear();
}
function acompanhar() { for (const a of ativas.values()) if (a.n) a.acordar(); }   // uma carta vai se mexer
function limpar() { for (const a of ativas.values()) a.soltar(); ativas.clear(); tintas.clear(); ultima = null; }
addEventListener('resize', () => { for (const a of ativas.values()) a.medir(); });
folha.src = 'imagens/efeitos/portoes.webp?v=2';
folha.decode().then(() => { pronta = true; if (ultima) mesa(...ultima); }).catch(() => { /* fica a aura comum */ });
return { mesa, acompanhar, limpar, get pronta() { return pronta; } };
})();
