/* Editor ao vivo: cartas, decks e animações feitos pela pessoa, com prévia, porcentagem de vitória e duelo de teste.
 * Tudo fica neste aparelho (IndexedDB) e só vale aqui e no duelo de teste. Quem mexe nas cartas é js/edicoes.js; nas folhas, js/recorte.js.
 * Só na página editor.html: tela.js chama EDITOR.abrir ao abri-la e ao voltar do duelo de teste, e EDITOR.sair antes disso. */
window.EDITOR = (() => {
'use strict';
const { C, D, PALAVRAS } = MOTOR, X = EDICOES, R = RECORTE, FA = FOLHA_ANIMADA, $ = (s, e = document) => e.querySelector(s);
const esc = t => String(t == null ? '' : t).replace(/[&<>"]/g, x => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[x]));
const num = (x, c = 1) => x.toFixed(c).replace('.', ','), semAcento = t => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(), novoId = p => p + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
const TIPO = { personagem: 'Ninja', tecnica: 'Técnica', resposta: 'Resposta', armadilha: 'Armadilha', suporte: 'Suporte', campo: 'Campo' }, PAIS = { fogo: 'País do Fogo', vento: 'País do Vento', chuva: 'País da Chuva', neutra: 'Neutra, sem país' };
const VISUAL = { '': 'Só o brilho comum', katon: 'Fogo', bolaDeFogo: 'Bola de fogo', dragaoDeFogo: 'Dragão de fogo', raiton: 'Raio', chidori: 'Chidori', raikiri: 'Raikiri', rasengan: 'Rasengan', vento: 'Vento', areia: 'Areia', ouro: 'Ouro', chakra: 'Chakra', negro: 'Chamas negras', metal: 'Lâminas', genjutsu: 'Genjutsu' };
const MOMENTO = { usar: 'Ao usar a carta', ativa: 'Ao usar a habilidade ativa', assinatura: 'Ao usar a assinatura', entrar: 'Quando o ninja entra em campo', atacar: 'Quando o ninja acerta um ataque', prender: 'Quando prende um ninja com o selo', escapar: 'Quando o preso escapa ou o selo é rompido', salvar: 'Quando o Izanagi salva o ninja', proteger: 'No ninja protegido do ataque' };
const copia = o => JSON.parse(JSON.stringify(o)), vazio = o => !Object.keys(o).length, celular = () => matchMedia('(max-width:899px)').matches;
let T = null, E = null, artes = {}, folhas = {}, aberto = false, aba = 'cartas', sel = null, alvoArte = 0, busca = '', filtro = 'todas', aviso = '';

/* ---------- guardar neste aparelho ---------- */
const BANCO = 'editor-teste'; let banco = null;
const abreBanco = () => banco = banco || new Promise((ok, erro) => { const r = indexedDB.open(BANCO, 1); r.onupgradeneeded = () => r.result.createObjectStore('kv'); r.onsuccess = () => ok(r.result); r.onerror = () => erro(r.error); });
const pedido = (modo, f) => abreBanco().then(b => new Promise((ok, erro) => { const t = b.transaction('kv', modo), r = f(t.objectStore('kv')); t.oncomplete = () => ok(r && r.result); t.onerror = t.onabort = () => erro(t.error); }));
const falhou = e => { console.warn('editor', e); recado('Não consegui guardar neste aparelho. Baixe o arquivo na aba Guardar para não perder.'); };
const ler = k => pedido('readonly', s => s.get(k)), por_ = (k, v) => pedido('readwrite', s => s.put(v, k)).catch(falhou), tira = k => pedido('readwrite', s => s.delete(k)).catch(falhou);
let tGuarda = 0; const guardar = () => { clearTimeout(tGuarda); tGuarda = setTimeout(guardaJa, 250); }, guardaJa = () => { clearTimeout(tGuarda); tGuarda = 0; if (E) por_('estado', copia(E)); };
addEventListener('pagehide', () => { if (tGuarda) guardaJa(); });

const EM_BRANCO = () => ({ cartas: {}, novas: {}, decks: [], anims: {}, deck: D.decks[0].id, rival: D.decks[1].id });
/* O exemplo pronto: um Campeão, uma Técnica, um deck com os dois e uma animação cortada de uma folha do jogo. */
function exemplo() {
  const camp = 'minha-exemplo1', tec = 'minha-exemplo2', base = D.decks.find(d => d.id === 'deck-sasuke');
  return {
    novas: {
      [camp]: { nome: 'Ninja do Trovão', titulo: 'Carta de exemplo', pais: 'fogo', categoria: 'personagem', campeao: true, custo: 5, atk: 4, hp: 6, caracteristicas: ['Raiton', 'Ninjutsu'], palavras: [], simbolo: '雷', visual: 'raiton', blocos: [{ quando: 'entrar', faz: 'dano', em: 'rival', q: 1, v: 2 }, { quando: 'ativa', faz: 'paralisar', em: 'rival', q: 1, v: 1 }, { quando: 'assinatura', faz: 'dano', em: 'rivais', v: 3 }], nomeAtiva: 'Toque Elétrico', ativa: 2, nomeAssinatura: 'Tempestade', assinatura: 5 },
      [tec]: { nome: 'Corrente de Raios', titulo: '', pais: 'fogo', categoria: 'tecnica', custo: 3, caracteristicas: ['Raiton', 'Ninjutsu'], palavras: [], simbolo: '鎖', visual: 'raiton', blocos: [{ quando: 'usar', faz: 'dano', em: 'rivais', v: 2 }, { quando: 'usar', faz: 'comprar', v: 1 }] },
    },
    deck: { id: 'edit-exemplo', nome: 'Exemplo Trovão', base: base.id, cartas: base.cartas.map(([id, q]) => [id === 'fogo-sasuke-uchiha-genin' ? camp : id === 'neutra-shuriken' ? tec : id, q]) },
    anim: { nome: 'Raio de exemplo', carta: tec, momento: 'usar', corte: Object.assign(R.novo({ jogo: 'chidori' }, 4, 4), { bate: 8, tam: 2.4, ordem: R.emOrdem(16, 70) }) },
  };
}
function porExemplo(e) { const x = exemplo(); Object.assign(e.novas, x.novas); e.decks = e.decks.filter(d => d.id !== x.deck.id).concat(x.deck); e.anims['anim-exemplo'] = x.anim; e.deck = x.deck.id; return e; }

/* Confere tudo o que entra: o que estava guardado e o arquivo que a pessoa abre. */
function limparTudo(b) {
  const r = EM_BRANCO(); if (!b || typeof b !== 'object') return r;
  for (const [id, n] of Object.entries(b.novas || {}).slice(0, 200)) { const l = X.limparNova(id, n); if (l) { delete l.id; delete l.criada; r.novas[id] = l; } }
  const existe = id => D.cartas.some(c => c.id === id) || !!r.novas[id];
  for (const [id, e] of Object.entries(b.cartas || {})) if (Object.hasOwn(C, id) && !r.novas[id] && D.cartas.some(c => c.id === id)) { const l = X.limpar(id, e); if (!vazio(l)) r.cartas[id] = l; }
  for (const d of (Array.isArray(b.decks) ? b.decks : []).slice(0, 60)) if (d && /^edit-[a-z0-9]{4,24}$/.test(d.id) && Array.isArray(d.cartas) && !r.decks.some(x => x.id === d.id)) r.decks.push({ id: d.id, nome: DECKS.limpo(d.nome) || 'Meu deck', base: D.decks.some(x => x.id === d.base) ? d.base : null, cartas: d.cartas.filter(x => Array.isArray(x) && existe(x[0]) && Number.isInteger(x[1]) && x[1] > 0).map(([id, q]) => [id, Math.min(DECKS.COPIAS, q)]).slice(0, 80) });
  for (const [id, a] of Object.entries(b.anims || {}).slice(0, 100)) { const corte = a && R.limpar(a.corte); if (/^anim-[a-z0-9]{4,24}$/.test(id) && corte) r.anims[id] = { nome: DECKS.limpo(a.nome) || 'Animação', carta: existe(a.carta) ? a.carta : null, momento: Object.hasOwn(MOMENTO, a.momento) ? a.momento : 'usar', corte }; }
  if (typeof b.deck === 'string' && (r.decks.some(d => d.id === b.deck) || DECKS.achar(b.deck))) r.deck = b.deck;
  if (D.decks.some(d => d.id === b.rival)) r.rival = b.rival;
  return r;
}
/* O que já foi publicado e não está neste aparelho entra como edição, para a pessoa poder continuar dele. */
const comPublicadas = e => { const p = X.publicado(); e.cartas = Object.assign(copia(p.cartas), e.cartas); e.novas = Object.assign(copia(p.novas), e.novas); return e; };
const imagemOk = u => typeof u === 'string' && /^data:image\/(webp|png|jpeg);base64,[A-Za-z0-9+/=]+$/.test(u);
const enquadre = l => Array.isArray(l) && l.length === 3 && l.every(Number.isFinite) ? [Math.max(0, Math.min(1, l[0])), Math.max(0, Math.min(1, l[1])), Math.max(1, Math.min(6, l[2]))] : [.5, .4, 1];

async function carregar() {
  X.abrir(); let g; try { g = await ler('estado'); } catch (e) { falhou(e); }
  E = comPublicadas(g ? limparTudo(g) : porExemplo(EM_BRANCO()));
  try {
    const ks = await pedido('readonly', s => s.getAllKeys()) || [];
    await Promise.all(ks.map(async k => { if (typeof k !== 'string') return; if (k.startsWith('arte:')) artes[k.slice(5)] = await ler(k); else if (k.startsWith('folha:')) folhas[k.slice(6)] = await ler(k); }));
  } catch (e) { /* o aviso já saiu */ }
}

/* ---------- aplicar, desfazer ---------- */
const passado = []; let ultimaChave = '', ultimaHora = 0;
/* Toda mudança passa por aqui. chave junta num passo só as letras de um mesmo campo. forma: redesenha o formulário também. */
function mexer(f, { chave = '', forma = true } = {}) {
  const agora = Date.now(); if (!chave || chave !== ultimaChave || agora - ultimaHora > 1200) { passado.push(JSON.stringify(E)); if (passado.length > 80) passado.shift(); } ultimaChave = chave; ultimaHora = agora;
  f(); aplicar(); guardar(); if (forma) desenhar(); else { lado(); const b = $('.edi [data-ed=voltar1]'); if (b) b.disabled = false; }
}
function aplicar() {
  X.aplicar(E.cartas, E.novas); X.artes = Object.fromEntries(Object.entries(artes).filter(([, a]) => a && a.grande).map(([id, a]) => [id, { grande: a.grande, perto: a.perto }]));
  for (const [id, e] of Object.entries(E.cartas)) if (e.nome) T.apelido(e.nome, X.original(id).nome);
  for (const [id, n] of Object.entries(E.novas)) if (C[id]) for (const nome of [C[id].categoria !== 'personagem' && C[id].nome, C[id].habilidade_ativa && C[id].habilidade_ativa.nome, C[id].magia_de_assinatura && C[id].magia_de_assinatura.nome]) if (nome) T.vestir(nome, n.visual, id);
}
const nome = c => c.nome + (c.titulo ? ` (${c.titulo})` : ''), nova = id => E.novas[id], edicao = id => E.novas[id] || E.cartas[id] || {};
function por(id, k, v, o) {
  mexer(() => {
    if (nova(id)) { const n = X.limparNova(id, Object.assign({}, E.novas[id], { [k]: v })); delete n.id; delete n.criada; E.novas[id] = n; }
    else { const e = X.limpar(id, Object.assign({}, E.cartas[id], { [k]: v })); if (vazio(e)) delete E.cartas[id]; else E.cartas[id] = e; }
  }, o);
}
let tRecado = 0; function recado(t) { aviso = t; const e = $('#edAviso'); if (e) e.textContent = t; clearTimeout(tRecado); tRecado = setTimeout(() => { aviso = ''; const x = $('#edAviso'); if (x) x.textContent = ''; }, 7000); }

/* ---------- decks ---------- */
const deck = id => E.decks.find(d => d.id === id) || DECKS.achar(id) || null, medido = () => deck(E.deck) || D.decks[0];
const paraJogo = d => { const k = d.cartas.filter(([id]) => C[id] && C[id].campeao).sort((a, b) => b[1] - a[1])[0] || d.cartas[0]; return { id: d.id.startsWith('edit-') ? 'proprio' : d.id, nome: d.nome, titulo: d.titulo || 'Deck do editor', arquetipo: d.arquetipo || '', principal: d.principal && C[d.principal] ? d.principal : k && k[0], cartas: d.cartas, meu: true }; };
const nomeDeck = d => d.id.startsWith('edit-') || d.meu ? d.nome : `${d.nome}, ${d.titulo}`;
const opcoesDeck = (atual, soProntos) => { const g = (t, l) => l.length ? `<optgroup label="${t}">${l.map(d => `<option value="${esc(d.id)}" ${d.id === atual ? 'selected' : ''}>${esc(nomeDeck(d))}</option>`).join('')}</optgroup>` : ''; return (soProntos ? '' : g('Feitos no editor', E.decks) + g('Meus decks', DECKS.meus())) + g('Decks prontos', D.decks); };
const naLista = (d, id) => (d.cartas.find(x => x[0] === id) || [0, 0])[1];
function quantas(d, id, q) { const i = d.cartas.findIndex(x => x[0] === id); q = Math.max(0, Math.min(DECKS.COPIAS, q)); if (i < 0) { if (q) d.cartas.push([id, q]); } else if (q) d.cartas[i] = [id, q]; else d.cartas.splice(i, 1); }
function novoDeck(b) { const d = { id: novoId('edit-'), nome: b ? DECKS.limpo(nomeDeck(b).split(',')[0] + ' editado') : `Deck ${E.decks.length + 1}`, base: b ? b.base || (D.decks.some(x => x.id === b.id) ? b.id : null) : null, cartas: b ? copia(b.cartas) : [] }; E.decks.push(d); E.deck = d.id; return d; }
/* As cartas de um deck com a carta nova no lugar da mais parecida. Um Campeão troca com o do mesmo país. */
function comEla(cartas, id) {
  const d = { cartas: copia(cartas) }, c = C[id], dist = x => Math.abs(C[x].custo - c.custo) + (C[x].categoria === c.categoria ? 0 : 3) + (C[x].criada ? 9 : 0);
  if (c.campeao) { const sai = d.cartas.filter(([x]) => C[x].campeao).sort((a, z) => (C[z[0]].pais === c.pais) - (C[a[0]].pais === c.pais) || z[1] - a[1])[0]; if (sai) d.cartas = d.cartas.filter(x => x !== sai); quantas(d, id, sai ? sai[1] : 3); }
  else { let q = 0; for (const [x, n] of d.cartas.filter(([x]) => !C[x].campeao && x !== id).sort((a, z) => dist(a[0]) - dist(z[0])).map(x => x.slice())) { const t = Math.min(n, 3 - q); quantas(d, x, n - t); q += t; if (q >= 3) break; } quantas(d, id, q || 3); }
  return d.cartas;
}
/* Põe a carta no deck medido. Se ele não a aceita (outro país, falta um ninja do elemento), copia o primeiro deck pronto que aceita. */
function deckCom(id) {
  const m = medido(), b = [m, ...D.decks].find(d => !DECKS.problemas(comEla(d.cartas, id)).length) || m, d = b === m && m.id.startsWith('edit-') ? m : novoDeck(b);
  d.cartas = comEla(b.cartas, id); if (b !== m) recado(`O deck ${nomeDeck(m)} não aceita esta carta. Copiei o deck ${nomeDeck(b)} com ela.`);
}

/* ---------- porcentagem de vitória ---------- */
const N = Math.max(1, Math.min(4, (navigator.hardwareConcurrency || 2) - 1)), META = 60; let times = [], conta = null, tMede = 0;
const MECANICA = ['categoria', 'subtipo', 'campeao', 'pais', 'custo', 'atk', 'hp', 'caracteristicas', 'palavras', 'blocos', 'ativa', 'assinatura', 'efeito', 'equipaAtk', 'equipaHp', 'equipaExige'];
const soRegra = o => Object.fromEntries(Object.entries(o).map(([id, e]) => [id, Object.fromEntries(MECANICA.filter(k => e[k] !== undefined).map(k => [k, e[k]]))]).filter(([, e]) => !vazio(e)));
const arquivo = f => { const s = [...document.scripts].find(s => s.src.includes(`/js/${f}.js`)); return s ? s.src : new URL(`js/${f}.js`, location.href).href; };
function ligarTimes() {
  if (times.length) return;
  for (let i = 0; i < N; i++) {
    const t = { w: new Worker('js/editor-trabalho.js?v=2'), livre: false }; times.push(t);
    t.w.onmessage = e => { t.livre = true; const m = e.data; if (m.lote && conta && m.lote.versao === conta[m.lote.qual].versao) { const r = conta[m.lote.qual].r[m.lote.rival]; r.v += m.v; r.n += m.n; r.erros += m.erros; mostrarConta(); } distribuir(); };
    t.w.onerror = e => { console.warn('editor', e.message); conta = null; mostrarConta('Não consegui medir neste aparelho.'); };
    t.w.postMessage({ arquivos: { dados: arquivo('dados'), motor: arquivo('motor'), computador: arquivo('computador'), doEditor: arquivo('do-editor'), edicoes: arquivo('edicoes') } });
  }
}
function pararTimes() { times.forEach(t => t.w.terminate()); times = []; clearTimeout(tMede); if (conta) for (const q of ['antes', 'agora']) if (conta[q]) for (const r of Object.values(conta[q].r)) r.ate = r.n; }
const lote = (versao, cartas, novas, d, v) => ({ versao, cartas, novas, d, r: v && v.versao === versao ? v.r : Object.fromEntries(D.decks.filter(x => x.id !== d.id && x.id !== d.base && x.id !== d.id.replace('edit-', 'deck-minha-')).map(x => [x.id, { v: 0, n: 0, erros: 0, ate: 0 }])) });
function medir() { clearTimeout(tMede); tMede = setTimeout(medeJa, 650); }
function medeJa() {
  if (!aberto) return; const d = medido(); if (DECKS.problemas(d.cartas).length) { conta = null; mostrarConta(); return; }
  const cartas = soRegra(E.cartas), novas = soRegra(E.novas), era = soRegra(X.publicado().cartas), novasEra = soRegra(X.publicado().novas), limpo = l => ({ id: d.id, base: d.base, nome: 'A', cartas: l }), base = d.id.startsWith('edit-') ? d.base && D.decks.find(x => x.id === d.base) : d, chA = JSON.stringify([cartas, novas, d.cartas]);
  const mudou = !!base && (JSON.stringify(cartas) !== JSON.stringify(era) || Object.keys(novasEra).some(id => JSON.stringify(novas[id]) !== JSON.stringify(novasEra[id])) || JSON.stringify(base.cartas) !== JSON.stringify(d.cartas)), chB = base ? 'antes' + JSON.stringify(base.cartas) + d.id : '', velho = conta || {};
  conta = { meta: velho.agora && velho.agora.versao === chA ? velho.meta : META, agora: lote(chA, cartas, novas, limpo(d.cartas), velho.agora), antes: mudou ? lote(chB, era, {}, limpo(base.cartas), velho.antes) : null };
  ligarTimes(); distribuir(); mostrarConta();
}
function distribuir() {
  if (!conta || !aberto) return;
  for (const t of times) {
    if (!t.livre) continue; let m = null;
    for (const qual of ['agora', 'antes']) if (conta[qual]) for (const [id, r] of Object.entries(conta[qual].r)) if (r.ate < conta.meta && (!m || r.ate < m.r.ate)) m = { qual, id, r };
    if (!m) return; const q = conta[m.qual], pos = D.decks.findIndex(d => d.id === m.id); t.livre = false;
    t.w.postMessage({ qual: m.qual, versao: q.versao, cartas: q.cartas, novas: q.novas, deck: q.d, rival: { id: m.id, pos, cartas: D.decks[pos].cartas }, de: m.r.ate, ate: m.r.ate + 10 }); m.r.ate += 10;
  }
}
const soma = q => q ? Object.values(q.r).reduce((s, x) => ({ v: s.v + x.v, n: s.n + x.n }), { v: 0, n: 0 }) : { v: 0, n: 0 }, pct = x => x && x.n ? 100 * x.v / x.n : null;
const margem = x => { const n = x.n + 4, p = (x.v + 2) / n; return 196 * Math.sqrt(p * (1 - p) / n); };   // a conta de js/medir.js
let tMostra = 0; function mostrarConta(erro) { if (erro) { const e = $('#edConta'); if (e) e.innerHTML = `<p class="nota">${erro}</p>`; return; } if (tMostra) return; tMostra = setTimeout(() => { tMostra = 0; const e = $('#edConta'); if (e) { const ab = $('details', e), o = ab && ab.open; e.innerHTML = htmlConta(); const n = $('details', e); if (n && o) n.open = true; } faixaConta(); }, 120); }
/* No celular, o resultado fica numa faixa embaixo, à vista enquanto a pessoa mexe na carta. */
function faixaConta() { const f = $('#edFaixa'); if (!f) return; const p = DECKS.problemas(medido().cartas).length, a = conta && pct(soma(conta.agora)), b = conta && pct(soma(conta.antes)); $('p', f).innerHTML = p ? 'Deck incompleto' : `Vitórias <b>${a == null ? '…' : num(a) + '%'}</b>${b == null ? '' : ` <small>antes ${num(b)}%</small>`}`; $('button', f).disabled = !!p; }
function htmlConta() {
  const d = medido(), p = DECKS.problemas(d.cartas); if (p.length) return `<div class="edFalta"><b>Este deck ainda não pode jogar.</b> ${p.map(esc).join('. ')}.</div>`;
  if (!conta) return '<p class="nota">Preparando as partidas…</p>';
  const a = soma(conta.agora), b = soma(conta.antes), pa = pct(a), pb = pct(b), feito = Object.values(conta.agora.r).every(r => r.n + r.erros >= conta.meta), m = a.n ? margem(a) : 0;
  let diz = pa == null ? 'Jogando as primeiras partidas…' : `Margem de ${num(m)} para mais ou para menos, em ${a.n.toLocaleString('pt-BR')} partidas.`;
  if (pb != null && pa != null && a.n > 200) { const dif = pa - pb, md = Math.hypot(m, margem(b)); diz += Math.abs(dif) <= md ? ' A diferença ainda cabe na margem.' : ` Suas mudanças ${dif > 0 ? 'fortalecem' : 'enfraquecem'} o deck em ${num(Math.abs(dif))} pontos.`; }
  return `<div class="edPlacar">${conta.antes ? `<div><small>Antes</small><b>${pb == null ? '–' : num(pb) + '%'}</b></div>` : ''}<div class="agora"><small>${conta.antes ? 'Com as suas mudanças' : 'Vitórias'}</small><b class="${pb == null || pa == null ? '' : pa >= pb ? 'sobe' : 'desce'}">${pa == null ? '–' : num(pa) + '%'}</b></div></div>
  <p class="nota">${diz}</p>${feito ? '<button class="bt fino" data-ed="precisao">Mais precisão</button>' : '<progress></progress>'}
  <details><summary>Contra cada deck</summary><table>${Object.entries(conta.agora.r).map(([id, r]) => { const x = pct(r), y = conta.antes && pct(conta.antes.r[id]); return `<tr><td>${esc(nomeDeck(deck(id)))}</td>${conta.antes ? `<td>${y == null ? '–' : num(y, 0) + '%'}</td>` : ''}<td>${x == null ? '–' : num(x, 0) + '%'}</td></tr>`; }).join('')}</table></details>`;
}

/* ---------- peças do formulário ---------- */
const op = (l, v) => l.map(([k, t]) => `<option value="${esc(k)}" ${String(k) === String(v ?? '') ? 'selected' : ''}>${esc(t)}</option>`).join('');
const campo = (t, h, dica) => `<label class="edC"><span>${t}</span>${h}${dica ? `<small>${dica}</small>` : ''}</label>`;
const texto = (k, v, max, ph = '') => `<input type="text" data-k="${k}" maxlength="${max}" value="${esc(v)}" placeholder="${esc(ph)}" autocomplete="off">`;
const passo = (t, k, v, [a, b], ex = '') => `<div class="edN"><span>${t}</span><button data-ed="passo" data-k="${k}" data-d="-1" ${ex} aria-label="Menos ${t}">−</button><input type="number" inputmode="numeric" data-k="${k}" ${ex} min="${a}" max="${b}" value="${v}" aria-label="${t}"><button data-ed="passo" data-k="${k}" data-d="1" ${ex} aria-label="Mais ${t}">+</button></div>`;
const secao = (t, h, dica) => `<section class="quadro"><h2>${t}</h2>${dica ? `<p class="nota">${dica}</p>` : ''}${h}</section>`;
const mini = id => `<span class="edMini" style="--cor:${T.cor(id)}">${T.arte(id, 'mini') || `<b class="kanji">${T.kanji(id)}</b>`}</span>`;
const linhaCarta = (id, ex = '') => { const c = C[id]; return `<button class="edL" data-ed="escolhe" data-id="${id}" ${sel === id && aba === 'cartas' ? 'aria-current="true"' : ''}>${mini(id)}<span><b>${c.campeao ? '★ ' : ''}${esc(c.nome)}</b><small>${TIPO[c.categoria]} · custo ${c.custo}${c.atk == null ? '' : ` · ${c.atk}/${c.hp}`}${ex}</small></span></button>`; };
const FILTROS = { todas: 'Todas', minhas: 'Minhas', mudadas: 'Mudadas', campeao: 'Campeões', personagem: 'Ninjas', tecnica: 'Técnicas', outras: 'Outras' };
function achadas(f = filtro) {
  const t = semAcento(busca.trim()), l = Object.keys(E.novas).filter(id => C[id]).reverse().map(id => C[id]).concat(D.cartas.filter(c => !E.novas[c.id])).filter(c => f === 'todas' || f === 'minhas' && c.criada || f === 'mudadas' && (E.cartas[c.id] || artes[c.id]) || f === 'campeao' && c.campeao || f === 'personagem' && c.categoria === f && !c.campeao || f === 'tecnica' && c.categoria === f || f === 'outras' && !['personagem', 'tecnica'].includes(c.categoria));
  return t ? l.filter(c => semAcento(nome(c)).includes(t)).concat(l.filter(c => !semAcento(nome(c)).includes(t) && semAcento(c.texto || '').includes(t))) : l;
}
const listaHTML = () => { const l = achadas(); return l.slice(0, 80).map(c => linhaCarta(c.id, c.criada ? ' · <i>criada</i>' : E.cartas[c.id] || artes[c.id] ? ' · <i>mudada</i>' : '')).join('') + (l.length > 80 ? `<p class="nota">Mais ${l.length - 80}. Use a busca para achar.</p>` : '') || '<p class="nota">Nenhuma carta aqui.</p>'; };
const painelLista = () => `<div class="edLista"><button class="bt golpe" data-ed="criar">Criar carta do zero</button><input type="search" class="busca" id="edBusca" placeholder="Procurar carta" value="${esc(busca)}" autocomplete="off" aria-label="Procurar carta"><select id="edFiltro" aria-label="Mostrar">${op(Object.entries(FILTROS), filtro)}</select><div class="edRola" id="edAchadas">${listaHTML()}</div></div>`;

/* ---------- efeitos por blocos ---------- */
const CARACS = [...new Set(D.cartas.flatMap(c => c.caracteristicas || []))].sort((a, b) => a.localeCompare(b, 'pt'));
const fichas = () => Object.values(C).filter(c => c.ficha || c.criada && c.categoria === 'personagem' && !c.id.startsWith('marionete:')).map(c => [c.id, `${c.nome} ${c.atk}/${c.hp}`]);
function blocoHTML(c, b, i) {
  const u = X.FAZ[b.faz][1], s = (k, l, v, t) => `<label class="edP"><span>${t}</span><select data-b="${i}" data-k="${k}">${op(l, v)}</select></label>`, n = (k, t, a, z) => `<label class="edP curto"><span>${t}</span><input type="number" inputmode="numeric" data-b="${i}" data-k="${k}" value="${b[k] ?? ''}" min="${a}" max="${z}" ${k === 'custo' ? 'placeholder="livre"' : ''}></label>`;
  const p = []; if (u.v) p.push(n('v', b.faz === 'forca' ? 'Ataque' : b.faz === 'paralisar' ? 'Turnos' : b.faz === 'reviver' ? 'Custo até' : 'Quanto', -10, 20)); if (u.h) p.push(n('h', 'Vida', -10, 20)); if (u.palavra) p.push(s('palavra', Object.keys(X.PALAVRAS).map(k => [k, PALAVRAS[k].replace(/ \d+$/, '')]), b.palavra, 'Palavra-chave')); if (u.ficha) p.push(s('ficha', fichas(), b.ficha, 'Qual ninja')); if (u.busca) p.push(s('tipo', Object.entries(X.BUSCA), b.tipo, 'O quê'));
  if (u.alvo) { p.push(s('em', X.alvos(c, b.quando).map(e => [e, X.EM[e]]), b.em, 'Em quem')); if (['rival', 'aliado', 'ninja'].includes(b.em)) p.push(n('q', 'Quantos', 1, 5)); }
  const mais = []; if (u.alvo || u.busca) { mais.push(n('custo', 'Custo até', 0, 12), s('carac', [['', 'Qualquer'], ...CARACS.map(k => [k, k])], b.carac, 'Com a marca')); } if (u.alvo && b.quando !== 'sempre') mais.push(s('estado', [['', 'Qualquer'], ['ferido', 'Só feridos'], ['envenenado', 'Só envenenados'], ['preso', 'Só paralisados ou em ilusão']], b.estado, 'Estado'));
  return `<div class="edB"><div class="edB1">${s('quando', X.quandos(c).map(q => [q, X.QUANDO[q][0]]), b.quando, 'Quando')}${s('faz', X.fazeres(b.quando).map(f => [f, X.FAZ[f][0]]), b.faz, 'O que faz')}</div><div class="edB2">${p.join('')}</div>${mais.length ? `<details ${b.custo != null || b.carac || b.estado ? 'open' : ''}><summary>Só alguns alvos</summary><div class="edB2">${mais.join('')}</div></details>` : ''}<div class="edB3"><p>${esc(frase(c, b))}</p><button class="bt fino" data-ed="bDup" data-i="${i}">Copiar</button><button class="bt fino" data-ed="bTira" data-i="${i}">Tirar</button></div></div>`;
}
const frase = (c, b) => { const t = X.frase(c, b); return T.termo(`${X.QUANDO[b.quando][0]}: ${t}.`); };
const blocosDe = id => edicao(id).blocos || [];
function secaoEfeitos(id) {
  const c = C[id], l = blocosDe(id), velho = !nova(id), doa = velho ? X.doadoras(id) : [];
  if (velho && ['resposta', 'armadilha'].includes(c.categoria)) return secao('O que a carta faz', '', 'O efeito desta carta é próprio dela e aqui só mudam custo, nome, texto e arte. Para outro efeito, crie uma carta nova deste tipo.');
  return secao('O que a carta faz', `${doa.length ? campo(c.categoria === 'tecnica' ? 'Efeito de base' : 'Efeito "Ao entrar" de base', `<select data-k="efeito">${op([['', 'O da própria carta'], ...(c.categoria === 'personagem' && /Ao entrar: /.test(X.original(id).texto || '') ? [['nada', 'Nenhum']] : []), ...doa.filter(d => d.id !== id).map(d => [d.id, 'O de ' + nome(d)])], edicao(id).efeito)}</select>`) : ''}
  ${l.map((b, i) => blocoHTML(c, b, i)).join('')}<button class="bt" data-ed="bPoe">Adicionar efeito</button>`, velho ? 'A carta continua fazendo o que já faz. Os efeitos daqui se somam.' : l.length ? '' : 'Escolha quando acontece, o que faz e em quem. O texto da carta se escreve sozinho.');
}

/* ---------- a carta ---------- */
function formaCarta(id) {
  const c = C[id], e = edicao(id), n = nova(id), ninja = c.categoria === 'personagem', L = X.LIMITE, v = k => X.valor(c, k);
  const nums = [passo('Custo', 'custo', c.custo, L.custo)]; if (ninja) nums.push(passo('Ataque', 'atk', c.atk, L.atk), passo('Vida', 'hp', c.hp, L.hp)); if (c.habilidade_ativa) nums.push(passo('Custo da ativa', 'ativa', c.habilidade_ativa.custo, L.ativa)); if (c.magia_de_assinatura) nums.push(passo('Custo da assinatura', 'assinatura', c.magia_de_assinatura.custo, L.assinatura)); if (n && c.subtipo === 'equipamento') nums.push(passo('Ataque que dá', 'equipaAtk', n.equipaAtk, [-5, 10]), passo('Vida que dá', 'equipaHp', n.equipaHp, [0, 10]));
  const quem = `<div class="edG">${campo('Nome', texto('nome', c.nome === 'Carta sem nome' && n ? '' : c.nome, 28))}${campo(ninja ? 'Título' : 'Subtítulo', texto('titulo', c.titulo, 32, 'opcional'))}${n ? campo('Tipo', `<select data-k="categoria">${op(Object.entries(TIPO), c.categoria)}</select>`) + campo('País', `<select data-k="pais">${op(Object.entries(PAIS), c.pais)}</select>`) + (c.categoria === 'suporte' ? campo('Tipo de suporte', `<select data-k="subtipo">${op([['equipamento', 'Equipamento de um ninja'], ['jutsu_continuo', 'Jutsu contínuo, fica na mesa']], c.subtipo)}</select>`) : '') + campo('Símbolo sem arte', texto('simbolo', n.simbolo, 2, '忍')) : ''}</div>${n && ninja ? `<label class="edS"><input type="checkbox" data-k="campeao" ${c.campeao ? 'checked' : ''}> É um Campeão, com magia de assinatura</label>` : ''}`;
  const ps = new Map((c.palavras_chave || []).map(p => [p.id, p])), chaves = ninja ? secao('Palavras-chave', `<div class="edChips">${Object.entries(X.PALAVRAS).map(([k, max]) => { const p = ps.get(k); return `<span class="edChip" aria-pressed="${!!p}"><button data-ed="palavra" data-p="${k}" aria-pressed="${!!p}">${PALAVRAS[k].replace(/ \d+$/, '')}</button>${p && max ? `<input type="number" inputmode="numeric" data-pv="${k}" min="1" max="${max}" value="${p.valor || 1}" aria-label="Valor de ${PALAVRAS[k]}">` : ''}</span>`; }).join('')}</div>`) : '';
  const marcas = n ? secao(ninja ? 'Elementos e grupos' : 'Elemento e estilo', `<div class="edChips">${['Katon', 'Raiton', 'Fūton', 'Suiton', 'Doton', 'Ninjutsu', 'Taijutsu', 'Genjutsu'].concat(n.caracteristicas).filter((x, i, l) => l.indexOf(x) === i).map(k => `<button class="edChip" data-ed="carac" data-c="${esc(k)}" aria-pressed="${n.caracteristicas.includes(k)}">${esc(k)}</button>`).join('')}</div><div class="edG">${campo('Outra', `<input type="text" id="edCarac" list="edCaracs" maxlength="24" placeholder="Ex.: Uchiha" autocomplete="off"><datalist id="edCaracs">${CARACS.map(k => `<option value="${esc(k)}">`).join('')}</datalist>`)}${c.subtipo === 'equipamento' ? campo('Só para ninja com', texto('equipaExige', n.equipaExige, 24, 'qualquer ninja')) : ''}</div>`, ninja ? 'O ninja só usa jutsus dos elementos que tem.' : 'Um jutsu com elemento pede em campo um ninja desse elemento.') : '';
  const area = (k, t, val, ph) => campo(t, `<textarea data-k="${k}" rows="3" maxlength="500" placeholder="${esc(ph || '')}">${esc(val)}</textarea>`);
  const nomes = n && ninja ? `<div class="edG">${c.habilidade_ativa ? campo('Nome da ativa', texto('nomeAtiva', n.nomeAtiva, 32, 'Habilidade')) : ''}${c.campeao ? campo('Nome da assinatura', texto('nomeAssinatura', n.nomeAssinatura, 32, 'Assinatura')) + campo('Nome da contínua', texto('nomeContinua', n.nomeContinua, 32, 'opcional')) : ''}</div>` : '';
  const textos = secao('Texto', nomes + (n ? area('texto', 'Texto da carta', n.texto, X.textoNova(Object.assign({ id }, n)) || 'Sai dos efeitos, sozinho') : c.habilidade_continua || c.habilidade_ativa ? [['tContinua', 'Habilidade contínua'], ['tAtiva', 'Habilidade ativa'], ['tAssinatura', 'Assinatura']].filter(([k]) => v(k) != null).map(([k, t]) => area(k, t, v(k))).join('') : area('texto', 'Texto da carta', c.texto || '')), n ? 'Deixe vazio e o jogo escreve pelos efeitos. Escrever aqui muda só as palavras, não o que a carta faz.' : 'Muda só o que está escrito, não o que a carta faz.');
  const jutsu = !ninja || c.habilidade_ativa || c.magia_de_assinatura, as = Object.entries(E.anims).filter(([, a]) => a.carta === id);
  const anim = secao('Animação', `${n && jutsu ? campo('Efeito do jogo', `<select data-k="visual">${op(Object.entries(VISUAL), n.visual)}</select>`) : ''}${as.map(([k, a]) => `<button class="edL" data-ed="abreAnim" data-id="${k}"><span><b>${esc(a.nome)}</b><small>${MOMENTO[a.momento]}</small></span></button>`).join('')}<button class="bt" data-ed="novaAnim" data-carta="${id}">Fazer animação com folha de quadros</button>`);
  return `<div class="edForma" data-carta="${id}"><div class="edTit"><button class="bt fino soCel" data-ed="fechaCarta">Voltar às cartas</button><h1 class="menor">${esc(c.nome)}</h1>${n ? '<button class="bt fino" data-ed="dupCarta">Duplicar</button><button class="bt fino" data-ed="apagaCarta">Apagar carta</button>' : `<button class="bt fino" data-ed="copiaCarta">Criar uma parecida</button>${E.cartas[id] || artes[id] ? '<button class="bt fino" data-ed="original">Voltar ao original</button>' : ''}`}</div>
  ${secao(n ? 'Que carta é' : 'Nome', quem)}${secao('Números', `<div class="edNs">${nums.join('')}</div>`)}${secaoEfeitos(id)}${chaves}${marcas}${secaoArte(id)}${textos}${anim}</div>`;
}

/* ---------- arte ---------- */
const imgs = new Map(), abrindo = new Map(), abreImg = async u => { if (imgs.has(u)) return imgs.get(u); if (!abrindo.has(u)) abrindo.set(u, R.abrir(u).then(i => { imgs.set(u, i); return i; }).finally(() => abrindo.delete(u))); return abrindo.get(u); };
const chaveArte = id => alvoArte && C[id].campeao ? id + '--assinatura' : id;
function secaoArte(id) {
  const k = chaveArte(id), a = artes[k];
  return secao('Arte', `${C[id].campeao ? `<div class="segmento"><button data-ed="alvoArte" data-v="0" aria-pressed="${!alvoArte}">Do ninja</button><button data-ed="alvoArte" data-v="1" aria-pressed="${!!alvoArte}">Da assinatura</button></div>` : ''}
  ${a ? `<div class="edCortes">${[['g', 'Carta aberta'], ['p', 'Na mesa e na mão']].map(([q, t]) => `<figure><canvas class="edCorte" data-q="${q}" width="240" height="320" aria-label="Arraste para enquadrar"></canvas><figcaption>${t}</figcaption><input type="range" data-zoom="${q}" min="1" max="4" step="0.02" value="${a[q][2]}" aria-label="Aproximar, ${t}"></figure>`).join('')}</div>` : ''}
  <div class="edBts"><label class="bt">${a ? 'Trocar imagem' : 'Escolher imagem'}<input type="file" id="edArte" accept="image/*" hidden></label>${a ? '<button class="bt" data-ed="tiraArte">Tirar a arte nova</button>' : ''}</div>`, a ? 'Arraste a imagem para enquadrar e use a barra para aproximar.' : 'Imagem em pé, 3 por 4, fica melhor. Dá para enquadrar depois.');
}
function pintaCorte(x, W, H, i, [cx, cy, z]) { const iw = i.naturalWidth, ih = i.naturalHeight, w = Math.min(iw, ih * W / H) / z, h = w * H / W, sx = Math.max(0, Math.min(iw - w, cx * iw - w / 2)), sy = Math.max(0, Math.min(ih - h, cy * ih - h / 2)); x.fillStyle = '#16242f'; x.fillRect(0, 0, W, H); x.imageSmoothingQuality = 'high'; x.drawImage(i, sx, sy, w, h, 0, 0, W, H); return [w / iw, h / ih]; }
async function assaArte(k) {
  const a = artes[k]; if (!a) return; const i = await abreImg(a.src); if (artes[k] !== a) return;
  const faz = (W, H, c) => { const t = document.createElement('canvas'); t.width = W; t.height = H; pintaCorte(t.getContext('2d'), W, H, i, c); return t.toDataURL('image/jpeg', .9); };
  a.grande = faz(480, 640, a.g); a.perto = faz(240, 320, a.p); por_('arte:' + k, a); aplicar(); lado();
}
let tArte = 0; const assaDepois = k => { clearTimeout(tArte); tArte = setTimeout(() => assaArte(k), 180); };
async function pintaCortes() { const a = sel && artes[chaveArte(sel)]; if (!a) return; const i = await abreImg(a.src).catch(() => null); if (i && sel && artes[chaveArte(sel)] === a) document.querySelectorAll('.edi .edCorte').forEach(c => pintaCorte(c.getContext('2d'), 240, 320, i, a[c.dataset.q])); }

/* ---------- deck ---------- */
const ordemC = ([a], [b]) => (C[b].campeao - C[a].campeao) || Object.keys(TIPO).indexOf(C[a].categoria) - Object.keys(TIPO).indexOf(C[b].categoria) || C[a].custo - C[b].custo || C[a].nome.localeCompare(C[b].nome, 'pt');
const linhaDeck = (d, id) => { const q = naLista(d, id), c = C[id]; return `<div class="edL">${mini(id)}<span><b>${c.campeao ? '★ ' : ''}${esc(c.nome)}</b><small>${TIPO[c.categoria]} · custo ${c.custo}${c.atk == null ? '' : ` · ${c.atk}/${c.hp}`}</small></span><span class="qtd"><button class="bt" data-ed="menos" data-id="${id}" ${q ? '' : 'disabled'} aria-label="Tirar ${esc(c.nome)}">−</button><b>${q}</b><button class="bt" data-ed="mais" data-id="${id}" ${q >= DECKS.COPIAS ? 'disabled' : ''} aria-label="Pôr ${esc(c.nome)}">+</button></span></div>`; };
const cabe = () => { const d = medido(), ps = new Set(d.cartas.filter(([id]) => C[id].campeao).map(([id]) => C[id].pais)); return achadas().filter(c => !ps.size || c.criada || c.campeao || c.pais === 'neutra' || ps.has(c.pais) || ['tecnica', 'resposta'].includes(c.categoria)); };
const acharDeck = d => { const l = cabe().filter(c => !naLista(d, c.id)); return l.slice(0, 40).map(c => linhaDeck(d, c.id)).join('') + (l.length > 40 ? `<p class="nota">Mais ${l.length - 40}. Use a busca para achar.</p>` : ''); };
function formaDeck() {
  const d = medido(), meu = d.id.startsWith('edit-');
  return `<div class="edForma"><div class="edBts"><button class="bt golpe" data-ed="deckZero">Criar deck do zero</button><button class="bt" data-ed="deckCopia">Copiar este deck</button>${meu ? '<button class="bt" data-ed="deckApaga">Apagar este deck</button>' : ''}</div>
  ${secao(`${DECKS.total(d.cartas)} de ${DECKS.TOTAL} cartas`, `${campo('Deck', `<select data-ed-deck>${opcoesDeck(d.id)}</select>`)}${meu ? campo('Nome do deck', `<input type="text" id="edNomeDeck" maxlength="24" value="${esc(d.nome)}">`) : '<p class="nota">Este deck é do jogo. Copie para mudar as cartas dele.</p>'}<div class="edDeck">${d.cartas.filter(([id]) => C[id]).sort(ordemC).map(([id, q]) => meu ? linhaDeck(d, id) : linhaCarta(id, ` · ${q} no deck`)).join('') || '<p class="nota">Vazio. Comece por um Campeão: ele diz de que país o deck é.</p>'}</div>`)}
  ${meu ? secao('Pôr cartas', `<div class="edG"><input type="search" class="busca" id="edBusca" placeholder="Procurar carta" value="${esc(busca)}" autocomplete="off" aria-label="Procurar carta"><select id="edFiltro" aria-label="Mostrar">${op(Object.entries(FILTROS), filtro)}</select></div><div class="edDeck" id="edAchadasDeck">${acharDeck(d)}</div>`) : ''}</div>`;
}

/* ---------- animação ---------- */
let modoFolha = 'seq', bateMao = false, janela = { x: null, y: null, fechada: false };   // modoFolha: 'seq' escolhe a sequência, 'caixa' acerta o corte
let anim = null, ponto = 0, pronta = null, donaPronta = null, chavePronta = '', tAssa = 0, vel = 1, tocando = true, relogio = 0, antesT = 0, raf = 0, preso = null, caixaSel = 0, dono = null;
const fonteDe = f => f.jogo ? `imagens/efeitos/${f.jogo}.webp?v=1` : folhas[f.folha], imgDe = f => { const u = fonteDe(f); return u ? abreImg(u) : Promise.reject(new Error('sem folha')); };
const corte = () => E.anims[anim].corte;
/* A folha da animação aberta, com o corte de agora. Abrir a imagem demora no celular: se a pessoa trocou de animação nesse meio tempo, devolve null,
   para a folha de uma não ser pintada nos quadros da outra. */
async function folhaAberta() { const id = anim; if (!id || !E.anims[id]) return null; const f = JSON.stringify(corte().fonte), i = await imgDe(corte().fonte).catch(() => null); return i && aberto && anim === id && E.anims[id] && JSON.stringify(corte().fonte) === f ? i : null; }
const momentos = c => c.categoria === 'personagem' ? [c.habilidade_ativa && 'ativa', c.magia_de_assinatura && 'assinatura', 'entrar', 'atacar', ...((c.caracteristicas || []).includes('Uzumaki') ? ['prender', 'escapar'] : []), c.id === FA.DANZO && 'salvar'].filter(Boolean) : ['resposta', 'armadilha'].includes(c.categoria) ? ['usar', 'proteger'] : ['usar'];
const mexeAnim = (f, o) => mexer(() => { f(corte(), E.anims[anim]); }, o);
function formaAnim() {
  const l = Object.entries(E.anims), a = anim && E.anims[anim], folhasTuas = Object.keys(folhas);
  const criar = secao(a ? 'Outra animação' : 'Nova animação', `<div class="edBts"><label class="bt golpe">Enviar folha de quadros<input type="file" id="edFolha" accept="image/*" hidden></label></div>${campo('Ou começar de uma folha do jogo', `<select id="edDoJogo">${op([['', 'Escolha'], ...R.DO_JOGO.map(j => [j[0], j[1]])], '')}</select>`)}`, 'A folha é uma imagem com os quadros lado a lado, como as que você gera no Gemini. O editor acha sozinho a grade e o fundo.');
  const lista = l.length ? `<div class="edChips">${l.map(([k, x]) => `<button class="edChip" data-ed="abreAnim" data-id="${k}" aria-pressed="${k === anim}">${esc(x.nome)}</button>`).join('')}</div>` : '';
  if (!a) return `<div class="edForma">${lista}${criar}</div>`;
  const c = a.corte, o = c.ordem[ponto] || c.ordem[0], sl = (t, k, min, max, st = 1, dec = 0) => `<label class="edR"><span>${t}</span><input type="range" data-a="${k}" min="${min}" max="${max}" step="${st}" value="${c[k]}"><output>${num(+c[k], dec)}</output></label>`, nn = (t, k, ex) => passo(t, k, c[k], [1, 12], 'data-anim="1"');
  const ops = Object.keys(E.novas).filter(id => C[id]).map(id => C[id]).concat(D.cartas.filter(c => !E.novas[c.id])), carta = a.carta && C[a.carta];
  return `<div class="edForma">${lista}<div class="edTit"><h1 class="menor">${esc(a.nome)}</h1><button class="bt fino" data-ed="dupAnim">Duplicar</button><button class="bt fino" data-ed="apagaAnim">Apagar</button></div>
  ${secao('1. Escolher os quadros', `<div class="segmento">${[['seq', 'Escolher a sequência'], ['caixa', 'Acertar o corte']].map(([k, t]) => `<button data-ed="modoFolha" data-v="${k}" aria-pressed="${modoFolha === k}">${t}</button>`).join('')}</div><canvas id="edFolhaC" class="edTela" aria-label="Folha com os quadros"></canvas>${modoFolha === 'seq' ? `<p class="nota">${inteira(c) ? 'Agora tocam todos, em ordem. Toque no primeiro quadro que você quer e a sequência começa dele.' : `Sequência com ${c.ordem.length} quadro${c.ordem.length > 1 ? 's' : ''}. Toque no próximo ou deslize o dedo de lado por vários. Tocar de novo repete o quadro.`}</p><div class="edBts"><button class="bt" data-ed="sVolta" ${c.ordem.length < 2 || inteira(c) ? 'disabled' : ''}>Tirar o último</button><button class="bt" data-ed="sVai" ${c.ordem.length < 3 || c.ordem.length * 2 - 2 > R.MAX.ordem ? 'disabled' : ''}>Ir e voltar</button><button class="bt" data-ed="pTodos" ${inteira(c) ? 'disabled' : ''}>Recomeçar</button></div>` : `<p class="nota">Toque num quadro para escolher. Arraste para mover a caixa dele ou puxe o canto de baixo para mudar o tamanho.</p><div class="edBts"><button class="bt" data-ed="soltaCaixa" ${c.caixas[caixaSel] ? '' : 'disabled'}>Desfazer esta caixa</button></div>`}<div class="edNs">${nn('Colunas', 'col')}${nn('Linhas', 'lin')}</div><div class="edBts"><button class="bt" data-ed="grade">Achar a grade sozinho</button></div><details ${c.mx || c.my || c.gx || c.gy || c.apara ? 'open' : ''}><summary>Margens e espaços</summary>${sl('Margem dos lados', 'mx', 0, 300)}${sl('Margem de cima e de baixo', 'my', 0, 300)}${sl('Espaço entre colunas', 'gx', 0, 200)}${sl('Espaço entre linhas', 'gy', 0, 200)}${sl('Aparar cada quadro', 'apara', 0, 120)}</details>`)}
  ${secao('2. Tirar o fundo', `<div class="segmento">${[['nada', 'Não tirar'], ['preto', 'Preto'], ['cor', 'Cor lisa']].map(([k, t]) => `<button data-ed="fundo" data-v="${k}" aria-pressed="${c.fundo === k}">${t}</button>`).join('')}</div>${c.fundo === 'nada' ? '' : `${c.fundo === 'cor' ? `<label class="edR"><span>Cor do fundo</span><input type="color" data-a="cor" value="${c.cor}"></label>` : ''}${sl('Quanto tirar', 'tol', 0, 200)}${sl('Borda macia', 'suave', 0, 200)}`}${campo('Centrar cada desenho', `<select data-a="centro">${op([['nada', 'Não mexer'], ['meio', 'No meio do quadro'], ['chao', 'Com os pés na mesma linha']], c.centro)}</select>`)}`)}
  ${secao('3. Ordem e tempo', `<div class="edFita" id="edFita">${c.ordem.map((q, i) => `<button data-ed="ponto" data-i="${i}" aria-pressed="${i === ponto}" class="${i === c.bate ? 'bate' : ''}" aria-label="Quadro ${i + 1}"><canvas data-f="${q.f}" width="64" height="64"></canvas><small>${q.ms} ms</small></button>`).join('')}</div>
    <div class="edBts"><button class="bt fino" data-ed="pMove" data-d="-1">Para trás</button><button class="bt fino" data-ed="pMove" data-d="1">Para a frente</button><button class="bt fino" data-ed="pDup">Repetir</button><button class="bt fino" data-ed="pTira" ${c.ordem.length < 2 ? 'disabled' : ''}>Tirar</button><button class="bt fino" data-ed="pBate" aria-pressed="${ponto === c.bate}">O golpe acerta aqui</button><button class="bt fino" data-ed="pCorta" data-lado="antes" ${ponto ? '' : 'disabled'}>Tirar os de antes</button><button class="bt fino" data-ed="pCorta" data-lado="depois" ${ponto < c.ordem.length - 1 ? '' : 'disabled'}>Tirar os de depois</button><button class="bt fino" data-ed="pTodos">Todos de novo</button></div>
    <div class="edAjuste"><canvas id="edQuadro" class="edTela" width="240" height="240" aria-label="Quadro escolhido, por cima do anterior"></canvas><div><label class="edR"><span>Tempo deste quadro</span><input type="range" data-o="ms" min="20" max="600" step="10" value="${o.ms}"><output>${o.ms}</output></label><label class="edR"><span>Tempo de todos</span><input type="range" id="edRitmo" min="20" max="300" step="5" value="${Math.round(c.ordem.reduce((s, q) => s + q.ms, 0) / c.ordem.length)}"><output>${Math.round(c.ordem.reduce((s, q) => s + q.ms, 0) / c.ordem.length)}</output></label><p class="nota">Arraste o desenho para acertar a posição dele. O quadro anterior aparece apagado, por trás.</p></div></div>
    <label class="edS"><input type="checkbox" data-a="fundir" ${c.fundir ? 'checked' : ''}> Fundir um quadro no outro, para ficar fluido</label>`)}
  ${secao('4. Na mesa', `${campo('Onde aparece', `<select data-a="onde">${op([['alvo', 'Em cima do alvo'], ['projetil', 'Voa de quem usa até o alvo'], ['dono', 'Em quem usa'], ['tela', 'No meio da tela']], c.onde)}</select>`)}${sl('Tamanho', 'tam', .3, 12, .1, 1)}${sl('Mais para o lado', 'dx', -3, 3, .05, 2)}${sl('Mais para baixo', 'dy', -3, 3, .05, 2)}<label class="edS"><input type="checkbox" data-a="gira" ${c.gira ? 'checked' : ''}> Virar na direção do alvo</label><label class="edS"><input type="checkbox" data-a="luz" ${c.luz ? 'checked' : ''}> Somar luz, para fogo e raio</label>`)}
  ${secao('5. Em que carta toca', `<div class="edG">${campo('Nome da animação', `<input type="text" id="edNomeAnim" maxlength="24" value="${esc(a.nome)}">`)}${campo('Carta', `<select id="edCartaAnim">${op([['', 'Nenhuma por enquanto'], ...ops.map(x => [x.id, nome(x)])], a.carta)}</select>`)}${carta ? campo('Quando', `<select id="edMomento">${op(momentos(carta).map(m => [m, MOMENTO[m]]), a.momento)}</select>`) : ''}</div>`)}${criar}</div>`;
}
const inteira = c => c.ordem.length === Math.min(R.MAX.ordem, c.col * c.lin) && c.ordem.every((o, i) => o.f === i);
/* Um toque num quadro da folha: entra no fim da sequência. O primeiro toque troca a ordem automática por uma sequência nova. */
function poeQuadro(k) {
  const c = corte(); if (!inteira(c) && c.ordem.length >= R.MAX.ordem) { recado(`No máximo ${R.MAX.ordem} quadros.`); return; }
  mexer(() => { const c = corte(), ms = c.ordem[0].ms; if (inteira(c)) { c.ordem = []; bateMao = false; } c.ordem.push({ f: k, ms, dx: 0, dy: 0 }); if (!bateMao) c.bate = c.ordem.length >> 1; ponto = c.ordem.length - 1; caixaSel = k; }, { forma: false }); tocando = true; relogio = 0; pintaFolha();
}
/* A janelinha: só a animação, sem as cartas, sempre à vista e arrastável. */
const janelaHTML = () => `<div id="edJanela" class="${janela.fechada ? 'fechada' : ''}" ${janela.x == null ? '' : `style="left:${janela.x}px;top:${janela.y}px;right:auto;bottom:auto"`}><div class="edJ1"><b>Prévia</b><span></span><button data-ed="jFecha" aria-label="${janela.fechada ? 'Abrir a prévia' : 'Recolher a prévia'}">${janela.fechada ? '+' : '−'}</button></div><canvas></canvas></div>`;
function pintaJanela(dentro) {
  const j = $('#edJanela'), t = j && $('canvas', j); if (!t || janela.fechada || !pronta) return; const z = Math.min(2, devicePixelRatio), L = Math.round(t.clientWidth * z); if (t.width !== L) t.width = t.height = L; const x = t.getContext('2d'); x.clearRect(0, 0, L, L);
  if (dentro) FA.desenhar(x, Object.assign({}, pronta, { tam: pronta.cw >= pronta.ch ? 1 : pronta.cw / pronta.ch, dx: 0, dy: 0, gira: false, onde: 'alvo' }), relogio, { x: L / 2, y: L / 2 }, { x: L / 2, y: L / 2, w: L });
  let i = 0, r = relogio; while (i < pronta.seq.length - 1 && r >= pronta.seq[i]) r -= pronta.seq[i++]; $('span', j).textContent = `${i + 1}/${pronta.seq.length}`;
}
async function assaAnim() {
  if (!anim || !E.anims[anim]) return; const id = anim; if (id !== donaPronta) { pronta = null; chavePronta = ''; donaPronta = id; } if (id + JSON.stringify(corte()) === chavePronta) return;
  try { const i = await imgDe(corte().fonte); if (anim === id && E.anims[id]) { const c = corte(), p = R.assar(c, i); pronta = p; chavePronta = id + JSON.stringify(c); if (relogio > FA.total(p)) relogio = 0; const n = $('#edSemFolha'); if (n) n.hidden = true; } } catch (e) { if (anim !== id) return; pronta = null; const n = $('#edSemFolha'); if (n) n.hidden = false; }
}
const assaAnimDepois = () => { clearTimeout(tAssa); tAssa = setTimeout(assaAnim, 90); };
async function pintaFolha() {
  const t = $('#edFolhaC'); if (!t || !anim) return; const i = await folhaAberta(); if (!i || !t.isConnected) return; const c = corte();
  const W = Math.min(900, Math.max(240, t.clientWidth) * Math.min(2, devicePixelRatio)), e = W / i.naturalWidth; t.width = W; t.height = Math.round(i.naturalHeight * e); const x = t.getContext('2d'); x.drawImage(i, 0, 0, t.width, t.height);
  const usados = new Set(c.ordem.map(o => o.f)); x.font = `700 ${Math.round(W / 34)}px sans-serif`; x.textBaseline = 'top';
  for (let k = 0; k < c.col * c.lin; k++) { const [a, b, w, h] = R.caixa(c, k, i.naturalWidth, i.naturalHeight).map(v => v * e); if (!usados.has(k)) { x.fillStyle = '#0009'; x.fillRect(a, b, w, h); } x.lineWidth = k === caixaSel ? 4 : 1.5; x.strokeStyle = '#000a'; x.strokeRect(a + 1, b + 1, w, h); x.strokeStyle = k === caixaSel ? '#ffcf5a' : '#8fd19e'; x.strokeRect(a, b, w, h); if (modoFolha === 'caixa' || inteira(c)) { x.fillStyle = '#000b'; x.fillText(k + 1, a + 7, b + 7); x.fillStyle = '#fff'; x.fillText(k + 1, a + 6, b + 6); }
    else { const onde = c.ordem.map((o, n) => o.f === k ? n + 1 : 0).filter(Boolean); if (onde.length) { const s = onde.length > 3 ? onde.slice(0, 3).join(' ') + '…' : onde.join(' '), l = x.measureText(s).width + W / 45, A = W / 22; x.fillStyle = '#ffcf5a'; x.beginPath(); x.roundRect(a + 5, b + 5, Math.max(A, l), A, A / 2); x.fill(); x.fillStyle = '#2a1a05'; x.textAlign = 'center'; x.fillText(s, a + 5 + Math.max(A, l) / 2, b + 5 + A * .18); x.textAlign = 'start'; } } }
  if (modoFolha === 'seq') return;
  const [a, b, w, h] = R.caixa(c, caixaSel, i.naturalWidth, i.naturalHeight).map(v => v * e), q = W / 32; x.fillStyle = '#ffcf5a'; x.fillRect(a + w - q, b + h - q, q, q);
}
async function pintaFita() {
  const i = await folhaAberta(); if (!i) return; const c = corte(), f = document.querySelectorAll('#edFita canvas'), feitos = {};
  f.forEach(t => { const k = +t.dataset.f, [, , w, h] = R.caixa(c, k, i.naturalWidth, i.naturalHeight), e = 64 / Math.max(w, h); t.getContext('2d').clearRect(0, 0, 64, 64); t.getContext('2d').drawImage(feitos[k] = feitos[k] || R.quadro(i, c, k, 64, 64, e), 0, 0); });
  pintaQuadro(i);
}
async function pintaQuadro(i) {
  const t = $('#edQuadro'); if (!t || !anim) return; i = i || await folhaAberta(); if (!i) return; const c = corte(), x = t.getContext('2d'); x.clearRect(0, 0, 240, 240);
  const o = c.ordem[ponto], v = c.ordem[ponto - 1], m = Math.max(...[o, v].filter(Boolean).map(q => { const b = R.caixa(c, q.f, i.naturalWidth, i.naturalHeight); return Math.max(b[2], b[3]); })), e = 200 / m; t.dataset.e = e;
  for (const [q, a] of [[v, .3], [o, 1]]) if (q) { x.globalAlpha = a; x.drawImage(R.quadro(i, c, q.f, 240, 240, e), q.dx * e, q.dy * e); } x.globalAlpha = .5; x.strokeStyle = '#8fd19e'; x.beginPath(); x.moveTo(120, 0); x.lineTo(120, 240); x.moveTo(0, 120); x.lineTo(240, 120); x.stroke(); x.globalAlpha = 1;
}
/* O palco: duas cartas de verdade e a animação por cima, com o mesmo desenho do duelo. */
function palcoHTML() {
  const a = E.anims[anim], id = a.carta && C[a.carta], camp = medido().cartas.find(([x]) => C[x] && C[x].campeao), A = id && id.categoria === 'personagem' ? id.id : camp ? camp[0] : D.decks[0].principal, B = deck(E.rival).principal;
  return `<div class="edPalco" id="edPalco"><div class="edA">${T.cartaHTML(A, { attr: 'tabindex="-1"' })}</div><div class="edBb">${T.cartaHTML(B, { attr: 'tabindex="-1"' })}</div><canvas></canvas><p id="edSemFolha" hidden>Não achei a imagem desta folha. Envie de novo.</p></div>
  <div class="edBts"><button class="bt fino" data-ed="toca">${tocando ? 'Pausar' : 'Tocar'}</button><div class="segmento">${[.25, .5, 1].map(v => `<button data-ed="vel" data-v="${v}" aria-pressed="${vel === v}">${v === 1 ? 'Normal' : v === .5 ? 'Metade' : 'Um quarto'}</button>`).join('')}</div></div>`;
}
function volta(agora) {
  raf = 0; const p = $('#edPalco'); if (!p || !aberto) return; raf = requestAnimationFrame(volta); const dt = Math.min(60, agora - antesT); antesT = agora; if (!pronta || donaPronta !== anim) { for (const t of [$('canvas', p), $('#edJanela canvas')]) if (t) t.getContext('2d').clearRect(0, 0, t.width, t.height); return; }
  const T_ = FA.total(pronta), era = relogio, b = FA.ateBater(pronta); if (tocando) relogio = (relogio + dt * vel) % (T_ + 500);
  const t = $('canvas', p), r = p.getBoundingClientRect(), z = Math.min(2, devicePixelRatio), W = Math.round(r.width * z), H = Math.round(r.height * z); if (t.width !== W || t.height !== H) { t.width = W; t.height = H; } const x = t.getContext('2d'); x.setTransform(z, 0, 0, z, 0, 0); x.clearRect(0, 0, r.width, r.height);
  const meio = s => { const q = $(s, p).getBoundingClientRect(); return { x: q.left - r.left + q.width / 2, y: q.top - r.top + q.height / 2, w: $(s, p).offsetWidth, h: q.height }; }, A = meio('.edA'), B0 = meio('.edBb'), B = pronta.onde === 'tela' ? { x: r.width / 2, y: r.height / 2, w: B0.w } : pronta.onde === 'dono' || ['prender', 'escapar', 'salvar', 'proteger'].includes(E.anims[anim].momento) ? A : B0;
  if (relogio < T_) FA.desenhar(x, pronta, relogio, A, B); pintaJanela(relogio < T_);
  if (tocando && era < b && relogio >= b && B === B0) { const c = $('.edBb', p); c.classList.remove('bateu'); void c.offsetWidth; c.classList.add('bateu'); }
}
const rodar = () => { if (!raf) { antesT = performance.now(); raf = requestAnimationFrame(volta); } };
/* As animações feitas aqui entram no duelo de teste. */
async function ligarAnims() {
  FA.limpar();
  for (const a of Object.values(E.anims)) { const l = lugarDaAnim(a); if (!l) continue; try { FA.minhas[l[0]].set(l[1], R.assar(a.corte, await imgDe(a.corte.fonte))); } catch (e) { console.warn('editor', a.nome, e); } }
  await FA.publicadas();
}
/* Em que lista de js/folha-animada.js a animação entra, e com que chave. */
function lugarDaAnim(a) {
  const c = a.carta && C[a.carta]; if (!c || !momentos(c).includes(a.momento)) return null;
  return FA.minhas[a.momento] && a.momento !== 'usar' ? [a.momento, c.id] : ['usar', a.momento === 'ativa' ? c.habilidade_ativa.nome : a.momento === 'assinatura' ? c.magia_de_assinatura.nome : c.nome];
}

/* ---------- guardar, enviar ---------- */
const formaArquivo = () => `<div class="edForma">${secao('Mandar para publicar', '<div class="edBts"><button class="bt golpe" data-ed="baixar">Baixar as minhas edições</button></div>', 'Tudo o que você faz aqui fica só neste aparelho. Para entrar no jogo, baixe o arquivo e mande no chat do projeto dizendo o que quer publicar.')}
  ${secao('Abrir edições', '<div class="edBts"><label class="bt">Abrir arquivo<input type="file" id="edAbrir" accept=".json,application/json" hidden></label></div>', 'Serve para continuar em outro aparelho. O arquivo entra no lugar do que está aqui.')}
  ${secao('Exemplo', '<div class="edBts"><button class="bt" data-ed="poeExemplo">Pôr o exemplo de novo</button></div>', 'O exemplo tem um Campeão, uma Técnica, um deck e uma animação, para ver como cada parte funciona.')}
  ${secao('Começar em branco', '<div class="edBts"><button class="bt" data-ed="limpaTudo">Apagar tudo daqui</button></div>', 'Apaga as cartas, os decks, as artes e as animações do editor. Não mexe no jogo nem nos seus decks.')}</div>`;
function baixar() {
  const usadas = new Set(Object.values(E.anims).map(a => a.corte.fonte.folha).filter(Boolean)), b = new Blob([JSON.stringify({ editor: 1, estado: E, artes, folhas: Object.fromEntries(Object.entries(folhas).filter(([k]) => usadas.has(k))) })], { type: 'application/json' }), a = document.createElement('a');
  a.href = URL.createObjectURL(b); a.download = `edicoes-duelo-de-vilas-${new Date().toISOString().slice(0, 10)}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); recado('Arquivo baixado. Mande no chat do projeto para publicar.');
}
async function trocarTudo(est, ar, fo) {
  X.desfazer(); passado.length = 0; artes = ar; folhas = fo; E = comPublicadas(est); sel = anim = null; pronta = null; chavePronta = ''; ponto = caixaSel = 0; busca = ''; filtro = 'todas'; conta = null;
  await pedido('readwrite', s => s.clear()).catch(falhou); await Promise.all(Object.entries(artes).map(([k, v]) => por_('arte:' + k, v)).concat(Object.entries(folhas).map(([k, v]) => por_('folha:' + k, v)))); guardaJa(); aplicar(); desenhar();
}
async function abrirArquivo(f) {
  let g; try { g = JSON.parse(await f.text()); } catch (e) { g = null; } if (!g || g.editor !== 1 || !g.estado) { recado('Este arquivo não é de edições do jogo.'); return; }
  await receber(g); aba = 'cartas'; desenhar(); recado('Edições abertas.');
}
async function receber(g) {
  X.desfazer(); const est = limparTudo(g.estado), ar = {}, fo = {};
  for (const [k, a] of Object.entries(g.artes || {})) { const id = k.replace(/--assinatura$/, ''); if (a && imagemOk(a.src) && (est.novas[id] || Object.hasOwn(C, id))) ar[k] = { src: a.src, g: enquadre(a.g), p: enquadre(a.p), grande: imagemOk(a.grande) ? a.grande : a.src, perto: imagemOk(a.perto) ? a.perto : a.src }; }
  for (const [k, u] of Object.entries(g.folhas || {})) if (/^[a-z0-9-]{4,40}$/.test(k) && imagemOk(u)) fo[k] = u;
  await trocarTudo(est, ar, fo);
}
let certeza = null; const confirma = (k, t) => { if (certeza === k) { certeza = null; return true; } certeza = k; recado(t); setTimeout(() => { if (certeza === k) certeza = null; }, 5000); return false; };

/* ---------- a tela ---------- */
function ladoHTML() {
  if (aba === 'arquivo') return '';
  const d = medido(), c = aba === 'cartas' && sel && C[sel], q = c && naLista(d, sel), usa = c && !q && !c.criada && D.decks.find(x => naLista(x, sel)), p = DECKS.problemas(d.cartas);
  const ver = c ? `<div class="edVer"><div class="edGrande">${T.cartao(sel)}</div><div class="edPeq">${T.cartaHTML(sel, { attr: 'tabindex="-1"', face: c.categoria === 'personagem' ? undefined : { nome: c.nome, custo: c.custo, categoria: c.categoria } })}<small>Na mesa</small></div></div>` : aba === 'anims' && anim ? palcoHTML() : '';
  return `${ver}<section class="quadro edMede"><h2>Vitórias</h2>${campo('Deck medido', `<select data-ed-deck>${opcoesDeck(d.id)}</select>`)}
  ${c && !q ? `<div class="edFalta"><b>Esta carta não está no deck medido.</b><div class="edBts">${usa ? `<button class="bt fino" data-ed="medeCom" data-id="${usa.id}">Medir no deck ${esc(usa.nome)}</button>` : ''}<button class="bt fino" data-ed="deckCom">Pôr neste deck</button></div></div>` : ''}
  <div id="edConta" aria-live="off">${htmlConta()}</div>
  ${campo('Duelo de teste contra', `<select id="edRival">${opcoesDeck(E.rival, true)}</select>`)}<button class="bt golpe" data-ed="testar" ${p.length ? 'disabled' : ''}>Testar num duelo</button></section>`;
}
function lado() {
  const l = $('#edLado'); if (!l) return; faixaConta(); const palco = $('#edPalco', l);
  if (palco && aba === 'anims') { assaAnimDepois(); medir(); return; }
  const ab = $('details', l), o = ab && ab.open; l.innerHTML = ladoHTML(); const n = $('details', l); if (n && o) n.open = true; medir(); if (aba === 'anims' && anim) { assaAnimDepois(); rodar(); }
}
const ABAS = { cartas: 'Cartas', decks: 'Decks', anims: 'Animações', arquivo: 'Guardar' };
/* Sair de um campo tocando num botão dispara a mudança do campo antes do clique: redesenhar ali engoliria o clique. Espera o dedo soltar. */
let apertado = false, pendente = false;
const apertou = () => { apertado = true; }, soltou = () => { if (!apertado) return; apertado = false; setTimeout(() => { if (pendente) desenhar(); }, 0); };
function desenhar() {
  if (apertado) { pendente = true; return; } pendente = false;
  const raiz = $('#menu .edi'); if (!raiz || !aberto) return; const foco = document.activeElement, marca = foco && raiz.contains(foco) ? ['id', 'data-k', 'data-b', 'data-ed', 'data-d', 'data-i', 'data-id', 'data-p', 'data-a', 'data-v', 'data-c', 'data-o', 'data-pv'].filter(k => foco.hasAttribute(k)).map(k => `[${k}="${CSS.escape(foco.getAttribute(k))}"]`).join('') : '', y = scrollY, rol = $('#edAchadas'), ry = rol ? rol.scrollTop : 0, fita = $('#edFita'), fx = fita ? fita.scrollLeft : 0;
  if (sel && !C[sel]) sel = null; if (anim && !E.anims[anim]) anim = null; if (anim) { ponto = Math.min(ponto, corte().ordem.length - 1); caixaSel = Math.min(caixaSel, corte().col * corte().lin - 1); }
  const meio = aba === 'cartas' ? sel ? formaCarta(sel) : `<div class="edForma edVazio">${secao('Escolha uma carta', '<div class="edBts"><button class="bt golpe" data-ed="criar">Criar carta do zero</button></div>', 'Toque numa carta da lista para mudar, ou crie uma do zero. O resultado aparece ao lado enquanto você mexe.')}</div>` : aba === 'decks' ? formaDeck() : aba === 'anims' ? formaAnim() : formaArquivo();
  raiz.className = `edi a-${aba} ${aba === 'cartas' && sel ? 'comCarta' : ''}`;
  raiz.innerHTML = `<div class="edTopo"><div class="segmento">${Object.entries(ABAS).map(([k, t]) => `<button data-ed="aba" data-v="${k}" aria-pressed="${aba === k}">${t}</button>`).join('')}</div><button class="bt fino" data-ed="voltar1" ${passado.length ? '' : 'disabled'}>Desfazer</button><p id="edAviso" role="status">${esc(aviso)}</p></div><div class="edCorpo">${aba === 'cartas' ? painelLista() : ''}<div id="edLado"></div>${meio}</div>${aba === 'anims' && anim ? janelaHTML() : ''}${aba === 'arquivo' ? '' : '<div id="edFaixa"><p></p><button class="bt golpe" data-ed="testar">Testar</button></div>'}`;
  lado(); if (rol && $('#edAchadas')) $('#edAchadas').scrollTop = ry; if ($('#edFita')) $('#edFita').scrollLeft = fx; if (marca) { const f = $(marca, raiz); if (f) f.focus({ preventScroll: true }); } scrollTo(0, y);
  if (aba === 'cartas') pintaCortes(); if (aba === 'anims' && anim) { pintaFolha(); pintaFita(); }
}
const irAba = v => { aba = v; desenhar(); scrollTo(0, 0); };
const escolher = id => { sel = id; alvoArte = 0; aba = 'cartas'; desenhar(); if (celular()) scrollTo(0, 0); };
function novaCarta(b) { const id = novoId('minha-').replace(/[^a-z0-9-]/g, ''); mexer(() => { const n = X.limparNova(id, b || { nome: 'Carta nova', categoria: 'personagem', pais: medido().cartas.map(([x]) => C[x]).filter(c => c && c.campeao).map(c => c.pais)[0] || 'fogo', custo: 2, atk: 2, hp: 2, caracteristicas: [], blocos: [] }); delete n.id; delete n.criada; E.novas[id] = n; }, { forma: false }); return id; }
/* Uma carta nova parecida com a do jogo: leva o que é número e palavra; o efeito próprio dela não vem, a pessoa monta. */
const parecida = c => ({ nome: c.nome, titulo: c.titulo, pais: c.pais, categoria: c.categoria, subtipo: c.subtipo, campeao: c.campeao, custo: c.custo, atk: c.atk, hp: c.hp, caracteristicas: c.caracteristicas, palavras: c.palavras_chave, simbolo: T.kanji(c.id), blocos: c.blocos, nomeAssinatura: c.magia_de_assinatura && c.magia_de_assinatura.nome, assinatura: c.magia_de_assinatura && c.magia_de_assinatura.custo, equipaAtk: 1 });
async function novaAnim(fonte, nomeA, carta) {
  const i = await imgDe(fonte), j = fonte.jogo && R.DO_JOGO.find(x => x[0] === fonte.jogo), s = j ? { col: j[2], lin: j[3], fundo: 'nada', cor: '#000000' } : R.sozinho(i), id = novoId('anim-').replace(/[^a-z0-9-]/g, '');
  const c = Object.assign(R.novo(fonte, s.col, s.lin), Object.assign({ fundo: s.fundo, cor: s.cor }, s.fundo === 'cor' ? { tol: 60, suave: 90 } : {})), k = carta && C[carta]; anim = id; ponto = caixaSel = 0; relogio = 0; aba = 'anims'; modoFolha = 'seq'; bateMao = false;
  mexer(() => { E.anims[id] = { nome: DECKS.limpo(nomeA) || 'Animação', carta: k ? carta : null, momento: k ? momentos(k)[0] : 'usar', corte: c }; }); scrollTo(0, 0);
  if (!j) recado(s.achou ? `Achei ${s.col} colunas e ${s.lin} linhas. Confira as caixas.` : 'Não achei a grade sozinho. Acerte as colunas e as linhas.');
}
let cartaDaAnim = null;
async function testar() {
  const d = medido(); if (DECKS.problemas(d.cartas).length) return; guardaJa(); await ligarAnims(); if (!aberto) return; const y = paraJogo(d), r = deck(E.rival); aberto = false; pararTimes(); T.testar(y, r);
}

const blocoNovo = c => { const q = X.quandos(c).find(q => q !== 'sempre') || 'usar', j = c.categoria === 'personagem' ? 'entrar' : q; return { quando: j, faz: j === 'ataque' ? 'cancelar' : 'dano', em: 'rival', q: 1, v: 1 }; };
const CLIQUE = {
  aba: b => irAba(b.dataset.v), voltar1() { const p = passado.pop(); if (!p) return; E = JSON.parse(p); ultimaChave = ''; aplicar(); guardar(); desenhar(); },
  criar() { busca = ''; filtro = 'todas'; escolher(novaCarta()); const i = $('.edForma [data-k=nome]'); if (i) { i.focus(); i.select(); } }, escolhe: b => escolher(b.dataset.id), fechaCarta() { sel = null; desenhar(); scrollTo(0, 0); },
  dupCarta() { const n = copia(E.novas[sel]); n.nome = (n.nome + ' 2').slice(0, 28); escolher(novaCarta(n)); }, copiaCarta() { escolher(novaCarta(parecida(C[sel]))); recado('Carta nova criada. Monte o que ela faz nos efeitos.'); },
  apagaCarta() { if (!confirma('c' + sel, 'Toque de novo em Apagar carta para confirmar.')) return; const id = sel; mexer(() => { delete E.novas[id]; E.decks.forEach(d => { d.cartas = d.cartas.filter(x => x[0] !== id); }); Object.values(E.anims).forEach(a => { if (a.carta === id) a.carta = null; }); }); sel = null; desenhar(); },
  original() { const id = sel; for (const k of [id, id + '--assinatura']) if (artes[k]) { delete artes[k]; tira('arte:' + k); } mexer(() => { delete E.cartas[id]; }); },
  passo(b) { const i = $(`input[data-k="${b.dataset.k}"]`, b.parentNode); i.value = Math.max(+i.min, Math.min(+i.max, (+i.value || 0) + +b.dataset.d)); i.dispatchEvent(new Event('change', { bubbles: true })); },
  palavra(b) { const c = C[sel], k = b.dataset.p, l = c.palavras_chave || []; por(sel, 'palavras', l.some(p => p.id === k) ? l.filter(p => p.id !== k) : l.concat(X.PALAVRAS[k] ? { id: k, valor: 1 } : { id: k })); },
  carac(b) { const l = nova(sel).caracteristicas, k = b.dataset.c; por(sel, 'caracteristicas', l.includes(k) ? l.filter(x => x !== k) : l.concat(k)); },
  bPoe: () => por(sel, 'blocos', blocosDe(sel).concat(blocoNovo(C[sel]))), bTira: b => por(sel, 'blocos', blocosDe(sel).filter((_, i) => i !== +b.dataset.i)), bDup: b => { const l = blocosDe(sel).slice(); l.splice(+b.dataset.i + 1, 0, copia(l[+b.dataset.i])); por(sel, 'blocos', l); },
  alvoArte(b) { alvoArte = +b.dataset.v; desenhar(); }, tiraArte() { const k = chaveArte(sel); delete artes[k]; tira('arte:' + k); aplicar(); desenhar(); },
  menos: b => { const d = medido(); mexer(() => quantas(d, b.dataset.id, naLista(d, b.dataset.id) - 1)); }, mais: b => { const d = medido(); mexer(() => quantas(d, b.dataset.id, naLista(d, b.dataset.id) + 1)); },
  deckZero: () => { filtro = 'campeao'; busca = ''; mexer(() => novoDeck()); }, deckCopia: () => mexer(() => novoDeck(medido())), deckApaga() { const id = E.deck; if (confirma('d' + id, 'Toque de novo em Apagar este deck para confirmar.')) mexer(() => { E.decks = E.decks.filter(d => d.id !== id); E.deck = (E.decks[0] || D.decks[0]).id; }); },
  deckCom: () => mexer(() => deckCom(sel)), medeCom: b => mexer(() => { E.deck = b.dataset.id; }), precisao() { if (conta) { conta.meta += 240; distribuir(); mostrarConta(); } }, testar,
  novaAnim(b) { cartaDaAnim = b.dataset.carta; anim = null; irAba('anims'); recado(`Escolha a folha. A animação vai para ${C[cartaDaAnim].nome}.`); }, abreAnim(b) { anim = b.dataset.id; bateMao = !inteira(corte()); ponto = caixaSel = 0; relogio = 0; irAba('anims'); },
  dupAnim() { const a = copia(E.anims[anim]), id = novoId('anim-').replace(/[^a-z0-9-]/g, ''); a.nome = DECKS.limpo(a.nome + ' 2'); mexer(() => { E.anims[id] = a; anim = id; }); }, apagaAnim() { const id = anim; if (confirma(id, 'Toque de novo em Apagar para confirmar.')) mexer(() => { delete E.anims[id]; anim = null; }); },
  async grade() { const i = await imgDe(corte().fonte).catch(() => null); if (!i) return; const s = R.sozinho(i); if (!s.achou) { recado('Não achei linhas vazias entre os quadros. Acerte as colunas e as linhas.'); return; } mexeAnim(c => { c.caixas = {}; c.mx = c.my = c.gx = c.gy = 0; mudaGrade(c, s.col, s.lin); }); recado(`Achei ${s.col} colunas e ${s.lin} linhas.`); },
  soltaCaixa: () => mexeAnim(c => { delete c.caixas[caixaSel]; }), fundo: b => mexeAnim(c => { c.fundo = b.dataset.v; }), ponto(b) { ponto = +b.dataset.i; caixaSel = corte().ordem[ponto].f; tocando = false; relogio = corte().ordem.slice(0, ponto).reduce((s, o) => s + o.ms, 0) + 1; desenhar(); const t = $('[data-ed=toca]'); if (t) t.textContent = 'Tocar'; },
  pMove(b) { const j = ponto + +b.dataset.d; if (j < 0 || j >= corte().ordem.length) return; mexeAnim(c => { [c.ordem[ponto], c.ordem[j]] = [c.ordem[j], c.ordem[ponto]]; ponto = j; }); }, pDup() { if (corte().ordem.length >= R.MAX.ordem) { recado(`No máximo ${R.MAX.ordem} quadros.`); return; } mexeAnim(c => { c.ordem.splice(ponto + 1, 0, copia(c.ordem[ponto])); if (c.bate > ponto) c.bate++; ponto++; }); },
  pTira: () => mexeAnim(c => { c.ordem.splice(ponto, 1); if (c.bate > ponto || c.bate >= c.ordem.length) c.bate = Math.max(0, c.bate - 1); ponto = Math.min(ponto, c.ordem.length - 1); }), modoFolha(b) { modoFolha = b.dataset.v; desenhar(); }, sVolta: () => mexeAnim(c => { c.ordem.pop(); c.bate = bateMao ? Math.min(c.bate, c.ordem.length - 1) : c.ordem.length >> 1; ponto = c.ordem.length - 1; caixaSel = c.ordem[ponto].f; }), sVai: () => mexeAnim(c => { c.ordem = c.ordem.concat(copia(c.ordem.slice(1, -1).reverse())); }), jFecha() { janela.fechada = !janela.fechada; const j = $('#edJanela'); if (j) j.outerHTML = janelaHTML(); },
  pCorta: b => mexeAnim(c => { if (b.dataset.lado === 'antes') { c.ordem.splice(0, ponto); c.bate = Math.max(0, c.bate - ponto); ponto = 0; } else { c.ordem.splice(ponto + 1); c.bate = Math.min(c.bate, ponto); } }), pBate: () => { bateMao = true; mexeAnim(c => { c.bate = ponto; }); }, pTodos: () => mexeAnim(c => { bateMao = false; c.ordem = R.emOrdem(c.col * c.lin, 70); c.bate = Math.floor(c.ordem.length / 2); ponto = 0; }),
  toca(b) { tocando = !tocando; b.textContent = tocando ? 'Pausar' : 'Tocar'; }, vel(b) { vel = +b.dataset.v; b.parentNode.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); },
  baixar, poeExemplo: () => { mexer(() => porExemplo(E)); recado('Exemplo de volta.'); }, limpaTudo() { if (confirma('tudo', 'Isto apaga todas as suas edições. Toque de novo para confirmar.')) trocarTudo(EM_BRANCO(), {}, {}).then(() => recado('Editor em branco.')); },
};
function mudaGrade(c, col, lin) { c.col = Math.max(1, Math.min(R.MAX.grade, col)); c.lin = Math.max(1, Math.min(R.MAX.grade, lin)); const ms = c.ordem[0] ? c.ordem[0].ms : 70; c.ordem = R.emOrdem(c.col * c.lin, ms); c.caixas = {}; c.bate = Math.floor(c.ordem.length / 2); ponto = caixaSel = 0; }

/* Cada campo, ao ser digitado (input) ou escolhido (change). */
function campoMudou(e) {
  const t = e.target, d = t.dataset, fim = e.type === 'change'; if (!t.closest('.edi')) return;
  if (t.id === 'edBusca' && !fim) { busca = t.value; const a = $('#edAchadas'), b = $('#edAchadasDeck'); if (a) a.innerHTML = listaHTML(); if (b) b.innerHTML = acharDeck(medido()); return; }
  if (t.type === 'range' || t.type === 'color') return faixa(t, fim);
  if (t.matches('textarea,input[type=text]') && d.k) { if (!fim) por(sel, d.k, t.value, { chave: sel + d.k, forma: false }); else if (d.k === 'simbolo' || d.k === 'nome') desenhar(); return; }
  if (t.id === 'edNomeDeck' && !fim) { mexer(() => { const x = medido(); x.nome = DECKS.limpo(t.value) || 'Meu deck'; }, { chave: 'nd', forma: false }); return; }
  if (t.id === 'edNomeAnim') { if (!fim) mexer(() => { E.anims[anim].nome = DECKS.limpo(t.value) || 'Animação'; }, { chave: 'na', forma: false }); else desenhar(); return; }
  if (!fim) return;
  if (t.type === 'file') { const f = t.files[0]; t.value = ''; if (f) arquivoVeio(t.id, f); return; }
  if (t.id === 'edFiltro') { filtro = t.value; desenhar(); } else if (t.id === 'edRival') mexer(() => { E.rival = t.value; }, { forma: false }); else if ('edDeck' in d) mexer(() => { E.deck = t.value; });
  else if (t.id === 'edCarac') { const l = nova(sel).caracteristicas; if (t.value.trim() && !l.includes(t.value.trim())) por(sel, 'caracteristicas', l.concat(t.value.trim())); }
  else if (t.id === 'edDoJogo') { if (t.value) novaAnim({ jogo: t.value }, R.DO_JOGO.find(j => j[0] === t.value)[1], cartaDaAnim).then(() => { cartaDaAnim = null; }, () => recado('Não consegui abrir essa folha. Confira a internet.')); }
  else if (t.id === 'edCartaAnim') mexeAnim((c, a) => { a.carta = t.value || null; if (a.carta && !momentos(C[a.carta]).includes(a.momento)) a.momento = momentos(C[a.carta])[0]; }); else if (t.id === 'edMomento') mexeAnim((c, a) => { a.momento = t.value; });
  else if (d.anim) { const v = Math.round(+t.value) || 1; mexeAnim(c => mudaGrade(c, d.k === 'col' ? v : c.col, d.k === 'lin' ? v : c.lin)); }
  else if (d.a) mexeAnim(c => { c[d.a] = t.type === 'checkbox' ? t.checked : t.value; });
  else if (d.pv) por(sel, 'palavras', (C[sel].palavras_chave || []).map(p => p.id === d.pv ? { id: p.id, valor: +t.value || 1 } : p));
  else if (d.b != null) { const l = copia(blocosDe(sel)), b = l[+d.b]; b[d.k] = t.type === 'number' ? t.value === '' ? undefined : +t.value : t.value; if (d.k === 'quando' && !X.fazeres(b.quando).includes(b.faz)) b.faz = X.fazeres(b.quando)[0]; if (d.k === 'faz' && b.v == null) b.v = 1; por(sel, 'blocos', l); }
  else if (d.k) por(sel, d.k, t.type === 'checkbox' ? t.checked : t.type === 'number' ? Math.round(+t.value) || 0 : t.value);
}
function faixa(t, fim) {
  const d = t.dataset, v = t.type === 'color' ? t.value : +t.value, o = t.nextElementSibling; if (o && o.tagName === 'OUTPUT') o.textContent = num(v, (t.step.split('.')[1] || '').length);
  if (d.zoom) { const k = chaveArte(sel); artes[k][d.zoom][2] = v; pintaCortes(); assaDepois(k); return; }
  if (fim) { if (t.id === 'edRitmo' || d.o) desenhar(); return; }
  mexer(() => { const c = corte(); if (t.id === 'edRitmo') c.ordem.forEach(q => { q.ms = v; }); else if (d.o) c.ordem[ponto][d.o] = v; else c[d.a] = v; }, { chave: 'f' + (d.a || d.o || t.id), forma: false });
  if (['mx', 'my', 'gx', 'gy', 'apara'].includes(d.a)) pintaFolha(); if (d.a && !['tam', 'dx', 'dy'].includes(d.a)) pintaFitaDepois();
}
let tFita = 0; const pintaFitaDepois = () => { clearTimeout(tFita); tFita = setTimeout(() => { if (aberto && anim && aba === 'anims') pintaFita(); }, 140); };
async function arquivoVeio(id, f) {
  if (id === 'edAbrir') return abrirArquivo(f);
  let u; try { u = await R.deArquivo(f); } catch (e) { recado('Não consegui abrir essa imagem. Use PNG, JPG ou WebP.'); return; }
  if (id === 'edArte') { const k = chaveArte(sel); artes[k] = { src: u, g: [.5, .4, 1], p: [.5, .35, 1] }; await assaArte(k); desenhar(); return; }
  const k = novoId('folha-').replace(/[^a-z0-9-]/g, ''); folhas[k] = u; por_('folha:' + k, u); await novaAnim({ folha: k }, f.name.replace(/\.[^.]*$/, '').replace(/[-_]+/g, ' '), cartaDaAnim); cartaDaAnim = null;
}
/* Arrastar: a arte no enquadramento, a caixa na folha e o desenho no quadro. */
function pegou(e) {
  const t = e.target; if (!aberto || !t.closest || !t.closest('.edi') || t.closest('button')) return; const J = t.closest('#edJanela');
  if (J) { const q = J.getBoundingClientRect(); preso = { x: e.clientX, y: e.clientY, move: (dx, dy) => { janela.x = Math.max(0, Math.min(innerWidth - q.width, q.left + dx)); janela.y = Math.max(0, Math.min(innerHeight - q.height, q.top + dy)); Object.assign(J.style, { left: janela.x + 'px', top: janela.y + 'px', right: 'auto', bottom: 'auto' }); } }; e.preventDefault(); return; }
  if (t.tagName !== 'CANVAS') return; const r = t.getBoundingClientRect();
  if (t.classList.contains('edCorte')) { const k = chaveArte(sel), a = artes[k], i = imgs.get(a.src); if (!i) return; const z = pintaCorte(t.getContext('2d'), 240, 320, i, a[t.dataset.q]), c = a[t.dataset.q], de = c.slice(); preso = { move: (dx, dy) => { const L = (v, m) => Math.max(m / 2, Math.min(1 - m / 2, v)); c[0] = L(L(de[0], z[0]) - dx / r.width * z[0], z[0]); c[1] = L(L(de[1], z[1]) - dy / r.height * z[1], z[1]); pintaCortes(); }, fim: () => assaDepois(k) }; }
  else if (t.id === 'edQuadro') { const o = corte().ordem[ponto], de = [o.dx, o.dy], s = 240 / r.width / t.dataset.e; preso = { move: (dx, dy) => { mexer(() => { const q = corte().ordem[ponto]; q.dx = Math.round(de[0] + dx * s); q.dy = Math.round(de[1] + dy * s); }, { chave: 'q' + ponto, forma: false }); pintaQuadro(); } }; }
  else if (t.id === 'edFolhaC') {
    const c = corte(), i = imgs.get(fonteDe(c.fonte)); if (!i) return;
    if (modoFolha === 'seq') {                                       // toque põe um quadro; deslizar de lado põe cada quadro por onde o dedo passa
      const z = i.naturalWidth / r.width, em = (px, py) => { for (let k = 0; k < c.col * c.lin; k++) { const b = R.caixa(c, k, i.naturalWidth, i.naturalHeight); if (px >= b[0] && px < b[0] + b[2] && py >= b[1] && py < b[1] + b[3]) return k; } return null; }, k0 = em((e.clientX - r.left) * z, (e.clientY - r.top) * z); if (k0 == null) return; let fim = null;
      preso = { x: e.clientX, y: e.clientY, toque: () => { poeQuadro(k0); desenhar(); }, fim: desenhar, move: (dx, dy) => { if (fim == null) { if (e.pointerType === 'touch' && Math.abs(dy) > Math.abs(dx)) return; poeQuadro(k0); fim = k0; } const k = em((preso.x + dx - r.left) * z, (preso.y + dy - r.top) * z); if (k != null && k !== fim) { fim = k; poeQuadro(k); } } };
      try { t.setPointerCapture(e.pointerId); } catch (x) { /* segue pelo documento */ } return;
    }
    const s = i.naturalWidth / r.width, x = (e.clientX - r.left) * s, y = (e.clientY - r.top) * s, folga = 22 * s, S = R.caixa(c, caixaSel, i.naturalWidth, i.naturalHeight), canto = Math.hypot(x - S[0] - S[2], y - S[1] - S[3]) < folga;
    if (!canto) { const k = [caixaSel, ...Array(c.col * c.lin).keys()].find(k => { const b = R.caixa(c, k, i.naturalWidth, i.naturalHeight); return x >= b[0] && x <= b[0] + b[2] && y >= b[1] && y <= b[1] + b[3]; }); if (k == null) return; if (k !== caixaSel) { caixaSel = k; const j = c.ordem.findIndex(o => o.f === k); if (j >= 0) ponto = j; desenhar(); return; } }
    preso = { move: (dx, dy) => { mexer(() => { corte().caixas[caixaSel] = (canto ? [S[0], S[1], Math.max(8, S[2] + dx * s), Math.max(8, S[3] + dy * s)] : [S[0] + dx * s, S[1] + dy * s, S[2], S[3]]).map(Math.round); }, { chave: 'x' + caixaSel, forma: false }); pintaFolha(); pintaFitaDepois(); }, fim: desenhar };
  } else return;
  preso.x = e.clientX; preso.y = e.clientY; preso.foi = false; e.preventDefault(); try { t.setPointerCapture(e.pointerId); } catch (x) { /* sem captura, segue pelo documento */ }
}
const andou = e => { if (!preso) return; const dx = e.clientX - preso.x, dy = e.clientY - preso.y; if (!preso.foi && Math.hypot(dx, dy) < 4) return; preso.foi = true; preso.move(dx, dy); }, largou = e => { if (!preso) return; const p = preso; preso = null; if (p.foi) { if (p.fim) p.fim(); } else if (p.toque && e.type === 'pointerup') p.toque(); };

let ligado = false;
async function abrir(t) {
  T = t; if (!document.querySelector('link[href^="editor.css"]')) await new Promise(ok => { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'editor.css?v=2'; l.onload = l.onerror = ok; document.head.append(l); });
  if (!E) await carregar();
  if (!$('#menu .ini [role=status]')) return;                        // saiu da aba enquanto abria
  if (!ligado) { ligado = true; const m = $('#menu'); m.addEventListener('click', e => { const b = e.target.closest('.edi [data-ed]'); if (b && aberto && !b.disabled && CLIQUE[b.dataset.ed]) CLIQUE[b.dataset.ed](b); }); m.addEventListener('input', campoMudou); m.addEventListener('change', campoMudou); m.addEventListener('pointerdown', apertou, true); m.addEventListener('pointerdown', pegou); document.addEventListener('pointermove', andou); for (const f of ['pointerup', 'pointercancel']) { document.addEventListener(f, soltou, true); document.addEventListener(f, largou); } }
  aberto = true; aplicar(); $('#menu').innerHTML = `<div class="ini">${T.topo()}<div class="edi"></div></div>`; desenhar();
}
function sair() { if (tGuarda) guardaJa(); aberto = false; preso = null; pararTimes(); if (E) X.desfazer(); FA.limpar(); }
/* Para ferramentas/publicar-edicoes.js: abre o arquivo e devolve o que ele traz, já conferido, com as animações montadas. */
async function pacote(g) {
  await receber(g); const anims = {};
  for (const [id, a] of Object.entries(E.anims)) { const l = lugarDaAnim(a); if (!l) continue; const p = R.assar(a.corte, await imgDe(a.corte.fonte)); anims[id] = Object.assign({}, p, { nome: a.nome, carta: a.carta, mapa: l[0], chave: l[1], img: p.img.toDataURL('image/webp', .9) }); }
  const imagens = {}, faz = (i, W, c) => { const t = document.createElement('canvas'); t.width = W; t.height = W * 4 / 3; pintaCorte(t.getContext('2d'), t.width, t.height, i, c); return t.toDataURL('image/webp', .86); };
  for (const [id, a] of Object.entries(artes)) { const i = await abreImg(a.src); imagens[id] = {}; for (const [fim, c] of [['', a.g], ['--perto', a.p]]) for (const W of [120, 240, 480]) imagens[id][`${id}${fim}-${W}.webp`] = faz(i, W, c); }
  return { estado: copia(E), imagens, anims };
}
return { abrir, sair, pacote };
})();
