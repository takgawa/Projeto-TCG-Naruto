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
/* A vitrine dos decks é a mesma da tela inicial (js/inicio.js). Aqui ficam o confronto e o botão de começar. */
const escolhido = () => { const d = op.deck && D.achar(op.deck); return D.vale(d) ? d : null; };
const rede = () => v.ctx.rede, estadoSala = () => v.ctx.estado || {};
const meuDeck = () => rede() && estadoSala().meu || escolhido();
const topoPrep = titulo => { const conta = CONTA.html(true); return `<header class="iniTopo prepTopo ${conta ? '' : 'semConta'}"><div class="logo"><img src="imagens/inicio/logo.svg?v=1" alt="Duelo de Vilas" width="680" height="222"></div><h1 class="menor">${titulo}</h1>${conta ? `<div class="perfil">${T.inicio().NINJA}${conta}</div>` : ''}</header>`; };
function lado(quem, d, nome, nota, sem) {
  const i = T.inicio();
  return `<div class="duelista"><h3>${quem}</h3><div class="rosto p-${i.pais(d && d.principal)}">${d ? i.rosto(d.principal) : i.ic(sem)}</div><p><b>${nome}</b><small>${nota}</small></p></div>`;
}
function confronto() {
  const c = v.ctx, r = rede(), e = estadoSala(), d = meuDeck(), i = T.inicio();
  const eu = lado('Você', d, d ? i.curto(d) : 'Sem deck', e.meu ? 'Deck confirmado' : d ? d.titulo : 'Escolha um deck', 'decks');
  const el = r ? lado('Seu amigo', null, e.rival ? 'Deck confirmado' : e.entrou ? 'Na sala' : 'Ainda não entrou', e.rival ? 'Você vê qual é na batalha' : e.entrou ? 'Escolhendo o deck' : 'Mande o convite', 'amigo')
    : lado('Computador', c.rival, c.rival ? i.curto(c.rival) : 'Sorteado', `Nível ${c.nivel}`, 'dados');
  const aviso = c.aviso || (!e.pronta ? 'Conectando…' : e.meu ? (e.entrou ? 'A batalha começa assim que seu amigo confirmar o deck dele.' : 'A batalha começa quando seu amigo entrar e confirmar o deck dele.') : !e.entrou ? 'Mande o link ou o código para seu amigo. Você já pode escolher o deck.' : e.rival ? 'Seu amigo já confirmou o deck dele.' : 'Seu amigo está na sala, escolhendo o deck.');
  const sala = !r ? '' : `<div class="salaPrep"><p><span>Código da sala</span><b class="codigo">${r}</b></p>${e.entrou ? '' : `<button class="bt" data-faz="copiar" data-link="${c.link}">Copiar link do convite</button>`}<p role="status">${aviso}</p></div>`;
  return `<div class="versus">${eu}<span class="xis" aria-hidden="true">VS</span>${el}</div>${sala}`;
}
function vai() {
  const d = escolhido(), r = rede(), i = T.inicio();
  return `<div class="vai">${d ? `${retrato(d.principal, 'mini')}<p>Você vai jogar com<b>${nomeDe(d)}</b></p>` : '<p>Nenhum deck escolhido<b>Toque em um deck</b></p>'}</div><button class="bt golpe" data-prep="confirmar" ${d && (!r || estadoSala().pronta) && !v.enviando ? '' : 'disabled'}>${v.enviando ? 'Enviando…' : r ? 'Confirmar deck' : 'Começar'}${i.ic('espada')}</button>`;
}
const pe = lista => `<footer class="iniPe"><button class="bt" data-faz="menu">Voltar ao menu</button>${lista ? '<button class="bt" data-prep="oficina">Meus decks</button>' : ''}</footer>`;
function escolha() {
  const i = T.inicio(), feito = rede() && estadoSala().meu, topo = topoPrep('Preparação para a batalha');
  const duelo = `<section class="pDuelo"><h2>${i.ic('jogar')}${rede() ? 'Contra um amigo' : 'Contra o computador'}</h2><div class="quadro" id="confronto">${confronto()}</div></section>`;
  if (feito) return `<div class="ini">${topo}<div class="prepFeito">${duelo}${pe()}</div></div>`;
  return `<div class="ini">${topo}<div class="prepGrade">${duelo}<section class="iDecks"><h2>${i.ic('decks')}Escolha seu deck</h2><div class="quadro" id="vitrine">${i.vitrine()}</div></section><div class="barraPrep" id="vaiPrep">${vai()}</div></div>${pe(true)}</div>`;
}
// Só o confronto e o botão: a vitrine fica como está, com a rolagem das cartas.
function pintarDuelo() { const { trocar } = T.inicio(); trocar('#confronto', confronto()); trocar('#vaiPrep', vai()); }
const paraEscolha = () => { T.inicio().mostrar(op.deck); ir('escolha'); };

