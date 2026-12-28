/* Fios de Chakra. O desenho serve a qualquer marionetista (FIOS.feixe) e, no Kankurō, os fios se prendem à marionete que surge, que recebe
   um equipamento ou que ataca; quando ela sai de campo, eles se rompem e puxam o equipamento de volta para a mão. Só visual: não muda regra.
   ONDA vem da folha do dono (/ferramentas da animação: tracar-fios.py): o desvio de cada um dos cinco fios em relação à reta, em 13 pontos da
   mão até a ponta, nos quatro quadros em que eles ondulam. Traçados por código, ficam nítidos em qualquer comprimento e sem salto. */
window.FIOS = (() => {
'use strict';
const ONDA = [[[.0,-.013,-.042,-.099,-.119,-.099,-.062,-.027,-.012,-.022,-.041,-.033,.0],[.0,-.006,-.024,-.055,-.068,-.052,-.019,.005,.005,-.016,-.028,-.021,.0],[.0,-.003,-.012,-.03,-.044,-.037,-.01,.024,.045,.049,.042,.025,.0],[.0,-.005,-.007,.005,.038,.064,.069,.052,.022,-.006,-.019,-.017,.0],[.0,-.001,.005,.036,.081,.097,.086,.055,.018,-.014,-.029,-.025,.0]],[[.0,-.014,-.049,-.131,-.149,-.121,-.072,-.031,-.01,-.025,-.048,-.037,.0],[.0,-.003,-.014,-.048,-.085,-.087,-.059,-.017,.011,.009,-.012,-.018,.0],[.0,.005,.007,-.008,-.037,-.053,-.048,-.022,.013,.034,.034,.022,.0],[.0,.004,.016,.051,.07,.055,.018,-.018,-.025,.002,.028,.026,.0],[.0,.006,.025,.086,.122,.101,.056,.018,.008,.031,.05,.037,.0]],[[.0,-.004,-.015,-.065,-.13,-.15,-.13,-.084,-.03,.012,.032,.029,.0],[.0,-.001,-.014,-.057,-.095,-.101,-.077,-.037,-.002,.016,.019,.015,.0],[.0,.001,-.014,-.037,-.032,.009,.036,.032,.006,-.024,-.035,-.024,.0],[.0,.013,.006,.005,.04,.081,.087,.065,.025,-.013,-.028,-.024,.0],[.0,.01,.01,.036,.105,.141,.13,.09,.039,-.006,-.031,-.03,.0]],[[.0,-.008,-.025,-.088,-.134,-.128,-.094,-.047,-.012,-.003,-.022,-.025,.0],[.0,-.004,-.018,-.058,-.086,-.084,-.054,-.012,.012,.009,-.01,-.015,.0],[.0,.001,-.014,-.034,-.03,.004,.032,.036,.01,-.022,-.037,-.028,.0],[.0,.013,.006,.013,.047,.079,.082,.063,.027,-.006,-.024,-.024,.0],[.0,.014,.012,.041,.102,.123,.105,.066,.023,-.003,.006,.02,.0]]];
const KANKURO = 'vento-kankuro-marionetista', TRIO = ['ficha-karasu', 'ficha-kuroari', 'ficha-sanshouo'], N = 12;
const T_LIGA = 300, T_TENSA = 160, T_LUZ = 330, T_SEGURA = 160, T_SOLTA = 320, LIGA = T_LIGA + T_TENSA + T_LUZ + T_SEGURA + T_SOLTA;   // em ms
const T_ROMPE = 620, T_PUXA = 260, T_VOLTA = 620, VOLTA = T_PUXA + T_VOLTA;
const limita = v => Math.max(0, Math.min(1, v)), suave = v => { const k = limita(v); return k * k * (3 - 2 * k); }, mistura = (a, b, k) => a + (b - a) * k;

/* Onde os cinco fios se prendem em uma carta: espalhados de lado a lado, vistos de A. */
function pontas(A, c, abre = 1) {
  const d = Math.hypot(c.x - A.x, c.y - A.y) || 1, ux = (c.x - A.x) / d, uy = (c.y - A.y) / d;
  return [-2, -1, 0, 1, 2].map(i => { const o = i * .19 * c.w * abre, f = -(Math.abs(i) * .07 - .06) * c.h * abre; return { x: c.x - uy * o + ux * f, y: c.y + ux * o + uy * f }; });
}
function caminho(A, P, i, fase, frouxo) {
  const dx = P.x - A.x, dy = P.y - A.y, d = Math.hypot(dx, dy) || 1, nx = -dy / d, ny = dx / d, q = Math.floor(fase) % 4, f = suave(fase - Math.floor(fase)), a = ONDA[q][i], b = ONDA[(q + 1) % 4][i], amp = Math.min(d, 240) * frouxo, r = [];
  for (let k = 0; k <= N; k++) { const t = k / N, o = mistura(a[k], b[k], f) * amp; r.push({ x: A.x + dx * t + nx * o, y: A.y + dy * t + ny * o }); }
  return r;
}
const em = (l, t) => { const u = limita(t) * N, i = Math.min(N - 1, Math.floor(u)), f = u - i; return { x: mistura(l[i].x, l[i + 1].x, f), y: mistura(l[i].y, l[i + 1].y, f) }; };
function traco(x, p, grossura, alfa, brilho) {
  if (p.length < 2 || alfa <= .01) return; x.beginPath(); x.moveTo(p[0].x, p[0].y);
  for (let i = 1; i < p.length - 1; i++) x.quadraticCurveTo(p[i].x, p[i].y, (p[i].x + p[i + 1].x) / 2, (p[i].y + p[i + 1].y) / 2);
  const u = p[p.length - 1]; x.lineTo(u.x, u.y); x.lineCap = x.lineJoin = 'round';
  x.globalCompositeOperation = 'lighter'; x.globalAlpha = alfa * (.2 + .25 * brilho); x.strokeStyle = '#1f8fe6'; x.lineWidth = grossura * 6; x.stroke();
  x.globalCompositeOperation = 'source-over'; x.globalAlpha = alfa * .9; x.strokeStyle = '#46b4ff'; x.lineWidth = grossura * 2; x.stroke(); x.globalAlpha = alfa; x.strokeStyle = '#eafaff'; x.lineWidth = grossura * (.85 + .4 * brilho); x.stroke();
}
/* A: a mão; P: as cinco pontas. o: ms (relógio), frouxo (1 ondula, 0 reto), cresce (0 a 1), luz (0 a 1: um ponto de luz corre por cada fio),
   brilho (0 a 1), rompe (0 a 1: cada fio parte no meio e as metades se enrolam), alfa, grossura. */
function feixe(Q, A, P, o) {
  const { x, bola } = Q, g = (o.grossura || 1.5) * (innerWidth < 700 ? .72 : 1), alfa = o.alfa === undefined ? 1 : o.alfa, cresce = o.cresce === undefined ? 1 : o.cresce, rompe = o.rompe || 0, brilho = o.brilho || 0; if (alfa <= .01 || cresce <= .01) return;
  P.forEach((p, i) => {
    const l = caminho(A, p, i, (o.ms || 0) / 150 + i * .15, o.frouxo || 0), pedaco = (de, ate, lado) => {
      const r = []; for (let k = 0; k <= N; k++) { const t = mistura(de, ate, k / N), q = em(l, t), perto = lado ? limita(1 - Math.abs(t - .5) * 2.6) : 0, e = rompe * perto * perto * 46 * (i % 2 ? 1 : -1) * lado; r.push({ x: q.x + e * Math.cos(k * .8 + i), y: q.y + e * Math.sin(k * .8 + i) + rompe * rompe * 26 * perto }); } return r;
    };
    if (!rompe) traco(x, pedaco(0, cresce, 0), g, alfa, brilho);
    else { const v = .02 + .3 * rompe, some = alfa * (1 - suave((rompe - .45) / .55)); traco(x, pedaco(0, .5 - v, 1), g, some, brilho); traco(x, pedaco(.5 + v, 1, -1), g, some, brilho); }
    const ponto = (q, r, a) => { x.globalCompositeOperation = 'lighter'; x.globalAlpha = a; x.drawImage(bola('#5cc0ff'), q.x - r, q.y - r, r * 2, r * 2); x.drawImage(bola('#ffffff'), q.x - r * .45, q.y - r * .45, r * .9, r * .9); };
    if (!rompe && cresce < 1) ponto(em(l, cresce), g * 5, alfa); if (o.luz > 0 && o.luz < 1) ponto(em(l, o.luz), g * 6.5, alfa);
  });
  const r = g * 9; x.globalCompositeOperation = 'lighter'; x.globalAlpha = alfa * .8 * (1 - rompe); x.drawImage(bola('#5cc0ff'), A.x - r, A.y - r, r * 2, r * 2); x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1;
}
/* A mão do marionetista, dentro da carta dele. */
const mao = c => ({ x: c.x, y: c.y + c.h * .04 });

const marionete = (T, n) => !!n && ((T.C[n.id] || {}).caracteristicas || []).includes('Marionete');
const dono = l => l.find(n => n && n.id === KANKURO && !n.ilusao);
function letreiro(Q, c, txt, z) {                              // o bônus, por cima da carta
  const { x } = Q, n = c.h * .19 * (1.5 - .5 * suave(z / .18)); x.save(); x.translate(c.x, c.y - c.h * (.05 + .14 * suave(z))); x.globalCompositeOperation = 'source-over'; x.globalAlpha = suave(z / .15) * (1 - suave((z - .72) / .28));
  x.font = `800 ${n}px ${getComputedStyle(document.documentElement).getPropertyValue('--estreita') || 'sans-serif'}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.lineWidth = n * .28; x.strokeStyle = '#0b2236'; x.strokeText(txt, 0, 0); x.fillStyle = '#bfeaff'; x.fillText(txt, 0, 0); x.restore();
}
/* Os fios saem da mão, se prendem na marionete, esticam, e a força corre por eles. A promessa termina quando ela chega. */
function ligar(Q, T, ka, bo, bonus, espera) {
  const minha = T.M; let A = null, c = null, chegou = false;
  const toca = () => Q.correr(LIGA + 500, k => {
    if (T.M !== minha) return; const ms = k * (LIGA + 500), a = ka(), b = bo(); if (a) A = mao(T.centro(a)); if (b) c = T.centro(b); if (!A || !c) return;
    const t1 = T_LIGA + T_TENSA, t2 = t1 + T_LUZ, t3 = t2 + T_SEGURA, tensa = suave((ms - T_LIGA) / T_TENSA), solta = suave((ms - t3) / T_SOLTA), pulso = Math.exp(-Math.max(0, ms - T_LIGA - 60) / 130) * (ms > T_LIGA + 60 ? 1 : 0);
    if (solta < 1) feixe(Q, A, pontas(A, c), { ms, cresce: suave(ms / T_LIGA), frouxo: (1 - tensa) * .8 + solta * .7, luz: bonus ? (ms - t1) / T_LUZ : 0, brilho: Math.max(pulso, bonus ? suave((ms - t2 + 60) / 80) * (1 - solta) : 0), alfa: 1 - solta });
    if (ms > (bonus ? t2 : t1) && !chegou) {
      chegou = true; Q.solta({ x: c.x, y: c.y, forma: 'anel', tam: c.w * .42, cor: '#8fd8ff', vida: .45 }); for (let i = 0; i < (bonus ? 18 : 8); i++) { const g = Q.rnd(0, 6.28), v = Q.rnd(50, 210); Q.solta({ x: c.x, y: c.y, vx: Math.cos(g) * v, vy: Math.sin(g) * v, freio: 2.4, vida: Q.rnd(.3, .6), tam: Q.rnd(2, 5), cor: Q.um(Q.CHAKRA), luz: 1 }); }
      if (b) b.animate([{ transform: 'none', filter: 'none' }, { transform: 'translateY(-7px) scale(1.06) rotate(-1.5deg)', filter: 'brightness(1.25)', offset: .3 }, { transform: 'translateY(-3px) scale(1.03) rotate(1.2deg)', offset: .65 }, { transform: 'none', filter: 'none' }], { duration: 460 / (T.vel || 1), easing: 'ease-in-out' });
    }
    if (bonus && ms > t2) letreiro(Q, c, bonus, (ms - t2) / (LIGA + 500 - t2));
  });
  (espera ? T.pausa(espera) : Promise.resolve()).then(() => { if (T.M === minha) toca(); }); return T.pausa(espera + T_LIGA + T_TENSA + (bonus ? T_LUZ + 120 : 0));
}
/* A marionete saiu: os fios que iam até ela se partem. */
function romper(Q, T, A, c, espera) { const minha = T.M, P = pontas(A, c); (espera ? T.pausa(espera) : Promise.resolve()).then(() => { if (T.M === minha) Q.correr(T_ROMPE, k => feixe(Q, A, P, { ms: k * T_ROMPE, frouxo: k * .5, rompe: Math.max(.01, 1 - (1 - k) ** 2), brilho: 1 - k })); }); }
/* O equipamento volta: os fios o pegam na zona e o puxam para a mão do dono, em vez de ele sair do deck. */
function puxar(Q, T, ka, S, alvo, html, meu, espera) {
  const B = T.centro(alvo), larg = meu ? alvo.offsetWidth : S.w, alt = meu ? alvo.offsetHeight : larg * 1.36, vel = T.vel || 1, minha = T.M; B.x = Math.max(larg * .5 + 4, Math.min(innerWidth - larg * .5 - 4, B.x)); let A = null;
  const m = meu && new DOMMatrix(getComputedStyle(alvo).transform), giro = m ? Math.atan2(m.b, m.a) * 180 / Math.PI : 0, menor = Math.min(1, S.h / alt), e = document.createElement('div');
  e.className = 'voa presaNosFios'; e.innerHTML = `<div class="frente">${html}</div>`; e.style.width = larg + 'px'; e.style.height = alt + 'px'; e.style.opacity = 0; document.getElementById('efeitos').append(e);
  if (meu) alvo.animate([{ opacity: 0 }, { opacity: 0 }], { duration: (espera + VOLTA) / vel });
  const cabe = v => Math.max(larg * .6, Math.min(innerWidth - larg * .6, v)), M0 = { x: cabe((S.x + B.x) / 2), y: Math.max(alt * .6, Math.min(innerHeight - alt * .6, Math.min(S.y, B.y) - alt * .45)) };
  const fim = (espera ? T.pausa(espera) : Promise.resolve()).then(() => T.M !== minha ? null : Q.correr(VOLTA, k => {
    const ms = k * VOLTA, a = ka(); if (a) A = mao(T.centro(a)); const s = suave(ms / T_PUXA), v = limita((ms - T_PUXA) / T_VOLTA), z = v * v * (3 - 2 * v), sobe = Math.sin(Math.PI * Math.min(1, ms / T_PUXA) * .5) * 10 * (1 - z);
    const X = (1 - z) ** 2 * S.x + 2 * z * (1 - z) * M0.x + z * z * B.x, Y = (1 - z) ** 2 * S.y + 2 * z * (1 - z) * M0.y + z * z * B.y - sobe, E = mistura(menor, meu ? 1 : .35, z) * (1 + .14 * Math.sin(Math.PI * z));
    e.style.transform = `translate(${X - larg / 2}px,${Y - alt / 2}px) scale(${E}) rotate(${mistura(0, giro, z) + Math.sin(ms * .012) * 5 * (1 - z)}deg)`; e.style.opacity = Math.min(1, ms / 70) * (meu ? 1 : 1 - suave((z - .75) / .25));
    if (A) feixe(Q, A, pontas(A, { x: X, y: Y, w: larg * E, h: alt * E }, .7), { ms, cresce: s, frouxo: .8 * (1 - s) + .35 * Math.sin(Math.PI * z), brilho: 1 - z, alfa: 1 - suave((z - .8) / .2) });
    if (Math.random() < .5) Q.solta({ x: X + Q.rnd(-.4, .4) * larg * E, y: Y + Q.rnd(-.4, .4) * alt * E, vx: Q.rnd(-20, 20), vy: Q.rnd(-20, 20), vida: Q.rnd(.2, .45), tam: Q.rnd(2, 4), cor: Q.um(Q.CHAKRA), luz: 1 });
  })); fim.finally(() => e.remove()); return fim;
}

let solta = null;                                              // termina o fio de quem está atacando
/* A marionete se prepara para atacar: os fios se prendem nela e a seguem até o golpe. */
function atacar(Q, T, p, slot) {
  const F = T.G.j[p].frente, n = F[slot], k = dono(F) || null, lk = k && T.lugar(p, k.slot), l = T.lugar(p, slot); if (solta) solta(); if (!marionete(T, n) || !lk || !l || !l.querySelector('.carta')) return; let t0 = 0, fim = 0, acaba = false; const minha = T.M; solta = () => { acaba = true; };
  const TOTAL = 2600; Q.correr(TOTAL, z => {
    const ms = z * TOTAL; if (T.M !== minha || fim >= 1) return; const a = T.lugar(p, k.slot), b = T.lugar(p, slot); if (!a) return; if (!b || !b.querySelector('.carta')) acaba = true; if (acaba && !t0) t0 = ms; fim = t0 ? (ms - t0) / 240 : 0; if (fim >= 1 || !b) return;
    const A = mao(T.centro(a)), c = T.centro(b); feixe(Q, A, pontas(A, c), { ms, cresce: suave(ms / 240), frouxo: .75 * (1 - suave((ms - 520) / 180)) + fim * .6, brilho: suave((ms - 560) / 120) * (1 - fim), alfa: 1 - suave(fim) });
  });
}
const bateu = () => { if (solta) { solta(); solta = null; } };

/* Um equipamento que saiu da zona junto com a marionete e está de volta à mão? Diz de onde, para js/efeitos.js não tirá-lo do deck. */
function voltou(T, V, p, uid) { const i = V.j[p].tras.findIndex(s => s && s.uid === uid && s.ligado && !T.G.j[p].tras.some(q => q && q.uid === uid)); return i < 0 || !dono(T.G.j[p].frente) && !dono(V.j[p].frente) ? -1 : i; }
function devolver(Q, T, V, p, c, i, espera) {
  const z = document.querySelector(`.terreno.${p === T.eu ? 'meu' : 'dele'} .tras`), s = z && z.children[i], meu = p === T.eu ? document.querySelector(`.mao .carta[data-uid="${c.uid}"]`) : null, alvo = meu || T.lugar(p, 'jogador'), k = dono(T.G.j[p].frente) || dono(V.j[p].frente); if (!s || !alvo) return null;
  return puxar(Q, T, () => T.lugar(p, k.slot), T.centro(s), alvo, meu ? meu.outerHTML.replace(/data-uid="\d+"/, '') : T.cartaHTML(c.id, { face: T.C[c.id] }), !!meu, espera);
}
/* Depois de a mesa mudar: quem ganhou fios, quem surgiu e quem saiu. */
function contar(Q, T, V, novos, saem, rotular) {
  const l = [];
  T.G.j.forEach((P, p) => {
    const k = dono(P.frente), era = dono(V.j[p].frente), ka = () => T.lugar(p, k.slot);
    if (k) P.frente.forEach(n => {
      if (!marionete(T, n)) return; const v = V.j[p].frente.find(a => a && a.uid === n.uid), mais = n.fios - (v ? v.fios : 0), novo = !v && TRIO.includes(n.id); if (mais <= 0 && !novo) return;
      if (mais > 0 && !l.length) { const o = T.centro(ka()); rotular('Fios de Chakra', { x: Math.max(100, Math.min(innerWidth - 100, o.x)), y: o.y + o.h * .62 }); }
      l.push(ligar(Q, T, ka, () => T.lugar(p, n.slot), mais > 0 ? `+${mais}/+${mais}` : '', (v ? 120 : novo ? 420 : 560) + l.length * 120));
    });
    const de = k || era; if (!de) return; const caiu = saem.find(s => s.p === p && s.id === KANKURO), O = k ? T.centro(ka()) : caiu && caiu.k; if (!O) return;
    saem.filter(s => s.p === p && s !== caiu && marionete(T, s)).forEach(s => romper(Q, T, mao(O), s.k, 0));
    if (!k) P.frente.forEach(n => { const v = n && V.j[p].frente.find(a => a && a.uid === n.uid); if (v && marionete(T, n) && (TRIO.includes(n.id) || v.fios > 0)) romper(Q, T, mao(O), T.centro(T.lugar(p, n.slot)), 0); });   // o marionetista caiu: todos os fios se partem
  });
  return l.length ? Promise.all(l) : null;
}
return { feixe, pontas, mao, ligar, romper, atacar, bateu, voltou, devolver, contar, limpar: bateu, KANKURO };
})();
