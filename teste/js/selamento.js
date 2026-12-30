/* Selamento dos Quatro Símbolos Reverso: só animação. Quem destrói as cartas é o motor. */
window.SELAMENTO = { tocar(origem, alvos) {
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
} };
