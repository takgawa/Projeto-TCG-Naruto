/* Muralha de Areia do Gaara: a areia corre dele para os dois lados, sobe como uma onda na frente da fileira inteira e endurece em uma muralha.
   Com a mesa já mudada atrás dela, a muralha desmancha, e a areia dá a volta em cada ninja que ficou com a Barreira.
   Só visual: não muda regra nenhuma. Sem a folha, ou com "Reduzir efeitos", a Barreira só aparece nas cartas.
   A folha imagens/efeitos/muralha-de-areia.webp tem 8 quadros de 400x480 px, em 4 colunas: 1 a 4 a onda sobe, 5 a muralha, 6 a 8 ela cai.
   Os lados dos quadros terminam retos: um ao lado do outro espelhado, eles emendam. A fileira é desenhada em tiras finas, cada uma um pouco
   mais atrasada quanto mais longe do Gaara, e é isso que faz a onda correr. */
window.MURALHA_DE_AREIA = (() => {
'use strict';
const W = 400, H = 480, ALT = [0, 106, 241, 389, 456, 456, 354, 209, 50];   // altura do desenho em cada quadro
const PAINEIS = 3, ALTURA = 1.3, SOBRA = .22, TIRA = 5;          // quadros lado a lado; altura da muralha e sobra de cada lado, em relação à altura da carta; largura da tira
const ATRASO = 300;                                              // quanto a ponta mais longe do Gaara demora a mais, em ms
/* Ritmo: [quadro, ms até chegar ao seguinte]. O 0 é o chão vazio. */
const RITMO = [[0, 130], [1, 170], [2, 170], [3, 170], [4, 210], [5, 640], [6, 190], [7, 230], [8, 260]];
const ate = n => RITMO.slice(0, RITMO.findIndex(q => q[0] === n)).reduce((t, q) => t + q[1], 0);
const CORRE = 150, PRONTA = CORRE + ate(5) + ATRASO, CAI = PRONTA - ATRASO + RITMO[5][1], FIM = CORRE + RITMO.reduce((t, q) => t + q[1], 0) + ATRASO;   // a areia sai do Gaara; muralha inteira de ponta a ponta; começa a cair; acaba
const ENVOLVE = CAI + 330, VOLTA = 640;                          // a areia envolve cada ninja
const AREIA = ['#e8cd94', '#c99a55', '#a3763c', '#f1ddb0'];
const folha = new Image(); folha.src = 'imagens/efeitos/muralha-de-areia.webp?v=1';
const pronta = () => folha.complete && folha.naturalWidth > 0;
const limita = v => Math.max(0, Math.min(1, v)), suave = v => { const k = limita(v); return k * k * (3 - 2 * k); };

/* Em que ponto do ritmo está uma tira: quadro, seguinte, quanto já passou de um para o outro e a altura agora. */
function ponto(ms) {
  if (ms <= 0) return null; let i = 0; while (i < RITMO.length && ms >= RITMO[i][1]) ms -= RITMO[i++][1]; if (i >= RITMO.length) return null;
  const [n, d] = RITMO[i], prox = i + 1 < RITMO.length ? RITMO[i + 1][0] : 0, parada = n === 5 ? d - 150 : 0, f = limita((ms - parada) / (d - parada));
  const k = n > 4 ? f * (n === 5 ? f : 1) : n === 4 ? suave(f) : f, alto = (ALT[n] + (ALT[prox] - ALT[n]) * k) * (n === 4 ? 1 + .05 * Math.sin(f * Math.PI) : 1);
  return { n, prox, f, alto };
}
/* Uma fileira de quadros. desloca: quanto ela começa antes, em quadros; borda: quanto falta dela em cada ponta. */
function camada(x, larg, chao, e, desloca, ms, xg, longe, borda) {
  const lp = larg / PAINEIS;
  for (let px = borda; px < larg - borda; px += TIRA) {
    const p = ponto(ms - Math.abs(px - xg) / longe * ATRASO); if (!p) continue;
    const u = px / lp + desloca, q = Math.floor(u), r = u - q, w = Math.min(TIRA, larg - borda - px), sw = w / lp * W, sx = Math.min(W - sw, q % 2 ? (1 - r) * W - sw : r * W);
    const ponta = suave(Math.min(px, larg - px) / (larg * .09)), firme = p.n === 4 ? p.f : p.n > 4 ? 1 : 0, baixa = 1 - .6 * (1 - ponta) * (1 - firme);   // a onda desce nas pontas; a muralha não
    const tira = (n, alfa) => {
      if (!n || alfa <= 0) return; const h = H * e * p.alto / ALT[n] * baixa, i = n - 1, X = i % 4 * W + Math.max(0, sx), Y = Math.floor(i / 4) * H; x.globalAlpha = alfa;
      if (q % 2) { x.save(); x.translate(px + w, 0); x.scale(-1, 1); x.drawImage(folha, X, Y, sw, H, 0, chao - h, w, h); x.restore(); } else x.drawImage(folha, X, Y, sw, H, px, chao - h, w, h);
    };
    if (p.n === 5 && p.f <= 0) { tira(5, 1); continue; }
    tira(p.n, p.prox ? 1 - limita((p.f - .6) / .4) : 1 - p.f); tira(p.prox, p.n ? limita(p.f / .6) : 1);
  }
}
/* A areia dando a volta em um ninja: sobe em espiral, por trás e pela frente, e se fecha na carta. */
function envolver(x, c, ms, i) {
  const k = ms / VOLTA; if (k <= 0 || k >= 1) return; const some = 1 - suave((k - .7) / .3), aperta = 1 - .2 * suave((k - .55) / .45);
  const onde = (f, t) => { const g = i + f * 2.1 + t * 9.5; return { s: Math.sin(g), x: c.x + Math.cos(g) * c.w * .6 * aperta, y: c.y + c.h * (.5 - t * 1.02) + Math.sin(g) * c.h * .07 }; };
  x.save(); x.lineCap = 'round';
  for (let f = 0; f < 3; f++) {
    const ponta = k * 1.6 - f * .1; let u = null;
    for (let j = 0; j < 30; j++) {                               // a faixa, fina na cauda; o que está atrás da carta não aparece
      const t = ponta - j * .013, q = onde(f, t), fino = 1 - j / 30; if (t > 0 && t < 1.05 && q.s > -.1 && u) { x.globalAlpha = some * .9 * fino * limita(q.s * 4 + .4); x.strokeStyle = AREIA[f % 2 ? 2 : 1]; x.lineWidth = c.h * (.012 + .05 * fino); x.beginPath(); x.moveTo(u.x, u.y); x.lineTo(q.x, q.y); x.stroke(); } u = q;
    }
    for (let j = 0; j < 46; j++) {                               // os grãos soltos em volta dela
      const t = ponta + .03 - j * .0095, q = onde(f, t), z = (j * 37 % 19 / 18 - .5) * c.h * .11; if (t <= 0 || t >= 1.08 || q.s < -.1) continue;
      const r = c.h * (.012 + j * 13 % 5 * .004); x.globalAlpha = some * (1 - j / 60) * limita(q.s * 4 + .4); x.fillStyle = AREIA[j % 4]; x.fillRect(q.x + z * .5 - r / 2, q.y + z - r / 2, r, r);
    }
  }
  x.restore();
}
/* Chamada antes de a mesa mudar. A promessa termina com a muralha fechada: a Barreira aparece nas cartas atrás dela, e o resto segue sozinho. */
let caindo = null;
function erguer(Q, T, p) {
  const l = [0, 1, 2, 3, 4].map(s => T.lugar(p, s)); if (!pronta() || l.some(q => !q)) return null;
  const minha = T.M, a = T.centro(l[0]), b = T.centro(l[4]), h = l[0].offsetHeight, x0 = Math.min(a.x, b.x) - a.w / 2 - h * SOBRA, larg = Math.abs(b.x - a.x) + a.w + h * SOBRA * 2;
  const G = T.G.j[p].frente, g = G.findIndex(n => n && n.id === 'vento-gaara-kazekage'), dele = g < 0 ? null : T.centro(l[g]), xg = dele ? dele.x - x0 : larg / 2, longe = Math.max(xg, larg - xg);
  const e = h * ALTURA / ALT[5], alto = Math.ceil(H * e * 1.22), chao = alto - 2, base = a.y + h * .56, d = Math.min(1.5, devicePixelRatio || 1);
  const tela = document.createElement('canvas'), x = tela.getContext('2d'); tela.width = Math.ceil(larg * d); tela.height = Math.ceil(alto * d);
  const ninjas = G.map((n, s) => n && s).filter(s => typeof s === 'number'), brilhou = new Set(); let tremeu = false;
  const grao = (X, Y, o) => Q.solta(Object.assign({ x: X, y: Y, g: 420, vida: Q.rnd(.3, .7), tam: Q.rnd(2, 5), cor: Q.um(AREIA), forma: 'grao', vg: Q.rnd(-7, 7), firme: true }, o));
  const total = Math.max(FIM, ENVOLVE + ATRASO + VOLTA), espera = q => ENVOLVE + Math.abs(q.x - x0 - xg) / longe * ATRASO;
  const desenha = (ms, dt) => {
    if (dele && ms < CORRE + 120) for (let i = 0; i < 5; i++) { const lado = Q.rnd(-1, 1); grao(dele.x + lado * a.w * .4, dele.y + h * Q.rnd(.1, .5), { vx: lado * 260, vy: Q.rnd(10, 90), g: 120, vida: Q.rnd(.2, .4) }); }
    if (ms > CORRE && ms < FIM) {
      const t = ms - CORRE; x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1; x.clearRect(0, 0, tela.width, tela.height); x.setTransform(d, 0, 0, d, 0, 0);
      camada(x, larg, chao - h * .05, e * 1.1, .5, t, xg, longe, larg * .045);    // a de trás, mais alta e na sombra, tapa os vãos da frente
      x.globalCompositeOperation = 'source-atop'; x.globalAlpha = .38; x.fillStyle = '#4a2a10'; x.fillRect(0, 0, larg, alto); x.globalCompositeOperation = 'source-over';
      camada(x, larg, chao, e, 0, t, xg, longe, 0);
      x.globalCompositeOperation = 'destination-in'; x.globalAlpha = 1; const m = x.createLinearGradient(0, 0, larg, 0); m.addColorStop(0, '#0000'); m.addColorStop(.022, '#000'); m.addColorStop(.978, '#000'); m.addColorStop(1, '#0000'); x.fillStyle = m; x.fillRect(0, 0, larg, alto);
      Q.x.globalAlpha = 1; Q.x.globalCompositeOperation = 'source-over'; Q.x.drawImage(tela, x0, base - chao, larg, alto);
      for (let i = 0; i < 9; i++) {                              // grãos na crista enquanto sobe, e escorrendo enquanto cai
        const X = Q.rnd(.04, .96) * larg, q = ponto(t - Math.abs(X - xg) / longe * ATRASO); if (!q || q.n === 5 && q.f <= 0 || Math.random() > dt * 45) continue;
        const Y = base - q.alto * e * (q.n > 4 ? Q.rnd(.3, 1) : Q.rnd(.85, 1.05)); grao(x0 + X, Y, q.n > 4 ? { vx: Q.rnd(-50, 50), vy: Q.rnd(-30, 60) } : { vx: (X > xg ? 1 : -1) * Q.rnd(20, 150), vy: Q.rnd(-150, -30) });
        if (q.n > 4 && i < 4) Q.solta({ x: x0 + X, y: base - Q.rnd(0, h * .15), vx: Q.rnd(-70, 70), vy: Q.rnd(-40, -5), freio: 2, vida: Q.rnd(.4, .8), tam: Q.rnd(h * .08, h * .17), cresce: 1, alfa: .4, cor: Q.um(AREIA) });
      }
    }
    if (!tremeu && ms >= PRONTA - 120) { tremeu = true; const m = document.querySelector('#mesa'); if (m) m.animate([{ transform: 'none' }, { transform: 'translateY(6px)' }, { transform: 'translateY(-3px)' }, { transform: 'none' }], { duration: 230 }); }
    ninjas.forEach(s => {
      const q = T.lugar(p, s), c = q && T.centro(q); if (!c) return; const t = ms - espera(c); envolver(Q.x, c, t, s);
      if (t >= VOLTA * .72 && !brilhou.has(s)) {
        brilhou.add(s); const k = q.querySelector('.carta'); if (k) k.animate([{ filter: 'none' }, { filter: 'brightness(1.45) sepia(.45)', offset: .3 }, { filter: 'none' }], { duration: 420, easing: 'ease-out' });
        for (let i = 0; i < 12; i++) { const r = Q.rnd(0, 6.28); grao(c.x + Math.cos(r) * c.w * .5, c.y + Math.sin(r) * c.h * .5, { vx: Math.cos(r) * Q.rnd(30, 120), vy: Math.sin(r) * Q.rnd(30, 120), g: 260 }); }
      }
    });
  };
  const fim = Q.correr(total, (k, dt) => { if (T.M === minha) desenha(k * total, dt); });
  caindo = { M: minha, p, ini: performance.now(), quando: s => { const q = T.lugar(p, s); return q ? espera(T.centro(q)) + VOLTA * .6 : 0; }, fim: Promise.race([fim, T.pausa(total + 200)]) }; return T.pausa(PRONTA + 60);
}
/* Quanto falta para a areia envolver o ninja, em ms: é quando js/barreira.js fecha a moldura dele. */
function falta(p, s) { const c = caindo; return c && c.p === p ? Math.max(0, c.ini + c.quando(s) - performance.now()) : 0; }
/* Chamada depois de a mesa mudar: a jogada seguinte espera a areia baixar. */
function contar(T) { const c = caindo; caindo = null; return c && c.M === T.M ? c.fim : null; }
return { erguer, contar, falta, get pronta() { return pronta(); } };
})();
