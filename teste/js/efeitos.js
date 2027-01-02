/* Efeitos visuais. Só desenha por cima da mesa: não lê nem muda nada das regras.
   A cada redesenho guarda uma foto do estado; comparando com a foto anterior, sabe o que animar. */
window.EFEITOS = function (T) {
'use strict';
const $ = s => document.querySelector(s), rnd = (a, b) => a + Math.random() * (b - a), um = l => l[Math.floor(Math.random() * l.length)];
const pausa = T.pausa, C = T.C;

// ---------- completos ou reduzidos ----------
let ligado = !matchMedia('(prefers-reduced-motion:reduce)').matches;
try { const g = localStorage.getItem('efeitos'); if (g) ligado = g === 'completos'; } catch (e) { /* sem armazenamento */ }
const aplicar = () => document.body.classList.toggle('calmo', !ligado); aplicar();
function trocar() { ligado = !ligado; try { localStorage.setItem('efeitos', ligado ? 'completos' : 'reduzidos'); } catch (e) { /* idem */ } aplicar(); if (!ligado) { itens.length = tarefas.length = 0; if (window.ESCUDO_DE_AREIA) ESCUDO_DE_AREIA.limpar(); if (window.SHINRA_TENSEI) SHINRA_TENSEI.limpar(); if (window.MARIONETES) MARIONETES.limpar(); } clima(); caudas(); portoes(); circulos(); caixoes(); hiraishin(); fogoNegro(); nevoas(); rinne(); noite(); lotus(); barreiras(); hologramas(); }
const vibrar = p => { if (ligado && navigator.vibrate) try { navigator.vibrate(p); } catch (e) { /* aparelho sem vibração */ } };

// ---------- partículas (uma só tela, parada quando vazia) ----------
const tela = document.createElement('canvas'); tela.id = 'fx'; tela.setAttribute('aria-hidden', 'true'); $('#efeitos').after(tela);
const x = tela.getContext('2d'), itens = [], tarefas = []; let rodando = false, antes = 0, dpr = 1;
const LIMITE = 700;
function medir() { dpr = Math.min(1.5, devicePixelRatio || 1); tela.width = innerWidth * dpr; tela.height = innerHeight * dpr; }
addEventListener('resize', medir); medir();
const bolas = {};
function bola(cor) {                                           // mancha macia, pronta para carimbar
  if (bolas[cor]) return bolas[cor];
  const c = document.createElement('canvas'); c.width = c.height = 48; const g = c.getContext('2d'), r = g.createRadialGradient(24, 24, 0, 24, 24, 24);
  r.addColorStop(0, cor); r.addColorStop(.4, cor + 'b0'); r.addColorStop(1, cor + '00'); g.fillStyle = r; g.fillRect(0, 0, 48, 48); return bolas[cor] = c;
}
const FORMA = {
  bola(p, k) { const r = p.tam * (p.cresce ? 1 + k * p.cresce : 1 - k * .7); x.drawImage(bola(p.cor), -r, -r, r * 2, r * 2); },
  grao(p) { x.fillStyle = p.cor; x.fillRect(-p.tam / 2, -p.tam / 2, p.tam, p.tam); },
  caco(p) { x.fillStyle = p.cor; x.strokeStyle = '#ffffffcc'; x.lineWidth = 1; x.beginPath(); x.moveTo(0, -p.tam); x.lineTo(p.tam * .8, p.tam * .5); x.lineTo(-p.tam * .5, p.tam * .7); x.closePath(); x.fill(); x.stroke(); },
  mais(p) { const t = p.tam, e = t * .36; x.fillStyle = p.cor; x.fillRect(-e / 2, -t / 2, e, t); x.fillRect(-t / 2, -e / 2, t, e); },
  anel(p, k) { x.strokeStyle = p.cor; x.lineWidth = Math.max(1, p.tam * .16 * (1 - k)); x.beginPath(); x.arc(0, 0, p.tam * (.3 + k * (p.cresce || 1.6)), 0, 7); x.stroke(); },
  folha(p) { x.fillStyle = p.cor; x.beginPath(); x.moveTo(-p.tam, 0); x.quadraticCurveTo(0, -p.tam, p.tam, 0); x.quadraticCurveTo(0, p.tam, -p.tam, 0); x.fill(); },
  estrela(p) { x.fillStyle = p.cor; x.beginPath(); for (let i = 0; i < 8; i++) { const r = i % 2 ? p.tam * .28 : p.tam, a = i * Math.PI / 4; x.lineTo(Math.cos(a) * r, Math.sin(a) * r); } x.fill(); x.fillStyle = '#222a'; x.beginPath(); x.arc(0, 0, p.tam * .14, 0, 7); x.fill(); },
  pedaco(p) { x.drawImage(p.img, p.sx, p.sy, p.sw, p.sh, -p.w / 2, -p.h / 2, p.w + .7, p.h + .7); if (p.quente) { x.globalAlpha *= p.quente; x.fillStyle = p.corQuente; x.fillRect(-p.w / 2, -p.h / 2, p.w + .7, p.h + .7); } },
};
function solta(o) { if (itens.length < LIMITE || o.forma === 'pedaco') itens.push(Object.assign({ vx: 0, vy: 0, g: 0, freio: 0, vida: .5, tam: 4, cor: '#ffffff', forma: 'bola', giro: 0, vg: 0, t: 0, atraso: 0 }, o)); acordar(); }
/* Tarefa com duração: f recebe de 0 a 1. A espera tem limite próprio, para nunca travar a partida. */
function correr(ms, f) { let fim; const p = new Promise(r => { fim = r; }); tarefas.push({ t: 0, d: ms / 1000, f, fim }); acordar(); return Promise.race([p, pausa(ms + 200)]); }
function acordar() { if (!rodando) { rodando = true; antes = performance.now(); requestAnimationFrame(quadro); } }
function quadro(agora) {
  const dt = Math.min(.05, Math.max(0, (agora - antes) / 1000)) * T.vel; antes = agora;
  x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, tela.width, tela.height);
  for (let i = tarefas.length - 1; i >= 0; i--) { const t = tarefas[i]; t.t += dt; const k = Math.min(1, t.t / t.d); x.setTransform(dpr, 0, 0, dpr, 0, 0); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; t.f(k, dt); if (k >= 1) { tarefas.splice(tarefas.indexOf(t), 1); t.fim(); } }
  let v = 0;
  for (let i = 0; i < itens.length; i++) {
    const p = itens[i];
    if (p.atraso > 0) { p.atraso -= dt; if (p.forma !== 'pedaco') { itens[v++] = p; continue; } if (p.corQuente) p.quente = Math.max(0, 1 - p.atraso / .13) * .85; }
    else { p.t += dt; if (p.t >= p.vida) continue; if (!p.saiu) { p.saiu = true; if (p.aoSair) p.aoSair(p); } const f = Math.max(0, 1 - p.freio * dt); p.vx *= f; p.vy = p.vy * f + p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.giro += p.vg * dt; }
    const k = p.t / p.vida, c = Math.cos(p.giro), s = Math.sin(p.giro);
    x.globalAlpha = Math.max(0, (p.alfa || 1) * (p.firme ? Math.min(1, (1 - k) * 3) : 1 - k)); x.globalCompositeOperation = p.luz ? 'lighter' : 'source-over';
    x.setTransform(c * dpr, s * dpr, -s * dpr, c * dpr, p.x * dpr, p.y * dpr); FORMA[p.forma](p, k); itens[v++] = p;
  }
  itens.length = v;
  if (itens.length || tarefas.length) requestAnimationFrame(quadro); else { rodando = false; x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, tela.width, tela.height); }
}

