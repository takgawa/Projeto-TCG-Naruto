/* Partida em vídeo, de dois jeitos.
 * Com os efeitos: grava a própria tela enquanto o replay roda sem botões. O navegador pede permissão, leva o tempo do vídeo e quase nenhum
 * celular deixa; nesses, só aparece o simples.
 * Simples: a mesa é HTML, que o navegador não transforma em vídeo sem gravar a tela. Por isso é desenhado à parte, em um canvas, a partir do mesmo roteiro do replay: mesa, cartas, vida, chakra e jogadas,
 * com animações simples. As animações próprias dos jutsus ficam só no replay.
 * O próprio navegador codifica (WebCodecs), mais rápido que o tempo real, e js/externo/mp4-muxer.js monta o .mp4. Nada sai do aparelho. */
window.VIDEO = function (T) {
'use strict';
const { C } = T, $ = s => document.querySelector(s), W = 1280, H = 720, FPS = 24, IMG = new Set(window.IMAGENS || []);
const PAIS = { fogo: '#c8372d', vento: '#b98424', chuva: '#6a70ad', neutra: '#64788a' }, FONTE = '"Roboto Condensed",Bahnschrift,"Avenir Next Condensed","Arial Narrow","Segoe UI",Roboto,sans-serif';
const COR = { fundo: '#152431', painel: '#152431e0', linha: '#4d626c', claro: '#f3eddd', suave: '#a9b9c0', ouro: '#e6b566', aceso: '#4a3626', borda: '#f3a63b' };
const suave = k => k < .5 ? 2 * k * k : 1 - (2 - 2 * k) ** 2 / 2, limita = v => Math.max(0, Math.min(1, v));

const NINJAS = new Set(MOTOR.D.cartas.filter(c => c.categoria === 'personagem').map(c => c.nome));   // invocar não pede faixa: a carta já aparece entrando

// ---------- foto do jogo depois de cada jogada ----------
function foto(M, mais) {
  const G = M.G;
  return { ativo: G.ativo, turno: G.turno, fase: G.fase, j: G.j.map((P, p) => ({ vida: Math.max(0, P.vida), ch: P.ch, maxCh: P.maxCh, reserva: P.reserva, moeda: P.moeda, deck: P.deck.length, cem: P.cemiterio.length, gedo: P.gedo, campo: P.campo && P.campo.id,
    mao: P.mao.map(c => { const f = M.face(p, c); return { id: c.id, nome: f.nome, custo: f.custo, ass: !!f.assinatura }; }), tras: P.tras.map(s => s && { id: s.id, virada: !!s.virada }),
    frente: P.frente.map(n => n && { uid: n.uid, id: n.id, atk: M.atk(n) + (mais && mais.get(n.uid) || 0), hp: n.hp, ferido: n.hp < M.maxHp(n), barreira: n.barreira, preso: !!(n.par || n.ilusao),
      marca: n.par ? 'Paralisado' : n.ilusao ? 'Em ilusão' : n.caudas ? `${n.caudas}/9 caudas` : n.portoes ? `${n.portoes}º portão` : n.coracoes ? `${n.coracoes} ${n.coracoes > 1 ? 'corações' : 'coração'}` : M.kw(n, 'guardiao') ? 'Guardião' : '' }) })) };
}
/* Cenas do vídeo: { a: foto antes, d: foto depois, evs, k: jogada, dura: segundos }. */
function cenas(p, vel) {
  const R = HISTORICO.roteiro(p), M = MOTOR.criarPartida(R.cfg), l = [], calmas = new Set(R.itens.filter(i => i.calmo).map(i => i.k)); let a = foto(M), lidos = 0;
  l.push({ titulo: 1, a, d: a, evs: [], k: 0, dura: 2.2 });
  R.passos.forEach((x, i) => {
    const passou = () => { const l = M.G.eventos.slice(lidos).filter(e => e.t !== 'usa' || !NINJAS.has(e.nome)); lidos = M.G.eventos.length; return l; };
    M.antesDoGolpe = o => { const d = foto(M, o.mais), era = new Map(a.j.flatMap(P => P.frente.filter(Boolean).map(n => [n.uid, n.atk]))); if (!o.armou && !d.j.some(P => P.frente.some(n => n && n.atk > era.get(n.uid)))) return; const evs = passou(); l.push({ a, d, evs, k: i + 1, dura: (evs.some(e => e.t === 'usa') ? 1.6 : 1.15) / vel, vel }); a = d; };   // a armadilha, ou o ataque que sobe, tem a cena dela, antes do golpe
    if (x.desiste !== undefined) M.desistir(x.desiste); else M.responder(x.r);
    const evs = passou(), d = foto(M);
    const turno = evs.some(e => e.t === 'turno'), usa = evs.some(e => e.t === 'usa'), imp = evs.some(e => e.t === 'impacto');
    l.push({ a, d, evs, k: i + 1, dura: (imp ? 1.7 : usa ? 1.6 : turno ? 1.5 : calmas.has(i + 1) ? .45 : 1.15) / vel, vel }); a = d;
  });
  l.push({ fim: 1, a, d: a, evs: [], k: R.passos.length, dura: 3 });
  return { R, l, segundos: l.reduce((s, c) => s + c.dura, 0) };
}

// ---------- pintor ----------
const cor = id => PAIS[C[id].pais] || PAIS.neutra;
async function carregar(ids) {
  const r = {}, um = async (k, src) => { const i = new Image(); i.src = src; try { await i.decode(); r[k] = i; } catch (e) { /* fica sem a arte */ } };
  await Promise.all([um('fundo', 'imagens/tabuleiro-deitado.webp'), ...[...ids].filter(id => IMG.has(id)).map(id => um(id, `imagens/${IMG.has(id + '--perto') ? id + '--perto' : id}-240.webp`))]); return r;
}
function pintor(p, lado, mostrarMao, R, artes) {
  const tela = document.createElement('canvas'); tela.width = W; tela.height = H; const x = tela.getContext('2d', { alpha: false }), eu = lado, el = 1 - lado;
  const fonte = (t, peso) => { x.font = `${peso || 600} ${t}px ${FONTE}`; };
  const caixa = (c, X, Y, w, h, r) => { c.beginPath(); c.roundRect(X, Y, w, h, r); };
  const txt = (t, X, Y, tam, c, al, peso, max) => { fonte(tam, peso); x.fillStyle = c; x.textAlign = al || 'left'; x.textBaseline = 'middle'; x.fillText(t, X, Y, max); };
  // fundo, pronto uma vez só
  const fundo = document.createElement('canvas'); fundo.width = W; fundo.height = H; { const f = fundo.getContext('2d'), i = artes.fundo; f.fillStyle = COR.fundo; f.fillRect(0, 0, W, H); if (i) { const e = Math.max(W / i.width, H / i.height); f.drawImage(i, (W - i.width * e) / 2, (H - i.height * e) * .4, i.width * e, i.height * e); } f.fillStyle = '#0a151ca0'; f.fillRect(0, 0, W, H); }
  /* Geometria: painel dos jogadores à esquerda, mesa no meio, jogadas à direita. */
  const CX = 262, CL = 112, CA = 150, VAO = 12, TA = 74, MX = CX + 5 * (CL + VAO) + 4, LX = 968;
  const Y = mostrarMao ? { maoEl: 8, trasEl: 88, frEl: 170, frEu: 330, trasEu: 488, maoEu: 570 } : { maoEl: -99, trasEl: 14, frEl: 98, frEu: 268, trasEu: 432, maoEu: 520 };
  const cel = (q, s) => ({ x: CX + s * (CL + VAO), y: q === eu ? Y.frEu : Y.frEl }), centro = (q, s) => s === 'jogador' ? { x: 130, y: q === eu ? H - 92 : 92 } : { x: cel(q, s).x + CL / 2, y: cel(q, s).y + CA / 2 };
  // cartas prontas por tamanho; os números do momento entram por cima
  const feitas = {};
  function carta(id, w, h, o) {
    const k = [id, w, h, o.nome, o.custo].join('|'); if (feitas[k]) return feitas[k];
    const e = 1.5, c = document.createElement('canvas'); c.width = w * e; c.height = h * e; const g = c.getContext('2d'); g.scale(e, e);
    g.fillStyle = cor(id); caixa(g, 0, 0, w, h, 7); g.fill(); g.save(); caixa(g, 3, 3, w - 6, h - 6, 5); g.clip(); g.fillStyle = '#efe6d0'; g.fillRect(0, 0, w, h);
    const i = artes[o.ass && artes[id + '--assinatura'] ? id + '--assinatura' : C[id].de || id], s = 26 * Math.min(1, h / 130), alto = h - s;
    if (i) { const z = Math.max(w / i.width, alto / i.height); g.drawImage(i, (w - i.width * z) / 2, (alto - i.height * z) * .2, i.width * z, i.height * z); } else { g.fillStyle = cor(id); g.font = `700 ${alto * .5}px "Noto Serif CJK JP","Yu Mincho",serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(T.kanji(id), w / 2, alto / 2); }
    g.fillStyle = '#f3ead2'; g.fillRect(0, alto, w, s); g.fillStyle = '#231a10'; g.textAlign = 'center'; g.textBaseline = 'middle'; let t = s * .58; do g.font = `700 ${t}px ${FONTE}`; while (g.measureText(o.nome).width > w - 12 && (t -= .5) > 8); g.fillText(o.nome, w / 2, alto + s / 2, w - 10); g.restore();
    const r = Math.max(10, h * .1); g.beginPath(); g.arc(r + 1, r + 1, r, 0, 7); g.fillStyle = '#1b5f9e'; g.fill(); g.lineWidth = 1.5; g.strokeStyle = '#e8f5ff'; g.stroke(); g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `800 ${r * 1.35}px ${FONTE}`; g.fillText(o.custo, r + 1, r + 2);
    return feitas[k] = c;
  }
  const verso = (X, Yy, w, h) => { x.fillStyle = '#26443a'; caixa(x, X, Yy, w, h, 6); x.fill(); x.strokeStyle = '#d8c9a0'; x.lineWidth = 2; x.stroke(); x.fillStyle = '#c8402f'; x.beginPath(); x.arc(X + w / 2, Yy + h / 2, Math.min(w, h) * .2, 0, 7); x.fill(); };
  function ninja(n, X, Yy, o) {
    o = o || {}; const e = o.e || 1; x.save(); x.globalAlpha = o.alfa === undefined ? 1 : o.alfa; x.translate(X + CL / 2, Yy + CA / 2); x.scale(e, e); if (o.giro) x.rotate(o.giro); x.translate(-CL / 2, -CA / 2);
    x.shadowColor = '#000a'; x.shadowBlur = o.voa ? 22 : 8; x.shadowOffsetY = o.voa ? 14 : 3; x.drawImage(carta(n.id, CL, CA, { nome: C[n.id].nome, custo: C[n.id].custo }), 0, 0, CL, CA); x.shadowColor = '#0000';
    if (n.preso) { x.fillStyle = '#1a1030a0'; caixa(x, 0, 0, CL, CA, 7); x.fill(); } if (n.barreira) { x.strokeStyle = '#8fdcff'; x.lineWidth = 4; caixa(x, -2, -2, CL + 4, CA + 4, 9); x.stroke(); }
    const y = CA - 45; [[n.atk, 5, '#b3541e'], [n.hp, CL - 37, n.ferido ? '#b3261e' : '#2b3a42']].forEach(([v, a, c]) => { x.fillStyle = c; caixa(x, a, y, 32, 24, 5); x.fill(); x.strokeStyle = '#f3ead2'; x.lineWidth = 1.5; x.stroke(); txt(v, a + 16, y + 13, 20, '#fff', 'center', 800); });
    if (n.marca) { fonte(12, 700); const w = Math.min(CL - 8, x.measureText(n.marca).width + 10); x.fillStyle = '#10181fe0'; caixa(x, (CL - w) / 2, y - 21, w, 17, 4); x.fill(); txt(n.marca, CL / 2, y - 12, 12, '#fff', 'center', 700, CL - 14); }
    x.restore();
  }
  function jogador(S, q, vida) {
    const P = S.j[q], y = q === eu ? H - 184 : 8, vez = S.ativo === q; x.fillStyle = COR.painel; caixa(x, 10, y, 240, 176, 9); x.fill(); x.strokeStyle = vez ? COR.borda : COR.linha; x.lineWidth = vez ? 3 : 1.5; x.stroke();
    txt(q === eu ? 'Você' : 'Rival', 24, y + 23, 23, vez ? COR.borda : COR.claro, 'left', 700); txt(p.d[q].n, 238, y + 24, 16, COR.suave, 'right', 600, 140);
    x.fillStyle = '#0c151c'; caixa(x, 22, y + 42, 216, 28, 6); x.fill(); const k = limita(vida / 20); if (k > 0) { x.fillStyle = vida <= 5 ? '#c8402f' : '#4c9a4e'; caixa(x, 24, y + 44, Math.max(8, 212 * k), 24, 5); x.fill(); } txt(`${Math.round(vida)} de vida`, 130, y + 57, 19, '#fff', 'center', 800);
    for (let i = 0; i < 10; i++) { x.beginPath(); x.arc(33 + i * 21.5, y + 91, 7.5, 0, 7); x.fillStyle = i < P.ch ? '#4fb4f0' : i < P.maxCh ? '#28465a' : '#0c151c'; x.fill(); x.strokeStyle = i < P.maxCh ? '#9fdcff' : COR.linha; x.lineWidth = 1.2; x.stroke(); }
    txt(`Chakra ${P.ch}/${P.maxCh}${P.reserva ? ` + ${P.reserva} na reserva` : ''}${P.moeda ? ' + moeda' : ''}`, 24, y + 115, 15, COR.claro, 'left', 600, 214);
    txt(`Mão ${P.mao.length}   Deck ${P.deck}   Cemitério ${P.cem}`, 24, y + 137, 15, COR.suave, 'left', 600, 214); txt(P.campo ? `Campo: ${C[P.campo].nome}` : P.gedo ? `Caudas seladas: ${P.gedo}/9` : '', 24, y + 159, 15, COR.ouro, 'left', 600, 214);
  }
  // Jogadas à direita, já quebradas em linhas.
  const linhas = []; { const cabe = W - LX - 62; R.itens.forEach(i => { if (i.turno) { linhas.push({ k: i.k, turno: i.l[0] }); return; } i.l.forEach((t, n) => { fonte(17, 500); let a = ''; const parte = [], pal = t.split(' '); pal.forEach(w => { if (a && x.measureText(a + ' ' + w).width > cabe) { parte.push(a); a = w; } else a = a ? a + ' ' + w : w; }); parte.push(a); parte.forEach((s, m) => linhas.push({ k: i.k, n: n || m ? '' : i.k, t: s, j: i.j, calmo: i.calmo })); }); }); }
  function lista(k) {
    x.fillStyle = COR.painel; x.fillRect(LX, 0, W - LX, H); x.fillStyle = COR.linha; x.fillRect(LX, 0, 1.5, H);
    txt(`${p.d[eu].n} x ${p.d[el].n}`, LX + 14, 24, 19, COR.ouro, 'left', 700, W - LX - 28); txt(`Jogada ${k} de ${R.passos.length}`, LX + 14, 48, 15, COR.suave);
    const a0 = 26, topo = 72, cabem = Math.floor((H - topo - 8) / a0); let ult = -1; linhas.forEach((l, i) => { if (l.k <= k) ult = i; }); const ini = Math.max(0, ult + 1 - cabem);   // só o que já aconteceu: sem estragar o final
    linhas.slice(ini, ult + 1).forEach((l, i) => {
      const y = topo + i * a0 + 12, atual = l.k === k && k > 0;
      if (l.turno) { x.fillStyle = '#1f3342'; caixa(x, LX + 8, y - 12, W - LX - 16, 24, 4); x.fill(); txt(l.turno.toUpperCase(), LX + 16, y + 1, 16, COR.ouro, 'left', 700); }
      else { if (atual) { x.fillStyle = COR.aceso; x.fillRect(LX + 8, y - 13, W - LX - 16, a0); } x.fillStyle = l.j === eu ? '#5aa9dc' : '#d8604a'; x.fillRect(LX + 8, y - 13, 3, a0); if (l.n) txt(l.n, LX + 42, y + 1, 14, COR.suave, 'right'); txt(l.t, LX + 50, y + 1, 17, l.calmo ? COR.suave : COR.claro, 'left', 500, W - LX - 58); }
    });
  }
  function mesa(S) {
    for (const q of [el, eu]) for (let s = 0; s < 5; s++) {
      const c = cel(q, s), yt = q === eu ? Y.trasEu : Y.trasEl, t = S.j[q].tras[s]; x.lineWidth = 1.5; x.strokeStyle = '#a9b9c050'; x.fillStyle = '#0a151c70';
      caixa(x, c.x, c.y, CL, CA, 7); x.fill(); x.stroke(); if (!t) { caixa(x, c.x, yt, CL, TA, 6); x.fill(); x.stroke(); } else if (t.virada && !(q === eu || mostrarMao)) verso(c.x, yt, CL, TA);
      else { x.drawImage(carta(t.id, CL, TA, { nome: C[t.id].nome, custo: C[t.id].custo }), c.x, yt, CL, TA); if (t.virada) { x.fillStyle = '#10181fc0'; x.fillRect(c.x + 3, yt + 24, CL - 6, 18); txt('Virada', c.x + CL / 2, yt + 34, 13, '#fff', 'center', 700); } }
    }
    const L = MX - CX - 4 - VAO; [[eu, Y.maoEu, 96, H - Y.maoEu - 12 > 140 ? 134 : H - Y.maoEu - 8], ...(mostrarMao ? [[el, Y.maoEl, 58, 74]] : [])].forEach(([q, y, w, h]) => { const m = S.j[q].mao, passo = Math.min(w + 8, m.length > 1 ? (L - w) / (m.length - 1) : 0), x0 = CX + (L - passo * (m.length - 1) - w) / 2; m.forEach((c, i) => { x.drawImage(carta(c.id, w, h, c), x0 + i * passo, y, w, h); }); });
  }
  const balao = (t, sub, c) => { x.fillStyle = '#0a151ce8'; const y = H / 2 - 62; x.fillRect(0, y, LX, 104); x.fillStyle = c || COR.borda; x.fillRect(0, y, LX, 3); x.fillRect(0, y + 101, LX, 3); txt(t, LX / 2, y + (sub ? 40 : 54), 42, '#fff', 'center', 800, LX - 40); if (sub) txt(sub, LX / 2, y + 78, 21, COR.ouro, 'center', 600, LX - 40); };
  /* t: segundos desde o começo da cena. */
  function quadro(c, t) {
    const v = c.vel || 1, imp = c.evs.find(e => e.t === 'impacto' && c.a.j[e.p].frente[e.slot]), usa = c.evs.filter(e => e.t === 'usa').pop(), decl = !imp && c.evs.find(e => e.t === 'ataque');
    const golpe = imp ? .5 / v : usa ? .55 / v : 0, foi = t >= golpe, S = foi ? c.d : c.a, k2 = limita((t - golpe) / (.4 / v));
    x.globalAlpha = 1; x.drawImage(fundo, 0, 0); mesa(S);
    for (const q of [0, 1]) jogador(S, q, foi ? c.a.j[q].vida + (c.d.j[q].vida - c.a.j[q].vida) * suave(k2) : c.a.j[q].vida);
    let atac = null;
    for (const q of [el, eu]) for (let s = 0; s < 5; s++) {
      const n = S.j[q].frente[s], era = c.a.j[q].frente[s], p0 = cel(q, s);
      if (foi && era && (!n || n.uid !== era.uid) && k2 < 1) ninja(era, p0.x, p0.y, { alfa: 1 - k2, e: 1 - k2 * .25 });   // caiu
      if (!n) continue; if (imp && imp.p === q && imp.slot === s) { atac = [n, p0]; continue; }
      const nova = foi && (!era || era.uid !== n.uid), treme = foi && k2 < 1 && c.evs.some(e => e.t === 'dano' && e.p === q && e.slot === s) ? Math.sin(k2 * 25) * 6 * (1 - k2) : 0;
      ninja(n, p0.x + treme, p0.y, nova ? { alfa: k2, e: 1.35 - .35 * suave(k2) } : decl && decl.p === q && decl.slot === s ? { e: 1.06, voa: 1 } : null);
    }
    if (imp) {
      const de = centro(imp.p, imp.slot), para = centro(1 - imp.p, imp.alvo), k = foi ? 1 - suave(limita((t - golpe) / (.35 / v))) : t < golpe * .5 ? -.08 * suave(t / (golpe * .5)) : -.08 + 1.08 * ((t - golpe * .5) / (golpe * .5)) ** 2, f = imp.alvo === 'jogador' ? .85 : .6;
      if (atac) ninja(atac[0], atac[1].x + (para.x - de.x) * k * f, atac[1].y + (para.y - de.y) * k * f, { e: 1.08, voa: 1 });
      if (foi && k2 < 1) { x.strokeStyle = `rgba(255,214,120,${1 - k2})`; x.lineWidth = 8 * (1 - k2) + 1; x.beginPath(); x.arc(para.x, para.y, 20 + k2 * 70, 0, 7); x.stroke(); }
    } else if (decl) { const a = centro(decl.p, decl.slot), b = centro(1 - decl.p, decl.alvo), g = Math.atan2(b.y - a.y, b.x - a.x), r = q => [b.x - Math.cos(g + q) * 26, b.y - Math.sin(g + q) * 26]; x.strokeStyle = x.fillStyle = '#ff6a4a'; x.lineWidth = 7; x.lineCap = 'round'; x.beginPath(); x.moveTo(a.x, a.y); x.lineTo(b.x - Math.cos(g) * 18, b.y - Math.sin(g) * 18); x.stroke(); x.beginPath(); x.moveTo(b.x, b.y); x.lineTo(...r(.45)); x.lineTo(...r(-.45)); x.fill(); }
    if (foi) { const soma = {}; c.evs.forEach(e => { if ((e.t === 'dano' || e.t === 'cura') && e.slot !== undefined) { const q = [e.p, e.slot, e.t].join(); soma[q] = soma[q] || Object.assign({}, e, { v: 0 }); soma[q].v += e.v; } });
      Object.values(soma).forEach(e => { const o = centro(e.p, e.slot), y = o.y - 14 - 22 * suave(k2) - (e.t === 'cura' ? 34 : 0), t2 = (e.t === 'cura' ? '+' : '-') + e.v; fonte(54, 800); x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineWidth = 9; x.lineJoin = 'round'; x.strokeStyle = '#1a0d08'; x.strokeText(t2, o.x, y); x.fillStyle = e.t === 'cura' ? '#8fe89c' : '#ff6b52'; x.fillText(t2, o.x, y); }); }
    lista(c.k);
    if (usa && t < 1 / v) { x.globalAlpha = limita(Math.min(t / (.12 / v), (1 / v - t) / (.15 / v))); balao(usa.nome, usa.p === eu ? 'Você usa' : 'Rival usa', usa.p === eu ? '#5aa9dc' : '#d8604a'); x.globalAlpha = 1; }
    const tu = c.evs.find(e => e.t === 'turno'), at = c.dura - .95 / v; if (tu && t > at) { x.globalAlpha = limita(Math.min((t - at) / (.12 / v), (c.dura - t) / (.12 / v))); balao(tu.p === eu ? 'Sua vez' : 'Vez do rival', `Turno ${c.d.turno}`, tu.p === eu ? '#5aa9dc' : '#d8604a'); x.globalAlpha = 1; }
    if (c.titulo) balao(`${p.d[eu].n} x ${p.d[el].n}`, `${HISTORICO.contra(p)} · ${HISTORICO.quando(p.t)}`);
    if (c.fim) balao(R.parou ? 'O replay para aqui' : HISTORICO.resultado(p), R.parou ? (p.e ? 'A partida parou com um erro do jogo' : 'As regras ou cartas mudaram depois desta partida') : `${p.u} turnos`);
  }
  return { tela, quadro };
}

// ---------- codificar ----------
const pode = () => typeof VideoEncoder === 'function' && typeof VideoFrame === 'function' && !!CanvasRenderingContext2D.prototype.roundRect;
/* H.264 abre em qualquer lugar, WhatsApp inclusive. Os outros são para o navegador que não o tem. */
async function formato() {
  for (const [codec, mux] of [['avc1.64001f', 'avc'], ['avc1.4d001f', 'avc'], ['avc1.42001f', 'avc'], ['vp09.00.31.08', 'vp9'], ['av01.0.05M.08', 'av1']]) {
    const cfg = { codec, width: W, height: H, framerate: FPS, bitrate: 1600000, bitrateMode: 'variable' }; if (mux === 'avc') cfg.avc = { format: 'avc' };
    try { if ((await VideoEncoder.isConfigSupported(cfg)).supported) return { cfg, mux }; } catch (e) { /* tenta o próximo */ }
  }
  return null;
}
let carga = null;
const muxer = () => window.Mp4Muxer ? Promise.resolve() : carga = carga || new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'js/externo/mp4-muxer.js?v=1'; s.onload = ok; s.onerror = () => { carga = null; no(new TypeError('sem conexão')); }; document.head.append(s); });
const canal = new MessageChannel(), espera = []; canal.port1.onmessage = () => { const f = espera.shift(); if (f) f(); };
const respiro = () => new Promise(r => { espera.push(r); canal.port2.postMessage(0); });   // setTimeout ficaria lento com a aba em segundo plano
/* o: { vel, mao, andamento(0 a 1), parou() } */
async function gerar(p, o) {
  await muxer(); const F = await formato(); if (!F) throw new Error('sem codificador');
  const { R, l, segundos } = cenas(p, o.vel), ids = new Set(); l.forEach(c => c.d.j.forEach(P => { P.mao.concat(P.tras, P.frente).forEach(n => { if (n) ids.add(n.id).add(n.id + '--assinatura'); }); }));
  try { await document.fonts.ready; } catch (e) { /* segue com a fonte do aparelho */ }
  const { tela, quadro } = pintor(p, p.l, o.mao, R, await carregar(ids)), alvo = new Mp4Muxer.ArrayBufferTarget(), mux = new Mp4Muxer.Muxer({ target: alvo, video: { codec: F.mux, width: W, height: H, frameRate: FPS }, fastStart: 'in-memory' });
  let erro = null, trava = null; const cod = new VideoEncoder({ output: (ch, m) => mux.addVideoChunk(ch, m), error: e => { erro = e; } }); cod.configure(F.cfg);
  try { trava = await navigator.wakeLock.request('screen'); } catch (e) { /* a tela pode apagar */ }
  try {
    const total = Math.round(segundos * FPS); let i = 0, ate = 0;
    for (const c of l) {
      const ini = ate; ate += c.dura; let parado = false;
      for (; i < Math.round(ate * FPS); i++) {
        if (o.parou()) return null; if (erro) throw erro;
        const t = i / FPS - ini, mexe = t < 1.15 / (c.vel || 1) || c.evs.some(e => e.t === 'turno'); if (mexe || !parado) quadro(c, t); parado = !mexe;
        const f = new VideoFrame(tela, { timestamp: Math.round(i * 1e6 / FPS), duration: Math.round(1e6 / FPS) }); cod.encode(f, { keyFrame: i % (FPS * 4) === 0 }); f.close();
        while (cod.encodeQueueSize > 6 && !erro && !o.parou()) await respiro();
        if (i % 12 === 0) { o.andamento(i / total); await respiro(); }
      }
    }
    await cod.flush(); if (erro) throw erro; mux.finalize(); return { arquivo: new Blob([alvo.buffer], { type: 'video/mp4' }), segundos, formato: F.mux };
  } finally { if (cod.state !== 'closed') cod.close(); if (trava) trava.release().catch(() => {}); }
}

// ---------- janela de escolha ----------
let P = null, vez = 0, vel = 2, mao = false, pronto = null, jeito = 'tela', gravando = null;
const tempo = s => { s = Math.round(s); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
const caixaV = h => { T.abrir(`<div class="baixaV">${h}</div>`); $('#camada .folha').setAttribute('aria-label', 'Baixar partida'); };
const largar = () => { vez++; if (pronto) { URL.revokeObjectURL(pronto.url); pronto = null; } };
const grava = () => !!(navigator.mediaDevices && navigator.mediaDevices.getDisplayMedia && window.MediaRecorder), dedo = () => matchMedia('(pointer:coarse)').matches;
const JEITOS = {
  tela: () => { const s = `cerca de ${tempo(T.replay.segundos(P, vel))}`;
    return `<p>Grava o replay em tela cheia, com todas as animações dos jutsus. Leva o tempo do próprio vídeo, e esta aba precisa ficar na frente. Para encerrar antes, aperte Esc.</p><p>O navegador vai pedir para gravar: escolha esta aba, ou esta janela, e permita.</p><button type="button" class="bt forte" data-vd="gravar">Gravar vídeo de ${s}</button>`; },
  simples: () => pode() ? `<p>${grava() ? 'Fica pronto mais rápido. ' : ''}Mostra a mesa e a lista de jogadas, sem as animações dos jutsus.</p><label class="maoV"><input type="checkbox" name="maoRival" ${mao ? 'checked' : ''}> Mostrar a mão do rival</label><button type="button" class="bt forte" data-vd="gerar">Criar vídeo de ${tempo(cenas(P, vel).segundos)}</button>`
    : '<p>Este navegador não consegue criar o vídeo simples. Use o Chrome, o Edge ou o Safari atualizado.</p>',
};
function escolha(aviso) {
  const opcoes = (n, l, atual) => l.map(([v, t]) => `<button type="button" class="bt" data-vd="${n}" data-v="${v}" aria-pressed="${v === atual}">${t}</button>`).join('');
  caixaV(`<h2>Baixar partida</h2><p>${P.d[P.l].n} x ${P.d[1 - P.l].n}, ${HISTORICO.quando(P.t)}</p>${aviso ? `<p class="avisoV" role="alert">${aviso}</p>` : ''}
  <section><h3>Vídeo</h3>${grava() ? `<div class="velV jeitoV" role="group" aria-label="Tipo de vídeo">${opcoes('jeito', [['tela', 'Com os efeitos'], ['simples', 'Simples']], jeito)}</div>` : ''}
  <div class="velV" role="group" aria-label="Velocidade do vídeo">${opcoes('vel', [[1, '1x'], [2, '2x'], [4, '4x']], vel)}</div>${JEITOS[grava() ? jeito : 'simples']()}</section>
  <section><h3>Texto</h3><p>Para relatar um bug: abre de novo no replay.</p><button type="button" class="bt" data-vd="texto">Baixar texto</button></section><button type="button" class="bt" data-vd="fechar">Fechar</button>`);
}
function entregar(blob, segundos, mp4) {
  const nome = HISTORICO.nomeArquivo(P) + (mp4 === 'webm' ? '.webm' : '.mp4'), arq = new File([blob], nome, { type: blob.type }); pronto = { url: URL.createObjectURL(arq), nome, arq };
  let da = false; try { da = dedo() && navigator.canShare && navigator.canShare({ files: [arq] }); } catch (e) { /* sem compartilhar */ }
  caixaV(`<h2>Vídeo pronto</h2><video controls playsinline preload="metadata" src="${pronto.url}"></video><p>${tempo(segundos)}, ${(blob.size / 1048576).toFixed(1).replace('.', ',')} MB${mp4 === 'avc' ? '' : '. Este navegador não cria no formato mais comum: alguns aparelhos e o WhatsApp podem não abrir'}</p>
    <div class="ladoV">${da ? '<button type="button" class="bt forte" data-vd="mandar">Compartilhar ou salvar</button>' : ''}<button type="button" class="bt ${da ? '' : 'forte'}" data-vd="salvar">Baixar vídeo</button><button type="button" class="bt" data-vd="voltar">Voltar</button></div>`);
}

// ---------- gravar a tela, com todos os efeitos ----------
const TIPOS = [['video/mp4;codecs=avc1.640028', 'avc'], ['video/mp4;codecs=avc1.42E01E', 'avc'], ['video/mp4', 'avc'], ['video/webm;codecs=vp9', 'webm'], ['video/webm', 'webm']];
/* Roda o replay sem botões. Efeitos reduzidos voltam ao completo só durante o filme. */
async function filme(antes) {
  const p = P, calmo = !T.efeitos.ligado; if (calmo) T.efeitos.trocar();
  let trava = null; try { trava = await navigator.wakeLock.request('screen'); } catch (e) { /* a tela pode apagar */ }
  T.rever(p, true); try { if (antes) await antes(); return await T.replay.filmar(vel); } finally { if (calmo) T.efeitos.trocar(); if (trava) trava.release().catch(() => {}); }
}
async function gravar() {
  let s = null; const v = vez;
  try { s = await navigator.mediaDevices.getDisplayMedia({ video: { frameRate: { ideal: 30, max: 30 }, cursor: 'never' }, audio: false, preferCurrentTab: true, selfBrowserSurface: 'include', surfaceSwitching: 'exclude' }); }
  catch (e) { if (v === vez && P) escolha(e.name === 'NotAllowedError' ? 'A gravação não foi permitida. Tente de novo e escolha esta aba.' : 'Este navegador não conseguiu gravar a tela.'); return; }
  const faixa = s.getVideoTracks()[0], tipo = TIPOS.find(([t]) => MediaRecorder.isTypeSupported(t)), partes = []; let rec = null, ini = 0, parado = 0, quando = 0;
  const vista = () => { const fora = document.hidden; T.replay.segurar(fora); if (!rec || rec.state === 'inactive') return; if (fora && rec.state === 'recording') { rec.pause(); quando = performance.now(); } else if (!fora && rec.state === 'paused') { rec.resume(); parado += performance.now() - quando; } };
  gravando = { parar: () => T.replay.cortar() }; faixa.addEventListener('ended', gravando.parar); document.addEventListener('visibilitychange', vista);
  try {
    if (!tipo) throw new Error('sem formato');
    await filme(async () => {
      await new Promise(r => setTimeout(r, 900));              // o navegador abre a barra de "compartilhando" e a mesa muda de tamanho
      rec = new MediaRecorder(s, { mimeType: tipo[0], videoBitsPerSecond: 5000000 }); rec.ondataavailable = e => { if (e.data.size) partes.push(e.data); }; rec.start(1000); ini = performance.now(); vista();
    });
    const dura = performance.now() - ini - parado; if (rec.state !== 'inactive') await new Promise(r => { rec.onstop = r; rec.stop(); });
    if (!partes.length) throw new Error('vídeo vazio'); entregar(new Blob(partes, { type: tipo[0].split(';')[0] }), dura / 1000, tipo[1]);
  } catch (e) { console.warn('gravação', e); if (P) escolha('Não consegui gravar a tela neste navegador. Tente o Chrome ou o Edge no computador, ou o vídeo simples.'); }
  finally { gravando = null; document.removeEventListener('visibilitychange', vista); s.getTracks().forEach(t => t.stop()); }
}
async function criar() {
  largar(); const v = vez; caixaV('<h2>Criando o vídeo</h2><p role="status">Deixe esta tela aberta até terminar.</p><progress max="1" value="0" aria-label="Andamento"></progress><p class="pctV">0%</p><button type="button" class="bt" data-vd="cancelar">Cancelar</button>');
  try {
    const r = await gerar(P, { vel, mao, parou: () => v !== vez, andamento: k => { const b = $('.baixaV progress'); if (b) { b.value = k; $('.pctV').textContent = Math.round(k * 100) + '%'; } } });
    if (!r || v !== vez) return; entregar(r.arquivo, r.segundos, r.formato);
  } catch (e) { console.warn('vídeo', e); if (v === vez) escolha('Não consegui criar o vídeo neste aparelho. Tente de novo, ou use o computador.'); }
}
const FAZ = {
  vel(b) { vel = +b.dataset.v; escolha(); }, jeito(b) { jeito = b.dataset.v; escolha(); }, gerar: criar, gravar, voltar() { largar(); escolha(); }, texto() { HISTORICO.baixar(P); }, cancelar() { largar(); escolha(); }, fechar() { largar(); P = null; T.fechar(); },
  salvar() { const a = document.createElement('a'); a.href = pronto.url; a.download = pronto.nome; document.body.append(a); a.click(); a.remove(); },
  mandar() { navigator.share({ files: [pronto.arq] }).catch(() => {}); },
};
document.addEventListener('click', e => { if (gravando) { e.stopPropagation(); e.preventDefault(); return; } const b = P && e.target.closest && e.target.closest('[data-vd]'); if (b) { e.stopPropagation(); FAZ[b.dataset.vd](b); } }, true);
document.addEventListener('change', e => { if (e.target.name === 'maoRival') mao = e.target.checked; });
document.addEventListener('keydown', e => { if (P && e.key === 'Escape') { e.stopPropagation(); if (gravando) gravando.parar(); else FAZ.fechar(); } }, true);
return { baixar(p) { largar(); P = p; escolha(); }, gerar };
};
