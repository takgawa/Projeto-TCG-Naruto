/* Caudas e manto do Naruto Jinchūriki: brotam de trás da carta e ficam balançando enquanto ele está em campo.
   Só visual: não lê nem muda regra nenhuma. Se as imagens não carregarem, fica a aura comum do estilo.css.
   Cada Naruto com caudas tem duas telas:
   - .telaCaudas, dentro da .linha: passa por cima dos espaços vazios e por trás das outras cartas;
   - .telaManto, dentro do .lugar: as chamas em volta da própria carta.
   A mesa é refeita a cada jogada, então as telas são guardadas e presas de novo: o balanço não recomeça. */
window.CAUDAS = (function () {
'use strict';
/* Trocar o desenho: uma ou mais caudas em pé, com a base embaixo e fundo transparente. Raiz: meio da base, de 0 a 1. */
const IMAGENS = ['cauda-1', 'cauda-2', 'cauda-3', 'cauda-4'], RAIZES = [0.634, 0.343, 0.707, 0.642];
const NARUTO = 'fogo-naruto-uzumaki-jinchuriki-da-kyubi';
let arte = null;                                               // arte[tom][desenho]

const FATIAS = 18, ORDEM = [0, 1, -1, 2, -2, 3, -3, 4, -4];      // cada cauda nova entra de um lado
const ABERTURA = [0, 0, 48, 74, 90, 102, 112, 120, 126, 132];    // graus do leque, por número de caudas
/* três tons prontos: laranja (1 a 3), vermelho-escuro (4 a 5), vinho (6 a 9) */
const TONS = [null, ['#cc3a50', .85, .22], ['#7c2a40', .95, .16]];
function pintar(l) {
  const B = 7;                                                    // contorno escuro, para uma cauda se destacar da outra
  arte = TONS.map((t, tomK) => l.map((im, k) => {
    const e = Math.min(1, 400 / im.naturalHeight), w = Math.round(im.naturalWidth * e), h = Math.round(im.naturalHeight * e), nova = () => { const c = document.createElement('canvas'); c.width = w + B * 2; c.height = h + B; return c; };
    const cor = nova(), q = cor.getContext('2d'), por = () => q.drawImage(im, B, B, w, h); por();
    if (t) { q.globalCompositeOperation = 'multiply'; q.globalAlpha = t[1]; q.fillStyle = t[0]; q.fillRect(0, 0, w + B * 2, h + B); q.globalCompositeOperation = 'color-dodge'; q.globalAlpha = t[2]; por(); q.globalAlpha = 1; q.globalCompositeOperation = 'destination-in'; por(); }
    const sil = nova(), z = sil.getContext('2d'); z.drawImage(im, B, B, w, h); z.globalCompositeOperation = 'source-in'; z.fillStyle = ['#6e1408', '#2e060c', '#120206'][tomK]; z.fillRect(0, 0, w + B * 2, h + B);
    const c = nova(), f = c.getContext('2d'); for (let a = 0; a < 16; a++) f.drawImage(sil, Math.cos(a * Math.PI / 8) * (B - 2), Math.sin(a * Math.PI / 8) * (B - 2)); f.drawImage(cor, 0, 0);
    return { c, raiz: (RAIZES[k] * w + B) / c.width };
  }));
}
const rnd = (a, b) => a + Math.random() * (b - a), rad = v => v * Math.PI / 180, limita = (v, a, b) => Math.max(a, Math.min(b, v));

function criar() {
  const nova = c => { const t = document.createElement('canvas'); t.className = c; t.setAttribute('aria-hidden', 'true'); return t; };
  const tela = nova('telaCaudas'), manto = nova('telaManto'), x = tela.getContext('2d'), m = manto.getContext('2d'), brilho = document.createElement('canvas'), xb = brilho.getContext('2d');
  const caudas = [], faiscas = []; let linha = null, lugar = null, meu = true, n = 0, calmo = false, tom = 0, forca = 0, onda = 0, vitoria = 0, antes = 0, ligado = false, teto = 2, g = null, solta = false;

  function medir() {
    if (!lugar || !lugar.isConnected) return;
    const L = linha.getBoundingClientRect(), w = lugar.offsetWidth, h = lugar.offsetHeight, y0 = lugar.offsetTop, topo = L.top + y0, mesa = document.querySelector('#mesa'), deitado = innerWidth > innerHeight, baixo = deitado && meu;   // deitado, as suas saem para baixo: em cima está a linha do rival
    const viz = !deitado && mesa.querySelector(meu ? '.faixa' : '.barra'), mao = baixo && mesa.querySelector('.mao');
    const livre = baixo ? (mao ? mao.getBoundingClientRect().top : innerHeight) - topo - h : topo - (viz ? viz.getBoundingClientRect().bottom : 0);
    const alto = limita(livre + h * .3, h * (deitado ? .8 : 1.05), h * 1.72), dpr = Math.min(teto, devicePixelRatio || 1), W = w + alto * 2.9, H = alto * 1.55 + h, cx = lugar.offsetLeft + w / 2, f = w * .3;
    const ty = baixo ? y0 : y0 + h - H, medida = (c, a, b) => { a = Math.round(a); b = Math.round(b); if (c.width !== a || c.height !== b) { c.width = a; c.height = b; } };
    g = { x: cx - W / 2, y: ty, w, h, alto, W, H, dpr, sinal: baixo ? -1 : 1, cx: W / 2, topo: baixo ? h * .86 : H - h * .86, folga: f };
    tela.style.width = W + 'px'; tela.style.height = H + 'px'; colocar(solta);
    manto.style.cssText = `left:${-f}px;top:${-f}px;width:${w + f * 2}px;height:${h + f * 2}px`;
    medida(tela, W * dpr, H * dpr); medida(brilho, W / 5, H / 5); medida(manto, (w + f * 2) * dpr, (h + f * 2) * dpr);
  }
  /* Parada, a tela fica na .linha, atrás das outras cartas. Enquanto a carta se mexe (ataque, entrada, escolha), vai para dentro dela e anda junto. */
  function colocar(dentro) {
    solta = dentro; (dentro ? lugar : linha).prepend(tela);
    tela.style.left = g.x - (dentro ? lugar.offsetLeft : 0) + 'px'; tela.style.top = g.y - (dentro ? lugar.offsetTop : 0) + 'px'; tela.style.zIndex = dentro ? -1 : '';
  }
  const seguir = () => { const mexe = !!lugar && lugar.getAnimations().length > 0; if (mexe !== solta) colocar(mexe); };

  /* leque: a cauda k ocupa o lugar dela contando da esquerda para a direita */
  function mirar() {
    const vivas = caudas.filter(c => !c.sai).sort((a, b) => a.lado - b.lado), q = vivas.length, total = ABERTURA[q] * (vitoria ? 1.12 : 1);
    vivas.forEach((c, i) => { const f = q > 1 ? i / (q - 1) - .5 : 0; c.alvo = q > 1 ? rad(f * total) : rad(5); c.raizX = f * .62; c.alvoTam = 1 - Math.abs(f) * .16; });
  }
  const mais = atraso => { const k = [...Array(9).keys()].find(i => !caudas.some(c => c.k === i && !c.sai)); if (k === undefined) return;
    const lado = ORDEM[k], c = { k, lado, t: -atraso, f: k * 1.9, ritmo: 1.9 + (k * .37 % .7), var: k % IMAGENS.length, vira: k % 4 < 2 ? 1 : -1, ang: rad(lado * 12), tam: 1, alvoTam: 1, alvo: 0, raizX: 0 };
    caudas.push(c); };
  function mudar(q) {
    q = limita(q, 0, 9); const subiu = q > n, era = n; n = q; vitoria = q === 9 ? 1 : 0;
    while (caudas.filter(c => !c.sai).length > q) { const c = caudas.filter(v => !v.sai).sort((a, b) => b.k - a.k)[0]; c.sai = .001; }
    let i = 0; while (caudas.filter(c => !c.sai).length < q) mais((era ? 0 : .25) + .09 * i++);
    mirar(); if (subiu) { onda = 1; if (!calmo) faiscar(26); }
    if (calmo) { for (const c of caudas) { c.t = 9; c.ang = c.alvo; c.tam = c.alvoTam; } for (let k = caudas.length; k--;) if (caudas[k].sai) caudas.splice(k, 1); tom = q < 4 ? 0 : q < 6 ? 1 : 2; forca = q ? 1 : 0; onda = 0; faiscas.length = 0; }
    acordar();
  }
  function faiscar(q) { if (!g) return; for (let i = 0; i < q; i++) { const a = rnd(-1.4, 1.4); faiscas.push({ x: g.cx + rnd(-.4, .4) * g.w, y: g.topo, vx: Math.sin(a) * rnd(40, 170), vy: -Math.cos(a) * rnd(60, 220) * g.sinal, t: 0, v: rnd(.4, .9), r: rnd(1, 2.6) }); } }

  function cauda(c, t) {
    const a = arte[Math.round(limita(tom, 0, 2))][c.var], nasc = limita(c.t / .5, 0, 1); if (!nasc) return;
    const mola = calmo ? 1 : 1 + 1.9 * Math.pow(nasc - 1, 3) + .9 * Math.pow(nasc - 1, 2), some = c.sai ? 1 - limita(c.sai / .4, 0, 1) : 1;   // passa um pouco do tamanho e volta
    const L = g.alto * c.tam * mola * (c.sai ? .4 + .6 * some : 1) * (vitoria ? 1.12 : 1); if (L < 2) return;
    const tenso = n === 8 && !calmo ? 1 : 0, ritmo = c.ritmo * (tenso ? 2.1 : 1 + n * .03), larg = L * a.c.width / a.c.height * (.92 - n * .031), dl = L / FATIAS, sh = a.c.height / FATIAS, amp = (tenso ? .42 : .34) + (1 - nasc) * .9;
    c.fase = (c.fase || c.f) + (calmo ? 0 : dtAtual * ritmo);
    let px = g.cx + c.raizX * g.w, py = g.topo; const D = g.dpr, raiz = c.vira > 0 ? a.raiz : 1 - a.raiz;
    x.globalAlpha = some;
    for (let i = 0; i < FATIAS; i++) {
      const u = i / FATIAS, th = c.ang + amp * (.15 + u) * Math.sin(c.fase - u * 2.7) + c.ang * .22 * u, co = Math.cos(th), se = Math.sin(th) * g.sinal, y = a.c.height - (i + 1) * sh;
      const sobra = Math.min(3, y);                                  // sobreposição entre fatias, para não abrir fresta
      x.setTransform(co * c.vira * D, se * c.vira * D, -Math.sin(th) * D, co * g.sinal * D, px * D, py * D);
      x.drawImage(a.c, 0, y - sobra, a.c.width, sh + sobra, -raiz * larg, -dl - sobra * dl / sh, larg, dl * (1 + sobra / sh) + .4);
      px += Math.sin(th) * dl; py -= co * dl * g.sinal;
    }
  }

  const CORES = [['#ffa04a', '#ee4a1c', '#8e1a0c'], ['#f0603a', '#b81f22', '#4a0a14'], ['#a3202a', '#5e0c1a', '#1c030a']];
  function desenharManto(t) {
    m.setTransform(1, 0, 0, 1, 0, 0); m.clearRect(0, 0, manto.width, manto.height); if (forca <= .01) return;
    const D = g.dpr, f = g.folga, w = g.w, h = g.h, cor = CORES[Math.round(limita(tom, 0, 2))], per = 2 * (w + h), N = 132, base = w * (.05 + n * .002 + onda * .04), chama = w * (.15 + n * .012 + onda * .08);
    m.setTransform(D, 0, 0, D, f * D, f * D);
    const corte = h + f - (h + f * 2) * forca; m.save(); m.beginPath(); m.rect(-f, corte, w + f * 2, h + f * 2); m.clip();   // o manto sobe de baixo para cima
    const traco = extra => { m.beginPath(); for (let i = 0; i <= N; i++) {
      let s = (i % N) / N * per, X, Y, nx = 0, ny = 0;
      if (s < w) { X = s; Y = 0; ny = -1; } else if ((s -= w) < h) { X = w; Y = s; nx = 1; } else if ((s -= h) < w) { X = w - s; Y = h; ny = 1; } else { s -= w; X = 0; Y = h - s; nx = -1; }
      const v = Y / h * 9 + t * (2.6 + tom * .8), z = X / w * 7, ond = nx ? Math.pow(.5 + .5 * Math.sin(v * 1.5 + nx * 1.3), 3) : ny < 0 ? Math.pow(.5 + .5 * Math.sin(z * 2.1 + Math.sin(t * 1.7) * 1.6), 5) * (.75 + .25 * Math.sin(t * 5 + z)) : .22 + .16 * Math.sin(z * 1.3 + t * 1.7), miudo = .5 + .5 * Math.sin((nx ? v * 3.1 : z * 2.9) + t * 3.7);
      const solto = Math.max(0, base + chama * ond + chama * .16 * miudo + extra), d = nx ? Math.min(solto, w * .095 + extra * .5) : ny < 0 && g.sinal < 0 ? Math.min(solto, w * .13 + extra * .5) : solto, px = X + nx * d, py = Y + ny * d - (nx ? ond * chama * .5 : 0);
      i ? m.lineTo(px, py) : m.moveTo(px, py);
    } m.closePath(); };
    m.lineJoin = 'round'; m.shadowColor = tom > 1.5 ? '#ff2a1a' : '#ff5a1a'; m.shadowBlur = 9 * D; traco(0); m.fillStyle = cor[2]; m.fill(); m.shadowBlur = 0;
    traco(-1); m.fillStyle = cor[1]; m.fill(); traco(-w * .045); m.fillStyle = cor[0]; m.fill(); m.restore();
  }

  let dtAtual = 0, lentos = 0;
  function quadro(agora) {
    const dt = Math.min(.05, Math.max(0, (agora - antes) / 1000)); antes = agora; dtAtual = dt;
    lentos = Math.max(0, lentos + (dt > .024 ? 1 : -1)); if (lentos > 45 && teto > 1.2) { teto = 1.2; lentos = 0; medir(); }   // celular lento: desenha com menos pontos
    if (!g || !linha || !linha.isConnected) { ligado = false; return; }
    seguir();
    const t = calmo ? 1.3 : agora / 1000, alvoTom = !n ? tom : n < 4 ? 0 : n < 6 ? 1 : 2, chega = 1 - Math.exp(-dt * 7);
    if (!caudas.some(c => c.t > 0)) tom = alvoTom;                   // sem cauda na tela, a cor nova já começa certa
    tom += limita(alvoTom - tom, -dt * 5, dt * 5); forca += limita((n ? 1 : 0) - forca, -dt * 3, dt * 3.4); onda = Math.max(0, onda - dt * 1.7);
    for (let i = caudas.length; i--;) { const c = caudas[i]; c.t += dt; c.ang += (c.alvo - c.ang) * chega; c.tam += (c.alvoTam - c.tam) * chega; if (c.sai) { c.sai += dt; if (c.sai > .4) caudas.splice(i, 1); } }
    x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; x.clearRect(0, 0, tela.width, tela.height);
    for (const c of caudas.slice().sort((a, b) => Math.abs(b.ang) - Math.abs(a.ang))) cauda(c, t);
    x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1;
    if (caudas.length) {                                             // clarão barato: a própria imagem, pequena, esticada por trás
      xb.globalCompositeOperation = 'copy'; xb.drawImage(tela, 0, 0, brilho.width, brilho.height); xb.globalCompositeOperation = 'source-over'; xb.globalAlpha = .5;
      for (const [a, b] of [[2, 0], [-2, 0], [0, 2], [0, -2]]) xb.drawImage(brilho, a, b); xb.globalAlpha = 1;
      xb.globalCompositeOperation = 'source-in'; xb.fillStyle = tom > 1.5 ? '#ff2414' : '#ff5a1c'; xb.fillRect(0, 0, brilho.width, brilho.height);
      x.globalCompositeOperation = 'destination-over'; x.globalAlpha = .42 + onda * .3; x.imageSmoothingQuality = 'high'; x.drawImage(brilho, 0, 0, tela.width, tela.height); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over';
    }
    if (!calmo && n && Math.random() < dt * (3 + n * 1.6)) { const c = caudas[Math.random() * caudas.length | 0]; if (c) faiscas.push({ x: g.cx + Math.sin(c.ang) * g.alto * rnd(.3, .9), y: g.topo - Math.cos(c.ang) * g.alto * rnd(.3, .9) * g.sinal, vx: rnd(-14, 14), vy: rnd(-45, -15), t: 0, v: rnd(.6, 1.2), r: rnd(.8, 1.9) }); }
    for (let i = faiscas.length; i--;) { const p = faiscas[i]; p.t += dt; if (p.t > p.v) { faiscas.splice(i, 1); continue; } p.x += p.vx * dt; p.y += p.vy * dt; x.globalAlpha = 1 - p.t / p.v; x.fillStyle = tom > 1.5 ? '#ff4a34' : '#ffa04a'; x.beginPath(); x.arc(p.x * g.dpr, p.y * g.dpr, p.r * g.dpr, 0, 7); x.fill(); }
    desenharManto(t);
    if (solta || !calmo && (n || caudas.length || faiscas.length || forca > .01)) requestAnimationFrame(quadro); else ligado = false;   // parado, não gasta bateria
  }
  function acordar() { if (!ligado) { ligado = true; antes = performance.now(); requestAnimationFrame(quadro); } }
  return {
    medir() { medir(); acordar(); }, acordar,
    /* l: .linha e c: .lugar da mesa recém-desenhada; sem c, a carta saiu de campo e as caudas se apagam ali mesmo. */
    prender(l, c, ehMeu, q, quieto) {
      linha = l; lugar = c; meu = ehMeu; solta = false; if (c) { c.append(manto); medir(); } else { manto.remove(); if (g) colocar(false); }
      if (quieto !== calmo) { calmo = quieto; mudar(q); } else if (q !== n) mudar(q); else acordar();
    },
    soltar() { tela.remove(); manto.remove(); linha = lugar = null; }
  };
}

/* ---------- ligação com a mesa ---------- */
const ativas = new Map(); let ultima = null;
/* Chamada por js/efeitos.js a cada redesenho. T: as ferramentas da tela; calmo: "Reduzir efeitos". */
function mesa(T, calmo) {
  ultima = [T, calmo]; const G = T.M && T.M.G; if (!arte || !G) return; const vistos = new Set();
  G.j.forEach((P, p) => P.frente.forEach((n, s) => {
    if (!n || n.id !== NARUTO || !n.caudas) return; const c = T.lugar(p, s), l = c && c.closest('.linha'); if (!l) return;
    vistos.add(n.uid); let a = ativas.get(n.uid); if (!a) ativas.set(n.uid, a = { tela: criar(), caudas: 0 });
    const ganhou = n.caudas > a.caudas && a.caudas; a.caudas = n.caudas; a.p = p; a.s = s;
    c.classList.add('comCaudas'); c.classList.toggle('oitoCaudas', n.caudas === 8); a.tela.prender(l, c, p === T.eu, n.caudas, calmo);
    if (ganhou && !calmo) c.querySelector('.carta').animate([{ transform: 'none', filter: 'none' }, { transform: 'scale(1.09)', filter: 'brightness(1.5)' }, { transform: 'none', filter: 'none' }], { duration: 420, easing: 'ease-out' });
  }));
  for (const [uid, a] of ativas) if (!vistos.has(uid)) {         // caiu: apaga as caudas no lugar em que estava
    if (a.fim === undefined) { a.fim = true; setTimeout(() => { a.tela.soltar(); ativas.delete(uid); }, 450); }
    const l = document.querySelector(`#mesa .terreno.${a.p === T.eu ? 'meu' : 'dele'} .linha`); if (calmo || !l) a.tela.soltar(); else a.tela.prender(l, null, a.p === T.eu, 0, calmo);
  }
}
function acompanhar() { for (const a of ativas.values()) a.tela.acordar(); }   // uma carta vai se mexer
function limpar() { for (const a of ativas.values()) a.tela.soltar(); ativas.clear(); ultima = null; }
addEventListener('resize', () => { for (const a of ativas.values()) if (a.fim === undefined) a.tela.medir(); });
Promise.all(IMAGENS.map(f => { const i = new Image(); i.src = `imagens/efeitos/${f}.webp`; return i.decode().then(() => i); }))
  .then(l => { pintar(l); if (ultima) mesa(...ultima); }).catch(() => { /* fica a aura comum */ });
return { mesa, acompanhar, limpar, get pronta() { return !!arte; } };
})();