// ---------- elementos ----------
const FOGO = ['#fff0a8', '#ffb02e', '#ff6a1f', '#e0341a'], AREIA = ['#e8cd94', '#c99a55', '#a3763c', '#f1ddb0'], OURO = ['#fff3b0', '#ffd24a', '#e0a020'], CHAKRA = ['#e6fbff', '#7fd4ff', '#2f8fe0'], RAIO = ['#ffffff', '#bfe6ff', '#6fb4ff'], SOMBRA = ['#160a22', '#2a0f3d', '#000000'], CINZA = ['#e4e4e0', '#b9bdbb', '#8e9694'], NEGRO = ['#000000', '#12030b', '#7a1030'], KYUBI = ['#ffd0a0', '#ff5a2b', '#c8201a'], VERDE = ['#c9ffd2', '#6fe08a', '#2fa85a'], ROXO = ['#f0c8ff', '#b05ad8', '#6a1f9a'];
const DE = {
  katon: { c: FOGO, luz: 1, g: -140, forma: 'bola', tam: [7, 15] }, raiton: { c: RAIO, luz: 1, g: 0, forma: 'bola', tam: [3, 7] },
  areia: { c: AREIA, g: 260, forma: 'grao', tam: [2, 5] }, ouro: { c: OURO, luz: 1, g: 240, forma: 'grao', tam: [2, 5] },
  chakra: { c: CHAKRA, luz: 1, g: 0, forma: 'bola', tam: [5, 11] }, negro: { c: SOMBRA, g: -120, forma: 'bola', tam: [9, 18] },
  kyubi: { c: KYUBI, luz: 1, g: -90, forma: 'bola', tam: [6, 13] }, relampago: { c: OURO, luz: 1, g: 0, forma: 'bola', tam: [4, 9] },
  vento: { c: ['#ffffff', '#d8f5ea', '#a8dcc8'], luz: 1, g: 0, forma: 'bola', tam: [4, 8] }, metal: { c: ['#ffffff', '#ffe3a1', '#c8d0d4'], luz: 1, g: 200, forma: 'grao', tam: [2, 4] },
  genjutsu: { c: ROXO, luz: 1, g: -30, forma: 'bola', tam: [6, 12] },
};
function estouro(el, p, n, forca) {
  const e = DE[el]; if (!ligado || !e) return;
  for (let i = 0; i < n; i++) { const a = rnd(0, 6.28), v = rnd(.25, 1) * (forca || 240); solta({ x: p.x, y: p.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: e.g, freio: 3, vida: rnd(.3, .65), tam: rnd(...e.tam), cor: um(e.c), luz: e.luz, forma: e.forma, vg: rnd(-6, 6) }); }
  solta({ x: p.x, y: p.y, forma: 'anel', tam: 34, cor: e.c[1], vida: .4 });
}
function raio(A, B, cor, larg) {                               // um traço quebrado, sorteado a cada quadro
  const n = Math.max(4, Math.round(Math.hypot(B.x - A.x, B.y - A.y) / 24)), d = Math.atan2(B.y - A.y, B.x - A.x) + Math.PI / 2;
  x.beginPath(); x.moveTo(A.x, A.y);
  for (let i = 1; i < n; i++) { const k = i / n, o = rnd(-11, 11); x.lineTo(A.x + (B.x - A.x) * k + Math.cos(d) * o, A.y + (B.y - A.y) * k + Math.sin(d) * o); }
  x.lineTo(B.x, B.y); x.globalCompositeOperation = 'lighter'; x.lineCap = 'round'; x.strokeStyle = cor + '55'; x.lineWidth = larg * 3; x.stroke(); x.strokeStyle = '#ffffff'; x.lineWidth = larg; x.stroke();
}
const PINCEL = { x, bola, solta, correr, estouro, rnd, um, FOGO, CHAKRA };   // o que os jutsus com animação própria usam
async function golpe(el, A, B) {                               // técnica indo de A até B
  if (el === 'bolaDeFogo') { if (window.BOLA_DE_FOGO && BOLA_DE_FOGO.pronta) return BOLA_DE_FOGO.lancar(PINCEL, A, B); el = 'katon'; }
  if (el === 'rasengan' || el === 'bijudama') { if (window.RASENGAN && RASENGAN.pronta) return RASENGAN.lancar(PINCEL, A, B, el === 'bijudama'); el = 'chakra'; }
  if (el === 'chidori') { if (proprio(el)) return CHIDORI.lancar(PINCEL, A, B, pausa); el = 'raiton'; }   // js/chidori.js
  if (el === 'raikiri') { if (proprio(el)) return RAIKIRI.lancar(PINCEL, A, B, pausa); el = 'raiton'; }   // js/raikiri.js
  if (el === 'shinra') el = 'chakra'; if (el === 'rasenshuriken') el = 'vento';
  if (el === 'amaterasu') el = 'negro'; if (el === 'jiongu') el = 'raiton'; if (el === 'marionete') el = 'metal';
  if (el === 'dragaoDeFogo' || el === 'pavao') el = 'katon';                     // sem a folha de desenhos, fica o efeito comum
  const e = DE[el], dx = B.x - A.x, dy = B.y - A.y, ang = Math.atan2(dy, dx), em = k => ({ x: A.x + dx * k, y: A.y + dy * k });
  const poe = (p, o) => solta(Object.assign({ x: p.x, y: p.y, vx: rnd(-40, 40), vy: rnd(-40, 40), g: e.g, vida: rnd(.2, .45), tam: rnd(...e.tam), cor: um(e.c), luz: e.luz, forma: e.forma }, o));
  if (el === 'raiton') await correr(300, () => { raio(A, B, '#6fb4ff', 2.5); if (Math.random() < .6) raio(A, B, '#bfe6ff', 1.2); });
  else if (el === 'negro') await correr(420, () => { for (let i = 0; i < 3; i++) { poe({ x: B.x + rnd(-B.w * .45, B.w * .45), y: B.y + B.h * .4 }, { vx: rnd(-15, 15), vy: rnd(-150, -50) }); } solta({ x: B.x + rnd(-B.w * .4, B.w * .4), y: B.y + B.h * .35, vy: rnd(-160, -60), tam: 5, cor: '#b05ad8', luz: 1, vida: .4 }); });
  else if (el === 'genjutsu') await correr(420, (() => { let u = 0; return k => { if (k > u) { u += .3; solta({ x: B.x, y: B.y, forma: 'anel', tam: 44, cor: '#c98aec', vida: .6 }); } poe({ x: B.x + rnd(-30, 30), y: B.y + rnd(-40, 40) }); }; })());
  else if (el === 'areia') await correr(420, k => { for (let i = 0; i < 7; i++) { if (k < .7) { const q = Math.min(1, k / .7), p = em(q); poe({ x: p.x + rnd(-12, 12), y: p.y + rnd(-12, 12) }, { vx: Math.cos(ang) * 120, vy: Math.sin(ang) * 120, g: 60 }); } const a = rnd(0, 6.28), r = B.w * .85; if (k > .5) poe({ x: B.x + Math.cos(a) * r, y: B.y + Math.sin(a) * r }, { vx: -Math.cos(a) * r * 3, vy: -Math.sin(a) * r * 3, g: 0, vida: .3 }); } });
  else if (el === 'metal' || el === 'vento') await correr(260, k => { const p = em(k); x.save(); x.translate(p.x, p.y); if (el === 'metal') { x.rotate(k * 22); FORMA.estrela({ tam: 13, cor: '#dfe6e8' }); } else { x.rotate(ang); x.strokeStyle = '#eafff6'; x.lineCap = 'round'; for (let i = 0; i < 3; i++) { x.lineWidth = 4 - i; x.beginPath(); x.arc(-16 - i * 9, 0, 26 - i * 3, -.95, .95); x.stroke(); } } x.restore(); poe(p, { vida: .2, tam: 3 }); });
  else await correr(340, k => { const p = em(k * k), r = el === 'katon' ? 24 : 19; x.globalCompositeOperation = 'lighter'; x.drawImage(bola(e.c[2]), p.x - r * 1.7, p.y - r * 1.7, r * 3.4, r * 3.4); x.drawImage(bola(e.c[0]), p.x - r, p.y - r, r * 2, r * 2); for (let i = 0; i < 4; i++) poe({ x: p.x + rnd(-9, 9), y: p.y + rnd(-9, 9) }); });
  estouro(el, B, 22);
}
// Elemento do ataque físico de cada ninja
const LUTA = [[/hanzo|ibuse|salamandra/, 'genjutsu'], [/minato/, 'relampago'], [/gaara|shukaku|sentinela|shamon|yashamaru|matsuri|yukata|ebizo/, 'areia'], [/rasa|garimpeiro/, 'ouro'], [/sasuke|kakashi/, 'raiton'], [/pakura|uchiha/, 'katon'], [/jinchuriki/, 'kyubi'], [/naruto|clone|konohamaru/, 'chakra'], [/rock-lee|maito-gai|neji|hashirama/, 'verde'], [/sasori|chiyo|kankuro|karasu|kuroari|sanshouo|marionet|hiruko|pai-e-mae|terceiro-kazekage/, 'metal'], [/fukasaku|temari|kamatari|baki|reto-/, 'vento'], [/kurama/, 'kyubi'], [/kurenai/, 'genjutsu'], [/hayate|genma|raido|maki|tenten/, 'metal']];
DE.verde = { c: VERDE, luz: 1, g: -40, forma: 'bola', tam: [5, 10] };
const elemento = id => { const r = LUTA.find(l => l[0].test(id)); return r ? r[1] : null; };
/* Noite Gai (js/noite-gai.js): se quem ataca é o Maito Gai com o 8º portão aberto, a direção do golpe. Decidido antes de a mesa mudar. */
let doDragao = null;
function acompanhar(e) {
  if (window.CAUDAS) window.CAUDAS.acompanhar(); if (window.PORTOES) window.PORTOES.acompanhar(); doDragao = null; if (e) mirar(e); if (e && ligado && !document.hidden && foto && window.FIOS) FIOS.atacar(PINCEL, T, e.p, e.slot);
  const n = e && ligado && !document.hidden && window.NOITE_GAI && NOITE_GAI.pronta && foto && foto.j[e.p].frente[e.slot]; if (!n || n.portoes !== 8) return false;
  const a = T.lugar(e.p, e.slot), b = T.lugar(1 - e.p, e.alvo); if (!a || !b) return false; const A = T.centro(a), B = T.centro(b), ang = Math.atan2(B.y - A.y, B.x - A.x); if (!NOITE_GAI.atacar(n.uid, a, ang)) return false;
  doDragao = { ang, w: a.offsetWidth }; return true;
}
function rastro(id, a, ms) {                                   // segue a carta durante a investida
  if (doDragao && ligado) { NOITE_GAI.rastro(a, doDragao.ang, ms); return; }
  const el = ligado && elemento(id), e = el && DE[el]; if (!e) return; let u = null;
  correr(ms, () => { if (!a.isConnected) return; const c = T.centro(a); if (u && (el === 'raiton' || el === 'relampago')) raio(u, c, e.c[1], 2); if (!u || Math.hypot(u.x - c.x, u.y - c.y) > 30) u = c; for (let i = 0; i < 4; i++) solta({ x: c.x + rnd(-c.w * .4, c.w * .4), y: c.y + rnd(-c.h * .4, c.h * .4), vx: rnd(-20, 20), vy: rnd(-20, 20), g: e.g * .4, vida: rnd(.25, .5), tam: rnd(...e.tam), cor: um(e.c), luz: e.luz, forma: e.forma }); });
}
/* Escudo de Areia do Gaara (js/escudo-de-areia.js): sobe enquanto o atacante flutua e recebe o golpe quando a mesa muda. */
function escudo(p, slot) { if (ligado && !document.hidden && window.ESCUDO_DE_AREIA && ESCUDO_DE_AREIA.pronta) ESCUDO_DE_AREIA.erguer(() => T.lugar(p, slot)); }
let florDoGolpe = null;                                         // js/lotus.js: o golpe que vai cair agora abre uma flor? Decidido antes de a mesa mudar
function mirar(e) { const n = e && typeof e.slot === 'number' && foto && foto.j[e.p].frente[e.slot]; florDoGolpe = window.LOTUS && ligado && !document.hidden ? LOTUS.tipo(n) : null; }
function impacto(id, p) { if (window.FIOS) FIOS.bateu(); if (!ligado) return; const minha = window.FOLHA_ANIMADA && FOLHA_ANIMADA.minhas.atacar.get(id); if (minha) { doDragao = null; const w = p.w || (T.lugar(T.eu, 0) || {}).offsetWidth || 90, b = { x: p.x, y: p.y, w }; FOLHA_ANIMADA.tocar(PINCEL, minha, b, minha.onde === 'tela' ? { x: innerWidth / 2, y: innerHeight / 2, w } : b); vibrar(30); return; } const d = doDragao; doDragao = null; if (d) { NOITE_GAI.bater(p, d.ang, d.w); vibrar([40, 30, 70]); return; } const el = elemento(id), flor = florDoGolpe; florDoGolpe = null; if (flor) { const l = $('.linha .lugar'); LOTUS.florir(PINCEL, p, l ? l.offsetWidth : 80, flor); } else if (el) estouro(el, p, 26, 300); vibrar(35); }

