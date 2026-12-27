/* O olho do Itachi, antes do Amaterasu e do Tsukuyomi: a tela fica preta, um olho só se abre, sem pele em volta, e os três tomoe giram
   até o Mangekyō. No Amaterasu, ele chora sangue. Só visual: não muda regra nenhuma. Se a folha não carregar, o jutsu segue sem o olho.
   A folha imagens/efeitos/olhos-do-itachi.webp tem 4 colunas de 594 x 473: 0 a 7 abre, 8 Mangekyō, 9 sangue, 10 e 11 as íris inteiras, para o giro. */
window.OLHOS_DO_ITACHI = (() => {
'use strict';
const L = 594, A = 473, IX = 302.5, IY = 162, IR = 129, ABERTO = 7, MANGEKYO = 8, SANGUE = 9, TOMOE = 10, LAMINAS = 11;   // na folha: quadro, centro e raio da parte da íris que gira
const PALPEBRA = [[-138, -70], [-110, -81], [-82, -88], [-55, -93], [-28, -96], [0, -98], [28, -98], [55, -97], [82, -96], [110, -95], [138, -93]];   // a curva da pálpebra por cima da íris (preparar-olho.py a calcula)
/* Ritmo, em ms: a tela escurece, o olho abre, gira, para no Mangekyō e, no Amaterasu, chora. */
const ENTRA = 170, ABRE = 420, OLHA = 110, GIRA = 620, CHORA = 520, SEGURA = 330, SAI = 200;
const folha = new Image(); folha.src = 'imagens/efeitos/olhos-do-itachi.webp?v=1';
const limita = v => Math.max(0, Math.min(1, v)), suave = k => k * k * (3 - 2 * k);
function quadro(x, i, alfa) { if (alfa > 0) { x.globalAlpha = Math.min(1, alfa); x.drawImage(folha, i % 4 * L, Math.floor(i / 4) * A, L, A, -IX, -IY, L, A); } }

function olho(x, t, sangra) {                                    // t: ms desde que a tela escureceu; a íris fica em 0,0
  const g = limita((t - ABRE - OLHA) / GIRA), chora = sangra ? (t - ABRE - OLHA - GIRA - 60) / CHORA : -1;
  if (t < ABRE) { quadro(x, Math.round(suave(limita(t / ABRE)) * ABERTO), 1); return; }
  quadro(x, ABERTO, 1); quadro(x, MANGEKYO, suave(limita((g - .45) / .4)));
  if (g < 1) {                                                   // a íris acelera, freia e termina reta
    x.save(); x.beginPath(); x.arc(0, 0, IR, 0, 7); x.clip(); x.beginPath(); PALPEBRA.forEach(p => x.lineTo(...p)); x.lineTo(IR + 9, IR); x.lineTo(-IR - 9, IR); x.closePath(); x.clip();
    x.rotate(suave(g) * Math.PI * 4); quadro(x, TOMOE, 1); quadro(x, LAMINAS, suave(limita((g - .42) / .3))); x.restore();
  }
  if (chora > 0) { x.save(); x.beginPath(); x.rect(-IX, 66, L, 14 + suave(limita(chora)) * (A - IY - 80)); x.clip(); quadro(x, SANGUE, limita(chora * 5)); x.restore(); }   // brota na pálpebra e escorre
  const luz = limita((g - .8) / .2) * (1 - limita((t - ABRE - OLHA - GIRA) / 420) * .7);
  if (luz > 0) { const s = x.createRadialGradient(0, 0, 0, 0, 0, 420); s.addColorStop(0, '#ff2a1a'); s.addColorStop(.3, '#c0101855'); s.addColorStop(1, '#c0101800'); x.globalCompositeOperation = 'lighter'; x.globalAlpha = luz * .5; x.fillStyle = s; x.fillRect(-420, -420, 840, 840); x.globalCompositeOperation = 'source-over'; }
}
/* A promessa termina quando o preto começa a sair, para o jutsu já nascer por baixo dele. */
function mostrar(T, nome) {
  const sangra = nome === 'Amaterasu', dura = ABRE + OLHA + GIRA + (sangra ? CHORA : 0) + SEGURA, minha = T.M;
  const d = document.createElement('div'), tela = document.createElement('canvas'); d.className = 'olhoItachi'; d.style.opacity = 0; d.append(tela); document.querySelector('#efeitos').append(d);
  const w = d.offsetWidth, h = d.offsetHeight, e = Math.min(2, devicePixelRatio || 1), x = tela.getContext('2d'); tela.width = w * e; tela.height = h * e;
  const z = Math.min(w * .92, h * .95, 720) / L; let ms = -ENTRA, antes = performance.now(), avisar;
  const pronto = new Promise(r => { avisar = r; }), fim = () => { avisar(); d.remove(); };
  requestAnimationFrame(function passo(agora) {
    if (T.M !== minha || !d.isConnected) return fim(); ms += Math.min(50, Math.max(0, agora - antes)) * T.vel; antes = agora; if (ms >= dura + SAI) return fim();
    if (ms >= dura) avisar(); d.style.opacity = ms < 0 ? suave(1 + ms / ENTRA) : 1 - suave(limita((ms - dura) / SAI));
    x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, tela.width, tela.height); const perto = z * e * (.94 + .06 * limita((ms + ENTRA) / dura)); x.translate(w * e / 2, h * e * .48); x.scale(perto, perto);
    if (ms >= 0) olho(x, ms, sangra); requestAnimationFrame(passo);
  });
  return Promise.race([pronto, T.pausa(dura + 800)]);
}
return { get pronta() { return folha.complete && folha.naturalWidth > 0; }, serve: nome => nome === 'Amaterasu' || nome === 'Tsukuyomi', mostrar };
})();
