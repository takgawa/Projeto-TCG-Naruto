/* Círculo da Maldição do Hidan: o símbolo de Jashin se desenha por cima dele, clareia e assenta no chão, atrás da carta, onde gira
   devagar enquanto a maldição durar. Quando o Hidan divide a dor, uma linha vermelha corre dele até o ninja marcado.
   Só visual: não muda regra nenhuma. Se a folha não carregar, fica só a etiqueta "Círculo" na carta.
   A folha imagens/efeitos/circulo-da-maldicao.webp tem 7 quadros, em 4 colunas de 384 px, todos com o círculo no mesmo centro e tamanho.
   O avanço do traço é feito aqui, ponto a ponto, para não saltar de um quadro para o outro.
   A mesa é refeita a cada jogada, então as telas são guardadas e presas de novo, como as das caudas. */
window.CIRCULO_DA_MALDICAO = (() => {
'use strict';
const LADO = 384, MEIO = LADO / 2, RAIO = LADO * .32;             // na folha: lado do quadro e raio do círculo
const FAISCA = 0, ANEL = 1, COMPLETO = 2, BRILHO = 3, CLARAO = 4, BRASA = 5, FINAL = 6;
const NO_CHAO = 1.62, ABRINDO = 2.05;                            // diâmetro do círculo em relação à altura da carta
/* Ritmo, em ms: fecha o anel, risca o triângulo, clareia, segura o clarão e assenta no chão. */
const T_ANEL = 640, T_TRI = 520, T_CLAREIA = 230, T_SEGURA = 90, T_ASSENTA = 520;
const FIM_TRI = T_ANEL + T_TRI, NO_CLARAO = FIM_TRI + T_CLAREIA, SOLTA = NO_CLARAO + T_SEGURA, TOTAL = SOLTA + T_ASSENTA;
const VOLTA = 48000, PULSO = 1700, APAGA = 480;                  // no chão: uma volta, meia batida, e quanto leva para sumir
const T_LINHA = 950, CHEGA = .2;                                 // a linha: duração, e em que parte dela a dor chega ao marcado
const ponto = g => [Math.cos(g * Math.PI / 180) * RAIO, Math.sin(g * Math.PI / 180) * RAIO];
const ESQ = ponto(209.5), DIR = ponto(-29.5), PE = ponto(90), RISCOS = [[ESQ, DIR], [ESQ, PE], [PE, DIR]];
const folha = new Image(); folha.src = 'imagens/efeitos/circulo-da-maldicao.webp?v=1';
const pronta = () => folha.complete && folha.naturalWidth > 0;
const limita = v => Math.max(0, Math.min(1, v)), suave = k => k * k * (3 - 2 * k);
const nova = classe => { const t = document.createElement('canvas'); t.className = classe; t.width = t.height = LADO; t.setAttribute('aria-hidden', 'true'); return t; };
function quadro(x, i, alfa) { if (alfa > 0) { x.globalAlpha = Math.min(1, alfa); x.drawImage(folha, i % 4 * LADO, Math.floor(i / 4) * LADO, LADO, LADO, 0, 0, LADO, LADO); } }

// ---------- o traço ----------
function faisca(x, px, py, ms) {                                 // a ponta que risca: treme e gira
  const passo = Math.floor(ms / 45), e = 1.25 + .3 * Math.sin(passo * 2.3); x.save(); x.globalCompositeOperation = 'lighter'; x.translate(MEIO + px, MEIO + py);
  for (const g of [passo * 1.9, -passo * 1.3]) { x.save(); x.rotate(g); x.scale(e, e); x.translate(-MEIO, -MEIO); quadro(x, FAISCA, .85); x.restore(); }
  x.restore();
}
function tracar(x, ms) {
  x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.clearRect(0, 0, LADO, LADO);
  if (ms < T_ANEL) {                                             // o anel fecha a partir do alto, no sentido do relógio
    const k = suave(limita(ms / T_ANEL)), g = -Math.PI / 2 + k * Math.PI * 2;
    x.save(); x.beginPath(); x.moveTo(MEIO, MEIO); x.arc(MEIO, MEIO, LADO, -Math.PI / 2, g); x.closePath(); x.clip(); quadro(x, ANEL, 1); x.restore();
    faisca(x, Math.cos(g) * RAIO, Math.sin(g) * RAIO, ms); return;
  }
  if (ms < FIM_TRI) {                                            // o triângulo, um lado de cada vez
    const q = Math.min(2.999, (ms - T_ANEL) / T_TRI * 3), n = Math.floor(q), f = q - n; let P;
    quadro(x, ANEL, 1); x.save(); x.beginPath(); x.arc(MEIO, MEIO, RAIO - 7, 0, 7); x.clip(); x.beginPath();
    for (let i = 0; i <= n; i++) {
      const [A, B] = RISCOS[i], k = i < n ? 1 : f, dx = B[0] - A[0], dy = B[1] - A[1], L = Math.hypot(dx, dy), nx = -dy / L * 24, ny = dx / L * 24; P = [A[0] + dx * k, A[1] + dy * k];
      const c = [[A[0] + nx, A[1] + ny], [P[0] + nx, P[1] + ny], [P[0] - nx, P[1] - ny], [A[0] - nx, A[1] - ny]]; c.forEach((v, j) => x[j ? 'lineTo' : 'moveTo'](MEIO + v[0], MEIO + v[1])); x.closePath();
    }
    x.clip(); quadro(x, COMPLETO, 1); x.restore(); faisca(x, P[0], P[1], ms); return;
  }
  const c = (ms - FIM_TRI) / T_CLAREIA * 2;                      // de um quadro ao outro, o próximo entra por cima e o anterior só some depois
  if (c < 1) { quadro(x, COMPLETO, 1); quadro(x, BRILHO, c); } else if (c < 2) { quadro(x, BRILHO, 1); quadro(x, CLARAO, suave(c - 1)); }
  else if (ms < SOLTA) quadro(x, CLARAO, 1); else { const k = limita((ms - SOLTA) / T_ASSENTA); quadro(x, BRASA, 1); quadro(x, FINAL, suave(k)); quadro(x, CLARAO, 1 - suave(limita(k * 1.6))); }
}

// ---------- um círculo por Hidan ----------
function criar() {
  const chao = document.createElement('div'), giro = nova(''), frente = nova('circuloFrente'); chao.className = 'circuloChao'; chao.setAttribute('aria-hidden', 'true'); chao.append(giro);
  { const x = giro.getContext('2d'), s = x.createRadialGradient(MEIO, MEIO, 0, MEIO, MEIO, RAIO * 1.2); s.addColorStop(0, '#12000299'); s.addColorStop(.8, '#1200028c'); s.addColorStop(1, '#12000200'); x.fillStyle = s; x.fillRect(0, 0, LADO, LADO); quadro(x, FINAL, 1); quadro(x, BRILHO, .45); }
  const x = frente.getContext('2d'); let ms = -1, antes = 0, vel = () => 1, movendo = null, lugar = null, avisar = null;
  function girar(sim) {
    if (sim === !!movendo) return; if (!sim) { movendo.forEach(a => a.cancel()); movendo = null; return; }
    movendo = [giro.animate({ rotate: ['0deg', '360deg'] }, { duration: VOLTA, iterations: Infinity }), giro.animate({ opacity: [1, .66], scale: [1, .985] }, { duration: PULSO, iterations: Infinity, direction: 'alternate', easing: 'ease-in-out' })];
  }
  function fechar() { ms = -1; frente.remove(); if (lugar) lugar.classList.remove('abrindoCirculo', 'riscando'); if (avisar) avisar(); avisar = null; }
  function passo(agora) {
    if (ms < 0) return; ms += Math.min(50, Math.max(0, agora - antes)) * vel(); antes = agora;
    if (ms >= TOTAL || !frente.isConnected) { chao.style.opacity = ''; girar(true); fechar(); return; }
    tracar(x, ms); const k = suave(limita((ms - SOLTA) / T_ASSENTA));
    if (ms >= SOLTA) { girar(true); if (lugar) lugar.classList.remove('riscando'); }
    chao.style.opacity = limita(k * 1.8); frente.style.opacity = 1 - limita(k * 1.5 - .5);
    frente.style.transform = `scale(${1 + (NO_CHAO / ABRINDO - 1) * k}) rotate(${Math.max(0, ms - SOLTA) / VOLTA * 360}deg)`;
    requestAnimationFrame(passo);
  }
  const medir = (e, l, diametro, dentro) => { const w = l.offsetHeight * diametro / .64; e.style.width = e.style.height = w + 'px'; e.style.left = (dentro ? 0 : l.offsetLeft) + l.offsetWidth / 2 - w / 2 + 'px'; e.style.top = (dentro ? 0 : l.offsetTop) + l.offsetHeight / 2 - w / 2 + 'px'; };
  return {
    /* l: o .lugar da mesa recém-desenhada. Preso de novo, continua de onde estava. */
    prender(l, calmo) {
      lugar = l; l.parentNode.prepend(chao); medir(chao, l, NO_CHAO); if (ms < 0) girar(!calmo);
      if (ms >= 0) { if (calmo) { chao.style.opacity = ''; fechar(); } else { l.append(frente); medir(frente, l, ABRINDO, true); l.classList.add('abrindoCirculo'); l.classList.toggle('riscando', ms < SOLTA); } }
    },
    /* Desenha-se na frente da carta. A promessa termina no clarão, quando a linha pode sair. */
    abrir(v) { vel = v; ms = 0; antes = performance.now(); chao.style.opacity = 0; frente.style.opacity = 1; frente.style.transform = 'none'; tracar(x, 0); requestAnimationFrame(passo); return new Promise(r => { avisar = r; }); },
    bater() { if (ms < 0 && movendo) chao.animate([{ transform: 'none', filter: 'none' }, { transform: 'scale(1.07)', filter: 'brightness(1.7)', offset: .25 }, { transform: 'none', filter: 'none' }], { duration: 620, easing: 'ease-out' }); },
    apagar() { fechar(); chao.style.opacity = ''; return chao.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'scale(.86)' }], { duration: APAGA, easing: 'ease-in', fill: 'forwards' }); },
    manter(linha) { linha.prepend(chao); },
    soltar() { fechar(); girar(false); chao.remove(); }
  };
}

