/* Dragão de Fogo: nasce no ninja, parte inteiro e se divide em um dragão menor para cada ninja atingido. Só visual: não muda regra nenhuma.
   A folha imagens/efeitos/dragao-de-fogo.webp guarda todos os quadros. Se ela não carregar, o jutsu usa o efeito comum. */
window.DRAGAO_DE_FOGO = (function () {
'use strict';
/* Quadro: [x, y, largura, altura, centro x, centro y] dentro da folha. Nos quadros de voo, o centro fica na cabeça. */
const FOLHA = {
  1: [1351, 1538, 238, 255, 114, 167], 2: [1075, 1538, 272, 272, 139, 139], 3: [791, 1538, 280, 280, 139, 144], 4: [791, 894, 340, 318, 178, 158], 5: [874, 448, 360, 367, 182, 184], 6: [1238, 448, 384, 367, 187, 187],
  9: [1135, 894, 428, 313, 275, 162], 10: [1567, 894, 428, 313, 292, 162], 11: [2, 1221, 683, 313, 551, 162], 12: [689, 1221, 717, 313, 578, 146], 13: [2, 1538, 785, 313, 653, 151], 14: [2, 894, 785, 323, 663, 167],
  16: [2, 2, 422, 442, 209, 235], 17: [428, 2, 435, 442, 218, 221], 18: [867, 2, 435, 442, 216, 218], 19: [1306, 2, 435, 442, 226, 212], 20: [2, 448, 432, 442, 216, 221], 21: [438, 448, 432, 442, 214, 221]
};
/* Ritmo: [quadro, duração em ms, tamanho]. Ao todo, cerca de 1,3 s; o golpe acerta aos 0,73 s dividido e aos 0,65 s inteiro. */
const CARGA = [[1, 45, 1.1], [2, 45, 1.1], [3, 45, 1.1], [4, 50, 1], [5, 45, 1], [6, 80, 1]];
const INTEIRO = [[9, 50, 1.12], [10, 55, 1.15], [11, 60, 1.18], [12, 60, 1.18], [13, 60, 1.18], [14, 50, 1.18]];   // um alvo só: não divide
const TRONCO = [[9, 60, 1.12], [10, 80, 1.15]];                // o dragão grande até o ponto em que se separa
const MENORES = [[10, 45, 1.15], [11, 60, 1.18], [12, 60, 1.18], [13, 60, 1.18], [14, 55, 1.18]];
const GOLPE = [[16, 65, .9], [17, 115, 1], [18, 120, 1.08], [19, 100, 1.12], [20, 100, 1.16], [21, 110, 1.2]];
const soma = l => l.reduce((t, q) => t + q[1], 0), T_CARGA = soma(CARGA), T_INTEIRO = soma(INTEIRO), T_TRONCO = soma(TRONCO), T_MENORES = soma(MENORES), T_GOLPE = soma(GOLPE);
const SOMBRA = .55, SEPARA = .3, FATIAS = 16, PASSOS = 40;     // quanto a mesa escurece; parte do caminho em que se divide; fatias da cauda; pontos da curva

let img = null;
addEventListener('load', () => setTimeout(() => { const i = new Image(); i.src = 'imagens/efeitos/dragao-de-fogo.webp'; i.decode().then(() => { img = i; }, () => { /* fica o efeito comum */ }); }, 1800));

/* Curva de P até o alvo: começa na direção do voo e, para quem está no centro, vira uma reta. */
function rota(P, ux, uy, c) {
  const d = Math.hypot(c.x - P.x, c.y - P.y) * .5, mx = P.x + ux * d, my = P.y + uy * d, pts = [], comp = [0];
  for (let i = 0; i <= PASSOS; i++) {
    const u = i / PASSOS, v = 1 - u; pts.push([v * v * P.x + 2 * v * u * mx + u * u * c.x, v * v * P.y + 2 * v * u * my + u * u * c.y]);
    if (i) comp.push(comp[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  }
  return { pts, comp, total: comp[PASSOS], lado: c.x < P.x - 2 ? -1 : 1 };
}

/* Recebe as ferramentas de js/efeitos.js, a origem e o centro de cada alvo. A promessa termina no instante do golpe; as explosões seguem sozinhas por cima da mesa. */
async function lancar(F, A, alvos) {
  const { x, bola, solta, correr, estouro, rnd, um, FOGO } = F, n = alvos.length, divide = n > 1;
  const M = { x: alvos.reduce((t, c) => t + c.x, 0) / n, y: alvos.reduce((t, c) => t + c.y, 0) / n };
  const dx = M.x - A.x, dy = M.y - A.y, dist = Math.hypot(dx, dy) || 1, ux = dx / dist, uy = dy / dist, ang = Math.atan2(dy, dx), vira = ux < -.01 ? -1 : 1;
  const cheio = Math.max(300, Math.min(620, alvos[0].w * 6.2)), L = Math.max(300, Math.min(cheio, dist * 2.4)), base = L * .5 / 170 / 1.7;   // cresce junto com a carta; com o celular deitado, o caminho é curto e o dragão, menor
  const sombra = a => { if (a > 0) { x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; x.fillStyle = `rgba(11,7,8,${a})`; x.fillRect(0, 0, innerWidth, innerHeight); } };
  const clarao = (px, py, r, a) => { if (a <= 0) return; x.globalCompositeOperation = 'lighter'; x.globalAlpha = a; x.drawImage(bola(FOGO[2]), px - r, py - r, r * 2, r * 2); };
  const desenha = ([q, , tam], p, giro, alfa) => {
    if (alfa <= 0) return; const [sx, sy, w, h, cx, cy] = FOLHA[q], e = base * tam * (p.cresce || 1);
    x.save(); x.translate(p.x, p.y); x.rotate(giro); if (giro) x.scale(1, vira); x.globalCompositeOperation = 'source-over'; x.globalAlpha = alfa; x.drawImage(img, sx, sy, w, h, -cx * e, -cy * e, w * e, h * e); x.restore();
  };
  /* Quadro do momento e quanto do seguinte já se mistura a ele, para a passagem ficar suave. */
  const momento = (lista, ms) => { let i = 0; while (i < lista.length - 1 && ms >= lista[i][1]) ms -= lista[i++][1]; const f = Math.min(1, ms / lista[i][1]); return { atual: lista[i], prox: lista[i + 1], f, m: Math.max(0, (f - .6) / .4) }; };
  const tocar = (lista, ms, onde) => {
    const { atual, prox, f, m } = momento(lista, ms), p = onde(atual[0], f), alfa = p.alfa === undefined ? 1 : p.alfa;
    desenha(atual, p, p.giro, alfa * (p.some && prox ? 1 - m * .8 : 1)); if (prox && m) desenha(prox, p, p.giroProx === undefined ? p.giro : p.giroProx, alfa * m);
  };
  const brasa = (px, py, o) => solta(Object.assign({ x: px, y: py, vida: rnd(.25, .6), tam: rnd(2, 5), cor: um(FOGO), luz: 1, g: -60 }, o));

  const P = { x: A.x + dx * SEPARA, y: A.y + dy * SEPARA }, rotas = divide ? alvos.map(c => rota(P, ux, uy, c)).sort((a, b) => b.total - a.total) : [];   // o do centro fica por cima
  const curva = (o, q) => {                                    // ponto e direção a q pixels da separação; antes dela, segue o tronco reto
    if (q <= 0) return [P.x + ux * q, P.y + uy * q, ang];
    let i = 1; while (i < PASSOS && o.comp[i] < q) i++;
    const a = o.pts[i - 1], b = o.pts[i], f = (q - o.comp[i - 1]) / (o.comp[i] - o.comp[i - 1] || 1); return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, Math.atan2(b[1] - a[1], b[0] - a[0])];
  };
  /* Dragão menor, em fatias: a cabeça vai inteira e a cauda se dobra pelo caminho que ela já fez. */
  const dobrar = ([q, , tam], o, onde, alfa, cresce) => {
    if (alfa <= 0) return; const [sx, sy, w, h, cx, cy] = FOLHA[q], e = base * tam * cresce, corte = Math.max(0, cx - 95), passo = corte / FATIAS;
    x.globalAlpha = alfa; x.globalCompositeOperation = 'source-over';
    const fatia = (x0, x1, meio) => { const [px, py, g] = curva(o, onde - (cx - meio) * e); x.save(); x.translate(px, py); x.rotate(g); x.scale(1, o.lado); x.drawImage(img, sx + x0, sy, x1 - x0, h, (x0 - meio) * e, -cy * e, (x1 - x0) * e, h * e); x.restore(); };
    for (let i = 0; i < FATIAS; i++) fatia(i * passo, Math.min(w, (i + 1) * passo + 2.5), (i + .5) * passo);
    fatia(corte, w, cx);
  };

  const T_VOO = divide ? T_TRONCO + T_MENORES : T_INTEIRO; let separou = false;
  await correr(T_CARGA + T_VOO, k0 => {
    const ms = k0 * (T_CARGA + T_VOO), v = ms - T_CARGA;
    if (v < 0) {                                               // 1 a 6: chama, redemoinho, bola e o rosto surgindo
      const k = ms / T_CARGA; sombra(SOMBRA * k); clarao(A.x, A.y, L * (.18 + .3 * k), .32);
      tocar(CARGA, ms, q => ({ x: A.x, y: A.y, giro: q > 5 ? ang : 0, giroProx: q > 4 ? ang : 0 }));
      const a = rnd(0, 6.28), d = rnd(.15, .28) * L; brasa(A.x + Math.cos(a) * d, A.y + Math.sin(a) * d, { vx: -Math.cos(a) * d * 3.4, vy: -Math.sin(a) * d * 3.4, g: 0, vida: .28 });
      return;
    }
    sombra(SOMBRA);
    if (!divide || v < T_TRONCO) {                             // voo em linha reta, inteiro
      const k = v / (divide ? T_TRONCO : T_VOO), r = divide ? SEPARA * (k * .6 + k * k * .4) : k * .45 + k * k * .55, px = A.x + dx * r, py = A.y + dy * r;
      clarao(px, py, L * .5, .32); tocar(divide ? TRONCO : INTEIRO, v, () => ({ x: px, y: py, giro: ang || 1e-6, cresce: divide ? 1 - .12 * k : 1 }));
      for (let i = 0; i < 2; i++) { const s = rnd(.03, .5) * L, o = rnd(-.12, .12) * L; brasa(px - ux * s - uy * o, py - uy * s + ux * o); }
      return;
    }
    const k = (v - T_TRONCO) / T_MENORES, u = k * .55 + k * k * .45, abre = Math.min(1, k * 3.2), cresce = .86 - .46 * abre;   // um dragão para cada ninja
    if (!separou) { separou = true; estouro('katon', P, 14, 300); }
    clarao(P.x + (M.x - P.x) * u, P.y + (M.y - P.y) * u, L * (.45 + .3 * u), .32);
    const { atual, prox, m } = momento(MENORES, v - T_TRONCO);
    for (const o of rotas) {
      const onde = u * o.total; dobrar(atual, o, onde, 1, cresce); if (prox) dobrar(prox, o, onde, m, cresce);
      const [px, py, g] = curva(o, onde - rnd(5, L * .25)), z = rnd(-.05, .05) * L; brasa(px - Math.sin(g) * z, py + Math.cos(g) * z);
    }
  });
  const mesa = document.getElementById('mesa'); if (mesa) mesa.animate([{ transform: 'none' }, { transform: 'translate(8px,6px)' }, { transform: 'translate(-7px,-6px)' }, { transform: 'translate(5px,3px)' }, { transform: 'none' }], { duration: 320 });
  alvos.forEach(c => estouro('katon', c, divide ? 14 : 26, 340));
  correr(T_GOLPE, k => {                                       // 16 a 21: choque, explosão, brasas e fumaça em cada ninja
    sombra(SOMBRA * Math.max(0, 1 - k * 1.4)); clarao(M.x, M.y, L * .85, .38 * Math.max(0, 1 - k * 1.5));
    for (const c of alvos) tocar(GOLPE, k * T_GOLPE, (q, f) => ({ x: c.x, y: c.y - (q > 18 ? L * .03 * f : 0), giro: 0, some: true, alfa: q === 21 ? 1 - f : 1, cresce: (divide ? .58 : .8) * cheio / L }));
  });
}
return { get pronta() { return !!img; }, lancar };
})();