// ---------- criar e escolher o que editar ----------
function oficina() {
  const meus = D.meus(), cheio = meus.length >= D.MAX;
  const h = `${v.ctx ? '' : '<h1 class="menor">Meus decks</h1>'}<p class="contra">${CONTA.logado() ? 'Ficam salvos na sua conta e aparecem' : 'Ficam salvos neste navegador e aparecem'} na preparação para a batalha.</p>${v.ctx ? '' : CONTA.html()}
  ${meus.length ? `<div class="listaDecks">${meus.map(d => { const p = D.problemas(d.cartas); return `<div class="itemDeck">${retrato(d.principal, 'mini')}<p><b>${d.nome}</b><small class="${p.length ? 'falta' : 'certo'}">${p.length ? p[0] : 'Pronto para jogar'}</small></p><button class="bt" data-prep="editar" data-id="${d.id}">Editar</button><button class="bt" data-prep="apagar" data-id="${d.id}">${v.apagar === d.id ? 'Apagar mesmo?' : 'Apagar'}</button></div>`; }).join('')}</div>` : ''}
  <h2>Criar um deck novo</h2>${cheio ? `<p>Você chegou ao limite de ${D.MAX} decks. Apague um para criar outro.</p>` : `<div class="bases"><button class="bt forte" data-prep="criar">Começar do zero</button>${D.prontos.map(d => `<button class="bt" data-prep="criar" data-id="${d.id}">Copiar ${D.rotulo(d)}</button>`).join('')}</div>`}
  <button class="bt voltar" data-prep="sair">${v.ctx ? 'Voltar à preparação' : 'Voltar ao menu'}</button>`;
  return `<div class="ini">${v.ctx ? topoPrep('Meus decks') : T.inicio().topo('oficina')}<div class="iniMeio">${h}</div></div>`;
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
const voltar = () => { if (v.volta === 'inicio') T.voltarAoInicio(D.achar(v.id) && v.id); else if (v.volta === 'escolha') paraEscolha(); else ir(v.volta || 'oficina'); };
const doInicio = (id, tipo) => { v = {}; ir('editor', { id, tipo, pais: 'todos', volta: 'inicio' }); };
/* Devolve true se o toque era daqui. */
function toque(d, b) {
  if (!v) return false;
  if (d.ini && v.tela === 'escolha') {                          // a vitrine, dentro da preparação: editar volta para cá, não para o menu
    const novo = d.ini === 'novo' || d.ini === 'copiar';
    if (novo || d.ini === 'editar') { const id = novo ? D.criar(d.id) : d.id; if (id) ir('editor', { id, tipo: d.ini === 'novo' ? 'todas' : 'deck', pais: 'todos', volta: 'escolha' }); return true; }
    const r = T.inicio().toque(d); if (d.ini === 'deck') pintarDuelo(); return r;
  }
  if (d.mais) { mexer(d.mais, 1); return true; } if (d.menos) { mexer(d.menos, -1); return true; }
  if (d.olha) { T.verCarta(d.olha); return true; }
  if (d.tipo) { v.tipo = d.tipo; desenhar(); return true; } if (d.pais) { v.pais = d.pais; desenhar(); return true; }
  switch (d.prep) {
    case 'oficina': ir('oficina'); return true;
    case 'editar': ir('editor', { id: d.id, tipo: 'todas', pais: 'todos', volta: v.tela }); return true;
    case 'criar': { const id = D.criar(d.id); if (id) ir('editor', { id, tipo: d.id ? 'deck' : 'todas', pais: 'todos', volta: v.ctx ? 'escolha' : 'oficina' }); return true; }
    case 'apagar': if (v.apagar === d.id) { D.apagar(d.id); if (op.deck === d.id) op.deck = null; v.apagar = null; } else v.apagar = d.id; desenhar(); return true;
    case 'pronto': if (['escolha', 'inicio'].includes(v.volta) && D.vale(D.achar(v.id))) { op.deck = v.id; T.guardado('deck', v.id); } voltar(); return true;
    case 'sair': if (v.ctx) paraEscolha(); else T.menu(); return true;
    case 'confirmar': { const x = escolhido(); if (!x) return true; if (v.ctx.rede) { v.enviando = true; pintarDuelo(); } v.ctx.confirmar(x.id); return true; }
  }
  return false;
}
return {
  toque,
  abrir(ctx) { v = { ctx }; paraEscolha(); },
  oficina() { v = {}; ir('oficina'); },
  editar(id) { doInicio(id, 'deck'); },
  criar(base) { const id = D.criar(base); if (id) doInicio(id, base ? 'deck' : 'todas'); },
  fechar() { v = null; },
  // A sala mudou: redesenha só se for diferente e se a pessoa estiver na escolha.
  estado(e) {
    if (!v || !v.ctx) return;
    const c = v.ctx, foto = () => JSON.stringify([c.estado, c.aviso]), feito = () => !!(c.estado && c.estado.meu), era = foto(), antes = feito();
    Object.assign(c, e); if (feito()) v.enviando = false;
    if (foto() === era || v.tela !== 'escolha') return;
    if (feito() !== antes) desenhar(); else pintarDuelo();
  },
  nomeDe,
};
};