// ---------- ligação com a mesa ----------
const ativos = new Map(); let partida = null, vistos = new Set(), novos = [], ultima = null;
/* Chamada por js/efeitos.js a cada redesenho. T: as ferramentas da tela; calmo: "Reduzir efeitos", com o círculo parado. */
function mesa(T, calmo) {
  ultima = [T, calmo]; const G = T.G; if (!pronta() || !G) return;
  if (partida !== T.M) { limpar(); partida = T.M; ultima = [T, calmo]; }   // partida nova ou pulo no replay: o que já estava em campo aparece pronto
  const agora = new Set(), comCirculo = new Set();
  G.j.forEach((P, p) => P.frente.forEach((n, s) => {
    if (!n) return; agora.add(n.uid); if (!n.circulo) return; const l = T.lugar(p, s); if (!l) return; comCirculo.add(n.uid);
    let a = ativos.get(n.uid); if (a && a.fim) { a.c.soltar(); a = null; }
    if (!a) { ativos.set(n.uid, a = { c: criar() }); if (!calmo && !document.hidden && vistos.has(n.uid)) novos.push({ p, s, alvo: n.circulo, c: a.c, clarao: a.c.abrir(() => T.vel) }); }
    a.p = p; a.c.prender(l, calmo);
  }));
  for (const [uid, a] of ativos) if (!comCirculo.has(uid)) {     // a maldição acabou, ou ele saiu de campo
    if (calmo) { a.c.soltar(); ativos.delete(uid); continue; }
    if (!a.fim) { a.fim = a.c.apagar(); a.fim.finished.catch(() => {}).then(() => { if (ativos.get(uid) === a) { a.c.soltar(); ativos.delete(uid); } }); }
    const l = document.querySelector(`#mesa .terreno.${a.p === T.eu ? 'meu' : 'dele'} .linha`); if (l) a.c.manter(l);
  }
  vistos = agora;
}
/* A linha vermelha, do Hidan ao marcado. Q é o pincel de js/efeitos.js; de e ate devolvem os lugares, que mudam quando a mesa é refeita. */
function ligar(Q, T, de, ate) {
  const x = Q.x, a0 = de(), b0 = ate(); if (!a0 || !b0) return null; let A = T.centro(a0), B = T.centro(b0), bateu = false, t = 0;
  const ponta = (k, lado, tremor) => { const dx = B.x - A.x, dy = B.y - A.y, L = Math.hypot(dx, dy) || 1, arco = Math.sin(k * Math.PI) * (L * .1 * lado + Math.sin(k * 15 - t * 16) * tremor); return [A.x + dx * k - dy / L * arco, A.y + dy * k + dx / L * arco]; };
  return Q.correr(T_LINHA, (k, dt) => {
    t += dt; const a = de(), b = ate(); if (a) A = T.centro(a); if (b) B = T.centro(b);
    const cabeca = suave(limita(k / CHEGA)), cauda = suave(limita((k - .62) / .38)), forca = 1 - limita((k - .75) / .25), lado = A.x > B.x ? -1 : 1, N = 34; if (cauda >= 1) return;
    const fio = (cor, larg, tremor, sinal) => { x.beginPath(); for (let i = 0; i <= N; i++) { const [px, py] = ponta(cauda + (cabeca - cauda) * i / N, lado * sinal, tremor); x[i ? 'lineTo' : 'moveTo'](px, py); } x.strokeStyle = cor; x.lineWidth = larg; x.stroke(); };
    const g = 1 + .25 * Math.sin(t * 26); x.lineCap = x.lineJoin = 'round'; x.globalAlpha = forca;
    fio('#1a0003b0', 9 * g, 5, 1); x.globalCompositeOperation = 'lighter'; fio('#ff101838', 20 * g, 5, 1); fio('#e0141c', 5 * g, 5, 1); fio('#ff8a78', 1.8, 5, 1); fio('#c0101680', 1.6, 11, .55); fio('#c0101680', 1.6, 9, 1.5);
    for (let i = 0; i < 3; i++) { const v = cabeca < 1 ? cabeca : (t * 1.7 + i / 3) % 1; if (v < cauda || cabeca < 1 && i) continue; const [px, py] = ponta(v, lado, 5), r = cabeca < 1 ? 22 : 12; x.drawImage(Q.bola('#ff3a30'), px - r, py - r, r * 2, r * 2); x.drawImage(Q.bola('#ffffff'), px - r * .4, py - r * .4, r * .8, r * .8); }   // a dor correndo pelo fio
    if (cabeca >= 1 && !bateu) { bateu = true; if (b) marcar(b); for (let i = 0; i < 22; i++) { const h = Q.rnd(0, 6.28), v = Q.rnd(60, 260); Q.solta({ x: B.x, y: B.y, vx: Math.cos(h) * v, vy: Math.sin(h) * v, freio: 3, vida: Q.rnd(.3, .65), tam: Q.rnd(3, 8), cor: Q.um(['#ff8a78', '#ff2a24', '#a3080e']), luz: 1 }); } }
  });
}
function marcar(l) {                                             // o símbolo acende em cima de quem sofre, por baixo do número
  const t = nova('circuloMarca'), x = t.getContext('2d'), w = l.offsetHeight * 1.05 / .64; quadro(x, CLARAO, 1);
  t.style.cssText = `width:${w}px;height:${w}px;left:${l.offsetWidth / 2 - w / 2}px;top:${l.offsetHeight / 2 - w / 2}px`; l.append(t);
  t.animate([{ opacity: 0, transform: 'scale(1.5) rotate(-24deg)' }, { opacity: 1, transform: 'none', offset: .25 }, { opacity: .85, transform: 'none', offset: .5 }, { opacity: 0, transform: 'scale(.94)' }], { duration: 760, easing: 'ease-out', fill: 'forwards' }); setTimeout(() => t.remove(), 800);
}
/* Depois de a mesa mudar: os círculos que se abriram e as dores divididas. Termina quando a última linha some. */
async function contar(Q, T, eventos) {
  const abertos = novos, minha = T.M; novos = [];
  await Promise.all(abertos.map(async a => {
    await Promise.race([a.clarao, T.pausa(TOTAL + 400)]); if (T.M !== minha) return;
    await ligar(Q, T, () => T.lugar(a.p, a.s), () => T.lugar(a.alvo.dono, a.alvo.slot));
  }).concat(eventos.filter(e => e.t === 'dano' && e.de && e.de.por === 'circulo').map(e => {
    const l = T.lugar(e.p, e.slot), h = T.G.j[e.de.p].frente[e.de.slot], c = h && ativos.get(h.uid); if (l) l.classList.add('dorDividida'); if (c && !c.fim) c.c.bater();
    return ligar(Q, T, () => T.lugar(e.de.p, e.de.slot), () => T.lugar(e.p, e.slot));
  })));
}
function limpar() { for (const a of ativos.values()) a.c.soltar(); ativos.clear(); vistos = new Set(); novos = []; partida = ultima = null; }
addEventListener('resize', () => { if (ultima && ativos.size) mesa(...ultima); });
folha.decode().then(() => { if (ultima) mesa(...ultima); }).catch(() => { /* fica só a etiqueta */ });
return { mesa, contar, limpar, get pronta() { return pronta(); } };
})();
