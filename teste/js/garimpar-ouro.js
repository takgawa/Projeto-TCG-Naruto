/* Garimpar Ouro do Rasa: o pó de ouro sobe em volta dele, gira e se junta em uma pepita. Ela brilha, vira luz e voa até a barra de Chakra,
   onde acende o ponto novo do Chakra máximo. Só visual: não muda regra nenhuma. Sem a folha, o Chakra máximo só aumenta.
   A folha imagens/efeitos/pepita-de-ouro.webp tem 12 quadros de 352 px, em 4 colunas: 1 a 5 o pó sobe, 6 e 7 a espiral, 8 a pepita,
   9 e 10 o reflexo nela, 11 e 12 os grãos que se abrem. O giro, o voo e a luz são feitos aqui. */
window.GARIMPAR_OURO = (() => {
'use strict';
const LADO = 352, TAM = 1.95;                                    // lado do quadro na folha; e na tela, em relação à altura da carta
const PO = [[1, 90], [2, 90], [3, 100], [4, 100], [5, 110], [6, 1]], T_PO = PO.reduce((t, q) => t + q[1], 0);
const T_GIRA = 640, PEPITA = T_PO + T_GIRA, T_BRILHA = 330, VOA = PEPITA + T_BRILHA, T_VOO = 420, CHEGA = VOA + T_VOO, FIM = CHEGA + 420;
const OURO = ['#fff3b0', '#ffd24a', '#e0a020'];
const folha = new Image(); folha.src = 'imagens/efeitos/pepita-de-ouro.webp?v=1';
const pronta = () => folha.complete && folha.naturalWidth > 0;
const limita = v => Math.max(0, Math.min(1, v)), suave = v => { const k = limita(v); return k * k * (3 - 2 * k); };

/* achar devolve o centro do ponto novo na barra de Chakra. A promessa termina quando a luz chega lá, que é a hora de a mesa mudar. */
function garimpar(Q, T, lugar, achar) {
  const A = T.centro(lugar), B0 = achar(); if (!B0) return null; const { x, bola, solta, rnd, um } = Q, minha = T.M, h = A.h, D = h * TAM; let chegou = false, partiu = false, muda; const livre = new Promise(r => { muda = r; });
  const quadro = (n, alfa, tam = 1, giro = 0) => { if (alfa <= .01) return; const i = n - 1, w = D * tam; x.save(); x.globalAlpha = Math.min(1, alfa); x.translate(A.x, A.y); x.rotate(giro); x.drawImage(folha, i % 4 * LADO, Math.floor(i / 4) * LADO, LADO, LADO, -w / 2, -w / 2, w, w); x.restore(); };
  const luz = (X, Y, r, alfa, cor) => { if (alfa <= .01) return; x.globalCompositeOperation = 'lighter'; x.globalAlpha = Math.min(1, alfa); x.drawImage(bola(cor), X - r, Y - r, r * 2, r * 2); x.globalCompositeOperation = 'source-over'; };
  const grao = (X, Y, o) => solta(Object.assign({ x: X, y: Y, vida: rnd(.25, .5), tam: rnd(1.5, 4), cor: um(OURO), forma: 'grao', luz: 1, vg: rnd(-7, 7) }, o));
  Q.correr(FIM, (k, dt) => {
    if (T.M !== minha) { muda(); return; } const ms = k * FIM;
    if (ms < T_PO) {                                             // o pó sobe do chão, um desenho fundido no outro
      let t = ms, i = 0; while (i < PO.length - 2 && t >= PO[i][1]) t -= PO[i++][1]; const f = limita(t / PO[i][1]);
      quadro(PO[i][0], (i ? 1 : limita(f * 2)) * (1 - limita((f - .55) / .45))); quadro(PO[i + 1][0], limita(f / .55), 1, i === PO.length - 2 ? -.5 * (1 - f) : 0);
      if (Math.random() < dt * 60) grao(A.x + rnd(-.5, .5) * A.w, A.y + h * .5, { vx: rnd(-20, 20), vy: rnd(-190, -70) });
    } else if (ms < PEPITA) {                                    // a espiral gira cada vez mais depressa, encolhe e some dentro da pepita
      const f = (ms - T_PO) / T_GIRA, giro = 1.2 * f + 4.6 * f * f, cresce = suave((f - .28) / .72), some = 1 - suave((f - .62) / .38), tam = 1 - .62 * suave((f - .25) / .75);
      luz(A.x, A.y, h * (.3 + .5 * f), .5 * f, '#ffb02e'); quadro(6, (1 - limita((f - .1) / .25)) * some, tam, giro); quadro(7, limita(f / .25) * some, tam, giro);
      quadro(8, limita((f - .28) / .12), .1 + .54 * cresce, (1 - cresce) * -1.6);
      if (f < .8) for (let i = 0; i < 2; i++) { const g = rnd(0, 6.28), r = h * rnd(.6, .95), v = .3; grao(A.x + Math.cos(g) * r, A.y + Math.sin(g) * r, { vx: (-Math.cos(g) - Math.sin(g) * .8) * r / v * .8, vy: (-Math.sin(g) + Math.cos(g) * .8) * r / v * .8, vida: v }); }
    } else if (ms < VOA) {                                       // inteira: o reflexo passa e ela se acende
      const f = (ms - PEPITA) / T_BRILHA, tam = .64 * (1 + .07 * Math.sin(f * Math.PI)), acende = suave((f - .55) / .45); luz(A.x, A.y, h * .85, .5 + .2 * f, '#ffb02e');
      quadro(8, 1, tam); quadro(9, limita(f / .2) * (1 - limita((f - .35) / .25)), tam); quadro(10, limita((f - .35) / .25) * (1 - limita((f - .7) / .2)), tam); luz(A.x, A.y, h * .55, acende, '#ffe9a0'); luz(A.x, A.y, h * .34, acende, '#ffffff');
    } else if (ms < CHEGA) {                                     // vira luz e voa em arco até o ponto novo
      if (!partiu) { partiu = true; solta({ x: A.x, y: A.y, forma: 'anel', tam: h * .45, cor: '#ffe28a', vida: .4 }); }
      const f = (ms - VOA) / T_VOO, u = f * f * (1.7 - .7 * f), B = achar() || B0, dx = B.x - A.x, dy = B.y - A.y, d = Math.hypot(dx, dy) || 1, arco = Math.sin(Math.PI * u) * Math.min(80, d * .22) * (dx < 0 ? 1 : -1), X = A.x + dx * u - dy / d * arco, Y = A.y + dy * u + dx / d * arco, r = h * (.34 - .2 * u);
      const g = ms - VOA; quadro(11, (1 - limita(g / 260)) * .95, .75 + .4 * suave(g / 260), .35 * f); quadro(12, limita(g / 160) * (1 - limita((g - 200) / 200)), 1 + .25 * f, .35 * f);
      luz(X, Y, r * 1.8, .8, '#ffb02e'); luz(X, Y, r, 1, '#ffe9a0'); luz(X, Y, r * .55, 1, '#ffffff');
      for (let i = 0; i < 3; i++) grao(X + rnd(-.4, .4) * r, Y + rnd(-.4, .4) * r, { vx: rnd(-35, 35), vy: rnd(-35, 35), g: 90, vida: rnd(.25, .55) });
    } else {                                                     // o ponto novo se acende em ouro
      const f = (ms - CHEGA) / (FIM - CHEGA), B = achar() || B0, R = Math.max(12, B.h * 1.6);
      if (!chegou) { chegou = true; muda(); solta({ x: B.x, y: B.y, forma: 'anel', tam: R * 1.3, cor: '#ffe28a', vida: .45 }); for (let i = 0; i < 18; i++) { const g = rnd(0, 6.28), v = rnd(40, 190); grao(B.x, B.y, { vx: Math.cos(g) * v, vy: Math.sin(g) * v, g: 200, freio: 2 }); } }
      luz(B.x, B.y, R * (1.5 - .4 * f), 1 - f, '#ffb02e'); luz(B.x, B.y, R * .8, 1 - f * f, '#fff3b0');
    }
  }).then(() => muda());
  return livre;
}
return { garimpar, get pronta() { return pronta(); } };
})();
