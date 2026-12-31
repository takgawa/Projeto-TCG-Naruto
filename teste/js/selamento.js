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
/* Com as duas folhas do dono: a (js/folha-animada.js), em que Danzō abre o peito, e a da esfera, de tamanho fixo e com dois impactos. Quem cresce
 * é o código, sempre do mesmo ponto e cada vez mais depressa, até cobrir as cartas do rival. Quando ela se fecha, elas viram poeira. rival são as
 * cartas destruídas; dele, a do Danzō; vazio, uma casa do rival, para quando não há cartas; copiar, o de js/efeitos.js. */
async daFolha(a, dele, rival, vazio, copiar) {
  if (document.hidden) return;
  const E = this.esfera, L = E.naturalWidth / 4, DISCO = .238, d = Math.min(1.5, devicePixelRatio || 1), W = innerWidth, H = innerHeight, c = document.createElement('canvas'), x = c.getContext('2d');   // DISCO: raio da esfera, em quadros
  c.width = W * d; c.height = H * d; c.style.cssText = `position:fixed;left:0;top:0;width:${W}px;height:${H}px;z-index:999;pointer-events:none`; document.body.append(c);
  const larg = (dele || vazio).offsetWidth, meio = r => ({ x: r.left + r.width / 2, y: r.top + r.height / 2 }), q0 = a.onde === 'dono' && dele ? meio(dele.getBoundingClientRect()) : { x: W / 2, y: H / 2 }, O = { x: q0.x + a.dx * larg, y: q0.y + a.dy * larg };
  const abre = 440, cresce = 1850, cheia = 180, fecha = 460, nasce = abre - 100, cobriu = nasce + cresce, volta = cobriu + cheia, some = volta + fecha;
  const longe = Math.max(...(rival.length ? rival : [vazio]).map(e => { const r = e.getBoundingClientRect(); return Math.hypot(Math.max(O.x - r.left, r.right - O.x), Math.max(O.y - r.top, r.bottom - O.y)); }));
  const R0 = larg * a.tam * .04, R1 = longe * 1.03, raio = t => t < cobriu ? R0 * Math.pow(R1 / R0, Math.max(0, (t - nasce) / cresce)) : t < volta ? R1 : R1 * (1 - Math.pow((t - volta) / fecha, 1.7));
  const golpes = [5, 11].map(q => nasce + q / 16 * cresce), pecas = [], esconder = [];
  const picar = l => {
    const e = l.querySelector('.carta') || l.firstElementChild || l, r = e.getBoundingClientRect(), k = e.querySelector('.n') && copiar(e), g = k ? k.img : Object.assign(document.createElement('canvas'), { width: 30, height: 42 }), q = g.getContext('2d', { willReadFrequently: true }); if (!r.width) return;
    if (!k) { q.fillStyle = '#2b3b3a'; q.fillRect(0, 0, 30, 42); q.fillStyle = '#b3352a'; q.beginPath(); q.arc(15, 21, 6, 0, 7); q.fill(); }   // carta virada
    const p = q.getImageData(0, 0, g.width, g.height).data, nx = 22, ny = Math.round(nx * r.height / r.width), w = r.width / nx, h = r.height / ny; esconder.push(e);
    for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) {
      const o = (Math.floor((j + .5) / ny * g.height) * g.width + Math.floor((i + .5) / nx * g.width)) * 4, px = r.left + (i + .5) * w, py = r.top + (j + .5) * h, solta = volta + fecha * Math.pow(Math.max(0, 1 - Math.hypot(px - O.x, py - O.y) / R1), 1 / 1.7);   // quando a borda da esfera passa por aqui
      pecas.push({ g, sx: i / nx * g.width, sy: j / ny * g.height, sw: g.width / nx, sh: g.height / ny, x: px, y: py, w: w + .6, h: h + .6, cor: [p[o], p[o + 1], p[o + 2]], sai: solta + 40 + Math.random() * 340, vida: 450 + Math.random() * 400, vx: (Math.random() - .35) * 60, vy: -15 - Math.random() * 55, s: Math.random() * 6 });
    }
  };
  rival.forEach(picar); if (dele) picar(dele);
  const dura = Math.max(some, ...pecas.map(p => p.sai + p.vida)) - 150, mesa = document.querySelector('#mesa');
  const esfera = (n, R, alfa) => { const s = R / DISCO; x.globalAlpha = alfa; x.drawImage(E, n % 4 * L, Math.floor(n / 4) * L, L, L, O.x - s / 2, O.y - s / 2, s, s); };
  const tremer = f => { if (mesa.animate) mesa.animate([[0, 0], [-1, .7], [.9, -.8], [-.6, -.5], [.5, .6], [-.2, .2], [0, 0]].map(([i, j]) => ({ transform: `translate(${i * f}px,${j * f}px)` })), 380); if (navigator.vibrate) try { navigator.vibrate(f * 4); } catch (e) { /* sem vibração */ } };
  await new Promise(ok => {
    let t0 = null, acabou = false, bateu = 0; const sair = () => { if (acabou) return; acabou = true; c.remove(); ok(); }; setTimeout(sair, dura + 800);
    const quadro = agora => {
      if (acabou) return; if (t0 === null) t0 = agora; const t = agora - t0; if (t >= dura) return sair();
      x.setTransform(d, 0, 0, d, 0, 0); x.globalAlpha = 1; x.clearRect(0, 0, W, H);
      while (bateu < 2 && t >= golpes[bateu]) tremer([7, 13][bateu++]);
      if (t >= cobriu) for (const e of esconder) e.style.visibility = 'hidden';
      if (t >= cobriu) for (const p of pecas) {
        if (t > p.sai + p.vida) continue;
        if (t < p.sai) { x.globalAlpha = 1; x.drawImage(p.g, p.sx, p.sy, p.sw, p.sh, p.x - p.w / 2, p.y - p.h / 2, p.w, p.h); continue; }      // ainda é carta
        const k = (t - p.sai) / p.vida, s = k * p.vida / 1000, m = Math.min(1, k * 2.2), z = 1 - k * .6;
        x.globalAlpha = 1 - k * k; x.fillStyle = `rgb(${p.cor.map((v, i) => Math.round(v + ([92, 80, 104][i] - v) * m)).join()})`;      // da cor da carta para cinza arroxeado
        x.fillRect(p.x + p.vx * s + Math.sin(p.s + s * 5) * 6 * k - p.w * z / 2, p.y + p.vy * s + 26 * s * s - p.h * z / 2, p.w * z, p.h * z);
      }
      const R = raio(t), alto = larg * a.tam * .5; x.globalAlpha = 1;
      if (R < alto * 1.15 && t < cobriu) FOLHA_ANIMADA.desenhar(x, Object.assign({}, a, { seq: [abre / 4, abre / 4, abre / 4, 1e6], onde: 'tela', gira: false, dx: 0, dy: 0 }), t, O, { x: O.x, y: O.y, w: larg });      // Danzō, até a esfera passar dele
      if (t >= nasce && t < some) {
        const v = t < cobriu ? (t - nasce) / cresce * 16 : 15, n = Math.min(15, Math.floor(v)), f = v - n, golpe = n === 5 || n === 11, pulo = golpe ? 1 + .1 * Math.sin(Math.min(1, f) * Math.PI) : 1, une = golpe || n === 4 || n === 10 || n > 14 ? 0 : Math.max(0, (f - .55) / .45);
        esfera(n, R * pulo, 1); if (une) esfera(n + 1, R, une * une * (3 - 2 * une));
        if (n < 11 && !golpe || n > 12) { x.globalAlpha = 1; x.strokeStyle = '#1d0b2e'; x.lineWidth = Math.max(1, R * .022); x.beginPath(); x.arc(O.x, O.y, R * 1.008, 0, 7); x.stroke(); }      // contorno sempre nítido, por maior que ela fique
        if (golpe && f < .5) { x.globalAlpha = (n === 5 ? .28 : .5) * (1 - f * 2); x.fillStyle = '#efe3ff'; x.fillRect(0, 0, W, H); }
      }
      requestAnimationFrame(quadro);
    };
    requestAnimationFrame(quadro);
  });
} };
SELAMENTO.esfera = new Image(); SELAMENTO.esfera.src = 'imagens/efeitos/selamento-esfera.webp?v=1';
