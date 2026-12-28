/* Kakashi (Ninja que Copia), com a mesma íris do Sasuke (js/sharingan.js). Só visual: não muda regra nenhuma.
   - Mil Jutsus: a íris se abre nele, gira, e a cópia da Técnica do rival sai dela para a mão.
   - Olho que Copia: a íris se abre no ninja rival, a palavra-chave sai dele e entra no Kakashi.
   Sem a folha da íris, a carta chega à mão como uma compra comum. */
window.COPIA_DO_KAKASHI = (() => {
'use strict';
const ABRE = 220, FECHA = 220;                                   // tempos em ms
const SAI = 520, SURGE = 330, MOSTRA = 340, POUSA = 320, CARTA = SAI + SURGE + MOSTRA + POUSA;                    // Mil Jutsus: a cópia nasce, para diante dos olhos e vai para a mão
const LE = 470, NASCE = 300, VOA = 460, ENTRA = LE + NASCE + VOA, PALAVRA = ENTRA + 520;                          // Olho que Copia: a palavra se solta, voa e entra
const limita = v => Math.max(0, Math.min(1, v)), suave = v => { const k = limita(v); return k * k * (3 - 2 * k); }, salta = v => { const k = limita(v) - 1; return 1 + k * k * (2.4 * k + 1.4); }, mistura = (a, b, k) => a + (b - a) * k;

/* A íris de Sharingan em c. ms: tempo desde que começou a abrir; brilha: quando acende; fim: quando começa a se fechar. */
function iris(Q, c, R, ms, brilha, fim) {
  const S = SHARINGAN, some = suave((ms - fim) / FECHA), a = suave(ms / 110) * (1 - some), r = R * salta(ms / ABRE) * (1 - some * .85), giro = (1 - (1 - limita(ms / fim)) ** 2.2) * Math.PI * 14 / 3, aceso = suave((ms - brilha + 70) / 90) * (1 - suave((ms - brilha - 120) / 260)); if (a <= 0) return;
  S.fundo(Q, c, R * 1.7, .7 * a); S.brilho(Q, c, R * 1.8, (.3 + .55 * aceso) * a);
  if (ms < fim * .7) for (let i = 2; i; i--) S.celula(Q.x, S.COMPLETA, c, r, a * .16, giro - i * .15);
  S.celula(Q.x, S.COMPLETA, c, r, a, giro); S.celula(Q.x, S.ACESA, c, r, a * aceso, giro); const o = limita((ms - brilha) / 330); if (o > 0 && o < 1) S.anel(Q, c, R * (1 + .75 * o), .8 * (1 - o), 5 * (1 - o) + 1);
}

/* de: onde está o Kakashi. alvo: a carta já na mão de quem assiste, ou a placa do dono (mao falso). html: a carta copiada, aberta. */
function jutsu(Q, T, { de, alvo, mao, html, meu }) {
  const A = T.centro(de), B = T.centro(alvo), R = A.w * .62, larg = mao ? alvo.offsetWidth : A.w, alt = mao ? alvo.offsetHeight : A.h, q = mao ? 1.5 : 1.25, lado = meu ? -1 : 1, vel = T.vel || 1;
  const px = larg * q * .5 + 8, py = alt * q * .5 + 8, cabe = (v, m, t) => Math.max(m, Math.min(t - m, v)); B.x = cabe(B.x, larg * .5 + 4, innerWidth);   // mão comprida pode ter a carta fora da tela
  const perto = { x: cabe(mao ? (A.x + B.x) / 2 : A.x + (innerWidth / 2 - A.x) * .35, px, innerWidth), y: cabe(mao ? B.y - alt * 1.42 : A.y - lado * alt * .2, py, innerHeight) };
  const m = mao && new DOMMatrix(getComputedStyle(alvo).transform), giro = m ? Math.atan2(m.b, m.a) * 180 / Math.PI : 0;
  const e = document.createElement('div'); e.className = 'voa copiada'; e.innerHTML = `<div class="frente">${html}<i class="chama"></i></div>`; e.style.width = larg + 'px'; e.style.height = alt + 'px'; e.style.opacity = 0; document.getElementById('efeitos').append(e); const chama = e.querySelector('.chama');
  if (mao) alvo.animate([{ opacity: 0 }, { opacity: 0 }], { duration: CARTA / vel });
  const fim = Q.correr(CARTA, k => {
    const ms = k * CARTA; iris(Q, A, R, ms, SAI - 40, SAI + SURGE * .7); if (ms < SAI) return;
    const s = suave((ms - SAI) / SURGE), z = suave((ms - SAI - SURGE - MOSTRA) / POUSA), arco = Math.sin(Math.PI * s) * A.w * .25;
    const X = mistura(mistura(A.x, perto.x, s) + arco, B.x, z), Y = mistura(mistura(A.y, perto.y, s), B.y, z), E = mistura(mistura(.12, q, s), mao ? 1 : .3, z);
    e.style.transform = `translate(${X - larg / 2}px,${Y - alt / 2}px) scale(${E}) rotate(${mistura((1 - s) * -24, giro, z)}deg)`; e.style.opacity = mao ? Math.min(1, s * 4) : Math.min(1, s * 4) * (1 - suave((z - .6) / .4)); chama.style.opacity = 1 - suave((ms - SAI - SURGE * .5) / (SURGE * .5 + MOSTRA));
    if (s < 1 || z > 0 && z < 1) for (let i = 0; i < 2; i++) Q.solta({ x: X + Q.rnd(-.4, .4) * larg * E, y: Y + Q.rnd(-.4, .4) * alt * E, vx: Q.rnd(-25, 25), vy: Q.rnd(-25, 25), vida: Q.rnd(.2, .45), tam: Q.rnd(2, 5), cor: Q.um(['#ff3b26', '#ff8a5c', '#c3141a']), luz: 1 });
  });
  fim.finally(() => e.remove()); return fim;
}

/* A palavra-chave escrita em uma plaquinha. */
function placa(x, txt, px, py, e, alfa, fogo) {
  if (alfa <= 0 || e <= 0) return; x.save(); x.translate(px, py); x.scale(e, e); x.globalCompositeOperation = 'source-over'; x.globalAlpha = limita(alfa); x.font = `800 17px ${getComputedStyle(document.body).getPropertyValue('--estreita') || 'sans-serif'}`; x.textAlign = 'center'; x.textBaseline = 'middle';
  const w = x.measureText(txt).width / 2 + 13; x.shadowColor = '#ff2a1a'; x.shadowBlur = 16; x.fillStyle = '#1a0408'; x.beginPath(); x.moveTo(-w, -14); x.lineTo(w - 5, -14); x.lineTo(w, 14); x.lineTo(-w + 5, 14); x.closePath(); x.fill(); x.shadowBlur = 0; x.strokeStyle = '#e0261c'; x.lineWidth = 2; x.stroke(); x.fillStyle = '#fff'; x.fillText(txt, 0, 1);
  if (fogo > 0) { x.globalAlpha = limita(alfa * fogo); x.fillStyle = '#ff5a3c'; x.fill(); } x.restore();
}
/* rival e dono: onde está cada carta agora; ela pode se mexer, e a mesa é refeita. */
function palavra(Q, T, rival, dono, txt) {
  let A = T.centro(rival()), B = T.centro(dono()), chegou = false; const R = A.w * .62, S = SHARINGAN, meia = 70, cabe = v => Math.max(meia, Math.min(innerWidth - meia, v));
  return Q.correr(PALAVRA, k => {
    const ms = k * PALAVRA, a = rival(), b = dono(); if (a) A = T.centro(a); if (b) B = T.centro(b);
    iris(Q, A, R, ms, LE, LE + NASCE + 40);
    const n = suave((ms - LE) / NASCE), v = limita((ms - LE - NASCE) / VOA), z = v * v * (3 - 2 * v), dx = B.x - A.x, dy = B.y - A.y, L = Math.hypot(dx, dy) || 1, arco = Math.sin(Math.PI * z) * Math.min(70, L * .22), X = A.x + dx * z - dy / L * arco, Y = A.y + dy * z + dx / L * arco;
    if (ms >= LE && ms < ENTRA) { if (z > 0) for (let i = 0; i < 3; i++) Q.solta({ x: X + Q.rnd(-30, 30), y: Y + Q.rnd(-9, 9), vx: Q.rnd(-20, 20), vy: Q.rnd(-20, 20), vida: Q.rnd(.2, .5), tam: Q.rnd(2, 6), cor: Q.um(['#ff3b26', '#ff8a5c', '#c3141a']), luz: 1 }); placa(Q.x, txt, cabe(X), Y, mistura(.4, 1.15, n) * (1 - .45 * suave((v - .7) / .3)), Math.min(1, n * 2), 1 - n); }
    if (ms < ENTRA) return;                                      // entrou: o olho dele acende
    if (!chegou) { chegou = true; for (let i = 0; i < 26; i++) { const g = Q.rnd(0, 6.28), f = Q.rnd(60, 260); Q.solta({ x: B.x, y: B.y, vx: Math.cos(g) * f, vy: Math.sin(g) * f, freio: 3, vida: Q.rnd(.25, .5), tam: Q.rnd(2, 6), cor: Q.um(['#ff3b26', '#ff8a5c', '#ffffff']), luz: 1 }); } }
    const u = (ms - ENTRA) / (PALAVRA - ENTRA), al = suave(u * 6) * (1 - suave((u - .55) / .45)); S.brilho(Q, B, R * 1.7, .8 * al); S.celula(Q.x, S.ACESA, B, R * (.55 + .3 * salta(u * 3)), al, u * Math.PI * 4 / 3); S.anel(Q, B, R * (.8 + .9 * suave(u)), .9 * (1 - limita(u * 1.4)), 6 * (1 - u) + 1);
  });
}
return { get pronta() { return !!window.SHARINGAN && SHARINGAN.pronta; }, jutsu, palavra };
})();
