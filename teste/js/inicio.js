/* Tela inicial: topo com as abas, salas, computador, vitrine dos decks e coleção de cartas.
 * Só desenha e guarda o que está à vista; quem começa a partida, abre a sala e edita o deck são tela.js, rede.js e preparo.js. */
window.INICIO = function (T) {
'use strict';
const { C, arte, kanji, op, niveis } = T, D = DECKS, $ = s => document.querySelector(s);
const CARTAS = T.D.cartas, CAMPEOES = CARTAS.filter(c => c.campeao);
let ver = null, aba = null, filtro = { tipo: 'todas', pais: 'todos', busca: '' };

// ---------- desenhos ----------
const DES = {
  jogar: '<path d="M4 3l9 8-2 2zM20 3l-9 8 2 2z"/><path d="M9 14l-4 4M15 14l4 4" stroke-width="2.6"/><circle cx="4" cy="19.5" r="1.7"/><circle cx="20" cy="19.5" r="1.7"/>',
  cartas: '<rect x="3" y="5" width="10" height="14" rx="1.6" transform="rotate(-9 8 12)"/><rect x="11" y="5" width="10" height="14" rx="1.6" transform="rotate(9 16 12)" fill="var(--fundoIcone,#16242f)"/>',
  decks: '<path d="M4 9.5V7a2.5 2.5 0 0 1 2.5-2.5h11A2.5 2.5 0 0 1 20 7v2.5z"/><path d="M4 12h16v7.5H4z"/><path d="M10.5 10.5h3v4h-3z"/>',
  amigo: '<circle cx="12" cy="8" r="4.2"/><path d="M4 20.5c.6-4.6 3.8-7 8-7s7.4 2.4 8 7z"/>',
  pc: '<rect x="3.5" y="4" width="17" height="11.5" rx="1.5"/><path d="M8 20h8M12 16v4" stroke-width="2.4"/>',
  dados: '<rect x="3" y="9" width="11" height="11" rx="2.2" transform="rotate(-10 8.5 14.5)"/><rect x="11.5" y="3.5" width="9.5" height="9.5" rx="2" transform="rotate(14 16 8)" fill="var(--fundoIcone,#16242f)"/><path d="M6.5 12.5h.01M10.5 16.5h.01M8.5 14.5h.01M14.6 6.8h.01M17.8 9.6h.01" stroke-width="2.4"/>',
  mais: '<path d="M12 4.5v15M4.5 12h15" stroke-width="2.4"/>',
  efeitos: '<path d="M12 3l2.2 6.8L21 12l-6.8 2.2L12 21l-2.2-6.8L3 12l6.8-2.2z"/>',
  aparelho: '<rect x="6.5" y="2.8" width="11" height="18.4" rx="2.2"/><path d="M12 7v6.5M9.3 11l2.7 2.7 2.7-2.7"/>',
  regras: '<path d="M5 4.5h11.5A2.5 2.5 0 0 1 19 7v12.5H7.5A2.5 2.5 0 0 1 5 17z"/><path d="M8.5 9h7M8.5 12.5h7"/>',
  historico: '<path d="M4.2 9A8.3 8.3 0 1 1 3.7 13.5"/><path d="M3.6 4.4v5h5M12 7.8v4.7l3.2 2"/>',
  rever: '<path d="M7 4.5l12 7.5-12 7.5z" fill="currentColor"/>',
  baixar: '<path d="M12 4v11M7 10.5l5 5 5-5M4.5 20h15"/>',
  arquivo: '<path d="M3.5 18.5v-13h6l2 2.5h9v10.5z"/>',
  editor: '<path d="M4 20l1-4.5L16.2 4.3a1.8 1.8 0 0 1 2.5 0l1 1a1.8 1.8 0 0 1 0 2.5L8.5 19z"/><path d="M14 6.5l3.5 3.5"/>',
  espada: '<path d="M20.5 3.5L9.8 16.6 7.4 14.2z" fill="currentColor"/><path d="M5.6 13.4l5 5M7.4 16.6L3.6 20.4" stroke-width="2.6"/>',
};
const ic = n => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${DES[n]}</svg>`;
const NINJA = '<svg class="avatar" viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="30" fill="#22333f" stroke="#b99a62" stroke-width="3"/><path d="M12 55c2-11 10-15 20-15s18 4 20 15a30 30 0 0 1-40 0z" fill="#8a98a0"/><path d="M20 27c0 12 5 18 12 18s12-6 12-18z" fill="#cdd5d8"/><path d="M15 25l4-10 4 3 3-9 6 6 6-6 3 9 4-3 4 10z" fill="#8a98a0"/><path d="M17 23h30v7H17z" fill="#33454f"/><rect x="25" y="23.5" width="14" height="6" rx="1.5" fill="#e8ecec"/></svg>';

// ---------- topo ----------
const ABAS = { jogar: ['Jogar', 'jogar'], colecao: ['Coleção de cartas', 'cartas'], oficina: ['Meus decks', 'decks'], historico: ['Histórico', 'historico'], editor: ['Editor', 'editor'] };
function topo(onde) {
  const conta = CONTA.html(true), nome = '<img src="imagens/inicio/logo.svg?v=1" alt="Duelo de Vilas" width="680" height="222">';
  return `<header class="iniTopo ${conta ? '' : 'semConta'}">${onde === 'jogar' ? `<div class="logo"><h1>${nome}</h1></div>` : `<button class="logo" data-ini="ir" data-id="jogar" aria-label="Duelo de Vilas, voltar ao início">${nome}</button>`}
  <nav class="abas" aria-label="Partes do jogo">${Object.entries(ABAS).map(([k, [t, i]]) => `<button data-ini="ir" data-id="${k}" ${k === onde ? 'aria-current="page"' : ''}>${ic(i)}<span>${t}</span></button>`).join('')}</nav>
  ${conta ? `<div class="perfil">${NINJA}${conta}</div>` : ''}</header>`;
}

// ---------- peças ----------
/* Onde fica o rosto na arte, em % da largura e da altura, e quanto aproximar. Sem entrada: o alto da arte, sem aproximar. */
const ROSTO = {
  'vento-gaara-kazekage': [44, 17, 2], 'fogo-sasuke-uchiha-genin': [42, 25, 1.9], 'fogo-naruto-uzumaki-jinchuriki-da-kyubi': [49, 17, 2],
  'fogo-rock-lee-genin': [46, 24, 1.8], 'fogo-itachi-uchiha-akatsuki': [44, 26, 1.8], 'fogo-maito-gai-jonin': [50, 20, 1.6], 'fogo-kakashi-hatake-ninja-que-copia': [57, 28, 1.8], 'fogo-naruto-uzumaki-modo-sabio': [49, 22, 1.9], 'fogo-minato-namikaze-quarto-hokage': [48, 62, 1.6], 'vento-temari-jonin': [52, 34, 1.7], 'vento-rasa-quarto-kazekage': [49, 38, 1.6], 'vento-sasori-areia-vermelha': [43, 29, 1.7], 'vento-kankuro-marionetista': [50, 32, 1.7], 'vento-chiyo-ancia-de-suna': [48, 40, 1.8], 'chuva-hanzo': [50, 20, 1.5], 'chuva-hidan': [49, 24, 1.8], 'chuva-pain': [40, 40, 1.9], 'chuva-nagato': [64, 27, 1.8],
};
const CURTO = { 'deck-naruto-jinchuriki': 'Naruto Kyūbi', 'deck-naruto-sabio': 'Naruto Sábio', 'deck-rock-lee': 'Time Gai' };
const curto = d => d.meu ? d.nome : CURTO[d.id] || d.nome.split(' ')[0];
const pais = id => id ? C[id].pais : 'neutra';
function rosto(id) {
  if (!id) return '<span class="kanji">忍</span>';
  const r = ROSTO[id], a = arte(id, 'mini');
  return a ? r ? a.replace('<img ', `<img style="--x:${r[0]}%;--y:${r[1]}%;--z:${r[2]}" `) : a : `<span class="kanji">${kanji(id)}</span>`;
}
const grupo = c => c.campeao ? 0 : c.categoria === 'personagem' ? 1 : c.categoria === 'tecnica' || c.categoria === 'resposta' ? 2 : 3;
const ordenar = (l, principal) => l.slice().sort((a, b) => (b[0] === principal) - (a[0] === principal) || grupo(C[a[0]]) - grupo(C[b[0]]) || C[a[0]].custo - C[b[0]].custo || C[a[0]].nome.localeCompare(C[b[0]].nome, 'pt'));
function cartinha(id, q, de) {
  const c = C[id], e = ICONES.separar(c.caracteristicas).icones[0], ninja = c.categoria === 'personagem';
  return `<button class="cartinha p-${c.pais}" data-ini="carta" data-id="${id}" data-de="${de || ''}" aria-label="Ver ${c.nome}${c.titulo ? ', ' + c.titulo : ''}${q ? `, ${q} no deck` : ''}"><span class="arteC">${(arte(id, 'mini') || `<span class="kanji">${kanji(id)}</span>`).replace('<img ', '<img loading="lazy" ')}</span><i class="custoC">${c.custo}</i>${e ? `<i class="elemC">${ICONES.svg(e)}</i>` : ''}<b>${c.nome}</b><small>${ninja ? `${c.atk} ATQ · ${c.hp} vida` : T.tipos[c.categoria] || ''}</small>${q ? `<i class="qtdC">x${q}</i>` : ''}</button>`;
}

// ---------- partes da tela de jogar ----------
const sala = () => { const s = T.salva(), o = T.rede(); return `${s ? `<button class="bt forte" data-faz="retomar">Voltar à sala ${s.codigo}</button><button class="bt" data-faz="esquecerSala">Esquecer essa sala</button>` : ''}<button class="bt rolo" data-faz="criarSala" ${o.ocupado ? 'disabled' : ''}>${ic('mais')}Criar sala</button>
  <form class="entrar"><label for="codigoSala">Código da sala</label><input id="codigoSala" name="codigo" maxlength="6" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="Ex.: 3SK384" value="${op.codigo.replace(/[^A-Z0-9]/g, '')}"><button class="bt" data-faz="entrarSala" ${o.ocupado ? 'disabled' : ''}>Entrar na sala</button></form><p role="status" class="erroNet">${o.erro}</p>`; };
const rivais = () => `<button class="rosto sorte" data-rival="sorte" aria-pressed="${op.rival === 'sorte'}">${ic('dados')}<b>Sortear</b></button>` + D.todos().filter(D.vale).map(d => `<button class="rosto p-${pais(d.principal)}" data-rival="${d.id}" aria-pressed="${op.rival === d.id}" aria-label="${D.rotulo(d)}">${rosto(d.principal)}<b>${curto(d)}</b></button>`).join('');
const nivel = () => Object.entries(niveis).map(([k, t]) => `<button data-nivel="${k}" aria-pressed="${op.nivel === k}">${t}</button>`).join('');

function vitrine() {
  const meus = D.meus(), l = aba === 'meus' ? meus : D.prontos, d = D.achar(ver);
  const abas = [['prontos', 'Prontos', D.prontos.length], ['meus', 'Meus', `${meus.length}/${D.MAX}`]].map(([k, t, n]) => `<button data-ini="aba" data-id="${k}" aria-pressed="${aba === k}">${t} <small>${n}</small></button>`).join('');
  const novo = meus.length < D.MAX ? `<button class="pilha pilhaNova" data-ini="novo">${ic('mais')}<b>Criar deck</b></button>` : '';
  const falta = D.problemas(d.cartas), soma = g => d.cartas.reduce((s, [id, q]) => s + (g.includes(grupo(C[id])) ? q : 0), 0), n = (x, um, uns) => `${x} ${x === 1 ? um : uns}`;
  return `<div class="segmento">${abas}</div>
  <div class="pilhas">${l.map(x => `<button class="pilha p-${pais(x.principal)} ${D.vale(x) ? '' : 'incompleta'}" data-ini="deck" data-id="${x.id}" aria-pressed="${ver === x.id}" aria-label="${D.rotulo(x)}${D.vale(x) ? '' : ', incompleto'}"><span class="leque">${rosto(x.principal)}</span><b>${curto(x)}</b></button>`).join('')}${novo}</div>
  <div class="composicao"><h3>${d.meu ? d.nome : `${d.nome}, ${d.titulo}`}</h3><p class="${falta.length ? 'falta' : ''}">${falta.length ? `Ainda não dá para usar: ${falta.join('. ')}.` : `Seu deck para a próxima partida${d.meu ? '' : ` · ${d.arquetipo}`}`}</p>
  <div class="trilho" tabindex="0" role="group" aria-label="Cartas do deck">${ordenar(d.cartas, d.principal).map(([id, q]) => cartinha(id, q)).join('') || '<p>Nenhuma carta ainda.</p>'}</div>
  <p class="soma">${n(D.total(d.cartas), 'carta', 'cartas')} · ${n(soma([0, 1]), 'ninja', 'ninjas')} · ${n(soma([2]), 'jutsu', 'jutsus')} · ${n(soma([3]), 'outra', 'outras')}</p></div>
  <div class="botoesDeck">${d.meu ? `<button class="bt" data-ini="editar" data-id="${d.id}">${falta.length ? 'Completar deck' : 'Editar deck'}</button>` : `<button class="bt" data-ini="copiar" data-id="${d.id}" ${novo ? '' : 'disabled'}>Copiar e editar</button>`}<button class="bt" data-ini="completo">Ver completo</button></div>`;
}
// Três Campeões, sorteados uma vez por visita: não trocam a cada toque.
const destaques = (() => { const l = CAMPEOES.filter(c => arte(c.id, 'mini')), r = []; while (l.length && r.length < 3) r.push(l.splice(Math.floor(Math.random() * l.length), 1)[0].id); return r; })();
const CAPA = ['vento-gaara-kazekage', 'fogo-naruto-uzumaki-jinchuriki-da-kyubi', 'fogo-itachi-uchiha-akatsuki'].filter(id => C[id]);

/* O deck à vista é o escolhido para jogar. Quem nunca escolheu começa com o primeiro deck pronto. */
function acertar() {
  if (!D.vale(D.achar(op.deck))) op.deck = D.prontos[0].id;
  if (!ver || !D.achar(ver)) { ver = op.deck; aba = null; }
  if (!aba) aba = D.achar(ver).meu ? 'meus' : 'prontos';
}
function html() {
  acertar();
  return `<div class="ini">${topo('jogar')}<div class="iniGrade">
  <section class="iSala"><h2>${ic('jogar')}Contra um amigo</h2><div class="quadro amigo">${sala()}</div></section>
  <section class="iPc"><h2>${ic('pc')}Contra o computador</h2><div class="quadro"><h3>Escolha o oponente</h3><div class="rostos" id="rivais">${rivais()}</div><h3>Nível do computador</h3><div class="segmento" id="niveis">${nivel()}</div><button class="bt golpe" data-faz="jogar">Jogar contra o computador${ic('espada')}</button></div></section>
  <section class="iDecks"><h2>${ic('decks')}Decks</h2><div class="quadro" id="vitrine">${vitrine()}</div></section>
  <section class="iColecao"><h2>${ic('cartas')}Coleção do jogo</h2><div class="quadro"><button class="enciclopedia" data-ini="ir" data-id="colecao"><span class="capas" aria-hidden="true">${CAPA.map(id => arte(id, 'mini')).join('')}</span><b>Ver todas as cartas</b><small>${CARTAS.length} cartas: ninjas, jutsus, armadilhas, suportes e campos</small></button>
  <div class="composicao"><h3>Campeões em destaque</h3><div class="trio">${destaques.map(id => cartinha(id)).join('')}</div></div></div></section></div>
  <footer class="iniPe"><button class="bt" data-faz="efeitos">${ic('efeitos')}${T.efeitos() ? 'Reduzir efeitos' : 'Ligar todos os efeitos'}</button>${T.instalado() ? '' : `<button class="bt" data-faz="instalar">${ic('aparelho')}Colocar na tela inicial</button>`}<button class="bt" data-ini="regra">${ic('regras')}Regras do jogo</button></footer></div>`;
}

// ---------- coleção ----------
const TIPOS = [['todas', 'Todas'], ['0', 'Campeões'], ['1', 'Ninjas'], ['2', 'Jutsus'], ['3', 'Armadilhas, suportes e campos']], PAISES = [['todos', 'Todos'], ['fogo', 'Fogo'], ['vento', 'Vento'], ['chuva', 'Chuva'], ['neutra', 'Neutras']];
const plano = t => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
function achadas() {
  const b = plano(filtro.busca.trim()), l = ordenar(CARTAS.map(c => [c.id])).map(x => C[x[0]]).filter(c => (filtro.tipo === 'todas' || String(grupo(c)) === filtro.tipo) && (filtro.pais === 'todos' || c.pais === filtro.pais) && (!b || plano([c.nome, c.titulo || '', ...(c.caracteristicas || [])].join(' ')).includes(b)));
  return `<p class="contra" role="status">${l.length === 1 ? '1 carta' : `${l.length} cartas`}</p><div class="galeria">${l.map(c => cartinha(c.id)).join('') || '<p>Nenhuma carta com esses filtros.</p>'}</div>`;
}
const fichas = () => [['tipo', TIPOS], ['pais', PAISES]].map(([k, l]) => `<div class="rivais filtros">${l.map(([v, t]) => `<button class="bt" data-ini="filtro" data-id="${k}:${v}" aria-pressed="${filtro[k] === v}">${t}</button>`).join('')}</div>`).join('');
const colecao = () => `<div class="ini">${topo('colecao')}<div class="iniMeio"><h2>${ic('cartas')}Coleção de cartas</h2><input class="busca" type="search" name="buscaCarta" autocomplete="off" placeholder="Buscar por nome, clã ou elemento" aria-label="Buscar carta" value="${filtro.busca.replace(/[&"<>]/g, '')}"><div id="fichas">${fichas()}</div><div id="achadas">${achadas()}</div></div></div>`;

