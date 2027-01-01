/* Hiraishin do Minato: a kunai crava no espaço escolhido, o selo se abre e um clarão o marca. Enquanto a Marca durar, o selo fica aceso
   no chão do espaço, atrás da carta, se houver. Quando o Minato salta até uma Marca, some no clarão, surge já em cima do rival, bate e volta do mesmo jeito.
   Só visual: não muda regra nenhuma. Sem a folha, ou com "Reduzir efeitos", o ataque é a investida comum.
   A folha imagens/efeitos/hiraishin.webp tem 12 quadros de 256 px, em 4 colunas, todos com o mesmo centro.
   O voo da kunai e a abertura do selo são feitos aqui, ponto a ponto; os outros quadros se fundem um no outro. */
window.HIRAISHIN = (() => {
'use strict';
const LADO = 256, KUNAI = 0, BATIDA = 1, SELO = 2, ACESO = 3, LINHA = 4, CLARAO = 5, AUGE = 6, RISCOS = 7, FAISCAS = 11;
const MARCA = 2.05, CLARO = 2.7, NO_CHAO = 1.6;                 // lado do quadro em relação à altura da carta: selo abrindo, clarão e selo no chão
/* Ritmo da marca, em ms: a kunai voa, crava, o selo se abre, clareia e vira clarão. */
const VOA = 230, ABRE = 290, ABERTO = 760, CLAREIA = 960, RISCA = 1070, ESTALA = 1150, TOTAL = 1560;
const CRAVADA = [11, 16], EIXO = [-.294, -.956], CORTE = 150;    // na folha: onde a kunai para, de que lado ela vem e até onde aparece, já enterrada
const OURO = ['#fffbe0', '#ffe27a', '#ffb92e'], APAGA = 420;
const folha = new Image(); folha.src = 'imagens/efeitos/hiraishin.webp?v=1';
const pronta = () => folha.complete && folha.naturalWidth > 0;
const limita = v => Math.max(0, Math.min(1, v)), suave = v => { const k = limita(v); return k * k * (3 - 2 * k); }, entre = (ms, a, b) => limita((ms - a) / (b - a));

/* Um quadro da folha com o centro em (px, py). o: giro, lx e ly (esticar), luz (soma a cor em vez de cobrir). */
function quadro(x, i, px, py, lado, alfa, o = {}) {
  if (alfa <= 0) return; x.save(); x.translate(px, py); if (o.giro) x.rotate(o.giro); x.scale((o.lx || 1) * lado / LADO, (o.ly || 1) * lado / LADO);
  x.globalAlpha = Math.min(1, alfa); x.globalCompositeOperation = o.luz ? 'lighter' : 'source-over'; if (o.recorte) { x.beginPath(); o.recorte(x); x.clip(); }
  x.drawImage(folha, i % 4 * LADO, Math.floor(i / 4) * LADO, LADO, LADO, -LADO / 2 + (o.dx || 0), -LADO / 2 + (o.dy || 0), LADO, LADO); x.restore();
}
/* O clarão: do quadro 9 ao 15 da folha. Cada quadro cresce um pouco enquanto o seguinte entra, para não saltar. */
const SEQ = [[CLARAO, 0, 80], [AUGE, 55, 190], [RISCOS, 140, 255], [RISCOS + 1, 210, 330], [RISCOS + 2, 285, 410], [RISCOS + 3, 360, 500], [FAISCAS, 430, 640]], T_CLARAO = 640;
function clarao(x, ms, px, py, lado, forca = 1) {
  for (const [i, de, ate] of SEQ) {
    if (ms < de || ms >= ate) continue; const k = (ms - de) / (ate - de), a = suave(k / .28) * (1 - suave((k - .5) / .5));
    quadro(x, i, px, py, lado * (i >= RISCOS ? .92 + .2 * k : .8 + .3 * k), (i === CLARAO && !de ? 1 - suave((k - .6) / .4) : a) * forca, { luz: 1, lx: i === CLARAO ? .35 + .65 * suave(k * 2) : 1 });
  }
}
const faiscas = (Q, px, py, n, v) => { for (let i = 0; i < n; i++) { const g = Q.rnd(0, 6.28), f = Q.rnd(.25, 1) * v; Q.solta({ x: px, y: py, vx: Math.cos(g) * f, vy: Math.sin(g) * f, freio: 3, vida: Q.rnd(.3, .7), tam: Q.rnd(2, 6), cor: Q.um(OURO), luz: 1 }); } };

// ---------- a marca ----------
function marcar(Q, T, a) {
  const x = Q.x, lugar = () => T.lugar(a.p, a.s), l0 = lugar(); if (!l0) return null; let c = T.centro(l0), h = l0.offsetHeight, cravou = false, estalou = false;
  return Q.correr(TOTAL, k => {
    const ms = k * TOTAL, l = lugar(); if (l) { c = T.centro(l); h = l.offsetHeight; } const D = h * MARCA, e = D / LADO, aceso = suave(entre(ms, ABERTO, CLAREIA)), risca = suave(entre(ms, CLAREIA, RISCA)), some = suave(entre(ms, RISCA, ESTALA));
    if (ms < ESTALA) { x.globalAlpha = .42 * suave(entre(ms, VOA, ABERTO)) * (1 - some); x.globalCompositeOperation = 'source-over'; x.drawImage(Q.bola('#0c0a04'), c.x - D * .62, c.y - D * .62, D * 1.24, D * 1.24); }   // o fundo escurece para o traço aparecer sobre a arte
    if (ms >= ABRE && ms < RISCA) {                              // o selo: quatro arcos que se encontram, girando até parar
      const v = entre(ms, ABRE, ABERTO), q = 1 - (1 - v) ** 3, meia = Math.PI / 4 * q + .01;
      quadro(x, SELO, c.x, c.y, D * (.72 + .28 * q), limita(v * 5) * (1 - aceso * .999), { giro: (q - 1) * 1.1, recorte: q < 1 ? y => { for (let i = 0; i < 4; i++) { const g = Math.PI / 4 + i * Math.PI / 2; y.moveTo(0, 0); y.arc(0, 0, LADO, g - meia, g + meia); y.closePath(); } } : null });
    }
    if (ms < CLAREIA) {                                          // a kunai: chega cada vez mais rápido, com o rastro atrás
      const v = entre(ms, 0, VOA), falta = (1 - v * v) * 300, dx = CRAVADA[0] + EIXO[0] * falta, dy = CRAVADA[1] + EIXO[1] * falta;
      if (v < 1) {
        const px = c.x + (1 + dx) * e, py = c.y + (24 + dy) * e, r = 210 * e * Math.min(1, v * 3), g = x.createLinearGradient(px, py, px + EIXO[0] * r, py + EIXO[1] * r); g.addColorStop(0, '#fff3b0'); g.addColorStop(.3, '#ffc23a90'); g.addColorStop(1, '#ffb92e00');
        x.globalAlpha = 1; x.globalCompositeOperation = 'lighter'; x.fillStyle = g; x.beginPath(); x.moveTo(px + 7 * e, py); x.lineTo(px + EIXO[0] * r, py + EIXO[1] * r); x.lineTo(px - 7 * e, py); x.fill();
      }
      const treme = ms < ABRE + 160 ? Math.sin(ms / 13) * .05 * (1 - entre(ms, VOA, ABRE + 160)) * (v >= 1) : 0;
      quadro(x, KUNAI, c.x, c.y, D, limita(v * 4) * (1 - aceso), { dx, dy, giro: treme, recorte: v >= 1 ? y => y.rect(-LADO, -LADO, LADO * 2, LADO + CORTE - LADO / 2) : null });
    }
    if (ms >= VOA && !cravou) { cravou = true; faiscas(Q, c.x + 3 * e, c.y + 24 * e, 12, h * 1.6); const q = l && l.querySelector('.carta'); if (q) q.animate([{ transform: 'none' }, { transform: 'translate(3px,5px) rotate(1.4deg)' }, { transform: 'translate(-1px,-2px) rotate(-.6deg)' }, { transform: 'none' }], { duration: 240, easing: 'ease-out' }); }
    if (ms >= VOA) { const v = entre(ms, VOA, VOA + 260); quadro(x, BATIDA, c.x, c.y, D, 1 - suave(v), { luz: 1 }); }
    quadro(x, ACESO, c.x, c.y, D * (1 + .03 * aceso), aceso * (1 - risca)); quadro(x, LINHA, c.x, c.y, D * (1.03 - .1 * some), risca * (1 - some));
    if (ms >= RISCA) {
      clarao(x, ms - RISCA, c.x, c.y, h * CLARO);
      if (!estalou) { estalou = true; a.c.acender(); faiscas(Q, c.x, c.y, 20, h * 2.4); const q = l && l.querySelector('.carta'); if (q) q.animate([{ filter: 'none' }, { filter: 'brightness(2.6) saturate(.6)', offset: .2 }, { filter: 'none' }], { duration: 460, easing: 'ease-out' }); }
    }
  }).then(() => a.c.acender());                                  // com a tela parada no meio, a marca aparece do mesmo jeito
}

// ---------- o selo no chão ----------
function criar() {
  const chao = document.createElement('div'), giro = document.createElement('canvas'), x = giro.getContext('2d'); chao.className = 'hiraChao'; chao.setAttribute('aria-hidden', 'true'); giro.width = giro.height = LADO; chao.append(giro);
  quadro(x, SELO, LADO / 2, LADO / 2, LADO, 1); let movendo = null, apagado = false;
  function girar(sim) {
    if (sim === !!movendo) return; if (!sim) { movendo.forEach(a => a.cancel()); movendo = null; return; }
    movendo = [giro.animate({ rotate: ['0deg', '360deg'] }, { duration: 26000, iterations: Infinity }), giro.animate({ opacity: [1, .6] }, { duration: 1300, iterations: Infinity, direction: 'alternate', easing: 'ease-in-out' })];
  }
  return {
    prender(l, calmo) {
      l.parentNode.prepend(chao); const w = l.offsetHeight * NO_CHAO; chao.style.width = chao.style.height = w + 'px'; chao.style.left = l.offsetLeft + l.offsetWidth / 2 - w / 2 + 'px'; chao.style.top = l.offsetTop + l.offsetHeight / 2 - w / 2 + 'px';
      if (calmo) apagado = false; chao.style.visibility = apagado ? 'hidden' : ''; girar(!calmo);
    },
    esperar() { apagado = true; chao.style.visibility = 'hidden'; },
    acender() { if (!apagado) return; apagado = false; chao.style.visibility = ''; chao.animate([{ opacity: 0, transform: 'scale(.7)' }, { opacity: 1, transform: 'none' }], { duration: 420, easing: 'ease-out' }); },
    bater() { chao.animate([{ transform: 'none', filter: 'none' }, { transform: 'scale(1.1)', filter: 'brightness(1.8)', offset: .25 }, { transform: 'none', filter: 'none' }], { duration: 520, easing: 'ease-out' }); },
    apagar() { return chao.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'scale(.8)' }], { duration: APAGA, easing: 'ease-in', fill: 'forwards' }); },
    manter(linha) { linha.prepend(chao); },
    soltar() { girar(false); chao.remove(); }
  };
}

