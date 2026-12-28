/* Funeral de Ouro do Rasa: uma onda de ouro sai dele e varre a fileira rival. Em cada ninja, o ouro que sobra gira, sobe e se fecha em uma
   pirâmide, que aperta, racha e estoura junto com o dano. Só visual: não muda regra nenhuma. Sem as folhas, fica o efeito comum.
   Folhas em imagens/efeitos/: piramide-de-ouro.webp tem 16 quadros de 352 px, em 4 colunas, todos com a mesma linha do chão (1 a 4 o ouro
   sobe, 5 a 8 fecha, 9 inteira, 11 e 12 racha, 13 a 16 estoura); onda-de-ouro.webp tem 4 de 400x480 (a onda da muralha do Gaara, em ouro),
   de lados retos: um ao lado do outro espelhado, eles emendam. */
window.FUNERAL_DE_OURO = (() => {
'use strict';
const LADO = 352, CHAO = 327, MEIO = 174, ALTURA = 261;          // na folha: lado do quadro, linha do chão, meio e altura da pirâmide
const COBRE = 1.42, ESTREITA = .84, APERTA = .62;                // altura da pirâmide em relação à carta; largura; quanto a carta encolhe lá dentro
const ALT = [0, 59, 92, 124, 142];                               // altura do redemoinho nos quadros 1 a 4, para um crescer até o outro
const W = 400, H = 480, ONDA = [0, 106, 241, 389, 456], TIRA = 4, SOBRA = .3;   // a onda: quadros, altura do desenho em cada um, largura da tira e sobra dos lados
/* Ritmo, em ms. A onda vai e baixa; a ponta mais longe do Rasa demora ATRASO a mais. */
const T_VAI = 620, T_BAIXA = 420, ATRASO = 180, NASCE = T_VAI - 60;
const SOBE = [[1, 90], [2, 90], [3, 90], [4, 110], [5, 120], [6, 90], [7, 90], [8, 100], [9, 1]], T_SOBE = SOBE.reduce((t, q) => t + q[1], 0);
const FECHADA = NASCE + ATRASO + T_SOBE, BRILHA = 260, RACHA = FECHADA + BRILHA, DANO = RACHA + 330, T_ESTOURA = 760, FIM = DANO + T_ESTOURA;
const ESTOURO = [[13, 0, 210, .98, 1.14], [14, 110, 430, .9, 1.2], [15, 300, 640, 1, 1.22], [16, 500, 760, 1.05, 1.15]];   // [quadro, entra, sai, tamanho no começo e no fim]
const OURO = ['#fff3b0', '#ffd24a', '#e0a020', '#a86a10'];
const abrir = n => { const i = new Image(); i.src = `imagens/efeitos/${n}.webp?v=1`; return i; }, folha = abrir('piramide-de-ouro'), mar = abrir('onda-de-ouro');
const pronta = () => [folha, mar].every(i => i.complete && i.naturalWidth > 0);
const limita = v => Math.max(0, Math.min(1, v)), suave = v => { const k = limita(v); return k * k * (3 - 2 * k); };
let atual = null;

/* As cartas, e a moldura da Barreira, somem dentro da pirâmide. O lugar é procurado a cada vez, porque a mesa é refeita. */
function vestir(o, slot, tam, alfa) { const l = o.T.lugar(o.p, slot); if (l) l.querySelectorAll('.carta,.telaBarreira').forEach(c => { c.style.scale = tam === 1 ? '' : tam; c.style.opacity = alfa === 1 ? '' : alfa; }); }
function soltar(o) { if (o.fim) return; o.fim = true; o.alvos.forEach(a => vestir(o, a.slot, 1, 1)); o.muda(); o.acaba(); if (atual === o) atual = null; }

function quadro(x, a, n, alfa, sx = 1, sy = 1) {
  if (alfa <= .01) return; const e = a.e, i = n - 1; x.globalAlpha = Math.min(1, alfa);
  x.drawImage(folha, i % 4 * LADO, Math.floor(i / 4) * LADO, LADO, LADO, a.x - MEIO * e * ESTREITA * sx, a.chao - CHAO * e * sy, LADO * e * ESTREITA * sx, LADO * e * sy);
}
function subir(x, a, ms) {
  let i = 0; while (i < SOBE.length - 1 && ms >= SOBE[i][1]) ms -= SOBE[i++][1];
  const n = SOBE[i][0], prox = SOBE[i + 1] && SOBE[i + 1][0], f = limita(ms / SOBE[i][1]); if (!prox) { quadro(x, a, 9, 1); return; }
  const h = n < 4 ? ALT[n] + (ALT[prox] - ALT[n]) * f : 0, nasce = n === 1 ? limita(f * 2) : 1;   // o redemoinho cresce; as paredes já estão no lugar
  quadro(x, a, n, nasce * (1 - limita((f - .6) / .4)), 1, h ? h / ALT[n] : 1); quadro(x, a, prox, limita(f / .6), 1, h ? h / ALT[prox] : 1);
}
/* Um reflexo atravessa as faces, só por cima do desenho. */
function brilho(o, a, k) {
  const t = o.luz, g = t.getContext('2d'); g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, LADO, LADO); g.drawImage(folha, 0, 2 * LADO, LADO, LADO, 0, 0, LADO, LADO);
  const c = -60 + 470 * k, d = g.createLinearGradient(c - 46, 0, c + 46, 34); d.addColorStop(0, '#fff8d000'); d.addColorStop(.5, '#fff8d0e0'); d.addColorStop(1, '#fff8d000'); g.globalCompositeOperation = 'source-in'; g.fillStyle = d; g.fillRect(0, 0, LADO, LADO);
  return x => { x.globalCompositeOperation = 'lighter'; x.globalAlpha = .8; x.drawImage(t, a.x - MEIO * a.e * ESTREITA, a.chao - CHAO * a.e, LADO * a.e * ESTREITA, LADO * a.e); x.globalCompositeOperation = 'source-over'; };
}
/* A fileira de quadros em tiras finas: cada uma atrasa conforme a distância do Rasa, e por isso a frente da onda chega em curva. */
function camada(x, o, ms, desloca, tam, sobe) {
  const { larg, xg, longe, y0, y1, e, curva } = o, lp = larg / 3;
  for (let px = 0, passo; px < larg; px += passo) {
    passo = Math.min(px, larg - px) < larg * .14 ? TIRA / 4 : TIRA;   // nas pontas, que descem depressa, tiras mais finas
   
    const at = ((px + passo / 2 - xg) / longe) ** 2, t = ms - at * ATRASO; if (t <= 0 || t >= T_VAI + T_BAIXA) continue;
    const v = limita(t / T_VAI), b = limita((t - T_VAI) / T_BAIXA), q3 = Math.min(2.999, v * 3), n = 1 + Math.floor(q3), f = q3 - n + 1, u = px / lp + desloca, q = Math.floor(u), r = u - q;
    const w = Math.min(passo, larg - px), sw = w / lp * W, sx = Math.max(0, Math.min(W - sw, q % 2 ? (1 - r) * W - sw : r * W)), base = y0 + (y1 - y0) * suave((ms - at * curva) / T_VAI) - sobe;
    const alto = (ONDA[n] + (ONDA[n + 1] - ONDA[n]) * f) * (1 - .8 * suave(b)) * (.45 + .55 * suave(Math.min(px, larg - px) / (larg * .1))) * tam, some = limita(t / 90) * (1 - suave((b - .35) / .65));
    const tira = (i, alfa) => { if (alfa <= .01) return; const h = H * e * alto / ONDA[i]; x.globalAlpha = alfa * some; if (q % 2) { x.save(); x.translate(px + w, 0); x.scale(-1, 1); x.drawImage(mar, (i - 1) * W + sx, 0, sw, H, 0, base - h, w, h); x.restore(); } else x.drawImage(mar, (i - 1) * W + sx, 0, sw, H, px, base - h, w, h); };
    tira(n, 1 - limita((f - .6) / .4)); tira(n + 1, limita(f / .6));
  }
}
function onda(Q, o, ms) {
  const { tela, larg, alto, d } = o, x = tela.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1; x.clearRect(0, 0, tela.width, tela.height); x.setTransform(d, 0, 0, d, 0, 0);
  camada(x, o, ms, .5, 1.12, o.h * .06); x.globalCompositeOperation = 'source-atop'; x.globalAlpha = .4; x.fillStyle = '#4a2a06'; x.fillRect(0, 0, larg, alto); x.globalCompositeOperation = 'source-over';   // a de trás, na sombra, tapa os vãos da frente
  camada(x, o, ms, 0, 1, 0);
  x.globalCompositeOperation = 'destination-in'; x.globalAlpha = 1; const m = x.createLinearGradient(0, 0, larg, 0); m.addColorStop(0, '#0000'); m.addColorStop(.09, '#000'); m.addColorStop(.91, '#000'); m.addColorStop(1, '#0000'); x.fillStyle = m; x.fillRect(0, 0, larg, alto);
  Q.x.globalAlpha = 1; Q.x.drawImage(tela, o.x0, o.topo, larg, alto);
}
const tremer = (px, ms) => { const m = document.querySelector('#mesa'); if (m) m.animate([0, px, -px * .5, px * .25, 0].map(y => ({ transform: `translateY(${y}px)` })), { duration: ms }); };

/* Q: o pincel de js/efeitos.js; T: as ferramentas da tela; origem: o lugar do Rasa; p e slots: quem é atingido.
   A promessa termina quando as pirâmides estouram, que é a hora de a mesa mudar. */
function lancar(Q, T, origem, p, slots) {
  if (atual) soltar(atual);
  const A = T.centro(origem), l0 = T.lugar(p, 0), l4 = T.lugar(p, 4); if (!l0 || !l4) return null;
  const a = T.centro(l0), b = T.centro(l4), h = l0.offsetHeight, x0 = Math.min(a.x, b.x) - a.w / 2 - h * SOBRA, larg = Math.abs(b.x - a.x) + a.w + h * SOBRA * 2, xg = Math.max(0, Math.min(larg, A.x - x0));
  const e = h * 1.15 / ONDA[4], sobe = a.y < A.y, chega = a.y + h * .54, sai = sobe ? Math.max(chega, A.y + h * .1) : Math.min(chega, A.y + h * .5), topo = Math.min(chega, sai) - H * e * 1.25, alto = Math.max(chega, sai) - topo + 4, d = Math.min(1.5, devicePixelRatio || 1);
  const tela = document.createElement('canvas'), luz = document.createElement('canvas'); tela.width = Math.ceil(larg * d); tela.height = Math.ceil(alto * d); luz.width = luz.height = LADO;
  const o = atual = { T, p, h, x0, larg, xg, longe: Math.max(xg, larg - xg), e, y0: sai - topo, y1: chega - topo, curva: Math.min(ATRASO, h * .3 * T_VAI / Math.max(1, Math.abs(chega - sai))), topo, alto, d, tela, luz, fim: false };
  o.alvos = slots.map(slot => { const c = T.centro(T.lugar(p, slot)); return { slot, x: c.x, y: c.y, w: c.w, chao: c.y + h * .56, e: h * COBRE / ALTURA, nasce: NASCE + ((c.x - x0 - xg) / o.longe) ** 2 * ATRASO }; }).sort((m, n) => Math.abs(n.x - A.x) - Math.abs(m.x - A.x));   // a mais perto do Rasa fica na frente
  o.livre = new Promise(r => { o.muda = r; }); o.acabou = new Promise(r => { o.acaba = r; });
  const minha = T.M, grao = (x, y, q) => Q.solta(Object.assign({ x, y, g: 420, vida: Q.rnd(.3, .7), tam: Q.rnd(2, 5), cor: Q.um(OURO), forma: 'grao', vg: Q.rnd(-7, 7), firme: true }, q));
  let bateu = false, estourou = false;
  Q.correr(FIM, (k, dt) => {
    if (o.fim) return; if (T.M !== minha) { soltar(o); return; }
    const ms = k * FIM, x = Q.x, vez = n => Math.random() < dt * n; x.save();
    if (ms < 420) for (let i = 0; i < 5; i++) { const g = Q.rnd(0, 6.28), r = Q.rnd(.35, .7) * A.w; grao(A.x + Math.cos(g) * r, A.y + Math.sin(g) * r, { vx: -Math.sin(g) * 170, vy: Math.cos(g) * 170 + (sobe ? -120 : 120), g: 0, vida: Q.rnd(.25, .45), luz: 1 }); }
    if (ms < T_VAI + T_BAIXA + ATRASO) {
      onda(Q, o, ms);
      if (ms < T_VAI + ATRASO) for (let i = 0; i < 7; i++) { if (!vez(50)) continue; const X = Q.rnd(.03, .97) * larg, v = limita((ms - ((X - xg) / o.longe) ** 2 * o.curva) / T_VAI); if (v > .05 && v < 1) grao(x0 + X, sai + (chega - sai) * suave(v) - h * (.2 + .95 * v), { vx: Q.rnd(-90, 90), vy: Q.rnd(-190, -40) }); }
    }
    if (!bateu && ms >= T_VAI) { bateu = true; tremer(7, 300); if (navigator.vibrate) try { navigator.vibrate(30); } catch (_) { /* aparelho sem vibração */ } }
    if (ms < DANO) o.alvos.forEach(q => {
      const t = ms - q.nasce; if (t <= 0) return; const dentro = suave((t - 180) / 300); vestir(o, q.slot, 1 - (1 - APERTA) * dentro, 1 - suave((t - 380) / 160));
      if (t < T_SOBE) { subir(x, q, t); if (vez(50)) grao(q.x + Q.rnd(-.6, .6) * q.w, q.chao - Q.rnd(0, .9) * h, { vx: Q.rnd(-60, 60), vy: Q.rnd(-160, -40), g: 200 }); return; }
      const c = limita((ms - RACHA) / (DANO - RACHA)), aperta = suave(limita((ms - RACHA + 60) / 150)), tremor = c > 0 ? Math.sin(ms * .11 + q.slot) * h * .014 * c : 0, X = { ...q, x: q.x + tremor }, sx = 1 - .07 * aperta, sy = 1 - .035 * aperta;
      quadro(x, X, 9, c < .25 ? 1 : 0, sx, sy); quadro(x, X, 11, c >= .6 ? 0 : limita(c / .25), sx, sy); quadro(x, X, 12, limita((c - .4) / .2), sx, sy);
      const g = (ms - FECHADA + 90 - (q.x - x0) / larg * 60) / BRILHA; if (g > 0 && g < 1) brilho(o, q, g)(x);
      if (c > .35 && vez(40)) grao(q.x + Q.rnd(-.4, .4) * q.w, q.chao - Q.rnd(.1, .8) * h, { vx: Q.rnd(-70, 70), vy: Q.rnd(-90, 0) });
    });
    else {
      const t = ms - DANO;
      if (!estourou) {
        estourou = true; o.muda(); tremer(10, 380);
        o.alvos.forEach(q => { for (let i = 0; i < 26; i++) { const g = Q.rnd(0, 6.28), v = Q.rnd(90, 430); grao(q.x, q.chao - h * .5, { vx: Math.cos(g) * v, vy: Math.sin(g) * v - 90, freio: 1.5, g: 560, vida: Q.rnd(.4, .9), tam: Q.rnd(2, 6), luz: i % 3 ? 0 : 1 }); } Q.solta({ x: q.x, y: q.chao - h * .5, forma: 'anel', tam: h * .5, cor: '#ffe28a', vida: .35 }); });
      }
      o.alvos.forEach(q => {
        vestir(o, q.slot, 1, limita((t - 40) / 160)); const cl = 1 - t / 170; if (cl > 0) { x.globalAlpha = cl * .8; x.globalCompositeOperation = 'lighter'; const r = h * (.7 + .4 * (1 - cl)); x.drawImage(Q.bola('#ffe9a0'), q.x - r, q.chao - h * .5 - r, r * 2, r * 2); x.globalCompositeOperation = 'source-over'; }
        ESTOURO.forEach(([n, de, ate, t0, t1], i) => { if (t < de || t >= ate) return; const f = (t - de) / (ate - de), s = t0 + (t1 - t0) * (1 - (1 - f) ** 2); quadro(x, q, n, (i ? limita(f * 4) : 1) * (1 - limita((f - .5) / .5)), s, s); });
      });
    }
    const s = .42 * suave(ms / 500) * (1 - suave((ms - DANO) / 420)); x.globalCompositeOperation = 'destination-over'; x.globalAlpha = 1; x.fillStyle = `rgba(20,11,2,${s})`; x.fillRect(0, 0, innerWidth, innerHeight); x.restore();
  }).then(() => soltar(o));
  return o.livre;
}
/* O ninja caiu: os pedaços da carta saem de dentro do estouro, em vez de ela aparecer inteira outra vez. */
function despedacar(Q, p, slot, k) {
  const o = atual; if (!o || o.fim || o.p !== p || !o.alvos.some(a => a.slot === slot)) return false; const cx = 6, cy = 8, w = k.w / cx, h = k.h / cy;
  for (let i = 0; i < cx; i++) for (let j = 0; j < cy; j++) {
    const X = (i + .5 - cx / 2) * w * APERTA, Y = (j + .5 - cy / 2) * h * APERTA, g = Math.atan2(Y, X), v = Q.rnd(90, 330);
    Q.solta({ forma: 'pedaco', img: k.img, sx: i * w * 1.5, sy: j * h * 1.5, sw: w * 1.5, sh: h * 1.5, w: w * APERTA, h: h * APERTA, x: k.x + X, y: k.y + Y, firme: true, vida: Q.rnd(.4, .75), quente: .5, corQuente: '#e0a020', vx: Math.cos(g) * v, vy: Math.sin(g) * v - 50, freio: 1.2, g: 420, vg: Q.rnd(-9, 9) });
  }
  return true;
}
/* Depois de a mesa mudar: as cartas novas ainda nascem escondidas pelo estouro. A jogada seguinte espera o ouro baixar. */
function contar(T) { const o = atual; if (!o || o.fim || o.T.M !== T.M) return null; o.alvos.forEach(a => vestir(o, a.slot, 1, 0)); return Promise.race([o.acabou, T.pausa(T_ESTOURA + 300)]); }
function limpar() { if (atual) soltar(atual); }
return { lancar, despedacar, contar, limpar, get pronta() { return pronta(); } };
})();
