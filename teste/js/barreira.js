/* Barreira ativa, igual para todos os ninjas: o chakra sobe em volta da carta e se fecha; enquanto ela dura, corre devagar pela moldura; no
   golpe, brilha, racha e estilhaça. Só visual: não muda regra nenhuma. Se a folha não carregar, ficam o contorno do estilo.css e os cacos.
   A folha imagens/efeitos/barreira.webp tem 12 vagas de 416 px, em 4 colunas; a última guarda os estilhaços, um a um, listados em CACOS.
   A mesa é refeita a cada jogada, então as telas são guardadas e presas de novo: a moldura não recomeça. */
window.BARREIRA = (() => {
'use strict';
const LADO = 416, CARTA_L = 220, CARTA_A = 299;                  // na folha: lado do quadro e tamanho da carta, no centro dele
const COMECO = 0, SOBE = 1, FECHA = 2, CALMA = 3, FIOS = [4, 5, 6], GOLPE = 7, ONDA = 8, RACHA = 9, QUEBRA = 10, VAGA = 11;
const FORMA = 480, ASSENTA = 340, SOME = 320;                    // ms: o chakra dá a volta, o clarão baixa e, se ela acaba sem golpe, some
const VOLTA = 5200, REFLEXO = 3400, SOPRO = 2600, FORCA = .92;   // ms: os fios e o reflexo dão uma volta; respiração; opacidade
const POUSO = 430, SEGURA = 130, LIMITE = 3000;                  // espera a carta cair na mesa; espera saber se foi golpe; nunca fica presa
const RACHOU = 235, ESTOURA = 330, CACOS_VOAM = 720;             // ms do golpe até rachar inteira e até estilhaçar; duração do voo
/* Estilhaços: x, y, largura e altura na última vaga; posição em relação ao centro da carta. */
const CACOS = [[0,0,47,91,94,-36],[47,0,39,84,118,58],[86,0,41,84,-106,61],[127,0,45,57,-58,-84],[172,0,47,56,-126,-72],[219,0,36,53,71,-90],[255,0,34,48,-64,93],[289,0,40,46,99,-141],[329,0,43,46,-100,-129],[0,91,84,45,-25,-144],[84,91,43,44,-102,136],[127,91,35,44,52,158],[162,91,32,43,46,84],[194,91,25,39,-68,30],[219,91,40,38,99,137],[259,91,27,37,-52,140],[286,91,28,36,-83,-24],[314,91,26,35,70,30],[340,91,27,32,42,-53],[367,91,34,31,80,108],[0,136,33,29,46,-114],[33,136,54,28,2,103],[87,136,23,23,-34,70],[110,136,33,20,122,-104],[143,136,31,16,-14,-103]];
const folha = new Image(); let pronta = false, ultima = null, partida = null, ligado = false, quieto = false, pintou = 0;
const limita = v => Math.max(0, Math.min(1, v)), suave = v => { const k = limita(v); return k * k * (3 - 2 * k); };
const nova = () => { const t = document.createElement('canvas'); return { t, x: t.getContext('2d') }; };
const ciclo = nova(), rasc = nova();                             // a moldura calma é desenhada uma vez por quadro e copiada para todas as cartas
let LX = 0, LY = 0;                                              // tamanho das telas, em pontos

const pinta = (x, i, dx, dy, w, h, alfa) => { if (alfa <= .004) return; x.globalAlpha = Math.min(1, alfa); x.drawImage(folha, i % 4 * LADO, Math.floor(i / 4) * LADO, LADO, LADO, dx, dy, w, h); };
/* Um quadro visto só em parte: paradas são [ângulo de 0 a 1, opacidade], a partir de "inicio", no sentido do relógio. */
function parte(x, i, alfa, inicio, paradas) {
  const r = rasc.x; if (alfa <= .004) return; r.globalCompositeOperation = 'source-over'; r.globalAlpha = 1; r.clearRect(0, 0, LX, LY); pinta(r, i, 0, 0, LX, LY, 1);
  if (r.createConicGradient) { const g = r.createConicGradient(inicio, LX / 2, LY / 2); for (const [a, v] of paradas) g.addColorStop(limita(a), `rgba(0,0,0,${limita(v)})`); r.globalCompositeOperation = 'destination-in'; r.globalAlpha = 1; r.fillStyle = g; r.fillRect(0, 0, LX, LY); }
  else alfa *= .4;                                               // navegador antigo: sem o recorte, os quadros só se misturam
  x.globalAlpha = Math.min(1, alfa); x.drawImage(rasc.t, 0, 0);
}
function calma(agora) {
  const { x } = ciclo, ar = .5 + .5 * Math.sin(agora / SOPRO * 6.283); x.globalCompositeOperation = 'source-over'; x.clearRect(0, 0, LX, LY);
  pinta(x, CALMA, 0, 0, LX, LY, .8); const g = agora / VOLTA * 6.283;
  FIOS.forEach((i, k) => parte(x, i, .62 + .2 * ar, g + k * 2.0944, [[0, 1], [1 / 3, 0], [2 / 3, 0], [1, 1]]));   // cada fio some onde o seguinte aparece
  parte(x, FECHA, .5, agora / REFLEXO * 6.283, [[0, 0], [.1, 1], [.13, 0], [.5, 0], [.6, 1], [.63, 0], [1, 0]]);
}
/* A ponta do chakra: onde o ângulo a, contado de baixo para um dos lados, encontra a moldura. */
function ponta(x, a, lado) {
  const mx = LX * CARTA_L / LADO * .52, my = LY * CARTA_A / LADO * .52, s = Math.sin(a) * lado, c = Math.cos(a), k = Math.min(mx / Math.max(.001, Math.abs(s)), my / Math.max(.001, Math.abs(c))), px = LX / 2 + s * k * .97, py = LY / 2 + c * k * .97, r = LX * .09;
  const g = x.createRadialGradient(px, py, 0, px, py, r); g.addColorStop(0, '#fff'); g.addColorStop(.25, '#bff0ffcc'); g.addColorStop(1, '#4fb8ff00'); x.fillStyle = g; x.fillRect(px - r, py - r, r * 2, r * 2);
}
function pintar(a, agora) {
  const { x } = a, ms = agora - a.ini; x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-over'; x.clearRect(0, 0, LX, LY); if (ms < 0) return;
  if (ms < FORMA) {
    const k = ms / FORMA, v = k * (.55 + .45 * k), f = .035, meia = v * (.5 + f), p = [[0, 1], [meia - f, 1], [meia, 0], [1 - meia, 0], [1 - meia + f, 1], [1, 1]], troca = suave((v - .72) / .2);
    pinta(x, COMECO, 0, 0, LX, LY, Math.min(1, k * 9) * (1 - suave((v - .12) / .2)));
    parte(x, SOBE, 1 - troca, Math.PI / 2, p); parte(x, FECHA, troca, Math.PI / 2, p);
    x.globalAlpha = Math.min(1, k * 6) * (1 - suave((v - .93) / .07) * .5); x.globalCompositeOperation = 'lighter'; ponta(x, v * Math.PI, 1); ponta(x, v * Math.PI, -1); return;
  }
  const s = suave((ms - FORMA) / ASSENTA); x.globalAlpha = FORCA * (.25 + .75 * s);
  if (a.slot % 2) { x.translate(LX, 0); x.scale(-1, 1); } x.drawImage(ciclo.t, 0, 0); x.setTransform(1, 0, 0, 1, 0, 0); pinta(x, FECHA, 0, 0, LX, LY, 1 - s);
}

// ---------- ligação com a mesa ----------
const ativas = new Map(), soltas = new Set(); let emCampo = new Set();   // soltas: acabaram agora e esperam o golpe que as quebra
function prender(a, l, p, slot) {
  a.p = p; a.slot = slot; a.lugar = l; const w = l.offsetWidth * LADO / CARTA_L, h = l.offsetHeight * LADO / CARTA_A, d = Math.min(2, devicePixelRatio || 1), W = Math.round(w * d), H = Math.round(h * d);
  if (W !== LX || H !== LY) { LX = W; LY = H; for (const c of [ciclo.t, rasc.t]) { c.width = LX; c.height = LY; } calma(performance.now()); }
  if (a.t.width !== LX || a.t.height !== LY) { a.t.width = LX; a.t.height = LY; pintar(a, performance.now()); }
  a.t.style.cssText = `width:${w}px;height:${h}px;left:${(l.offsetWidth - w) / 2}px;top:${(l.offsetHeight - h) / 2}px`; l.append(a.t); l.classList.add('comBarreira');
}
function tirar(a) { a.t.remove(); soltas.delete(a); if (a.lugar && ![...ativas.values()].some(o => o.lugar === a.lugar)) a.lugar.classList.remove('comBarreira'); }
function passo(agora) {
  if (quieto || !ativas.size && !soltas.size) { ligado = false; return; } requestAnimationFrame(passo);
  if (agora - pintou < 30 && ![...ativas.values()].some(a => agora - a.ini < FORMA + ASSENTA && agora > a.ini)) return;   // parada, 30 quadros por segundo bastam
  pintou = agora; if (!LX) return; calma(agora); ativas.forEach(a => pintar(a, agora));
  soltas.forEach(a => {
    const ms = agora - a.fim; if (a.espera ? ms > LIMITE : ms > SEGURA + SOME) { tirar(a); return; }
    pintar(a, agora); a.t.style.opacity = a.espera ? 1 : 1 - limita((ms - SEGURA) / SOME);   // acabou sem golpe: só se apaga
  });
}
/* Chamada por js/efeitos.js a cada redesenho. T: as ferramentas da tela; calmo: "Reduzir efeitos". */
function mesa(T, calmo) {
  const G = T.G; ultima = [T, calmo]; quieto = calmo; if (!pronta || !G) return; const agora = performance.now(), abrindo = partida !== T.M;   // partida ou replay aberto agora: a Barreira já está de pé
  if (abrindo) { limpar(); partida = T.M; ultima = [T, calmo]; }
  const com = new Set(), campo = new Set(); let ordem = 0;
  G.j.forEach((P, p) => P.frente.forEach((n, s) => {
    if (!n) return; campo.add(n.uid); const l = T.lugar(p, s); if (!l || !n.barreira || !l.offsetWidth) return; com.add(n.uid); let a = ativas.get(n.uid);
    if (!a) {
      const areia = window.MURALHA_DE_AREIA && MURALHA_DE_AREIA.falta ? MURALHA_DE_AREIA.falta(p, s) : 0;   // na Muralha do Gaara, ela se fecha quando a areia envolve o ninja
      a = nova(); a.t.className = 'telaBarreira'; a.t.setAttribute('aria-hidden', 'true'); a.ini = abrindo || calmo ? -1e6 : agora + (areia || (emCampo.has(n.uid) ? 0 : POUSO + 110 * ordem++)); ativas.set(n.uid, a);
    }
    prender(a, l, p, s); if (calmo) { a.ini = -1e6; pintar(a, agora); }
  }));
  soltas.forEach(a => { const l = T.lugar(a.p, a.slot); if (calmo || !l) tirar(a); else prender(a, l, a.p, a.slot); });
  for (const [uid, a] of ativas) if (!com.has(uid)) {
    ativas.delete(uid); const l = T.lugar(a.p, a.slot); if (calmo || !l || !campo.has(uid) || agora < a.ini) { tirar(a); continue; }
    a.fim = agora; a.espera = false; soltas.add(a); prender(a, l, a.p, a.slot);
  }
  emCampo = campo; if (!calmo && !ligado && (ativas.size || soltas.size)) { ligado = true; requestAnimationFrame(passo); }
}
const achar = (p, slot) => [...soltas].find(a => a.p === p && a.slot === slot);
function segurar(p, slot) { const a = achar(p, slot); if (a) a.espera = true; }   // o golpe ainda está a caminho
/* O golpe chegou: brilha, racha e estilhaça. Desenhada por cima da mesa, seguindo a carta. Q é o pincel de js/efeitos.js. */
function quebrar(Q, T, p, slot, c0) {
  if (!pronta) return false; const a = achar(p, slot); if (a) tirar(a); const minha = T.M, x = Q.x, total = ESTOURA + CACOS_VOAM; let c = c0, estourou = false;
  const voo = CACOS.map(q => { const g = Math.atan2(q[5], q[4]) + Q.rnd(-.25, .25), v = Q.rnd(.55, 1.25); return { q, vx: Math.cos(g) * v, vy: Math.sin(g) * v * 1.1 - .25, vg: Q.rnd(-5, 5), some: Q.rnd(.62, 1) }; });
  Q.correr(total, k => {
    if (T.M !== minha) return; const ms = k * total, l = T.lugar(p, slot); if (l) c = T.centro(l); const ex = c.w / CARTA_L, ey = c.h / CARTA_A;
    const q = (i, alfa, e = 1) => pinta(x, i, c.x - LADO / 2 * ex * e, c.y - LADO / 2 * ey * e, LADO * ex * e, LADO * ey * e, alfa);
    x.globalCompositeOperation = 'source-over';
    if (ms < ESTOURA) {
      const r = suave((ms - 45) / (RACHOU - 45)); q(CALMA, 1); q(ONDA, .9 * suave((ms - 50) / 40) * (1 - suave((ms - 110) / 110)));
      if (r > 0) { x.save(); x.beginPath(); x.ellipse(c.x, c.y, c.w * .82 * r, c.h * .82 * r, 0, 0, 7); x.clip(); q(RACHA, 1); x.restore(); }   // as rachaduras correm do centro para a moldura
      q(GOLPE, suave(ms / 35) * (1 - suave((ms - 60) / 130)), .94 + .1 * limita(ms / 190)); q(FECHA, .85 * suave((ms - RACHOU) / (ESTOURA - RACHOU))); return;
    }
    const t = (ms - ESTOURA) / 1000, f = t * 1000 / CACOS_VOAM, abre = 1 - Math.exp(-t * 4.2);
    q(QUEBRA, 1 - suave(t / .13), 1 + t * .7); x.save();
    for (const o of voo) {
      const [sx, sy, w, h, px, py] = o.q, e = 1 - .35 * f, alfa = limita(t / .05) * (1 - suave((f / o.some - .45) / .55)); if (alfa <= 0) continue;
      x.save(); x.translate(c.x + px * .88 * ex + o.vx * c.w * .62 * abre, c.y + py * .88 * ey + o.vy * c.w * .62 * abre + t * t * c.h * .75); x.rotate(o.vg * t); x.scale(ex * e, ey * e);
      x.globalAlpha = alfa; x.drawImage(folha, VAGA % 4 * LADO + sx, Math.floor(VAGA / 4) * LADO + sy, w, h, -w / 2, -h / 2, w, h); x.restore();
    }
    x.restore();
    if (!estourou) {
      estourou = true;
      for (let i = 0; i < 26; i++) { const g = Q.rnd(0, 6.28), v = Q.rnd(30, 210); Q.solta({ x: c.x + Math.cos(g) * c.w * .48, y: c.y + Math.sin(g) * c.h * .48, vx: Math.cos(g) * v, vy: Math.sin(g) * v, freio: 2, g: 60, vida: Q.rnd(.35, .95), tam: Q.rnd(1.5, 4.5), cor: Q.um(['#e6fbff', '#8fdcff', '#3fa6f0']), luz: 1 }); }
    }
  });
  return true;
}
function limpar() { ativas.forEach(a => a.t.remove()); soltas.forEach(a => a.t.remove()); ativas.clear(); soltas.clear(); emCampo = new Set(); partida = ultima = null; document.querySelectorAll('.comBarreira').forEach(l => l.classList.remove('comBarreira')); }
addEventListener('resize', () => { if (ultima && ativas.size) mesa(...ultima); });
folha.src = 'imagens/efeitos/barreira.webp?v=1';
folha.decode().then(() => { pronta = true; if (ultima) mesa(...ultima); }).catch(() => { /* ficam o contorno e os cacos comuns */ });
return { mesa, segurar, quebrar, limpar, get pronta() { return pronta; } };
})();