// ---------- cartas ----------
const folha = (cl, html) => { const d = document.createElement('div'); d.className = cl; d.innerHTML = html || ''; $('#efeitos').append(d); return d; };
async function campeao(id) {                                   // a arte cruza a tela com o nome
  const d = C[id], e = folha('corte', `<div class="fundo"></div><div class="tarja" style="--cor:${T.cor(id)}">${T.arte(id, 'grande', true)}<div class="dizeres"><b>${d.nome}</b><span>${d.titulo || ''}</span></div></div>`);
  vibrar(20); await pausa(1150); e.remove();
}
async function revelar(p, i, id) {                             // armadilha: sai virada da zona, gira e brilha
  const o = $(`.terreno.${p === T.eu ? 'meu' : 'dele'} .tras`), s = o && o.children[i]; if (!s) return;
  const A = T.centro(s), e = folha('revela', `<div class="brilho"></div><div class="vira"><div class="costas virada"></div><div class="frente">${T.cartaHTML(id, { face: C[id] })}</div></div><p>Armadilha</p>`);
  e.style.setProperty('--x', A.x - innerWidth / 2 + 'px'); e.style.setProperty('--y', A.y - innerHeight / 2 + 'px'); s.style.opacity = 0;
  await pausa(1080); e.remove();
}
/* Copia a carta para uma imagem e desfaz em pedacinhos: queimando das bordas para dentro ou levada como areia. */
function copiar(c) {
  const r = c.getBoundingClientRect(), w = Math.round(c.offsetWidth), h = Math.round(c.offsetHeight), q = document.createElement('canvas'); if (!w || !h) return null;
  q.width = w * 1.5; q.height = h * 1.5; const g = q.getContext('2d'); g.scale(1.5, 1.5);
  const f = getComputedStyle(c).borderTopColor, faixa = w * .3, i = c.querySelector('.ilus');
  g.fillStyle = f; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.fillRect(3, 3, w - 6, h - 6);
  if (i && i.complete && i.naturalWidth) { const W = w - 6, H = h - 6 - faixa, k = Math.max(W / i.naturalWidth, H / i.naturalHeight), iw = i.naturalWidth * k, ih = i.naturalHeight * k; g.save(); g.beginPath(); g.rect(3, 3, W, H); g.clip(); g.drawImage(i, 3 - (iw - W) / 2, 3 - (ih - H) * .14, iw, ih); g.restore(); }   // sem recorte na origem: com srcset, o navegador mede a imagem em outra escala
  const n = c.querySelector('.n'); g.fillStyle = '#1b1a17'; g.font = `700 ${Math.max(8, w * .13)}px ${getComputedStyle(n).fontFamily}`; g.textBaseline = 'middle'; g.fillText(n.textContent, 6, h - 3 - faixa / 2, w - 12);
  return { img: q, x: r.left + r.width / 2, y: r.top + r.height / 2, w, h };
}
function desfazer(k, areia, negro) {                           // negro: caiu queimando no Amaterasu
  const cx = 9, cy = 12, w = k.w / cx, h = k.h / cy;
  for (let i = 0; i < cx; i++) for (let j = 0; j < cy; j++) {
    const borda = Math.min(i, cx - 1 - i, (j * cx / cy), (cy - 1 - j) * cx / cy) / (cx / 2);
    solta({ forma: 'pedaco', img: k.img, sx: i * w * 1.5, sy: j * h * 1.5, sw: w * 1.5, sh: h * 1.5, w, h, x: k.x - k.w / 2 + (i + .5) * w, y: k.y - k.h / 2 + (j + .5) * h, firme: true,
      atraso: areia ? .05 + (cx - i + j) / (cx + cy) * .5 + rnd(0, .08) : .06 + borda * .55 + rnd(0, .1), vida: areia ? rnd(.35, .6) : .12, quente: 0, corQuente: negro ? '#14020c' : areia ? '#c99a55' : '#ff7a1f',
      vx: areia ? rnd(60, 190) : 0, vy: areia ? rnd(-90, 20) : -20, g: areia ? 120 : 0, vg: areia ? rnd(-7, 7) : 0,
      aoSair: p => { for (let q = 0; q < 2; q++) solta(areia ? { x: p.x, y: p.y, vx: rnd(60, 220), vy: rnd(-80, 30), g: 100, vida: rnd(.3, .7), tam: rnd(2, 4), cor: um(AREIA), forma: 'grao' } : { x: p.x, y: p.y, vx: rnd(-25, 25), vy: rnd(-90, -20), g: -70, vida: rnd(.25, .6), tam: rnd(4, 9), cor: um(negro ? NEGRO : FOGO), luz: negro ? 0 : 1 }); } });
  }
}
/* Maito Gai derrotado com o 8º portão aberto: a carta queima de cima para baixo e as cinzas sobem. */
// Ninja devolvido: o vento o leva na direção da mão do dono, sem se desfazer como quem é derrotado.
function voar(k, meu) { const e = k.img; e.style.cssText = `position:absolute;left:${k.x - k.w / 2}px;top:${k.y - k.h / 2}px;width:${k.w}px;height:${k.h}px`; $('#efeitos').append(e); e.animate([{ opacity: 1, transform: 'none' }, { opacity: 1, transform: `translate(14px,${meu ? 30 : -30}px) rotate(10deg)`, offset: .4 }, { opacity: 0, transform: `translate(40px,${meu ? 190 : -190}px) rotate(38deg) scale(.55)` }], { duration: 620, easing: 'ease-in', fill: 'forwards' }).onfinish = () => e.remove(); }
function virarCinzas(k) {
  const cx = 9, cy = 12, w = k.w / cx, h = k.h / cy;
  for (let i = 0; i < cx; i++) for (let j = 0; j < cy; j++) solta({ forma: 'pedaco', img: k.img, sx: i * w * 1.5, sy: j * h * 1.5, sw: w * 1.5, sh: h * 1.5, w, h, x: k.x - k.w / 2 + (i + .5) * w, y: k.y - k.h / 2 + (j + .5) * h, firme: true,
    atraso: .12 + j / cy * .8 + rnd(0, .14), vida: .16, quente: 0, corQuente: '#ff3a1a', vy: -24,
    aoSair: p => { for (let q = 0; q < 3; q++) solta({ x: p.x + rnd(-w, w) * .5, y: p.y, vx: rnd(-14, 34), vy: rnd(-95, -30), g: -30, freio: .6, vida: rnd(.8, 1.7), tam: rnd(1.6, 3.8), cor: um(['#8e8a86', '#5d5855', '#c9c4bf']), forma: 'grao', vg: rnd(-5, 5), firme: true }); if (Math.random() < .6) solta({ x: p.x, y: p.y, vx: rnd(-20, 20), vy: rnd(-110, -40), g: -60, vida: rnd(.4, .9), tam: rnd(2.5, 5), cor: um(['#ffd27a', '#ff8a2a', '#ff3a1a']), luz: 1 }); } });
}
const CLONE = 'ficha-clone-das-sombras', fumaca = id => id === CLONE && !!window.CLONES && CLONES.pronta;   // js/clones.js
const doPergaminho = id => /^ficha-(karasu|kuroari|sanshouo)$/.test(id) && !!window.MARIONETES && MARIONETES.invoca;   // js/marionetes.js
function pousar(p, slot, id, ordem, espera) {                          // a carta cai e levanta poeira da vila dela
  const l = T.lugar(p, slot), c = l && l.querySelector('.carta'); if (!c) return; if (fumaca(id) || doPergaminho(id)) return CLONES.surgir(PINCEL, T, l, ordem); if (window.ATRACAO && ATRACAO.vem(id)) return ATRACAO.chegar(PINCEL, T, l, id, espera + ordem * 260);   // js/atracao.js: os Caminhos do Pain
  const minha = window.FOLHA_ANIMADA && FOLHA_ANIMADA.minhas.entrar.get(id); if (minha) setTimeout(() => { if (l.isConnected) { const b = T.centro(l); FOLHA_ANIMADA.tocar(PINCEL, minha, b, minha.onde === 'tela' ? { x: innerWidth / 2, y: innerHeight / 2, w: b.w } : b); } }, ordem * 110 + 200);
  if (window.HOLOGRAMAS) HOLOGRAMAS.entrar(p, slot, ordem * 110 + 420);
  const camp = C[id].campeao, at = ordem * 110, q = camp ? 1.9 : 1.45, dur = camp ? 330 : 250;
  l.style.zIndex = 20; l.animate([{ transform: `translateY(${camp ? -70 : -34}px) scale(${q})`, opacity: 0 }, { opacity: 1, offset: .35 }, { transform: 'none', opacity: 1 }], { duration: dur, delay: at, easing: 'cubic-bezier(.6,0,1,.6)', fill: 'backwards' }).finished.then(() => { l.style.zIndex = ''; }, () => {});
  setTimeout(() => {
    if (!l.isConnected) return; const b = T.centro(l), cores = C[id].pais === 'vento' ? AREIA : CINZA, n = camp ? 40 : 20;
    for (let i = 0; i < n; i++) { const lado = Math.random() < .5 ? -1 : 1; solta({ x: b.x + lado * rnd(0, b.w * .5), y: b.y + b.h * .46, vx: lado * rnd(40, camp ? 260 : 150), vy: rnd(-70, -5), freio: 3, vida: rnd(.35, .75), tam: rnd(6, camp ? 17 : 12), cresce: 1, alfa: .75, cor: um(cores) }); if (cores === AREIA) solta({ x: b.x + lado * rnd(0, b.w * .5), y: b.y + b.h * .46, vx: lado * rnd(40, 200), vy: rnd(-150, -30), g: 420, vida: rnd(.3, .6), tam: rnd(2, 4), cor: um(AREIA), forma: 'grao' }); }
    if (camp) { vibrar(45); $('#mesa').animate([{ transform: 'none' }, { transform: 'translateY(7px)' }, { transform: 'translateY(-4px)' }, { transform: 'none' }], { duration: 240 }); solta({ x: b.x, y: b.y, forma: 'anel', tam: 70, cor: '#ffe3a1', vida: .5 }); }
  }, at + dur * .92);
}
/* Compra: a carta desliza para fora do deck, vem para perto, vira com um brilho e pousa na mão. A do rival, ou a de quem só assiste, fica de
   costas. Tempos em ms: SAI do deck, CHEGA perto, MOSTRA (segura) e POUSA. Com selos, segura até o último sair: js/papel.js os tira da carta. */
const SAI = 170, CHEGA = 330, MOSTRA = 170, POUSA = 300, compras = new Map();   // compras: carta que está voando -> onde ela está
function comprar(p, c, ordem, quantas, uid, selado) {
  const d = $(`.terreno.${p === T.eu ? 'meu' : 'dele'} .zdeck`), fim = c || T.lugar(p, 'jogador'); if (!d || !fim) return;
  const lado = p === T.eu ? -1 : 1, A = T.centro(d), B = T.centro(fim), larg = c ? c.offsetWidth : A.w * .95, alt = c ? c.offsetHeight : larg * 1.36, meia = larg * .5 + 4;
  B.x = Math.max(meia, Math.min(innerWidth - meia, B.x));       // mão comprida pode ter a carta fora da tela
  const parte = window.PAPEL && PAPEL.pronta && selado ? PAPEL.partida(selado) : 0, at = ordem * (parte ? 260 : 150), segura = Math.max(MOSTRA, parte), dur = SAI + CHEGA + segura + POUSA, q = c ? 1.5 : 1.25, vel = T.vel || 1;
  const abre = (ordem - (quantas - 1) / 2) * larg * q * 1.06, limite = larg * q * .5 + 6, perto = { x: c ? (A.x + B.x) / 2 : A.x + (innerWidth / 2 - A.x) * .3, y: c ? B.y - alt * 1.42 : A.y + lado * alt * 1.25 };
  perto.x = Math.max(limite, Math.min(innerWidth - limite, perto.x + abre)); perto.y = Math.max(alt * q * .5 + 6, Math.min(innerHeight - alt * q * .5 - 6, perto.y));
  const e = folha('voa', `<div class="vira"><div class="costas virada"></div>${c ? `<div class="frente">${c.outerHTML.replace(/data-uid="\d+"/, '')}<i class="lustre"></i></div>` : ''}</div>`), v = e.firstChild, o = { duration: dur / vel, delay: at / vel, fill: 'both' };
  e.style.width = larg + 'px'; e.style.height = alt + 'px';
  const t = (P, s, g) => `translate(${P.x - larg / 2}px,${P.y - alt / 2}px) scale(${s}) rotate(${g || 0}deg)`, m = c && new DOMMatrix(getComputedStyle(c).transform), giro = m ? Math.atan2(m.b, m.a) * 180 / Math.PI : 0, k = ms => ms / dur, no = A.w / larg * .92;
  const fora = { x: A.x + (perto.x - A.x) * .06, y: A.y + lado * A.h * .55 };
  if (c) c.animate([{ opacity: 0 }, { opacity: 0 }], { duration: (dur + at) / vel });
  e.animate([{ transform: t(A, no), opacity: 0, easing: 'ease-out' }, { transform: t(A, no), opacity: 1, offset: k(25), easing: 'cubic-bezier(.3,0,.5,1)' }, { transform: t(fora, no * 1.04, lado * 2), offset: k(SAI), easing: 'cubic-bezier(.45,0,.2,1)' },
    { transform: t(perto, q, 0), offset: k(SAI + CHEGA), easing: 'linear' }, { transform: t({ x: perto.x, y: perto.y - 5 }, q * 1.02, 0), opacity: 1, offset: k(SAI + CHEGA + segura), easing: 'cubic-bezier(.5,0,.3,1)' }, { transform: t(B, c ? 1 : .35, giro), opacity: c ? 1 : 0 }], o);
  if (c) {
    v.animate([{ transform: 'rotateY(180deg)' }, { transform: 'rotateY(180deg)', offset: k(SAI + 20), easing: 'cubic-bezier(.4,0,.2,1)' }, { transform: 'rotateY(0)', offset: k(SAI + CHEGA) }, { transform: 'rotateY(0)' }], o);
    v.querySelector('.lustre').animate([{ transform: 'translateX(-130%) skewX(-18deg)' }, { transform: 'translateX(230%) skewX(-18deg)' }], { duration: 420 / vel, delay: (at + SAI + CHEGA * .6) / vel, fill: 'both', easing: 'ease-in-out' });
  } else v.style.transform = 'rotateY(180deg)';
  const onde = () => { if (!e.isConnected) return null; const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height }; };
  if (parte) compras.set(uid, { onde, mostra: at + SAI + CHEGA * .55, solta: at + SAI + CHEGA + 130, tremer: () => v.animate([{ translate: '0' }, { translate: '3px -2px' }, { translate: '-2px 2px' }, { translate: '0' }], { duration: 130 / vel }) });
  correr(at + SAI + CHEGA, (() => { let feito = false; return z => { if (feito || z < 1) return; feito = true; const w = onde(); if (w) for (let i = 0; i < 9; i++) { const a = rnd(0, 6.28); solta({ x: w.x + Math.cos(a) * w.w * .5, y: w.y + Math.sin(a) * w.h * .5, vx: Math.cos(a) * rnd(30, 120), vy: Math.sin(a) * rnd(30, 120), freio: 2.5, vida: rnd(.25, .5), tam: rnd(2, 4.5), cor: um(OURO), luz: 1 }); } }; })());
  setTimeout(() => { e.remove(); compras.delete(uid); }, (at + dur + 20) / vel);
}
function faixa(texto, meu) { const e = folha('anuncio ' + (meu ? 'meu' : ''), `<b>${texto}</b>`); setTimeout(() => e.remove(), 1050); }
const caudaNova = novos => !!(window.NONA_CAUDA && NONA_CAUDA.pronta) && novos.some(e => e.t === 'cauda');   // js/nona-cauda.js
const nove = () => window.NONA_CAUDA && NONA_CAUDA.pronta && ligado && !document.hidden ? NONA_CAUDA.vencedor(T.G) : null;   // venceu pelas nove caudas
async function golpeFinal(p) {                                 // clarão e câmera lenta
  const m = $('#mesa'), e = folha('final'); vibrar([90, 50, 180]); setTimeout(() => e.remove(), 1300);
  m.style.transformOrigin = `${p.x - m.offsetLeft}px ${p.y - m.offsetTop}px`;
  for (let i = 0; i < 70; i++) { const a = rnd(0, 6.28), v = rnd(60, 420); solta({ x: p.x, y: p.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, freio: 2.2, vida: rnd(.7, 1.3), tam: rnd(4, 14), cor: um(FOGO), luz: 1 }); }
  for (let i = 0; i < 3; i++) solta({ x: p.x, y: p.y, forma: 'anel', tam: 90, cresce: 3, cor: '#ffe3a1', vida: .9, atraso: i * .14 });
  m.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.13)', offset: .3 }, { transform: 'scale(1.15)', offset: .75 }, { transform: 'scale(1)' }], { duration: 1250, easing: 'ease-out' });
  await pausa(1150);
}

