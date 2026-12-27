/* Histórico de batalhas: grava cada partida para rever turno a turno (a tela do replay é js/replay.js).
 * Não guarda vídeo: guarda a semente, os dois decks e as respostas, e o motor refaz a partida igual. Junto vão:
 * - marcas: um resumo do estado depois de cada jogada. Se uma regra ou carta mudar depois, o replay percebe em qual jogada
 *   a partida deixa de bater, em vez de mostrar uma partida que não aconteceu;
 * - o registro em texto, como foi escrito no dia.
 * Com a conta Google, ficam as últimas MAX neste navegador e, com as regras do banco publicadas, também na conta:
 *   usuarios/<uid>/historico/<oficial ou teste>/lista/<id> (resumo) e .../partidas/<id> (partida inteira).
 * Sem conta, só a partida mais recente, até fechar a página. */
(function (raiz) {
'use strict';
const { criarPartida, C } = raiz.MOTOR, D = DECKS, MAX = 30, CABE = 60000;
const ONDE = window.TESTE ? 'teste' : 'oficial', MARCA = '===== DADOS DO REPLAY: não mude nada daqui para baixo =====';
const ID = /^b[a-z0-9]{1,16}$/, NIVEL = { facil: 'Fácil', normal: 'Normal', dificil: 'Difícil' };
const nomes = lado => lado ? ['Rival', 'Você'] : ['Você', 'Rival'];

// ---------- guardar neste navegador ----------
const kLista = uid => 'batalhas:' + uid, kUma = (uid, id) => `batalha:${uid}:${id}`;
const ler = k => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } };
const por = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } };
const tirar = k => { try { localStorage.removeItem(k); } catch (e) { /* sem armazenamento */ } };
const lista = uid => { const l = uid ? ler(kLista(uid)) : null; return Array.isArray(l) ? l.map(limparResumo).filter(Boolean) : []; };
function gravarLista(uid, l) {
  l.sort((a, b) => b.t - a.t); l.splice(MAX).forEach(r => tirar(kUma(uid, r.id)));
  return por(kLista(uid), l);
}
function gravar(uid, p) {
  const l = lista(uid).filter(r => r.id !== p.id); l.push(resumir(p));
  while (!por(kUma(uid, p.id), p)) {                           // sem espaço: sai a mais antiga
    l.sort((a, b) => b.t - a.t); const v = l.pop(); if (!v || v.id === p.id) return; tirar(kUma(uid, v.id));
  }
  gravarLista(uid, l);
}
/* O que a lista mostra, sem abrir a partida. */
const resumir = p => ({ id: p.id, t: p.t, l: p.l, tipo: p.tipo, d: p.d.map(d => ({ n: d.n, p: d.p })), f: p.f && p.f.v, u: p.u, q: p.r.length, e: p.e ? 1 : 0, sala: p.sala });

/* Tudo que vem do banco ou de um arquivo passa por aqui antes de ir para a tela. */
const inteiro = (n, a, b) => Number.isInteger(n) && n >= a && n <= b;
const carta = id => typeof id === 'string' && Object.prototype.hasOwnProperty.call(C, id);
function limparResumo(r) {
  if (!r || !ID.test(r.id) || !Number.isFinite(r.t) || !Array.isArray(r.d) || r.d.length !== 2 || !r.d.every(Boolean)) return null;
  return { id: r.id, t: r.t, l: r.l ? 1 : 0, tipo: r.tipo === 'online' || NIVEL[r.tipo] ? r.tipo : 'normal', d: r.d.map(d => ({ n: D.limpo(d.n) || 'Deck', p: carta(d.p) ? d.p : null })),
    f: [-1, 0, 1].includes(r.f) ? r.f : null, u: inteiro(r.u, 0, 999) ? r.u : 0, q: inteiro(r.q, 0, 9999) ? r.q : 0, e: r.e ? 1 : 0, sala: typeof r.sala === 'string' ? r.sala : undefined };
}
const texto = (s, n) => String(s).slice(0, n);
function limpar(p) {
  const b = p && Array.isArray(p.r) && limparResumo(Object.assign({}, p, { f: null, q: p.r.length }));
  if (!b || !inteiro(p.s, 0, 4294967295) || p.r.length > 6000) return null;
  const d = p.d.map((x, i) => ({ i: /^[a-z0-9-]{1,60}$/.test(x.i) ? x.i : 'proprio', n: b.d[i].n, p: b.d[i].p, c: Array.isArray(x.c) ? x.c.filter(y => Array.isArray(y) && typeof y[0] === 'string' && inteiro(y[1], 1, 40)).map(y => [y[0].slice(0, 80), y[1]]) : [] }));
  const vale = r => r === 't' || inteiro(r, 0, 9999) || Array.isArray(r) && r.length <= 10 && r.every(u => inteiro(u, 0, 99999));
  if (d.some(x => !x.c.length) || !p.r.every(vale)) return null;
  return { id: b.id, t: b.t, l: b.l, tipo: b.tipo, u: b.u, sala: b.sala, v: p.v, s: p.s, d, r: p.r, m: Array.isArray(p.m) ? p.m.map(x => typeof x === 'string' ? x : null) : [],
    g: Array.isArray(p.g) ? p.g.slice(0, 5000).map(x => texto(x, 300)) : [], f: p.f && [-1, 0, 1].includes(p.f.v) ? { v: p.f.v, m: texto(p.f.m, 80), x: p.f.x ? 1 : 0 } : null, e: p.e ? { m: texto(p.e.m, 200) } : null };
}

