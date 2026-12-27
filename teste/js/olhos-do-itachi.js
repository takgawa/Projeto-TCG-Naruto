/* Os olhos do Itachi, antes do Amaterasu e do Tsukuyomi: numa faixa escura eles se abrem, os três tomoe giram e se fecham no Mangekyō.
   No Amaterasu, uma lágrima de sangue escorre. Só visual: não muda regra nenhuma. Se a folha não carregar, o jutsu segue sem os olhos.
   A folha imagens/efeitos/olhos-do-itachi.webp tem 4 colunas de 384 x 308: 0 a 7 abre, 8 Mangekyō, 9 sangue, 10 e 11 as íris inteiras. É um olho só; o outro é
   espelhado, menos a íris, porque no Itachi os dois Mangekyō giram para o mesmo lado. */
window.OLHOS_DO_ITACHI = (() => {
'use strict';
const L = 384, A = 308, IX = 192, IY = 138, IR = 70, PALPEBRA = -49, ABERTO = 7, MANGEKYO = 8, SANGUE = 9, TOMOE = 10, LAMINAS = 11;   // na folha: quadro, centro e raio da parte da íris que gira, e até onde a pálpebra a cobre
/* Ritmo, em ms: a faixa entra, os olhos abrem, giram, param no Mangekyō e, no Amaterasu, choram. */
const ENTRA = 130, ABRE = 300, OLHA = 90, GIRA = 560, CHORA = 480, SEGURA = 330, SAI = 130;
const folha = new Image(); folha.src = 'imagens/efeitos/olhos-do-itachi.webp?v=1';
const limita = v => Math.max(0, Math.min(1, v)), suave = k => k * k * (3 - 2 * k);
function quadro(x, i, alfa) { if (alfa > 0) { x.globalAlpha = Math.min(1, alfa); x.drawImage(folha, i % 4 * L, Math.floor(i / 4) * A, L, A, -IX, -IY, L, A); } }

function olho(x, t, sangra) {                                    // t: ms desde que a faixa entrou; desenha com a íris em 0,0, sem espelhar a íris
  const espelho = x.espelho, vira = () => { if (espelho) x.scale(-1, 1); }, a = suave(limita(t / ABRE)) * ABERTO, g = limita((t - ABRE - OLHA) / GIRA), chora = sangra ? (t - ABRE - OLHA - GIRA - 60) / CHORA : -1;
  x.save(); vira();
  if (t < ABRE) quadro(x, Math.round(a), 1); else { quadro(x, ABERTO, 1); quadro(x, MANGEKYO, suave(limita((g - .45) / .4))); }
  if (chora > 0) {                                               // o sangue desce: brota na pálpebra e escorre
    const y = 38 + suave(limita(chora)) * (A - IY - 38); x.save(); x.beginPath(); x.rect(-IX, 36, L, y - 36); x.clip(); quadro(x, SANGUE, limita(chora * 5)); x.restore();
  }
  x.restore();
  if (t >= ABRE) {                                               // a íris: acelera, freia e termina reta
    const r = g < 1 ? suave(g) * Math.PI * 4 : 0, m = suave(limita((g - .42) / .3)); x.save(); x.beginPath(); x.arc(0, 0, IR, 0, 7); x.clip(); x.beginPath(); x.rect(-IR, PALPEBRA, IR * 2, (sangra && chora > 0 ? 54 : IR) - PALPEBRA); x.clip();
    x.rotate(r); quadro(x, TOMOE, 1); quadro(x, LAMINAS, m); x.restore();
    const luz = limita((g - .8) / .2) * (1 - limita((t - ABRE - OLHA - GIRA) / 420) * .75);
    if (luz > 0) { const s = x.createRadialGradient(0, 0, 0, 0, 0, 150); s.addColorStop(0, '#ff2a1a'); s.addColorStop(.35, '#c0101866'); s.addColorStop(1, '#c0101800'); x.globalCompositeOperation = 'lighter'; x.globalAlpha = luz * .55; x.fillStyle = s; x.fillRect(-150, -150, 300, 300); x.globalCompositeOperation = 'source-over'; }
  }
}
/* A promessa termina quando a faixa começa a sair, para o jutsu já nascer por baixo dela. */
function mostrar(T, nome) {
  const sangra = nome === 'Amaterasu', dura = ABRE + OLHA + GIRA + (sangra ? CHORA : 0) + SEGURA, minha = T.M;
  const d = document.createElement('div'), tela = document.createElement('canvas'), rotulo = document.createElement('b'); d.className = 'olhar'; rotulo.textContent = nome; d.append(tela, rotulo); document.querySelector('#efeitos').append(d);
  const w = d.offsetWidth, h = d.offsetHeight, e = Math.min(2, devicePixelRatio || 1), x = tela.getContext('2d'); tela.width = w * e; tela.height = h * e;
  const W = Math.min(w * .47, h * 1.16, 330), z = W / L; let ms = -ENTRA, antes = performance.now(), avisar;
  const pronto = new Promise(r => { avisar = r; }), fim = () => { avisar(); d.remove(); };
  requestAnimationFrame(function passo(agora) {
    if (T.M !== minha || !d.isConnected) return fim(); ms += Math.min(50, Math.max(0, agora - antes)) * T.vel; antes = agora; if (ms >= dura + SAI) return fim();
    if (ms >= dura) avisar(); const s = ms < 0 ? suave(1 + ms / ENTRA) : 1 - suave(limita((ms - dura) / SAI));
    d.style.clipPath = `polygon(0 ${50 - 42 * s}%,100% ${50 - 50 * s}%,100% ${50 + 42 * s}%,0 ${50 + 50 * s}%)`;
    x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, tela.width, tela.height); const perto = z * (1 + .05 * limita((ms + ENTRA) / dura));
    for (const lado of [-1, 1]) { x.setTransform(e, 0, 0, e, 0, 0); x.translate(w / 2 + lado * W * .52, h * .47); x.rotate(lado * -.13); x.scale(perto, perto); x.espelho = lado < 0; x.globalAlpha = 1; olho(x, Math.max(0, ms), sangra); }
    requestAnimationFrame(passo);
  });
  return Promise.race([pronto, T.pausa(dura + 700)]);
}
return { get pronta() { return folha.complete && folha.naturalWidth > 0; }, serve: nome => nome === 'Amaterasu' || nome === 'Tsukuyomi', mostrar };
})();