// ---------- foto do estado e comparação ----------
/* Experiência Compartilhada (js/clones.js): sai de onde o clone caiu, ou do Naruto, se a queda já passou. */
function experiencia(saem, V) {
  if (!window.CLONES || !CLONES.energia) return null; const G = T.G;
  return Promise.all(G.j.map((P, p) => {
    if (!(P.clones > V.j[p].clones)) return null; const caiu = saem.find(s => s.p === p && s.id === CLONE), n = P.frente.find(q => q && q.id === 'fogo-naruto-uzumaki-modo-sabio'), l = n && T.lugar(p, n.slot); if (!caiu && !l) return null;
    const O = caiu ? caiu.k : T.centro(l), alvos = P.frente.filter(q => q && q.id === CLONE).map(q => () => T.lugar(p, q.slot)).filter(f => f()), espera = caiu ? 380 : 0, minha = T.M;
    pausa(espera && espera + 240).then(() => { if (T.M === minha) rotular('Experiência Compartilhada', { x: Math.max(128, Math.min(innerWidth - 128, O.x)), y: O.y - O.h * .62 }); });
    return CLONES.compartilhar(PINCEL, T, O, alvos, espera);
  }));
}
let foto = null, fontes = [], ultimoRaio = 0;
function guardar() {
  const G = T.G;
  foto = { M: T.M, j: G.j.map(P => ({ frente: P.frente.map(n => n && { uid: n.uid, id: n.id, atq: T.atq(n), caudas: n.caudas, luas: n.luas, portoes: n.portoes, lotus: n.lotus, leitura: n.leitura, veneno: n.veneno, coracoes: n.coracoes, fios: n.fios, ilusao: n.ilusao }), tras: P.tras.map(s => s && { uid: s.uid, id: s.id, virada: s.virada, ligado: s.ligado }), mao: P.mao.map(c => c.uid), cartas: P.mao.map(c => c.id), campo: P.campo && P.campo.uid, vida: P.vida, ch: P.ch, reserva: P.reserva, clones: P.clones })), fase: G.fase };
  clima(); caudas(); portoes(); circulos(); caixoes(); hiraishin(); fogoNegro(); nevoas(); rinne(); noite(); lotus(); barreiras(); hologramas(); if (window.ESCUDO_DE_AREIA) ESCUDO_DE_AREIA.prender(); [0, 1].forEach(mostrarVida);
}
const caudas = () => { if (window.CAUDAS && T.M && !$('#mesa').hidden) window.CAUDAS.mesa(T, !ligado); };   // js/caudas.js: Naruto com caudas em campo
const hologramas = () => { if (window.HOLOGRAMAS && T.M && !$('#mesa').hidden) HOLOGRAMAS.mesa(T, !ligado); };   // js/hologramas.js: o ninja pairando sobre a carta
const portoes = () => { if (window.PORTOES && T.M && !$('#mesa').hidden) window.PORTOES.mesa(T, !ligado); };   // js/portoes.js: aura do Rock Lee e do Maito Gai
const circulos = () => { if (window.CIRCULO_DA_MALDICAO && T.M && !$('#mesa').hidden) CIRCULO_DA_MALDICAO.mesa(T, !ligado); };   // js/circulo-da-maldicao.js: Hidan com o Círculo
const hiraishin = () => { if (window.HIRAISHIN && T.M && !$('#mesa').hidden) HIRAISHIN.mesa(T, !ligado); };   // js/hiraishin.js: espaços marcados pelo Minato
const caixoes = () => { if (window.CAIXAO_DE_AREIA && T.M && !$('#mesa').hidden) CAIXAO_DE_AREIA.mesa(T, !ligado); };   // js/caixao-de-areia.js: ninja preso pelo Gaara
const fogoNegro = () => { if (window.AMATERASU && T.M && !$('#mesa').hidden) AMATERASU.mesa(T, !ligado); };   // js/amaterasu.js: ninjas em chamas negras
const nevoas = () => { if (window.NEVOA_VENENOSA && T.M && !$('#mesa').hidden) NEVOA_VENENOSA.mesa(T, !ligado); };   // js/nevoa-venenosa.js: ninjas envenenados
const lotus = () => { if (window.LOTUS && T.M && !$('#mesa').hidden) LOTUS.mesa(T, !ligado); };   // js/lotus.js: faixas da Lótus Primária do Rock Lee
const barreiras = () => { if (window.BARREIRA && T.M && !$('#mesa').hidden) BARREIRA.mesa(T, !ligado); };   // js/barreira.js: ninjas com a Barreira ativa
const noite = () => { if (window.NOITE_GAI && T.M && !$('#mesa').hidden) NOITE_GAI.mesa(T, !ligado, PINCEL); };   // js/noite-gai.js: o dragão do 8º portão do Maito Gai
const rinne = () => { if (window.KISHO_TENSEI) KISHO_TENSEI.mesa(T, !ligado || !T.M || $('#mesa').hidden); if (window.RINNE_TENSEI && T.M && !$('#mesa').hidden) RINNE_TENSEI.mesa(T, !ligado); };   // js/rinne-tensei.js: a estátua ao fundo, durante o Sacrifício Final
/* Hanzō: o que ele fez pode resolver só depois de uma resposta do rival, então fica guardado até o veneno pegar. */
let doHanzo = null, nevoaNoCampo = null;
function venenoDoHanzo(novos) {
  if (novos.some(e => e.t === 'turno')) doHanzo = null; const G = T.G, em = e => typeof e.slot === 'number' && G.j[e.p].frente[e.slot];
  let agora = false;
  for (const e of novos) {
    if (e.t === 'usa' && (e.nome === 'Sopro de Ibuse' || e.nome === 'Invocação: Ibuse')) doHanzo = { nome: e.nome, p: e.p };
    if (e.t === 'entra' && em(e) && em(e).id === 'chuva-hanzo') { doHanzo = { nome: 'Névoa Venenosa', p: e.p, uid: em(e).uid }; agora = true; }
  }
  if (!doHanzo) return null; const { nome, p, uid } = doHanzo, rivais = G.j[1 - p].frente.filter(Boolean), pegos = rivais.filter(n => n.veneno && !foto.j[1 - p].frente.some(a => a && a.uid === n.uid && a.veneno)), ibuse = novos.find(e => e.t === 'entra' && e.p === p && em(e) && em(e).id === 'ficha-ibuse');
  const dono = G.j[p].frente.find(n => n && (uid ? n.uid === uid : n.id === 'chuva-hanzo'));
  if (!(pegos.length || nome === 'Invocação: Ibuse' && ibuse || nome === 'Névoa Venenosa' && agora && rivais.every(n => n.veneno))) return null;
  doHanzo = null; return { nome, p, pegos, dono, slot: ibuse && ibuse.slot, pousa: agora };
}
const boa = () => ligado && !document.hidden && foto && foto.M === T.M;
const POR_NOME = { 'Grande Rajada': ['vento'], 'Redemoinho Cortante': ['vento'], 'Kamaitachi': ['vento', 1, 'hab'], 'Grande Bola de Fogo': ['bolaDeFogo'], 'Dragão de Fogo': ['dragaoDeFogo', 9], 'Shuriken': ['metal'], 'Fio com Kunais': ['metal'], 'Lâmina de Vento': ['vento'], 'Esferas de Vácuo': ['vento', 3], 'Ondas de Vácuo em Série': ['vento', 9], 'Clone Explosivo': ['katon'], 'Caixão de Areia': ['areia', 1, 'hab'], 'Máscaras Elementais': ['jiongu', 1, 'hab'], 'Campo de Selos': ['katon'], 'Shuriken de Papel': ['metal'] };
const POR_CAMPEAO = [[/sasuke|ninja-que-copia/, 'raiton'], [/modo-sabio/, 'vento'], [/minato|naruto/, 'chakra'], [/itachi/, 'negro'], [/temari-jonin/, 'vento', 2], [/rasa/, 'ouro', 9], [/maito-gai/, 'katon', 3], [/chuva-kakuzu/, 'jiongu', 4], [/chuva-pain/, 'shinra', 9], [/kankuro-marionetista/, 'marionete']];
Object.values(C).forEach(d => { const s = d.magia_de_assinatura, r = s && POR_CAMPEAO.find(q => q[0].test(d.id)); if (r) POR_NOME[s.nome] = [r[1], r[2] || 1, 'ass', d.id]; else if (s && !POR_NOME[s.nome]) POR_NOME[s.nome] = null; });
POR_NOME.Rasengan = ['rasengan']; if (POR_NOME.Amaterasu) POR_NOME.Amaterasu[0] = 'amaterasu'; if (POR_NOME.Chidori) POR_NOME.Chidori[0] = 'chidori'; if (POR_NOME.Raikiri) POR_NOME.Raikiri[0] = 'raikiri'; if (POR_NOME.Rasenshuriken) POR_NOME.Rasenshuriken[0] = 'rasenshuriken'; if (POR_NOME['Pavão da Manhã']) POR_NOME['Pavão da Manhã'][0] = 'pavao';
const DONO_HAB = { 'Caixão de Areia': /gaara-kazekage/, 'Máscaras Elementais': /chuva-kakuzu/, 'Kamaitachi': /temari-jonin/ };
/* Naruto e Minato têm um Rasengan cada: o dono é o Campeão cuja carta acabou de sair da mão. */
const donoDoRasengan = p => { const P = T.G.j[p], V = foto.j[p], dele = id => C[id].magia_de_assinatura && C[id].magia_de_assinatura.nome === 'Rasengan'; return V.cartas.find((id, i) => dele(id) && !P.mao.some(c => c.uid === V.mao[i])) || (P.frente.find(n => n && dele(n.id)) || {}).id; };
/* Junta cada dano à técnica que o causou. As respostas resolvem antes, da última para a primeira. */
function ligar(novos) {
  const tiros = [];
  for (const e of novos) {
    if (e.t === 'turno') fontes = [];
    if (e.t === 'usa') { const r = POR_NOME[e.nome]; if (r && !(window.TEMARI && TEMARI.cuida(e.nome))) fontes.push({ p: e.p, nome: e.nome, el: r[0], n: r[1] || 1, uso: 0, dono: r[0] === 'rasengan' && donoDoRasengan(e.p) }); }
    if (e.t === 'impacto') break;
    const f = fontes[fontes.length - 1];
    if (f && (e.t === 'dano' || e.t === 'preso' || e.t === 'barreira') && e.slot !== 'jogador') { if (!(e.t === 'preso' && !DONO_HAB[f.nome])) { if (f.el === 'rasengan' && T.G.j[f.p].frente.some(n => n && n.id === f.dono && n.caudas >= 4)) f.el = 'bijudama'; tiros.push({ f, p: e.p, slot: e.slot, preso: e.t === 'preso' }); if (++f.uso >= f.n) fontes.pop(); } }
  }
  if (novos.some(e => e.t === 'impacto' || e.t === 'perdido')) fontes = [];
  if (fontes.length && fontes[fontes.length - 1].uso) fontes.pop();       // a que atinge todos já terminou
  return tiros;
}
function origem(f) {
  const G = T.G, r = POR_NOME[f.nome], quer = DONO_HAB[f.nome], n = G.j[f.p].frente.find(q => q && (quer ? quer.test(q.id) : /DeFogo$/.test(f.el) ? (C[q.id].caracteristicas || []).includes('Katon') : q.id === (f.dono || r[3])));   // a bola e o dragão de fogo nascem no ninja de Katon
  return T.lugar(f.p, n ? n.slot : 'jogador');
}
/* O Rasa pode cair na mesma jogada, por uma armadilha: o ouro sai de onde ele estava. */
const doRasa = f => { const s = foto.j[f.p].frente.findIndex(n => n && n.id === POR_NOME[f.nome][3]); return s < 0 ? origem(f) : T.lugar(f.p, s); };
// ---------- selos de mão ----------
const FOTO_SELO = {}; Object.keys(SELOS.SINAIS).forEach(k => { const i = new Image(); i.src = `imagens/selos/${k}.webp?v=1`; i.alt = ''; FOTO_SELO[k] = i; });
const PASSO = 150, SEGURA = 330, PASSO_JUNTO = 110, ENTRA_JUNTO = 80, SAI_JUNTO = 200;
const PROPRIO = { bolaDeFogo: 'BOLA_DE_FOGO', dragaoDeFogo: 'DRAGAO_DE_FOGO', rasengan: 'RASENGAN', bijudama: 'RASENGAN', amaterasu: 'AMATERASU', chidori: 'CHIDORI', raikiri: 'RAIKIRI', rasenshuriken: 'RASENSHURIKEN', pavao: 'PAVAO', jiongu: 'JIONGU', ouro: 'FUNERAL_DE_OURO', marionete: 'MARIONETES' };   // golpes com animação própria
const proprio = el => !!(window[PROPRIO[el]] || {}).pronta;
/* As mãos trocam de selo e o último segura um instante. Se o jutsu tem animação própria, a troca é mais rápida. Com "junto", a promessa
   termina logo que o último selo aparece, e a faixa se fecha sozinha enquanto o golpe já se forma por cima dela. */