// ---------- histórico de batalhas ----------
let erroHist = '';
const SITUACAO = { conta: 'Salvas na sua conta: aparecem em qualquer aparelho.', aparelho: 'Por enquanto, salvas só neste aparelho.', falhou: 'Sem conexão com a conta agora. As partidas estão salvas neste aparelho.' };
function batalha(r) {
  const res = HISTORICO.resultado(r), eu = r.d[r.l], el = r.d[1 - r.l], vale = HISTORICO.emJogo(r), nome = d => (D.prontos.find(x => x.principal === d.p && x.nome === d.n) ? curto(D.prontos.find(x => x.principal === d.p && x.nome === d.n)) : d.n);
  return `<li class="batalha"><span class="duo" aria-hidden="true"><span class="rosto p-${pais(eu.p)}">${rosto(eu.p)}</span><span class="rosto p-${pais(el.p)}">${rosto(el.p)}</span></span>
  <div><h3>${nome(eu)} x ${nome(el)}</h3><p><b class="res-${res.split(' ')[0].toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')}">${vale ? 'Em andamento' : res}</b> · ${r.u} ${r.u === 1 ? 'turno' : 'turnos'}<br>${HISTORICO.contra(r)} · ${HISTORICO.quando(r.t)}</p></div>
  <div class="fazB"><button class="bt" data-ini="rever" data-id="${r.id}" ${vale ? 'disabled' : ''}>${ic('rever')}Rever</button><button class="bt" data-ini="baixar" data-id="${r.id}" ${vale ? 'disabled' : ''}>${ic('baixar')}Baixar</button></div></li>`;
}
function batalhas() {
  const dentro = CONTA.logado(), l = dentro ? HISTORICO.lista() : [];
  return `<p class="erroNet" role="status">${erroHist}</p>` + (!dentro ? '<p>Entre com a sua conta Google para guardar as suas batalhas e rever cada uma, turno a turno.</p>'
    : l.length ? `<p class="contra">As últimas ${HISTORICO.MAX} batalhas. ${SITUACAO[HISTORICO.situacao] || ''}</p><ol class="listaB">${l.map(batalha).join('')}</ol>`
      : '<p>Nenhuma batalha ainda. A próxima que você jogar aparece aqui.</p>');
}
const historico = () => `<div class="ini">${topo('historico')}<div class="iniMeio"><h2>${ic('historico')}Histórico de batalhas</h2><div class="quadro"><div id="batalhas">${batalhas()}</div><label class="bt abreArq" for="arquivoB">${ic('arquivo')}Abrir partida baixada</label><input id="arquivoB" type="file" accept=".txt,text/plain" name="arquivoB"></div></div></div>`;
async function comBatalha(id, f) {
  erroHist = 'Abrindo…'; trocar('#batalhas', batalhas());
  try { const p = await (typeof id === 'string' ? HISTORICO.abrir(id) : HISTORICO.abrirArquivo(id)); erroHist = ''; if ($('#batalhas')) { trocar('#batalhas', batalhas()); f(p); } }
  catch (e) { erroHist = e instanceof TypeError || /^banco/.test(e.message) ? 'Não consegui abrir essa partida. Tente de novo com internet.' : e.message; trocar('#batalhas', batalhas()); }
}
document.addEventListener('change', e => { if (e.target.name === 'arquivoB' && e.target.files[0]) { const f = e.target.files[0]; e.target.value = ''; comBatalha(f, T.rever); } });
['conta', 'batalhas', 'decks'].forEach(t => addEventListener(t, () => { if ($('#batalhas')) { trocar('#batalhas', batalhas()); if (t === 'conta') HISTORICO.sincronizar(); } }));

