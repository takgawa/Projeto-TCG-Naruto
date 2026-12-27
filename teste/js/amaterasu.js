/* Amaterasu do Itachi: as chamas negras pegam no alvo e cobrem a carta; depois recuam para as bordas e para o pé da arte, e ali queimam
   enquanto o efeito durar. No início do turno do dono, quando ele sofre o dano, o fogo cresce por um instante. No fim, apaga.
   Só visual: não muda regra nenhuma. Se a folha não carregar, ficam as chamas simples de estilo.css.
   A folha imagens/efeitos/amaterasu.webp tem 56 quadros, em 8 colunas de 240 x 300: 0 a 17 pega, 18 a 49 repete, 50 a 55 apaga.
   Cada fogo tem três telas: ATRÁS da carta (só as pontas aparecem), DENTRO dela (por cima da arte e por baixo do nome, do ataque, da
   vida e das etiquetas) e NA FRENTE (só quando pega). A mesa é refeita a cada jogada, então elas são guardadas e presas de novo. */
window.AMATERASU = (() => {
'use strict';
const L = 240, A = 300, COLUNAS = 8, CX = 121, PE = 290, CORPO = 206;   // na folha: quadro, centro e pé do fogo, e largura dele
const REPETE = 18, VOLTA = 32, FIM = 50, QUADRO = 28;            // QUADRO: ms de cada quadro da repetição
const T_PEGA = 560, T_COBRE = 160, T_RECUA = 620, T_APAGA = 680, T_CRESCE = 900, CONSOME = 520;   // CONSOME: derrotado, o fogo ainda arde enquanto a carta se desfaz
const LADO = .36, ALTO = .55, BAIXO = .16;                       // sobra das telas de trás e da frente, em larguras da carta
/* As chamas de dentro: posição, largura (em larguras da carta), altura em relação ao desenho, espelho e atraso no ciclo. O meio é baixo, para o rosto ficar livre. */
const CHAMAS = [[.06, .46, 1.05, 0, 5], [.95, .44, .95, 1, 21], [.34, .32, .7, 1, 13], [.67, .34, .66, 0, 28]];
const folha = new Image(); folha.src = 'imagens/efeitos/amaterasu.webp?v=1';
const pronta = () => folha.complete && folha.naturalWidth > 0;
const limita = v => Math.max(0, Math.min(1, v)), suave = k => k * k * (3 - 2 * k);
const nova = classe => { const t = document.createElement('canvas'); t.className = classe; t.setAttribute('aria-hidden', 'true'); return t; };
function chama(x, i, cx, pe, larg, alt, vira, alfa) {            // um quadro, com o pé do fogo em cx, pe
  if (alfa <= 0 || alt <= 0) return; const e = larg / CORPO; x.save(); x.globalAlpha = Math.min(1, alfa); x.translate(cx, pe); x.scale(vira ? -e : e, e * alt);
  x.drawImage(folha, i % COLUNAS * L, Math.floor(i / COLUNAS) * A, L, A, -CX, -PE, L, A); x.restore();
}
const ativos = new Map(); let partida = null, ultima = null, rodando = false, antes = 0, relogio = 0;

function criar(uid) { return { uid, modo: 'queima', ms: T_RECUA, cresce: -1, vivo: true, fase: uid * 7 % VOLTA, atras: nova('fogoAtras'), dentro: nova('fogoDentro'), frente: nova('fogoFrente') }; }
function ajustar(t, w, h, css) { const d = Math.min(2, devicePixelRatio || 1), W = Math.round(w * d), H = Math.round(h * d); if (t.width !== W || t.height !== H) { t.width = W; t.height = H; } t.style.cssText = css; }
function prender(a, l) {
  const c = l.offsetWidth, h = l.offsetHeight, carta = l.querySelector('.carta'); a.c = c; a.h = h; a.lugar = l; l.classList.add('emChamas');
  const css = `left:${-LADO * c}px;top:${-ALTO * c}px;width:${c * (1 + 2 * LADO)}px;height:${h + c * (ALTO + BAIXO)}px`;
  for (const t of [a.atras, a.frente]) ajustar(t, c * (1 + 2 * LADO), h + c * (ALTO + BAIXO), css);
  a.frente.classList.toggle('pegando', a.modo === 'pega' || a.modo === 'queima' && a.ms < T_RECUA); l.prepend(a.atras); l.append(a.frente);
  if (carta) { const w = carta.clientWidth, H = carta.clientHeight - c * .32; ajustar(a.dentro, w, H, `left:0;top:0;width:${w}px;height:${H}px`); const i = carta.querySelector('.ilus'); if (i) i.after(a.dentro); else carta.prepend(a.dentro); } else a.dentro.remove();
  a.carta = !!carta; pintar(a);
}
function soltar(a) { a.vivo = false; a.atras.remove(); a.dentro.remove(); a.frente.remove(); if (a.lugar) a.lugar.classList.remove('emChamas'); }

function pintar(a) {
  const d = Math.min(2, devicePixelRatio || 1), limpa = t => { const x = t.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, t.width, t.height); x.setTransform(d, 0, 0, d, 0, 0); return x; };
  const { c, h } = a, laco = n => REPETE + (Math.floor(relogio / QUADRO) + a.fase + n) % VOLTA, cx = c * (LADO + .5), pe = c * ALTO + h + c * .07, inteiro = c * 1.26;
  const f = a.cresce >= 0 ? Math.sin(Math.PI * Math.pow(a.cresce / T_CRESCE, .6)) : 0, some = a.modo === 'apaga' ? Math.max(0, a.ms / T_APAGA) : -1, recua = a.modo === 'queima' ? suave(limita(a.ms / T_RECUA)) : a.jaQueimava ? 1 : 0;
  /* Quadro de uma chama: na hora de apagar, sai do ciclo para os desenhos do fim sem salto. */
  const fogo = (x, n, px, py, larg, alt, vira, alfa) => {
    if (some < 0) { chama(x, laco(n), px, py, larg, alt, vira, alfa); return; }
    const v = some * 6, i = Math.min(5, Math.floor(v)), resto = 1 - limita((some - .82) / .18); if (v < 1) chama(x, laco(n), px, py, larg, alt, vira, alfa * (1 - v)); chama(x, FIM + i, px, py, larg, alt, vira, alfa * resto * (v < 1 ? .4 + v * .6 : 1));
  };
  let x = limpa(a.atras); if (a.modo !== 'pega' || a.jaQueimava) fogo(x, 0, cx, pe, inteiro * (1 + f * .1), 1 + f * .16, false, 1);
  if (a.carta) { x = limpa(a.dentro); const w = a.dentro.width / d, H = a.dentro.height / d; if (recua > 0 || some >= 0) for (const [px, larg, alt, vira, n] of CHAMAS) fogo(x, n, px * w, H + c * .03, larg * w * (1 + f * .25), alt * (some >= 0 ? 1 : recua) * (1 + f * .7), vira, 1); }
  x = limpa(a.frente);
  if (a.modo === 'pega') { const k = a.ms / T_PEGA; chama(x, k < 1 ? Math.min(REPETE - 1, Math.floor((1 - Math.pow(1 - k, 1.5)) * REPETE)) : laco(0), cx, pe, inteiro, 1, false, 1); }
  else if (a.modo === 'queima' && recua < 1) chama(x, laco(0), cx, pe, inteiro, 1 - recua * .5, false, 1 - suave(limita(recua * 1.35 - .35)));   // desce e revela a carta
}
function acordar() { if (!rodando) { rodando = true; antes = performance.now(); requestAnimationFrame(passo); } }
function passo(agora) {
  const vel = ultima ? ultima[0].vel : 1, dt = Math.min(60, Math.max(0, agora - antes)), calmo = ultima && ultima[1]; let mexe = false; if (calmo || !ativos.size) { rodando = false; return; }
  for (const a of ativos.values()) if (a.modo !== 'queima' || a.ms < T_RECUA || a.cresce >= 0) mexe = true;
  if (!mexe && dt < QUADRO - 4) { requestAnimationFrame(passo); return; }   // só queimando, basta trocar de quadro
  antes = agora; relogio += dt;
  for (const [uid, a] of [...ativos]) {
    a.ms += dt * vel; if (a.cresce >= 0 && (a.cresce += dt * vel) >= T_CRESCE) a.cresce = -1;
    if (a.modo === 'apaga' && a.ms >= T_APAGA) { soltar(a); ativos.delete(uid); continue; }
    if (a.modo === 'queima' && a.ms >= T_RECUA) a.frente.classList.remove('pegando'); if (a.lugar && a.lugar.isConnected) pintar(a);
  }
  requestAnimationFrame(passo);
}

/* O fogo pega no alvo, antes de a mesa mudar. A promessa termina quando ele cobre a carta, na hora de o dano aparecer. */
function lancar(Q, T, p, slot) {
  const l = T.lugar(p, slot), carta = l && l.querySelector('.carta'); if (!carta) return Promise.resolve(); const uid = +carta.dataset.uid; if (partida !== T.M) { limpar(); partida = T.M; }
  let a = ativos.get(uid); if (a && a.modo === 'queima') a.jaQueimava = true; else { if (a) soltar(a); ativos.set(uid, a = criar(uid)); }
  ultima = [T, false]; Object.assign(a, { modo: 'pega', ms: 0, p, slot }); prender(a, l); acordar();
  const c = T.centro(l); for (let i = 0; i < 26; i++) Q.solta({ x: c.x + Q.rnd(-c.w * .45, c.w * .45), y: c.y + Q.rnd(0, c.h * .5), vx: Q.rnd(-40, 40), vy: Q.rnd(-190, -60), g: -40, vida: Q.rnd(.4, .9), atraso: Q.rnd(.1, .6), tam: Q.rnd(2, 5), cor: Q.um(['#ff4a4a', '#b3143a', '#7b1e6a']), luz: 1 });
  return T.pausa(T_PEGA + T_COBRE);
}
/* Chamada por js/efeitos.js a cada redesenho. calmo: "Reduzir efeitos", com o fogo parado. */
function mesa(T, calmo) {
  ultima = [T, calmo]; const G = T.G; if (!pronta() || !G) return; document.body.classList.add('fogoNegro');
  if (partida !== T.M) { limpar(); partida = T.M; ultima = [T, calmo]; }   // partida nova ou pulo no replay: o que já queimava aparece queimando
  const queima = new Set();
  G.j.forEach((P, p) => P.frente.forEach((n, slot) => {
    if (!n || !n.amaterasu) return; const l = T.lugar(p, slot); if (!l) return; queima.add(n.uid);
    let a = ativos.get(n.uid); if (a && a.modo === 'apaga') { soltar(a); a = null; } if (!a) ativos.set(n.uid, a = criar(n.uid));
    if (a.modo === 'pega') { a.modo = 'queima'; a.ms = a.jaQueimava ? T_RECUA * .3 : 0; a.jaQueimava = false; } if (calmo) { a.ms = T_RECUA; a.cresce = -1; }
    a.p = p; a.slot = slot; prender(a, l);
  }));
  for (const [uid, a] of [...ativos]) if (!queima.has(uid)) {    // apagado, derrotado ou fora de campo
    const l = T.lugar(a.p, a.slot); if (calmo || !l) { soltar(a); ativos.delete(uid); continue; }
    if (a.modo !== 'apaga') { a.modo = 'apaga'; a.ms = l.querySelector('.carta') ? 0 : -CONSOME; a.cresce = -1; } prender(a, l);
  }
  if (ativos.size && !calmo) acordar();
}
/* Depois de a mesa mudar: no início do turno do dono, quem queima sofre 1 e o fogo cresce. */
function contar(T, eventos) {
  for (const a of ativos.values()) if (a.modo === 'queima' && eventos.some(e => e.t === 'turno' && e.p === a.p) && eventos.some(e => e.t === 'dano' && e.p === a.p && e.slot === a.slot)) { a.cresce = 0; acordar(); }
}
function limpar() { for (const a of ativos.values()) soltar(a); ativos.clear(); partida = ultima = null; }
addEventListener('resize', () => { if (ultima && ativos.size) mesa(...ultima); });
folha.decode().then(() => { if (ultima) mesa(...ultima); }).catch(() => { /* ficam as chamas simples */ });
return { mesa, contar, lancar, limpar, queima: uid => ativos.has(uid), get pronta() { return pronta(); } };
})();