async function selos(e, junto) {
  const r = SELOS.JUTSUS[e.nome], lista = r ? r[3].split(' ') : []; if (!lista.length || !lista.every(k => FOTO_SELO[k] && FOTO_SELO[k].naturalWidth)) return;
  const minha = T.M, passo = proprio((POR_NOME[e.nome] || [])[0]) ? PASSO_JUNTO : PASSO, d = folha('selos', `<svg viewBox="0 0 460 230" preserveAspectRatio="none"><path fill="${r[1]}" d="M0 26L60 14L130 22L220 8L310 19L390 9L460 20V206L400 219L330 208L240 224L150 211L70 221L0 209Z"/><path d="M0 34L150 28L300 30L460 27M0 200L160 204L300 200L460 201"/></svg><div class="dentro"><b class="kanji" style="color:${r[2]}">${r[0]}</b><div class="maos"></div><p>${e.nome}</p><ol class="kanji"></ol></div>`);
  const lado = e.p === T.eu ? 1 : -1, maos = d.querySelector('.maos'), sinais = d.querySelector('ol'), vai = (q, k, ms) => q.animate(k, { duration: ms, fill: 'both', easing: 'ease-out' });
  const fechar = async () => { vai(d, [{ clipPath: 'inset(0)', opacity: 1 }, { clipPath: 'inset(48% 0)', opacity: .4 }], 90); await pausa(90); };
  let segue = false;
  try {
    vai(d, [{ clipPath: lado > 0 ? 'inset(0 100% 0 0)' : 'inset(0 0 0 100%)' }, { clipPath: 'inset(0)' }], 90);
    for (let i = 0; i < lista.length; i++) {
      const fim = i === lista.length - 1, velha = maos.lastElementChild, im = FOTO_SELO[lista[i]].cloneNode(), s = document.createElement('li');
      if (velha) vai(velha, [{ opacity: .55, transform: 'none' }, { opacity: 0, transform: `translateX(${-34 * lado}%) scale(.92)` }], 170);
      maos.append(im); vai(im, [{ opacity: 0, transform: `translateX(${16 * lado}%) scale(1.18) rotate(${i % 2 ? -5 : 5}deg)` }, { opacity: 1, offset: .5 }, { opacity: 1, transform: `scale(${fim ? 1.06 : 1})` }], fim ? 110 : 80);
      s.textContent = SELOS.SINAIS[lista[i]]; sinais.append(s); vai(s, [{ transform: 'scale(2)', opacity: 0 }, { transform: 'none', opacity: 1 }], 90);
      if (fim) {
        vai(d.querySelector('b'), [{ opacity: 0, transform: 'scale(1.5)' }, { opacity: 1, transform: 'none' }], 150); vibrar(20);
        for (let n = 0; n < 26; n++) { const a = rnd(0, 6.28), v = rnd(70, 130); solta({ x: innerWidth / 2 + Math.cos(a) * v, y: innerHeight / 2 + Math.sin(a) * v * .7, vx: -Math.cos(a) * v * 2.6, vy: -Math.sin(a) * v * 1.9, tam: rnd(3, 7), cor: r[2], luz: 1, vida: .34 }); }
      }
      await pausa(fim ? (junto ? ENTRA_JUNTO : SEGURA) : passo); if (T.M !== minha) return;
    }
    if (junto) { segue = true; pausa(SAI_JUNTO).then(fechar).finally(() => d.remove()); } else await fechar();
  } finally { if (!segue) d.remove(); }
}
/* Kuro Higi (js/marionetes.js): com Karasu e Kuroari em campo, a prisão; sem as duas, um braço só. */
function kuroHigi(t) { const F = T.G.j[t.de].frente, onde = id => F.findIndex(n => n && n.id === id); rotular(t.nome, acima(T.centro(t.a))); return MARIONETES.kuroHigi(PINCEL, T, t.a, t.de, onde('ficha-karasu'), onde('ficha-kuroari'), t.p, t.slot); }
let cortado = null;                                             // quem o Rasenshuriken acertou agora
async function preludio(novos) {                               // o que acontece antes de a mesa mudar
  cortado = null; if (!boa()) return; const G = T.G, minha = T.M;
  for (const p of [0, 1]) for (let i = 0; i < 5; i++) { const s = foto.j[p].tras[i], a = G.j[p].tras[i]; if (s && s.virada && (!a || a.uid !== s.uid) && C[s.id].categoria === 'armadilha' && !novos.some(e => e.t === 'destroi' && e.uid === s.uid)) { await revelar(p, i, s.id); if (T.M !== minha) return; } }
  const todosLigados = ligar(novos), FA = window.FOLHA_ANIMADA, meu = nome => !!FA && FA.minhas.usar.has(nome), ligados = todosLigados.filter(t => !meu(t.f.nome)), comSelos = novos.filter(e => e.t === 'usa' && SELOS.JUTSUS[e.nome]), ultimo = comSelos[comSelos.length - 1];
  const junto = ultimo && ligados.some(t => t.f.nome === ultimo.nome && t.f.p === ultimo.p && proprio(t.f.el));
  for (const e of comSelos) { await selos(e, junto && e === ultimo); if (T.M !== minha) return; }
  const olhar = window.OLHOS_DO_ITACHI && OLHOS_DO_ITACHI.pronta && novos.find(e => e.t === 'usa' && !meu(e.nome) && OLHOS_DO_ITACHI.serve(e.nome));   // js/olhos-do-itachi.js
  if (olhar) { await OLHOS_DO_ITACHI.mostrar(T, olhar.nome); if (T.M !== minha) return; }
  const tiros = ligados.map(t => ({ el: t.f.el, nome: t.f.nome, p: t.p, slot: t.slot, preso: t.preso, de: t.f.p, a: t.f.el === 'ouro' ? doRasa(t.f) : origem(t.f), b: T.lugar(t.p, t.slot) })).filter(t => t.a && t.b);
  cortado = tiros.find(t => t.el === 'rasenshuriken' && proprio(t.el)) || null;
  const dragao = window.DRAGAO_DE_FOGO && DRAGAO_DE_FOGO.pronta ? tiros.filter(t => t.el === 'dragaoDeFogo') : [],
    jiongu = proprio('jiongu') ? tiros.filter(t => t.el === 'jiongu') : [],
    pavao = proprio('pavao') ? tiros.filter(t => t.el === 'pavao') : [],
    caixao = window.CAIXAO_DE_AREIA && CAIXAO_DE_AREIA.pronta ? tiros.filter(t => t.nome === 'Caixão de Areia') : [],
    shinra = window.SHINRA_TENSEI && SHINRA_TENSEI.pronta ? ligados.filter(t => t.f.el === 'shinra' && t.p !== t.f.p && T.lugar(t.p, t.slot)) : [],
    funeral = proprio('ouro') ? tiros.filter(t => t.el === 'ouro') : [], avulsos = tiros.filter(t => !funeral.includes(t) && !dragao.includes(t) && !pavao.includes(t) && !jiongu.includes(t) && !caixao.includes(t) && !(shinra.length && t.el === 'shinra'));
  const golpes = avulsos.map(t => t.el === 'amaterasu' && proprio(t.el) ? AMATERASU.lancar(PINCEL, T, t.p, t.slot) : t.el === 'marionete' && proprio(t.el) ? kuroHigi(t) : t.el === 'rasenshuriken' && proprio(t.el) ? RASENSHURIKEN.lancar(PINCEL, T.centro(t.a), T.centro(t.b), t.b.querySelector('.carta'), G.j[t.de].frente.filter(n => n && n.id === CLONE).map(n => T.lugar(t.de, n.slot)).filter(Boolean).map(T.centro), pausa) : golpe(t.el, T.centro(t.a), T.centro(t.b)));
  if (dragao.length) golpes.push(DRAGAO_DE_FOGO.lancar(PINCEL, T.centro(dragao[0].a), [...new Set(dragao.map(t => t.b))].map(T.centro)));   // um dragão só, que se divide entre os alvos
  if (pavao.length) { const a = T.centro(pavao[0].a); rotular('Pavão da Manhã', { x: Math.max(80, Math.min(innerWidth - 80, a.x)), y: a.y + (T.centro(pavao[0].b).y > a.y ? -.62 : .62) * a.h }); golpes.push(PAVAO.lancar(PINCEL, a, [...new Set(pavao.map(t => t.b))].map(T.centro))); }   // js/pavao.js: um leque só, para o alvo e os vizinhos
  if (jiongu.length) { const t = jiongu[0], a = T.centro(t.a), k = foto.j[t.de].frente.find(n => n && n.id === 'chuva-kakuzu'); rotular(t.nome, { x: Math.max(118, Math.min(innerWidth - 118, a.x)), y: a.y + (T.centro(t.b).y > a.y ? -.62 : .62) * a.h }); golpes.push(JIONGU.lancar(PINCEL, T, t.a, [...new Set(jiongu.map(q => q.b))], t.nome === 'Jiongu' || !k ? 0 : Math.max(0, k.coracoes - 1) % 4)); }   // js/jiongu.js: uma máscara por alvo
  caixao.forEach(t => golpes.push(CAIXAO_DE_AREIA.lancar(PINCEL, T, t.a, t.p, t.slot, !t.preso)));
  if (funeral.length) { const a = T.centro(funeral[0].a); rotular(funeral[0].nome, acima(a)); golpes.push(FUNERAL_DE_OURO.lancar(PINCEL, T, funeral[0].a, funeral[0].p, [...new Set(funeral.map(t => t.slot))])); }   // js/funeral-de-ouro.js: uma onda só, e uma pirâmide em cada ninja
  if (shinra.length) { const { f } = shinra[0], a = T.centro(origem(f)); rotular(f.nome, { x: Math.max(80, Math.min(innerWidth - 80, a.x)), y: a.y - a.h * .72 }); golpes.push(SHINRA_TENSEI.lancar(PINCEL, T, a, f.p, [...new Set(shinra.map(t => t.slot))])); }   // js/shinra-tensei.js: uma onda só; as cartas reagem em depois()
  const guardas = FA ? FA.protecoes(PINCEL, T, novos) : []; if (guardas.length) { await Promise.all(guardas); if (T.M !== minha) return; }   // primeiro protege, depois devolve
  if (FA) golpes.push(...FA.jutsus(PINCEL, T, novos, todosLigados));          // js/folha-animada.js: as feitas no editor, no duelo de teste
  const perde = window.ATAQUE_PERDIDO && novos.find(e => e.t === 'cancela' && !(FA && (FA.minhas.proteger.has(e.id) || FA.minhas.usar.has(e.nome))));   // js/ataque-perdido.js
  if (perde) { await ATAQUE_PERDIDO.tocar(PINCEL, T, perde); if (T.M !== minha) return; }
  if (golpes.length) { await Promise.all(golpes); vibrar(30); if (T.M !== minha) return; }
  const doSelo = FA ? FA.selos(PINCEL, T, novos) : []; if (doSelo.length) { await Promise.all(doSelo); vibrar(30); if (T.M !== minha) return; }
  const h = nevoaNoCampo = window.NEVOA_VENENOSA && NEVOA_VENENOSA.pronta ? venenoDoHanzo(novos) : null;   // a Névoa Venenosa sai em depois(), quando o Hanzō já caiu na mesa
  if (h && h.nome !== 'Névoa Venenosa' && window.IBUSE && IBUSE.pronta) {      // js/ibuse.js
    const a = h.dono && T.lugar(h.p, h.dono.slot), b = h.pegos[0] && T.lugar(1 - h.p, h.pegos[0].slot); const sopra = h.nome === 'Sopro de Ibuse', q = sopra ? a : T.lugar(1 - h.p, 2);
    if (q) { const o = T.centro(q); rotular(h.nome, { x: Math.max(80, Math.min(innerWidth - 80, o.x)), y: o.y + (sopra ? o.h : 0) }); }   // onde a névoa não esconde o nome
    if (sopra) { if (a && b) await IBUSE.soprar(PINCEL, T, a, b); } else await IBUSE.invocar(PINCEL, T, h.p, h.slot);
    if (T.M !== minha) return;
  }
  if (window.RINNE_TENSEI && RINNE_TENSEI.pronta) { await RINNE_TENSEI.antes(PINCEL, T, novos, p => { const i = foto.j[p].frente.findIndex(n => n && n.id === 'chuva-nagato'); return i < 0 ? undefined : i; }, (nome, l) => { const o = T.centro(l); rotular(nome, { x: Math.max(80, Math.min(innerWidth - 80, o.x)), y: o.y + o.h * .3 }); }); if (T.M !== minha) return; }   // js/rinne-tensei.js: Força Vital e Sacrifício Final
  if (window.KISHO_TENSEI) { await KISHO_TENSEI.antes(PINCEL, T, novos, (nome, l) => rotular(nome, acima(T.centro(l)))); if (T.M !== minha) return; }   // js/kisho-tensei.js: a vida sai do sacrificado
  if (window.DEZ_MARIONETES) { await DEZ_MARIONETES.antes(PINCEL, T, novos, rotular); if (T.M !== minha) return; }   // js/dez-marionetes.js: o pergaminho se abre
  const fere = window.JASHIN && JASHIN.pronta && novos.find(e => e.t === 'sacrificio'), ali = fere && T.lugar(fere.p, fere.slot);   // js/jashin.js: Autossacrifício
  if (ali) { const o = T.centro(ali); rotular('Autossacrifício', { x: Math.max(80, Math.min(innerWidth - 80, o.x)), y: o.y + o.h * .7 }); await JASHIN.sacrificar(PINCEL, T, fere.p, fere.slot); vibrar(40); if (T.M !== minha) return; }
  const muralha = window.MURALHA_DE_AREIA && MURALHA_DE_AREIA.pronta && novos.find(e => e.t === 'muralha');   // js/muralha-de-areia.js: a mesa muda atrás dela
  if (muralha) { vibrar(40); await MURALHA_DE_AREIA.erguer(PINCEL, T, muralha.p); if (T.M !== minha) return; }
  if (window.TEMARI && TEMARI.pronta) {                          // js/leque-da-temari.js: as cartas já chegam à mão antes de a mesa mudar
    const kama = novos.find(e => e.t === 'kamaitachi'), mai = novos.find(e => e.t === 'kirikiri'), tira = a => { const l = T.lugar(a.p, a.slot), c = l && l.querySelector('.carta'), n = foto.j[a.p].frente[a.slot], k = n && c && copiar(c); return k && { p: a.p, slot: a.slot, carta: k, ficha: C[n.id].ficha }; };
    if (kama) {
      const o = T.lugar(kama.p, kama.slot), a = tira(kama.alvo), outros = [...new Set(novos.slice(novos.indexOf(kama)).filter(e => (e.t === 'dano' || e.t === 'barreira') && typeof e.slot === 'number' && foto.j[e.p].frente[e.slot]).map(e => T.lugar(e.p, e.slot)))].filter(Boolean);
      if (o && a) { const c = T.centro(o); rotular('Kamaitachi', { x: acima(c).x, y: c.y + c.h * .62 }); await TEMARI.kamaitachi(PINCEL, T, Object.assign(a, { origem: o, luas: kama.v, outros })); vibrar(30); if (T.M !== minha) return; }
    }
    if (mai) {
      const o = T.lugar(mai.p, mai.slot), alvos = mai.alvos.map(tira).filter(Boolean);
      if (o && alvos.length) { const c = T.centro(o); rotular('Kirikiri Mai', { x: acima(c).x, y: c.y + Math.min(c.h, 160) * .62 }); await TEMARI.kirikiri(PINCEL, T, { origem: o, alvos }); if (T.M !== minha) return; }
    }
  }
  const garimpo = window.GARIMPAR_OURO && GARIMPAR_OURO.pronta && novos.find(e => e.t === 'garimpo'), rasa = garimpo && T.lugar(garimpo.p, garimpo.slot);   // js/garimpar-ouro.js: a mesa muda quando a luz chega ao ponto novo
  if (rasa) { rotular('Garimpar Ouro', acima(T.centro(rasa))); await GARIMPAR_OURO.garimpar(PINCEL, T, rasa, () => { const b = $(`[data-chakra="${garimpo.p}"]`); return b && meio(b.querySelectorAll('.gt')[G.j[garimpo.p].maxCh - 1] || b); }); vibrar(20); if (T.M !== minha) return; }
  const chama = novos.find(e => e.t === 'entra' && G.j[e.p].frente[e.slot] && doPergaminho(G.j[e.p].frente[e.slot].id)), vaga = chama && T.lugar(chama.p, chama.slot);   // js/marionetes.js: a mesa muda quando a fumaça estoura
  if (vaga) { const o = T.centro(vaga); rotular('Invocar Marionete', { x: Math.max(110, Math.min(innerWidth - 110, o.x)), y: o.y - o.h * .78 }); await MARIONETES.invocar(PINCEL, T, chama.p, chama.slot); if (T.M !== minha) return; }
  const c = novos.find(e => e.t === 'entra' && T.G.j[e.p].frente[e.slot] && C[T.G.j[e.p].frente[e.slot].id].campeao);
  if (c) await campeao(G.j[c.p].frente[c.slot].id);
}
// ---------- dano à vida e chakra ----------
/* Enquanto o golpe voa, a placa ainda mostra a vida de antes: voando[p] é o quanto falta descontar. */
const voando = [0, 0], placa = p => T.lugar(p, 'jogador'), selo = p => { const b = placa(p); return b && b.querySelector('.selo'); };
function mostrarVida(p) {
  const b = placa(p); if (!b || !T.M) return; const v = Math.max(0, T.G.j[p].vida + voando[p]);
  b.querySelector('.vida').textContent = v; b.style.setProperty('--v', Math.min(100, v * 5)); b.querySelector('.selo').classList.toggle('fraca', v <= 5);
}
const QUEIMA = { hosenka: ['katon', 'Hōsenka'], sobrepujar: ['verde', 'Sobrepujar'], cauda: ['kyubi', 'Fúria da Kyūbi'], nunchaku: ['metal', 'Nunchaku'], fadiga: ['negro', 'Fadiga'], ritual: ['negro', 'Ritual de Jashin'], selo: ['katon', 'Selo Explosivo'] };
/* Folhas de quadros da mesa grande: chakra acendendo, chakra gasto e golpe na vida. */
const FOLHAS = { acumula: 9, gasta: 8, golpe: 8 }, QUADROS = {};
Object.keys(FOLHAS).forEach(n => { const i = new Image(); i.src = `imagens/mesa/${n}.webp`; QUADROS[n] = i; });
const naMesaGrande = () => document.body.classList.contains('mesa-pergaminho');
function tocar(n, onde, tam, ms) {
  const im = QUADROS[n], q = FOLHAS[n]; if (!im.naturalWidth) return Promise.resolve();
  return correr(ms, k => { const p = onde(), i = Math.min(q - 1, Math.floor(k * q)), l = im.naturalHeight; if (p) x.drawImage(im, i * l, 0, l, l, p.x - tam / 2, p.y - tam / 2, tam, tam); });
}
const meio = e => { if (!e || !e.isConnected) return null; const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height }; };
const pontoVida = p => { const s = selo(p); return s && (meio(s.querySelector('.fimVida')) || meio(s)); };   // no pergaminho, a ponta da barra verde
const rotular = (nome, c) => { const r = folha('rotulo', `<b>${nome}</b>`); r.style.left = c.x + 'px'; r.style.top = c.y + 'px'; setTimeout(() => r.remove(), 900); };
const VOO = 760, DEPOIS_DO_JUTSU = 420;                          // a explosão do jutsu abaixa antes de o golpe seguinte sair
/* Bolas pequenas saem em leque da carta e se juntam na vida de quem sofre. */
async function queimar(e) {
  const [el, nome] = QUEIMA[e.de.por], E = DE[el], o = e.de.slot === 'deck' ? $(`.terreno.${e.de.p === T.eu ? 'meu' : 'dele'} .zdeck`) : T.lugar(e.de.p, e.de.slot), s = selo(e.p); if (!o || !s) return;
  const A = T.centro(o), n = Math.min(7, 2 + e.v), L = A.w * .5;
  rotular(nome, e.de.por === 'ritual' ? acima(A) : A);        // o Hidan mostra o próprio dano no meio da carta
  if (e.de.por === 'hosenka' && window.HOSENKA && HOSENKA.pronta) return HOSENKA.lancar(PINCEL, A, () => pontoVida(e.p), e.v);   // js/hosenka.js: uma bola por ponto de dano
  solta({ x: A.x, y: A.y, forma: 'anel', tam: 40, cor: E.c[1], vida: .35 });
  const B0 = pontoVida(e.p), dx = B0.x - A.x, dy = B0.y - A.y, d = Math.hypot(dx, dy) || 1, nx = -dy / d, ny = dx / d;
  await correr(VOO, (k, dt) => {
    const B = pontoVida(e.p) || B0;
    for (let i = 0; i < n; i++) {
      const at = i / n * .22, t = Math.max(0, Math.min(1, (k - at) / (1 - .22))); if (!t || t >= 1) continue;
      const u = t * t * (1.6 - .6 * t), lado = (i - (n - 1) / 2) / Math.max(1, (n - 1) / 2) || (n === 1 ? .5 : 0), abre = Math.sin(Math.PI * u) * lado * Math.min(95, d * .28);
      const X = A.x + (B.x - A.x) * u + nx * abre, Y = A.y + (B.y - A.y) * u + ny * abre, m = L * (.42 + .1 * Math.sin(k * 30 + i));
      x.globalCompositeOperation = E.luz ? 'lighter' : 'source-over'; x.drawImage(bola(E.c[2]), X - m * 1.7, Y - m * 1.7, m * 3.4, m * 3.4); x.drawImage(bola(E.c[0]), X - m * .8, Y - m * .8, m * 1.6, m * 1.6);
      if (Math.random() < dt * 90) solta({ x: X + rnd(-4, 4), y: Y + rnd(-4, 4), vx: rnd(-25, 25), vy: rnd(-25, 25), g: E.g * .4, vida: rnd(.2, .42), tam: rnd(...E.tam) * .7, cor: um(E.c), luz: E.luz, forma: E.forma });
    }
  });
}
function acertarVida(p, v, el) {                               // o número cai junto com o golpe
  const s = selo(p), b = placa(p); if (!s) return; const c = pontoVida(p), G = naMesaGrande();
  tocar('golpe', () => c, s.offsetHeight * (G ? 3.1 : 2.6), 620);
  if (el) estouro(el, c, 26, 260); else solta({ x: c.x, y: c.y, forma: 'anel', tam: 46, cor: '#ff6a55', vida: .4 });
  if (!s.querySelector('.num')) { const q = document.createElement('span'); q.className = 'num'; q.textContent = '-' + v; s.append(q); }
  (G ? s : b).animate([[0, 0, 0], [7, -4, -1.6], [-6, 3, 1.3], [4, -2, -.8], [-2, 1, .4], [0, 0, 0]].map(q => ({ transform: `translate(${q[0]}px,${q[1]}px) rotate(${q[2]}deg)` })), { duration: 420 });
  if (p === T.eu && !T.assistindo) { vibrar(60); const m = folha('ferida'); setTimeout(() => m.remove(), 620); }
}
function descer(p, de, ate) {                                  // a parte perdida fica clara um instante e depois some
  const b = placa(p); if (b) b.querySelector('.perdeu').animate([[de, 0], [de, .4], [ate, 1]].map(([v, offset]) => ({ width: Math.max(0, Math.min(100, v * 5)) + '%', offset })), { duration: 900, easing: 'ease-out' });
}
async function ferirJogadores(novos, V) {
  const l = novos.filter(e => e.t === 'dano' && e.slot === 'jogador'), G = T.G, minha = T.M; if (!l.length) return;
  const longe = l.filter(e => e.de && QUEIMA[e.de.por]);
  longe.forEach(e => { voando[e.p] += e.v; });
  [0, 1].forEach(p => { mostrarVida(p); const perto = l.filter(e => e.p === p && !longe.includes(e)).reduce((s, e) => s + e.v, 0), q = selo(p), velho = q && q.querySelector('.num'); if (velho && longe.some(e => e.p === p)) velho.remove(); if (perto) { acertarVida(p, perto); descer(p, V.j[p].vida, G.j[p].vida + voando[p]); } });
  const espera = novos.some(e => e.t === 'usa') ? DEPOIS_DO_JUTSU : 0, somaSelo = [0, 0];
  await Promise.all(longe.map(async (e, i) => {
    if (e.de.por === 'selo' && window.PAPEL && PAPEL.pronta) {   // js/papel.js: cada selo explode na vida e tira a parte dele
      const carta = compras.get(e.de.uid); let resta = e.v;    // sem a carta na tela, os selos saem do deck
      const tirar = v => { if (T.M !== minha || !v) return; const era = G.j[e.p].vida + voando[e.p]; voando[e.p] -= v; resta -= v; somaSelo[e.p] += v; mostrarVida(e.p); acertarVida(e.p, somaSelo[e.p], 'katon'); const s = selo(e.p), q = s && s.querySelector('.num'); if (q) q.textContent = '-' + somaSelo[e.p]; descer(e.p, era, era - v); };
      try { if (!carta && (i || espera)) await pausa(espera + i * 200); if (T.M === minha) await PAPEL.explodir(PINCEL, T, e, () => pontoVida(e.p), tirar, carta); } finally { tirar(resta); }
      return;
    }
    try { if (i || espera) await pausa(espera + i * 200); if (T.M === minha) await queimar(e); }
    finally { if (T.M === minha) { const era = G.j[e.p].vida + voando[e.p]; voando[e.p] -= e.v; mostrarVida(e.p); acertarVida(e.p, e.v, QUEIMA[e.de.por][0]); descer(e.p, era, era - e.v); } }
  }));
}
function mexerChakra(V) {                                      // gastar apaga as gotas; o turno novo acende uma a uma
  T.G.j.forEach((P, p) => {
    const r = $(`[data-reserva="${p}"]`), de = V.j[p].reserva, ate = P.reserva;
    if (r && de !== ate) {                                     // a gema entra ou se parte em faíscas azuis
      const l = r.querySelectorAll('.gema');
      for (let i = Math.min(de, ate); i < Math.max(de, ate); i++) { if (ate > de) l[i].animate([{ opacity: 0, scale: 2.4 }, { opacity: 1, scale: 1.5, filter: 'brightness(2.2)', offset: .5 }, { opacity: 1, scale: 1, filter: 'none' }], { duration: 480, delay: i * 90, fill: 'backwards' }); estouro('chakra', meio(l[i]), 12, 130); }
    }
    const e = $(`[data-chakra="${p}"]`), a = V.j[p].ch, b = P.ch; if (!e || a === b) return; const g = [...e.querySelectorAll('.gt')], menos = b < a;
    const l = g.slice(Math.min(a, b), Math.max(a, b)), n = e.querySelector('.nucleo'), passo = menos ? 60 : 75, minha = T.M;
    if (n) tocar(menos ? 'gasta' : 'acumula', () => meio(n), n.offsetWidth * (menos ? 2.1 : 1.75), menos ? 620 : 700);
    l.forEach((q, i) => {
      const at = i * passo; if (!menos) q.animate([{ opacity: 0 }, { opacity: 0 }], { duration: at + 360 });
      setTimeout(() => { if (T.M === minha && ligado) { const c = meio(q); tocar(menos ? 'gasta' : 'acumula', () => meio(q) || c, q.offsetHeight * (naMesaGrande() ? menos ? 3.6 : 2.3 : menos ? 3.2 : 2), menos ? 560 : 430); } }, at);
    });
    e.querySelector('.qt b').animate([{ transform: 'none' }, { transform: 'scale(1.35)', offset: .3 }, { transform: 'none' }], { duration: 420 });
  });
}
function antesDeMudar() {                                      // copia as cartas que vão sair da mesa
  if (window.HOLOGRAMAS) HOLOGRAMAS.guardar(); if (!boa()) return null; const G = T.G, r = { foto, saem: [] };
  foto.j.forEach((P, p) => P.frente.forEach((n, s) => { if (!n || G.j[p].frente.some(a => a && a.uid === n.uid)) return; const l = T.lugar(p, s), c = l && l.querySelector('.carta'), k = c && copiar(c); if (k) r.saem.push({ k, p, slot: s, id: n.id, cinzas: n.portoes === 8, negro: !!window.AMATERASU && AMATERASU.queima(n.uid) }); }));
  return r;
}
/* Ataque que sobe: uma luz dourada corre pela carta de baixo para cima, o número salta e o +N sai dele. Vale para qualquer carta que aumente
   o ATQ de um ninja em campo. Caudas, portões e luas ficam de fora, porque já têm animação própria. */
