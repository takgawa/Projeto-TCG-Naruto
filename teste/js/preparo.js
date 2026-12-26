/* Preparação para a batalha: escolher o deck, já dentro da sala, e montar os próprios decks. */
window.PREPARO = function (T) {
'use strict';
const { C, arte, cor, kanji, op } = T, D = DECKS, $ = s => document.querySelector(s);
let v = null;                                                  // { tela, ctx, id, tipo, pais, apagar }
const nomeDe = d => d.meu ? d.nome : `${d.nome}, ${d.titulo}`;
const retrato = (id, cl) => id ? arte(id, cl) || `<span class="kanji">${kanji(id)}</span>` : '<span class="kanji">忍</span>';
const ir = (tela, mais) => { v = Object.assign({}, v, { apagar: null }, mais, { tela }); desenhar(); scrollTo(0, 0); };
const desenhar = () => { if (!v) return; $('#menu').innerHTML = { escolha, oficina, editor }[v.tela](); if (v.tela === 'editor') placar(); };

// ---------- escolher ----------
const escolhido = () => { const d = op.deck && D.achar(op.deck); return D.vale(d) ? d : null; };
function peca(d) {
  const p = D.problemas(d.cartas);
  if (p.length) return `<div class="peca"><button class="deck incompleto" style="--cor:${d.principal ? cor(d.principal) : 'var(--neutra)'}" data-prep="editar" data-id="${d.id}">${retrato(d.principal, 'capa')}<b>${d.nome}</b><span class="porque"><b>Ainda não dá para usar</b>${p.map(x => `<span>${x}</span>`).join('')}</span></button><button class="bt forte" data-prep="editar" data-id="${d.id}">Completar</button></div>`;
  return `<div class="peca"><button class="deck" style="--cor:${d.principal ? cor(d.principal) : 'var(--neutra)'}" data-deck="${d.id}" aria-pressed="${op.deck === d.id}">${retrato(d.principal, 'capa')}<b>${d.nome}</b><small>${d.titulo}</small><small>${d.arquetipo}</small></button>${d.meu ? `<button class="bt" data-prep="editar" data-id="${d.id}">Editar</button>` : ''}</div>`;
}
function escolha() {
  const c = v.ctx, r = c.rede, d = escolhido(), e = c.estado || {};
  const cab = !r ? `<p class="contra">${c.texto}</p>` : `<div class="salaPrep"><p>Sala <b class="codigo">${r}</b></p>${e.entrou ? '' : `<button class="bt" data-faz="copiar" data-link="${c.link}">Copiar link do convite</button>`}<p role="status">${c.aviso || (!e.pronta ? 'Conectando…' : !e.entrou ? 'Mande o link ou o código para seu amigo. Você já pode escolher o deck.' : e.rival ? 'Seu amigo já confirmou o deck dele.' : 'Seu amigo está na sala, escolhendo o deck.')}</p></div>`;
  if (e.meu) return `<h1 class="menor">Preparação para a batalha</h1>${cab}<div class="feito"><div class="deck">${retrato(e.meu.principal, 'capa')}</div><div><h2>Deck confirmado</h2><p><b>${nomeDe(e.meu)}</b></p><p>${e.entrou ? 'A batalha começa assim que seu amigo confirmar o dele.' : 'A batalha começa quando seu amigo entrar e confirmar o dele.'}</p></div></div><button class="bt" data-faz="menu">Voltar ao menu</button>`;
  const meus = D.meus(), pode = d && (!r || e.pronta) && !v.enviando;
  // quem já montou um deck vê os seus primeiro
  const prontos = `<h2>${meus.length ? 'Decks prontos' : 'Escolha seu deck'}</h2><div class="decks">${D.prontos.map(peca).join('')}</div>`;
  const seus = `<h2>Meus decks</h2>${meus.length ? '' : `<p class="contra">${CONTA.logado() ? 'Nenhum deck salvo na sua conta.' : 'Nenhum deck salvo neste navegador. Um deck criado em outro navegador ou aparelho não aparece aqui.'}</p>`}${CONTA.logado() ? '' : CONTA.html()}<div class="decks">${meus.map(peca).join('')}<button class="deck novo" data-prep="oficina"><span class="mais" aria-hidden="true">+</span><b>Criar um deck</b></button></div>`;
  return `<h1 class="menor">Preparação para a batalha</h1>${cab}${meus.length ? seus + prontos : prontos + seus}
  <button class="bt voltar" data-faz="menu">Voltar ao menu</button>
  <div class="barraPrep"><div class="vai">${d ? `${retrato(d.principal, 'mini')}<p>Você vai jogar com<b>${nomeDe(d)}</b></p>` : '<p>Nenhum deck escolhido<b>Toque em um deck acima</b></p>'}</div><button class="bt forte" data-prep="confirmar" ${pode ? '' : 'disabled'}>${v.enviando ? 'Enviando…' : r ? 'Confirmar deck' : 'Começar'}</button></div>`;
}

// ---------- criar e escolher o que editar ----------
function oficina() {
  const meus = D.meus(), cheio = meus.length >= D.MAX;
  const h = `<h1 class="menor">Meus decks</h1><p class="contra">${CONTA.logado() ? 'Ficam salvos na sua conta e aparecem' : 'Ficam salvos neste navegador e aparecem'} na preparação para a batalha.</p>${CONTA.html()}
  ${meus.length ? `<div class="listaDecks">${meus.map(d => { const p = D.problemas(d.cartas); return `<div class="itemDeck">${retrato(d.principal, 'mini')}<p><b>${d.nome}</b><small class="${p.length ? 'falta' : 'certo'}">${p.length ? p[0] : 'Pronto para jogar'}</small></p><button class="bt" data-prep="editar" data-id="${d.id}">Editar</button><button class="bt" data-prep="apagar" data-id="${d.id}">${v.apagar === d.id ? 'Apagar mesmo?' : 'Apagar'}</button></div>`; }).join('')}</div>` : ''}
  <h2>Criar um deck novo</h2>${cheio ? `<p>Você chegou ao limite de ${D.MAX} decks. Apague um para criar outro.</p>` : `<div class="bases"><button class="bt forte" data-prep="criar">Começar do zero</button>${D.prontos.map(d => `<button class="bt" data-prep="criar" data-id="${d.id}">Copiar ${D.rotulo(d)}</button>`).join('')}</div>`}
  <button class="bt voltar" data-prep="sair">${v.ctx ? 'Voltar à preparação' : 'Voltar ao menu'}</button>`;
  return v.ctx ? h : `<div class="ini">${T.topo('oficina')}<div class="iniMeio">${h}</div></div>`;
}

// ---------- editor ----------
const TIPOS = { todas: ['Todas', () => true], deck: ['No deck', (c, q) => q > 0], camp: ['Campeões', c => c.campeao], ninja: ['Ninjas', c => c.categoria === 'personagem' && !c.campeao], outras: ['Magias e armadilhas', c => c.categoria !== 'personagem'] };
const PAISES = { todos: 'Todos', fogo: 'Fogo', vento: 'Vento', chuva: 'Chuva', neutra: 'Neutras' }, NOMES = { tecnica: 'Técnica', resposta: 'Resposta', armadilha: 'Armadilha', suporte: 'Suporte', campo: 'Campo' };
const lista = () => T.D.cartas.slice().sort((a, b) => (b.campeao ? 1 : 0) - (a.campeao ? 1 : 0) || a.custo - b.custo || a.nome.localeCompare(b.nome, 'pt'));
function editor() {
  const d = D.achar(v.id), q = Object.fromEntries(d.cartas), f = TIPOS[v.tipo || 'todas'][1], chip = (a, k, t, on) => `<button class="bt" data-${a}="${k}" aria-pressed="${on}">${t}</button>`;
  const cs = lista().filter(c => f(c, q[c.id] || 0) && (!v.pais || v.pais === 'todos' || c.pais === v.pais));
  return `<div class="topoEd"><input class="nomeDeck" name="nomeDeck" maxlength="24" autocomplete="off" aria-label="Nome do deck" value="${d.nome}"><button class="bt forte" data-prep="pronto">Pronto</button><p id="placar" role="status"></p></div>
  <div class="rivais filtros">${Object.entries(TIPOS).map(([k, [t]]) => chip('tipo', k, t, (v.tipo || 'todas') === k)).join('')}</div>
  <div class="rivais filtros">${Object.entries(PAISES).map(([k, t]) => chip('pais', k, t, (v.pais || 'todos') === k)).join('')}</div>
  <div class="listaCartas">${cs.map(c => `<div class="itemCarta" data-carta-ed="${c.id}" style="--cor:${cor(c.id)}"><button class="olhar" data-olha="${c.id}" aria-label="Ver ${c.nome}">${retrato(c.id, 'mini')}<span class="ced">${c.custo}</span><span class="txt"><b>${c.nome}</b><small>${c.campeao ? 'Campeão' : c.categoria === 'personagem' ? 'Ninja' : NOMES[c.categoria] || ''}${c.titulo ? ' · ' + c.titulo : ''}${c.categoria === 'personagem' ? ` · ${c.atk}/${c.hp}` : ''}</small><small class="efe">${T.termo(c.texto || 'Sem efeito.')}</small></span></button><div class="qtd"><button class="bt" data-menos="${c.id}" aria-label="Tirar ${c.nome}">−</button><b>${q[c.id] || 0}</b><button class="bt" data-mais="${c.id}" aria-label="Pôr ${c.nome}">+</button></div></div>`).join('') || '<p>Nenhuma carta com esses filtros.</p>'}</div>`;
}
function placar() {                                            // só o que muda: a lista não pisca nem perde a rolagem
  const d = D.achar(v.id), p = D.problemas(d.cartas), n = D.total(d.cartas), q = Object.fromEntries(d.cartas);
  $('#placar').innerHTML = `<b>${n}/${D.TOTAL}</b> <span class="${p.length ? 'falta' : 'certo'}">${p.length ? p.join('. ') + '.' : 'Pronto para jogar.'}</span>`;
  document.querySelectorAll('[data-carta-ed]').forEach(e => { const k = q[e.dataset.cartaEd] || 0; e.classList.toggle('tem', k > 0); e.querySelector('.qtd b').textContent = k; e.querySelector('[data-menos]').disabled = !k; e.querySelector('[data-mais]').disabled = k >= D.COPIAS || n >= D.TOTAL; });
}
function mexer(id, s) {
  const d = D.achar(v.id), i = d.cartas.findIndex(x => x[0] === id), q = (i < 0 ? 0 : d.cartas[i][1]) + s;
  if (q < 0 || q > D.COPIAS || s > 0 && D.total(d.cartas) >= D.TOTAL) return;
  if (i < 0) d.cartas.push([id, q]); else if (q) d.cartas[i][1] = q; else d.cartas.splice(i, 1);
  D.salvar(d); placar();
}
document.addEventListener('input', e => { if (e.target.name === 'nomeDeck' && v && v.tela === 'editor') { const d = D.achar(v.id); d.nome = e.target.value; D.salvar(d); } });

// Os decks mudaram por fora da tela: entrou ou saiu da conta, ou chegou mudança de outro aparelho.
addEventListener('decks', () => {
  if (!v) return;
  if (v.tela !== 'editor') { desenhar(); return; }
  const d = D.achar(v.id), n = $('.nomeDeck'); if (!d) { voltar(); return; }
  if (n !== document.activeElement) n.value = d.nome; placar();
});

// Do editor, para de onde a pessoa veio: a tela inicial, a preparação ou a lista de decks.
const voltar = () => { if (v.volta === 'inicio') T.voltarAoInicio(D.achar(v.id) && v.id); else ir(v.volta || 'oficina'); };
const doInicio = (id, tipo) => { v = {}; ir('editor', { id, tipo, pais: 'todos', volta: 'inicio' }); };
/* Devolve true se o toque era daqui. */
function toque(d, b) {
  if (!v) return false;
  if (d.deck) { op.deck = d.deck; T.guardado('deck', d.deck); desenhar(); return true; }
  if (d.mais) { mexer(d.mais, 1); return true; } if (d.menos) { mexer(d.menos, -1); return true; }
  if (d.olha) { T.verCarta(d.olha); return true; }
  if (d.tipo) { v.tipo = d.tipo; desenhar(); return true; } if (d.pais) { v.pais = d.pais; desenhar(); return true; }
  switch (d.prep) {
    case 'oficina': ir('oficina'); return true;
    case 'editar': ir('editor', { id: d.id, tipo: 'todas', pais: 'todos', volta: v.tela }); return true;
    case 'criar': { const id = D.criar(d.id); if (id) ir('editor', { id, tipo: d.id ? 'deck' : 'todas', pais: 'todos', volta: v.ctx ? 'escolha' : 'oficina' }); return true; }
    case 'apagar': if (v.apagar === d.id) { D.apagar(d.id); if (op.deck === d.id) op.deck = null; v.apagar = null; } else v.apagar = d.id; desenhar(); return true;
    case 'pronto': if (['escolha', 'inicio'].includes(v.volta) && D.vale(D.achar(v.id))) { op.deck = v.id; T.guardado('deck', v.id); } voltar(); return true;
    case 'sair': if (v.ctx) ir('escolha'); else T.menu(); return true;
    case 'confirmar': { const x = escolhido(); if (!x) return true; if (v.ctx.rede) { v.enviando = true; desenhar(); } v.ctx.confirmar(x.id); return true; }
  }
  return false;
}
return {
  toque,
  abrir(ctx) { v = { ctx }; ir('escolha'); },
  oficina() { v = {}; ir('oficina'); },
  editar(id) { doInicio(id, 'deck'); },
  criar(base) { const id = D.criar(base); if (id) doInicio(id, base ? 'deck' : 'todas'); },
  fechar() { v = null; },
  // A sala mudou: redesenha só se for diferente e se a pessoa estiver na escolha.
  estado(e) { if (!v || !v.ctx) return; const c = v.ctx, era = JSON.stringify([c.estado, c.aviso]); Object.assign(c, e); if (c.estado && c.estado.meu) v.enviando = false; if (JSON.stringify([c.estado, c.aviso]) !== era && v.tela === 'escolha') desenhar(); },
  nomeDe,
};
};
