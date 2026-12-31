/* Cortador de folhas de quadros do editor: divide a folha em caixas, tira o fundo, centra os desenhos e monta a folha pronta que
 * js/folha-animada.js toca. Aqui só há conta e imagem; as telas estão em js/editor.js.
 * Um corte é { fonte, col, lin, mx, my, gx, gy, apara, caixas: { quadro: [x, y, w, h] }, fundo, cor, tol, suave, centro, ordem: [{ f, ms, dx, dy }],
 * bate, onde, tam, dx, dy, gira, luz, fundir }: medidas em pixels da folha; ordem é a linha do tempo, com o quadro f da folha em cada ponto. */
window.RECORTE = (() => {
'use strict';
const MAX = { grade: 12, ordem: 48, lado: 384 };
/* As folhas do jogo que são grades iguais: [arquivo, nome, colunas, linhas]. O fundo delas já é transparente. */
const DO_JOGO = [['chidori', 'Chidori', 4, 4], ['caixao-de-areia', 'Caixão de Areia', 4, 4], ['atracao', 'Atração', 4, 4], ['hiraishin', 'Hiraishin', 4, 3], ['genjutsu', 'Genjutsu', 5, 3], ['jashin-caveira', 'Caveira de Jashin', 4, 4], ['jiongu-mascaras', 'Máscaras do Jiongu', 4, 4], ['papel-explosao', 'Explosão de papel', 4, 4], ['relampago-amarelo', 'Relâmpago Amarelo', 4, 3], ['sasori-nucleo', 'Núcleo do Sasori', 4, 4], ['fumaca', 'Fumaça', 8, 4], ['laminas-do-karasu', 'Lâminas do Karasu', 4, 4]];
const tela = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
const pincel = c => c.getContext('2d', { willReadFrequently: true });
const lerCor = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), escreverCor = c => '#' + c.map(x => Math.round(x).toString(16).padStart(2, '0')).join('');
const novo = (fonte, col = 4, lin = 4) => ({ fonte, col, lin, mx: 0, my: 0, gx: 0, gy: 0, apara: 0, caixas: {}, fundo: 'nada', cor: '#000000', tol: 40, suave: 40, centro: 'nada', ordem: emOrdem(col * lin, 70), bate: Math.floor(col * lin / 2), onde: 'alvo', tam: 2.2, dx: 0, dy: 0, gira: false, luz: false, fundir: true });
const emOrdem = (n, ms) => Array.from({ length: Math.min(n, MAX.ordem) }, (_, f) => ({ f, ms, dx: 0, dy: 0 }));

const abrir = url => new Promise((ok, erro) => { const i = new Image(); i.onload = () => i.naturalWidth ? ok(i) : erro(new Error('vazia')); i.onerror = () => erro(new Error('imagem')); i.src = url; });
/* Folha muito grande não cabe na memória do celular: guarda no máximo 3072 px de lado. */
async function deArquivo(arq) {
  if (!/^image\/(png|jpe?g|webp|gif|avif|bmp)$/.test(arq.type)) throw new Error('tipo');
  const url = URL.createObjectURL(arq);
  try { const i = await abrir(url), e = Math.min(1, 3072 / Math.max(i.naturalWidth, i.naturalHeight)), c = tela(i.naturalWidth * e, i.naturalHeight * e); pincel(c).drawImage(i, 0, 0, c.width, c.height); const w = c.toDataURL('image/webp', .92); return w.startsWith('data:image/webp') ? w : c.toDataURL('image/png'); }
  finally { URL.revokeObjectURL(url); }
}

/* ---------- caixas ---------- */
function caixa(A, i, W, H) {
  if (A.caixas[i]) return A.caixas[i];
  const w = (W - 2 * A.mx - (A.col - 1) * A.gx) / A.col, h = (H - 2 * A.my - (A.lin - 1) * A.gy) / A.lin, c = i % A.col, l = Math.floor(i / A.col), a = Math.min(A.apara, w / 3, h / 3);
  return [A.mx + c * (w + A.gx) + a, A.my + l * (h + A.gy) + a, Math.max(4, w - 2 * a), Math.max(4, h - 2 * a)];
}

/* ---------- fundo e grade achados sozinhos ---------- */
function amostra(img) { const e = 384 / Math.max(img.naturalWidth || img.width, img.naturalHeight || img.height), c = tela((img.naturalWidth || img.width) * e, (img.naturalHeight || img.height) * e), x = pincel(c); x.drawImage(img, 0, 0, c.width, c.height); return x.getImageData(0, 0, c.width, c.height); }
function acharFundo(d) {
  const { width: w, height: h, data: p } = d, l = []; let vazio = 0;
  const pega = (x, y) => { const i = (y * w + x) * 4; if (p[i + 3] < 20) vazio++; else l.push([p[i], p[i + 1], p[i + 2]]); };
  for (let k = 0; k < 60; k++) { const x = Math.floor(k / 60 * w), y = Math.floor(k / 60 * h); pega(x, 1); pega(x, h - 2); pega(1, y); pega(w - 2, y); }
  if (vazio > 120 || !l.length) return { fundo: 'nada', cor: '#000000' };
  const meio = i => l.map(c => c[i]).sort((a, b) => a - b)[l.length >> 1], cor = [0, 1, 2].map(meio), escuro = Math.max(...cor) < 26;
  return { fundo: escuro ? 'preto' : 'cor', cor: escreverCor(cor) };
}
/* Uma grade boa corta por linhas vazias. Entre as que servem, a de mais quadros. */
function acharGrade(d, f) {
  const { width: w, height: h, data: p } = d, cor = lerCor(f.cor), X = new Float64Array(w), Y = new Float64Array(h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = (y * w + x) * 4, v = f.fundo === 'nada' ? p[i + 3] : Math.max(Math.abs(p[i] - cor[0]), Math.abs(p[i + 1] - cor[1]), Math.abs(p[i + 2] - cor[2])); if (v > 34) { X[x]++; Y[y]++; } }
  const melhor = P => {
    const media = P.reduce((a, b) => a + b, 0) / P.length || 1, folga = Math.max(1, Math.round(P.length * .012));
    for (let n = 8; n > 1; n--) { let ruim = 0; for (let k = 1; k < n; k++) { const c = Math.round(k * P.length / n); let m = Infinity; for (let j = -folga; j <= folga; j++) m = Math.min(m, P[c + j]); ruim = Math.max(ruim, m / media); } if (ruim < .1) return n; }
    return 0;
  };
  return [melhor(X), melhor(Y)];
}
function sozinho(img) { const d = amostra(img), f = acharFundo(d), [c, l] = acharGrade(d, f); return Object.assign(f, { col: c || 4, lin: l || 4, achou: !!(c && l) }); }

/* ---------- um quadro sem fundo ---------- */
function tirar(d, A) {
  const p = d.data;
  if (A.fundo === 'preto') for (let i = 0; i < p.length; i += 4) {       // o brilho vira opacidade: serve para luz, fogo e raio em fundo preto
    const m = Math.max(p[i], p[i + 1], p[i + 2]), corte = A.tol * .35, a = Math.max(0, Math.min(1, (m - corte) / (255 - corte) * (1 + A.suave / 60)));
    if (a <= 0) { p[i + 3] = 0; continue; } const e = Math.min(255 / m, 1 / a); p[i] = Math.min(255, p[i] * e); p[i + 1] = Math.min(255, p[i + 1] * e); p[i + 2] = Math.min(255, p[i + 2] * e); p[i + 3] *= a;
  } else if (A.fundo === 'cor') { const c = lerCor(A.cor), v = c.indexOf(Math.max(...c)), [o1, o2] = [0, 1, 2].filter(k => k !== v), viva = c[v] - Math.max(c[o1], c[o2]) > 60, perto = A.tol + A.suave * 2.5; for (let i = 0; i < p.length; i += 4) {
    const dist = Math.hypot(p[i] - c[0], p[i + 1] - c[1], p[i + 2] - c[2]), a = Math.max(0, Math.min(1, (dist - A.tol) / Math.max(1, A.suave)));
    if (a <= 0) { p[i + 3] = 0; continue; } if (a < 1) for (let k = 0; k < 3; k++) p[i + k] = Math.max(0, Math.min(255, (p[i + k] - (1 - a) * c[k]) / a)); p[i + 3] *= a;   // tira da borda a cor do fundo
    if (viva && dist < perto) p[i + v] = Math.min(p[i + v], Math.max(p[i + o1], p[i + o2]));   // e o reflexo que ela deixa no desenho
  } }
  return d;
}
/* Desenha o quadro f da folha numa tela W × H, na escala e, já sem fundo e centrado. */
function quadro(img, A, f, W, H, e) {
  const [x, y, w, h] = caixa(A, f, img.naturalWidth, img.naturalHeight), t = tela(w * e, h * e), p = pincel(t), r = tela(W, H); p.imageSmoothingQuality = 'high';
  p.drawImage(img, x, y, w, h, 0, 0, t.width, t.height);
  let sx = 0, sy = 0;
  if (A.fundo !== 'nada' || A.centro !== 'nada') {
    const d = tirar(p.getImageData(0, 0, t.width, t.height), A); p.putImageData(d, 0, 0);
    if (A.centro !== 'nada') { let s = 0, mx = 0, my = 0, chao = 0; for (let j = 0; j < t.height; j += 2) for (let i = 0; i < t.width; i += 2) { const a = d.data[(j * t.width + i) * 4 + 3]; if (a > 40) { s += a; mx += a * i; my += a * j; chao = j; } } if (s) { sx = t.width / 2 - mx / s; sy = A.centro === 'chao' ? t.height * .94 - chao : t.height / 2 - my / s; } }
  }
  r.getContext('2d').drawImage(t, (W - t.width) / 2 + sx, (H - t.height) / 2 + sy); return r;
}
/* A animação pronta para js/folha-animada.js. */
function assar(A, img) {
  const usados = [...new Set(A.ordem.map(o => o.f))], cx = usados.map(f => caixa(A, f, img.naturalWidth, img.naturalHeight)), W = Math.max(...cx.map(c => c[2])), H = Math.max(...cx.map(c => c[3]));
  const e = Math.min(1, MAX.lado / Math.max(W, H)), cw = Math.max(2, Math.round(W * e)), ch = Math.max(2, Math.round(H * e)), col = Math.ceil(Math.sqrt(A.ordem.length)), folha = tela(cw * col, ch * Math.ceil(A.ordem.length / col)), x = folha.getContext('2d'), feitos = new Map(usados.map(f => [f, quadro(img, A, f, cw, ch, e)]));
  A.ordem.forEach((o, i) => { x.save(); x.beginPath(); x.rect(i % col * cw, Math.floor(i / col) * ch, cw, ch); x.clip(); x.drawImage(feitos.get(o.f), i % col * cw + o.dx * e, Math.floor(i / col) * ch + o.dy * e); x.restore(); });
  return { img: folha, cw, ch, col, seq: A.ordem.map(o => o.ms), bate: Math.min(A.bate, A.ordem.length - 1), onde: A.onde, tam: A.tam, dx: A.dx, dy: A.dy, gira: A.gira, luz: A.luz, fundir: A.fundir };
}

/* Só passa o que serve: o corte pode vir de um arquivo de fora. */
function limpar(b) {
  if (!b || typeof b !== 'object' || !b.fonte || typeof b.fonte !== 'object') return null;
  const n = (x, a, z, d) => { x = +x; return Number.isFinite(x) ? Math.max(a, Math.min(z, x)) : d; }, i = (...a) => Math.round(n(...a)), f = b.fonte;
  const fonte = DO_JOGO.some(j => j[0] === f.jogo) ? { jogo: f.jogo } : /^[a-z0-9-]{4,40}$/.test(f.folha) ? { folha: f.folha } : null; if (!fonte) return null;
  const A = novo(fonte, i(b.col, 1, MAX.grade, 4), i(b.lin, 1, MAX.grade, 4)), de = (v, l, d) => l.includes(v) ? v : d;
  for (const k of ['mx', 'my', 'gx', 'gy', 'apara']) A[k] = i(b[k], 0, 600, 0);
  for (const [k, c] of Object.entries(b.caixas || {})) if (/^\d{1,3}$/.test(k) && Array.isArray(c)) A.caixas[k] = [i(c[0], -300, 4000, 0), i(c[1], -300, 4000, 0), i(c[2], 4, 4000, 100), i(c[3], 4, 4000, 100)];
  A.fundo = de(b.fundo, ['nada', 'preto', 'cor'], 'nada'); A.cor = /^#[0-9a-f]{6}$/i.test(b.cor) ? b.cor : '#000000'; A.tol = i(b.tol, 0, 200, 40); A.suave = i(b.suave, 0, 200, 40); A.centro = de(b.centro, ['nada', 'meio', 'chao'], 'nada');
  const o = (Array.isArray(b.ordem) ? b.ordem : []).slice(0, MAX.ordem).filter(q => q && Number.isInteger(q.f) && q.f >= 0 && q.f < A.col * A.lin).map(q => ({ f: q.f, ms: i(q.ms, 20, 2000, 70), dx: i(q.dx, -800, 800, 0), dy: i(q.dy, -800, 800, 0) })); if (o.length) A.ordem = o;
  A.bate = i(b.bate, 0, A.ordem.length - 1, 0); A.onde = de(b.onde, ['alvo', 'projetil', 'dono', 'tela'], 'alvo'); A.tam = n(b.tam, .3, 12, 2.2); A.dx = n(b.dx, -3, 3, 0); A.dy = n(b.dy, -3, 3, 0); for (const k of ['gira', 'luz', 'fundir']) A[k] = !!b[k];
  return A;
}
return { MAX, DO_JOGO, novo, emOrdem, abrir, deArquivo, caixa, sozinho, quadro, assar, limpar };
})();
