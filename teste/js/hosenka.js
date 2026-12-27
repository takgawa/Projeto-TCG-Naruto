/* Hōsenka do Sasuke: depois de cada Técnica, uma bola de fogo por ponto de dano sai dele, faz uma curva e estoura na vida do rival.
   Só visual: não muda regra nenhuma. A folha imagens/efeitos/hosenka.webp tem 34 quadros de 320 px, em 8 colunas: 0 a 2 acende,
   3 a 26 voa (em ciclo, com o miolo sempre no mesmo ponto) e 27 a 33 explode. Sem a folha, o dano sai como o das outras cartas. */
window.HOSENKA = (() => {
'use strict';
const LADO = 320, MIOLO = 200, VOA = 3, CICLO = 24, EXPLODE = 27;  // MIOLO: o x do miolo da bola nos quadros do voo
const T_ACENDE = 210, T_VOO = 560, T_EXPLODE = 620, ENTRE = 170, QUADRO = 16;   // em ms; ENTRE: de uma bola para a outra
const SEQ = [[0, 0, 110, .85], [1, 45, 210, .95], [2, 130, 340, 1], [3, 250, 450, 1.08], [4, 370, 540, 1.14], [5, 470, 600, 1.18], [6, 540, 620, 1.2]];   // [quadro da explosão, entra, sai, tamanho]
const limita = v => Math.max(0, Math.min(1, v)), suave = v => { const k = limita(v); return k * k * (3 - 2 * k); };
const folha = new Image(); folha.src = 'imagens/efeitos/hosenka.webp?v=1';

/* A: o lugar do Sasuke; onde(): a vida do rival, que pode mudar de lugar; n: quantas bolas. A promessa termina quando a última chega;
   cada explosão segue sozinha por cima da mesa. */
async function lancar(Q, A, onde, n) {
  const { x, bola, solta, correr, rnd, um, FOGO } = Q, B0 = onde(), dx = B0.x - A.x, dy = B0.y - A.y, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, D = Math.max(120, Math.min(210, A.w * 1.75));   // D: lado do quadro na tela
  const quadro = (i, px, py, lado, alfa, giro = 0, cx = LADO / 2, vira = 1) => {
    if (alfa <= 0) return; x.save(); x.translate(px, py); x.rotate(giro); x.scale(lado / LADO, lado / LADO * vira); x.globalCompositeOperation = 'source-over'; x.globalAlpha = Math.min(1, alfa);
    x.drawImage(folha, i % 8 * LADO, Math.floor(i / 8) * LADO, LADO, LADO, -cx, -LADO / 2, LADO, LADO); x.restore();
  };
  const luz = (px, py, r, a) => { if (a <= 0) return; x.globalCompositeOperation = 'lighter'; x.globalAlpha = Math.min(1, a); x.drawImage(bola(FOGO[2]), px - r, py - r, r * 2, r * 2); };
  const dentro = (v, max) => Math.max(D * .2, Math.min(max - D * .2, v));   // a curva não sai da tela do celular
  const explodir = () => {
    const B = onde() || B0, giro = rnd(0, 6.28), G = D * 1.12; for (let i = 0; i < 20; i++) { const g = rnd(0, 6.28), v = rnd(.3, 1) * G * 2; solta({ x: B.x, y: B.y, vx: Math.cos(g) * v, vy: Math.sin(g) * v, g: 90, freio: 2.6, vida: rnd(.35, .8), tam: rnd(2, 5), cor: um(FOGO), luz: 1 }); }
    correr(T_EXPLODE, k => {
      const ms = k * T_EXPLODE; luz(B.x, B.y, G * .8, .7 * (1 - suave(ms / 380)));
      for (const [i, de, ate, tam] of SEQ) { if (ms < de || ms >= ate) continue; const f = (ms - de) / (ate - de); quadro(EXPLODE + i, B.x, B.y, G * tam * (i ? .93 + .1 * f : .7 + .35 * suave(f * 1.5)), (de ? suave(f / .35) : 1) * (1 - suave((f - .6) / .4)), giro); }
    });
  };
  await Promise.all(Array.from({ length: n }, async (_, i) => {
    const lado = n === 1 ? .55 : i % 2 ? 1 : -1, T = T_ACENDE + T_VOO, at = i * ENTRE, saida = { x: A.x + (n > 1 ? nx * lado * A.w * .26 : 0), y: A.y + (n > 1 ? ny * lado * A.w * .26 : 0) }, abre = lado * Math.min(110, L * .27);
    const ponto = (u, B) => { const v = 1 - u, mx = dentro(saida.x + (B.x - saida.x) * .42 + nx * abre * 1.7, innerWidth), my = dentro(saida.y + (B.y - saida.y) * .42 + ny * abre * 1.7, innerHeight); return { x: v * v * saida.x + 2 * v * u * mx + u * u * B.x, y: v * v * saida.y + 2 * v * u * my + u * u * B.y }; };
    let antes = 0;
    await correr(at + T, q => {
      const ms = q * (at + T) - at; if (ms < 0) return; const B = onde() || B0;
      if (ms < T_ACENDE) {                                       // acende: a faísca vira chama e a chama vira bola
        const v = ms / T_ACENDE * 3, j = Math.min(2, Math.floor(v)), f = v - j; luz(saida.x, saida.y, D * (.15 + .3 * v / 3), .5);
        quadro(j, saida.x, saida.y, D * (.85 + .15 * f), 1 - suave((f - .6) / .4)); if (j < 2) quadro(j + 1, saida.x, saida.y, D * (.75 + .1 * f), suave((f - .3) / .6)); else { const p = ponto(.02, B); quadro(VOA, saida.x, saida.y, D * (.6 + .3 * f), suave((f - .2) / .8), Math.atan2(p.y - saida.y, p.x - saida.x), MIOLO); }
        return;
      }
      const k = (ms - T_ACENDE) / T_VOO, u = k * (.45 + .55 * k), p = ponto(u, B), p2 = ponto(Math.min(1, u + .01), B), p1 = ponto(Math.max(0, u - .01), B), giro = Math.atan2(p2.y - p1.y, p2.x - p1.x), tam = D * (.9 + .14 * suave(k * 3));
      luz(p.x, p.y, D * .5, .45); quadro(VOA + (Math.floor(ms / QUADRO) + i * 11) % CICLO, p.x, p.y, tam, 1, giro, MIOLO, i % 2 ? -1 : 1);
      for (antes = Math.max(antes, T_ACENDE); antes < ms; antes += 14) solta({ x: p.x - Math.cos(giro) * rnd(.05, .5) * D + rnd(-.1, .1) * D, y: p.y - Math.sin(giro) * rnd(.05, .5) * D + rnd(-.1, .1) * D, vx: -Math.cos(giro) * rnd(10, 90) + rnd(-25, 25), vy: -Math.sin(giro) * rnd(10, 90) + rnd(-25, 25), g: -50, vida: rnd(.25, .6), tam: rnd(1.5, 4), cor: um(FOGO), luz: 1 });
    });
    explodir();
  }));
}
return { get pronta() { return folha.complete && folha.naturalWidth > 0; }, lancar };
})();
