/* Escudo de Areia do Gaara: a areia sobe na frente da carta atacada, segura o golpe e se desfaz. Só visual: não muda regra nenhuma.
   A folha imagens/efeitos/escudo-de-areia.webp tem 16 quadros, em 4 colunas de 352 px. Se ela não carregar, o ataque segue sem o escudo.
   A tela do escudo fica dentro do lugar da carta: passa por cima dela, por trás do atacante e por baixo do número do dano.
   A mesa é refeita no golpe, então a tela é guardada e presa de novo, como a das caudas. */
window.ESCUDO_DE_AREIA = (() => {
'use strict';
/* Ritmo: [quadro, duração em ms]. O escudo espera ESPERA, fecha 0,1 s antes do golpe e, com a queda, dura cerca de 1,3 s. */
const ESPERA = 380, SOBE = [[1, 90], [2, 90], [3, 90], [4, 70], [5, 100]], INTEIRO = 6;
const APARA = [[7, 60], [8, 85], [9, 95], [10, 80], [11, 40]], CAI = [[12, 75], [13, 85], [14, 85], [15, 100], [16, 110]];
const ROMPE = 240, QUEBRA = [[7, 60], [8, 85], [9, 130], [13, 85], [14, 85], [15, 100], [16, 110]];   // o ninja foi derrotado: o escudo não se refaz, e a carta só se desfaz depois de ROMPE
const LADO = 352, CX = 176, CY = 179, ALTURA = 260, COBRE = 1.16;   // na folha: centro e altura do escudo; COBRE: altura dele em relação à carta
const LIMITE = 5000;                                             // nunca fica preso na mesa
const folha = new Image(); folha.src = 'imagens/efeitos/escudo-de-areia.webp?v=1';
const soma = l => l.reduce((t, q) => t + q[1], 0), T_SOBE = soma(SOBE);
let atual = null;

function prender() {                                             // a mesa foi refeita: volta para o lugar da carta
  if (!atual) return; const l = atual.achar(); if (!l) { limpar(); return; }
  if (atual.tela.parentNode !== l) { l.append(atual.tela); l.style.zIndex = 8; }
}
function limpar() {
  if (!atual) return; const a = atual, l = a.tela.parentNode; atual = null; clearTimeout(a.fim); a.tela.remove(); if (l) l.style.zIndex = '';
}
/* achar devolve o lugar da carta atacada, que muda de elemento quando a mesa é refeita. */
function erguer(achar) {
  limpar(); const l = achar(); if (!l) return;
  const e = l.offsetHeight * COBRE / ALTURA, t = document.createElement('canvas'), d = Math.min(2, devicePixelRatio || 1), w = LADO * e; t.setAttribute('aria-hidden', 'true');
  t.width = t.height = Math.round(w * d);
  t.style.cssText = `position:absolute;z-index:3;pointer-events:none;max-width:none;width:${w}px;height:${w}px;left:${l.offsetWidth / 2 - CX * e}px;top:${l.offsetHeight / 2 - CY * e}px`;
  const a = atual = { achar, tela: t, x: t.getContext('2d'), ini: performance.now(), golpe: 0, lista: null, fim: setTimeout(() => { if (atual === a) limpar(); }, LIMITE) };
  prender(); requestAnimationFrame(function passo(agora) { if (atual !== a) return; try { if (!pintar(a, agora)) { limpar(); return; } } catch (_) { limpar(); return; } requestAnimationFrame(passo); });
}
/* copia: imagem da carta derrotada, que continua por trás do escudo até ele romper. Devolve quanto esperar para desfazê-la. */
function golpear(copia) { if (!atual) return 0; atual.golpe = performance.now(); atual.copia = copia; atual.lista = copia ? QUEBRA : APARA.concat(CAI); return copia ? ROMPE : 0; }

function quadro(a, n, alfa, sx = 1, sy = 1, base = CY) {
  if (alfa <= 0) return; const { x, tela } = a, e = tela.width / LADO, i = n - 1;
  x.globalAlpha = Math.min(1, alfa); x.setTransform(e * sx, 0, 0, e * sy, CX * e * (1 - sx), base * e * (1 - sy));
  x.drawImage(folha, i % 4 * LADO, Math.floor(i / 4) * LADO, LADO, LADO, 0, 0, LADO, LADO);
}
/* O quadro seguinte entra aos poucos no fim do atual. Subindo, ele aparece por cima; caindo, já está por baixo do que some. */
function tocar(a, lista, ms, depois) {
  let i = 0; while (i < lista.length - 1 && ms >= lista[i][1]) ms -= lista[i++][1];
  const f = Math.min(1, ms / lista[i][1]), n = lista[i][0], prox = lista[i + 1] ? lista[i + 1][0] : depois, m = Math.max(0, (f - .45) / .55), cai = n > 10;
  if (!prox) { quadro(a, n, 1 - f); return; }
  if (cai) { if (m) quadro(a, prox, Math.min(1, m * 2)); quadro(a, n, 1 - m); return; }
  const t = n === 7 ? 1 - .06 * Math.sin(f * Math.PI) : 1;       // o golpe afunda o escudo
  quadro(a, n, 1, t, n === 1 ? .25 + .75 * Math.min(1, f * 1.8) : t, n === 1 ? 317 : CY); if (m) quadro(a, prox, m);
}
function graos(a, ms, alfa) {                                    // grãos girando em volta do escudo; metade passa por trás
  const { x, tela } = a, e = tela.width / LADO; x.setTransform(e, 0, 0, e, 0, 0);
  for (let i = 0; i < 26; i++) {
    const g = i * 2.4 + ms * (.006 + i % 5 * .0009), s = Math.sin(g); if (s < -.15) continue;
    x.globalAlpha = alfa * (.45 + .55 * s); x.fillStyle = ['#f1ddb0', '#c99a55', '#a3763c'][i % 3];
    const r = 3 + i % 3 * 1.5, h = (i * 37 % 100 / 100 - .5) * 210, larg = 112 * Math.sqrt(1 - (h / 150) ** 2) + 12; x.fillRect(CX + Math.cos(g) * larg, CY + h + s * 12, r, r);
  }
}
function pintar(a, agora) {
  const { x, tela } = a; x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, tela.width, tela.height);
  if (a.golpe) { const ms = Math.max(0, agora - a.golpe); if (ms >= soma(a.lista)) return false; if (a.copia && ms < ROMPE) { const e = tela.width / parseFloat(tela.style.width), c = tela.width / LADO; x.globalAlpha = 1; x.drawImage(a.copia.img, CX * c - a.copia.w * e / 2, CY * c - a.copia.h * e / 2, a.copia.w * e, a.copia.h * e); } tocar(a, a.lista, ms); return true; }
  const ms = agora - a.ini - ESPERA; if (ms < 0) return true;
  if (ms < T_SOBE) tocar(a, SOBE, ms, INTEIRO); else quadro(a, INTEIRO, 1);
  graos(a, ms, Math.min(1, ms / T_SOBE)); return true;
}
return { get pronta() { return folha.complete && folha.naturalWidth > 0; }, get ativo() { return !!atual; }, erguer, golpear, prender, limpar };
})();
