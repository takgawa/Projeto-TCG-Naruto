/* Rasengan de Naruto e de Minato: 20 quadros desenhados, girando em linha reta até o alvo. Só visual: não muda regra nenhuma.
   A folha imagens/efeitos/rasengan.webp guarda todos os quadros. Se ela não carregar, o jutsu usa o efeito comum. */
window.RASENGAN = (function () {
'use strict';
/* Com 4 caudas ou mais, o Rasengan do Naruto vira Bijūdama: os mesmos desenhos, em vermelho-escuro e maiores.
   Para desligar só ela, troque por false: a carta volta a mostrar o Rasengan azul. */
const BIJUDAMA = true;
/* Quadro: [x, y, largura, altura, centro x, centro y] dentro da folha. O centro é o miolo da esfera. */
const FOLHA = {
  1: [2, 953, 214, 224, 104, 115], 2: [1402, 668, 236, 236, 115, 119], 3: [1170, 358, 282, 282, 140, 142], 4: [874, 358, 292, 295, 150, 152], 5: [582, 358, 288, 296, 148, 150], 6: [1315, 2, 317, 311, 155, 158], 7: [2, 2, 330, 352, 163, 174],
  8: [1155, 668, 243, 243, 123, 122], 9: [269, 668, 292, 272, 153, 136], 10: [220, 953, 294, 210, 206, 106], 11: [839, 668, 312, 245, 235, 123], 12: [844, 953, 317, 189, 238, 96], 13: [518, 953, 322, 190, 238, 96], 14: [1000, 2, 311, 329, 161, 162],
  15: [667, 2, 329, 347, 160, 174], 16: [336, 2, 327, 350, 168, 177], 17: [292, 358, 286, 301, 141, 153], 18: [2, 358, 286, 306, 134, 159], 19: [2, 668, 263, 281, 132, 142], 20: [565, 668, 270, 263, 136, 129]
};
/* Ritmo: [quadro, duração em ms, tamanho]. Ao todo, 1,2 s; o golpe acerta aos 0,62 s. */
const CARGA = [[1, 45, .95], [2, 45, 1], [3, 45, 1], [4, 45, 1], [5, 40, 1], [6, 45, .95], [7, 60, .95]];
const VOO = [[8, 40, 1], [9, 45, 1.05], [10, 50, 1.5], [11, 50, 1.55], [12, 50, 1.6], [13, 55, 1.6]];
const GOLPE = [[14, 70, 1.25], [15, 110, 1.35], [16, 110, 1.4], [17, 80, 1.5], [18, 60, 1.58], [19, 80, 1.62], [20, 90, 1.68]];
const soma = l => l.reduce((t, q) => t + q[1], 0), T_CARGA = soma(CARGA), T_VOO = soma(VOO), T_GOLPE = soma(GOLPE);
const RAIO = 100, SOMBRA = .5;                                 // raio da esfera na folha; quanto a mesa escurece
const VERMELHO = ['#ffc2b0', '#e03a4a', '#8a1a50', '#4a1470'];
/* Tinta da Bijūdama: [claridade, vermelho, verde, azul]. O mais claro vira miolo escuro com borda viva. */
const TINTA = [[0, 10, 2, 16], [.3, 46, 8, 66], [.55, 122, 14, 70], [.74, 205, 38, 58], [.86, 255, 132, 104], [.95, 90, 14, 60], [1, 22, 4, 26]];

let img = null, escura = null;
function tingir() {                                            // feita uma vez, com a página parada
  const novo = () => { const c = document.createElement('canvas'); c.width = img.naturalWidth; c.height = img.naturalHeight; return c; };
  const g = novo().getContext('2d', { willReadFrequently: true }), c = novo(), L = []; g.drawImage(img, 0, 0); const d = g.getImageData(0, 0, c.width, c.height), p = d.data;
  for (let v = 0; v < 256; v++) { const k = v / 255; let i = 1; while (TINTA[i][0] < k) i++; const a = TINTA[i - 1], b = TINTA[i], f = (k - a[0]) / (b[0] - a[0]); L.push([1, 2, 3].map(j => a[j] + (b[j] - a[j]) * f)); }
  for (let i = 0; i < p.length; i += 4) if (p[i + 3]) { const l = L[(p[i] * .4 + p[i + 1] * .4 + p[i + 2] * .2) | 0]; p[i] = l[0]; p[i + 1] = l[1]; p[i + 2] = l[2]; }
  c.getContext('2d').putImageData(d, 0, 0); escura = c;
}
addEventListener('load', () => setTimeout(() => {
  const i = new Image(); i.src = 'imagens/efeitos/rasengan.webp';
  i.decode().then(() => { img = i; if (BIJUDAMA) (window.requestIdleCallback || (f => setTimeout(f, 300)))(tingir); }).catch(() => { /* fica o efeito comum */ });
}, 2400));

/* Recebe as ferramentas de js/efeitos.js. A promessa termina no instante do golpe; o estouro segue sozinho por cima da mesa. */
async function lancar(F, A, B, bijudama) {
  const { x, bola, solta, correr, estouro, rnd, um, CHAKRA } = F, forte = !!(bijudama && escura), folha = forte ? escura : img, cores = forte ? VERMELHO : CHAKRA;
  const dx = B.x - A.x, dy = B.y - A.y, ang = Math.atan2(dy, dx), D = Math.max(84, Math.min(170, B.w * 1.3)) * (forte ? 1.2 : 1);   // D: diâmetro da esfera
  const sombra = a => { if (a > 0) { x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; x.fillStyle = `rgba(7,8,13,${a})`; x.fillRect(0, 0, innerWidth, innerHeight); } };
  const clarao = (px, py, r, a) => { if (a <= 0) return; x.globalCompositeOperation = 'lighter'; x.globalAlpha = a; x.drawImage(bola(cores[2]), px - r, py - r, r * 2, r * 2); };
  const desenha = ([n, , tam], px, py, giro, alfa, cresce) => {
    if (alfa <= 0) return; const [sx, sy, w, h, cx, cy] = FOLHA[n], e = D / 2 / RAIO * tam * cresce;
    x.save(); x.translate(px, py); x.rotate(giro); x.globalCompositeOperation = 'source-over'; x.globalAlpha = alfa; x.drawImage(folha, sx, sy, w, h, -cx * e, -cy * e, w * e, h * e); x.restore();
  };
  /* Desenha o quadro do momento e já mistura o seguinte no fim dele, para a passagem ficar suave. */
  const tocar = (lista, ms, onde) => {
    let i = 0; while (i < lista.length - 1 && ms >= lista[i][1]) ms -= lista[i++][1];
    const f = Math.min(1, ms / lista[i][1]), m = Math.max(0, (f - .6) / .4), prox = lista[i + 1], p = onde(lista[i][0], f), alfa = p.alfa === undefined ? 1 : p.alfa, cresce = p.cresce || 1;
    desenha(lista[i], p.x, p.y, p.giro(lista[i][0]), alfa * (p.some && prox ? 1 - m * .8 : 1), cresce); if (prox && m) desenha(prox, p.x, p.y, p.giro(prox[0]), alfa * m, cresce);
  };
  const brasa = (px, py, o) => solta(Object.assign({ x: px, y: py, vida: rnd(.25, .55), tam: rnd(2, 5), cor: um(cores), luz: 1 }, o));

  await correr(T_CARGA + T_VOO, q => {
    const ms = q * (T_CARGA + T_VOO), v = ms - T_CARGA;
    if (v < 0) {                                               // 1 a 7: o chakra gira e se fecha em esfera
      const k = ms / T_CARGA; sombra(SOMBRA * k); clarao(A.x, A.y, D * (.5 + .8 * k), .4);
      tocar(CARGA, ms, () => ({ x: A.x, y: A.y, giro: () => k * 5.5, cresce: .5 + .5 * Math.min(1, k * 1.6) }));
      const a = rnd(0, 6.28), d = rnd(.45, .85) * D; brasa(A.x + Math.cos(a) * d, A.y + Math.sin(a) * d, { vx: -Math.cos(a) * d * 3 - Math.sin(a) * 110, vy: -Math.sin(a) * d * 3 + Math.cos(a) * 110, vida: .28 });
    } else {                                                   // 8 a 13: voo em linha reta
      const k = v / T_VOO, r = k * .5 + k * k * .5, px = A.x + dx * r, py = A.y + dy * r;
      sombra(SOMBRA); clarao(px, py, D * 1.3, .4); tocar(VOO, v, () => ({ x: px, y: py, giro: n => n === 8 ? 5.5 + k * 6 : ang }));
      for (let i = 0; i < 2; i++) { const s = rnd(.1, 1.3) * D, o = rnd(-.35, .35) * D; brasa(px - Math.cos(ang) * s - Math.sin(ang) * o, py - Math.sin(ang) * s + Math.cos(ang) * o); }
    }
  });
  const mesa = document.getElementById('mesa'), t = forte ? 1.4 : 1; if (mesa) mesa.animate([{ transform: 'none' }, { transform: `translate(${7 * t}px,${5 * t}px)` }, { transform: `translate(${-6 * t}px,${-5 * t}px)` }, { transform: 'translate(4px,2px)' }, { transform: 'none' }], { duration: 260 });
  estouro(forte ? 'kyubi' : 'chakra', B, forte ? 34 : 26, D * 3.4);
  correr(T_GOLPE, k => {                                       // 14 a 20: choque, espirais e os últimos fios de chakra
    sombra(SOMBRA * Math.max(0, 1 - k * 1.4)); clarao(B.x, B.y, D * 1.9, .45 * Math.max(0, 1 - k * 1.4));
    tocar(GOLPE, k * T_GOLPE, (n, f) => ({ x: B.x, y: B.y, giro: () => k * .7, some: true, alfa: n === 20 ? 1 - f : 1, cresce: n === 14 ? .75 + .25 * f : 1 }));
  });
}
return { get pronta() { return !!img; }, lancar };
})();