function reforcar(V, novos) {
  const imp = novos.find(e => e.t === 'impacto'), minha = T.M;
  T.G.j.forEach((P, p) => P.frente.forEach((n, s) => {
    const v = n && V.j[p].frente.find(a => a && a.uid === n.uid), q = v ? T.atq(n) - v.atq : 0;
    if (q <= 0 || n.caudas > v.caudas || n.portoes > v.portoes || n.luas > v.luas) return;
    setTimeout(() => {                                         // junto com um golpe, espera o número do dano
      const l = T.M === minha && ligado && T.lugar(p, s), k = l && l.querySelector('.carta'), b = k && k.querySelector('.atq'); if (!b) return;
      const d = document.createElement('span'), m = document.createElement('span'), c = T.centro(k); d.className = 'sobeAtq'; d.setAttribute('aria-hidden', 'true'); m.className = 'maisAtq'; m.setAttribute('aria-hidden', 'true'); m.textContent = '+' + q;
      k.append(d); l.append(m); setTimeout(() => { d.remove(); m.remove(); }, 1000 / T.vel);
      b.animate([{ transform: 'none' }, { transform: 'scale(1.75)', filter: 'brightness(1.7)', offset: .35 }, { transform: 'none' }], { duration: 560 / T.vel, easing: 'ease-out' });
      for (let i = 0; i < 16; i++) solta({ x: c.x + rnd(-c.w * .48, c.w * .48), y: c.y + rnd(0, c.h * .5), vy: rnd(-190, -80), vida: rnd(.35, .7), tam: rnd(3, 7), cor: um(['#ffd76a', '#ffb12e', '#fff0b8']), luz: 1, forma: 'bola', atraso: rnd(0, .2) });
    }, imp ? 420 / T.vel : 0);
  }));
}
const acima = c => ({ x: Math.max(80, Math.min(innerWidth - 80, c.x)), y: c.y - c.h * .62 });
/* Mil Jutsus: a cópia sai do olho do Kakashi, e não do deck. Se ele já caiu, sai de onde estava. */
function copiarJutsu(p, c, V, copias) {
  if (!window.COPIA_DO_KAKASHI || !COPIA_DO_KAKASHI.pronta) return false; const ele = n => n && n.id === 'fogo-kakashi-hatake-ninja-que-copia'; let s = T.G.j[p].frente.findIndex(ele); if (s < 0) s = V.j[p].frente.findIndex(ele);
  const de = s >= 0 && T.lugar(p, s), mao = p === T.eu ? $(`.mao .carta[data-uid="${c.uid}"]`) : null, alvo = mao || T.lugar(p, 'jogador'); if (!de || !alvo) return false;
  rotular('Mil Jutsus', acima(T.centro(de))); copias.push(COPIA_DO_KAKASHI.jutsu(PINCEL, T, { de, alvo, mao: !!mao, meu: p === T.eu, html: mao ? mao.outerHTML.replace(/data-uid="\d+"/, '') : T.cartaHTML(c.id, { face: Object.assign({}, C[c.id], { copia: true }) }) })); return true;
}
function depois(r, novos) {                                    // a mesa já mostra o estado novo
  if (!r) return; const G = T.G, V = r.foto;
  const g = window.ESCUDO_DE_AREIA && novos.find(e => e.t === 'impacto' && e.escudo), caido = g && r.saem.find(s => s.p !== g.p && s.slot === g.alvo), espera = g ? ESCUDO_DE_AREIA.golpear(caido && caido.k) : 0;
  r.saem.forEach(s => { const volta = novos.some(e => e.t === 'devolve' && e.p === s.p && e.slot === s.slot), some = () => volta && window.TEMARI && TEMARI.levou(s.p, s.slot) ? null : window.SASORI && SASORI.segurar(novos, s, V) ? null : window.FUNERAL_DE_OURO && FUNERAL_DE_OURO.despedacar(PINCEL, s.p, s.slot, s.k) ? null : window.CAIXAO_DE_AREIA && CAIXAO_DE_AREIA.despedacar(PINCEL, s.p, s.slot, s.k) ? null : window.RINNE_TENSEI && RINNE_TENSEI.banido(novos, s) ? RINNE_TENSEI.banir(PINCEL, s.k) : window.KISHO_TENSEI && KISHO_TENSEI.sacrificado(novos, s) ? KISHO_TENSEI.apagar(PINCEL, s.k) : volta ? voar(s.k, s.p === T.eu) : s.cinzas ? virarCinzas(s.k) : cortado && cortado.p === s.p && cortado.slot === s.slot ? RASENSHURIKEN.retalhar(PINCEL, s.k) : fumaca(s.id) && !s.negro ? CLONES.sumir(PINCEL, s.k) : desfazer(s.k, C[s.id].pais === 'vento' && !s.negro, s.negro); if (window.SHINRA_TENSEI && SHINRA_TENSEI.empurra(s.p, s.slot) && !volta) s.cair = some; else if (window.MARIONETES && MARIONETES.segurar(s.p, s.slot, some)) { /* cai quando a Kuroari se abrir */ } else if (s === caido && espera) setTimeout(() => { if (boa()) some(); }, espera); else some(); const z = !C[s.id].ficha && !volta && $(`.terreno.${s.p === T.eu ? 'meu' : 'dele'} .zcem`); if (z) z.animate([{ filter: 'none', transform: 'none' }, { filter: 'brightness(2)', transform: 'scale(1.12)' }, { filter: 'none', transform: 'none' }], { duration: 420, delay: 620 }); });
  let k = 0; const caiu = new Set(), copias = [], bunshin = novos.find(e => e.t === 'usa' && /Kage Bunshin/.test(e.nome)), naruto = bunshin && G.j[bunshin.p].frente.find(n => n && C[n.id].habilidade_ativa && C[n.id].habilidade_ativa.nome === bunshin.nome), dele = naruto && T.lugar(bunshin.p, naruto.slot);
  if (dele) { const o = T.centro(dele); rotular(bunshin.nome, { x: Math.max(90, Math.min(innerWidth - 90, o.x)), y: o.y - o.h * .9 }); }   // acima da fumaça
  novos.forEach(e => {
    const n = typeof e.slot === 'number' && G.j[e.p].frente[e.slot], l = e.slot !== undefined && T.lugar(e.p, e.slot), c = l && T.centro(l); if (!c) return;
    if (e.t === 'entra' && n && !caiu.has(n.uid)) { caiu.add(n.uid); if (!(window.RINNE_TENSEI && RINNE_TENSEI.ergue(novos, e.p, e.slot)) && !(window.KISHO_TENSEI && KISHO_TENSEI.ergue(novos, e.p, e.slot)) && !(window.DEZ_MARIONETES && DEZ_MARIONETES.entra(T, novos, e)) && !(window.SASORI && SASORI.entra(T, e))) copias.push(pousar(e.p, e.slot, n.id, k++, novos.some(o => o.t === 'turno') ? 700 : 0)); }
    if (e.t === 'barreira') { const quebra = () => { if (window.BARREIRA && BARREIRA.quebrar(PINCEL, T, e.p, e.slot, c)) return; for (let i = 0; i < 26; i++) { const a = rnd(0, 6.28), v = rnd(60, 260); solta({ x: c.x + Math.cos(a) * c.w * .4, y: c.y + Math.sin(a) * c.h * .4, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 40, g: 520, vida: rnd(.45, .8), tam: rnd(4, 11), cor: um(['#8fdcffaa', '#c8f0ffaa', '#5fb8e8aa']), forma: 'caco', giro: rnd(0, 6), vg: rnd(-9, 9), firme: true }); } solta({ x: c.x, y: c.y, forma: 'anel', tam: 46, cor: '#bfeaff', vida: .35 }); }; if (!(window.SHINRA_TENSEI && SHINRA_TENSEI.depoisDaBorda(e.p, e.slot, c, quebra))) quebra(); else if (window.BARREIRA) BARREIRA.segurar(e.p, e.slot); }
    if (e.t === 'cura') for (let i = 0; i < 14; i++) solta({ x: c.x + rnd(-c.w * .45, c.w * .45), y: c.y + rnd(0, c.h * .5), vy: rnd(-90, -35), vida: rnd(.5, 1), tam: i % 3 ? rnd(3, 7) : rnd(8, 13), cor: um(VERDE), luz: i % 3 ? 1 : 0, forma: i % 3 ? 'bola' : 'mais', atraso: rnd(0, .25) });
    if (e.t === 'preso' && n && n.ilusao && window.GENJUTSU && GENJUTSU.pronta) { GENJUTSU.atingir(PINCEL, l, c, copiar(l.querySelector('.carta'))); if (e.p === T.eu && !T.assistindo) { GENJUTSU.susto($('#efeitos')); vibrar(40); } }   // js/genjutsu.js
    if (e.t === 'cauda' && !caudaNova(novos)) estouro('kyubi', c, 24, 200);
  });
  G.j.forEach((P, p) => {
    P.frente.forEach((n, s) => { const v = n && V.j[p].frente.find(a => a && a.uid === n.uid); if (v && n.portoes > v.portoes && !(window.PORTOES && PORTOES.pronta)) { const l = T.lugar(p, s); if (l) estouro('verde', T.centro(l), 30, 220); } });
    const novas = P.mao.filter(c => !V.j[p].mao.includes(c.uid));
    novos.forEach(e => { const n = e.t === 'devolve' && e.p === p && V.j[p].frente[e.slot], i = n ? novas.findIndex(c => c.id === n.id) : -1; if (i >= 0) novas.splice(i, 1); });   // quem foi devolvido veio da mesa, e não do deck
    if (V.fase !== 'mulligan' && novas.length && novas.length < 4) novas.forEach((c, i) => { if (c.copia && copiarJutsu(p, c, V, copias)) return; const z = window.FIOS ? FIOS.voltou(T, V, p, c.uid) : -1; if (z >= 0) { copias.push(FIOS.devolver(PINCEL, T, V, p, c, z, 160 + i * 140)); return; } const s = novos.find(e => e.t === 'dano' && e.de && e.de.por === 'selo' && e.de.uid === c.uid); comprar(p, p === T.eu ? $(`.mao .carta[data-uid="${c.uid}"]`) : null, i, novas.length, c.uid, s && s.v); });
    if (P.campo && P.campo.uid !== V.j[p].campo) { const f = C[P.campo.id].pais === 'vento', h = innerHeight / 2, y = p === T.eu ? h : 0; for (let i = 0; i < 60; i++) solta(f ? { x: -10, y: y + rnd(0, h), vx: rnd(500, 1000), vy: rnd(-40, 40), vida: rnd(.6, 1.1), atraso: rnd(0, .4), tam: rnd(2, 5), cor: um(AREIA), forma: 'grao', firme: true } : { x: -10, y: y + rnd(0, h), vx: rnd(350, 800), vy: rnd(-90, 90), vida: rnd(.8, 1.4), atraso: rnd(0, .5), tam: rnd(5, 9), cor: um(['#5f9e45', '#8cbf52', '#d08a35']), forma: 'folha', vg: rnd(-7, 7), firme: true }); }
  });
  const cauda = caudaNova(novos) ? Promise.all(novos.filter((e, i) => e.t === 'cauda' && novos.findIndex(o => o.t === 'cauda' && o.p === e.p && o.slot === e.slot) === i).map(e => { const n = G.j[e.p].frente[e.slot]; return n && n.caudas && !(G.fim && nove()) ? NONA_CAUDA.ganhar(PINCEL, T, e.p, e.slot, n.caudas, novos.some(o => o.t === 'impacto' && o.p === e.p && o.slot === e.slot) ? 420 : 0) : null; })) : null;
  const t = novos.filter(e => e.t === 'turno').pop(), seg = novos.some(e => e.t === 'mobilizar');
  const tarde = novos.some(e => e.t === 'tempo');
  if (!G.fim && G.turno && (t || seg || tarde)) faixa(tarde ? 'Tempo esgotado' : seg ? 'Segunda Batalha' : T.vezDe(t.p), G.ativo === T.voce);
  if (window.HOLOGRAMAS) HOLOGRAMAS.contar(novos);
  mexerChakra(V); reforcar(V, novos);
  const lee = window.LOTUS && LOTUS.pronta && novos.find(e => e.t === 'usa' && e.nome === 'Lótus Primária'), ele = lee && G.j[lee.p].frente.find(n => n && n.lotus), daLotus = ele && T.lugar(lee.p, ele.slot); if (daLotus) rotular(lee.nome, acima(T.centro(daLotus)));
  if (window.AMATERASU) AMATERASU.contar(T, novos);
  let nevoa = null; if (window.NEVOA_VENENOSA) { NEVOA_VENENOSA.contar(PINCEL, T, novos); const h = nevoaNoCampo; nevoaNoCampo = null; const l = h && h.nome === 'Névoa Venenosa' && h.dono && T.lugar(h.p, h.dono.slot); if (l) { const cai = h.pousa ? 300 : 0; NEVOA_VENENOSA.atrasar(1 - h.p, cai + NEVOA_VENENOSA.COBRE); nevoa = NEVOA_VENENOSA.tomar(PINCEL, T, 1 - h.p, T.centro(l), cai).livre; } }
  const dor = window.CIRCULO_DA_MALDICAO && CIRCULO_DA_MALDICAO.pronta ? CIRCULO_DA_MALDICAO.contar(PINCEL, T, novos) : null;
  const areia = window.CAIXAO_DE_AREIA ? CAIXAO_DE_AREIA.contar(PINCEL, T) : null;
  const empurrao = window.SHINRA_TENSEI ? SHINRA_TENSEI.chegar(PINCEL, T, r.saem.filter(s => s.cair)) : null;
  const kunai = window.HIRAISHIN && HIRAISHIN.pronta ? HIRAISHIN.contar(PINCEL, T) : null;
  const iris = window.SHARINGAN && SHARINGAN.pronta ? SHARINGAN.contar(PINCEL, T, V, novos) : null;   // js/sharingan.js
  const olho = window.COPIA_DO_KAKASHI && COPIA_DO_KAKASHI.pronta && novos.find(e => e.t === 'copiou'), daqui = olho && (() => T.lugar(olho.de.p, olho.de.slot)), ali = olho && (() => T.lugar(olho.p, olho.slot));   // js/copia-do-kakashi.js
  if (olho && daqui() && ali()) { rotular('Olho que Copia', acima(T.centro(ali()))); copias.push(COPIA_DO_KAKASHI.palavra(PINCEL, T, daqui, ali, MOTOR.PALAVRAS[olho.id])); }
  const dragao = window.NOITE_GAI && ligado ? NOITE_GAI.contar() : null; if (dragao) dragao.lugares.forEach(([p, s]) => { const l = T.lugar(p, s); if (l) rotular('Noite Gai', { x: Math.max(80, Math.min(innerWidth - 80, T.centro(l).x)), y: T.centro(l).y + T.centro(l).h * .72 }); });   // js/noite-gai.js
  const panos = window.LOTUS ? LOTUS.contar() : null;   // js/lotus.js: as faixas subindo
  const papeis = window.PAPEL ? PAPEL.contar(PINCEL, T, novos) : null;   // js/papel.js: selos escondidos no deck
  const volta = window.RINNE_TENSEI ? RINNE_TENSEI.contar(PINCEL, T, novos) : null;   // js/rinne-tensei.js: quem volta do cemitério pelo Nagato
  const vida = window.KISHO_TENSEI ? KISHO_TENSEI.contar(PINCEL, T, novos) : null, bonecas = window.DEZ_MARIONETES ? DEZ_MARIONETES.contar(PINCEL, T, novos) : null;   // js/kisho-tensei.js e js/dez-marionetes.js: a Chiyo
  const sasori = window.SASORI ? SASORI.contar(PINCEL, T, novos, V, rotular) : null;   // js/marionetes-do-sasori.js: Marionete Humana, Núcleo Vivo e Terceiro Kazekage
  const amarelo = window.RELAMPAGO_AMARELO ? RELAMPAGO_AMARELO.contar(PINCEL, T, novos) : null;   // js/relampago-amarelo.js: o Minato pode atacar de novo
  const muralha = window.MURALHA_DE_AREIA ? MURALHA_DE_AREIA.contar(T) : null;   // js/muralha-de-areia.js
  const ouro = window.FUNERAL_DE_OURO ? FUNERAL_DE_OURO.contar(T) : null;   // js/funeral-de-ouro.js
  const luas = window.TEMARI ? TEMARI.contar(PINCEL, T, novos, rotular) : null;   // js/leque-da-temari.js: cada devolução abre uma lua
  const imortais = window.JASHIN ? JASHIN.contar(PINCEL, T, novos, rotular) : null;   // js/jashin.js: Imortal, do Hidan
  const coracoes = window.JIONGU ? JIONGU.contar(PINCEL, T, novos, rotular) : null;   // js/jiongu.js: Corações Roubados, do Kakuzu
  const presa = window.MARIONETES ? MARIONETES.contar(T) : null, fios = window.FIOS ? FIOS.contar(PINCEL, T, V, novos, r.saem, rotular) : null;   // js/marionetes.js e js/fios-de-chakra.js
  return Promise.all([ferirJogadores(novos, V), experiencia(r.saem, V), dor, imortais, coracoes, presa, fios, areia, empurrao, kunai, iris, nevoa, papeis, volta, vida, bonecas, sasori, amarelo, muralha, ouro, luas, cauda, dragao && dragao.espera, panos, ...copias]).catch(e => console.warn('efeito', e));   // termina quando o último golpe chega à vida
}

