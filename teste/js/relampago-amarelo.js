/* Relâmpago Amarelo do Minato: quando ele derrota um ninja em espaço marcado, carrega de eletricidade dourada: pode atacar de novo.
   Quando um efeito manda Mobilizar, o raio também salta de ninja em ninja do mesmo lado. Só visual: não muda regra nenhuma.
   Sem a folha, ou com "Reduzir efeitos", fica só o aviso "Segunda Batalha".
   A folha imagens/efeitos/relampago-amarelo.webp tem 8 quadros de 512x192 px, em 2 colunas: 0 a 2 o raio cheio, de ponta a ponta; 3 a 7 ele se soltando.
   O clarão da chegada é o do Hiraishin (js/hiraishin.js). */
window.RELAMPAGO_AMARELO = (() => {
'use strict';
const MINATO = 'fogo-minato-namikaze-quarto-hokage', W = 512, H = 192, SOLTO = 3, QUADROS = 8;
const ESPERA = 260, DEPOIS = 880, CARGA = 300, SALTO = 105, PASSO = 150;       // em ms: o aviso aparece (ou sai, se cobre os ninjas), o Minato acende, o raio cruza até o próximo, intervalo entre saltos
const DESFAZ = 420, CORRENTE = 780, GROSSO = .62, DESVIO = .15;  // o raio some, a eletricidade fica na carta; grossura e zigue-zague em relação à altura da carta
const OURO = ['#fffbe0', '#ffe27a', '#ffb92e'];
const folha = new Image(); folha.src = 'imagens/efeitos/relampago-amarelo.webp?v=1';
const pronta = () => folha.complete && folha.naturalWidth > 0;
const limita = v => Math.max(0, Math.min(1, v)), suave = v => { const k = limita(v); return k * k * (3 - 2 * k); };

/* Um quadro esticado de A até B. vira: de cabeça para baixo, para os arcos não se repetirem. cobre: por cima da arte, para aparecer sobre carta clara. */
function raio(x, i, A, B, grosso, alfa, vira, cobre) {
  const d = Math.hypot(B.x - A.x, B.y - A.y); if (alfa <= 0 || d < 2) return;
  x.save(); x.translate(A.x, A.y); x.rotate(Math.atan2(B.y - A.y, B.x - A.x)); x.scale(1, vira ? -1 : 1); x.globalCompositeOperation = cobre ? 'source-over' : 'lighter'; x.globalAlpha = Math.min(1, alfa);
  x.drawImage(folha, i % 2 * W, Math.floor(i / 2) * H, W, H, 0, -grosso / 2, d, grosso); x.restore();
}
/* Do Minato para a ponta mais perto e de lá até a outra. Sem ele em campo, da esquerda para a direita. */
function caminho(P) {
  const l = P.frente.map((n, s) => n && s).filter(s => typeof s === 'number'), m = l.find(s => P.frente[s].id === MINATO); if (m === undefined) return l;
  const antes = l.filter(s => s < m).reverse(), depois = l.filter(s => s > m); return [m, ...(antes.length <= depois.length ? [...antes, ...depois] : [...depois, ...antes])];
}
/* Chamada por js/efeitos.js depois de a mesa mudar. A promessa termina quando o último ninja acende; o resto some sozinho por cima da mesa. */
function contar(Q, T, novos) {
  const e = novos.find(n => n.t === 'mobilizar' || n.t === 'salto'); if (!e || !pronta() || T.G.fim) return null;
  const ordem = e.t === 'salto' ? [e.slot] : caminho(T.G.j[e.p]), alvos = ordem.map(s => T.lugar(e.p, s)).filter(Boolean); if (!alvos.length) return null;
  const x = Q.x, minha = T.M, h = alvos[0].offsetHeight, aviso = document.querySelector('#efeitos .anuncio'), ra = aviso && aviso.getBoundingClientRect(), rc = alvos[0].getBoundingClientRect();
  const espera = ra && ra.bottom > rc.top && ra.top < rc.bottom ? DEPOIS : ESPERA;   // no computador o aviso passa por cima da sua linha
  const pontos = alvos.map((l, i) => { const c = T.centro(l); return { l, cx: c.x, cy: c.y, w: l.offsetWidth, x: c.x, y: c.y + (i ? (i % 2 ? -1 : 1) * h * DESVIO : 0), em: espera + CARGA + (i ? (i - 1) * PASSO + SALTO : 0), bateu: false }; });
  const ultimo = pontos[pontos.length - 1].em, total = ultimo + CORRENTE;
  const acende = (p, i) => {
    p.bateu = true; for (let k = 0; k < 9; k++) { const g = Q.rnd(0, 6.28), f = Q.rnd(.4, 1.9) * h; Q.solta({ x: p.x, y: p.y, vx: Math.cos(g) * f, vy: Math.sin(g) * f, freio: 3, vida: Q.rnd(.25, .6), tam: Q.rnd(2, 5), cor: Q.um(OURO), luz: 1 }); }
    const q = p.l.querySelector('.carta'); if (q) q.animate([{ filter: 'none', transform: 'none' }, { filter: 'brightness(2.1) saturate(.8)', transform: `translateY(${-h * .05}px) scale(1.07)`, offset: .18 }, { filter: 'brightness(1.25)', transform: `translateY(${-h * .02}px) scale(1.03)`, offset: .5 }, { filter: 'none', transform: 'none' }], { duration: i ? 520 : 620, easing: 'ease-out' });
  };
  const desenha = ms => {
    pontos.forEach((p, i) => {
      if (!i && ms >= espera && ms < espera + CARGA + 120) {     // a carga: três raios curtos cruzados no Minato, crescendo
        const k = suave((ms - espera) / CARGA), some = 1 - suave((ms - espera - CARGA) / 120), r = h * (.25 + .6 * k);
        for (let j = 0; j < 3; j++) { const g = -.25 + j * 1.05, a = { x: p.cx - Math.cos(g) * r, y: p.cy - Math.sin(g) * r }, b = { x: p.cx + Math.cos(g) * r, y: p.cy + Math.sin(g) * r }; raio(x, (j + Math.floor(ms / 55)) % 3, a, b, h * .34 * (.5 + .5 * k), k * some * (j ? .6 : 1), j % 2); }
      }
      const d = ms - p.em; if (d >= 0 && !p.bateu) acende(p, i);
      if (i) {                                                   // o salto: a ponta corre até o alvo, o corpo fica e depois se solta em fios
        const A = pontos[i - 1], s = d + SALTO; if (s >= 0 && d < DESFAZ) {
          const vai = 1 - (1 - limita(s / SALTO)) ** 2, B = { x: A.x + (p.x - A.x) * vai, y: A.y + (p.y - A.y) * vai }, vira = i % 2, larg = h * GROSSO;
          const cheio = 1 - suave((d - 50) / 110); raio(x, Math.floor(s / 45 + i) % 3, A, B, larg, cheio, vira);
          const f = (d - 40) / (DESFAZ - 40) * (QUADROS - SOLTO); if (f > 0) { const n = Math.floor(f), m = suave((f - n - .5) / .5); raio(x, SOLTO + n, A, B, larg, (1 - m) * limita(f * 3), vira); if (SOLTO + n + 1 < QUADROS) raio(x, SOLTO + n + 1, A, B, larg, m, vira); }
        }
      }
      if (d >= 0 && window.HIRAISHIN) HIRAISHIN.clarao(x, d, p.x, p.y, h * (i ? 1.25 : 1.6), i ? .7 : .8);
      if (d >= 60 && d < CORRENTE) {                             // a corrente que fica nas bordas da carta
        const some = 1 - suave((d - 380) / (CORRENTE - 380)), n = Math.floor(d / 70) + i, pisca = .55 + .45 * Math.abs(Math.sin(d / 31 + i * 2)), w = p.w * .5, a = h * .5;
        for (const lado of [-1, 1]) for (let j = 0; j < 2; j++) raio(x, j ? SOLTO + 1 + (n + (lado > 0 ? 2 : 0)) % 3 : (n + (lado > 0)) % 3, { x: p.cx + lado * w, y: p.cy + a * 1.04 }, { x: p.cx + lado * w, y: p.cy - a * 1.04 }, h * (j ? .46 : .3), some * pisca * (j ? 1 : .75), (n + lado) % 2, true);
      }
    });
  };
  Q.correr(total, k => { if (T.M === minha) desenha(k * total); });
  return T.pausa(ultimo + 160);
}
return { contar, get pronta() { return pronta(); } };
})();