// ---------- gravar enquanto se joga ----------
/* Estado do jogo em poucas letras: vida, chakra, mãos, mesa e decks dos dois. */
function marcar(M) {
  const G = M.G, s = JSON.stringify([G.turno, G.fase, G.ativo, G.j.map(P => [P.vida, P.ch, P.reserva, P.deck.length, P.cemiterio.length, P.mao.map(c => c.uid), P.campo && P.campo.id,
    P.frente.map(n => n && [n.uid, n.hp, M.atk(n), n.par, n.ilusao, n.barreira ? 1 : 0]), P.tras.map(x => x && x.id)])]);
  let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return (h >>> 0).toString(36);
}
let atual = null;                                              // { p, uid }: a partida em andamento ou a última que acabou
/* Envolve o motor: toda resposta passa por ele, venha da pessoa, do rival, do computador ou do relógio. */
function acompanhar(M, cfg, lado, tipo, sala) {
  const uid = D.dono(), id = 'b' + (cfg.semente >>> 0).toString(36) + lado, antes = uid && limpar(ler(kUma(uid, id)));   // voltou a um duelo online depois de recarregar
  const p = { id, t: antes ? antes.t : Date.now(), l: lado, tipo, u: 0, sala: sala || undefined, v: REDE.VERSAO, s: cfg.semente >>> 0, r: [], m: antes ? antes.m : [], g: [], f: null, e: null,
    d: cfg.decks.map(D.achar).map(d => ({ i: d.id, n: d.nome, p: d.principal, c: d.cartas })) };
  const eu = { p, uid }; atual = eu;
  const guardar = () => {
    p.r = M.respostas; p.u = M.G.turno; p.g = M.G.registro; if (M.G.fim) p.f = { v: M.G.fim.vencedor, m: M.G.fim.motivo, x: / desistiu$/.test(M.G.fim.motivo) ? 1 : 0 };
    if (uid) gravar(uid, p); if (uid && (M.G.fim || p.e)) agendar();
  };
  const responder = M.responder, desistir = M.desistir;
  M.responder = r => {
    try { responder(r); } catch (e) { p.e = { m: String(e && e.message || e) }; guardar(); throw e; }
    p.m[M.respostas.length - 1] = marcar(M); guardar();
  };
  M.desistir = j => { const era = M.G.fim; desistir(j); if (!era) guardar(); };
  eu.falhou = m => { if (!p.e) { p.e = { m }; guardar(); } };
}
const falhou = e => { if (atual) atual.falhou(String(e && e.message || e)); };

// ---------- refazer a partida ----------
const configDe = p => ({ semente: p.s, nomes: nomes(p.l), decks: p.d.map(d => ({ id: d.i, nome: d.n, principal: d.p, cartas: d.c, meu: true })) });
/* Joga a partida inteira de uma vez e devolve o roteiro:
   passos: o que responder em cada jogada ({ r } ou { desiste }); itens: linhas da lista, { k: jogada, turno: 1 } ou { k, j: de quem, l: [frases] };
   parou: motivo de não ir até o fim, ou ''; resto: o registro do dia a partir dali. */
