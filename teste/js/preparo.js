/* Preparação para a batalha: escolher o deck, já dentro da sala, e montar os próprios decks. */
window.PREPARO = function (T) {
'use strict';
const { C, arte, cor, kanji, op } = T, D = DECKS, $ = s => document.querySelector(s);
let v = null;                                                  // { tela, ctx, id, apagar } e, no editor, os filtros de LIMPO
const nomeDe = d => d.meu ? d.nome : `${d.nome}, ${d.titulo}`;
const retrato = (id, cl) => id ? arte(id, cl) || `<span class="kanji">${kanji(id)}</span>` : '<span class="kanji">忍</span>';
const ir = (tela, mais) => { v = Object.assign({}, v, { apagar: null }, mais, { tela }); desenhar(); scrollTo(0, 0); };
const desenhar = () => { if (!v) return; $('#menu').innerHTML = { escolha, oficina, editor }[v.tela](); if (v.tela === 'editor') placar(); };

// ---------- escolher ----------
/* A vitrine dos decks é a mesma da tela inicial (js/inicio.js). Aqui ficam o confronto e o botão de começar. */
const escolhido = () => { const d = op.deck && D.achar(op.deck); return D.vale(d) ? d : null; };
const rede = () => v.ctx.rede, SALA0 = { lugares: [], plateia: [], eu: null }, estadoSala = () => v.ctx.estado || SALA0;
const sentado = () => !rede() || estadoSala().eu !== null;     // na sala, só escolhe deck quem assumiu um lugar
const meuDeck = () => rede() && estadoSala().meu || sentado() && escolhido() || null;
const topoPrep = titulo => { const conta = CONTA.html(true); return `<header class="iniTopo prepTopo ${conta ? '' : 'semConta'}"><div class="logo"><img src="imagens/inicio/logo.svg?v=1" alt="Duelo de Vilas" width="680" height="222"></div><h1 class="menor">${titulo}</h1>${conta ? `<div class="perfil">${T.inicio().NINJA}${conta}</div>` : ''}</header>`; };
function lado(quem, d, nome, nota, sem) {
  const i = T.inicio();
  return `<div class="duelista"><h3>${quem}</h3><div class="rosto p-${i.pais(d && d.principal)}">${d ? i.rosto(d.principal) : i.ic(sem)}</div><p><b>${nome}</b><small>${nota}</small></p></div>`;
}
const VS = '<span class="xis" aria-hidden="true">VS</span>';
function confronto() {
  if (rede()) return confrontoSala();
  const c = v.ctx, d = meuDeck(), i = T.inicio();
  return `<div class="versus">${lado('Você', d, d ? i.curto(d) : 'Sem deck', d ? d.titulo : 'Escolha um deck', 'decks')}${VS}${lado('Computador', c.rival, c.rival ? i.curto(c.rival) : 'Sorteado', `Nível ${c.nivel}`, 'dados')}</div>`;
}
/* A sala: os dois lugares, o convite e quem está assistindo. Um lugar abandonado pode ser assumido por outra pessoa. */
function lugarSala(l, j) {
  const e = estadoSala(), i = T.inicio(), bt = (f, t, forte) => `<button class="bt ${forte ? 'forte' : ''}" data-prep="${f}" data-id="${j}">${t}</button>`, assume = e.eu === null;
  if (l.livre) return `<div class="lugarSala livre">${lado(`Lugar ${j + 1}`, null, 'Livre', assume ? 'Quem assume luta' : 'Esperando alguém', 'mais')}${assume ? bt('sentar', 'Assumir lugar', true) : ''}</div>`;
  if (l.eu) { const d = meuDeck(); return `<div class="lugarSala">${lado('Você', d, l.nome, l.feito ? 'Deck confirmado' : d ? i.curto(d) : 'Escolha um deck', 'decks')}${bt('levantar', 'Deixar lugar')}</div>`; }
  return `<div class="lugarSala">${lado(`Lugar ${j + 1}`, null, l.nome, l.ausente ? 'Parece desconectado' : l.feito ? 'Deck confirmado' : 'Escolhendo o deck', 'amigo')}${l.vago && assume ? bt('sentar', 'Ficar com o lugar') : ''}</div>`;
}
function avisoSala(e) {
  if (v.ctx.aviso) return v.ctx.aviso; if (!e.pronta) return 'Conectando…';
  const outro = e.eu === null ? null : e.lugares[1 - e.eu], livres = e.lugares.filter(l => l.livre).length;
  if (!outro) return livres ? 'Quem vai lutar assume um lugar. Os outros assistem ao duelo, sem ver as cartas da mão de ninguém.' : 'Você vai assistir. A mesa abre aqui assim que os dois confirmarem o deck.';
  if (e.meu) return outro.livre ? 'A batalha começa quando alguém assumir o outro lugar e confirmar o deck.' : `A batalha começa assim que ${outro.nome} confirmar o deck.`;
  return outro.livre ? 'Mande o link para seus amigos. Você já pode escolher o deck.' : outro.feito ? `${outro.nome} já confirmou o deck.` : `${outro.nome} está escolhendo o deck.`;
}
function confrontoSala() {
  const e = estadoSala(), c = v.ctx, p = e.plateia, nomes = p.slice(0, 12).map(x => `<li>${x.nome}${x.eu ? ' (você)' : ''}</li>`).join('') + (p.length > 12 ? `<li>e mais ${p.length - 12}</li>` : '');
  return `${e.lugares.length ? `<div class="versus">${lugarSala(e.lugares[0], 0)}${VS}${lugarSala(e.lugares[1], 1)}</div>` : ''}<p class="avisoSala" role="status">${avisoSala(e)}</p>
  <div class="salaPrep convite"><p><span>Código da sala</span><b class="codigo">${c.rede}</b></p><button class="bt" data-faz="copiar" data-link="${c.link}">Copiar link</button></div>
  <div class="plateiaSala"><h3>Assistindo (${p.length})</h3>${p.length ? `<ul>${nomes}</ul>` : '<p>Ninguém por enquanto.</p>'}</div>`;
}
function vai() {
  const d = escolhido(), r = rede(), i = T.inicio();
  return `<div class="vai">${d ? `${retrato(d.principal, 'mini')}<p>Você vai jogar com<b>${nomeDe(d)}</b></p>` : '<p>Nenhum deck escolhido<b>Toque em um deck</b></p>'}</div><button class="bt golpe" data-prep="confirmar" ${d && (!r || estadoSala().pronta) && !v.enviando ? '' : 'disabled'}>${v.enviando ? 'Enviando…' : r ? 'Confirmar deck' : 'Começar'}${i.ic('espada')}</button>`;
}
const pe = lista => `<footer class="iniPe"><button class="bt" data-faz="menu">${rede() ? 'Sair da sala' : 'Voltar ao menu'}</button>${lista ? '<button class="bt" data-prep="oficina">Meus decks</button>' : ''}</footer>`;
function escolha() {
  const i = T.inicio(), feito = rede() && (!sentado() || estadoSala().meu), rev = !!v.ctx.revanche, topo = topoPrep(rede() ? 'Sala do duelo' : rev ? 'Revanche' : 'Preparação para a batalha');
  const duelo = `<section class="pDuelo"><h2>${i.ic('jogar')}${rede() ? 'Quem vai lutar' : 'Contra o computador'}</h2><div class="quadro"><div id="confronto">${confronto()}</div>${rede() ? `<label class="nomeSala">Seu nome na sala<input name="nomeSala" maxlength="16" autocomplete="off" value="${v.ctx.nome()}"></label>` : ''}</div></section>`;
  if (feito) return `<div class="ini">${topo}<div class="prepFeito">${duelo}${pe()}</div></div>`;
  return `<div class="ini">${topo}<div class="prepGrade">${duelo}<section class="iDecks"><h2>${i.ic('decks')}${rev ? 'Mantenha ou troque o deck' : 'Escolha seu deck'}</h2><div class="quadro" id="vitrine">${i.vitrine()}</div></section><div class="barraPrep" id="vaiPrep">${vai()}</div></div>${pe(true)}</div>`;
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
const CUSTOS = ['1', '2', '3', '4', '5', '6', '7'], ELEMENTOS = ['Katon', 'Raiton', 'Suiton', 'Fūton', 'Doton'];   // custo 7 vale 7 ou mais
const LIMPO = { tipo: 'todas', pais: 'todos', custo: [], elem: [], busca: '' };
const lista = () => T.D.cartas.slice().sort((a, b) => (b.campeao ? 1 : 0) - (a.campeao ? 1 : 0) || a.custo - b.custo || a.nome.localeCompare(b.nome, 'pt'));
const plano = t => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();   // sem acento: "futon" acha "Fūton"
const nomeTodo = c => plano(`${c.nome} ${c.titulo || ''}`);
/* Tudo o que está escrito na carta. O texto entra como está nos dados (ATK, HP) e como aparece na tela (ATQ, vida). */
const escrito = c => { const m = c.magia_de_assinatura, t = [c.texto || '', m ? `${m.nome} ${m.texto}` : ''].join(' '); return plano([c.nome, c.titulo || '', (c.caracteristicas || []).join(' '), t, T.termo(t)].join(' ')); };
const ligado = (k, x) => Array.isArray(v[k]) ? v[k].includes(x) : v[k] === x;
const filtrando = () => v.tipo !== 'todas' || v.pais !== 'todos' || v.custo.length > 0 || v.elem.length > 0 || v.busca.trim() !== '';
/* As cartas que passam nos filtros: as achadas pelo nome e, separadas, as que só têm as palavras no resto da carta. */
function achadas(tipo) {
  const q = Object.fromEntries(D.achar(v.id).cartas), f = TIPOS[tipo][1], ps = plano(v.busca).split(/\s+/).filter(Boolean);
  const l = lista().filter(c => f(c, q[c.id] || 0) && (v.pais === 'todos' || c.pais === v.pais) && (!v.custo.length || v.custo.includes(String(Math.min(c.custo, 7))))
    && (!v.elem.length || v.elem.some(e => (c.caracteristicas || []).includes(e))) && ps.every(p => escrito(c).includes(p)));
  const noNome = l.filter(c => ps.every(p => nomeTodo(c).includes(p)));
  return { noNome, noTexto: l.filter(c => !noNome.includes(c)) };
}
const itemCarta = (c, q) => `<div class="itemCarta" data-carta-ed="${c.id}" style="--cor:${cor(c.id)}"><button class="olhar" data-olha="${c.id}" aria-label="Ver ${c.nome}">${retrato(c.id, 'mini')}<span class="ced">${c.custo}</span><span class="txt"><b>${c.nome}</b><small>${c.campeao ? 'Campeão' : c.categoria === 'personagem' ? 'Ninja' : NOMES[c.categoria] || ''}${c.titulo ? ' · ' + c.titulo : ''}${c.categoria === 'personagem' ? ` · ${c.atk}/${c.hp}` : ''}</small><small class="efe">${T.termo(c.texto || 'Sem efeito.')}</small></span></button><div class="qtd"><button class="bt" data-menos="${c.id}" aria-label="Tirar ${c.nome}">−</button><b>${q}</b><button class="bt" data-mais="${c.id}" aria-label="Pôr ${c.nome}">+</button></div></div>`;
function achadasHTML() {
  const { noNome, noTexto } = achadas(v.tipo), n = noNome.length + noTexto.length, q = Object.fromEntries(D.achar(v.id).cartas), quais = l => l.map(c => itemCarta(c, q[c.id] || 0)).join('');
  const x = !n && v.tipo !== 'todas' ? achadas('todas') : null, fora = x ? x.noNome.length + x.noTexto.length : 0;
  return `<div class="contaEd"><p class="contra" role="status">${n ? `${n} carta${n > 1 ? 's' : ''}` : 'Nenhuma carta com esses filtros.'}</p>${filtrando() ? '<button class="bt" data-prep="limpar">Limpar filtros</button>' : ''}</div>
  ${fora ? `<button class="bt forte" data-filtro="tipo:todas">Procurar em todas as cartas (${fora})</button>` : ''}
  <div class="listaCartas">${quais(noNome)}${noTexto.length && v.busca.trim() ? '<h3>Só no texto da carta</h3>' : ''}${quais(noTexto)}</div>`;
}
function editor() {
  const d = D.achar(v.id), chip = (k, x, t, diz) => `<button class="bt" data-filtro="${k}:${x}" aria-pressed="${ligado(k, x)}"${diz ? ` aria-label="${diz}"` : ''}>${t}</button>`;
  const grupo = (cl, nome, h) => `<div class="rivais filtros ${cl}" role="group" aria-label="${nome}">${cl === 'fTipo' ? '' : `<span aria-hidden="true">${nome}</span>`}${h}</div>`;
  return `<div class="topoEd"><input class="nomeDeck" name="nomeDeck" maxlength="24" autocomplete="off" aria-label="Nome do deck" value="${d.nome}"><button class="bt forte" data-prep="pronto">Pronto</button>
  <input class="busca" type="search" name="buscaDeck" autocomplete="off" enterkeyhint="search" placeholder="Buscar por nome ou texto" aria-label="Buscar carta por nome ou texto"><button class="bt maisF" data-prep="filtros" aria-expanded="false" aria-controls="filtrosEd">Filtros</button><p id="placar" role="status"></p></div>
  <div id="filtrosEd">${grupo('fTipo', 'Tipo', Object.entries(TIPOS).map(([k, [t]]) => chip('tipo', k, t)).join(''))}
  ${grupo('fCusto', 'Chakra', CUSTOS.map(n => chip('custo', n, n === '7' ? '7+' : n, n === '7' ? 'Custo 7 ou mais' : `Custo ${n}`)).join(''))}
  ${grupo('fPais extra', 'País', Object.entries(PAISES).map(([k, t]) => chip('pais', k, t)).join(''))}
  ${grupo('fElem extra', 'Elemento', ELEMENTOS.map(e => chip('elem', e, ICONES.svg(e) + e)).join(''))}</div>
  <div id="achadasEd">${achadasHTML()}</div>`;
}
/* Mudou um filtro ou a busca: troca só a lista e as marcas, para o campo de busca não perder o foco. */
function filtrar() {
  document.querySelectorAll('#filtrosEd [data-filtro]').forEach(b => b.setAttribute('aria-pressed', ligado(...b.dataset.filtro.split(':'))));
  const n = (v.pais !== 'todos' ? 1 : 0) + v.elem.length; $('.maisF').textContent = n ? `Filtros (${n})` : 'Filtros';
  $('#achadasEd').innerHTML = achadasHTML(); placar(); if (scrollY > $('#filtrosEd').offsetTop) scrollTo(0, 0);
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
document.addEventListener('input', e => { if (e.target.name === 'nomeDeck' && v && v.tela === 'editor') { const d = D.achar(v.id); d.nome = e.target.value; D.salvar(d); } if (e.target.name === 'buscaDeck' && v && v.tela === 'editor') { v.busca = e.target.value; filtrar(); } });
document.addEventListener('change', e => { if (e.target.name === 'nomeSala' && v && v.ctx && v.ctx.chamar) { v.ctx.chamar(e.target.value); e.target.value = v.ctx.nome(); } });
document.addEventListener('keydown', e => { if (e.key === 'Enter' && ['buscaDeck', 'nomeSala'].includes(e.target.name)) e.target.blur(); });   // fecha o teclado do celular

// Os decks mudaram por fora da tela: entrou ou saiu da conta, ou chegou mudança de outro aparelho.
addEventListener('decks', () => {
  if (!v) return;
  if (v.tela !== 'editor') { desenhar(); return; }
  const d = D.achar(v.id), n = $('.nomeDeck'); if (!d) { voltar(); return; }
  if (n !== document.activeElement) n.value = d.nome; placar();
});

// Do editor, para de onde a pessoa veio: a tela inicial, a preparação ou a lista de decks.
const voltar = () => { if (v.volta === 'inicio') T.voltarAoInicio(D.achar(v.id) && v.id); else if (v.volta === 'escolha') paraEscolha(); else ir(v.volta || 'oficina'); };
const doInicio = (id, tipo) => { v = {}; ir('editor', { ...LIMPO, id, tipo, volta: 'inicio' }); };
/* Devolve true se o toque era daqui. */
function toque(d, b) {
  if (!v) return false;
  if (d.ini && v.tela === 'escolha') {                          // a vitrine, dentro da preparação: editar volta para cá, não para o menu
    const novo = d.ini === 'novo' || d.ini === 'copiar';
    if (novo || d.ini === 'editar') { const id = novo ? D.criar(d.id) : d.id; if (id) ir('editor', { ...LIMPO, id, tipo: d.ini === 'novo' ? 'todas' : 'deck', volta: 'escolha' }); return true; }
    const r = T.inicio().toque(d); if (d.ini === 'deck') pintarDuelo(); return r;
  }
  if (d.mais) { mexer(d.mais, 1); return true; } if (d.menos) { mexer(d.menos, -1); return true; }
  if (d.olha) { T.verCarta(d.olha); return true; }
  if (d.filtro) { const [k, x] = d.filtro.split(':'); v[k] = !Array.isArray(v[k]) ? x : ligado(k, x) ? v[k].filter(y => y !== x) : v[k].concat(x); filtrar(); return true; }
  switch (d.prep) {
    case 'oficina': ir('oficina'); return true;
    case 'editar': ir('editor', { ...LIMPO, id: d.id, volta: v.tela }); return true;
    case 'criar': { const id = D.criar(d.id); if (id) ir('editor', { ...LIMPO, id, tipo: d.id ? 'deck' : 'todas', volta: v.ctx ? 'escolha' : 'oficina' }); return true; }
    case 'apagar': if (v.apagar === d.id) { D.apagar(d.id); if (op.deck === d.id) op.deck = null; v.apagar = null; } else v.apagar = d.id; desenhar(); return true;
    case 'limpar': Object.assign(v, LIMPO); $('.topoEd .busca').value = ''; filtrar(); return true;
    case 'filtros': b.setAttribute('aria-expanded', $('#filtrosEd').classList.toggle('abertos')); scrollTo(0, 0); return true;
    case 'pronto': if (['escolha', 'inicio'].includes(v.volta) && D.vale(D.achar(v.id))) { op.deck = v.id; T.guardado('deck', v.id); } voltar(); return true;
    case 'sair': if (v.ctx) paraEscolha(); else T.menu(); return true;
    case 'sentar': v.ctx.sentar(+d.id); return true;
    case 'levantar': v.ctx.levantar(); return true;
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
    const c = v.ctx, foto = () => JSON.stringify([c.estado, c.aviso]), parte = () => `${estadoSala().eu}/${!!estadoSala().meu}`, era = foto(), antes = parte();
    Object.assign(c, e); if (parte() !== antes) v.enviando = false;
    if (foto() === era || v.tela !== 'escolha') return;
    if (parte() !== antes) desenhar(); else pintarDuelo();
  },
  nomeDe,
};
};
