/* Impacto do genjutsu comum: a estrela nasce na carta atingida, a arte ondula e escurece, e as penas saem de trás dela.
   Só visual: não muda regra nenhuma. Os quadros vêm de imagens/efeitos/genjutsu.webp: 15, em 5 colunas de 256 px;
   no desenho, a carta mede 88 x 130 e fica no centro. */
window.GENJUTSU = (() => {
'use strict';
const TEMPOS = [40, 55, 60, 60, 50, 55, 75, 70, 70, 70, 65, 65, 65, 65, 65], TOTAL = TEMPOS.reduce((a, b) => a + b);
const folha = new Image(); folha.src = 'imagens/efeitos/genjutsu.webp?v=1';
/* Q é o pincel de js/efeitos.js; c, o centro e o tamanho do lugar; copia, a imagem da carta. */
function atingir(Q, lugar, c, copia) {
  const ex = c.w / 88, ey = c.h / 130;
  Q.correr(TOTAL, k => { let t = k * TOTAL, i = 0; while (i < 14 && t >= TEMPOS[i]) t -= TEMPOS[i++]; Q.x.drawImage(folha, i % 5 * 256, Math.floor(i / 5) * 256, 256, 256, c.x - 128 * ex, c.y - 128.5 * ey, 256 * ex, 256 * ey); });
  if (!copia) return;
  const w = copia.w, h = Math.round(copia.h - w * .3), t = document.createElement('canvas'), g = t.getContext('2d'), E = 1.5; t.className = 'onda'; t.width = w * E; t.height = h * E; lugar.append(t);
  Q.correr(TOTAL, k => {
    const f = Math.sin(Math.PI * Math.min(1, k * 1.15)), F = 3;    // cresce e some
    g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.clearRect(0, 0, t.width, t.height);
    for (let y = 0; y < h; y += F) g.drawImage(copia.img, 0, y * E, w * E, F * E, Math.sin(y * .13 - k * 17) * w * .13 * f * E, y * E, w * E, F * E);
    g.globalCompositeOperation = 'source-atop'; g.globalAlpha = f * .6; g.fillStyle = '#2c1f3f'; g.fillRect(0, 0, t.width, t.height);
    t.style.opacity = k > .8 ? (1 - k) * 5 : 1; if (k >= 1) t.remove();
  });
  setTimeout(() => t.remove(), TOTAL + 300);
}
/* Quando a carta atingida é sua, as bordas da tela também escurecem por um instante. */
function susto(lugar) { const d = document.createElement('div'); d.className = 'susto'; lugar.append(d); setTimeout(() => d.remove(), 750); }
return { get pronta() { return folha.complete && folha.naturalWidth > 0; }, atingir, susto };
})();