function roteiro(p) {
  const cfg = configDe(p), quem = cfg.nomes, itens = [], passos = []; let M = null, parou = '', lidas = 0;
  const MUDOU = 'As regras ou as cartas mudaram depois desta partida. O replay vai até onde ela ainda acontece igual. O resto está no registro escrito no dia.';
  const novas = (k, j, padrao) => {
    let it = null; const l = M.G.registro.slice(lidas); lidas = M.G.registro.length;
    if (!l.length || l[0].startsWith('—')) itens.push(it = { k, j, l: [padrao], calmo: 1 });
    l.forEach(x => { if (x.startsWith('—')) { itens.push({ k, turno: 1, l: [x.replace(/^— | —$/g, '')] }); it = null; j = M.G.ativo; } else if (it && !it.calmo) it.l.push(x); else itens.push(it = { k, j, l: [x] }); });
  };
  try {
    if (p.d.some(d => d.c.some(([id]) => !carta(id)))) throw new Error('carta');
    M = criarPartida(cfg);
    for (const r of p.r) {
      const q = M.pedido, k = passos.length; if (!q) { parou = MUDOU; break; }
      const o = r !== 't' && q.tipo !== 'mulligan' ? q.ops[r] : null, antes = M.G.registro.length;
      M.responder(r);
      if (p.m[k] && p.m[k] !== marcar(M)) { parou = MUDOU; lidas = antes; break; }
      passos.push({ r }); novas(k + 1, q.j, o ? `${quem[q.j]}: ${o.txt}` : `${quem[q.j]}: jogada`);
    }
  } catch (e) { parou = MUDOU; }
  const resto = parou ? p.g.slice(lidas) : [];
  if (!parou && p.f && p.f.x && M.pedido) { passos.push({ desiste: 1 - p.f.v }); itens.push({ k: passos.length, j: 1 - p.f.v, l: [`${quem[1 - p.f.v]} desistiu.`] }); }
  if (!parou && p.e) parou = `A partida parou aqui com um erro do jogo: ${p.e.m}.`;
  return { cfg, passos, itens, parou, resto };
}

// ---------- arquivo ----------
const doisDig = n => String(n).padStart(2, '0');
const quando = t => { const d = new Date(t); return `${doisDig(d.getDate())}/${doisDig(d.getMonth() + 1)}/${d.getFullYear()} ${doisDig(d.getHours())}:${doisDig(d.getMinutes())}`; };
const resultado = r => { const v = r.f && typeof r.f === 'object' ? r.f.v : r.f; return r.e ? 'Erro no jogo' : v === null || v === undefined ? 'Não terminou' : v < 0 ? 'Empate' : v === r.l ? 'Vitória' : 'Derrota'; };
const contra = r => r.tipo === 'online' ? 'Online' : `Computador, ${NIVEL[r.tipo]}`;
/* Um arquivo só: a partida em texto, para ler, e no fim os dados, para abrir de novo no replay. */
function escrever(p) {
  const R = roteiro(p), l = [`Duelo de Vilas${window.TESTE ? ' (versão de teste)' : ''}: registro da partida`, '', `Você: ${p.d[p.l].n}`, `Rival: ${p.d[1 - p.l].n}`, `Partida: ${contra(p)}, ${quando(p.t)}`,
    `Resultado: ${resultado(p)}${p.f ? ` (${p.f.m === 'A vida do adversário acabou' ? p.f.v === p.l ? 'a vida do rival acabou' : 'a sua vida acabou' : p.f.m})` : ''}, ${p.u} turnos`, '', 'O número é o da jogada no replay.'];
  R.itens.forEach(i => { if (i.turno) l.push('', i.l[0]); else i.l.forEach((x, n) => l.push(`${n ? '     ' : String(i.k).padStart(4) + ' '} ${x}`)); });
  if (R.parou) l.push('', R.parou, ...R.resto);
  return l.concat('', MARCA, JSON.stringify(Object.assign({}, p, { sala: undefined })), '').join('\r\n');
}
const simples = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const nomeArquivo = p => { const d = new Date(p.t); return `duelo-${d.getFullYear()}-${doisDig(d.getMonth() + 1)}-${doisDig(d.getDate())}-${doisDig(d.getHours())}h${doisDig(d.getMinutes())}-${simples(p.d[p.l].n)}-x-${simples(p.d[1 - p.l].n)}`; };
function baixar(p) {
  const a = document.createElement('a'), u = URL.createObjectURL(new Blob(['\ufeff' + escrever(p)], { type: 'text/plain;charset=utf-8' }));
  a.href = u; a.download = nomeArquivo(p) + '.txt';
  document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 10000);
}
async function abrirArquivo(f) {
  let p = null; try { if (f.size < 2e6) { const t = await f.text(), i = t.indexOf(MARCA); if (i >= 0) p = limpar(JSON.parse(t.slice(i + MARCA.length))); } } catch (e) { /* cai no aviso */ }
  if (!p) throw new Error('Esse arquivo não é de uma partida do Duelo de Vilas, ou foi alterado.');
  return p;
}

