/* Selamento dos Quatro Símbolos Reverso: só animação. Quem destrói as cartas é o motor. */
window.SELAMENTO = { nome: 'Selamento dos Quatro Símbolos Reverso', tocar(origem, alvos) {
  if (!origem || document.hidden || localStorage.getItem('efeitos') === 'reduzidos' || matchMedia('(prefers-reduced-motion:reduce)').matches) return Promise.resolve();
  const c = document.createElement('canvas'), x = c.getContext('2d'), d = Math.min(1.5, devicePixelRatio || 1), W = innerWidth, H = innerHeight;
  c.width = W * d; c.height = H * d; c.style.cssText = `position:fixed;left:0;top:0;width:${W}px;height:${H}px;z-index:999;pointer-events:none`; document.body.append(c);
  const o = origem.getBoundingClientRect(), cx = o.left + o.width / 2, cy = o.top + o.height * .42, R = o.width * .28;
  const cacos = alvos.filter(Boolean).flatMap(el => { const r = el.getBoundingClientRect(); return Array.from({ length: 40 }, () => [r.left + Math.random() * r.width, r.top + Math.random() * r.height, Math.random()]); });
  const selo = (r, p, rot) => {
    x.strokeStyle = x.fillStyle = '#050508'; x.lineCap = 'round';
    for (const [k, e] of [[1, .13], [.55, .09]]) { x.lineWidth = r * e; x.beginPath(); x.arc(cx, cy, r * k, rot, rot + 6.283 * Math.min(1, p * 1.6)); x.stroke(); }
    for (let i = 0; i < 4; i++) {
      const a = rot + .785 + i * 1.571, L = r * (1 + 1.3 * Math.max(0, p - .4) / .6) * Math.min(1, p * 1.5), px = Math.cos(a), py = Math.sin(a);
      x.lineWidth = r * .15; x.beginPath(); x.moveTo(cx + px * r * .55, cy + py * r * .55); x.lineTo(cx + px * L, cy + py * L); x.stroke();
      for (const j of [1.15, 1.5, 1.9]) if (L > r * j) { x.beginPath(); x.moveTo(cx + px * r * j + py * r * .28, cy + py * r * j - px * r * .28); x.lineTo(cx + px * r * j - py * r * .28, cy + py * r * j + px * r * .28); x.stroke(); }
    }
  };
  return new Promise(fim => {
    let t0 = null, acabou = false, sumiu = false; const sair = () => { if (acabou) return; acabou = true; c.remove(); fim(); };
    setTimeout(sair, 4600);
    const quadro = agora => {
      if (acabou) return; if (t0 === null) t0 = agora; const t = (agora - t0) / 1000; if (t > 4.2) return sair();
      x.setTransform(d, 0, 0, d, 0, 0); x.clearRect(0, 0, W, H);
      const treme = t > 1.6 && t < 2.9; if (treme) x.translate(Math.random() * 8 - 4, Math.random() * 8 - 4);
      if (t < 2.9) selo(R, Math.min(1, t / 1.4), t * .45);
      if (t > 1.6 && t < 3.1) {
        const r = R * .5 + Math.hypot(W, H) * Math.min(1, (t - 1.6) / 1.3) ** 3;
        x.fillStyle = '#040308f2'; x.strokeStyle = '#783ca0'; x.lineWidth = 5; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fill(); x.stroke();
        selo(Math.min(r * .45, R * 2.2), 1, t * 1.6);
      }
      if (t > 2.9) {
        if (cacos.length && !sumiu) { sumiu = true; alvos.concat(origem).forEach(el => { if (el) el.style.visibility = 'hidden'; }); }   // a mesa é redesenhada logo depois
        const q = t - 2.9; x.fillStyle = `rgba(255,255,255,${Math.max(0, .85 - q * 3)})`; x.fillRect(-9, -9, W + 18, H + 18);
        for (const [a, b, s] of cacos) { x.fillStyle = `rgba(${s > .5 ? '190,90,80' : '90,90,110'},${Math.max(0, 1 - q / 1.3)})`; x.fillRect(a + (a - cx) * q * .35, b + (b - cy) * q * .25 - 60 * s * q, 7 * s + 1, 7 * s + 1); }
        x.fillStyle = '#f3eddd'; x.font = `700 ${Math.min(26, W / 17)}px system-ui,sans-serif`; x.textAlign = 'center'; x.globalAlpha = Math.max(0, Math.min(1, (q - .3) * 3));
        x.fillText('Selamento dos Quatro Símbolos Reverso', W / 2, H * .5); x.globalAlpha = 1;
      }
      requestAnimationFrame(quadro);
    };
    requestAnimationFrame(quadro);
  });
},
/* Com a folha feita no editor (a, de js/folha-animada.js): Danzō surge onde a pessoa escolheu, a esfera cresce até cobrir as cartas do rival e,
 * quando se fecha, elas viram poeira. rival são as cartas destruídas; dele, a do Danzō; vazio, o lado do rival, para quando não há cartas; copiar, o de js/efeitos.js. */
async daFolha(a, dele, rival, vazio, copiar) {
  if (document.hidden) return Promise.resolve();
  const d = Math.min(1.5, devicePixelRatio || 1), W = innerWidth, H = innerHeight, c = document.createElement('canvas'), x = c.getContext('2d');
  c.width = W * d; c.height = H * d; c.style.cssText = `position:fixed;left:0;top:0;width:${W}px;height:${H}px;z-index:999;pointer-events:none`; document.body.append(c);
  const n = a.seq.length, cheio = Math.round(n * .625), seq = a.seq.map((m, i) => i === cheio || i === cheio - 1 ? 300 : Math.max(110, m)), ate = i => seq.slice(0, i).reduce((s, m) => s + m, 0), fim = ate(n);
  const cresce = ate(cheio - 2), cobriu = ate(cheio), fecha = ate(cheio + 1), larg = (dele || rival[0] || vazio).offsetWidth, suave = k => (k = Math.max(0, Math.min(1, k)), k * k * (3 - 2 * k));
  const rs = (rival.length ? rival : [vazio]).map(e => e.getBoundingClientRect()), x0 = Math.min(...rs.map(r => r.left)), x1 = Math.max(...rs.map(r => r.right)), y0 = Math.min(...rs.map(r => r.top)), y1 = Math.max(...rs.map(r => r.bottom));
  const origem = dele && a.onde === 'dono' ? dele.getBoundingClientRect() : { left: 0, top: 0, width: W, height: H }, O = { x: origem.left + origem.width / 2, y: origem.top + origem.height / 2 }, F = { x: (x0 + x1) / 2, y: (y0 + y1) / 2 };
  const raio = Math.max(larg * a.tam * .39, Math.hypot(x1 - x0, y1 - y0) / 2 * 1.04), tamF = raio / .39 / larg;             // a esfera cheia ocupa 78% do quadro
  const pecas = [], esconder = [];
  const picar = (l, desde, espalha) => {
    const e = l.querySelector('.carta') || l.firstElementChild || l, r = e.getBoundingClientRect(), k = e.querySelector('.n') && copiar(e), g = k ? k.img : Object.assign(document.createElement('canvas'), { width: 30, height: 42 }), q = g.getContext('2d', { willReadFrequently: true }); if (!r.width) return;
    if (!k) { q.fillStyle = '#2b3b3a'; q.fillRect(0, 0, 30, 42); q.fillStyle = '#b3352a'; q.beginPath(); q.arc(15, 21, 6, 0, 7); q.fill(); }   // carta virada
    const p = q.getImageData(0, 0, g.width, g.height).data, nx = 22, ny = Math.round(nx * r.height / r.width), w = r.width / nx, h = r.height / ny; esconder.push([e, desde]);
    for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) {
      const o = (Math.floor((j + .5) / ny * g.height) * g.width + Math.floor((i + .5) / nx * g.width)) * 4, px = r.left + (i + .5) * w, py = r.top + (j + .5) * h, borda = Math.min(1, Math.hypot(px - F.x, py - F.y) / raio);
      pecas.push({ g, sx: i / nx * g.width, sy: j / ny * g.height, sw: g.width / nx, sh: g.height / ny, x: px, y: py, w: w + .6, h: h + .6, cor: [p[o], p[o + 1], p[o + 2]], desde, sai: desde + (espalha ? 0 : fecha - cobriu + (1 - borda) * 380) + Math.random() * 420, vida: 550 + Math.random() * 500, vx: (Math.random() - .35) * 60, vy: -15 - Math.random() * 55, s: Math.random() * 6 });
    }
  };
  rival.forEach(l => picar(l, cobriu, false)); if (dele) picar(dele, cresce, true);
  const dura = Math.max(fim, ...pecas.map(p => p.sai + p.vida)) - 150;
  return new Promise(ok => {
    let t0 = null, acabou = false; const sair = () => { if (acabou) return; acabou = true; c.remove(); ok(); }; setTimeout(sair, dura + 600);
    const quadro = agora => {
      if (acabou) return; if (t0 === null) t0 = agora; const t = agora - t0; if (t >= dura) return sair();
      x.setTransform(d, 0, 0, d, 0, 0); x.clearRect(0, 0, W, H);
      for (const [e, q] of esconder) if (t >= q) e.style.visibility = 'hidden';
      for (const p of pecas) {
        if (t < p.desde || t > p.sai + p.vida) continue;
        if (t < p.sai) { x.globalAlpha = 1; x.drawImage(p.g, p.sx, p.sy, p.sw, p.sh, p.x - p.w / 2, p.y - p.h / 2, p.w, p.h); continue; }      // ainda é carta
        const k = Math.max(0, (t - p.sai) / p.vida), s = k * p.vida / 1000, m = Math.min(1, k * 2.2), z = 1 - k * .6;
        x.globalAlpha = 1 - k * k; x.fillStyle = `rgb(${p.cor.map((v, i) => Math.round(v + ([92, 80, 104][i] - v) * m)).join()})`;      // da cor da carta para cinza arroxeado
        x.fillRect(p.x + p.vx * s + Math.sin(p.s + s * 5) * 6 * k - p.w * z / 2, p.y + p.vy * s + 26 * s * s - p.h * z / 2, p.w * z, p.h * z);
      }
      x.globalAlpha = 1;
      if (t < fim) { const k = suave((t - cresce) / (cobriu - cresce)); FOLHA_ANIMADA.desenhar(x, Object.assign({}, a, { seq, onde: 'tela', gira: false, tam: a.tam + (tamF - a.tam) * k, dx: a.dx * (1 - k), dy: a.dy * (1 - k) }), t, O, { x: O.x + (F.x - O.x) * k, y: O.y + (F.y - O.y) * k, w: larg }); }
      requestAnimationFrame(quadro);
    };
    requestAnimationFrame(quadro);
  });
} };