// ---------- ligação com a mesa ----------
const ativos = new Map(); let partida = null, aberta = false, novos = [], ultima = null;
/* Chamada por js/efeitos.js a cada redesenho. T: as ferramentas da tela; calmo: "Reduzir efeitos", com o selo parado. */
function mesa(T, calmo) {
  ultima = [T, calmo]; const G = T.G; if (!pronta() || !G) return;
  if (partida !== T.M) { limpar(); partida = T.M; ultima = [T, calmo]; }   // partida nova ou pulo no replay: quem já estava marcado aparece pronto
  const marcados = new Set();
  G.j.forEach((P, p) => P.marcas.forEach((sim, s) => {
    const lu = p + '-' + s, l = sim && T.lugar(p, s); if (!l) return; marcados.add(lu);
    let a = ativos.get(lu); if (a && a.fim) { a.c.soltar(); a = null; }
    if (!a) { ativos.set(lu, a = { c: criar() }); if (!calmo && !document.hidden && aberta) { a.c.esperar(); novos.push(a); } }
    a.p = p; a.s = s; a.c.prender(l, calmo);
  }));
  for (const [uid, a] of ativos) if (!marcados.has(uid)) {       // a Marca foi gasta
    if (calmo) { a.c.soltar(); ativos.delete(uid); continue; }
    if (!a.fim) { a.fim = a.c.apagar(); a.fim.finished.catch(() => {}).then(() => { if (ativos.get(uid) === a) { a.c.soltar(); ativos.delete(uid); } }); }
    const l = document.querySelector(`#mesa .terreno.${a.p === T.eu ? 'meu' : 'dele'} .linha`); if (l) a.c.manter(l);
  }
  aberta = true;
}
/* Depois de a mesa mudar: marca o espaço que acabou de ser escolhido. */
function contar(Q, T) { const l = novos; novos = []; return Promise.all(l.map(a => marcar(Q, T, a))); }
const marcado = (p, s) => { if (pronta()) for (const a of ativos.values()) if (!a.fim && a.p === p && a.s === s) return a; return pronta() ? { c: { bater() {} } } : null; };   // no ataque direto a Marca já foi gasta, e o salto acontece do mesmo jeito

