/* Hologramas: o ninja sai da carta e paira sobre ela. Respira parado, avança no ataque (a carta fica no lugar), fecha a guarda quando é
   atacado e se apaga quando cai. Só visual: não lê nem muda regra nenhuma. Sem a folha, ou com "Reduzir efeitos", a carta age como antes.
   Folha: 4 × 4 quadros iguais, o ninja virado para a direita, os pés na mesma linha: parado, preparo, golpe e defesa, uma ação por fileira.
   O desenho fica dentro da .carta, entre a arte e os números, para não esconder custo, ataque, vida nem nome.
   A mesa é refeita a cada jogada, então cada holograma é guardado e preso de novo. */
window.HOLOGRAMAS = (function () {
'use strict';
/* alto: o quanto do quadro o ninja ocupa em pé; pe: a linha dos pés; os dois de 0 a 1. */
const FOLHAS = { 'fogo-naruto-uzumaki-jinchuriki-da-kyubi': { arquivo: 'holo-naruto-jinchuriki', alto: .74, pe: .955 } };
const COL = 4, TAM = .9, CHAO = .745;                            // altura do ninja parado e linha dos pés, em alturas de carta
const LUZ = '#7fe4ff', limita = (v, a, b) => Math.max(a, Math.min(b, v)), rnd = (a, b) => a + Math.random() * (b - a);
const prontas = new Map(), pedidas = new Set(), ativos = new Map(); let ultima = null;

/* Cada quadro ganha o contorno de luz uma vez só, ao carregar. */
function carregar(ids) {
  for (const id of ids) {
    const f = FOLHAS[id]; if (!f || pedidas.has(id)) continue; pedidas.add(id); const i = new Image(); i.src = `imagens/efeitos/${f.arquivo}.webp`;
    i.decode().then(() => {
      const q = i.naturalWidth / COL, l = []; for (let k = 0; k < COL * COL; k++) {
        const c = document.createElement('canvas'); c.width = c.height = q; const x = c.getContext('2d'), por = () => x.drawImage(i, k % COL * q, (k / COL | 0) * q, q, q, 0, 0, q, q);
        x.shadowColor = LUZ; x.shadowBlur = q * .03; por(); por(); x.shadowBlur = 0; por(); l.push(c);
      }
      prontas.set(id, Object.assign({ l, q }, f)); if (ultima) mesa(...ultima);
    }).catch(() => { /* fica a carta comum */ });
  }
}

/* Sequências: [quadro, ms]. O último quadro vale até a próxima ordem; volta: no fim, retorna ao repouso. */
const SEQ = {
  surge: [[0, 260], [1, 900], [2, 160], [0, 1]], preparo: [[4, 130], [5, 130], [6, 130], [7, 1]], salto: [[8, 90], [9, 1]], golpe: [[10, 1]], recua: [[11, 300], [0, 1]],
  guarda: [[12, 260], [13, 1]], sofre: [[14, 330], [13, 180], [15, 220]],
};
const quadroDe = (s, t) => { for (const [q, ms] of s) { if (t < ms) return q; t -= ms; } return s[s.length - 1][0]; };

function criar(id, meu) {
  const F = prontas.get(id), tela = document.createElement('canvas'), x = tela.getContext('2d'), luz = document.createElement('i');
  tela.className = 'holo'; luz.className = 'holoLuz'; tela.setAttribute('aria-hidden', 'true'); luz.setAttribute('aria-hidden', 'true');
  const h = { tela, modo: 'parado', t0: 0, vira: !meu, escondido: false, fim: false, g: null }; let calmo = false, ligado = false, antes = 0, falha = 0, proxima = performance.now() + rnd(1500, 4000), anim = null;

  h.ir = (modo, dura) => { h.modo = modo; h.t0 = performance.now(); h.ate = dura ? h.t0 + dura : 0; h.acordar(); };
  h.medir = () => {
    const w = h.carta.offsetWidth, a = h.carta.offsetHeight; if (!a) return; const D = a * TAM / F.alto, px = Math.round(Math.min(F.q, D * Math.min(2, devicePixelRatio || 1) * 1.5));
    h.g = { w, a, D, alto: a * TAM }; tela.style.cssText = `width:${D}px;height:${D}px;left:${(h.carta.clientWidth - D) / 2}px;top:${a * CHAO - D * F.pe - h.carta.clientTop}px;transform-origin:50% ${F.pe * 100}%`;
    if (tela.width !== px) tela.width = tela.height = px;
  };
  h.prender = (lugar, carta, quieto) => {
    h.lugar = lugar; h.carta = carta; lugar.classList.add('comHolo'); const i = carta.querySelector('.ilus'); if (i) i.after(luz, tela); else carta.prepend(luz, tela);
    lugar.classList.toggle('holoSolto', h.modo !== 'parado' && !quieto); luz.hidden = tela.hidden = h.escondido; calmo = quieto; if (calmo) { h.escondido = luz.hidden = tela.hidden = false; h.modo = 'parado'; parar(); } h.medir(); desenhar(performance.now()); h.acordar();
  };
  const parar = () => { tela.getAnimations().forEach(a => a.cancel()); };
  h.mexer = (quadros, o) => { const a = tela.animate(quadros, Object.assign({ fill: 'forwards' }, o)); anim = a; return Promise.race([a.finished.catch(() => {}), new Promise(r => setTimeout(r, o.duration + (o.delay || 0) + 120))]); };
  h.repousar = () => { h.modo = 'parado'; h.vira = !meu; parar(); if (h.lugar) h.lugar.classList.remove('holoSolto'); };
  h.soltar = () => { tela.remove(); luz.remove(); h.morto = true; };

  function desenhar(agora) {
    const P = tela.width, t = agora - h.t0, s = SEQ[h.modo]; x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1; x.clearRect(0, 0, P, P);
    const q = s ? quadroDe(s, t) : 0, parado = h.modo === 'parado', r = calmo ? 0 : Math.sin(agora / 620), img = F.l[q], E = P / F.q;
    if (agora > proxima && !calmo) { falha = agora + rnd(90, 190); proxima = agora + rnd(2600, 6500); }
    const treme = !calmo && (agora < falha || h.modo === 'sofre' && t < 260 || h.fim), sy = 1 + (parado ? r * .012 : 0), pe = F.pe * P, sobe = parado ? (calmo ? 0 : -Math.abs(Math.sin(agora / 1100)) * P * .012) : 0;
    const por = (y0, y1, dx) => { x.setTransform((h.vira ? -1 : 1) * (2 - sy), 0, 0, sy, P / 2 + (h.vira ? 1 : -1) * P / 2 * (2 - sy) + dx, pe * (1 - sy) + sobe); x.drawImage(img, 0, y0 * F.q, F.q, (y1 - y0) * F.q, 0, y0 * P, P, (y1 - y0) * P); };
    if (treme) { const N = 9, f = h.fim ? .09 : .035; for (let i = 0; i < N; i++) por(i / N, (i + 1) / N, Math.random() < .5 ? rnd(-f, f) * P : 0); } else por(0, 1, 0);
    /* só sobre o desenho: tom de luz e linhas que descem */
    x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-atop'; x.globalAlpha = h.modo === 'sofre' && t < 130 ? .6 : .07; x.fillStyle = LUZ; x.fillRect(0, 0, P, P);
    x.imageSmoothingQuality = 'high'; const passo = Math.max(3, P / 74), anda = calmo ? 0 : agora / 46 % passo; x.globalAlpha = .12; x.fillStyle = '#04385c'; for (let y = anda - passo; y < P; y += passo) x.fillRect(0, y, P, passo * .42);
    if (!calmo) { const y = agora / 1900 % 1.5 * P; x.globalAlpha = .24; x.fillStyle = '#dff8ff'; x.fillRect(0, y - P * .05, P, P * .05); }
    tela.style.opacity = calmo ? 1 : treme ? .8 : .96 + .03 * Math.sin(agora / 90);
  }
  function quadro(agora) {
    if (h.morto || !tela.isConnected || calmo) { ligado = false; return; }
    const t = performance.now(); if (h.ate && t > h.ate) { h.ate = 0; h.repousar(); }
    if (!h.escondido && (h.modo !== 'parado' || t - antes > 30)) { antes = t; desenhar(t); }     // parado, metade dos quadros basta
    requestAnimationFrame(quadro);
  }
  h.acordar = () => { if (!ligado && !calmo) { ligado = true; requestAnimationFrame(quadro); } };

  /* Cresce sem sair da tela: o quanto andar para caber, com o ninja e vezes maior. */
  const caber = e => { const r = h.lugar.getBoundingClientRect(), cx = r.left + r.width / 2, pe = r.top + h.g.a * CHAO, lado = h.g.alto * e * .4, topo = pe - h.g.alto * e; return { x: limita(cx, lado, innerWidth - lado) - cx, y: Math.max(0, 6 - topo) }; };
  h.surgir = espera => {
    h.escondido = luz.hidden = tela.hidden = true;
    setTimeout(() => {
      if (h.morto || h.fim) return; h.escondido = luz.hidden = tela.hidden = false; h.ir('surge', 1560); h.lugar.classList.add('holoSolto'); const e = 1.9, c = caber(e), T = (k, j, v) => `translate(${c.x * k}px,${c.y * k}px) scale(${j},${v})`;
      luz.animate([{ opacity: 0 }, { opacity: 1, filter: 'brightness(2)', offset: .25 }, { opacity: 1, filter: 'none' }], { duration: 900 });
      h.mexer([{ transform: T(0, .5, 0), opacity: 0, easing: 'cubic-bezier(.2,.9,.3,1.2)' }, { transform: T(1, e, e), opacity: 1, offset: .24 }, { transform: T(1, e * 1.03, e * 1.03), opacity: 1, offset: .74, easing: 'ease-in-out' }, { transform: T(0, 1, 1), opacity: 1 }], { duration: 1500 });
    }, espera);
  };
  h.defender = () => { const e = 1.35, c = caber(e); h.ir('guarda', 4500); h.lugar.classList.add('holoSolto'); h.escala = e; h.c = c; h.mexer([{ transform: 'none' }, { transform: `translate(${c.x}px,${c.y}px) scale(${e})` }], { duration: 220, easing: 'ease-out' }); };
  h.sofrer = () => {
    if (h.modo === 'ataque' || h.emAtaque || h.fim || h.escondido) return; const e = h.modo === 'guarda' ? h.escala : 1, c = h.modo === 'guarda' ? h.c : { x: 0, y: 0 }, r = (h.vira ? 1 : -1) * h.g.w * .2; h.ir('sofre', 740);
    h.mexer([{ transform: `translate(${c.x}px,${c.y}px) scale(${e})` }, { transform: `translate(${c.x + r}px,${c.y}px) scale(${e})`, offset: .14, easing: 'ease-out' }, { transform: `translate(${c.x + r * .8}px,${c.y}px) scale(${e})`, offset: .5, easing: 'ease-in-out' }, { transform: 'none' }], { duration: 720 });
  };
  /* Caiu: o holograma falha e se apaga onde estava. */
  h.cair = quieto => {
    const r = h.ultimo; luz.remove(); if (quieto || !r || !r.width || h.escondido) { h.soltar(); return; }
    h.fim = true; parar(); tela.style.cssText = `position:fixed;z-index:30;left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px`; document.body.append(tela); h.ir('sofre'); h.acordar();
    tela.animate([{ transform: 'none', filter: 'none' }, { transform: 'scale(1.06,.97)', filter: 'brightness(1.8)', offset: .3 }, { transform: 'scale(1.25,.5)', filter: 'brightness(2.4)', offset: .8 }, { transform: 'scale(1.5,0)', filter: 'brightness(3)' }], { duration: 620, easing: 'ease-in', fill: 'forwards' });
    setTimeout(h.soltar, 640);
  };
  return h;
}

/* ---------- ligação com a mesa ---------- */
const em = (p, s) => [...ativos.values()].find(h => h.p === p && h.s === s && !h.fim && !h.morto);
/* Chamada por js/efeitos.js a cada redesenho. T: as ferramentas da tela; calmo: "Reduzir efeitos". */
function mesa(T, calmo) {
  ultima = [T, calmo]; const G = T.G; if (!G) return; const vistos = new Set();
  G.j.forEach((P, p) => P.frente.forEach((n, s) => {
    if (!n || !FOLHAS[n.id]) return; if (!prontas.has(n.id)) { carregar([n.id]); return; }
    const l = T.lugar(p, s), c = l && l.querySelector('.carta'); if (!c) return; vistos.add(n.uid);
    let h = ativos.get(n.uid); if (!h) ativos.set(n.uid, h = criar(n.id, p === T.eu)); h.p = p; h.s = s; h.prender(l, c, calmo);
  }));
  for (const [uid, h] of ativos) if (!vistos.has(uid)) { ativos.delete(uid); h.cair(calmo); }
}
function guardar() { for (const h of ativos.values()) if (h.tela.isConnected) h.ultimo = h.tela.getBoundingClientRect(); }   // a mesa vai mudar
const entrar = (p, s, espera) => { const h = em(p, s); if (h) h.surgir(espera); };
const defender = (p, s) => { const h = em(p, s); if (h && !h.escondido) h.defender(); };
function contar(novos) { const l = new Set(); novos.forEach(e => { if (e.t === 'impacto' && typeof e.alvo === 'number') l.add(em(1 - e.p, e.alvo)); if (e.t === 'dano' && typeof e.slot === 'number') l.add(em(e.p, e.slot)); }); l.forEach(h => { if (h) h.sofrer(); }); }

/* O ataque. o: A e B, os centros de quem ataca e do alvo; bater(ponto) mostra o golpe e a mesa nova. O ninja pousa ao lado do alvo, virado para ele. */
const pode = (p, s) => { const h = em(p, s); return !!h && !h.escondido && !!h.g; };
async function atacar(o) {
  const h = em(o.p, o.s), { A, B } = o, e = 1.55, larg = h.g.alto * e, longe = Math.min(B.w, larg) * .5 + larg * .16; let lado = B.x >= A.x - 4 ? 1 : -1;
  if (B.x - lado * longe < larg * .3 || B.x - lado * longe > innerWidth - larg * .3) lado = -lado;
  const X = B.x - lado * longe - A.x, pes = B.y + Math.min(B.h * .5, larg * .5), Y = Math.max(larg + 4, pes) - (A.y + h.g.a * (CHAO - .5)), L = Math.hypot(X, Y) || 1, T = (x, y, k, r) => `translate(${x}px,${y}px) scale(${k}) rotate(${r || 0}deg)`;
  h.emAtaque = true; h.vira = lado < 0; h.lugar.classList.add('holoSolto');
  try {
    h.ir('preparo');
    await h.mexer([{ transform: T(0, 0, 1) }, { transform: T(0, -h.g.a * .08, e), offset: .55, easing: 'ease-out' }, { transform: T(-X / L * 16, -h.g.a * .08 - Y / L * 16, e, -lado * 5) }], { duration: 620, easing: 'ease-out' }); if (!o.vale()) return;
    h.ir('salto'); o.rastro(h.tela, 320);
    await h.mexer([{ transform: T(-X / L * 16, -h.g.a * .08 - Y / L * 16, e, -lado * 5) }, { transform: T(X * .55, Y * .55 - larg * .14, e * 1.06, lado * 6), offset: .6 }, { transform: T(X, Y, e, lado * 3) }], { duration: 300, easing: 'cubic-bezier(.6,0,.9,.6)' }); if (!o.vale()) return;
    h.ir('golpe'); const chegou = o.bater({ x: B.x - lado * B.w * .1, y: B.y });
    if (o.fim) { await chegou; return; }
    if (h.fim || h.morto) { await new Promise(r => setTimeout(r, 380)); return; }   // caiu no revide
    h.lugar.classList.add('holoSolto'); await h.mexer([{ transform: T(X, Y, e, lado * 3) }, { transform: T(X + lado * 7, Y, e, lado * 5) }], { duration: 230, easing: 'ease-out' }); if (!o.vale() || h.fim || h.morto) return;
    h.ir('recua'); await h.mexer([{ transform: T(X + lado * 7, Y, e, lado * 5) }, { transform: T(X * .45, Y * .45 - larg * .12, e * .9), offset: .5 }, { transform: T(0, 0, 1) }], { duration: 420, easing: 'ease-in-out' });
  } finally { h.emAtaque = false; if (!h.fim && !h.morto) h.repousar(); }
}
function limpar() { for (const h of ativos.values()) h.soltar(); ativos.clear(); ultima = null; }
addEventListener('resize', () => { for (const h of ativos.values()) if (h.carta && h.carta.isConnected) h.medir(); });
return { carregar, mesa, guardar, entrar, defender, contar, pode, atacar, limpar };
})();
