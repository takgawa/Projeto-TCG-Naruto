/* Bola de fogo da Grande Bola de Fogo: 21 quadros desenhados, em linha reta até o alvo. Só visual: não muda regra nenhuma.
   A folha imagens/efeitos/bola-de-fogo.webp guarda todos os quadros. Se ela não carregar, o jutsu usa o efeito comum. */
window.BOLA_DE_FOGO = (function () {
'use strict';
/* Quadro: [x, y, largura, altura, centro x, centro y] dentro da folha. O 18 repete o desenho do 17, maior. */
const FOLHA = {
    1: [2, 2, 336, 378, 172, 222], 2: [342, 2, 336, 378, 172, 222], 3: [682, 2, 336, 378, 172, 222], 4: [1362, 1148, 283, 328, 141, 197], 5: [1022, 2, 336, 378, 168, 215],
    6: [1362, 2, 336, 378, 168, 215], 7: [2, 384, 336, 378, 215, 213], 8: [342, 384, 336, 378, 235, 213], 9: [682, 384, 336, 378, 249, 213], 10: [1022, 384, 336, 378, 243, 213],
    11: [1362, 384, 336, 378, 252, 211], 12: [2, 766, 336, 378, 240, 188], 13: [342, 766, 336, 378, 254, 188], 14: [682, 766, 336, 378, 258, 188], 15: [1022, 766, 336, 378, 255, 201],
    16: [1362, 766, 336, 378, 274, 197], 17: [2, 1148, 336, 378, 173, 200], 18: [2, 1148, 336, 378, 173, 200], 19: [342, 1148, 336, 378, 170, 197], 20: [682, 1148, 336, 378, 169, 197], 21: [1022, 1148, 336, 378, 168, 190]
};
/* Ritmo: [quadro, duração em ms, tamanho]. Ao todo, 1,2 s; o golpe acerta aos 0,62 s. */
const CARGA = [[1, 45, 1], [2, 40, 1], [3, 45, 1.1], [4, 55, 1], [5, 45, 1], [6, 40, 1], [7, 30, 1.02], [8, 30, 1.04]];
const VOO = [[9, 40, 1.06], [10, 35, 1.3], [11, 40, 1.22], [12, 40, 1.2], [13, 45, 1.2], [14, 45, 1.2], [15, 45, 1.2]];
const GOLPE = [[16, 55, 1.15], [17, 120, 1.4], [18, 120, 1.52], [19, 90, 1.6], [20, 90, 1.7], [21, 105, 1.8]];
const soma = l => l.reduce((t, q) => t + q[1], 0), T_CARGA = soma(CARGA), T_VOO = soma(VOO), T_GOLPE = soma(GOLPE);
const LADO_BOLA = 264, SOMBRA = .5;                            // altura da bola na folha; quanto a mesa escurece

let img = null;
addEventListener('load', () => setTimeout(() => { const i = new Image(); i.src = 'imagens/efeitos/bola-de-fogo.webp'; i.decode().then(() => { img = i; }, () => { /* fica o efeito comum */ }); }, 1200));

/* Recebe as ferramentas de js/efeitos.js. A promessa termina no instante do golpe; a explosão segue sozinha por cima da mesa. */
async function lancar(F, A, B) {
  const { x, bola, solta, correr, estouro, rnd, um, FOGO } = F, dx = B.x - A.x, dy = B.y - A.y, ang = Math.atan2(dy, dx);
  const alt = Math.max(104, Math.min(230, B.w * 1.75)), esc = alt / LADO_BOLA;
  const sombra = a => { if (a > 0) { x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; x.fillStyle = `rgba(11,7,8,${a})`; x.fillRect(0, 0, innerWidth, innerHeight); } };
  const clarao = (px, py, r, a) => { if (a <= 0) return; x.globalCompositeOperation = 'lighter'; x.globalAlpha = a; x.drawImage(bola(FOGO[2]), px - r, py - r, r * 2, r * 2); };
  const desenha = ([n, , tam], px, py, giro, alfa, cresce) => {
    if (alfa <= 0) return; const [sx, sy, w, h, cx, cy] = FOLHA[n], e = esc * tam * cresce;
    x.save(); x.translate(px, py); x.rotate(giro); x.globalCompositeOperation = 'source-over'; x.globalAlpha = alfa; x.drawImage(img, sx, sy, w, h, -cx * e, -cy * e, w * e, h * e); x.restore();
  };
  /* Desenha o quadro do momento e já mistura o seguinte no fim dele, para a passagem ficar suave. */
  const tocar = (lista, ms, onde) => {
    let i = 0; while (i < lista.length - 1 && ms >= lista[i][1]) ms -= lista[i++][1];
    const f = Math.min(1, ms / lista[i][1]), m = Math.max(0, (f - .6) / .4), prox = lista[i + 1], p = onde(lista[i][0], f), alfa = p.alfa === undefined ? 1 : p.alfa;
    desenha(lista[i], p.x, p.y, p.giro, alfa * (p.some && prox ? 1 - m * .8 : 1), p.cresce || 1); if (prox && m) desenha(prox, p.x, p.y, p.giroProx === undefined ? p.giro : p.giroProx, alfa * m, p.cresce || 1);
  };
  const brasa = (px, py, o) => solta(Object.assign({ x: px, y: py, vida: rnd(.3, .7), tam: rnd(2, 6), cor: um(FOGO), luz: 1 }, o));

  await correr(T_CARGA + T_VOO, q => {
    const ms = q * (T_CARGA + T_VOO);
    if (ms < T_CARGA) {                                        // 1 a 8: nasce, gira e se fecha em bola
      const k = ms / T_CARGA; sombra(SOMBRA * k); clarao(A.x, A.y, alt * (.4 + .7 * k), .32);
      tocar(CARGA, ms, n => ({ x: A.x, y: A.y, giro: n > 6 ? ang : 0, giroProx: n > 5 ? ang : 0, cresce: .55 + .45 * Math.min(1, k * 1.8) }));
      const a = rnd(0, 6.28), d = rnd(.5, .95) * alt; brasa(A.x + Math.cos(a) * d, A.y + Math.sin(a) * d, { vx: -Math.cos(a) * d * 3.4, vy: -Math.sin(a) * d * 3.4, vida: .28 });
    } else {                                                   // 9 a 15: voo em linha reta
      const k = (ms - T_CARGA) / T_VOO, r = k * .5 + k * k * .5, px = A.x + dx * r, py = A.y + dy * r;
      sombra(SOMBRA); clarao(px, py, alt * 1.15, .32); tocar(VOO, ms - T_CARGA, () => ({ x: px, y: py, giro: ang }));
      for (let i = 0; i < 2; i++) { const s = rnd(.1, 1) * alt, o = rnd(-.25, .25) * alt; brasa(px - Math.cos(ang) * s - Math.sin(ang) * o, py - Math.sin(ang) * s + Math.cos(ang) * o, { g: -60 }); }
    }
  });
  const mesa = document.getElementById('mesa'); if (mesa) mesa.animate([{ transform: 'none' }, { transform: 'translate(7px,5px)' }, { transform: 'translate(-6px,-5px)' }, { transform: 'translate(4px,2px)' }, { transform: 'none' }], { duration: 260 });
  estouro('katon', B, 26, alt * 2.6);
  correr(T_GOLPE, k => {                                       // 16 a 21: choque, explosão, brasas e fumaça
    sombra(SOMBRA * Math.max(0, 1 - k * 1.4)); clarao(B.x, B.y, alt * 1.6, .38 * Math.max(0, 1 - k * 1.5));
    tocar(GOLPE, k * T_GOLPE, (n, f) => ({ x: B.x, y: B.y - (n > 18 ? alt * .08 * f : 0), giro: n === 16 ? ang : 0, giroProx: 0, some: true, alfa: n === 21 ? 1 - f : 1, cresce: n === 17 ? .85 + .15 * f : 1 }));
  });
}
return { get pronta() { return !!img; }, lancar };
})();
