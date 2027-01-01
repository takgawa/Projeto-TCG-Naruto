/* Animações feitas no editor (js/editor.js): uma folha de quadros iguais, já recortada, tocada sobre a mesa. O mesmo desenho serve à prévia
 * do editor e ao duelo de teste. Uma animação é { img, cw, ch, col, seq: [ms de cada quadro], bate, onde, tam, dx, dy, gira, luz, fundir }:
 * bate é o quadro em que o golpe acerta; onde, 'alvo', 'projetil' (vai de quem usa até o alvo), 'dono' ou 'tela'; tam, em larguras de carta. */
window.FOLHA_ANIMADA = (() => {
'use strict';
const suave = k => k * k * (3 - 2 * k), total = a => a.seq.reduce((s, m) => s + m, 0), ateBater = a => a.seq.slice(0, a.bate).reduce((s, m) => s + m, 0);
/* t em ms desde o começo; A e B, os centros de quem usa e do alvo, com w e h. */
function desenhar(x, a, t, A, B) {
  let i = 0, r = t; while (i < a.seq.length - 1 && r >= a.seq[i]) r -= a.seq[i++];
  const vai = a.onde === 'projetil' ? suave(Math.min(1, t / Math.max(1, ateBater(a)))) : 1, P = a.onde === 'dono' ? A : { x: A.x + (B.x - A.x) * vai, y: A.y + (B.y - A.y) * vai }, w = B.w || 90;
  const larg = a.tam * w, e = larg / a.cw, ang = a.gira ? Math.atan2(B.y - A.y, B.x - A.x) : 0, k = Math.min(1, r / a.seq[i]);
  const quadro = (n, alfa) => { if (alfa > 0) { x.globalAlpha = alfa; x.drawImage(a.img, n % a.col * a.cw, Math.floor(n / a.col) * a.ch, a.cw, a.ch, -a.cw / 2, -a.ch / 2, a.cw, a.ch); } };
  x.save(); x.globalCompositeOperation = a.luz ? 'lighter' : 'source-over'; x.translate(P.x + a.dx * w, P.y + a.dy * w); x.rotate(ang); x.scale(e, Math.abs(ang) > Math.PI / 2 ? -e : e);   // virado para a esquerda, não fica de cabeça para baixo
  quadro(i, 1); if (a.fundir && i < a.seq.length - 1) quadro(i + 1, suave(Math.max(0, (k - .4) / .6)));
  x.restore(); return i;
}
/* Q são as ferramentas de js/efeitos.js. A promessa termina quando o golpe acerta; o resto segue por cima da mesa. */
const tocar = (Q, a, A, B) => new Promise(ok => { const T = total(a), b = ateBater(a); Q.correr(T, k => { desenhar(Q.x, a, Math.min(T - 1, k * T), A, B); if (k * T >= b) ok(); }).then(ok); });

/* As que valem agora: usar, pelo nome do jutsu; proteger, em quem a Resposta protege do ataque; as outras, pela carta. Vazias fora do duelo de teste. */
const minhas = { usar: new Map(), entrar: new Map(), atacar: new Map(), prender: new Map(), escapar: new Map(), salvar: new Map(), proteger: new Map() };
const limpar = () => Object.values(minhas).forEach(m => m.clear());
/* As animações publicadas (js/do-editor.js). ids são as cartas do duelo; sem eles, todas. Quem já está em minhas fica: no editor, vale a da pessoa. */
const prontas = new Map();
const publicadas = ids => Promise.all(Object.values((window.DO_EDITOR || { anims: {} }).anims).filter(a => !ids || ids.has(a.carta)).map(a => {
  if (!prontas.has(a.arquivo)) prontas.set(a.arquivo, new Promise((ok, erro) => { const i = new Image(); i.onload = () => ok(Object.assign({}, a, { img: i })); i.onerror = () => { prontas.delete(a.arquivo); erro(new Error(a.arquivo)); }; i.src = a.arquivo; }));
  return prontas.get(a.arquivo).then(p => { if (!minhas[a.mapa].has(a.chave)) minhas[a.mapa].set(a.chave, p); }, e => console.warn('animação', e.message));
}));
const ALVO = new Set(['dano', 'preso', 'barreira', 'cura', 'devolve', 'entra', 'marca', 'corrente', 'prende', 'bracos']);
/* Quem o jutsu atinge: os tiros que js/efeitos.js já ligou a ele ou, se não há, o que aconteceu depois dele. */
function jutsus(Q, T, novos, ligados) {
  const C = T.C, G = T.G, r = [];
  novos.forEach((e, i) => {
    const a = e.t === 'usa' && minhas.usar.get(e.nome); if (!a) return;
    const dono = G.j[e.p].frente.find(n => n && [C[n.id].habilidade_ativa, C[n.id].magia_de_assinatura].some(h => h && h.nome === e.nome)), de = T.lugar(e.p, dono ? dono.slot : 'jogador'); if (!de) return;
    let l = ligados.filter(t => t.f.nome === e.nome && t.f.p === e.p);
    if (!l.length) for (let j = i + 1; j < novos.length && !['usa', 'impacto', 'turno'].includes(novos[j].t); j++) if (ALVO.has(novos[j].t) && typeof novos[j].slot === 'number') l.push(novos[j]);
    if (!l.length && e.mira) l.push(e.mira);                     // a resposta ainda não resolveu: vale o ninja escolhido
    const depois = novos.slice(i + 1), fim = depois.findIndex(x => x.t === 'usa' || x.t === 'turno'), fere = (fim < 0 ? depois : depois.slice(0, fim)).find(x => x.t === 'dano' && x.slot === 'jogador' && x.p !== e.p), noJogador = fere && T.lugar(fere.p, 'jogador');
    const A = T.centro(de), casa = !dono && T.lugar(e.p, 0); if (casa) A.w = T.centro(casa).w;   // tamanho em larguras de carta, também quando quem usou já caiu
    const casas = [...new Set(l.map(t => `${t.p}-${t.slot}`))].map(k => k.split('-')).map(([p, s]) => T.lugar(+p, +s)).filter(Boolean).map(T.centro);
    r.push(...(a.onde === 'tela' ? [{ x: innerWidth / 2, y: innerHeight / 2, w: A.w }] : a.onde === 'dono' ? [A] : casas.length ? casas : [noJogador ? T.centro(noJogador) : A]).map(B => tocar(Q, a, A, B)));
  });
  return r;
}
/* A Resposta ou Armadilha usada num ataque, em cima de quem seria atingido: o ninja atacado ou, no ataque direto, a placa do jogador. Toca antes da de "usar". */
function protecoes(Q, T, novos) {
  const r = [];
  for (const e of novos) {
    const a = e.t === 'usa' && e.guarda && minhas.proteger.get(e.guarda.id), l = a && T.lugar(e.p, e.guarda.slot); if (!l) continue;
    const c = T.centro(l), casa = T.lugar(e.p, 0); if (e.guarda.slot === 'jogador' && casa) c.w = T.centro(casa).w;
    r.push(tocar(Q, a, c, a.onde === 'tela' ? { x: innerWidth / 2, y: innerHeight / 2, w: c.w } : c));
  }
  return r;
}
/* O selo do Shiki Fūjin, no ninja que guarda o preso: ao prender e ao escapar (Romper o Selo, 3 de Fúria ou o Jinchūriki derrotado).
   A animação posta na Kushina vale para todo Uzumaki que não tenha a sua. */
const KUSHINA = 'fogo-kushina-uzumaki-pimenta-sangrenta', DANZO = 'fogo-danzo-shimura-lider-da-raiz';   // só ele tem o Izanagi
function selos(Q, T, novos) {
  const r = [];
  for (const e of novos) {
    if (e.t === 'izanagi') { const a = minhas.salvar.get(DANZO), l = a && T.lugar(e.p, e.slot); if (l) { const c = T.centro(l); r.push(tocar(Q, a, c, a.onde === 'tela' ? { x: innerWidth / 2, y: innerHeight / 2, w: c.w } : c)); } continue; }
    const m = e.t === 'prende' ? minhas.prender : e.t === 'rompe' || e.t === 'escapa' ? minhas.escapar : null, g = e.t === 'prende' ? e.em : e; if (!m) continue;
    const a = m.get(g.id) || m.get(KUSHINA), l = a && T.lugar(g.p, g.slot); if (!l) continue; const c = T.centro(l);
    r.push(tocar(Q, a, c, a.onde === 'tela' ? { x: innerWidth / 2, y: innerHeight / 2, w: c.w } : c));
  }
  return r;
}
return { DANZO, desenhar, tocar, total, ateBater, minhas, limpar, publicadas, jutsus, protecoes, selos };
})();
