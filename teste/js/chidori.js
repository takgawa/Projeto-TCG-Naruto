/* Chidori do Sasuke: as faíscas se juntam nele, o raio cresce, corre até o alvo e estoura. Só visual: não muda regra nenhuma.
   A folha imagens/efeitos/chidori.webp tem 16 quadros de 384 px, em 4 colunas, todos com o mesmo centro: 0 a 3 forma, 4 a 7 repete,
   8 comprime, 9 clarão, 10 e 11 estouro, 12 a 15 se desfaz. Os raios que correm atrás da esfera e em volta do alvo são traçados aqui.
   Sem a folha, o jutsu usa o raio comum. */
window.CHIDORI = (() => {
'use strict';
const LADO = 384, T_FORMA = 460, T_SEGURA = 220, T_CORRE = 270, T_GOLPE = 720, TROCA = 58, SOMBRA = .55;   // tempos em ms; TROCA: quanto dura cada desenho do raio
const CLARAO = 120, ESTOURO = [[8, 0, 60, .8], [9, 35, 150, 1.05], [10, 105, 290, 1], [11, 220, 390, 1.06], [12, 330, 500, 1.12], [13, 440, 600, 1.16], [14, 540, 680, 1.18], [15, 620, 720, 1.2]];   // [quadro, entra, sai, tamanho]
const COR = ['#ffffff', '#bfe9ff', '#58b4ff'], limita = v => Math.max(0, Math.min(1, v)), suave = v => { const k = limita(v); return k * k * (3 - 2 * k); };
let folha = null;
addEventListener('load', () => setTimeout(() => { const i = new Image(); i.src = 'imagens/efeitos/chidori.webp?v=1'; i.decode().then(() => { folha = i; }, () => { /* fica o raio comum */ }); }, 1500));

/* Recebe as ferramentas de js/efeitos.js. A promessa termina logo depois do clarão, com o raio no auge; o resto do estouro segue sozinho por cima da mesa. */
async function lancar(Q, A, B, pausa) {
  const { x, bola, solta, correr, rnd, um } = Q, dx = B.x - A.x, dy = B.y - A.y, L = Math.hypot(dx, dy) || 1, ang = Math.atan2(dy, dx), D = Math.max(130, Math.min(250, B.w * 2.1));   // D: lado do quadro na tela
  const sombra = a => { if (a > 0) { x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; x.fillStyle = `rgba(4,8,18,${a})`; x.fillRect(0, 0, innerWidth, innerHeight); } };
  const luz = (px, py, r, a) => { if (a <= 0) return; x.globalCompositeOperation = 'lighter'; x.globalAlpha = Math.min(1, a); x.drawImage(bola('#2f8fe0'), px - r, py - r, r * 2, r * 2); };
  const quadro = (i, px, py, lado, alfa, giro = 0, vira = 1) => {
    if (alfa <= 0) return; x.save(); x.translate(px, py); x.rotate(giro); x.scale(lado / LADO, lado / LADO * vira); x.globalCompositeOperation = 'source-over'; x.globalAlpha = Math.min(1, alfa);
    x.drawImage(folha, i % 4 * LADO, Math.floor(i / 4) * LADO, LADO, LADO, -LADO / 2, -LADO / 2, LADO, LADO); x.restore();
  };
  /* A esfera acesa: cada desenho vira e gira um pouco, para o raio nunca se repetir, e o anterior ainda brilha enquanto o novo entra. */
  const esfera = (ms, px, py, lado) => {
    const n = Math.floor(ms / TROCA), f = ms / TROCA - n, um1 = (k, a) => quadro(4 + k % 4, px, py, lado * (1 + .05 * Math.sin(k * 2.1)), a, k * 2.4, k % 2 ? -1 : 1);
    if (n) um1(n - 1, 1 - suave(f * 1.7)); um1(n, .55 + .45 * suave(f * 2.5));
  };
  /* Um raio que se quebra de P até R, com pontas soltas. */
  const risco = (P, R, larg, torto, alfa) => {
    let l = [P, R]; for (let v = 0, o = torto; v < 5; v++, o *= .56) { const m = [l[0]]; for (let i = 1; i < l.length; i++) { const a = l[i - 1], b = l[i], c = Math.hypot(b.x - a.x, b.y - a.y) || 1, q = rnd(-o, o); m.push({ x: (a.x + b.x) / 2 - (b.y - a.y) / c * q, y: (a.y + b.y) / 2 + (b.x - a.x) / c * q }, b); } l = m; }
    x.globalCompositeOperation = 'lighter'; x.lineCap = x.lineJoin = 'round'; x.beginPath(); l.forEach((p, i) => i ? x.lineTo(p.x, p.y) : x.moveTo(p.x, p.y));
    for (const [cor, w, a] of [['#2f8fe0', 5, .28], ['#7fd0ff', 2.2, .6], ['#ffffff', .9, 1]]) { x.globalAlpha = alfa * a; x.strokeStyle = cor; x.lineWidth = larg * w; x.stroke(); }
  };
  const faisca = (px, py, v, o) => { const g = rnd(0, 6.28), f = rnd(.3, 1) * v; solta(Object.assign({ x: px, y: py, vx: Math.cos(g) * f, vy: Math.sin(g) * f, freio: 3, vida: rnd(.18, .42), tam: rnd(2, 5), cor: um(COR), luz: 1 }, o)); };

  const T1 = T_FORMA + T_SEGURA, T = T1 + T_CORRE;
  await correr(T, q => {
    const ms = q * T;
    if (ms < T1) {                                               // forma: cada desenho cresce até virar o seguinte
      const k = ms / T_FORMA; sombra(SOMBRA * suave(k)); luz(A.x, A.y, D * (.35 + .4 * limita(k)), .5 * suave(k));
      if (k < 1) { const v = k * 4, i = Math.floor(v), f = v - i, t = [.8, .8, .9, .92][i] + .2 * f; quadro(i, A.x, A.y, D * t, i ? 1 - suave((f - .55) / .45) : 1 - suave((f - .7) / .3)); quadro(i + 1, A.x, A.y, D * (.72 + .22 * f), suave((f - .35) / .5)); }
      else { esfera(ms - T_FORMA, A.x, A.y, D); }
      const a = rnd(0, 6.28), d = rnd(.35, .6) * D; solta({ x: A.x + Math.cos(a) * d, y: A.y + Math.sin(a) * d, vx: -Math.cos(a) * d * 4, vy: -Math.sin(a) * d * 4, vida: .22, tam: rnd(2, 5), cor: um(COR), luz: 1 });
      return;
    }
    const k = (ms - T1) / T_CORRE, r = k * k * (.4 + .6 * k), P = { x: A.x + dx * r, y: A.y + dy * r }, atras = limita(r - .55), C = { x: A.x + dx * atras, y: A.y + dy * atras };   // corre cada vez mais rápido, com o rastro preso atrás
    sombra(SOMBRA); luz(P.x, P.y, D * .8, .6); risco(C, P, 2.4, L * .055, .95); risco(C, P, 1.3, L * .1, .7); if (r > .15) risco(C, P, 1, L * .15, .5);
    esfera(ms - T_FORMA, P.x, P.y, D * (1 - .12 * k)); for (let i = 0; i < 3; i++) faisca(P.x + rnd(-.2, .2) * D, P.y + rnd(-.2, .2) * D, 160, { vx: -Math.cos(ang) * rnd(60, 260) + rnd(-90, 90), vy: -Math.sin(ang) * rnd(60, 260) + rnd(-90, 90) });
  });
  const mesa = document.getElementById('mesa'); if (mesa) mesa.animate([{ transform: 'none' }, { transform: 'translate(-8px,5px)' }, { transform: 'translate(7px,-5px)' }, { transform: 'translate(-4px,3px)' }, { transform: 'translate(2px,-1px)' }, { transform: 'none' }], { duration: 280 });
  for (let i = 0; i < 34; i++) faisca(B.x, B.y, D * 3.2, { vida: rnd(.3, .65) });
  const G = D * 1.5, giro = rnd(-.5, .5); let arcos = [], troca = -1;
  const resto = correr(T_GOLPE, k => {                                         // comprime, clareia, estoura e se parte
    const ms = k * T_GOLPE; sombra(SOMBRA * (1 - suave((ms - 120) / 380))); luz(B.x, B.y, G * .75, .85 * (1 - suave(ms / 420)));
    for (const [i, de, ate, tam] of ESTOURO) { if (ms < de || ms >= ate) continue; const f = (ms - de) / (ate - de); quadro(i, B.x, B.y, G * tam * (i === 9 ? .7 + .35 * suave(f * 1.6) : i === 10 ? .86 + .14 * suave(f * 2) : .97 + .06 * f), (de ? suave(f / .22) : 1) * (1 - suave((f - .55) / .45)), giro); }
    if (ms > 130 && ms < 620) {                                  // a corrente ainda passa pela carta
      const n = Math.floor(ms / 65); if (n !== troca) { troca = n; arcos = [0, 1].map(() => { const lado = Math.random() < .5 ? -1 : 1, y0 = rnd(-.5, .1); return [{ x: B.x + lado * B.w * .5, y: B.y + B.h * y0 }, { x: B.x + rnd(-.5, .5) * B.w, y: B.y + B.h * (y0 + rnd(.25, .5)) }]; }); }
      arcos.forEach(([p, r]) => risco(p, r, 1.1, B.w * .16, 1 - suave((ms - 380) / 240)));
    }
  });
  await Promise.race([resto, pausa(CLARAO)]);
}
return { get pronta() { return !!folha; }, lancar };
})();