// ---------- o ataque ----------
/* Vem de js/tela.js, com a carta já flutuando. o: a (o lugar dela), A e B (os centros), animar, bater (mostra o golpe e devolve o lugar novo), fim (golpe da vitória). */
async function atacar(Q, T, marca, o) {
  const { a, A, B, animar } = o, x = Q.x, minha = T.M, h = a.offsetHeight, D = h * CLARO, L = Math.hypot(B.x - A.x, B.y - A.y) || 1, ux = (B.x - A.x) / L, uy = (B.y - A.y) / L, giro = ux * 12;
  const em = r => [ux * (L - h * r), uy * (L - h * r)], [X1, Y1] = em(.95), [X2, Y2] = em(.3);   // surge logo antes da placa do rival e bate nela
  const pos = (px, py, lx, ly, g) => `translate(${px}px,${py}px) scale(${lx},${ly}) rotate(${g}deg)`, claro = 'brightness(3.2) saturate(.5)', nada = 'brightness(1) saturate(1)';
  const brilho = (px, py, f) => { faiscas(Q, px, py, 16, h * 2.4); return Q.correr(T_CLARAO, k => clarao(x, k * T_CLARAO, px, py, D, f)); };
  const fio = (de, ate) => Q.correr(230, k => {                  // o risco de luz entre os dois pontos
    const c = suave(k / .4), r = suave((k - .3) / .7), px = v => de.x + (ate.x - de.x) * v, py = v => de.y + (ate.y - de.y) * v; if (r >= 1) return;
    x.globalCompositeOperation = 'lighter'; x.lineCap = 'round'; for (const [cor, larg] of [['#ffb92e30', .16], ['#ffd65aa0', .055], ['#ffffff', .02]]) { x.strokeStyle = cor; x.lineWidth = h * larg * (1 - r * .7); x.beginPath(); x.moveTo(px(r), py(r)); x.lineTo(px(c), py(c)); x.stroke(); }
  });
  // some: a carta se fecha em uma linha de luz
  marca.c.bater(); Q.correr(130, k => quadro(x, LINHA, A.x, A.y, h * MARCA, suave(k * 1.6), { luz: 1 }));
  await animar(a, [{ transform: pos(0, -8, 1.13, 1.13, 0), filter: nada }, { transform: pos(0, 0, .04, 1.45, 0), filter: claro }], { duration: 130, easing: 'cubic-bezier(.6,0,1,.6)' }); if (T.M !== minha) return;
  a.style.opacity = 0; brilho(A.x, A.y, 1); const P = { x: A.x + X1, y: A.y + Y1 };
  await T.pausa(70); if (T.M !== minha) return; fio(A, P);
  await T.pausa(80); if (T.M !== minha) return; brilho(P.x, P.y, 1); await T.pausa(45); if (T.M !== minha) return;
  // surge, segura um instante no ar e bate
  a.style.opacity = '';
  await animar(a, [{ transform: pos(X1, Y1, .04, 1.6, 0), filter: claro }, { transform: pos(X1, Y1, 1.36, 1.3, -giro * .4), filter: 'brightness(1.5) saturate(.9)', offset: .6 }, { transform: pos(X1 - ux * 8, Y1 - uy * 8, 1.32, 1.32, -giro * .6), filter: nada }], { duration: o.fim ? 330 : 210, easing: 'ease-out' }); if (T.M !== minha) return;
  await animar(a, [{ transform: pos(X1 - ux * 8, Y1 - uy * 8, 1.32, 1.32, -giro * .6) }, { transform: pos(X2, Y2, 1.1, 1.1, giro) }], { duration: o.fim ? 150 : 95, easing: 'cubic-bezier(.7,0,1,.5)' }); if (T.M !== minha) return;
  const golpe = { x: A.x + X2 + ux * h * .25, y: A.y + Y2 + uy * h * .25 }; Q.estouro('relampago', golpe, 22, 300);
  const v = o.bater(golpe); if (o.fim) return;
  if (!v || !v.querySelector('.carta')) { await T.pausa(380); return; }
  // volta pelo mesmo caminho
  v.style.zIndex = 24; const R = { x: A.x + X2 * .97, y: A.y + Y2 * .97 };
  try {
    let f = await animar(v, [{ transform: pos(X2, Y2, 1.1, 1.1, giro) }, { transform: pos(X2 * .97, Y2 * .97, 1.14, 1.14, giro * .4), offset: .62, filter: nada }, { transform: pos(X2 * .97, Y2 * .97, .04, 1.4, 0), filter: claro }], { duration: 300, easing: 'ease-in-out' }); if (T.M !== minha) return;
    v.style.opacity = 0; f.cancel(); brilho(R.x, R.y, .8); fio(R, A); await T.pausa(90); if (T.M !== minha) return;
    v.style.opacity = ''; marca.c.bater(); brilho(A.x, A.y, .8);
    f = await animar(v, [{ transform: pos(0, 0, .04, 1.4, 0), filter: claro }, { transform: pos(0, -4, 1.14, 1.1, 0), filter: 'brightness(1.4) saturate(.9)', offset: .5 }, { transform: 'none', filter: nada }], { duration: 260, easing: 'ease-out' }); f.cancel();
  } finally { v.style.zIndex = v.style.opacity = ''; }
}
function limpar() { for (const a of ativos.values()) a.c.soltar(); ativos.clear(); aberta = false; novos = []; partida = ultima = null; }
addEventListener('resize', () => { if (ultima && ativos.size) mesa(...ultima); });
folha.decode().then(() => { if (ultima) mesa(...ultima); }).catch(() => { /* fica só a etiqueta */ });
return { mesa, contar, marcado, atacar, limpar, clarao, get pronta() { return pronta(); } };
})();