// ---------- conta ----------
let fila = Promise.resolve(), relogio = null, situacao = '';
const agendar = () => { if (CONTA.logado()) { clearTimeout(relogio); relogio = setTimeout(sincronizar, 1500); } };
const base = () => 'historico/' + ONDE;
async function pedido(caminho, o) { const r = await CONTA.banco(caminho, o); if (!r) return undefined; if (!r.ok) { const e = new Error('banco ' + r.status); e.status = r.status; throw e; } return r.json(); }
const emJogo = r => { const s = REDE.salvo(); return !!(r.f === null && r.sala && s && s.codigo === r.sala); };   // duelo online ainda valendo: o replay mostraria a mão do rival
async function trocar(uid) {
  const n = await pedido(base() + '/lista'); if (n === undefined) return false;
  const nuvem = {}; Object.entries(n || {}).forEach(([id, v]) => { let r = null; try { r = limparResumo(JSON.parse(v)); } catch (e) { /* ignora */ } if (r && r.id === id) nuvem[id] = r; });
  if (D.dono() !== uid) return false;
  const melhor = (a, b) => (a.f !== null) - (b.f !== null) || a.q - b.q;
  const l = lista(uid); Object.values(nuvem).forEach(r => { const i = l.findIndex(x => x.id === r.id); if (i < 0) l.push(r); else if (melhor(r, l[i]) > 0) { l[i] = Object.assign(r, { sala: l[i].sala }); tirar(kUma(uid, r.id)); } });
  gravarLista(uid, l); const ficam = new Set(l.map(r => r.id)), muda = {};
  Object.keys(n || {}).forEach(id => { if (!ficam.has(id)) muda['lista/' + id] = muda['partidas/' + id] = null; });
  const jogando = window.TELA && TELA.M && !TELA.M.G.fim && atual && atual.p.id;
  for (const r of l) {
    if (r.id === jogando && !r.e || emJogo(r) || nuvem[r.id] && melhor(r, nuvem[r.id]) <= 0) continue;
    const p = limpar(ler(kUma(uid, r.id))); if (!p) continue;
    delete p.sala; let t = JSON.stringify(p); if (t.length > CABE) t = JSON.stringify(Object.assign(p, { g: [] })); if (t.length > CABE) continue;
    muda['lista/' + r.id] = JSON.stringify(Object.assign({}, r, { sala: undefined })); muda['partidas/' + r.id] = t;
  }
  // Num pedido só: resumo e partida entram juntos, ou nenhum.
  if (Object.keys(muda).length) await pedido(base(), { method: 'PATCH', body: JSON.stringify(muda) });
  return true;
}
function sincronizar() {
  const uid = D.dono(); if (!uid) return fila;
  return fila = fila.then(async () => {
    let s = ''; if (D.dono() !== uid) return;
    try { if (await trocar(uid)) s = 'conta'; } catch (e) { s = e.status === 401 || e.status === 403 ? 'aparelho' : 'falhou'; }
    if (s) situacao = s; dispatchEvent(new Event('batalhas'));
  });
}
async function abrir(id) {
  const uid = D.dono(); if (atual && atual.p.id === id) return limpar(JSON.parse(JSON.stringify(atual.p)));
  let p = limpar(ler(kUma(uid, id)));
  if (!p) { const t = await pedido(`${base()}/partidas/${id}`); p = t ? limpar(JSON.parse(t)) : null; if (p && p.id === id && D.dono() === uid) por(kUma(uid, id), p); }
  if (!p || p.id !== id) throw new Error('Não consegui abrir essa partida. Tente de novo com internet.');
  return p;
}

raiz.HISTORICO = { MAX, lista: () => lista(D.dono()), acompanhar, falhou, sincronizar, abrir, abrirArquivo, baixar, nomeArquivo, escrever, roteiro, limpar, marcar, resultado, contra, quando, emJogo,
  get situacao() { return situacao; }, get ultima() { return atual && atual.p; } };
})(window);