// ---------- mesa ----------
const ar = [0, 1].map(i => { const d = document.createElement('div'); d.className = 'clima ' + (i ? 'embaixo' : 'emcima'); d.setAttribute('aria-hidden', 'true'); $('#efeitos').before(d); return d; });
const bordas = document.createElement('div'); bordas.id = 'bordas'; bordas.setAttribute('aria-hidden', 'true'); $('#efeitos').before(bordas);
function clima() {
  const G = T.M && !$('#mesa').hidden ? T.G : null;
  ar.forEach((d, i) => {
    const c = G && ligado && G.j[i ? T.eu : 1 - T.eu].campo, q = c ? (C[c.id].pais === 'vento' ? 'areia' : 'folhas') : ''; if ((d.dataset.q || '') === q) return; d.dataset.q = q;
    d.innerHTML = q ? Array.from({ length: q === 'areia' ? 14 : 9 }, () => `<i style="top:${rnd(2, 96).toFixed(0)}%;--d:${rnd(q === 'areia' ? 1.6 : 6, q === 'areia' ? 3.6 : 12).toFixed(1)}s;--a:-${rnd(0, 12).toFixed(1)}s;--t:${rnd(.6, 1.3).toFixed(2)}"></i>`).join('') : '';
  });
  const oito = !!G && !G.fim && G.j.some(P => P.frente.some(n => n && n.caudas === 8)), pouca = !!G && !G.fim && !T.assistindo && G.j[T.eu].vida <= 5;
  bordas.className = oito ? 'oito' : pouca ? 'pouca' : '';
}
function limpar() { foto = null; if (window.HOLOGRAMAS) HOLOGRAMAS.limpar(); compras.clear(); voando[0] = voando[1] = 0; fontes = []; itens.length = 0; $('#efeitos').innerHTML = ''; if (window.CAUDAS) window.CAUDAS.limpar(); if (window.PORTOES) window.PORTOES.limpar(); if (window.ESCUDO_DE_AREIA) ESCUDO_DE_AREIA.limpar(); if (window.SHINRA_TENSEI) SHINRA_TENSEI.limpar(); if (window.CIRCULO_DA_MALDICAO) CIRCULO_DA_MALDICAO.limpar(); if (window.BARREIRA) BARREIRA.limpar(); if (window.AMATERASU) AMATERASU.limpar(); if (window.CAIXAO_DE_AREIA) CAIXAO_DE_AREIA.limpar(); if (window.FUNERAL_DE_OURO) FUNERAL_DE_OURO.limpar(); if (window.TEMARI) TEMARI.limpar(); if (window.HIRAISHIN) HIRAISHIN.limpar(); if (window.NEVOA_VENENOSA) NEVOA_VENENOSA.limpar(); if (window.RINNE_TENSEI) RINNE_TENSEI.limpar(); if (window.KISHO_TENSEI) KISHO_TENSEI.limpar(); if (window.DEZ_MARIONETES) DEZ_MARIONETES.limpar(); if (window.SASORI) SASORI.limpar(); if (window.NOITE_GAI) NOITE_GAI.limpar(); if (window.MARIONETES) MARIONETES.limpar(); if (window.FIOS) FIOS.limpar(); doDragao = null; if (window.LOTUS) LOTUS.limpar(); florDoGolpe = null; doHanzo = nevoaNoCampo = null; clima(); }
/* O editor muda o nome de uma carta: a animação e os selos de mão, guardados pelo nome, vão junto. */
function apelido(novo, velho) { if (velho in POR_NOME) POR_NOME[novo] = POR_NOME[velho]; if (SELOS.JUTSUS[velho]) SELOS.JUTSUS[novo] = SELOS.JUTSUS[velho]; }
const vestidos = new Set();
function vestir(nome, el, id) { if (nome in POR_NOME && !vestidos.has(nome)) return; if (el) { vestidos.add(nome); POR_NOME[nome] = [el, 9, 'ass', id]; } else { vestidos.delete(nome); delete POR_NOME[nome]; } }   // jutsu criado no editor, com um dos efeitos do jogo
const seguro = f => async (...a) => { try { return await f(...a); } catch (e) { console.warn('efeito', e); } };   // um efeito com defeito não pode parar o duelo
const seguroJa = f => (...a) => { try { return f(...a); } catch (e) { console.warn('efeito', e); return null; } };
return { get ligado() { return ligado; }, copiar, trocar, apelido, vestir, limpar, acompanhar: seguroJa(acompanhar), guardar: seguroJa(guardar), preludio: seguro(preludio), antes: seguroJa(antesDeMudar), depois: seguroJa(depois), rastro: seguroJa(rastro), escudo: seguroJa(escudo), marcado: seguroJa(e => ligado && !document.hidden && typeof e.salto === 'number' && window.HIRAISHIN ? HIRAISHIN.marcado(1 - e.p, e.salto) : null), hiraishin: seguro((marca, o) => HIRAISHIN.atacar(PINCEL, T, marca, o)), get escudado() { return !!window.ESCUDO_DE_AREIA && ESCUDO_DE_AREIA.ativo; }, impacto: seguroJa(impacto), get puxa() { return ligado && !document.hidden && !!window.ATRACAO && ATRACAO.pronta; }, puxar: seguro((e, o) => { const n = T.G.j[e.p].frente.find(q => q && q.id === 'chuva-pain'), l = n && T.lugar(e.p, n.slot); if (l) { const c = T.centro(l); rotular(C[n.id].habilidade_ativa.nome, { x: acima(c).x, y: c.y + c.h * .62 }); } return ATRACAO.puxar(PINCEL, T, e, o); }), golpeFinal: seguro(p => { const v = nove(); return v ? NONA_CAUDA.vitoria(PINCEL, T, v) : ligado && !document.hidden ? golpeFinal(p) : null; }), get esperaFim() { return nove() ? NONA_CAUDA.T_VITORIA + 1600 : 1500; } };
};
