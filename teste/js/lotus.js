/* Rock Lee: as faixas da Lótus Primária e a flor de lótus dos golpes. Só visual: não lê nem muda regra nenhuma.
   Faixas: sobem girando em volta da carta quando a magia é usada, ficam rodando atrás dela enquanto a Lótus vale (n.lotus) e caem no fim.
   A folha imagens/efeitos/lotus-faixa.webp é o pano esticado (fora em cima, dentro embaixo, 512 px, mais 64 de cada ponta rasgada); aqui ele é
   enrolado fatia por fatia, por isso o giro não tem quadros para pular.
   Flor: abre no alvo a cada golpe do Lee com a Lótus Primária (rosada) ou com o 5º portão aberto (verde e maior). A folha lotus-flor.webp tem
   9 quadros brancos de 384 px, em 3 colunas: clarão, flor, flor com faíscas e seis quadros em que ela se desfaz.
   A mesa é refeita a cada jogada, então as telas são guardadas e presas de novo, como as dos portões. */
window.LOTUS = (() => {
'use strict';
const LEE = 'fogo-rock-lee-genin', PI = Math.PI;
const PANO = 512, PONTA = 64, ALTO = 64, FATIA = PI / 20, VOLTAS = 1.75;
const POR_VOLTA = (PANO + 2 * PONTA) / VOLTAS;                  // px do pano em cada volta: as duas pontas emendam certinho no meio
const SOBE = 820, RECOLHE = 320, CAI = 720, ESPERA_FLOR = 430;   // tempos em ms
const LARGO = 1.9, FOLGA_CIMA = .3, FOLGA_BAIXO = .3;           // tela em relação à carta
const CORES = { primaria: ['#ffd9e4', '#ff7fa6', 1], reversa: ['#e2ffc4', '#46e06a', 1.28] };   // clara, forte e tamanho
const faixa = new Image(), flor = new Image(); faixa.src = 'imagens/efeitos/lotus-faixa.webp?v=1'; flor.src = 'imagens/efeitos/lotus-flor.webp?v=1';
const tem = i => i.complete && i.naturalWidth > 0;
const limita = v => Math.max(0, Math.min(1, v)), suave = k => k * k * (3 - 2 * k), solta = k => 1 - (1 - k) ** 3, entre = (a, b, k) => a + (b - a) * k;

// ---------- faixas ----------
const ativas = new Map(); let ultima = null, partida = null, florAte = 0;
function criar() {
  const nova = c => { const t = document.createElement('canvas'); t.className = 'lotusFaixa ' + c; t.setAttribute('aria-hidden', 'true'); return t; };
  const atras = nova(''), frente = nova('naFrente'), x = atras.getContext('2d'), y = frente.getContext('2d');
  const a = { fase: 'sobe', ms: 0, giro: 0, p: 0, slot: 0 }; let lugar = null, g = null, rodando = false, antes = 0, pintou = 0, calmo = false, avisar;
  a.subiu = new Promise(r => { avisar = r; });
  function medir() {
    const w = lugar.offsetWidth, h = lugar.offsetHeight, D = Math.min(2, devicePixelRatio || 1); if (!w) return;
    g = { w, h, D, W: w * LARGO, H: h * (1 + FOLGA_CIMA + FOLGA_BAIXO) };
    for (const c of [atras, frente]) { c.style.cssText = `width:${g.W}px;height:${g.H}px;left:${(w - g.W) / 2}px;top:${-h * FOLGA_CIMA}px`; const W = Math.round(g.W * D), H = Math.round(g.H * D); if (c.width !== W || c.height !== H) { c.width = W; c.height = H; } }
  }
  /* de e ate: trecho enrolado, em voltas; raio e larg: em relação à largura da carta; pe e topo: alturas em relação à carta (1 = base). */
  function enrolar(o) {
    const { w, h, D } = g, R = o.raio * w, larg = o.larg * w, cx = g.W / 2, pe = h * (FOLGA_CIMA + o.pe), sobe = h * (o.pe - o.topo) / VOLTAS, fim = o.ate * 2 * PI, ini = o.de * 2 * PI; if (fim - ini < .05) return;
    const ponto = (u, j) => { const t = u + j * PI + a.giro, r = R * (1 + (o.solto || 0) * Math.sin(u * 1.7 + j * 2 + a.ms * .004)), z = Math.sin(t); return { x: cx - Math.cos(t) * r, y: pe - u / (2 * PI) * sobe + z * r * .2, z }; };
    for (let j = 0; j < 2; j++) for (let u = ini; u < fim - .001; u += FATIA) {
      const v = Math.min(fim, u + FATIA), A = ponto(u, j), B = ponto(v, j), z = (A.z + B.z) / 2, c = z > 0 && o.frente > 0 ? y : x, na = z > 0 ? 0 : ALTO;
      const px = q => q / (2 * PI) * POR_VOLTA, doFim = px(fim - u), doPe = px(u - ini), sw = Math.max(1, px(v - u)); const meio = (PANO * 9 + PONTA - doFim) % PANO, doComeco = PANO + PONTA + doPe, partes = doFim < PONTA ? [PANO + PONTA - doFim] : doPe >= PONTA ? [meio] : doPe < PONTA - 24 ? [doComeco] : [meio, doComeco];   // pontas rasgadas; no meio, o pano corre junto com a ponta de cima, e a de baixo se funde nele
      const passar = c => {
        const dx = B.x - A.x, dy = B.y - A.y, L = Math.hypot(dx, dy) || 1, f = .7 / L;   // cada fatia invade um pouco a vizinha, para não abrir riscos
        const x0 = A.x - dx * f, y0 = A.y - dy * f, X = dx * (1 + 2 * f), Y = dy * (1 + 2 * f);
        c.setTransform(X / sw * D, Y / sw * D, 0, larg / ALTO * D, x0 * D, y0 * D); for (const sx of partes) c.drawImage(faixa, sx, na, sw, ALTO, 0, -ALTO / 2, sw, ALTO);
      };
      if (c === y && o.frente < 1) passar(x); passar(c);
    }
    atras.style.opacity = o.alfa; frente.style.opacity = o.alfa * o.frente;   // a tela inteira some por igual, sem marcar as fatias
  }
  function pintar() {
    for (const c of [x, y]) { c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.clearRect(0, 0, c.canvas.width, c.canvas.height); }
    const fica = { raio: .63, larg: .2, pe: .99, topo: -.03, de: 0, ate: VOLTAS, alfa: 1, frente: 0, solto: .03 };
    if (a.fase === 'fica') enrolar(fica);
    else if (a.fase === 'sobe') {
      const k = limita(a.ms / SOBE), r = suave(limita((a.ms - SOBE) / RECOLHE)); enrolar({ raio: entre(entre(.88, .6, solta(k)), fica.raio, r), larg: entre(.27, fica.larg, r), pe: 1.02 + (fica.pe - 1.02) * r, topo: entre(-.08, fica.topo, r), de: 0, ate: VOLTAS * suave(k), alfa: 1, frente: 1 - r, solto: entre(.06, .03, k) });
    } else {
      const k = limita(a.ms / CAI), q = k * k; enrolar({ raio: entre(fica.raio, .86, solta(k)), larg: .2, pe: fica.pe + .16 * q, topo: fica.topo + .92 * q, de: 0, ate: VOLTAS, alfa: 1 - limita((k - .6) / .4), frente: limita(k * 5), solto: .03 + .12 * k });
    }
  }
  function passo(agora) {
    if (!lugar || !atras.isConnected || !ativas.has(a.uid)) { rodando = false; return; }
    if (a.fase === 'fica' && agora - pintou < 30) { requestAnimationFrame(passo); return; }
    const dt = Math.min(60, Math.max(0, agora - antes)) * ((ultima && ultima[0].vel) || 1); antes = pintou = agora;
    if (a.fase === 'cai' && agora < florAte) { a.giro += dt * .009; a.fase = 'fica'; pintar(); a.fase = 'cai'; requestAnimationFrame(passo); return; }   // a flor do último golpe abre antes
    a.ms += dt; a.giro -= dt * (a.fase === 'sobe' ? entre(.016, .0022, limita(a.ms / (SOBE + RECOLHE))) : a.fase === 'cai' ? .005 : .0022);
    if (a.fase === 'sobe' && a.ms >= SOBE + RECOLHE) { a.fase = 'fica'; frente.remove(); avisar(); }
    if (a.fase === 'cai' && a.ms >= CAI) { a.tirar(); return; }
    pintar(); requestAnimationFrame(passo);
  }
  a.prender = (l, quieto) => {
    lugar = l; calmo = quieto; l.append(atras); if (a.fase === 'fica' || calmo) frente.remove(); else l.append(frente);
    if (calmo && a.fase === 'sobe') { a.fase = 'fica'; avisar(); } medir(); if (!g) return; pintar();
    if (!calmo && !rodando) { rodando = true; antes = performance.now(); requestAnimationFrame(passo); }
  };
  a.cair = () => { if (a.fase === 'cai') return; a.fase = 'cai'; a.ms = 0; avisar(); };
  a.tirar = () => { ativas.delete(a.uid); atras.remove(); frente.remove(); avisar(); };
  return a;
}
/* Chamada por js/efeitos.js a cada redesenho. calmo: "Reduzir efeitos": as faixas ficam paradas atrás da carta. */
function mesa(T, calmo) {
  ultima = [T, calmo]; const G = T.G; if (!tem(faixa) || !G) return; const nova = partida !== T.M; if (nova) { tirarTudo(); partida = T.M; } const vistos = new Set();
  G.j.forEach((P, p) => P.frente.forEach((n, s) => {
    if (!n || n.id !== LEE || !n.lotus) return; const l = T.lugar(p, s); if (!l) return; vistos.add(n.uid);
    let a = ativas.get(n.uid); if (a && a.fase === 'cai') { a.tirar(); a = null; }
    if (!a) { ativas.set(n.uid, a = criar()); a.uid = n.uid; if (nova || document.hidden) a.fase = 'fica'; } a.p = p; a.slot = s; a.prender(l, calmo);
  }));
  for (const [uid, a] of [...ativas]) if (!vistos.has(uid)) { const l = T.lugar(a.p, a.slot); if (calmo || !l || document.hidden) { a.tirar(); continue; } a.cair(); a.prender(l, false); }
}
/* A próxima jogada espera as faixas subirem. */
const contar = () => { const l = [...ativas.values()].filter(a => a.fase === 'sobe'); return l.length ? Promise.race([Promise.all(l.map(a => a.subiu)), ultima[0].pausa(SOBE + RECOLHE + 300)]) : null; };
function tirarTudo() { [...ativas.values()].forEach(a => a.tirar()); }
function limpar() { tirarTudo(); ultima = partida = null; florAte = 0; }
addEventListener('resize', () => { if (ultima && ativas.size) mesa(...ultima); });
faixa.decode().then(() => { if (ultima) mesa(...ultima); }).catch(() => { /* fica sem as faixas */ });

// ---------- flor ----------
const L = 384, tintas = {};
function tinta(tipo) {                                          // a flor branca ganha cor: o miolo claro e as pontas fortes
  if (tintas[tipo]) return tintas[tipo]; const c = document.createElement('canvas'); c.width = c.height = L * 3; const x = c.getContext('2d'); x.drawImage(flor, 0, 0); x.globalCompositeOperation = 'source-in';
  for (let i = 0; i < 9; i++) { const X = i % 3 * L + L / 2, Y = Math.floor(i / 3) * L + L / 2, r = x.createRadialGradient(X, Y, L * .05, X, Y, L * .5); r.addColorStop(0, '#ffffff'); r.addColorStop(.45, CORES[tipo][0]); r.addColorStop(1, CORES[tipo][1]); x.save(); x.beginPath(); x.rect(X - L / 2, Y - L / 2, L, L); x.clip(); x.fillStyle = r; x.fillRect(X - L / 2, Y - L / 2, L, L); x.restore(); }
  return tintas[tipo] = c;
}
/* Qual flor o golpe deste ninja abre, pela foto da mesa de antes do golpe. */
const tipo = n => !n || n.id !== LEE || !tem(flor) ? null : n.portoes === 5 ? 'reversa' : n.lotus ? 'primaria' : null;
const ABRE = 210, SEGURA = 130, DESFAZ = 480, TOTAL = ABRE + SEGURA + DESFAZ;
/* Q é o pincel de js/efeitos.js; p, o ponto do golpe; larg, a largura da carta. */
function florir(Q, p, larg, qual) {
  const im = tinta(qual), [clara, forte, tam] = CORES[qual], lado = Math.min(larg * 2.7 * tam, innerWidth * .8), x = Q.x; florAte = performance.now() + ESPERA_FLOR;
  const poe = (i, alfa, s, giro) => { if (alfa <= .01) return; x.save(); x.globalAlpha = Math.min(1, alfa); x.translate(p.x, p.y); x.rotate(giro); x.drawImage(im, i % 3 * L, Math.floor(i / 3) * L, L, L, -lado * s / 2, -lado * s / 2, lado * s, lado * s); x.restore(); };
  for (let i = 0; i < 26; i++) { const g = i / 26 * 6.283 + Q.rnd(-.1, .1), v = Q.rnd(1.6, 4.2) * larg; Q.solta({ x: p.x, y: p.y, vx: Math.cos(g) * v, vy: Math.sin(g) * v, freio: 3.4, vida: Q.rnd(.35, .7), tam: Q.rnd(2, 4.5), cor: i % 3 ? clara : forte, luz: 1, atraso: .05 }); }
  return Q.correr(TOTAL, k => {
    const ms = k * TOTAL, a = limita(ms / ABRE), e = solta(a), giro = -.9 * (1 - e), s = .12 + .82 * e + .1 * limita((ms - ABRE) / (SEGURA + DESFAZ)), some = limita((ms - ABRE - SEGURA) / DESFAZ);
    x.save(); x.globalAlpha = .5 * Math.min(1, a * 2) * (1 - some) ** 1.5; const r = lado * s * .55, sombra = x.createRadialGradient(p.x, p.y, 0, p.x, p.y, r); sombra.addColorStop(0, '#0b0710'); sombra.addColorStop(.6, '#0b0710b0'); sombra.addColorStop(1, '#0b071000'); x.fillStyle = sombra; x.fillRect(p.x - r, p.y - r, r * 2, r * 2); x.restore();   // escurece atrás, para a flor aparecer na mesa clara
    x.globalCompositeOperation = 'source-over';
    if (some <= 0) { const m = limita((ms - ABRE * .6) / (ABRE * .4 + 40)); poe(1, limita(a * 2.5), s, giro); poe(2, m, s, giro); }
    else { const q = some * 6, i = Math.min(5, Math.floor(q)), f = q - i; poe(2 + i, 1 - limita((f - .35) / .65), s, 0); if (i < 6) poe(3 + i, limita(f / .65) * (1 - limita(some * 6 - 5.4) / .6), s, 0); }
    x.globalCompositeOperation = 'lighter'; poe(0, 1 - limita(ms / 190), .5 + .7 * e, giro * .3);
    const o = limita(ms / 430); if (o < 1) { x.globalAlpha = (1 - o) * .9; x.strokeStyle = forte; x.lineWidth = Math.max(1, larg * .07 * (1 - o)); x.beginPath(); x.arc(p.x, p.y, lado * (.1 + .52 * solta(o)), 0, 7); x.stroke(); }
  });
}
return { mesa, contar, limpar, tipo, florir, get pronta() { return tem(faixa) && tem(flor); } };
})();
