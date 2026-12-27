/* Shinra Tensei do Pain: a luz se junta nele, estoura, e a onda cresce até varrer o campo rival. Cada carta recua, treme e mostra o dano
   quando a borda da onda passa por ela, então a mesa já mudou, mas o número e a derrota esperam a vez. Só visual: não muda regra nenhuma.
   Folhas: imagens/efeitos/shinra-tensei-carga.webp (quadros 1 a 6, células de 512) e -onda.webp (riscos, e o anel se partindo em três
   passos, células de 1024, todos com o anel no mesmo raio). A borda da onda é traçada aqui, para ficar fina e nítida em qualquer tamanho.
   Sem as folhas, o jutsu usa o efeito comum. */
window.SHINRA_TENSEI = (() => {
'use strict';
const CARGA = 512, ONDA = 1024, RAIO = .36 * ONDA, RAIO_5 = 77, RAIO_6 = 113;   // nas folhas: lado das células e raio do anel nos quadros 5 e 6
/* Ritmo, em ms: junta a luz, comprime, e a onda cresce e se parte. */
const T_JUNTA = 620, T_COMPRIME = 130, T_ONDA = 980, ESTOURO = T_JUNTA + T_COMPRIME, TOTAL = ESTOURO + T_ONDA;
const PARTE = .6, RECUO = 640, QUEIMA = 420, SOMBRA = .5;      // em que parte do crescimento o anel se parte; quanto dura o recuo; quando a carta derrotada se desfaz; quanto a mesa escurece
const limita = v => Math.max(0, Math.min(1, v)), suave = k => k * k * (3 - 2 * k);
let carga = null, onda = null, atual = null;
addEventListener('load', () => setTimeout(() => {
  const abrir = n => { const i = new Image(); i.src = `imagens/efeitos/shinra-tensei-${n}.webp?v=1`; return i.decode().then(() => i); };
  Promise.all([abrir('carga'), abrir('onda')]).then(l => { [carga, onda] = l; }, () => { /* fica o efeito comum */ });
}, 1800));

/* O que espera a borda passar: { d: distância até o Pain, f: o que fazer }. Se a animação parar no meio, tudo acontece na hora. */
function soltarTudo(o) { if (o.fim) return; o.fim = true; o.chegou(); o.espera.splice(0).forEach(q => q.f()); if (atual === o) atual = null; }
const dist = (o, c) => Math.max(0, Math.hypot(c.x - o.A.x, c.y - o.A.y) - Math.min(c.w, c.h) * .5);

/* F: o pincel de js/efeitos.js; T: as ferramentas da tela; A: centro do Pain; p: quem usou; slots: os lugares rivais atingidos.
   A promessa termina quando a borda alcança a primeira carta, que é a hora de a mesa mudar. */
function lancar(F, T, A, p, slots) {
  if (atual) soltarTudo(atual);
  const { x, bola, solta, rnd } = F, minha = T.M, rival = 1 - p, alvos = slots.map(s => T.centro(T.lugar(rival, s))), h = A.h, perto = Math.min(1.5, Math.max(.8, h / 110));
  const o = atual = { A, p, rival, slots: new Set(slots), espera: [], raio: 0, fim: false, chegou: null }, livre = new Promise(r => { o.chegou = r; });
  const longe = Math.max(...alvos.map(c => Math.hypot(c.x - A.x, c.y - A.y))), cedo = Math.min(...alvos.map(c => dist(o, c))), R0 = h * .3, R1 = longe * 1.45 + h * .9;
  const lado = alvos[0].y < A.y ? -1 : 1, giro = rnd(0, 6.28);   // a onda abre por igual, mas perde força do lado de quem a lançou
  const quadro = (img, col, L, i, r, alfa, g, base) => { if (alfa <= .01) return; const w = L * r / base; x.save(); x.globalAlpha = Math.min(1, alfa); x.translate(A.x, A.y); x.rotate(g); x.drawImage(img, i % col * L, Math.floor(i / col) * L, L, L, -w / 2, -w / 2, w, w); x.restore(); };
  const luz = (r, alfa, cor) => { if (alfa <= .01) return; x.globalAlpha = Math.min(1, alfa); x.drawImage(bola(cor), A.x - r, A.y - r, r * 2, r * 2); };
  const anel = (r, larg, cor, alfa) => { if (alfa <= .01 || r <= 0) return; x.globalAlpha = Math.min(1, alfa); x.strokeStyle = cor; x.lineWidth = larg; x.beginPath(); x.arc(A.x, A.y, r, 0, 7); x.stroke(); };
  let estourou = false, u = 0;
  const puxao = slots.map(s => T.lugar(rival, s)).map((l, i) => { const c = alvos[i], d = Math.hypot(A.x - c.x, A.y - c.y) || 1; return l.animate([{ transform: 'none' }, { transform: `translate(${(A.x - c.x) / d * h * .07}px,${(A.y - c.y) / d * h * .07}px)` }], { duration: ESTOURO, easing: 'ease-in', fill: 'forwards' }); });   // antes de empurrar, puxa

  function juntar(ms) {                                        // quadros 1 a 4, um fundido no outro, com os riscos correndo para dentro
    const k = ms / T_JUNTA, q = Math.min(2.999, k * 3), i = Math.floor(q), f = suave(q - i), r = h * .8;
    luz(h * (.35 + .55 * k), .5 * k, '#7a5cff');
    quadro(carga, 3, CARGA, i, r * (1.18 - .3 * (q - i)), 1 - f * f, 0, 150); quadro(carga, 3, CARGA, i + 1, r * (1.42 - .24 * f), f, 0, 150);
    for (u += 1.4; u >= 1; u--) { const a = rnd(0, 6.28), d = rnd(1.1, 2.1) * h, v = rnd(.3, .42); solta({ x: A.x + Math.cos(a) * d, y: A.y + Math.sin(a) * d, vx: -Math.cos(a) * d / v, vy: -Math.sin(a) * d / v, vida: v, tam: rnd(1.5, 4) * perto, cor: rnd(0, 1) < .5 ? '#e4d8ff' : '#9fb4ff', luz: 1 }); }
  }
  function comprimir(k) { const e = 1 - .72 * k * k; luz(h * .9 * e, .8, '#8a6cff'); quadro(carga, 3, CARGA, 3, h * .95 * e, 1, k * .5, 150); luz(h * .24, .6 + .4 * k, '#ffffff'); }
  function crescer(k) {
    const cresce = 1 - Math.pow(1 - k, 1.75), R = o.raio = R0 + (R1 - R0) * cresce, partido = limita((k - PARTE) / (1 - PARTE)), inteiro = 1 - suave(limita(partido * 2.6)), some = 1 - limita((k - .86) / .14), g = giro + k * .22, larg = h * .062 * (1 - .35 * k);
    const nasce = 1 - limita(k / .16); if (nasce > 0) { quadro(carga, 3, CARGA, 4, R, nasce, 0, RAIO_5); }
    const seis = limita(k / .1) * (1 - limita((k - .14) / .16)); quadro(carga, 3, CARGA, 5, R, seis * .9, 0, RAIO_6);
    // ar dobrado: véu violeta atrás da borda, e ondas finas que a seguem
    if (inteiro > 0) {
      const v = x.createRadialGradient(A.x, A.y, R * .55, A.x, A.y, R); v.addColorStop(0, '#6a4fd000'); v.addColorStop(.7, '#7a62e030'); v.addColorStop(1, '#c9bcff70'); x.globalAlpha = inteiro * (1 - k * .4); x.fillStyle = v; x.beginPath(); x.arc(A.x, A.y, R, 0, 7); x.fill();
      anel(R * .9, larg * .28, '#cdbfff', .5 * inteiro); anel(R * .79, larg * .2, '#a9b8ff', .34 * inteiro);
      anel(R, larg * 4.6, '#6f52ff', .16 * inteiro); anel(R, larg * 2.6, '#9a84ff', .34 * inteiro); anel(R - larg * .25, larg * 1.35, '#c6b4ff', .95 * inteiro); anel(R + larg * .1, larg * .72, '#ffffff', inteiro);
    }
    // riscos, faíscas e pedras da folha; no fim, o anel se parte em pedaços
    const p1 = suave(limita(partido * 2.4)), p2 = suave(limita(partido * 2.4 - .9)), p3 = suave(limita(partido * 2.4 - 1.5));
    quadro(onda, 2, ONDA, 0, R, suave(limita((k - .06) / .14)) * (1 - p1), g, RAIO); quadro(onda, 2, ONDA, 1, R, p1 * (1 - p2), g, RAIO); quadro(onda, 2, ONDA, 2, R, p2 * (1 - p3) * some, g, RAIO); quadro(onda, 2, ONDA, 3, R, p3 * some, g, RAIO);
    // do lado de quem lançou, a onda passa mais fraca
    const f = x.createLinearGradient(0, A.y - lado * h * .35, 0, A.y - lado * h * 1.3); f.addColorStop(0, '#0000'); f.addColorStop(1, '#000000a8'); x.globalAlpha = 1; x.globalCompositeOperation = 'destination-out'; x.fillStyle = f; if (lado < 0) x.fillRect(0, A.y + h * .35, innerWidth, innerHeight); else x.fillRect(0, 0, innerWidth, A.y - h * .35);
    x.globalCompositeOperation = 'source-over'; luz(h * (.5 + 1.6 * k), 1 - limita(k / .22), '#ffffff');
    const t = 1 - limita(k / .13); if (t > 0) { x.globalAlpha = t * .55; x.fillStyle = '#ece6ff'; x.fillRect(0, 0, innerWidth, innerHeight); }
  }
  function estourar() {
    estourou = true; puxao.forEach(a => a.cancel()); if (navigator.vibrate) try { navigator.vibrate([30, 40, 90]); } catch (e) { /* aparelho sem vibração */ }
    const m = document.getElementById('mesa'), e = h * .085 * lado; if (m) m.animate([[0, 1], [e, 1.012], [-e * .45, 1], [e * .25, 1.003], [0, 1]].map(([y, s]) => ({ transform: `translateY(${y}px) scale(${s})` })), { duration: 460, easing: 'ease-out' });   // a mesa inteira leva o tranco
    for (let i = 0; i < 46; i++) { const a = rnd(0, 6.28), v = rnd(260, 720) * perto, pedra = i % 3 === 0; solta({ x: A.x + Math.cos(a) * h * .3, y: A.y + Math.sin(a) * h * .3, vx: Math.cos(a) * v, vy: Math.sin(a) * v, freio: 1.4, vida: rnd(.4, .85), tam: pedra ? rnd(2.5, 6) * perto : rnd(2, 5) * perto, cor: pedra ? '#8d8a99' : i % 3 === 1 ? '#efe8ff' : '#9c86ff', luz: pedra ? 0 : 1, forma: pedra ? 'caco' : 'bola', vg: rnd(-12, 12) }); }
  }
  const tarefa = F.correr(TOTAL, k0 => {
    if (T.M !== minha || o.fim) { puxao.forEach(a => a.cancel()); soltarTudo(o); return; }
    const ms = k0 * TOTAL; x.save();
    if (ms < T_JUNTA) juntar(ms); else if (ms < ESTOURO) comprimir((ms - T_JUNTA) / T_COMPRIME); else { if (!estourou) estourar(); crescer((ms - ESTOURO) / T_ONDA); }
    const s = SOMBRA * limita(ms / 400) * (1 - limita((ms - ESTOURO - T_ONDA * .35) / (T_ONDA * .55))); x.globalCompositeOperation = 'destination-over'; x.globalAlpha = 1; x.fillStyle = `rgba(9,6,20,${s})`; x.fillRect(0, 0, innerWidth, innerHeight); x.restore();
    if (o.raio >= cedo) o.chegou();
    for (let i = o.espera.length - 1; i >= 0; i--) if (o.raio >= o.espera[i].d) o.espera.splice(i, 1)[0].f();
  });
  tarefa.then(() => { puxao.forEach(a => a.cancel()); soltarTudo(o); });
  return livre;
}

/* O empurrão: para longe do Pain, com tremor, e de volta ao lugar. forca 1 é a carta atingida. */
function empurrar(o, e, c, forca) {
  const dx = c.x - o.A.x, dy = c.y - o.A.y, d = Math.hypot(dx, dy) || 1, r = c.h * .24 * forca, ux = dx / d, uy = dy / d, g = Math.max(-1, Math.min(1, ux * 1.6)) * 7 * forca, t = c.w * .035 * forca;
  const p = (k, tremor, escala) => ({ transform: `translate(${ux * r * k - uy * t * tremor}px,${uy * r * k + ux * t * tremor}px) rotate(${g * k + tremor * 1.6 * forca}deg) scale(${escala})` });
  return e.animate([{ transform: 'none' }, { ...p(1, 0, 1 - .05 * forca), offset: .13 }, { ...p(.96, 1, 1), offset: .2 }, { ...p(.9, -1, 1), offset: .27 }, { ...p(.82, .9, 1), offset: .34 }, { ...p(.72, -.8, 1), offset: .41 }, { ...p(.6, .5, 1), offset: .49 }, { ...p(.4, -.25, 1), offset: .6 }, { ...p(-.06, 0, 1), offset: .85 }, { transform: 'none' }], { duration: RECUO, easing: 'linear' });
}
function faiscas(F, o, c) {                                    // o que a borda arranca da carta
  const a = Math.atan2(c.y - o.A.y, c.x - o.A.x);
  for (let i = 0; i < 16; i++) { const b = a + F.rnd(-.8, .8), v = F.rnd(120, 460), pedra = i % 3 === 0; F.solta({ x: c.x + F.rnd(-.45, .45) * c.w, y: c.y + F.rnd(-.4, .4) * c.h, vx: Math.cos(b) * v, vy: Math.sin(b) * v, freio: 2.2, vida: F.rnd(.3, .65), tam: F.rnd(2, 5), cor: pedra ? '#8d8a99' : F.um(['#ffffff', '#d9ccff', '#9c86ff']), luz: pedra ? 0 : 1, forma: pedra ? 'caco' : 'bola', vg: F.rnd(-10, 10) }); }
}
/* A mesa acabou de mudar. saem: cópias das cartas derrotadas, { k, p, slot }; cada uma fica no lugar, é empurrada e só então se desfaz.
   Termina quando a última carta volta ao lugar. */
function chegar(F, T, saem) {
  const o = atual; if (!o || o.fim) return null; const minha = T.M, prontos = [];
  const esperar = (d, f) => { if (d <= o.raio) f(); else o.espera.push({ d, f }); };
  for (const s of o.slots) {
    const l = T.lugar(o.rival, s); if (!l) continue; const c = T.centro(l), m = saem.find(q => q.p === o.rival && q.slot === s); l.classList.add('esperaOnda');
    let copia = null; if (m) { copia = m.k.img; copia.className = 'copiaOnda'; copia.style.cssText = `left:${m.k.x - m.k.w / 2}px;top:${m.k.y - m.k.h / 2}px;width:${m.k.w}px;height:${m.k.h}px`; document.getElementById('efeitos').append(copia); }
    prontos.push(new Promise(fim => esperar(dist(o, c), () => {
      l.classList.remove('esperaOnda'); if (T.M !== minha || o.fim && !l.isConnected) { if (copia) copia.remove(); fim(); return; }
      faiscas(F, o, c);
      if (!copia) { l.style.zIndex = 5; const a = empurrar(o, l, c, 1); Promise.race([a.finished.catch(() => {}), T.pausa(RECUO + 120)]).then(() => { l.style.zIndex = ''; fim(); }); return; }
      const a = empurrar(o, copia, c, 1), n = l.querySelector('.num'), v = n && n.cloneNode(true);   // o número vai por cima da cópia, que cobre o lugar
      if (v) { v.style.cssText = `inset:auto;left:${c.x - c.w / 2}px;top:${c.y - c.h / 2}px;width:${c.w}px;height:${c.h}px;font-size:${getComputedStyle(n).fontSize}`; n.remove(); copia.after(v); T.pausa(900).then(() => v.remove()); }
      T.pausa(QUEIMA).then(() => { const r = copia.getBoundingClientRect(); a.cancel(); copia.remove(); if (T.M === minha) { m.k.x = r.left + r.width / 2; m.k.y = r.top + r.height / 2; m.cair(); } T.pausa(300).then(fim); });
    })));
  }
  // o resto do campo rival só balança: espaços vazios, cartas de trás e pilhas
  document.querySelectorAll(`#mesa .terreno.${o.rival === T.eu ? 'meu' : 'dele'} :is(.linha>:not(.esperaOnda):not(canvas),.tras>*,.zdeck,.zcem)`).forEach(e => { if (e.classList.contains('circuloChao')) return; const c = T.centro(e); if (c.w) esperar(dist(o, c), () => { if (e.isConnected && T.M === minha) empurrar(o, e, c, .4); }); });
  return Promise.all(prontos);
}
/* Outro efeito que também deve esperar a borda, como a barreira que se quebra. Devolve falso se a onda não vai passar por ali. */
function depoisDaBorda(p, slot, c, f) { const o = atual; if (!o || o.fim || p !== o.rival || !o.slots.has(slot)) return false; const d = dist(o, c); if (d <= o.raio) return false; o.espera.push({ d, f }); return true; }
function limpar() { if (atual) { atual.espera.length = 0; soltarTudo(atual); } document.querySelectorAll('.esperaOnda').forEach(l => l.classList.remove('esperaOnda')); document.querySelectorAll('.copiaOnda').forEach(e => e.remove()); }
const empurra = (p, slot) => !!atual && !atual.fim && p === atual.rival && atual.slots.has(slot);
return { lancar, chegar, depoisDaBorda, empurra, limpar, get pronta() { return !!(carga && onda); } };
})();