/* Troca só um pedaço da tela: a rolagem e o foco do teclado ficam onde estavam. */
function trocar(sel, h) {
  const e = $(sel); if (!e) return;
  const a = document.activeElement, d = a && e.contains(a) ? Object.entries(a.dataset).map(([k, v]) => `[data-${k}="${v}"]`).join('') : '';
  e.innerHTML = h; const f = d && e.querySelector(d); if (f) f.focus({ preventScroll: true });
}
function completo() {
  const d = D.achar(ver);
  T.abrir(`<h2>${d.meu ? d.nome : `${d.nome}, ${d.titulo}`}</h2><div class="galeria">${ordenar(d.cartas, d.principal).map(([id, q]) => cartinha(id, q, 'completo')).join('') || '<p>Nenhuma carta ainda.</p>'}</div><button class="bt forte" data-faz="fecharInst">Fechar</button>`);
  $('#camada .folha').classList.add('folhaDeck');
}
const regras = REGRAS({ C, cartinha, abrir: T.abrir, palavras: T.palavras });
function toque(d) {
  if (d.rival) { op.rival = d.rival; trocar('#rivais', rivais()); return true; }
  if (d.nivel) { op.nivel = d.nivel; T.guardado('nivel', d.nivel); trocar('#niveis', nivel()); return true; }
  switch (d.ini) {
    case 'ir': if (d.id === 'oficina') T.oficina(); else if (d.id === 'editor') T.editor(); else { T.menu(); if (d.id === 'colecao') $('#menu').innerHTML = colecao(); if (d.id === 'historico') { erroHist = ''; $('#menu').innerHTML = historico(); HISTORICO.sincronizar(); } } scrollTo(0, 0); return true;
    case 'rever': comBatalha(d.id, T.rever); return true;
    case 'baixar': comBatalha(d.id, T.baixar); return true;
    case 'aba': aba = d.id; trocar('#vitrine', vitrine()); return true;
    case 'deck': ver = d.id; if (D.vale(D.achar(ver))) { op.deck = ver; T.guardado('deck', ver); } trocar('#vitrine', vitrine()); return true;
    case 'novo': T.criar(); return true;
    case 'copiar': T.criar(d.id); return true;
    case 'editar': T.editar(d.id); return true;
    case 'completo': completo(); return true;
    case 'carta': T.verCarta(d.id, d.de === 'completo' ? completo : d.de === 'regras' ? regras.abrir : null); return true;
    case 'regra': regras.abrir(d.id); return true;
    case 'filtro': { const [k, v] = d.id.split(':'); filtro[k] = v; trocar('#fichas', fichas()); trocar('#achadas', achadas()); return true; }
  }
  return false;
}
document.addEventListener('input', e => { if (e.target.name === 'buscaCarta') { filtro.busca = e.target.value; trocar('#achadas', achadas()); } });
// Entrou ou saiu da conta, ou chegou deck de outro aparelho.
addEventListener('decks', () => { if ($('#vitrine')) { acertar(); trocar('#vitrine', vitrine()); trocar('#rivais', rivais()); } });
return { html, topo, toque, vitrine() { acertar(); return vitrine(); }, trocar, ic, rosto, curto, pais, NINJA, mostrar(id) { ver = id; aba = null; } };
};
