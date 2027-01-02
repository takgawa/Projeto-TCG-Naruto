/* Ataque perdido: a resposta que cancela o ataque aparece antes de a mesa mudar. O atacante avança e não acerta ninguém.
   Jutsu de Substituição: fumaça, e no lugar do ninja fica um toco de madeira, que leva o golpe. Jutsu da Sombra: a sombra corre pelo chão e
   prende o atacante no lugar. Desfazer em Papel: o ninja vira folhas de papel e se refaz. Qualquer outra que cancele, também as do editor: uma
   nuvem de fumaça. Visão do Inferno e Barreira de Espaço-Tempo ficam de fora, porque já têm a sua. Só visual: não muda regra nenhuma.
   Uma folha feita no editor para a mesma carta toca no lugar desta (js/efeitos.js). */
window.ATAQUE_PERDIDO = (() => {
'use strict';
const TEM = new Set(['fogo-visao-do-inferno', 'fogo-barreira-de-espaco-tempo']), limita = v => Math.max(0, Math.min(1, v)), suave = v => { const k = limita(v); return k * k * (3 - 2 * k); };
const TEMPO = { VAI: 260, BATE: 560, VOLTA: 930, FIM: 1330 }, { BATE, VOLTA, FIM } = TEMPO;   // em ms: o atacante sai, acerta, e o ninja reaparece
const DO_TOCO = { VAI: 520, BATE: 800, VOLTA: 1330, FIM: 1730 };   // mais lento, para a fumaça abrir e o toco ser visto
let toco = null;
function madeira() {                                           // o toco, desenhado uma vez só
  if (toco) return toco; const c = toco = document.createElement('canvas'); c.width = 200; c.height = 300; const g = c.getContext('2d'), l = g.createLinearGradient(40, 0, 160, 0);
  [[0, '#3d2313'], [.3, '#8a5a33'], [.55, '#a87244'], [1, '#432714']].forEach(([k, v]) => l.addColorStop(k, v)); g.lineJoin = g.lineCap = 'round'; g.strokeStyle = '#24130a'; g.lineWidth = 6;
  g.fillStyle = '#7a4d2b'; g.beginPath(); g.moveTo(150, 150); g.lineTo(188, 112); g.lineTo(198, 130); g.lineTo(154, 186); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#d9ab72'; g.beginPath(); g.ellipse(193, 121, 7, 12, -.5, 0, 7); g.fill();   // galho cortado
  g.fillStyle = l; g.beginPath(); g.moveTo(40, 48); g.lineTo(44, 262); g.quadraticCurveTo(100, 300, 158, 262); g.lineTo(160, 48); g.closePath(); g.fill(); g.stroke();
  g.lineWidth = 3; g.strokeStyle = '#2f1a0dc0'; [[58, 84, 236], [76, 104, 190], [94, 90, 270], [113, 130, 250], [131, 86, 172], [146, 120, 240]].forEach(([x, a, b], i) => { g.beginPath(); g.moveTo(x, a); g.quadraticCurveTo(x + (i % 2 ? 7 : -7), (a + b) / 2, x, b); g.stroke(); });
  g.strokeStyle = '#24130a'; g.lineWidth = 6; g.fillStyle = '#dcb07a'; g.beginPath(); g.ellipse(100, 48, 60, 24, 0, 0, 7); g.fill(); g.stroke(); g.lineWidth = 2.5; g.strokeStyle = '#9a6a3c'; [44, 29, 14].forEach(r => { g.beginPath(); g.ellipse(100, 48, r, r * .4, 0, 0, 7); g.stroke(); });
  return toco;
}
/* O atacante sai do lugar, para em cima do alvo e volta. perto: quanto do caminho ele anda. */
function avancar(T, a, A, B, perto, { VAI, BATE, VOLTA, FIM } = TEMPO) {
  const v = T.vel || 1, d = `translate(${(B.x - A.x) * perto}px,${(B.y - A.y) * perto}px)`, em = ms => ms / FIM; a.style.zIndex = 24;
  return a.animate([{ transform: 'none' }, { transform: 'translateY(-8px) scale(1.1)', offset: em(VAI), easing: 'cubic-bezier(.75,0,1,.45)' }, { transform: `${d} scale(1.06)`, offset: em(BATE) }, { transform: `${d} scale(1.04)`, offset: em(BATE + 130), easing: 'ease-in-out' }, { transform: 'none', offset: em(VOLTA + 160) }, { transform: 'none' }], { duration: FIM / v });
}
const some = (T, k, de, ate, FIM = TEMPO.FIM) => k.animate([{ opacity: 1 }, { opacity: 1, offset: de / FIM }, { opacity: 0, offset: de / FIM + .01 }, { opacity: 0, offset: ate / FIM }, { opacity: 1, offset: ate / FIM + .03 }, { opacity: 1 }], { duration: FIM / (T.vel || 1) });
const fumaca = (Q, c, forca) => window.CLONES && CLONES.pronta ? CLONES.nuvem(Q, c, forca) : Q.estouro('chakra', c, 24, 200);

async function substituicao(Q, T, a, b, A, B) {
  const { BATE, VOLTA, FIM } = DO_TOCO;
  const k = b.querySelector('.carta'), lado = B.x === A.x ? 1 : Math.sign(B.x - A.x), minha = T.M, v = T.vel || 1, em = ms => ms / FIM, m = madeira().cloneNode();   // o toco fica na mesa, para a fumaça passar por cima dele
  m.getContext('2d').drawImage(madeira(), 0, 0); m.setAttribute('aria-hidden', 'true'); m.style.cssText = 'position:absolute;left:0;right:0;bottom:0;margin:auto;height:100%;width:auto;z-index:5;pointer-events:none;transform-origin:50% 100%;opacity:0'; b.append(m);
  avancar(T, a, A, B, .5, DO_TOCO); if (k) some(T, k, 190, VOLTA + 110, FIM);
  const cai = `translateX(${lado * B.w * .1}px) rotate(${lado * 15}deg)`;
  m.animate([{ opacity: 0 }, { opacity: 0, offset: em(185) }, { opacity: 1, transform: 'none', offset: em(190) }, { transform: 'none', offset: em(BATE) }, { transform: `translateX(${lado * 5}px) rotate(${lado * 8}deg)`, offset: em(BATE + 60) }, { transform: `translateX(${lado * 3}px) rotate(${lado * 5}deg)`, offset: em(BATE + 120) }, { opacity: 1, transform: cai, offset: em(BATE + 300) }, { opacity: 1, transform: cai, offset: em(VOLTA + 105) }, { opacity: 0, transform: cai, offset: em(VOLTA + 110) }, { opacity: 0 }], { duration: FIM / v });
  T.pausa(BATE).then(() => {
    if (T.M !== minha) return; for (let i = 0; i < 20; i++) { const g = Q.rnd(0, 6.28), f = Q.rnd(90, 330); Q.solta({ x: B.x, y: B.y, vx: Math.cos(g) * f, vy: Math.sin(g) * f - 70, g: 620, vida: Q.rnd(.4, .75), tam: Q.rnd(4, 10), cor: Q.um(['#a87244', '#6d4425', '#dcb07a']), forma: 'caco', giro: Q.rnd(0, 6), vg: Q.rnd(-10, 10), firme: true }); }
    Q.solta({ x: B.x, y: B.y, forma: 'anel', tam: 44, cor: '#fff0d0', vida: .3 });
  });
  await T.pausa(80); if (T.M !== minha) return; fumaca(Q, B, .85);
  await T.pausa(VOLTA - 100); if (T.M !== minha) return; fumaca(Q, B, .8);
  await T.pausa(FIM - VOLTA + 20); m.remove();
}
function sombra(Q, T, a, b, A, B) {
  const x = Q.x, de = { x: B.x, y: B.y + B.h * .42 }, pe = { x: A.x, y: A.y + A.h * .42 }, dx = pe.x - de.x, dy = pe.y - de.y, d = Math.hypot(dx, dy) || 1, N = 34, v = T.vel || 1;
  a.animate([0, 0, -4, 4, -3, 3, -1, 0, 0].map(i => ({ transform: `translateX(${i}px)` })), { duration: FIM / v });
  return Q.correr(FIM, q => {
    const ms = q * FIM, vai = suave(ms / 430), sobe = suave((ms - 400) / 320), alfa = 1 - suave((ms - 1060) / 260); x.save(); x.globalCompositeOperation = 'source-over'; x.lineCap = 'round';
    for (const [cor, mais] of [['#5b3f8c', 5], ['#07060c', 0]]) {   // a borda roxa deixa a sombra visível na mesa escura
      x.globalAlpha = alfa * (mais ? .75 : .96); x.strokeStyle = x.fillStyle = cor;
      const ponto = i => { const u = i / N, o = Math.sin(u * 9 + ms / 130) * 9 * Math.sin(u * Math.PI); return [de.x + dx * u - dy / d * o, de.y + dy * u + dx / d * o]; };
      for (let i = 0; i < N * vai - 1; i++) { x.lineWidth = A.w * .17 * (1 - .45 * i / N) + mais; x.beginPath(); x.moveTo(...ponto(i)); x.lineTo(...ponto(i + 1)); x.stroke(); }
      x.beginPath(); x.ellipse(de.x, de.y, B.w * .42 * suave(ms / 160) + mais / 2, B.h * .07 + mais / 2, 0, 0, 7); x.fill();
      if (sobe > 0) {
        x.beginPath(); x.ellipse(pe.x, pe.y, A.w * .62 * sobe + mais / 2, A.h * .1 * sobe + mais / 2, 0, 0, 7); x.fill();
        [-.42, -.14, .16, .43].forEach((p, i) => {             // dedos de sombra sobem pela carta
          const alto = A.h * [.74, .5, .58, .8][i] * sobe, n = 12; let ant = [pe.x + p * A.w, pe.y];
          for (let j = 1; j <= n; j++) { const u = j / n, novo = [pe.x + p * A.w * (1 - .35 * u) + Math.sin(u * 5 + i * 2 + ms / 170) * A.w * .05, pe.y - alto * u]; x.lineWidth = A.w * .13 * (1 - .8 * u) + mais; x.beginPath(); x.moveTo(...ant); x.lineTo(...novo); x.stroke(); ant = novo; }
        });
      }
    }
    x.restore();
  });
}
function papel(Q, T, a, b, A, B) {
  const x = Q.x, k = b.querySelector('.carta'), L = 6, H = 8, l = []; avancar(T, a, A, B, .74); if (k) some(T, k, 170, VOLTA + 190);
  for (let i = 0; i < L * H; i++) { const g = Q.rnd(0, 6.28), r = Q.rnd(.55, 1.25) * B.h; l.push({ x: (i % L + .5) / L - .5, y: (Math.floor(i / L) + .5) / H - .5, px: Math.cos(g) * r, py: Math.sin(g) * r * .75 - B.h * .12, g: Q.rnd(-5, 5), at: Q.rnd(0, 110), cor: Q.um(['#fbf6e6', '#efe6cd', '#e2d6b6']), f: Q.rnd(0, 6) }); }
  const w = B.w / L * 1.12, h = B.h / H * 1.12;
  return Q.correr(FIM, q => {
    const ms = q * FIM; if (ms < 130) return; x.save(); x.globalCompositeOperation = 'source-over';
    for (const p of l) {
      const s = suave((ms - 210 - p.at) / 330) * (1 - suave((ms - 790 - p.at) / 330)), X = B.x + p.x * B.w + p.px * s, Y = B.y + p.y * B.h + p.py * s + Math.sin(ms / 120 + p.f) * 5 * s;
      x.save(); x.globalAlpha = suave((ms - 130) / 60) * (1 - suave((ms - VOLTA - 260) / 130)); x.translate(X, Y); x.rotate(p.g * s); x.scale(1, 1 - .7 * s * Math.abs(Math.sin(ms / 95 + p.f))); x.fillStyle = p.cor; x.fillRect(-w / 2, -h / 2, w, h); x.strokeStyle = '#8b7a55'; x.lineWidth = .7; x.strokeRect(-w / 2, -h / 2, w, h); x.restore();
    }
    x.restore();
  });
}
async function nuvem(Q, T, a, b, A, B) {                        // no ataque direto, B é a placa do jogador: a fumaça fica do tamanho de uma carta
  const c = { x: B.x, y: B.y, w: A.w, h: A.h }; avancar(T, a, A, B, b.matches('.barra') ? .8 : .62);
  await T.pausa(BATE - 170); fumaca(Q, c, 1); await T.pausa(FIM - BATE + 170);
}
const QUAL = { 'neutra-jutsu-de-substituicao': substituicao, 'fogo-jutsu-da-sombra': sombra, 'chuva-desfazer-em-papel': papel };
/* e: o aviso do motor. p é quem respondeu; guarda, o espaço protegido, ou 'jogador'; de, o espaço do atacante. */
async function tocar(Q, T, e) {
  const a = T.lugar(1 - e.p, e.de), b = T.lugar(e.p, e.guarda); if (TEM.has(e.id) || !a || !b || !a.querySelector('.carta')) return;
  a.classList.remove('flutua'); const s = document.querySelector('#seta'); if (s) s.innerHTML = '';
  await (QUAL[e.id] || nuvem)(Q, T, a, b, T.centro(a), T.centro(b)); a.style.zIndex = '';
}
return { tocar };
})();
