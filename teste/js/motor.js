/* Motor de regras. Não conhece a tela.
 * A partida é um gerador: para em cada decisão (um "pedido") e continua com a resposta.
 * Mesma semente + mesmas respostas = mesma partida. O modo online só precisa trocar respostas.
 * Do Além e "anular" não aparecem nos decks prontos e ainda não estão aqui.
 */
(function (raiz) {
'use strict';
const D = raiz.DADOS, C = {};
D.cartas.forEach(c => { C[c.id] = c; });
// Decisão do projeto: Guardas e Clones contam como ninjas do Fogo.
D.fichas.forEach(c => { C[c.id] = Object.assign({ ficha: true, pais: 'fogo', categoria: 'personagem', campeao: false, personagens: [], titulo: null, texto: 'Criado por efeito. Some ao sair de campo.' }, c); });
// Marionete Humana (Sasori): cada ninja tem a sua versão marionete, com o mesmo custo, ATK, HP e palavras-chave. "de" guarda o original, para a arte.
const humana = id => 'marionete:' + id;
D.cartas.filter(c => c.categoria === 'personagem').forEach(c => { C[humana(c.id)] = { ficha: true, humana: true, de: c.id, id: humana(c.id), nome: c.nome, titulo: 'Marionete Humana', pais: 'vento', categoria: 'personagem', campeao: false, custo: c.custo, atk: c.atk, hp: c.hp, personagens: [], caracteristicas: ['Marionete'], palavras_chave: c.palavras_chave, texto: 'Ninja transformado em marionete pelo Sasori: mantém custo, ATQ, vida e palavras-chave, sem os outros efeitos.' }; });

const MINATO = 'fogo-minato-namikaze-quarto-hokage', LEE = 'fogo-rock-lee-genin', NARUTO = 'fogo-naruto-uzumaki-jinchuriki-da-kyubi',
  SASUKE = 'fogo-sasuke-uchiha-genin', ITACHI = 'fogo-itachi-uchiha-akatsuki', GAARA = 'vento-gaara-kazekage', RASA = 'vento-rasa-quarto-kazekage',
  SHAMON = 'vento-shamon-segundo-kazekage', FUGAKU = 'fogo-fugaku-uchiha-chefe-da-policia', KAKASHI = 'fogo-kakashi-hatake-anbu',
  KUNAI4 = 'fogo-kunai-do-quarto-hokage', PILARES = 'neutra-barreira-de-quatro-pilares', VILA_FOLHA = 'fogo-vila-da-folha', VILA_AREIA = 'vento-vila-da-areia',
  GUARDA = 'ficha-guarda', CLONE = 'ficha-clone-das-sombras',
  CLONE_FRENTE = 'fogo-clone-na-frente', CLONE_EXPLOSIVO = 'fogo-clone-explosivo', LAMINA_VOADORA = 'fogo-lamina-voadora',
  SABIO = 'fogo-naruto-uzumaki-modo-sabio', COPIA = 'fogo-kakashi-hatake-ninja-que-copia', GAI = 'fogo-maito-gai-jonin', FUKASAKU = 'fogo-fukasaku-e-shima-sabios-de-myoboku',
  FURACAO = 'fogo-furacao-da-folha', TREINO = 'fogo-treino-de-clones', VISAO = 'fogo-visao-do-inferno', PO_DE_OURO = 'vento-po-de-ouro',
  ESFERAS = 'fogo-esferas-de-vacuo', ONDAS = 'fogo-ondas-de-vacuo-em-serie',
  ASUMA = 'fogo-asuma-sarutobi-jonin', YAMATO = 'fogo-yamato-capitao', MANGEKYO = 'fogo-mangekyo-sharingan',
  NEJI = 'fogo-neji-hyuga-genin', NUNCHAKU = 'neutra-nunchaku', BANDAGENS = 'neutra-bandagens-da-lotus', PESOS = 'neutra-pesos-de-treino', KUNAI = 'neutra-kunai', MECANISMO = 'vento-mecanismo-oculto', SUBSTITUICAO = 'neutra-jutsu-de-substituicao';
// Equipamentos: o que somam em quem os usa e o que exigem dele.
const EQUIPA = { [KUNAI4]: { atk: 1 }, [NUNCHAKU]: { atk: 1 }, [BANDAGENS]: { atk: 1, hp: 2, exige: 'Taijutsu' }, [PESOS]: { atk: -1, exige: 'Taijutsu' }, [KUNAI]: { atk: 1 }, [MECANISMO]: { atk: 1, hp: 2, exige: 'Marionete' }, 'fogo-olho-de-shisui': { so: 'fogo-danzo-shimura-lider-da-raiz' } };
/* O que as cartas do editor ao vivo acrescentam vem na própria carta: "efeito" (empresta o de outra carta), "equipa" e "blocos" (ver js/edicoes.js).
   Fora do editor, nenhuma carta tem esses campos. */
const equipaDe = id => EQUIPA[id] || C[id].equipa;
const ELEMENTOS = ['Katon', 'Fūton', 'Raiton', 'Doton', 'Suiton', 'Jiton'];
const pede = f => f.assinatura || !['tecnica', 'resposta'].includes(f.categoria) ? [] : (f.caracteristicas || []).filter(x => ELEMENTOS.includes(x));
// Palavras-chave que o Olho que Copia alcança.
const PALAVRAS = { ataque_duplo: 'Ataque Duplo', impeto: 'Ímpeto', barreira: 'Barreira', gedo_mazo: 'Gedō Mazō', paralisia: 'Paralisia', golpe_em_area: 'Golpe em Área 1', guardiao: 'Guardião', regeneracao: 'Regeneração 1', genjutsu: 'Genjutsu 1', sensor: 'Sensor', sobrepujar: 'Sobrepujar', camuflagem: 'Camuflagem', desgaste: 'Desgaste 1', dreno_de_chakra: 'Dreno de Chakra 1' };
// Segundos que cada um tem por jogada. Estourar tira um passo do limite; agir no prazo devolve um.
const TEMPO = { max: 20, min: 10, passo: 5 };
const ass = id => id + '--assinatura';

const KAKUZU = 'chuva-kakuzu', HIDAN = 'chuva-hidan', PACTO = 'chuva-pacto-de-sangue', CAMPO_SELOS = 'chuva-campo-de-selos', LIVRO = 'chuva-livro-de-recompensas', DESTILADOR = 'chuva-destilador-de-venenos',
  DEVOTO = 'chuva-devoto-de-jashin', SACERDOTE = 'chuva-sacerdote-de-jashin', ORACAO = 'chuva-oracao-a-jashin', TESOUREIRO = 'chuva-kakuzu-tesoureiro',
  KONAN = 'chuva-konan', MESTRE = 'chuva-mestre-dos-selos', DESFAZER = 'chuva-desfazer-em-papel';
// Corações Roubados do Kakuzu (com quantos entra, máximo e HP com que ele volta) e limite do Ritual de Jashin por turno.
const CORACOES = { inicio: 0, max: 4, volta: 3 }, RITUAL = 3;
// Selos Explosivos: cada um cai, ao acaso, em uma das próximas cartas do deck rival (o topo é o fim da lista).
const SELOS_PERTO = 5;
const LUAS = 3;                                          // luas do leque da Temari
const TEMARI = 'vento-temari-jonin', KAMATARI = 'vento-kamatari-doninha-da-temari', RAJADA = 'vento-grande-rajada', REDEMOINHO = 'vento-redemoinho-cortante';
const SASORI = 'vento-sasori-areia-vermelha', HIRUKO = 'vento-hiruko-marionete-armadura', PAI_MAE = 'vento-pai-e-mae-primeiras-marionetes', MESTRE_MARIO = 'vento-mestre-marionetista',
  ESCUDO_MARIO = 'vento-marionete-escudo', MARIONETE = 'ficha-marionete', KAZEKAGE3 = 'ficha-terceiro-kazekage';
const KANKURO = 'vento-kankuro-marionetista', KARASU = 'ficha-karasu', KUROARI = 'ficha-kuroari', SANSHOUO = 'ficha-sanshouo', TRIO = [KARASU, KUROARI, SANSHOUO];
const CHIYO = 'vento-chiyo-ancia-de-suna', EBIZO = 'vento-ebizo-anciao-de-suna', YUKATA = 'vento-yukata-aluna-de-gaara', TROCA_VIDA = 'vento-troca-de-vida', PERGAMINHO_MARIO = 'vento-pergaminho-de-marionetes';
const NAGATO = 'chuva-nagato', MEDICA = 'chuva-medica-de-ame', VINCULO = 'chuva-vinculo-da-vida', RINNE = 5;   // RINNE: custo máximo do Rinne Tensei
const HANZO = 'chuva-hanzo', FILHOTE = 'chuva-salamandra-filhote', IBUSE = 'ficha-ibuse', CAO = 'chuva-cao-de-varias-cabecas';
// Marcas do Hiraishin: ficam nos espaços da frente do rival, à vista dos dois. O número é o máximo de uma vez.
const MARCAS = 3, OBITO = 'fogo-obito-uchiha-chunin', KAKASHI_J = 'fogo-kakashi-hatake-jonin', FORMACAO = 'fogo-formacao-do-hiraishin', TRES_PONTAS = 'fogo-kunai-de-tres-pontas', SEGUNDO_PASSO = 'fogo-segundo-passo', BARREIRA_ET = 'fogo-barreira-de-espaco-tempo', FORMULA = 'fogo-formula-do-hiraishin';
const PAIN = 'chuva-pain', YAHIKO = 'chuva-yahiko-lider-da-akatsuki', REI = 'chuva-rei-do-inferno', CHAMADO = 'chuva-chamado-dos-caminhos',
  CAMINHOS = ['animal', 'asura', 'preta', 'humano', 'naraka'].map(x => 'ficha-caminho-' + x);
// Armadilhas neutras. As que respondem a um ataque, a um ninja, a uma carta ou a uma ativa estão em armadilhas(); o Clone Falso age no golpe.
const CONTRAGOLPE = 'neutra-contragolpe', QUEBRA_ARMAS = 'neutra-quebra-armas', CHUVA_KUNAIS = 'neutra-chuva-de-kunais', CORRENTES = 'neutra-correntes-de-aco', ULTIMA_DEFESA = 'neutra-ultima-defesa',
  SELO_PROTETOR = 'neutra-selo-protetor', EXAUSTAO = 'neutra-selo-de-exaustao', GRAVIDADE = 'neutra-selo-de-gravidade', SABOTAGEM = 'neutra-sabotagem', BRECHA = 'neutra-brecha-na-defesa',
  REDE_CAPTURA = 'neutra-rede-de-captura', CLONE_FALSO = 'neutra-clone-falso',
  DESARMAR = 'neutra-desarmar-armadilhas', RECONHECIMENTO = 'neutra-reconhecimento', REFORCOS = 'neutra-pedido-de-reforcos', ALGEMAS = 'neutra-algemas-de-chakra';
const DANZO = 'fogo-danzo-shimura-lider-da-raiz', TORUNE = 'fogo-torune-aburame-raiz', SAI = 'fogo-sai-raiz', FU = 'fogo-fuu-yamanaka-raiz', SHIN = 'fogo-shin-raiz', TSUCHI = 'fogo-tsuchinoto-raiz', OLHO = 'fogo-olho-de-shisui', FERA = 'ficha-fera-de-tinta';
const KUSHINA = 'fogo-kushina-uzumaki-pimenta-sangrenta', MITO = 'fogo-mito-uzumaki-primeira-jinchuriki', SACERDOTISA = 'fogo-sacerdotisa-do-redemoinho', HERANCA = 'fogo-heranca-da-kyubi', TRIGRAMAS = 'fogo-selo-dos-oito-trigramas';
const FURIA = 3, MAX_CORRENTES = 3;                      // Fúria que rompe o selo; Correntes por ninja
const OLHOS = 3, RAIZ = 3;                              // máximo de Olhos do Danzō; cartas da Raiz no cemitério para o Selamento
class Fim extends Error {}

function sorteador(a) {
  return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}

function criarPartida(cfg) {
  const rnd = sorteador(cfg.semente);
  let uid = 0, ordem = 0, seq = 0;
  const G = { j: [], ativo: 0, turno: 0, fase: 'inicio', registro: [], eventos: [], fila: [], fim: null, atacantes: new Set(), mobilizar: false, mobUsado: false, batalha2: false, ctx: null, esgotado: false };

  // ---------- utilidades ----------
  const embaralhar = a => { for (let i = a.length - 1; i > 0; i--) { const k = Math.floor(rnd() * (i + 1)); [a[i], a[k]] = [a[k], a[i]]; } return a; };
  const reg = t => G.registro.push(t);
  const ev = e => G.eventos.push(e);
  const def = n => C[n.id];
  const ninjas = p => G.j[p].frente.filter(Boolean);
  const todos = () => ninjas(G.ativo).concat(ninjas(1 - G.ativo));
  const emCampo = n => G.j[n.dono].frente[n.slot] === n;
  const efetivo = n => !n.ilusao;                       // em ilusão perde palavras-chave e efeitos
  const age = n => efetivo(n) && !n.bracos;             // braços selados (Shiki Fūjin): sem contínua nem ativa, mas com as palavras-chave
  const temNinja = (p, id) => ninjas(p).find(n => n.id === id && age(n));
  const livres = p => G.j[p].semInvocar ? [] : G.j[p].frente.map((x, i) => x ? -1 : i).filter(i => i >= 0);
  const livresTras = p => G.j[p].tras.map((x, i) => x ? -1 : i).filter(i => i >= 0);
  const equipes = n => G.j[n.dono].tras.filter(s => s && s.ligado === n.uid);
  const nome = n => def(n).nome;
  // Exigência de jutsu: um mesmo ninja em campo com todas as características pedidas. Paralisado ou em ilusão também conta.
  const domina = (p, ...cs) => ninjas(p).some(n => !n.bracos && cs.every(c => (def(n).caracteristicas || []).includes(c)));
  // Afinidade: Técnica ou Resposta com elemento pede um ninja seu em campo com ele. A assinatura fica livre. Devolve o que falta.
  // A cópia dos Mil Jutsus ignora requisitos de personagem, e o elemento é um deles.
  const faltaElemento = (p, f) => f.copia ? [] : pede(f).filter(x => !domina(p, x));
  const ehClone = n => (def(n).caracteristicas || []).includes('Clone');
  const clones = p => ninjas(p).filter(ehClone);
  const ehMarionete = n => (def(n).caracteristicas || []).includes('Marionete');
  const marionetes = p => ninjas(p).filter(n => n.hp > 0 && ehMarionete(n));
  const ehCaminho = n => CAMINHOS.includes(n.id);
  const caminhos = p => ninjas(p).filter(ehCaminho);
  const ehNaruto = n => def(n).personagens.includes('naruto-uzumaki');
  const quem = p => G.j[p].nome;

  function kw(n, id) {
    if (!efetivo(n) || (id === 'guardiao' && n.semGuarda)) return 0;   // semGuarda: Brecha na Defesa
    let v = 0;
    if (!n.semPalavras) for (const k of def(n).palavras_chave.concat(n.selado ? C[n.selado.id].palavras_chave : [])) if (k.id === id) v = Math.max(v, k.valor || 1);
    if (n.copias.some(c => c.id === id)) v = Math.max(v, 1);
    if (id === 'ataque_duplo' && n.duplo) v = 1;
    if (n.semPalavras) return v;                         // Neji tira as que ele tinha; as ganhas depois valem
    if (id === 'sobrepujar' && portaoFinal(n)) v = 1;     // Rock Lee só ganha Sobrepujar no 5º portão
    if (id === 'impeto' && equipes(n).some(s => s.id === KUNAI4)) v = 1;
    if (id === 'golpe_em_area') { v = Math.max(v, n.areaB); if (n.id === NARUTO && n.caudas >= 4 && age(n)) v = Math.max(v, 1); }
    if (id === 'genjutsu') v = Math.max(v, n.genjutsuB);
    if (id === 'regeneracao' && n.id === NARUTO && n.caudas >= 1 && age(n)) v = Math.max(v, 1);
    if (n.id === MITO && n.selado && age(n)) { if (id === 'guardiao') v = 1; if (id === 'regeneracao') v = Math.max(v, 2); }
    return v;
  }
  const tem = (n, id) => equipes(n).filter(s => s.id === id).length;
  const doEquipe = (n, q) => equipes(n).reduce((v, s) => v + ((equipaDe(s.id) || {})[q] || 0), 0);
  const podeEquipar = (n, id) => { const e = equipaDe(id); if (e && e.so) return n.id === e.so; return !e || !e.exige || (def(n).caracteristicas || []).includes(e.exige); };
  const ehRaiz = d => (d.caracteristicas || []).includes('Raiz');
  const raizes = p => G.j[p].cemiterio.reduce((t, i) => t + (ehRaiz(C[i]) ? 1 : 0), 0);
  const ganharOlho = n => { if (emCampo(n) && n.olhos < OLHOS) { n.olhos++; reg(`Danzō tem ${n.olhos} Olho${n.olhos > 1 ? 's' : ''}.`); } };
  const escondido = n => kw(n, 'camuflagem') > 0 && !n.revelado;
  const enxerga = n => kw(n, 'camuflagem') > 0 || kw(n, 'sensor') > 0;
  // Último portão do Lee (5º) ou do Gai (8º): os dois ataques sobrepujam. Antes dele, só o primeiro ataque do turno.
  const portaoFinal = n => (n.id === LEE && n.portoes === 5) || (n.id === GAI && n.portoes === 8);
  const sobrepuja = (n, primeiro) => kw(n, 'sobrepujar') > 0 && (primeiro || portaoFinal(n));
  const maxHp = n => def(n).hp + n.hpB + n.vila + n.fios + (n.hpBl || 0) + doEquipe(n, 'hp');
  function atk(n) {
    const d = def(n);
    let v = d.atk + n.atkB + n.atkTurno + n.fios + doEquipe(n, 'atk') + (n.selado ? n.selado.atk + n.selado.furia : 0);
    if (n.correntes && temNinja(1 - n.dono, KUSHINA)) v -= n.correntes;
    const outros = ninjas(n.dono).filter(x => x !== n);
    if ((d.caracteristicas || []).includes('ANBU')) v += outros.filter(x => x.id === DANZO && age(x)).length;
    if ((d.caracteristicas || []).includes('Uchiha')) v += outros.filter(x => x.id === FUGAKU && age(x)).length;
    if (d.personagens.some(q => /^(shikamaru|ino|choji)-/.test(q))) v += outros.filter(x => x.id === ASUMA && age(x)).length;
    if (n.id === CLONE) v += outros.filter(x => x.id === FUKASAKU && age(x)).length;
    if (ehMarionete(n)) v += outros.filter(x => x.id === MESTRE_MARIO && age(x)).length;
    if (ehCaminho(n)) v += outros.filter(x => x.id === YAHIKO && age(x)).length;
    if (age(n)) {
      if (n.id === 'fogo-choji-akimichi-genin' && outros.some(x => def(x).personagens.some(q => /shikamaru|^ino-/.test(q)))) v += 1;
      if (n.id === 'fogo-kiba-inuzuka-genin' && outros.some(x => def(x).personagens.includes('akamaru'))) v += 1;
    }
    if (comBlocos) v += auraB(n, 'v');
    if (n.veneno && temNinja(1 - n.dono, HANZO)) v -= 1;      // Névoa Venenosa
    return Math.max(0, v);
  }
  // A cópia de um Campeão que já está em campo vira a magia de assinatura.
  function face(p, carta) {
    const d = C[carta.id];
    if (d.campeao && ninjas(p).some(n => n.id === carta.id)) {
      const m = d.magia_de_assinatura;
      return { id: m.id, nome: m.nome, custo: m.custo, texto: m.texto, categoria: 'tecnica', caracteristicas: m.caracteristicas || [], assinatura: true, def: d };
    }
    // Vento Contrário: o ninja devolvido custa 1 a mais, só no turno marcado na carta.
    const mais = d.categoria === 'personagem' && carta.mais && p === G.ativo && G.j[p].turnos === carta.mais ? 1 : 0;
    return { id: d.id, nome: d.nome, custo: d.custo + mais, mais, texto: d.texto, categoria: d.categoria, subtipo: d.subtipo, caracteristicas: d.caracteristicas || [], copia: !!carta.copia, def: d };
  }

  // ---------- efeitos por blocos (cartas do editor ao vivo) ----------
  /* Um bloco é { quando, faz, em, q, v, h, custo, estado, carac, palavra, ficha, tipo }. n: o ninja dono do efeito, se há; x: { outro, meu, ctx }, o
     ninja do outro lado do combate, o seu ninja atacado e o ataque. O limite por turno para um efeito que chama a si mesmo sem fim. */
  const comBlocos = Object.values(C).some(c => c.blocos), LIMITE_BLOCOS = 80;
  let quantosB = 0;
  const blocosDe = (id, q) => comBlocos && C[id].blocos ? C[id].blocos.filter(b => b.quando === q) : [];
  const serveB = (b, n) => (b.custo == null || def(n).custo <= b.custo) && (!b.carac || (def(n).caracteristicas || []).includes(b.carac)) && (!b.estado || (b.estado === 'ferido' ? n.hp < maxHp(n) : b.estado === 'envenenado' ? n.veneno : n.par > 0 || n.ilusao > 0));
  const UM_B = ['rival', 'aliado', 'ninja'], SEM_ALVO_B = ['comprar', 'danoJogador', 'curarJogador', 'chakra', 'chakraMax', 'criar', 'buscar', 'descartar', 'reviver', 'cancelar'];
  function alvosB(p, n, b, x = {}) {
    const meus = ninjas(p), dele = ninjas(1 - p), l = { rival: dele, rivais: dele, aliado: meus.filter(y => y !== n), outros: meus.filter(y => y !== n), aliados: meus, ninja: todos(), todos: todos(), proprio: [n], equipado: [n], oponente: [x.outro], defensor: [x.meu] }[b.em] || [];
    return l.filter(y => y && emCampo(y) && y.hp > 0 && serveB(b, y) && !(b.faz === 'barreira' && y.barreira) && !(b.faz === 'envenenar' && y.veneno) && !(b.faz === 'curar' && (y.amaterasu || y.hp >= maxHp(y))));
  }
  const buscaB = b => c => b.tipo === 'ninja' ? c.categoria === 'personagem' && serveB({ custo: b.custo, carac: b.carac }, c) : (b.tipo === 'equipamento' ? c.subtipo === 'equipamento' : c.categoria === b.tipo) && (b.custo == null || c.custo <= b.custo) && (!b.carac || (c.caracteristicas || []).includes(b.carac));
  function podeB(p, n, b, x) {
    if (!SEM_ALVO_B.includes(b.faz)) return alvosB(p, n, b, x).length > 0;
    return b.faz === 'criar' ? !!C[b.ficha] && livres(p).length > 0 : b.faz === 'buscar' ? G.j[p].deck.some(c => buscaB(b)(C[c.id])) : b.faz === 'reviver' ? livres(p).length > 0 && reviviveis(p, b.v).length > 0 : b.faz === 'chakraMax' ? G.j[p].maxCh < 10 : true;
  }
  const PROP_B = { dano: 'dano', curar: 'cura', forca: 'buff', turno: 'buff', barreira: 'buff', palavra: 'buff', paralisar: 'par', iludir: 'par', envenenar: 'veneno', devolver: 'devolver', derrotar: 'dano' };
  function* fazerB(p, n, id, b, x = {}) {
    const P = G.j[p], de = C[id].nome, v = b.v || 0;
    if (++quantosB > LIMITE_BLOCOS) { if (quantosB === LIMITE_BLOCOS + 1) reg('Efeitos demais no mesmo turno: os próximos não acontecem.'); return; }
    switch (b.faz) {
      case 'comprar': for (let i = 0; i < v; i++) comprar(p); return;
      case 'danoJogador': reg(`${de}: ${v} de dano ao jogador.`); danoJogador(1 - p, v, n && { p, slot: n.slot }); return;
      case 'curarJogador': { const q = Math.min(v, 20 - P.vida); if (q > 0) { P.vida += q; ev({ t: 'cura', p, slot: 'jogador', v: q }); reg(`${quem(p)} recupera ${q} de vida.`); } return; }
      case 'chakra': P.ch += v; reg(`${quem(p)} ganha ${v} de Chakra.`); return;
      case 'chakraMax': for (let i = 0; i < v; i++) maisChakra(p); return;
      case 'criar': if (C[b.ficha]) criar(p, b.ficha, v); return;
      case 'buscar': yield* buscar(p, buscaB(b), `${de}: escolha uma carta do deck`); return;
      case 'descartar': { const O = G.j[1 - p]; for (let i = 0; i < v && O.deck.length; i++) O.cemiterio.push(O.deck.pop().id); reg(`${quem(1 - p)} descarta do topo do deck.`); return; }
      case 'reviver': { if (!livres(p).length) return; const i = yield* escolherDoCemiterio(p, reviviveis(p, v), `${de}: quem volta do cemitério?`); if (i) reviver(p, i); return; }
      case 'cancelar': if (x.ctx) x.ctx.cancelado = true; return;
    }
    let l = alvosB(p, n, b, x);
    if (UM_B.includes(b.em)) {
      const us = [], q = b.q || 1, meu = b.em === 'aliado', prop = b.faz === 'derrotar' && meu ? 'sacrificio' : b.faz === 'forca' && (v < 0 || b.h < 0) || b.faz === 'turno' && v < 0 ? 'par' : PROP_B[b.faz];
      while (us.length < q) { const a = yield* escolher(p, l.filter(y => !us.includes(y)), prop, `${de}: ${b.txt || 'escolha um ninja'}${q > 1 ? ` (${us.length + 1} de ${q})` : ''}`, b.faz === 'derrotar' ? 99 : v); if (!a) break; us.push(a); }
      l = us;
    }
    for (const a of l) {
      if (!emCampo(a)) continue;
      if (b.faz === 'dano') dano(a, v, { modo: C[id].categoria === 'tecnica' || b.quando === 'assinatura' ? 'tecnica' : 'efeito' });
      else if (b.faz === 'curar') curar(a, v);
      else if (b.faz === 'forca') { a.atkB += v; a.hpB += b.h || 0; a.hp += b.h || 0; if (a.hp <= 0) a.golpe = {}; reg(`${nome(a)} recebe ${v < 0 ? v : '+' + v}/${b.h < 0 ? b.h : '+' + (b.h || 0)}.`); }
      else if (b.faz === 'turno') { a.atkTurno += v; reg(`${nome(a)} recebe ${v < 0 ? v : '+' + v} ATK neste turno.`); }
      else if (b.faz === 'barreira') { a.barreira = true; reg(`${nome(a)} ganha Barreira.`); }
      else if (b.faz === 'palavra') { if (b.palavra === 'barreira') a.barreira = true; else if (!a.copias.some(c => c.id === b.palavra && c.ate > 1e6)) a.copias.push({ id: b.palavra, ate: 1e9 }); reg(`${nome(a)} ganha ${PALAVRAS[b.palavra]}.`); }
      else if (b.faz === 'paralisar') paralisar(a, v, p);
      else if (b.faz === 'iludir') iludir(a, p);
      else if (b.faz === 'envenenar') envenenar(a);
      else if (b.faz === 'devolver') devolver(a, p);
      else if (b.faz === 'derrotar') { a.hp = 0; a.golpe = {}; }
    }
  }
  function* rodarBlocos(p, n, id, q, x) { for (const b of blocosDe(id, q)) { yield* fazerB(p, n, id, b, x); yield* limpar(); verificar(); } }
  const filaB = (n, q, x) => { if (blocosDe(n.id, q).length) enfileirar(n.dono, 0, n.ordem, function* () { if (emCampo(n) && age(n)) yield* rodarBlocos(n.dono, n, n.id, q, x); }); };
  // Suportes e Campo com blocos, no começo e no fim do turno do dono.
  const filaMesaB = (p, q) => { const P = G.j[p]; P.tras.concat(P.campo).forEach(s => { if (s && !s.virada && blocosDe(s.id, q).length) enfileirar(p, 1, s.uid, function* () { if (naMesa({ p, uid: s.uid })) yield* rodarBlocos(p, s.ligado && achar(s.ligado), s.id, q); }); }); };
  // Contínuo: quanto n ganha agora de ATK (v) ou de HP (h).
  function auraB(n, k) {
    let t = 0;
    const soma = (id, p, dono) => { if (C[id].blocos) for (const b of C[id].blocos) if (b.quando === 'sempre' && b[k] && (b.em === 'proprio' || b.em === 'equipado' ? dono === n : b.em === 'aliados' ? n.dono === p : b.em === 'outros' ? n.dono === p && n !== dono : b.em === 'rivais' ? n.dono !== p : b.em === 'todos') && (b.custo == null || def(n).custo <= b.custo) && (!b.carac || (def(n).caracteristicas || []).includes(b.carac))) t += b[k]; };
    for (const p of [0, 1]) { const P = G.j[p]; for (const m of P.frente) if (m && efetivo(m)) soma(m.id, p, m); for (const s of P.tras.concat(P.campo)) if (s && !s.virada) soma(s.id, p, s.ligado && achar(s.ligado)); }
    return t;
  }

  // ---------- fim da partida ----------
  function verificar() {
    const esp = [0, 1].map(p => G.j[p].gedo >= 9 || ninjas(p).some(n => n.id === NARUTO && n.caudas >= 9));
    const morto = [0, 1].map(p => G.j[p].vida <= 0);
    if (!esp[0] && !esp[1] && !morto[0] && !morto[1]) return;
    let v;
    if (esp[0] && esp[1]) v = -1;
    else if (esp[0] || esp[1]) { const s = esp[0] ? 0 : 1; v = morto[s] ? -1 : s; }
    else v = morto[0] && morto[1] ? -1 : morto[0] ? 1 : 0;
    G.fim = { vencedor: v, motivo: v < 0 ? 'Os dois caíram juntos' : esp[v] ? '9 caudas reunidas' : 'A vida do adversário acabou' };
    throw new Fim();
  }

  // ---------- fila de efeitos automáticos ----------
  // grupo: 0 ninjas, 1 suportes, 2 campo, 3 cemitério
  const enfileirar = (p, grupo, ord, fx) => G.fila.push({ p, grupo, ord, seq: seq++, fx });
  function* rodarFila() {
    yield* limpar(); verificar();
    while (G.fila.length) {
      G.fila.sort((a, b) => (a.p === G.ativo ? 0 : 1) - (b.p === G.ativo ? 0 : 1) || a.grupo - b.grupo || a.ord - b.ord || a.seq - b.seq);
      const e = G.fila.shift();
      yield* e.fx();
      yield* limpar(); verificar();
    }
  }

  // ---------- dano, cura e estados ----------
  function ganharCauda(n, hp) {
    n.caudas++; n.atkB++; n.atkCaudas++;
    if (hp) { n.hpB++; n.hp++; }
    ev({ t: 'cauda', p: n.dono, slot: n.slot }); reg(`Naruto chega a ${n.caudas} cauda${n.caudas > 1 ? 's' : ''}.`);
  }
  function dano(n, v, o) {
    o = o || {};
    if (!n || !emCampo(n) || v <= 0) return 0;
    const fura = o.por && o.por.furaBarreira && (o.modo === 'combate' || o.modo === 'area');   // Lâmina Voadora: a Barreira não anula nem é gasta
    if (n.barreira && efetivo(n) && !fura) { n.barreira = false; n.copias = n.copias.filter(c => c.id !== 'barreira'); ev({ t: 'barreira', p: n.dono, slot: n.slot }); reg(`A Barreira de ${nome(n)} anula o dano.`); return 0; }
    if (o.modo === 'combate' && o.por) G.j[n.dono].dreno = Math.max(G.j[n.dono].dreno || 0, kw(o.por, 'dreno_de_chakra'));
    const red = new Set(o.red || []);                    // reduções iguais não se somam
    if (G.j[n.dono].tras.some(s => s && s.id === PILARES)) red.add(1);
    if (kw(n, 'guardiao') && temNinja(n.dono, SHAMON)) red.add(1);
    if (n.casulo) { red.add(3); n.casulo = false; }
    let soma = 0; red.forEach(x => { soma += x; });
    const cheio = v; if (soma) v = Math.max(1, v - soma);
    const era = age(n);
    if (n.ilusao && !n.ilusaoFirme) { n.ilusao = 0; reg(`${nome(n)} desperta da ilusão.`); }
    n.hp -= v;
    ev({ t: 'dano', p: n.dono, slot: n.slot, v, de: o.de, poupou: cheio - v });   // poupou: só para a animação
    if (n.hp <= 0 && n.circulo) n.hp = 1;                // Círculo da Maldição: Hidan não cai
    if (n.id === HIDAN && era) {
      const q = Math.min(v, RITUAL - n.ritual), c = o.modo === 'circulo' ? null : n.circulo;   // dois Hidans, um no Círculo do outro: o dano não volta
      if (q > 0) { n.ritual += q; enfileirar(n.dono, 0, n.ordem, function* () { reg(`Ritual de Jashin: ${q} de dano ao jogador.`); danoJogador(1 - n.dono, q, { p: n.dono, slot: n.slot, por: 'ritual' });
        const f = o.por; if (f && f.dono !== n.dono && emCampo(f)) { reg(`${nome(f)} sente a mesma dor: ${q} de dano.`); dano(f, q, { por: n, modo: 'habilidade' }); } }); }
      if (c) enfileirar(n.dono, 0, n.ordem, function* () { if (emCampo(c)) { reg(`Círculo da Maldição fere ${nome(c)}.`); dano(c, v, { modo: 'circulo', de: { p: n.dono, slot: n.slot, por: 'circulo' } }); } });   // de: só para a animação
    }
    if (n.hp <= 0 && n.id === HIDAN && !n.imortal && age(n)) { n.imortal = true; n.hp = 1; ev({ t: 'imortal', p: n.dono, slot: n.slot }); reg('Hidan é imortal: continua de pé com 1 de vida.'); }
    if (n.hp <= 0 && n.coracoes > 0 && age(n)) { n.coracoes--; n.hp = Math.min(CORACOES.volta, maxHp(n)); ev({ t: 'coracao', p: n.dono, slot: n.slot, v: -1 }); reg(`${nome(n)} perde um Coração Roubado e continua de pé.`); }
    // Núcleo Vivo: salva na hora, uma vez por entrada em campo. A marionete que cai no lugar dele é escolhida logo depois do golpe, em limpar().
    if (n.hp <= 0 && n.id === SASORI && !n.nucleo && age(n)) {
      const l = marionetes(n.dono);
      if (l.length) { n.nucleo = true; n.hp = 1; nucleos.push({ n, l }); ev({ t: 'nucleo', p: n.dono, slot: n.slot }); }
    }
    if (n.hp <= 0) n.golpe = o;
    else if (n.id === NARUTO && era) enfileirar(n.dono, 0, n.ordem, function* () { if (emCampo(n)) ganharCauda(n, false); });
    return v;
  }
  // de: de onde o dano sai, só para a animação ({ p, slot, por }). Ataque direto não precisa: a própria carta vai até o jogador.
  function danoJogador(p, v, de) { if (v <= 0) return; G.j[p].vida -= v; ev({ t: 'dano', p, slot: 'jogador', v, de }); }
  function curar(n, v) {
    if (!emCampo(n) || n.amaterasu) return 0;
    const q = Math.max(0, Math.min(maxHp(n), n.hp + v) - n.hp);
    if (q) { n.hp += q; ev({ t: 'cura', p: n.dono, slot: n.slot, v: q }); }
    return q;
  }
  function preso(n, por) {
    ev({ t: 'preso', p: n.dono, slot: n.slot });
    if (por !== n.dono) {
      const it = temNinja(por, ITACHI);
      if (it && !G.j[por].itachiUsado) { G.j[por].itachiUsado = true; enfileirar(por, 0, it.ordem, function* () { reg(`Mestre das Ilusões: ${quem(por)} compra 1 carta.`); comprar(por); }); }
    }
  }
  // Conta fins de turno do dono; se aplicada no turno dele, o turno em andamento não entra.
  function paralisar(n, turnos, por) { if (!emCampo(n)) return; n.parPropria = por === n.dono || (n.par > 0 && n.parPropria); n.par = Math.max(n.par, turnos + (n.dono === G.ativo ? 1 : 0)); reg(`${nome(n)} fica paralisado.`); preso(n, por); }
  // Firme (Tsukuyomi): sofrer dano não desperta.
  function iludir(n, por, firme) { if (!emCampo(n)) return; n.ilusao = 1 + (n.dono === G.ativo ? 1 : 0); if (firme) n.ilusaoFirme = true; reg(`${nome(n)} cai em ilusão.`); preso(n, por); }

  function envenenar(n) { if (!n || !emCampo(n) || n.hp <= 0 || n.veneno) return; n.veneno = true; reg(`${nome(n)} fica envenenado.`); }
  // Tirar a ilusão do Tsukuyomi também evita o dano do fim.
  function despertar(n) { n.ilusao = 0; n.ilusaoFirme = false; n.tsuku = null; }

  // Neji: some o que o ninja tinha de palavra-chave até o fim do próximo turno do dono dele.
  function calarPalavras(n) {
    if (!emCampo(n)) return;
    n.semPalavras = 1 + (n.dono === G.ativo ? 1 : 0); n.barreira = n.duplo = false; n.copias = [];
    reg(`${nome(n)} perde as palavras-chave.`);
  }

  function auras() {
    for (const p of [0, 1]) {
      const tem = G.j[p].campo && G.j[p].campo.id === VILA_FOLHA;
      for (const n of ninjas(p)) {
        const v = tem && def(n).pais === 'fogo' ? 1 : 0;
        if (v > n.vila) { n.vila = 1; n.hp++; } else if (v < n.vila) { n.vila = 0; n.hp = Math.min(n.hp, maxHp(n)); }
        // Fios de Chakra: com o Kankurō em campo, cada equipamento dá mais +1/+1 à marionete.
        const f = ehMarionete(n) && temNinja(p, KANKURO) ? equipes(n).length : 0;
        if (comBlocos) { const h = auraB(n, 'h'), era = n.hpBl || 0; n.hpBl = h; if (h > era) n.hp += h - era; else if (h < era && n.hp > 0) n.hp = Math.max(maxHp(n) > 0 ? 1 : 0, Math.min(n.hp, maxHp(n))); }
        if (f > n.fios) { n.hp += f - n.fios; n.fios = f; } else if (f < n.fios) { n.fios = f; n.hp = Math.min(n.hp, maxHp(n)); }
      }
    }
  }

  const fortalecer = (n, v) => { n.atkB += v; n.hpB += v; n.hp += v; };
  function roubarCoracao(k) { if (k.coracoes < CORACOES.max) { k.coracoes++; ev({ t: 'coracao', p: k.dono, slot: k.slot, v: 1 }); reg(`Kakuzu ganha um Coração Roubado (${k.coracoes}).`); } }
  const nucleos = [];                                    // Sasoris salvos agora, com as marionetes que ele tinha na hora
  const maisFraca = l => l.slice().sort((x, y) => atk(x) + x.hp - atk(y) - y.hp || def(x).custo - def(y).custo);
  // Toda limpeza de derrotados passa por aqui. Com uma marionete só, ela cai sem perguntar; a mais fraca vem primeiro, para quem deixa o tempo acabar.
  function* limpar() {
    auras();                                             // a ilusão pode ter calado ou devolvido os Fios de Chakra
    limparMortos();                                      // primeiro saem os que caíram no golpe
    while (nucleos.length) {
      const { n, l } = nucleos.shift(), v = maisFraca(l.filter(emCampo));
      if (v.length < l.length) { ev({ t: 'nucleoCai', p: n.dono, slot: l.find(m => !emCampo(m)).slot }); continue; }   // uma delas já caiu no mesmo golpe: foi ela no lugar dele. Os avisos nucleo e nucleoCai são só para a tela
      const m = yield* escolher(n.dono, v, 'sacrificio', 'Núcleo Vivo: qual marionete cai no lugar do Sasori?');
      ev({ t: 'nucleoCai', p: n.dono, slot: m.slot }); m.hp = 0; m.golpe = {}; reg(`Núcleo Vivo: ${nome(m)} é destruída no lugar de Sasori.`); limparMortos();
    }
  }
  // Equipamentos de quem sai de campo: cemitério, ou a mão do dono se era marionete e o Kankurō continua de pé.
  function soltarEquipes(n) {
    const P = G.j[n.dono], volta = ehMarionete(n) && ninjas(n.dono).some(k => k.id === KANKURO && k.hp > 0 && age(k));
    P.tras.forEach((s, i) => {
      if (!s || s.ligado !== n.uid) return;
      P.tras[i] = null;
      if (volta && P.mao.length < 10) { P.mao.push({ uid: s.uid, id: s.id }); reg(`Fios de Chakra: ${C[s.id].nome} volta para a mão de ${quem(n.dono)}.`); } else P.cemiterio.push(s.id);
    });
  }
  // Izanagi, uma vez por turno. 1: gasta um Olho; 2: sem Olhos, bane uma carta da Raiz do cemitério; 0: não salva.
  const izanagi = n => { if (n.id !== DANZO || !age(n) || n.semIzanagi || n.izaT === G.turno) return 0; return n.olhos > 0 ? 1 : raizes(n.dono) ? 2 : 0; };
  function limparMortos() {
    for (const n of todos()) { const q = n.hp <= 0 && izanagi(n); if (!q) continue;
      n.izaT = G.turno; n.hp = 1; n.golpe = null;
      if (q === 1) n.olhos--; else { const c = G.j[n.dono].cemiterio, i = c.findIndex(x => ehRaiz(C[x])); G.j[n.dono].banidas = (G.j[n.dono].banidas || []).concat(c.splice(i, 1)); }
      ev({ t: 'izanagi', p: n.dono, slot: n.slot }); reg('Izanagi: Danzō desfaz a própria derrota.'); }
    const mortos = todos().filter(n => n.hp <= 0);
    if (!mortos.length) return;
    for (const n of mortos) {
      const P = G.j[n.dono];
      P.frente[n.slot] = null;
      ev({ t: 'morte', p: n.dono, slot: n.slot }); reg(`${nome(n)} é derrotado.`);
      soltarEquipes(n);
      if (!def(n).ficha) { P.cemiterio.push(n.id); P.caidos.push(n.id); }
      if (ehCaminho(n)) P.caminhosCaidos.push(n.id);
      if (n.selado) soltarPreso(n, true);
      if (n.id === NARUTO) P.memNaruto = { caudas: n.caudas, atk: n.atkCaudas };
      if (!efetivo(n)) continue;
      if (blocosDe(n.id, 'morrer').length) enfileirar(n.dono, 0, n.ordem, function* () { yield* rodarBlocos(n.dono, n, n.id, 'morrer'); });
      if (n.id === 'chuva-zetsu-branco') enfileirar(n.dono, 0, n.ordem, function* () { criar(n.dono, 'ficha-zetsu', 1); });
      if (n.id === CAO) enfileirar(n.dono, 0, n.ordem, function* () { criar(n.dono, 'ficha-cao', 2); });
      if (n.id === PAI_MAE) enfileirar(n.dono, 0, n.ordem, function* () { criar(n.dono, MARIONETE, 1); });
      if (n.id === OBITO) enfileirar(n.dono, 0, n.ordem, function* () { yield* marcar(n.dono, 1); });
      if (n.id === SHIN) enfileirar(n.dono, 0, n.ordem, function* () { reg(`Shin: ${quem(n.dono)} compra 1 carta.`); comprar(n.dono); });
      if (n.id === YUKATA) enfileirar(n.dono, 0, n.ordem, function* () { reg(`Yukata: ${quem(n.dono)} compra 1 carta.`); comprar(n.dono); });
      if (n.id === 'vento-yashamaru-cuidador') enfileirar(n.dono, 0, n.ordem, function* () {
        const a = yield* escolher(n.dono, ninjas(1 - n.dono), 'dano', 'Yashamaru: cause 3 de dano a um ninja adversário', 3); if (a) { reg(`Yashamaru causa 3 de dano a ${nome(a)}.`); dano(a, 3, { modo: 'efeito' }); }
      });
      if (n.id === 'fogo-itachi-uchiha-renegado') enfileirar(n.dono, 0, n.ordem, function* () {
        const a = yield* escolher(n.dono, ninjas(n.dono).filter(x => (def(x).caracteristicas || []).includes('Uchiha')), 'buff', 'Itachi: um Uchiha seu ganha +2/+2'); if (a) { a.atkB += 2; a.hpB += 2; a.hp += 2; reg(`${nome(a)} ganha +2/+2.`); }
      });
    }
    for (const p of [0, 1]) {                            // Experiência Compartilhada
      const P = G.j[p];
      if (P.cloneCaiu || !mortos.some(n => n.dono === p && ehClone(n))) continue;
      P.cloneCaiu = true; const s = temNinja(p, SABIO);
      if (s && P.clones < 3) enfileirar(p, 0, s.ordem, function* () { P.clones++; clones(p).forEach(n => fortalecer(n, 1)); reg(`Experiência Compartilhada: os clones de ${quem(p)} têm +${P.clones}/+${P.clones}.`); });
    }
    for (const p of [0, 1]) {
      const P = G.j[p], dele = mortos.filter(n => n.dono !== p);
      if (!dele.length) continue;
      const l = P.tras.find(s => s && s.id === LIVRO), d = temNinja(p, DESTILADOR);
      if (d && !P.destilou && dele.some(n => n.veneno)) { P.destilou = true; enfileirar(p, 0, d.ordem, function* () { reg(`Destilador: ${quem(p)} compra 1 carta.`); comprar(p); }); }
      if (l && !P.livro) { P.livro = true; enfileirar(p, 1, l.uid, function* () { reg(`Livro de Recompensas: ${quem(p)} compra 1 carta.`); comprar(p); }); }
    }
    for (const n of mortos) {                            // crédito de quem derrotou
      const g = n.golpe || {}, k = g.por;
      if (!k || k.dono === n.dono || !efetivo(k)) continue;
      if (k.id === NARUTO && age(k) && g.modo === 'combate' && emCampo(k)) enfileirar(k.dono, 0, k.ordem, function* () { if (emCampo(k)) ganharCauda(k, true); });
      // Corações Roubados: derrota, só em combate. Nas Máscaras, o Coração gasto volta, sem somar outro.
      if (k.id === KAKUZU && age(k) && g.modo === 'combate' && emCampo(k)) roubarCoracao(k);
      const gm = kw(k, 'gedo_mazo');
      if (gm && !def(n).ficha && (g.modo === 'combate' || (g.modo === 'habilidade' && emCampo(k)))) {
        const q = n.eraJinchuriki || (def(n).caracteristicas || []).some(c => c === 'Bijū' || c === 'Jinchūriki') ? 2 : 1;
        G.j[k.dono].gedo += q; reg(`Gedō Mazō: ${quem(k.dono)} sela ${q} cauda${q > 1 ? 's' : ''} (${G.j[k.dono].gedo}/9).`);
      }
    }
    auras();
  }

  // ---------- selamento do clã Uzumaki ----------
  const ehUzumaki = n => (def(n).caracteristicas || []).includes('Uzumaki');
  const recipientes = (p, fora) => ninjas(p).filter(n => ehUzumaki(n) && !n.selado && n !== fora);
  const custoSacrificio = n => n.id === SACERDOTISA && age(n) ? 5 : def(n).custo;
  const efeitoDoSelo = (p, n, a) => { const v = custoSacrificio(n), c = custoSelo(a); return v < c || !recipientes(p, n).length ? 'só os braços' : v === c ? 'Selo Perfeito' : 'prende'; };
  const custoSelo = n => Math.max(0, def(n).custo - n.correntes);
  function acorrentar(n) { if (!n || !emCampo(n) || n.correntes >= MAX_CORRENTES) return; n.correntes++; ev({ t: 'corrente', p: n.dono, slot: n.slot, v: n.correntes }); reg(`${nome(n)} tem ${n.correntes} Corrente${n.correntes > 1 ? 's' : ''}.`); }
  function guardar(n, s) { n.selado = s; n.hpB += s.hp; n.hp += s.hp; if (C[s.id].palavras_chave.some(k => k.id === 'barreira')) n.barreira = true; }
  function esvaziar(n) { const s = n.selado; n.selado = null; n.hpB -= s.hp; n.hp = Math.min(n.hp, maxHp(n)); return s; }
  // O preso sai de campo sem ser derrotado e perde bônus e estados. Selo Perfeito: o Jinchūriki soma o ATK e o HP da carta dele.
  function prender(n, a, perfeito) {
    G.j[a.dono].frente[a.slot] = null; ev({ t: 'prende', p: a.dono, slot: a.slot, em: { p: n.dono, slot: n.slot, id: n.id }, perfeito }); soltarEquipes(a);
    if (a.selado) soltarPreso(a);
    guardar(n, { id: a.id, dono: a.dono, hpTinha: Math.max(1, Math.min(a.hp, def(a).hp)), perfeito, furia: 0, atk: perfeito ? def(a).atk : 2, hp: perfeito ? def(a).hp : 2 });
    reg(`${perfeito ? 'Selo Perfeito: ' : ''}${nome(a)} fica preso em ${nome(n)}.`); auras();
  }
  const aoCemiterio = s => { if (!C[s.id].ficha) G.j[s.dono].cemiterio.push(s.id); reg(`${C[s.id].nome}, o preso, vai para o cemitério.`); };
  // Volta ao campo do dono, sem novo Ao entrar. Sem espaço, ou com o mesmo Campeão em campo, vai para a mão.
  function soltarPreso(n, caiu, cheio) {
    const s = esvaziar(n), P = G.j[n.dono], O = G.j[s.dono]; n.eraJinchuriki = true;
    const t = caiu ? P.tras.findIndex(x => x && x.id === TRIGRAMAS) : -1;
    if (t >= 0) { P.tras[t] = null; P.cemiterio.push(TRIGRAMAS); reg('Selo dos Oito Trigramas segura o preso.'); aoCemiterio(s); return; }
    ev({ t: 'escapa', p: n.dono, slot: n.slot, id: n.id });          // só para a tela
    enfileirar(s.dono, 0, n.ordem, function* () {
      const l = livres(s.dono), d = C[s.id];
      if (l.length && !(d.campeao && ninjas(s.dono).some(x => x.id === s.id))) { const v = entrar(s.dono, s.id, l[0], true); if (!cheio) v.hp = Math.min(v.hp, s.hpTinha); ev({ t: 'solta', p: s.dono, slot: v.slot }); reg(`${d.nome} se liberta e volta para ${quem(s.dono)}.`); }
      else if (d.ficha) reg(`${d.nome} some.`);
      else if (O.mao.length < 10) { O.mao.push({ uid: ++uid, id: s.id }); reg(`${d.nome} se liberta e volta para a mão de ${quem(s.dono)}.`); } else aoCemiterio(s);
    });
  }
  const jinchurikis = p => ninjas(p).filter(n => n.selado);
  const forcaRomper = n => C[n.selado.id].custo + 2 * n.selado.furia;

  // ---------- cartas ----------
  function comprar(p) {
    const P = G.j[p];
    if (!P.deck.length) { P.fadiga++; reg(`${quem(p)} está sem deck e sofre ${P.fadiga} de fadiga.`); danoJogador(p, P.fadiga, { p, slot: 'deck', por: 'fadiga' }); return; }
    const c = P.deck.pop();
    if (P.mao.length >= 10) { P.cemiterio.push(c.id); reg(`Mão cheia: ${quem(p)} descarta ${C[c.id].nome}.`); } else P.mao.push(c);
    if (c.selo) { const v = c.selo; delete c.selo; reg(`Selo Explosivo: ${quem(p)} sofre ${v}.`); danoJogador(p, v, { p, slot: 'deck', por: 'selo', uid: c.uid }); }
  }
  /* de: de onde os papéis saem na animação, { p, slot }; por: nome da habilidade, quando ela tem animação própria. */
  function esconderSelos(p, q, de, por) {
    const d = G.j[p].deck, n = Math.min(SELOS_PERTO, d.length); if (!n) return;
    for (let i = 0; i < q; i++) { const c = d[d.length - 1 - Math.floor(rnd() * n)]; c.selo = (c.selo || 0) + 1; }
    reg(`${q} Selo${q > 1 ? 's Explosivos entram' : ' Explosivo entra'} no deck de ${quem(p)}.`); ev({ t: 'selos', p, v: q, de: de || { p: 1 - p, slot: 'jogador' }, por });
  }
  const selosNoDeck = p => G.j[p].deck.reduce((t, c) => t + (c.selo || 0), 0);
  // Mar de Papel: cada vez que a Konan causa dano em combate, atacando ou revidando.
  const marDePapel = n => { if (n.id === KONAN) enfileirar(n.dono, 0, n.ordem, function* () { esconderSelos(1 - n.dono, 3, { p: n.dono, slot: n.slot }); }); };
  function entrar(p, id, slot, semFx) {
    const d = C[id], n = { uid: ++uid, id, nucleo: false, dono: p, slot, ordem: ++ordem, hp: d.hp, atkB: 0, atkTurno: 0, furaBarreira: false, hpB: 0, vila: 0, fios: 0, areaB: 0, genjutsuB: 0, par: 0, parPropria: false, ilusao: 0, ilusaoFirme: false, barreira: false, enjoo: true, atqs: 0, ataques: 0, semPalavras: 0, duplo: false, casulo: false, leitura: false, semGuarda: false, caudas: 0, atkCaudas: 0, crescimento: 0, portoes: 0, atkPortoes: 0, ativaTurno: 0, amaterasu: false, tsuku: null, lotus: false, copias: [], luas: 0, olhos: 0, revelado: false, coracoes: id === KAKUZU ? CORACOES.inicio : 0, ritual: 0, imortal: false, circulo: null, veneno: false, correntes: 0, bracos: false, selado: null, eraJinchuriki: false };
    n.barreira = d.palavras_chave.some(k => k.id === 'barreira');
    const m = G.j[p].memNaruto;
    if (id === NARUTO && m) { n.caudas = m.caudas; n.atkCaudas = n.atkB = m.atk; }
    if (ehMarionete(n) && ninjas(p).some(x => x.id === SASORI && age(x))) fortalecer(n, 1);   // Cem Marionetes
    if (ehClone(n)) fortalecer(n, G.j[p].clones);
    G.j[p].frente[slot] = n; auras(); ev({ t: 'entra', p, slot });
    const fx = semFx ? null : AO_ENTRAR[d.efeito || id];   // efeito: só nas edições do editor (js/edicoes.js)
    if (fx) enfileirar(p, 0, n.ordem, function* () { if (emCampo(n) && efetivo(n)) yield* fx(p, n); });
    if (!semFx) filaB(n, 'entrar');
    return n;
  }
  function criar(p, id, q) { let f = 0; for (; f < q; f++) { const l = livres(p); if (!l.length) break; entrar(p, id, l[0]); } if (f) reg(`${quem(p)} cria ${f} ${C[id].nome}${f > 1 && id === GUARDA ? 's' : ''}.`); }
  const guardas = q => function* (p) { criar(p, GUARDA, q); };

  const rotulo = n => `${nome(n)} (${atk(n)}/${n.hp})`;
  function pedir(j, tipo, ops, txt, extra) { return Object.assign({ j, tipo, ops, txt }, extra); }
  function* escolher(p, lista, prop, txt, valor) {
    if (!lista.length) return null;
    if (lista.length === 1) return lista[0];
    const r = yield pedir(p, 'escolha', lista.map(n => ({ k: 'alvo', alvo: n.uid, txt: rotulo(n) })), txt, { prop, valor });
    return achar(r.alvo);
  }
  const achar = u => todos().find(n => n.uid === u) || null;

  /* Devolver à mão do dono (seção 12). Não é derrota: nada de Ao morrer, de cemitério nem de crédito para ninguém, e o ninja perde bônus, dano e estados.
   * Ninja criado por efeito some, mas conta como devolvido. por: o jogador dono do efeito. */
  function devolver(n, por) {
    if (!n || !emCampo(n)) return false;
    const P = G.j[n.dono], D = def(n);
    P.frente[n.slot] = null; ev({ t: 'devolve', p: n.dono, slot: n.slot }); if (n.selado) soltarPreso(n);
    soltarEquipes(n);
    if (D.ficha) reg(`${nome(n)} some ao ser devolvido.`);
    else if (P.mao.length >= 10) { P.cemiterio.push(n.id); reg(`${nome(n)} volta, mas a mão de ${quem(n.dono)} está cheia: vai para o cemitério.`); }
    else {
      const c = { uid: ++uid, id: n.id };
      if (por !== n.dono && temNinja(por, TEMARI)) c.mais = P.turnos + 1;   // no turno do próprio dono, o turno em andamento não conta
      P.mao.push(c); reg(`${nome(n)} volta para a mão de ${quem(n.dono)}${c.mais ? ' e custará 1 a mais no próximo turno' : ''}.`);
    }
    auras();
    const t = por !== n.dono && temNinja(por, TEMARI);   // Vento Contrário: cada devolução abre 1 lua do leque
    if (t && t.luas < LUAS) { t.luas++; fortalecer(t, 1); ev({ t: 'lua', p: por, slot: t.slot, v: t.luas }); reg(`Temari abre a ${t.luas}ª lua do leque e ganha +1/+1.`); }
    if (por !== n.dono) ninjas(por).filter(k => k.id === KAMATARI && age(k)).forEach(k => enfileirar(por, 0, k.ordem, function* () { if (emCampo(k)) { k.atkB++; reg(`${nome(k)} ganha +1 ATK.`); } }));
    return true;
  }
  const ateCusto = (p, v) => ninjas(1 - p).filter(x => def(x).custo <= v);
  const devolveAoEntrar = (v, quemE) => function* (p) { const a = yield* escolher(p, ateCusto(p, v), 'devolver', `${quemE}: devolva um ninja de custo ${v}${v > 1 ? ' ou menor' : ''} para a mão`); if (a) devolver(a, p); };

  function* buscar(p, serve, txt) {
    const P = G.j[p], ids = [...new Set(P.deck.map(c => c.id).filter(i => serve(C[i])))].sort();
    if (!ids.length) return;
    let id = ids[0];
    if (ids.length > 1) id = (yield pedir(p, 'escolha', ids.map(i => ({ k: 'busca', id: i, txt: `${C[i].nome} [${C[i].custo}]` })), txt, { prop: 'buscar' })).id;
    const c = P.deck.splice(P.deck.findIndex(x => x.id === id), 1)[0]; delete c.selo;
    if (P.mao.length >= 10) P.cemiterio.push(c.id); else P.mao.push(c);
    embaralhar(P.deck); reg(`${quem(p)} busca ${C[id].nome}.`);
  }

  // Seis Caminhos: cria um Caminho que ainda não surgiu na partida, à escolha do dono. Sem espaço, nada surge e ele continua disponível.
  function* novoCaminho(p) {
    const P = G.j[p], ids = CAMINHOS.filter(i => !P.caminhos.includes(i)); if (!ids.length || !livres(p).length) return;
    const id = yield* escolherCaminho(p, ids, 'Seis Caminhos: qual Caminho surge?');
    P.caminhos.push(id); criar(p, id, 1);
  }
  // Rei do Inferno e Chamado: criam de novo um Caminho já derrotado, que volta inteiro.
  function* refazerCaminho(p, txt) {
    const P = G.j[p], ids = CAMINHOS.filter(i => P.caminhosCaidos.includes(i)); if (!ids.length || !livres(p).length) return;
    const id = yield* escolherCaminho(p, ids, txt);
    P.caminhosCaidos.splice(P.caminhosCaidos.indexOf(id), 1); criar(p, id, 1);
  }
  function* escolherCaminho(p, ids, txt) {
    if (ids.length === 1) return ids[0];
    return (yield pedir(p, 'escolha', ids.map(i => ({ k: 'busca', id: i, txt: `${C[i].nome} (${C[i].atk}/${C[i].hp})` })), txt, { prop: 'caminho' })).id;
  }

  // Devoto (ao entrar) e Sacerdote (no fim do turno): 1 de dano a outro ninja do próprio lado. É opcional; quase sempre o alvo é o Hidan.
  function* dorAliada(p, n) {
    const l = ninjas(p).filter(x => x !== n); if (!l.length) return;
    const r = yield pedir(p, 'escolha', l.map(x => ({ k: 'alvo', alvo: x.uid, txt: rotulo(x) })).concat({ k: 'passar', txt: 'Não causar dano' }), `${nome(n)}: cause 1 de dano a outro ninja seu?`, { prop: 'dor', valor: 1 });
    const a = r.k === 'alvo' && achar(r.alvo); if (a) { reg(`${nome(n)} causa 1 de dano a ${nome(a)}.`); dano(a, 1, { modo: 'efeito' }); }
  }
  // Marcas do Hiraishin. marcas do jogador p: os espaços DELE que o rival marcou. Marcar um espaço já marcado não é oferecido.
  const marcado = n => G.j[n.dono].marcas[n.slot];
  const semMarca = p => { const l = G.j[p].marcas; return l.filter(Boolean).length >= MARCAS ? [] : l.map((x, s) => x ? -1 : s).filter(s => s >= 0); };
  function* marcar(p, q) {
    for (let i = 0; i < q; i++) {
      const l = semMarca(1 - p); if (!l.length) return;
      const s = (yield pedir(p, 'escolha', l.map(s => { const n = G.j[1 - p].frente[s]; return { k: 'espaco', p: 1 - p, slot: s, txt: `Espaço ${s + 1}: ${n ? rotulo(n) : 'vazio'}` }; }), `Qual espaço do rival recebe a Marca do Hiraishin?${q > 1 ? ` (${i + 1} de ${q})` : ''}`, { prop: 'marcar' })).slot;
      G.j[1 - p].marcas[s] = true; ev({ t: 'marca', p: 1 - p, slot: s }); reg(`${quem(p)} marca o espaço ${s + 1} de ${quem(1 - p)}.`);
    }
  }
  const gastarMarca = (p, s) => { G.j[p].marcas[s] = false; };
  const akatsuki = c => c.categoria === 'personagem' && (c.caracteristicas || []).includes('Akatsuki');
  const AO_ENTRAR = {
    'chuva-zetsu-espiao': p => buscar(p, akatsuki, 'Zetsu: escolha um ninja da Akatsuki do deck'),
    'chuva-recrutador-da-akatsuki': function* (p) {
      const P = G.j[p], ids = [...new Set(P.deck.slice(-3).map(c => c.id).filter(i => akatsuki(C[i])))]; if (!ids.length || P.mao.length >= 10) return;
      const r = yield pedir(p, 'escolha', ids.map(i => ({ k: 'busca', id: i, txt: C[i].nome })).concat({ k: 'passar', txt: 'Não pegar' }), 'Recrutador: um ninja da Akatsuki entre as 3 do topo', { prop: 'buscar' });
      if (r.k === 'passar') return;
      const ini = Math.max(0, P.deck.length - 3), c = P.deck.splice(ini + P.deck.slice(ini).findIndex(x => x.id === r.id), 1)[0]; delete c.selo; P.mao.push(c); reg(`Recrutador traz ${C[c.id].nome}.`);
    },
    'chuva-protetor-da-chuva': function* (p, n) { const a = yield* escolher(p, ninjas(p).filter(x => x !== n && !x.barreira), 'buff', 'Protetor da Chuva: um aliado ganha Barreira'); if (a) { a.barreira = true; reg(`${nome(a)} ganha Barreira.`); } },
    'chuva-konan-jovem': function* (p, n) { esconderSelos(1 - p, 2, n && { p, slot: n.slot }); },
    'chuva-envenenador-de-ame': function* (p) { const a = yield* escolher(p, ninjas(1 - p).filter(x => def(x).custo <= 2 && !x.veneno), 'veneno', 'Envenenador: envenene um ninja de custo 2 ou menor'); envenenar(a); },
    [DEVOTO]: dorAliada,
    [TESOUREIRO]: function* (p, n) { const a = yield* escolher(p, ninjas(p).filter(x => x !== n && !x.amaterasu && x.hp < maxHp(x)), 'cura', 'Kakuzu: um aliado recupera todo o HP'); if (a) { curar(a, maxHp(a)); reg(`${nome(a)} recupera todo o HP.`); } },
    [MEDICA]: function* (p, n) { const a = yield* escolher(p, ninjas(p).filter(x => x !== n && !x.amaterasu && x.hp < maxHp(x)), 'cura', 'Médica de Ame: cure 3 de HP de um aliado'); if (a) { curar(a, 3); reg(`Médica de Ame cuida de ${nome(a)}.`); } },
    [NAGATO]: function* (p) { if (!livres(p).length) return; const id = yield* escolherDoCemiterio(p, reviviveis(p, RINNE), 'Rinne Tensei: quem volta com o HP cheio?'); if (id) reviver(p, id, 0, 'Rinne Tensei'); },
    [HANZO]: function* (p) { ninjas(1 - p).forEach(envenenar); },
    'chuva-salamandra-ancia': function* (p) { ninjas(1 - p).filter(x => x.veneno).forEach(x => dano(x, 2, { modo: 'efeito' })); },
    'chuva-cacador-de-recompensas': function* (p) {
      const alvos = [];
      while (alvos.length < 2) {
        const l = ninjas(1 - p).filter(x => !alvos.includes(x)); if (!l.length) break;
        const r = yield pedir(p, 'escolha', l.map(x => ({ k: 'alvo', alvo: x.uid, txt: rotulo(x) })).concat({ k: 'passar', txt: 'Não causar dano' }), 'Caçador de Recompensas: 1 de dano', { prop: 'ate1' });
        if (r.k === 'passar') break; alvos.push(achar(r.alvo));
      }
      alvos.forEach(a => dano(a, 1, { modo: 'efeito' }));
    },
    'fogo-rin-nohara-chunin': p => buscar(p, c => c.categoria !== 'personagem' && (c.caracteristicas || []).includes('Hiraishin'), 'Rin: escolha uma carta do Hiraishin do deck'),
    [FORMACAO]: function* (p) { yield* marcar(p, 1); },
    'fogo-iwashi-tatami-guarda-do-hokage': guardas(1),
    'fogo-genma-shiranui-guarda-do-hokage': guardas(1),
    'fogo-raido-namiashi-guarda-do-hokage': guardas(2),
    'fogo-naruto-uzumaki-genin': function* (p) { criar(p, CLONE, 1); },
    'fogo-policial-uchiha': p => buscar(p, c => c.categoria === 'tecnica' && (c.caracteristicas || []).includes('Katon'), 'Policial Uchiha: escolha uma Técnica Katon do deck'),
    'fogo-tenten-genin': p => buscar(p, c => c.subtipo === 'equipamento', 'Tenten: escolha um Equipamento do deck'),
    'vento-kankuro-genin': p => buscar(p, c => c.subtipo === 'equipamento', 'Kankurō: escolha um Equipamento do deck'),
    'fogo-sakura-haruno-genin': function* (p, n) {
      const a = yield* escolher(p, ninjas(p).filter(x => x !== n), 'cura', 'Sakura: cure 2 de HP de um aliado e remova 1 efeito negativo'); if (!a) return;
      const neg = [];
      if (a.par && !a.parPropria) neg.push({ k: 'neg', q: 'par', txt: 'Remover Paralisia' });
      if (a.ilusao) neg.push({ k: 'neg', q: 'ilusao', txt: 'Remover ilusão' });
      if (a.veneno) neg.push({ k: 'neg', q: 'veneno', txt: 'Remover Veneno' });
      if (a.amaterasu) neg.push({ k: 'neg', q: 'amaterasu', txt: 'Apagar Amaterasu' });
      curar(a, 2);
      let q = neg[0]; if (neg.length > 1) q = yield pedir(p, 'escolha', neg, `Qual efeito tirar de ${nome(a)}?`, { prop: 'negativo' });
      if (q) { if (q.q === 'par') a.par = 0; else if (q.q === 'ilusao') despertar(a); else a[q.q] = false; }
      reg(`Sakura cuida de ${nome(a)}.`);
    },
    [REI]: function* (p) { for (let i = 0; i < 2; i++) yield* refazerCaminho(p, `Rei do Inferno: qual Caminho volta? (${i + 1} de 2)`); },
    [DANZO]: function* (p, n) { ganharOlho(n); const a = yield* escolher(p, ninjas(1 - p), 'dano', 'Lâminas de Vácuo: cause 3 de dano a um ninja adversário', 3); if (a) { reg(`Lâminas de Vácuo ferem ${nome(a)}.`); dano(a, 3, { modo: 'efeito' }); } },
    'fogo-mensageira-de-uzushio': p => buscar(p, c => c.id === KUSHINA || c.categoria !== 'personagem' && (c.caracteristicas || []).includes('Uzumaki'), 'Mensageira: escolha a Kushina ou uma carta do clã Uzumaki do deck'),
    [KUSHINA]: function* (p) { acorrentar(yield* escolher(p, ninjas(1 - p).filter(x => x.correntes < MAX_CORRENTES), 'corrente', 'Kushina: ponha 1 Corrente em um ninja adversário')); },
    'fogo-ninja-de-uzushio': function* (p) { acorrentar(yield* escolher(p, ninjas(1 - p).filter(x => x.hp < maxHp(x) && x.correntes < MAX_CORRENTES), 'corrente', 'Ninja de Uzushio: ponha 1 Corrente em um ninja ferido')); },
    [SAI]: function* (p) { criar(p, FERA, 1); },
    [FU]: function* (p) { const a = yield* escolher(p, ninjas(1 - p), 'par', 'Fū: um ninja adversário não ataca no próximo turno dele'); if (a) { a.descansa = G.j[a.dono].turnos + 1; reg(`Fū prende a mente de ${nome(a)}.`); } },
    [EBIZO]: function* (p) { const id = yield* escolherDoCemiterio(p, reviviveis(p, 2), 'Ebizō: reviva um ninja de custo 2 ou menor'); if (id) reviver(p, id); },
    [YAMATO]: function* (p, n) { const a = yield* escolher(p, ninjas(p).filter(x => x !== n && !x.barreira), 'buff', 'Yamato: um aliado ganha Barreira'); if (a) { a.barreira = true; reg(`${nome(a)} ganha Barreira.`); } },
    'vento-temari-genin': devolveAoEntrar(1, 'Temari'),
    'vento-baki-jonin': devolveAoEntrar(2, 'Baki'),
    'vento-reto-primeiro-kazekage': devolveAoEntrar(4, 'Reto'),
    'vento-marionetista-de-suna': function* (p) { criar(p, MARIONETE, 1); },
    'vento-garimpeiro-de-ouro': function* (p) { G.j[p].bonusCh++; reg(`${quem(p)} terá 1 de Chakra a mais no próximo turno.`); },
    'vento-maki-jonin': function* (p) { const a = yield* escolher(p, ninjas(1 - p).filter(x => def(x).custo <= 2), 'par', 'Maki: paralise um ninja de custo 2 ou menor'); if (a) paralisar(a, 1, p); },
    'fogo-ino-yamanaka-aluna': function* (p) { const a = yield* escolher(p, ninjas(1 - p).filter(x => def(x).custo <= 2), 'par', 'Ino: paralise um ninja de custo 1 ou 2'); if (a) paralisar(a, 1, p); },
    'fogo-shisui-uchiha-kotoamatsukami': function* (p) { const a = yield* escolher(p, ninjas(1 - p), 'par', 'Shisui: um ninja adversário fica em ilusão'); if (a) iludir(a, p); },
    'vento-pakura-heroina-do-calor': function* (p) { const a = yield* escolher(p, ninjas(1 - p).filter(x => x.hp < maxHp(x)), 'dano', 'Pakura: cause 3 de dano a um ninja ferido', 3); if (a) { reg(`Pakura causa 3 de dano a ${nome(a)}.`); dano(a, 3, { modo: 'efeito' }); } },
  };

  // Sacrifício de um clone: é parte do custo, então acontece ao jogar a carta. Com mais de um, o dono escolhe.
  function* sacrificarClone(p, fora, ctx) {
    const l = clones(p).filter(n => n.uid !== fora); let a = l[0];
    if (l.length > 1) a = achar((yield pedir(p, 'escolha', l.map(n => ({ k: 'alvo', alvo: n.uid, txt: `${rotulo(n)}, espaço ${n.slot + 1}` })), 'Escolha o clone que será sacrificado', { prop: 'sacrificio', ctx })).alvo);
    yield* sacrificar(p, a);
  }
  // Todo sacrifício passa por aqui. Nada se Perde olha quem estava em campo na hora: vale também quando a Chiyo se sacrifica.
  function* sacrificar(p, a) {
    const P = G.j[p], c = p === G.ativo && !P.nadaSePerde && temNinja(p, CHIYO);
    reg(`${quem(p)} sacrifica ${nome(a)}.`); a.hp = 0; a.golpe = {}; a.semIzanagi = true;   // sacrificar é custo: o Izanagi não salva
    if (c) { P.nadaSePerde = true; enfileirar(p, 0, c.ordem, function* () { reg(`Nada se Perde: ${quem(p)} compra 1 carta e recupera 1 de Chakra.`); comprar(p); if (P.ch < P.maxCh) P.ch++; }); }
    yield* limpar();
    const k = temNinja(p, KAKUZU); if (k) roubarCoracao(k);
  }

  // Ninjas do cemitério de p que podem voltar, do mais caro ao mais barato. Um Campeão que já está em campo não volta.
  const reviviveis = (p, max) => [...new Set(G.j[p].cemiterio)].filter(i => C[i].categoria === 'personagem' && C[i].custo <= max && !(C[i].campeao && ninjas(p).some(n => n.id === i))).sort((a, b) => C[b].custo - C[a].custo || (a < b ? -1 : 1));
  function* escolherDoCemiterio(p, ids, txt, hp) {
    if (ids.length < 2) return ids[0] || null;
    return (yield pedir(p, 'escolha', ids.map(i => ({ k: 'busca', id: i, txt: `${C[i].nome} [${C[i].custo}]` })), txt, { prop: 'reviver', hp })).id;
  }
  // hp: com quanto ele volta, se não for com o HP cheio. O Vínculo da Vida soma 2, sem passar do HP original.
  function reviver(p, id, hp, por) {                           // por: só para a tela saber o que animar
    const P = G.j[p], i = P.cemiterio.lastIndexOf(id), l = livres(p);
    if (i < 0 || !l.length || (C[id].campeao && ninjas(p).some(n => n.id === id))) { reg(`${C[id].nome} não consegue voltar.`); if (por) ev({ t: 'semVolta', p, por }); return; }
    P.cemiterio.splice(i, 1); reg(`${C[id].nome} volta do cemitério de ${quem(p)}.`);
    const n = entrar(p, id, l[0]); if (por) ev({ t: 'revive', p, slot: n.slot, por, fraco: !!hp }); if (hp) n.hp = Math.min(def(n).hp, hp + (P.tras.some(s => s && s.id === VINCULO) ? 2 : 0));
  }
  // Rinne Tensei, no início do turno: um dos que caíram desde o começo do turno anterior do dono. Quem já saiu do cemitério não conta.
  function* rinneTensei(p, caidos) {
    const ids = livres(p).length ? reviviveis(p, RINNE).filter(i => caidos.includes(i)) : [], id = yield* escolherDoCemiterio(p, ids, 'Rinne Tensei: quem volta com 1 de HP?', 1);
    if (id) reviver(p, id, 1, 'Rinne Tensei');
  }

  // Esferas de Vácuo: o jogador distribui os 3 pontos ao jogar, um por vez; cada ninja recebe o total dele de uma vez só.
  function* dividir(p, uid1, total) {
    const ja = [uid1];
    while (ja.length < total) {
      const l = ninjas(1 - p).concat(ninjas(p)); if (l.length === 1) { ja.push(uid1); continue; }
      const conta = n => ja.filter(u => u === n.uid).length;
      ja.push((yield pedir(p, 'escolha', l.map(n => ({ k: 'alvo', alvo: n.uid, txt: `${n.dono === p ? 'Seu ' : ''}${rotulo(n)}${conta(n) ? `: já recebe ${conta(n)}` : ''}` })), `Esferas de Vácuo: quem recebe o ${ja.length + 1}º ponto de dano?`, { prop: 'esfera', ja: ja.slice() })).alvo);
    }
    return ja;
  }

  const qualquer = () => todos();
  const vizinhos = n => [n.slot - 1, n.slot + 1].map(s => G.j[n.dono].frente[s]).filter(Boolean);
  const danoTec = v => ({ alvos: qualquer, prop: 'dano', valor: () => v, fx: function* (p, a) { dano(a, v, { modo: 'tecnica' }); } });
  // exige: ninja pedido pela carta, que a cópia dos Mil Jutsus ignora. pode: o que nem a cópia dispensa.
  const reforco = c => c.categoria === 'personagem' && c.custo <= 2;
  const cartasNaMesa = p => { const P = G.j[p], l = P.tras.map((s, i) => s && { k: 'carta', carta: s.uid, virada: !!s.virada, txt: s.virada ? `Carta virada no espaço ${i + 1}` : C[s.id].nome }).filter(Boolean); if (P.campo) l.push({ k: 'carta', carta: P.campo.uid, virada: false, txt: `Campo: ${C[P.campo.id].nome}` }); return l; };
  const TEC = {
    'neutra-shuriken': danoTec(1),
    'fogo-grande-bola-de-fogo': danoTec(3),
    'fogo-dragao-de-fogo': { fx: function* (p) { ninjas(1 - p).forEach(n => dano(n, 2, { modo: 'tecnica' })); } },
    [CLONE_EXPLOSIVO]: { clone: true, exige: p => domina(p, 'Ninjutsu'), alvos: p => todos().filter(x => clones(p).some(c => c !== x)), prop: 'dano', valor: () => 3, fx: function* (p, a) { dano(a, 3, { modo: 'tecnica' }); } },
    [LAMINA_VOADORA]: { exige: p => domina(p, 'Ninjutsu', 'Fūton'), alvos: p => ninjas(p), prop: 'buff', fx: function* (p, a) { a.atkTurno += 2; a.furaBarreira = true; reg(`${nome(a)} ganha +2 ATK e ignora Barreira neste turno.`); } },
    [ESFERAS]: { divide: 3, alvos: qualquer, prop: 'esfera', fx: function* (p, a, ja) { [...new Set(ja)].map(achar).filter(Boolean).forEach(n => dano(n, ja.filter(u => u === n.uid).length, { modo: 'tecnica' })); } },
    [ONDAS]: { fx: function* (p) { for (let i = 0; i < 2; i++) { ninjas(1 - p).forEach(n => dano(n, 1, { modo: 'tecnica' })); yield* limpar(); } } },
    [FURACAO]: { alvos: p => ninjas(p).filter(n => (def(n).caracteristicas || []).includes('Taijutsu')), prop: 'buff', fx: function* (p, a) { a.atkTurno += 2; reg(`${nome(a)} ganha +2 ATK neste turno.`); } },
    [TREINO]: { exige: p => ninjas(p).some(ehNaruto), pode: p => livres(p).length > 0, fx: function* (p) { criar(p, CLONE, 2); } },
    [PO_DE_OURO]: { pode: p => G.j[p].maxCh < 10, fx: function* (p) { maisChakra(p); } },
    [TROCA_VIDA]: { sacrifica: true, alvos: p => ninjas(p), prop: 'sacrificio', fx: function* (p) { comprar(p); comprar(p); } },
    // escolhe: alvo que não é ninja, escolhido ao jogar a carta. Uma carta virada aparece só pelo espaço em que está.
    [DESARMAR]: { pode: p => cartasNaMesa(1 - p).length > 0, escolhe: function* (p) {
      const l = cartasNaMesa(1 - p); if (l.length === 1) return l[0].carta;
      return (yield pedir(p, 'escolha', l, 'Desarmar Armadilhas: qual carta será destruída?', { prop: 'desarmar' })).carta;
    }, fx: function* (p, a, ja, u) { if (naMesa({ p: 1 - p, uid: u })) destruirCarta(1 - p, u); else reg('Desarmar Armadilhas perde o alvo.'); } },
    [RECONHECIMENTO]: { fx: function* (p) { const l = G.j[1 - p].tras.filter(s => s && s.virada); l.forEach(s => { s.vista = true; }); if (l.length) reg(`${quem(p)} vê as cartas viradas de ${quem(1 - p)}.`); comprar(p); } },
    [REFORCOS]: { pode: p => G.j[p].deck.some(c => reforco(C[c.id])), fx: p => buscar(p, reforco, 'Pedido de Reforços: escolha um ninja de custo 2 ou menor do deck') },
    [ALGEMAS]: { alvos: p => ninjas(1 - p), prop: 'par', fx: function* (p, a) { paralisar(a, 1, p); } },
    'neutra-pergaminho-secreto': { fx: function* (p) { comprar(p); comprar(p); } },
    'fogo-convocar-a-guarda': { pode: p => livres(p).length > 0, fx: function* (p) { criar(p, GUARDA, temMinato(p) ? 3 : 2); } },
    'vento-braco-do-shukaku': { alvos: p => ninjas(p).filter(n => kw(n, 'guardiao')), prop: 'buff', fx: function* (p, a) { a.atkB += 2; a.hpB += 2; a.hp += 2; a.areaB = 1; } },
    [MANGEKYO]: { alvos: p => ninjas(p).filter(n => (def(n).caracteristicas || []).includes('Sharingan')), prop: 'buff', fx: function* (p, a) { fortalecer(a, 2); a.genjutsuB = 5; reg(`${nome(a)} desperta o Mangekyō Sharingan: +2/+2 e Genjutsu 5.`); } },
    'chuva-pele-de-ferro': { alvos: p => ninjas(p).filter(n => (def(n).caracteristicas || []).includes('Akatsuki')), prop: 'buff', fx: function* (p, a) { a.atkB++; a.hpB += 3; a.hp += 3; reg(`${nome(a)} ganha +1/+3.`); } },
    [ass(KAKUZU)]: { pode: p => { const k = temNinja(p, KAKUZU); return !!k && k.coracoes > 0 && ninjas(1 - p).length > 0; }, fx: function* (p) {
      const k = temNinja(p, KAKUZU); if (!k) return; const q = k.coracoes, us = []; k.coracoes = 0;
      while (us.length < q) { const a = yield* escolher(p, ninjas(1 - p).filter(x => !us.includes(x)), 'dano', `Jiongu: alvo ${us.length + 1} de ${q}`, 3); if (!a) break; us.push(a); }
      us.forEach(a => dano(a, 3, { modo: 'tecnica' }));
    } },
    [ass(HIDAN)]: { alvos: p => ninjas(1 - p), prop: 'circulo', fx: function* (p, a) { const h = ninjas(p).find(n => n.id === HIDAN); if (h) h.circulo = a; } },
    'chuva-shuriken-de-papel': { alvos: p => ninjas(1 - p), prop: 'dano', valor: () => 1, fx: function* (p, a) { dano(a, 1, { modo: 'tecnica' }); esconderSelos(1 - p, 2, { p: a.dono, slot: a.slot }); } },
    [ass(KONAN)]: { pode: p => selosNoDeck(1 - p) > 0, fx: function* (p) { const k = temNinja(p, KONAN), v = selosNoDeck(1 - p); G.j[1 - p].deck.forEach(c => { if (c.selo) c.selo *= 2; }); if (v) ev({ t: 'selos', p: 1 - p, v, de: { p, slot: k ? k.slot : 'jogador' }, por: '600 Bilhões de Selos' }); reg(`600 Bilhões de Selos: agora são ${selosNoDeck(1 - p)} no deck de ${quem(1 - p)}.`); } },
    [ORACAO]: { alvos: p => ninjas(p), prop: 'dor', valor: () => 2, fx: function* (p, a) { dano(a, 2, { modo: 'tecnica' }); comprar(p); comprar(p); } },
    'chuva-chuva-de-agulhas': { pode: p => ninjas(1 - p).some(x => !x.veneno), fx: function* (p) {
      const l = () => ninjas(1 - p).filter(x => !x.veneno);
      for (let i = 0; i < 2 && l().length; i++) envenenar(yield* escolher(p, l(), 'veneno', `Chuva de Agulhas: envenene um ninja (${i + 1} de 2)`));
    } },
    // Sacrifício Final: o Nagato sai primeiro, então o espaço dele já serve para um dos revividos.
    [ass(NAGATO)]: { pode: p => reviviveis(p, 99).length > 0, fx: function* (p) {
      const n = ninjas(p).find(x => x.id === NAGATO), P = G.j[p]; if (!n) { reg('Sem o Nagato em campo, o Sacrifício Final falha.'); return; }
      P.frente[n.slot] = null; ev({ t: 'morte', p, slot: n.slot }); soltarEquipes(n); P.banidas = (P.banidas || []).concat(NAGATO); auras(); reg('Nagato dá a própria vida e é banido.');
      for (let i = 1; i <= 3 && livres(p).length; i++) { const id = yield* escolherDoCemiterio(p, reviviveis(p, 99), `Sacrifício Final: quem volta à vida? (${i} de 3)`); if (!id) break; reviver(p, id, 0, 'Sacrifício Final'); }
    } },
    // Selamento: gasta os 3 Olhos e o próprio Danzō, então o Izanagi não o salva. Destruir não é dano: Barreira e reduções não valem.
    [ass(DANZO)]: { pode: p => { const d = ninjas(p).find(n => n.id === DANZO); return !!d && d.olhos >= OLHOS && raizes(p) >= RAIZ; }, fx: function* (p) {
      const d = ninjas(p).find(n => n.id === DANZO), q = 1 - p, O = G.j[q]; if (!d) { reg('Sem o Danzō em campo, o Selamento falha.'); return; }
      reg('Selamento dos Quatro Símbolos Reverso!'); O.semInvocar = true;
      ev({ t: 'selamento', p, slot: d.slot, ninjas: ninjas(q).map(x => x.slot), tras: O.tras.map((s, i) => s ? i : -1).filter(i => i >= 0) });
      O.tras.forEach(s => { if (s) destruirCarta(q, s.uid); }); if (O.campo) destruirCarta(q, O.campo.uid);
      d.olhos = 0; d.semIzanagi = true; ninjas(q).forEach(x => { x.hp = 0; x.golpe = {}; });
      yield* sacrificar(p, d);
    } },
    'fogo-correntes-seladoras': { exige: p => domina(p, 'Uzumaki'), pode: p => ninjas(1 - p).some(x => x.correntes < MAX_CORRENTES), fx: function* (p) {
      comprar(p);
      for (let i = 1; i <= 2; i++) acorrentar(yield* escolher(p, ninjas(1 - p).filter(x => x.correntes < MAX_CORRENTES), 'corrente', `Correntes Seladoras: quem recebe a ${i}ª Corrente?`));
    } },
    // Shiki Fūjin: o sacrifício é parte do custo. O preso só é levado se sobrar um Uzumaki sem ninguém dentro.
    [ass(KUSHINA)]: { alvos: p => ninjas(1 - p), prop: 'selar', escolhe: function* (p, alvo) {
      const l = ninjas(p); let a = l[0];
      if (l.length > 1) a = achar((yield pedir(p, 'escolha', l.map(n => ({ k: 'alvo', alvo: n.uid, txt: `${rotulo(n)}, custo ${custoSacrificio(n)}: ${efeitoDoSelo(p, n, achar(alvo))}`, faz: efeitoDoSelo(p, n, achar(alvo)) })), `Shiki Fūjin: quem dá a vida? ${nome(achar(alvo))} vale ${custoSelo(achar(alvo))}`, { prop: 'oferenda', valor: alvo })).alvo);
      const v = custoSacrificio(a); yield* sacrificar(p, a); return v;
    }, fx: function* (p, a, ja, v) {
      const c = custoSelo(a), n = v >= c && (yield* escolher(p, recipientes(p), 'recipiente', `Shiki Fūjin: quem guarda ${nome(a)}?`));
      if (n) prender(n, a, v === c); else { a.bracos = true; ev({ t: 'bracos', p: a.dono, slot: a.slot }); reg(`${nome(a)} tem os braços selados.`); auras(); }
    } },
    'fogo-romper-o-selo': { pode: p => jinchurikis(p).length > 0, fx: function* (p) {
      const n = yield* escolher(p, jinchurikis(p), 'rompe', 'Romper o Selo: de qual Jinchūriki?'); if (!n) { reg('Romper o Selo: não há ninguém preso.'); return; }
      let resto = forcaRomper(n); const s = esvaziar(n), us = []; ev({ t: 'rompe', p, slot: n.slot, v: resto, id: n.id }); reg(`Romper o Selo: ${resto} de dano para dividir.`); aoCemiterio(s);
      while (resto > 0) {
        const l = ninjas(1 - p).filter(x => !us.some(u => u[0] === x)).map(x => ({ k: 'alvo', alvo: x.uid, txt: rotulo(x) }));
        if (s.perfeito && !us.some(u => !u[0])) l.push({ k: 'alvo', alvo: 'jogador', txt: 'O jogador adversário' });
        if (!l.length) break;
        const o = l.length === 1 ? l[0] : yield pedir(p, 'escolha', l, `Romper o Selo: ${resto} de dano para dividir. Quem recebe?`, { prop: 'romper', valor: resto });
        let v = resto; if (l.length > 1 && resto > 1) v = (yield pedir(p, 'escolha', Array.from({ length: resto }, (_, i) => ({ k: 'quanto', v: resto - i, txt: `${resto - i} de dano` })), `Quanto dano ${o.alvo === 'jogador' ? 'no jogador adversário' : `em ${o.txt}`}?`, { prop: 'quanto', alvo: o.alvo, valor: resto })).v;
        us.push([o.alvo === 'jogador' ? null : achar(o.alvo), v]); resto -= v;
      }
      us.forEach(([x, v]) => { if (x) dano(x, v, { modo: 'tecnica' }); else danoJogador(1 - p, v, { p, slot: n.slot, por: 'rompe' }); });
    } },
    [ass(HANZO)]: { fx: function* (p) { criar(p, IBUSE, 1); ninjas(1 - p).forEach(envenenar); } },
    [RAJADA]: { alvos: p => ateCusto(p, 2), prop: 'devolver', fx: function* (p, a) { devolver(a, p); } },
    [ass(TEMARI)]: { pode: p => ateCusto(p, 5).length > 0, fx: function* (p) {
      const us = [], a = yield* escolher(p, ateCusto(p, 5), 'devolver', 'Kirikiri Mai: devolva um ninja de custo 5 ou menor'); if (!a) return; us.push(a);
      const l = ateCusto(p, 5).filter(x => x !== a);
      if (l.length) { const r = yield pedir(p, 'escolha', l.map(x => ({ k: 'alvo', alvo: x.uid, txt: rotulo(x) })).concat({ k: 'passar', txt: 'Não devolver outro' }), 'Kirikiri Mai: devolva mais um ninja?', { prop: 'devolver' }); if (r.k !== 'passar') us.push(achar(r.alvo)); }
      const k = ninjas(p).find(x => x.id === TEMARI); ev({ t: 'kirikiri', p, slot: k ? k.slot : 'jogador', alvos: us.map(x => ({ p: x.dono, slot: x.slot })) });   // só para a animação
      us.forEach(x => devolver(x, p));
    } },
    [ass(CHIYO)]: { pode: p => livres(p).length > 0, fx: function* (p) { criar(p, MARIONETE, livres(p).length); } },
    [ass(SASORI)]: { pode: p => livres(p).length > 0, fx: function* (p) { criar(p, KAZEKAGE3, 1); } },
    [ass(KANKURO)]: { alvos: qualquer, prop: 'dano', valor: p => kuroHigi(p), fx: function* (p, a) { dano(a, kuroHigi(p), { modo: 'tecnica' }); } },
    [CHAMADO]: { pode: p => livres(p).length > 0 && G.j[p].caminhosCaidos.length > 0, fx: function* (p) { yield* refazerCaminho(p, 'Chamado dos Caminhos: qual Caminho volta?'); } },
    // Shinra Tensei: o descanso vale para o Pain que estava em campo ao resolver.
    [ass(PAIN)]: { fx: function* (p) { ninjas(1 - p).forEach(n => dano(n, 4, { modo: 'tecnica' })); const n = ninjas(p).find(x => x.id === PAIN); if (n) n.descansa = G.j[p].turnos + 1; } },
    [ass(MINATO)]: { alvos: qualquer, prop: 'rasengan', fx: function* (p, a) { dano(a, a.dono !== p && marcado(a) ? 5 : 3, { modo: 'tecnica' }); } },
    [TRES_PONTAS]: { pode: p => semMarca(1 - p).length > 0, fx: function* (p) { yield* marcar(p, 2); } },
    [SEGUNDO_PASSO]: { exige: p => domina(p, 'Hiraishin'), pode: p => ninjas(1 - p).some(marcado), fx: function* (p) {
      const l = ninjas(1 - p).filter(marcado); l.forEach(n => gastarMarca(n.dono, n.slot)); l.forEach(n => dano(n, 3, { modo: 'tecnica' }));
    } },
    [ass(SASUKE)]: danoTec(4),
    [ass(COPIA)]: danoTec(5),
    [ass(SABIO)]: { alvos: qualquer, prop: 'dano', valor: p => 3 + clones(p).length, fx: function* (p, a) { dano(a, 3 + clones(p).length, { modo: 'tecnica' }); } },
    [ass(NARUTO)]: { alvos: qualquer, prop: 'dano', valor: p => bijudama(p) ? 5 : 3, fx: function* (p, a) { dano(a, bijudama(p) ? 5 : 3, { modo: 'tecnica' }); } },
    [ass(ITACHI)]: { alvos: qualquer, prop: 'dano', valor: () => 3, fx: function* (p, a) { a.amaterasu = true; dano(a, 3, { modo: 'tecnica' }); } },
    [ass(LEE)]: { alvos: p => ninjas(p).filter(n => n.id === LEE), prop: 'buff', fx: function* (p, a) { a.duplo = true; a.lotus = true; } },
    [ass(GAI)]: { alvos: qualquer, prop: 'dano', valor: () => 2, fx: function* (p, a) { const viz = vizinhos(a); dano(a, 2, { modo: 'tecnica' }); viz.forEach(n => dano(n, 1, { modo: 'tecnica' })); } },
    [ass(GAARA)]: { fx: function* (p) { ninjas(p).forEach(n => { n.barreira = true; }); ev({ t: 'muralha', p }); } },   // muralha: só para a animação
    [ass(RASA)]: { fx: function* (p) { ninjas(1 - p).forEach(n => dano(n, 3, { modo: 'tecnica' })); } },
  };
  // Técnica com blocos: eles são o efeito inteiro ou, numa carta que já tinha efeito, vêm depois dele.
  function tecDe(f) {
    const t = TEC[(!f.assinatura && C[f.id].efeito) || f.id], id = f.def.id, q = f.assinatura ? 'assinatura' : 'usar', l = blocosDe(id, q); if (t && !l.length) return t;
    const dona = p => f.assinatura && ninjas(p).find(n => n.id === id);
    if (t) return Object.assign({}, t, { fx: function* (p, ...r) { yield* t.fx(p, ...r); yield* limpar(); yield* rodarBlocos(p, dona(p), id, q); } });
    return { pode: p => l.some(b => podeB(p, dona(p), b)), fx: function* (p) { yield* rodarBlocos(p, dona(p), id, q); } };
  }
  const maisChakra = p => { const P = G.j[p]; P.maxCh = Math.min(10, P.maxCh + 1); };
  const kuroHigi = p => [KARASU, KUROARI].every(i => ninjas(p).some(n => n.id === i)) ? 6 : 3;
  const temMinato = p => ninjas(p).some(n => n.id === MINATO);
  const bijudama = p => ninjas(p).some(n => n.id === NARUTO && n.caudas >= 4);

  // Marionete Humana: mesmo custo, ATK, HP e palavras-chave do original, que é banido.
  const humanas = p => [...new Set(G.j[1 - p].cemiterio)].filter(i => C[i].categoria === 'personagem').sort((a, b) => C[b].custo - C[a].custo || (a < b ? -1 : 1));
  // Invocar Marionete: a marionete criada já vem com um equipamento do deck, sem pagar.
  function* armar(p, n) {
    const P = G.j[p], ids = [...new Set(P.deck.map(c => c.id).filter(i => C[i].subtipo === 'equipamento' && podeEquipar(n, i)))].sort();
    if (!ids.length || !livresTras(p).length) return;
    let id = ids[0];
    if (ids.length > 1) id = (yield pedir(p, 'escolha', ids.map(i => ({ k: 'busca', id: i, txt: `${C[i].nome} [${C[i].custo}]` })), `Kankurō: qual Equipamento do deck vai para ${nome(n)}?`, { prop: 'buscar' })).id;
    const c = P.deck.splice(P.deck.findIndex(x => x.id === id), 1)[0]; embaralhar(P.deck);
    P.tras[livresTras(p)[0]] = { uid: c.uid, id, ligado: n.uid }; n.hp += (equipaDe(id) || {}).hp || 0; auras();
    reg(`${nome(n)} vem com ${C[id].nome}.`);
  }
  /* paga: parte do custo que acontece ao usar, antes das respostas. O que ela devolve vai para o fx, que não olha mais o alvo.
   * Kishō Tensei: o sacrifício e a escolha de quem volta são ao usar; o ninja volta quando a habilidade resolve. */
  const podeVoltar = (n, a) => {
    const max = a === n ? 99 : def(a).custo + 2, ids = reviviveis(n.dono, max);
    if (a !== n && !def(a).ficha && !ids.includes(a.id)) ids.push(a.id);      // o próprio sacrificado já estará no cemitério
    return ids;
  };
  const ATIVA = {
    [CHIYO]: { alvos: n => ninjas(n.dono).filter(a => podeVoltar(n, a).length), paga: function* (n, a) {
      const p = n.dono, P = G.j[p], max = a === n ? 99 : def(a).custo + 2;
      ev({ t: 'vida', p, slot: a.slot, de: n.slot });         // só para a tela: a vida que sai do sacrificado
      yield* sacrificar(p, a);
      const id = yield* escolherDoCemiterio(p, reviviveis(p, max).filter(i => a !== n || i !== CHIYO || P.cemiterio.filter(x => x === CHIYO).length > 1), 'Kishō Tensei: quem volta à vida?');
      if (a === n) { P.cemiterio.splice(P.cemiterio.lastIndexOf(CHIYO), 1); P.banidas = (P.banidas || []).concat(CHIYO); reg('Chiyo deu a própria vida e é banida.'); }
      return { id };
    }, fx: function* (n, pago) { if (pago.id) reviver(n.dono, pago.id, 0, 'Kishō Tensei'); } },
    [KANKURO]: { cartas: n => livres(n.dono).length ? TRIO.filter(i => !ninjas(n.dono).some(x => x.id === i)) : [], fx: function* (n, a, op) {
      const p = n.dono; if (!livres(p).length || ninjas(p).some(x => x.id === op.carta)) return;
      criar(p, op.carta, 1); yield* armar(p, ninjas(p).find(x => x.id === op.carta));
    } },
    [SASORI]: { cartas: n => livres(n.dono).length ? humanas(n.dono) : [], fx: function* (n, a, op) {
      const O = G.j[1 - n.dono], i = O.cemiterio.indexOf(op.carta), l = livres(n.dono); if (i < 0 || !l.length) return;
      O.cemiterio.splice(i, 1); O.banidas = (O.banidas || []).concat(op.carta); const d = C[op.carta];
      entrar(n.dono, humana(op.carta), l[0]); reg(`${d.nome} volta como marionete de ${quem(n.dono)}.`);
    } },
    [DANZO]: { alvos: n => ninjas(n.dono).filter(a => a !== n && ehRaiz(def(a))), paga: function* (n, a) { yield* sacrificar(n.dono, a); return {}; }, fx: function* (n) {
      ganharOlho(n); comprar(n.dono);
    } },
    [KUSHINA]: { alvos: n => ninjas(1 - n.dono).filter(a => a.correntes < MAX_CORRENTES), fx: function* (n, a) { acorrentar(a); } },
    [KAKUZU]: { alvos: n => n.coracoes > 0 ? ninjas(1 - n.dono) : [], fx: function* (n, a) { if (!n.coracoes) return; n.coracoes--; dano(a, 3, { por: n, modo: 'habilidade' }); if (a.hp <= 0) n.coracoes++; } },
    // Banshō Ten'in: o Caminho é escolhido quando a habilidade resolve. É um combate, não um ataque: nada responde a ele, Guardião não o desvia e o Caminho bate primeiro.
    [PAIN]: { pode: n => caminhos(n.dono).length > 0, alvos: n => ninjas(1 - n.dono), fx: function* (n, a) {
      const c = yield* escolher(n.dono, caminhos(n.dono), 'puxar', `Banshō Ten'in: qual Caminho combate ${nome(a)}?`, a.uid); if (!c) { reg('Nenhum Caminho para combater.'); return; }
      reg(`${nome(a)} é puxado contra ${nome(c)}.`); ev({ t: 'ataque', p: c.dono, slot: c.slot, alvo: a.slot });
      yield* golpear(c, a, { bonus: new Map(), protegidos: new Set(), puxado: true });
    } },
    // Força Vital: o Nagato perde HP, não sofre dano: nada reduz nem anula.
    [NAGATO]: { alvos: n => ninjas(n.dono).filter(a => a !== n && !a.amaterasu && a.hp < maxHp(a)), fx: function* (n, a) {
      if (!emCampo(n)) return;
      n.hp -= 2; if (n.hp <= 0) n.golpe = {}; ev({ t: 'dano', p: n.dono, slot: n.slot, v: 2 }); curar(a, maxHp(a)); reg(`${nome(a)} recupera todo o HP.`);
    } },
    [HANZO]: { alvos: n => ninjas(1 - n.dono).filter(a => !a.veneno), fx: function* (n, a) { envenenar(a); } },
    [KONAN]: { pode: n => G.j[1 - n.dono].deck.length > 0, fx: function* (n) { esconderSelos(1 - n.dono, 2, { p: n.dono, slot: n.slot }, 'Dança do Papel'); } },
    [HIDAN]: { fx: function* (n) { if (!emCampo(n)) return; ev({ t: 'sacrificio', p: n.dono, slot: n.slot }); dano(n, 2, { por: n, modo: 'habilidade' }); } },
    [NARUTO]: { pode: n => livres(n.dono).length > 0, fx: function* (n) { criar(n.dono, CLONE, 1); } },
    // Kamaitachi: o limite olha as luas ao usar. A lufada vem depois e poupa só a própria Temari.
    [TEMARI]: { alvos: n => ateCusto(n.dono, 3 + n.luas), fx: function* (n, a) { ev({ t: 'kamaitachi', p: n.dono, slot: n.slot, v: n.luas, alvo: { p: a.dono, slot: a.slot } }); devolver(a, n.dono); reg('A lufada fere todos os outros ninjas em campo.'); todos().filter(x => x !== n).forEach(x => dano(x, 1, { por: n, modo: 'habilidade' })); } },
    [MINATO]: { pode: n => semMarca(1 - n.dono).length > 0, fx: function* (n) { yield* marcar(n.dono, 1); } },
    [SASUKE]: { pode: n => !n.leitura, fx: function* (n) { if (emCampo(n)) n.leitura = true; } },
    [RASA]: { pode: n => G.j[n.dono].maxCh < 10, fx: function* (n) { maisChakra(n.dono); ev({ t: 'garimpo', p: n.dono, slot: n.slot }); } },   // garimpo: só para a animação
    [SABIO]: { pode: n => livres(n.dono).length > 0, fx: function* (n) { criar(n.dono, CLONE, 2); } },
    [COPIA]: { alvos: n => ninjas(1 - n.dono).filter(a => copiaveis(n, a).length), fx: function* (n, a) {
      const l = emCampo(n) ? copiaveis(n, a) : []; if (!l.length) return;
      let id = l[0];
      if (l.length > 1) id = (yield pedir(n.dono, 'escolha', l.map(i => ({ k: 'palavra', id: i, txt: PALAVRAS[i] })), `Olho que Copia: o que copiar de ${nome(a)}?`, { prop: 'palavra', de: n.uid })).id;
      n.copias.push({ id, ate: G.j[n.dono].turnos + 1 }); if (id === 'barreira') n.barreira = true;
      ev({ t: 'copiou', p: n.dono, slot: n.slot, de: { p: a.dono, slot: a.slot }, id });   // só para a animação
      reg(`${nome(n)} copia ${PALAVRAS[id]} de ${nome(a)}.`);
    } },
    [GAARA]: { alvos: n => ninjas(1 - n.dono), fx: function* (n, a) {
      const t = G.j[n.dono].turnos;
      if (a.caixao === t - 1) { reg(`Funeral de Areia em ${nome(a)}!`); dano(a, 5, { por: n, modo: 'habilidade' }); } else { a.caixao = t; paralisar(a, 1, n.dono); }
    } },
    [ITACHI]: { alvos: n => ninjas(1 - n.dono).filter(a => a.tsukuT !== G.j[n.dono].turnos - 1), fx: function* (n, a) { a.tsukuT = G.j[n.dono].turnos; a.tsuku = n; iludir(a, n.dono, true); } },
    [LEE]: { fx: function* (n) {
      if (!emCampo(n)) return;
      const forca = () => { n.atkB++; n.atkPortoes++; };
      if (n.portoes === 0) { forca(); curar(n, 2); n.portoes = 2; }
      else if (n.portoes === 2) { forca(); n.barreira = true; n.portoes = 3; }
      else if (n.portoes === 3) { forca(); n.hp--; ev({ t: 'dano', p: n.dono, slot: n.slot, v: 1 }); n.portoes = 4; }
      else if (n.portoes === 4) { n.duplo = true; n.portoes = 5; }
      reg(`Rock Lee abre o ${n.portoes}º portão.`);
    }, pode: n => n.portoes < 5 },
    [GAI]: { pode: n => n.portoes < 8, fx: function* (n) {
      if (!emCampo(n)) return;
      if (n.portoes === 0) { n.atkB += 2; curar(n, 2); n.portoes = 6; reg('Maito Gai abre os portões 1 a 6.'); return; }
      if (n.portoes === 6) { n.atkB++; n.barreira = true; n.hp--; ev({ t: 'dano', p: n.dono, slot: n.slot, v: 1 }); n.portoes = 7; }
      else { n.atkB += 2; n.duplo = true; n.portoes = 8; }
      reg(`Maito Gai abre o ${n.portoes}º portão: ${n.portoes === 7 ? 'Tigre Diurno' : 'Noite Gai'}!`);
    } },
  };

  // O que n ainda não tem e a, sem ilusão, tem agora. Barreira já gasta não conta.
  const copiaveis = (n, a) => Object.keys(PALAVRAS).filter(id => id === 'barreira' ? a.barreira && efetivo(a) && !n.barreira : kw(a, id) && !kw(n, id));
  /* Reserva: a sobra do turno anterior, até 3, paga só Técnicas e Respostas. É gasta antes do Chakra comum. */
  const RESERVA = 3, daReserva = (p, f) => f.categoria === 'tecnica' || f.categoria === 'resposta' ? Math.min(G.j[p].reserva, f.custo) : 0;
  const podePagar = (p, f) => f.custo - daReserva(p, f) <= G.j[p].ch;
  function pagar(p, f) { const r = daReserva(p, f); G.j[p].reserva -= r; G.j[p].ch -= f.custo - r; }
  // Abrir Portão: cada uso custa 1 a mais (3, 4, 5 e 6); fechados os portões, volta ao começo. Com o Maito Gai, 1 a menos.
  const custoAtiva = n => def(n).habilidade_ativa.custo + (n.id === LEE ? Math.max(0, n.portoes - 1) - (temNinja(n.dono, GAI) ? 1 : 0) : 0);

  // Ativa montada por blocos: só em carta que não tinha uma.
  const ativaDe = n => ATIVA[n.id] || (blocosDe(n.id, 'ativa').length ? { pode: m => blocosDe(m.id, 'ativa').some(b => podeB(m.dono, m, b)), fx: m => rodarBlocos(m.dono, m, m.id, 'ativa') } : null);

  // ---------- opções ----------
  function opsAtiva(p) {
    const r = [];
    if (p !== G.ativo) return r;
    for (const n of ninjas(p)) {
      const a = ativaDe(n), h = def(n).habilidade_ativa;
      if (!a || !h || !age(n) || n.par || n.ativaTurno === G.turno || G.j[p].ch < custoAtiva(n) || (a.pode && !a.pode(n))) continue;
      const b = { k: 'ativa', uid: n.uid, custo: custoAtiva(n), nome: h.nome };
      if (a.cartas) a.cartas(n).forEach(i => r.push(Object.assign({ carta: i, txt: `${h.nome}: ${C[i].nome}` }, b)));
      else if (a.alvos) a.alvos(n).forEach(x => r.push(Object.assign({ alvo: x.uid, txt: `${h.nome} em ${rotulo(x)}` }, b)));
      else r.push(Object.assign({ txt: h.nome }, b));
    }
    return r;
  }
  // Pesos de Treino: tirar é uma escolha do dono, no turno dele. Não abre resposta.
  const opsTirar = p => p !== G.ativo ? [] : G.j[p].tras.filter(s => s && s.id === PESOS).map(s => ({ k: 'tirar', uid: s.ligado, peso: s.uid, txt: 'Tirar os Pesos de Treino' }));
  const opMoeda = p => G.j[p].moeda ? [{ k: 'moeda', txt: 'Moeda de Chakra: +1' }] : [];
  function opsPrincipal(p, batalha) {
    const P = G.j[p], r = [];
    for (const c of P.mao) {
      const f = face(p, c), b = { k: 'jogar', uid: c.uid, custo: f.custo, nome: f.nome };
      if (!podePagar(p, f) || faltaElemento(p, f).length) continue;
      // Decisão do projeto: a armadilha é paga ao ser colocada e ativa sem custo.
      if (f.categoria === 'armadilha') { if (livresTras(p).length) r.push({ k: 'colocar', uid: c.uid, custo: f.custo, nome: f.nome, txt: `Colocar ${f.nome}` }); continue; }
      if (f.categoria === 'personagem') livres(p).forEach(s => r.push(Object.assign({ slot: s, txt: `Invocar no espaço ${s + 1}` }, b)));
      else if (f.categoria === 'tecnica') {
        const t = tecDe(f);
        if ((t.pode && !t.pode(p)) || (t.exige && !f.copia && !t.exige(p))) continue;
        if (t.alvos) t.alvos(p).forEach(x => r.push(Object.assign({ alvo: x.uid, prop: t.prop, valor: t.valor ? t.valor(p) : 0, txt: `${f.nome} em ${rotulo(x)}` }, b)));
        else r.push(Object.assign({ txt: `Usar ${f.nome}` }, b));
      } else if (f.categoria === 'suporte') {
        if (!livresTras(p).length) continue;
        if (f.subtipo === 'equipamento') ninjas(p).filter(x => podeEquipar(x, f.id)).forEach(x => r.push(Object.assign({ alvo: x.uid, prop: 'buff', txt: `Equipar ${rotulo(x)}` }, b)));
        else r.push(Object.assign({ txt: `Colocar ${f.nome}` }, b));
      } else if (f.categoria === 'campo') r.push(Object.assign({ txt: `Jogar ${f.nome}` }, b));
    }
    r.push(...opsAtiva(p), ...opsTirar(p), ...opMoeda(p));
    if (batalha) r.push({ k: 'batalha', txt: 'Ir para a Batalha' });
    r.push({ k: 'encerrar', txt: 'Encerrar turno' });
    return r;
  }
  // Salamandra Filhote: +2 ATK ao atacar um ninja envenenado. Kakashi do Time Minato: +2 contra espaço marcado.
  // Relâmpago Amarelo: o Minato contra um ninja em espaço marcado. A Formação e o Time Minato não têm isso.
  const raio = (att, alvo) => !!alvo && att.id === MINATO && age(att) && alvo.dono !== att.dono && marcado(alvo);
  const vaga = p => G.j[p].marcas.findIndex((x, s) => x && !G.j[p].frente[s]);   // o primeiro espaço de p marcado e vazio
  const presa = (att, alvo) => !age(att) ? 0 : att.id === KAKASHI_J && alvo.dono !== att.dono && marcado(alvo) ? 2 : att.id === FILHOTE && alvo.veneno ? 2 : att.id === TSUCHI && (alvo.veneno || alvo.hp < maxHp(alvo)) ? 1 : 0;
  function podeAtacar(n) {
    const max = G.batalha2 ? 1 : kw(n, 'ataque_duplo') ? 2 : 1;
    if (n.descansa === G.j[n.dono].turnos) return false;                   // Shinra Tensei
    if (TRIO.includes(n.id) && !temNinja(n.dono, KANKURO)) return false;   // sem o Kankurō, ninguém puxa os fios
    return !n.par && !n.ilusao && (!n.enjoo || kw(n, 'impeto') > 0) && n.atqs < max && !(n.id === NARUTO && n.caudas >= 4 && G.j[n.dono].vida <= 1);
  }
  function opsBatalha(p) {
    const r = [], ini = ninjas(1 - p);
    for (const n of ninjas(p)) {
      if (!podeAtacar(n)) continue;
      const vejo = enxerga(n) ? ini : ini.filter(a => !escondido(a)), gs = vejo.filter(a => kw(a, 'guardiao'));   // seção 11.1
      ini.filter(a => (gs.length ? gs : vejo).includes(a) || raio(n, a)).forEach(a => r.push({ k: 'atacar', uid: n.uid, alvo: a.uid, txt: `Atacar ${rotulo(a)}` }));
      if (ini.every(escondido) || (n.id === MINATO && age(n) && vaga(1 - p) >= 0)) r.push({ k: 'atacar', uid: n.uid, alvo: 'jogador', txt: 'Atacar o jogador' });
    }
    return r;
  }
  function opsResposta(p, ctx) {
    const P = G.j[p], r = [], atq = ctx.tipo === 'ataque';
    const meu = atq ? [ctx.att, ctx.alvo].find(n => n && n.dono === p && emCampo(n)) : null;
    const dele = atq ? [ctx.att, ctx.alvo].find(n => n && n.dono !== p && emCampo(n)) : null;
    const defendo = atq && ctx.att.dono !== p && !ctx.cancelado && !!dele;
    for (const c of P.mao) {
      const d = C[c.id]; if (d.categoria !== 'resposta' || !podePagar(p, d) || faltaElemento(p, d).length) continue;
      const b = { k: 'resposta', uid: c.uid, custo: d.custo, nome: d.nome, id: d.id };
      if (defendo && blocosDe(d.id, 'ataque').length) r.push(Object.assign({ alvo: dele.uid, txt: `${d.nome}: responder ao ataque de ${nome(dele)}` }, b));
      if (d.id === 'neutra-golpe-surpresa' && meu) r.push(Object.assign({ alvo: meu.uid, txt: `${d.nome}: ${nome(meu)} ganha +2 ATK` }, b));
      if (d.id === PACTO && meu && dele && !ctx.cancelado) r.push(Object.assign({ alvo: dele.uid, txt: `${d.nome}: 2 de dano nos dois ninjas` }, b));
      if (d.id === CLONE_FRENTE && meu && ctx.alvo && !ctx.cancelado && ehNaruto(meu) && !ctx.protegidos.has(meu.uid) && domina(p, 'Ninjutsu') && clones(p).length) r.push(Object.assign({ alvo: meu.uid, txt: `${d.nome}: ${nome(meu)} sofre 3 a menos` }, b));
      if (d.id === 'fogo-jutsu-da-sombra' && defendo) r.push(Object.assign({ alvo: dele.uid, txt: `${d.nome}: cancelar o ataque de ${nome(dele)}` }, b));
      if (d.id === DESFAZER && defendo && ctx.alvo) r.push(Object.assign({ alvo: dele.uid, txt: `${d.nome}: cancela o ataque de ${nome(dele)} e esconde 2 Selos` }, b));
      if (d.id === BARREIRA_ET && defendo) ninjas(1 - p).filter(marcado).forEach(n => r.push(Object.assign({ alvo: n.uid, txt: `${d.nome}: o golpe de ${nome(dele)} vai para ${n === dele ? 'ele mesmo' : rotulo(n)}` }, b)));
      if (d.id === SUBSTITUICAO && defendo && ctx.alvo) r.push(Object.assign({ alvo: dele.uid, txt: `${d.nome}: ${nome(ctx.alvo)} escapa do ataque de ${nome(dele)}` }, b));
      if (d.id === HERANCA) jinchurikis(p).forEach(x => recipientes(p, x).forEach(n => r.push(Object.assign({ alvo: n.uid, de: x.uid, txt: `${d.nome}: ${C[x.selado.id].nome} passa de ${nome(x)} para ${nome(n)}` }, b))));
      if (d.id === ESCUDO_MARIO && defendo) marionetes(p).filter(n => n !== ctx.alvo).forEach(n => r.push(Object.assign({ alvo: n.uid, txt: `${d.nome}: o ataque passa para ${rotulo(n)}` }, b)));
      if (d.id === 'vento-lamina-de-vento' && dele) r.push(Object.assign({ alvo: dele.uid, txt: `${d.nome}: 2 de dano em ${nome(dele)}` }, b));
      if (d.id === 'vento-casulo-de-areia') ninjas(p).filter(n => !n.casulo).forEach(n => r.push(Object.assign({ alvo: n.uid, txt: `${d.nome} em ${rotulo(n)}` }, b)));
    }
    P.tras.forEach(s => {
      if (!s || !s.virada || s.turno === G.turno) return;
      if (s.id === 'neutra-fio-com-kunais' && defendo) r.push({ k: 'armadilha', uid: s.uid, id: s.id, custo: 0, nome: C[s.id].nome, alvo: dele.uid, txt: `${C[s.id].nome}: 2 de dano em ${nome(dele)}` });
      if (s.id === CAMPO_SELOS && defendo) r.push({ k: 'armadilha', uid: s.uid, id: s.id, custo: 0, nome: C[s.id].nome, alvo: dele.uid, txt: `${C[s.id].nome}: 2 de dano em ${nome(dele)} e 2 Selos` });
      if (s.id === VISAO && defendo && def(dele).custo <= 4 && !dele.ilusao) r.push({ k: 'armadilha', uid: s.uid, id: s.id, custo: 0, nome: C[s.id].nome, alvo: dele.uid, txt: `${C[s.id].nome}: ${nome(dele)} cai em ilusão e não ataca` });
      if (s.id === REDEMOINHO && defendo && def(dele).custo <= 4) r.push({ k: 'armadilha', uid: s.uid, id: s.id, custo: 0, nome: C[s.id].nome, alvo: dele.uid, txt: `${C[s.id].nome}: ${nome(dele)} volta para a mão` });
      const novoB = ctx.tipo === 'invocar' && ctx.quem && ctx.quem.dono !== p && emCampo(ctx.quem) ? ctx.quem : null, alvoB = defendo && blocosDe(s.id, 'ataque').length ? dele : novoB && blocosDe(s.id, 'invocar').length ? novoB : null;
      if (alvoB) r.push({ k: 'armadilha', uid: s.uid, id: s.id, custo: 0, nome: C[s.id].nome, alvo: alvoB.uid, txt: `${C[s.id].nome}: ativar contra ${nome(alvoB)}` });
      armadilhas(p, s, ctx, defendo && dele).forEach(([alvo, txt]) => r.push({ k: 'armadilha', uid: s.uid, id: s.id, custo: 0, nome: C[s.id].nome, alvo, txt: `${C[s.id].nome}: ${txt}` }));
    });
    r.push(...opsAtiva(p));
    return r;
  }
  // O que cada armadilha neutra pode fazer agora: lista de [alvo, texto]. att: o atacante rival, se o ataque ainda vale.
  function armadilhas(p, s, ctx, att) {
    const um = (serve, n, txt) => serve ? [[n.uid, txt(nome(n))]] : [], novo = ctx.quem && ctx.quem.dono !== p && emCampo(ctx.quem) ? ctx.quem : null;
    switch (s.id) {
      case CONTRAGOLPE: return um(att && ctx.alvo && emCampo(ctx.alvo) && !raio(att, ctx.alvo) && !ctx.alvo.ilusao && atk(ctx.alvo) > 0 && ctx.contra !== ctx.alvo.uid, ctx.alvo, x => `${x} revida mesmo se cair`);
      case QUEBRA_ARMAS: return um(att && equipamentos(att).length, att, x => `destruir os equipamentos de ${x}`);
      case CHUVA_KUNAIS: return um(att && ctx.segundo, att, () => '2 de dano em todos os que já atacaram');
      case CORRENTES: return um(att && atk(att) >= 5, att, x => `${x} perde 3 de ATK neste turno`);
      case ULTIMA_DEFESA: return um(att && !ctx.alvo, att, x => `cancelar o ataque de ${x} e comprar 1 carta`);
      case BRECHA: return um(ctx.tipo === 'ataque' && !ctx.cancelado && ctx.att.dono === p && emCampo(ctx.att) && ctx.alvo && emCampo(ctx.alvo) && kw(ctx.alvo, 'guardiao'), ctx.alvo, x => `${x} perde a Barreira e o Guardião`);
      case REDE_CAPTURA: return um(ctx.tipo === 'invocar' && novo && def(novo).custo <= 4, novo, x => `paralisar ${x}`);
      case GRAVIDADE: return um(ctx.tipo === 'invocar' && novo && def(novo).custo >= 5, novo, x => `${x} perde 2 de ATK`);
      case SELO_PROTETOR: return (ctx.tipo === 'tecnica' ? ctx.alvos : []).filter(n => n.dono === p && emCampo(n) && efetivo(n) && !n.barreira).map(n => [n.uid, `${nome(n)} ganha Barreira`]);
      case EXAUSTAO: return um(ctx.ativa && ctx.ativa.dono !== p && emCampo(ctx.ativa), ctx.ativa, x => `2 de dano em ${x} depois da ativa`);
      case SABOTAGEM: { const c = ctx.carta && ctx.carta.p !== p && naMesa(ctx.carta); return c ? [[undefined, `destruir ${C[c.id].nome}`]] : []; }
    }
    return [];
  }
  const equipamentos = n => equipes(n).filter(s => C[s.id].subtipo === 'equipamento');
  // Suporte ou Campo jogado agora, se ainda está na mesa.
  const naMesa = c => { const P = G.j[c.p]; return P.campo && P.campo.uid === c.uid ? P.campo : P.tras.find(s => s && s.uid === c.uid); };
  function destruirCarta(p, u) {
    const P = G.j[p], i = P.tras.findIndex(s => s && s.uid === u), s = i < 0 ? P.campo : P.tras[i]; if (!s || s.uid !== u) return;
    if (i < 0) P.campo = null; else P.tras[i] = null;
    P.cemiterio.push(s.id); reg(`Carta destruída: ${C[s.id].nome}.`); ev({ t: 'destroi', p, uid: u }); auras();   // o aviso é só para a tela
    ninjas(p).forEach(n => { n.hp = Math.min(n.hp, maxHp(n)); });   // o bônus de HP acaba sem derrotar ninguém
  }

  // ---------- cadeia ----------
  function fxResposta(p, op, ctx) {
    if (C[op.id].blocos) return function* () { const q = ctx.tipo === 'invocar' ? 'invocar' : 'ataque'; yield* rodarBlocos(p, null, op.id, q, { outro: achar(op.alvo), meu: ctx.alvo, ctx }); };
    return function* () {
      const a = achar(op.alvo);
      if (op.id === CAMPO_SELOS || op.id === DESFAZER) esconderSelos(1 - p, 2, a && { p: a.dono, slot: a.slot });
      if (op.id === SABOTAGEM) { if (naMesa(ctx.carta)) destruirCarta(ctx.carta.p, ctx.carta.uid); else reg(`${op.nome} perde o alvo.`); return; }
      if (op.id === CHUVA_KUNAIS) { ninjas(1 - p).filter(n => G.atacantes.has(n.uid)).forEach(n => dano(n, 2, { modo: 'efeito' })); return; }
      if (!a) { reg(`${op.nome} perde o alvo.`); return; }
      if (op.id === BARREIRA_ET) {                         // a força é a de agora; se a Marca sumiu numa resposta, só o ataque é cancelado
        ctx.cancelado = true; if (marcado(a)) { gastarMarca(a.dono, a.slot); reg(`O golpe atinge ${nome(a)}.`); dano(a, atk(ctx.att) + (ctx.bonus.get(ctx.att.uid) || 0), { modo: 'efeito' }); }
      }
      else if (op.id === CONTRAGOLPE) ctx.contra = a.uid;
      else if (op.id === QUEBRA_ARMAS) equipamentos(a).forEach(s => destruirCarta(a.dono, s.uid));
      else if (op.id === CORRENTES) { a.atkTurno -= 3; reg(`${nome(a)} perde 3 de ATK neste turno.`); }
      else if (op.id === ULTIMA_DEFESA) { ctx.cancelado = true; comprar(p); }
      else if (op.id === BRECHA) { a.barreira = false; a.copias = a.copias.filter(c => c.id !== 'barreira'); a.semGuarda = true; reg(`${nome(a)} perde a Barreira e o Guardião.`); }
      else if (op.id === REDE_CAPTURA) paralisar(a, 1, p);
      else if (op.id === GRAVIDADE) { a.atkB -= 2; reg(`${nome(a)} perde 2 de ATK.`); }
      else if (op.id === SELO_PROTETOR) { a.barreira = true; reg(`${nome(a)} ganha Barreira.`); }
      else if (op.id === EXAUSTAO) ctx.depois.push(() => { if (emCampo(a)) { reg(`Selo de Exaustão fere ${nome(a)}.`); dano(a, 2, { modo: 'efeito' }); } });
      else if (op.id === CAMPO_SELOS) dano(a, 2, { modo: 'efeito' });
      else if (op.id === HERANCA) { const x = achar(op.de); if (!x || !x.selado || a.selado) { reg('Herança da Kyūbi se perde.'); return; } const s = esvaziar(x); s.furia = 0; guardar(a, s); ev({ t: 'heranca', p, slot: a.slot, de: x.slot }); reg(`${C[s.id].nome} passa de ${nome(x)} para ${nome(a)}.`); }
      else if (op.id === PACTO) [ctx.att, ctx.alvo].forEach(n => dano(n, 2, { modo: 'efeito' }));
      else if (op.id === 'neutra-golpe-surpresa') { ctx.bonus.set(a.uid, (ctx.bonus.get(a.uid) || 0) + 2); reg(`${nome(a)} ganha +2 ATK neste combate.`); }
      else if (op.id === CLONE_FRENTE) ctx.protegidos.add(a.uid);
      else if (op.id === 'fogo-jutsu-da-sombra') { ctx.cancelado = true; paralisar(a, 1, p); }
      else if (op.id === SUBSTITUICAO || op.id === DESFAZER) ctx.cancelado = true;
      else if (op.id === REDEMOINHO) devolver(a, p);
      else if (op.id === ESCUDO_MARIO) { ctx.alvo = a; reg(`O ataque passa para ${nome(a)}.`); }
      else if (op.id === VISAO) { ctx.cancelado = true; iludir(a, p); }
      else if (op.id === 'vento-lamina-de-vento') ctx.antes.push(() => { if (emCampo(a)) { reg(`Lâmina de Vento atinge ${nome(a)}.`); dano(a, 2, { modo: 'efeito' }); } });
      else if (op.id === 'vento-casulo-de-areia') a.casulo = true;
      else if (op.id === 'neutra-fio-com-kunais') dano(a, 2, { modo: 'efeito' });
    };
  }
  function* pagarAtiva(p, op) {
    const n = achar(op.uid); G.j[p].ch -= op.custo; n.ativaTurno = G.turno;
    reg(`${quem(p)} usa ${op.nome} (${nome(n)}).`); ev({ t: 'usa', p, nome: op.nome });
    const A = ativaDe(n), pago = A.paga && (yield* A.paga(n, achar(op.alvo)));
    if (pago) return function* () { yield* A.fx(n, pago); };
    return function* () {
      const a = op.alvo ? achar(op.alvo) : null;
      if (op.alvo && !a) { reg(`${op.nome} perde o alvo.`); return; }
      if (n) yield* A.fx(n, a, op);
    };
  }
  function* cadeia(p, baseFx, ctx) {
    const pilha = [baseFx], ant = G.ctx; G.ctx = ctx; ctx.depois = [];
    const mira = r => { const n = typeof r.alvo === 'number' ? achar(r.alvo) : null; return n ? { p: n.dono, slot: n.slot } : null; };
    let q = 1 - p, atacanteOuvido = false;
    for (;;) {
      const ops = opsResposta(q, ctx);
      let r = null;
      if (ops.length) { ops.push({ k: 'passar', txt: 'Não responder' }); r = yield pedir(q, 'resposta', ops, ctx.txt, { ctx }); }
      if (!r || r.k === 'passar') {
        // No ataque, o atacante pode responder mesmo que o defensor passe.
        if (ctx.tipo === 'ataque' && q !== p && pilha.length === 1 && !atacanteOuvido) { atacanteOuvido = true; q = p; continue; }
        break;
      }
      if (r.k === 'ativa') { ctx.ativa = achar(r.uid); pilha.push(yield* pagarAtiva(q, r)); }
      else {
        ctx.ativa = null;                                // só responde à ativa quem vem logo depois dela
        const P = G.j[q], fx = fxResposta(q, r, ctx); if (r.custo) pagar(q, C[r.id]);   // a armadilha já foi paga ao ser colocada
        if (r.k === 'resposta') P.mao.splice(P.mao.findIndex(c => c.uid === r.uid), 1); else { P.tras[P.tras.findIndex(s => s && s.uid === r.uid)] = null; ctx.armou = true; }
        reg(`${quem(q)} responde com ${r.nome}.`); ev({ t: 'usa', p: q, nome: r.nome, mira: mira(r), guarda: ctx.tipo === 'ataque' && q !== p ? { id: r.id, slot: ctx.alvo ? ctx.alvo.slot : 'jogador' } : null });   // mira e guarda: só para a animação
        if (r.id === CLONE_FRENTE) yield* sacrificarClone(q, null, ctx);
        const q0 = q;
        pilha.push(function* () { const valia = ctx.tipo === 'ataque' && !ctx.cancelado; yield* fx(); P.cemiterio.push(r.id); if (valia && ctx.cancelado) ev({ t: 'cancela', p: q0, id: r.id, nome: r.nome, guarda: ctx.alvo ? ctx.alvo.slot : 'jogador', de: ctx.att.slot }); });   // cancela: só para a animação
      }
      ctx.txt = `${quem(q)} respondeu com ${r.nome}`;
      if (q === p) atacanteOuvido = true;
      q = 1 - q;
    }
    while (pilha.length) { yield* pilha.pop()(); yield* limpar(); verificar(); }
    for (const f of ctx.depois) { f(); yield* limpar(); verificar(); }   // Selo de Exaustão: depois que a ativa resolve
    yield* rodarFila();
    G.ctx = ant;
  }
  const nada = function* () {};

  function* executar(p, op) {
    const P = G.j[p];
    if (op.k === 'moeda') { P.moeda = false; P.ch++; reg(`${quem(p)} usa a moeda de Chakra.`); return; }
    if (op.k === 'tirar') {
      const n = achar(op.uid), s = P.tras.findIndex(x => x && x.uid === op.peso);
      P.tras[s] = null; P.cemiterio.push(PESOS);
      if (n.par && !n.parPropria) n.par = 0;   // a paralisia do 5º portão do Lee fica
      despertar(n); n.atkTurno += 2; reg(`${nome(n)} tira os Pesos de Treino e ganha +2 ATK neste turno.`); return;
    }
    if (op.k === 'ativa') { const n = achar(op.uid), fx = yield* pagarAtiva(p, op); yield* cadeia(p, fx, { tipo: 'ativa', ativa: n, txt: `${quem(p)} usa ${op.nome}` }); return; }
    const i = P.mao.findIndex(c => c.uid === op.uid), carta = P.mao[i], f = face(p, carta);
    P.mao.splice(i, 1);
    if (op.k === 'colocar') { P.ch -= f.custo; P.tras[livresTras(p)[0]] = { uid: carta.uid, id: carta.id, virada: true, turno: G.turno }; reg(`${quem(p)} coloca uma carta virada para baixo.`); return; }
    pagar(p, f);
    if (f.custo - (f.mais || 0) >= 7) { const r = temNinja(p, RASA); if (r) enfileirar(p, 0, r.ordem, function* () { reg(`Tesouro da Vila: ${quem(p)} compra 1 carta.`); comprar(p); }); }
    ev({ t: 'usa', p, nome: f.nome });
    if (f.categoria === 'personagem') { reg(`${quem(p)} invoca ${f.nome}.`); const n = entrar(p, carta.id, op.slot); yield* cadeia(p, nada, { tipo: 'invocar', quem: n, txt: `${quem(p)} invoca ${f.nome}` }); return; }
    reg(`${quem(p)} joga ${f.nome}.`);
    if (f.categoria === 'tecnica') {
      const k = ++P.tecnicas === 1 && !f.assinatura && f.subtipo !== 'transformacao' && temNinja(1 - p, COPIA);
      if (k) enfileirar(1 - p, 0, k.ordem, function* () {
        const O = G.j[1 - p]; if (O.mao.length >= 10) { reg(`Mil Jutsus: mão cheia, a cópia de ${f.nome} se perde.`); return; }
        O.mao.push({ uid: ++uid, id: carta.id, copia: true }); reg(`Mil Jutsus: ${quem(1 - p)} copia ${f.nome}.`);
      });
      const oferta = tecDe(f).sacrifica ? achar(op.alvo) : null;
      if (oferta) yield* sacrificar(p, oferta);
      if (tecDe(f).clone) yield* sacrificarClone(p, op.alvo);
      const mira = tecDe(f).escolhe ? yield* tecDe(f).escolhe(p, op.alvo) : null;
      const ja = tecDe(f).divide ? yield* dividir(p, op.alvo, tecDe(f).divide) : null, em = ja ? [...new Set(ja)].map(u => nome(achar(u))).join(', ') : oferta ? nome(oferta) : op.alvo ? nome(achar(op.alvo)) : '';
      yield* cadeia(p, function* () {
        const a = op.alvo ? achar(op.alvo) : null, falhou = ja ? !ja.some(achar) : op.alvo && !oferta && !a;
        if (falhou) reg(`${f.nome} perde o alvo.`); else yield* tecDe(f).fx(p, a, ja, mira);
        if (f.assinatura) { P.deck.push(carta); embaralhar(P.deck); } else if (!f.copia) P.cemiterio.push(carta.id);
        const s = temNinja(p, SASUKE);
        if (s && !falhou) { const v = f.caracteristicas.some(c => c === 'Katon' || c === 'Raiton') ? 2 : 1; enfileirar(p, 0, s.ordem, function* () { reg(`Hōsenka: ${v} de dano ao jogador.`); danoJogador(1 - p, v, { p, slot: s.slot, por: 'hosenka' }); }); }
      }, { tipo: 'tecnica', prop: op.prop, valor: op.valor, alvos: [...new Set(ja || [op.alvo])].map(achar).filter(Boolean), txt: `${quem(p)} joga ${f.nome}${em ? ' em ' + em : ''}` });
      return;
    }
    if (f.categoria === 'suporte') {
      P.tras[livresTras(p)[0]] = { uid: carta.uid, id: carta.id, ligado: op.alvo || null };
      const a = op.alvo && achar(op.alvo); if (a) { a.hp += (equipaDe(carta.id) || {}).hp || 0; auras(); }
      if (a && carta.id === OLHO) { ganharOlho(a); const x = yield* escolher(p, ninjas(1 - p), 'par', 'Olho de Shisui: um ninja adversário não ataca no próximo turno dele'); if (x) { x.descansa = G.j[x.dono].turnos + 1; reg(`Kotoamatsukami prende ${nome(x)}.`); } }
    }
    else { if (P.campo) P.cemiterio.push(P.campo.id); P.campo = { uid: carta.uid, id: carta.id }; auras(); }
    if (blocosDe(carta.id, 'usar').length) yield* rodarBlocos(p, op.alvo ? achar(op.alvo) : null, carta.id, 'usar');
    yield* cadeia(p, nada, { tipo: f.categoria, carta: { p, uid: carta.uid }, txt: `${quem(p)} joga ${f.nome}` });
  }

  // ---------- combate ----------
  function* atacar(p, op) {
    const att = achar(op.uid), O = G.j[1 - p]; let alvo = op.alvo === 'jogador' ? null : achar(op.alvo);
    let salto = null;                                    // só para a animação: o espaço em que o Minato aparece
    if (alvo) { if (raio(att, alvo)) salto = alvo.slot; }
    else if (!ninjas(1 - p).every(escondido)) { salto = vaga(1 - p); gastarMarca(1 - p, salto); reg('Hiraishin: Minato aparece no espaço vazio.'); }
    const primeiro = !att.ataques++;                     // Sobrepujar e Nunchaku: ataque cancelado também conta
    att.atqs++; const segundo = !G.atacantes.has(att.uid) && G.atacantes.size === 1; G.atacantes.add(att.uid);
    const txt = `${nome(att)} ataca ${alvo ? nome(alvo) : quem(1 - p)}`;
    reg(txt + '.'); ev({ t: 'ataque', p, slot: att.slot, alvo: alvo ? alvo.slot : 'jogador', salto });
    if (att.id === NARUTO && att.caudas >= 4) { danoJogador(p, 1, { p, slot: att.slot, por: 'cauda' }); verificar(); }
    const ctx = { tipo: 'ataque', att, alvo, segundo, cancelado: false, bonus: new Map(), protegidos: new Set(), antes: [], escudo: false, salto, txt };
    if (alvo && !O.escudoUsado && temNinja(1 - p, GAARA)) { O.escudoUsado = true; ctx.escudo = true; }
    if (escondido(att)) {                                // só quem enxerga pode bloquear; sem bloqueio, o alvo não revida
      const l = ninjas(1 - p).filter(x => x !== alvo && enxerga(x) && !x.par && !x.ilusao); ctx.furtivo = true;
      if (l.length) { const r = yield pedir(1 - p, 'escolha', l.map(x => ({ k: 'alvo', alvo: x.uid, txt: `Bloquear com ${rotulo(x)}` })).concat({ k: 'passar', txt: 'Não bloquear' }), `Ataque camuflado: ${txt}`, { prop: 'bloquear', att: att.uid, alvo: alvo ? alvo.uid : null }); if (r.k !== 'passar') { ctx.alvo = alvo = achar(r.alvo); ctx.furtivo = false; reg(`${nome(alvo)} bloqueia.`); } }
    }
    att.revelado = true;
    for (let i = kw(att, 'desgaste'); i > 0 && O.deck.length; i--) { const c = O.deck.pop(); O.cemiterio.push(c.id); reg(`Desgaste: ${quem(1 - p)} descarta ${C[c.id].nome}.`); }
    if (blocosDe(att.id, 'atacar').length && age(att)) { yield* rodarBlocos(p, att, att.id, 'atacar', { outro: alvo }); yield* rodarFila(); }
    yield* cadeia(p, nada, ctx); alvo = ctx.alvo;            // a Marionete Escudo pode trocar o alvo
    const vale = () => !ctx.cancelado && emCampo(att) && (!alvo || emCampo(alvo));
    const perdeu = () => { reg('O ataque se perde.'); ev({ t: 'perdido', p, slot: att.slot }); };
    if (!vale()) { perdeu(); return; }
    if (ctx.antes.length) { while (ctx.antes.length) ctx.antes.pop()(); yield* rodarFila(); if (!vale()) { perdeu(); return; } }
    if (M.antesDoGolpe) {                                    // as respostas já resolveram e o golpe vem agora: a tela guarda este momento, com o ATK que cada um vai usar
      const mais = new Map(); [att, alvo].forEach(n => { const v = n && (ctx.bonus.get(n.uid) || 0) + (n === att && alvo ? noGolpe(att, alvo) : 0); if (v) mais.set(n.uid, v); });
      M.antesDoGolpe({ armou: !!ctx.armou, mais });
    }
    yield* golpear(att, alvo, ctx, primeiro);
  }
  // O combate em si, depois das respostas. puxado: Banshō Ten'in, que não conta como ataque (sem Golpe em Área, Genjutsu nem Sobrepujar).
  const noGolpe = (att, alvo) => presa(att, alvo) + (att.id === KAKASHI && age(att) && alvo.hp < maxHp(alvo) ? 1 : 0);   // ATK a mais que só existe contra este alvo
  function* golpear(att, alvo, ctx, primeiro) {
    const p = att.dono, O = G.j[1 - p];
    ev({ t: 'impacto', p, slot: att.slot, alvo: alvo ? alvo.slot : 'jogador', escudo: ctx.escudo, puxado: !!ctx.puxado, salto: ctx.puxado ? null : !alvo ? ctx.salto : raio(att, alvo) ? alvo.slot : null });   // escudo, puxado e salto: só para a animação
    const forca = n => atk(n) + (ctx.bonus.get(n.uid) || 0);
    if (!alvo) { danoJogador(1 - p, forca(att)); if (forca(att) > 0) { marDePapel(att); filaB(att, 'ferir'); } yield* rodarFila(); return; }

    const a = forca(att) + noGolpe(att, alvo);
    const gen = ctx.puxado ? 0 : kw(att, 'genjutsu'), ilude = gen > 0 && def(alvo).custo <= gen;
    const rapido = !ctx.puxado && raio(att, alvo), casa = alvo.slot;
    let v = rapido || ilude || alvo.ilusao || ctx.furtivo ? 0 : forca(alvo);
    if (rapido && !ilude && !alvo.ilusao && forca(alvo) > 0) reg(`Relâmpago Amarelo: ${nome(alvo)} não revida.`);
    if ((ilude || alvo.ilusao) && forca(alvo) > 0) {        // só o aviso: a regra está na linha de cima
      reg(ilude ? `Genjutsu: ${nome(alvo)} não revida.` : `Em ilusão, ${nome(alvo)} não revida.`);
      ev({ t: 'calado', p: 1 - p, slot: alvo.slot, gen: ilude });
    }
    const area = ctx.puxado ? 0 : kw(att, 'golpe_em_area'), viz = area ? [alvo.slot - 1, alvo.slot + 1].map(s => O.frente[s]).filter(Boolean) : [];
    const redA = att.leitura ? [2] : [], redV = [];
    if (alvo.leitura) redV.push(2); if (ctx.escudo) redV.push(2);
    if (ctx.protegidos.has(att.uid)) redA.push(3); if (ctx.protegidos.has(alvo.uid)) redV.push(3);
    att.leitura = alvo.leitura = false;
    const parA = kw(att, 'paralisia'), parV = kw(alvo, 'paralisia'), hpAntes = alvo.hp, sobra = !ctx.puxado && sobrepuja(att, primeiro), nunchakus = primeiro ? tem(att, NUNCHAKU) : 0;
    const cala = (n, f) => n.id === NEJI && age(n) && f > 0, calaA = cala(att, a), calaV = cala(alvo, v);
    const feito = dano(alvo, a, { por: att, modo: 'combate', red: redV });
    yield* cloneFalso(alvo, ctx);
    // O defensor só revida se sobreviver ao golpe. O 1 do Escudo de Areia é efeito: fere o atacante mesmo assim, e aí ninguém o derrotou.
    const revida = alvo.hp > 0 || ctx.contra === alvo.uid, fere = ctx.escudo ? 1 : 0;
    if (!revida && v > 0) reg(`${nome(alvo)} cai e não revida.`);
    const volta = revida ? dano(att, v + fere, { por: alvo, modo: 'combate', red: redA }) : (dano(att, fere, { modo: 'efeito', red: redA }), 0);
    yield* cloneFalso(att, ctx);
    if (feito) { marDePapel(att); filaB(att, 'ferir', { outro: alvo }); filaB(alvo, 'sofrer', { outro: att }); } if (volta) { marDePapel(alvo); filaB(alvo, 'ferir', { outro: att }); filaB(att, 'sofrer', { outro: alvo }); }
    viz.forEach(n => dano(n, area, { por: att, modo: 'area' }));
    if (sobra && feito > hpAntes) { reg(`Sobrepujar: ${feito - hpAntes} de dano passa para ${quem(1 - p)}.`); danoJogador(1 - p, feito - hpAntes, { p: 1 - p, slot: alvo.slot, por: 'sobrepujar' }); }
    if (nunchakus && [alvo, ...viz].some(n => n.hp <= 0)) { reg(`Nunchaku: ${quem(1 - p)} perde ${nunchakus} de vida.`); danoJogador(1 - p, nunchakus, { p, slot: att.slot, por: 'nunchaku' }); }
    // Névoa Venenosa: vale para qualquer ninja do dono do Hanzō, atacando ou revidando. A Hiruko envenena sozinha.
    const toxico = n => (n.id === HIRUKO && age(n)) || temNinja(n.dono, HANZO);
    if (feito && (toxico(att) || (att.id === TORUNE && age(att)))) envenenar(alvo);
    if (volta && toxico(alvo)) envenenar(att);
    if (calaA && feito && alvo.hp > 0) calarPalavras(alvo);
    if (calaV && volta && att.hp > 0) calarPalavras(att);
    if (parA && feito && alvo.hp > 0) paralisar(alvo, 1, p);
    if (parV && volta && att.hp > 0) paralisar(att, 1, 1 - p);
    if (ilude && alvo.hp > 0) iludir(alvo, p);
    yield* limpar();
    if (rapido && !emCampo(alvo)) { gastarMarca(1 - p, casa); if (emCampo(att)) { att.atqs--; ev({ t: 'salto', p, slot: att.slot }); reg('Relâmpago Amarelo: Minato pode atacar de novo.'); } }
    for (const n of [att, alvo]) if (n.id === LEE && emCampo(n) && age(n) && n.crescimento < 3) enfileirar(n.dono, 0, n.ordem, function* () { if (emCampo(n)) { n.crescimento++; n.atkB++; reg('Rock Lee sobrevive e ganha +1 ATK.'); } });
    yield* rodarFila();
  }

  // Clone Falso: na hora em que o ninja cairia em combate, o dono escolhe se gasta a armadilha. Ele sobrevive com 1 de HP.
  function* cloneFalso(n, ctx) {
    const P = G.j[n.dono], s = n.hp <= 0 && emCampo(n) && P.tras.find(x => x && x.id === CLONE_FALSO && x.virada && x.turno !== G.turno); if (!s) return;
    const r = yield pedir(n.dono, 'resposta', [{ k: 'armadilha', uid: s.uid, id: s.id, custo: 0, nome: C[s.id].nome, alvo: n.uid, txt: `${C[s.id].nome}: ${nome(n)} fica com 1 de HP` }, { k: 'passar', txt: 'Não responder' }], `${nome(n)} seria derrotado`, { ctx });
    if (r.k === 'passar') return;
    P.tras[P.tras.indexOf(s)] = null; P.cemiterio.push(s.id); n.hp = 1; n.golpe = null;
    reg(`${quem(n.dono)} responde com ${r.nome}: ${nome(n)} fica com 1 de HP.`); ev({ t: 'usa', p: n.dono, nome: r.nome });
    if (n.id === NARUTO && age(n)) enfileirar(n.dono, 0, n.ordem, function* () { if (emCampo(n)) ganharCauda(n, false); });
  }

  // ---------- turno ----------
  function* principal(p, primeira) {
    G.fase = primeira ? 'principal1' : 'principal2';
    for (;;) {
      const op = yield pedir(p, 'acao', opsPrincipal(p, primeira), 'Sua fase principal');
      if (op.k === 'encerrar') return false;
      if (op.k === 'batalha') return true;
      yield* executar(p, op); yield* rodarFila();
    }
  }
  function* batalha(p) {
    G.fase = 'batalha'; G.batalha2 = false;
    for (;;) {
      for (;;) {
        const op = yield pedir(p, 'acao', opsBatalha(p).concat(opsAtiva(p), opsTirar(p), opMoeda(p), [{ k: 'fimBatalha', txt: 'Terminar Batalha' }]), G.batalha2 ? 'Segunda Batalha' : 'Batalha');
        if (op.k === 'fimBatalha') break;
        if (op.k === 'atacar') yield* atacar(p, op); else { yield* executar(p, op); yield* rodarFila(); }
      }
      if (!G.mobilizar || G.mobUsado) break;
      G.mobUsado = true; G.batalha2 = true; ninjas(p).forEach(n => { n.atqs = 0; });
      reg('Mobilizar: começa a segunda Batalha.'); ev({ t: 'mobilizar', p });
    }
    G.batalha2 = false;
  }
  function* turno(p) {
    const P = G.j[p];
    quantosB = 0; G.esgotado = false; G.ativo = p; G.turno++; P.turnos++; G.fase = 'inicio';
    G.atacantes = new Set(); G.mobilizar = G.mobUsado = false;
    G.j.forEach(x => { x.escudoUsado = x.itachiUsado = x.cloneCaiu = x.nadaSePerde = false; x.tecnicas = 0; x.livro = x.destilou = false; });
    todos().forEach(n => { n.ritual = 0; if (n.dono === p) n.circulo = null; });
    if (P.turnos > 1) P.maxCh = Math.min(10, P.maxCh + 1);
    const guarda = Math.min(P.ch, RESERVA - P.reserva); P.reserva += guarda;
    P.ch = Math.max(0, P.maxCh + P.bonusCh - (P.dreno || 0)); P.bonusCh = P.dreno = 0;
    reg(`— Turno ${G.turno}: ${quem(p)} —`); ev({ t: 'turno', p });
    if (guarda) reg(`${quem(p)} guarda ${guarda} de Chakra na reserva.`);
    for (const n of ninjas(p)) {
      n.enjoo = n.revelado = false; n.atqs = n.ataques = 0;
      enfileirar(p, 0, n.ordem, function* () {
        if (!emCampo(n)) return;
        const rg = kw(n, 'regeneracao'); if (rg) curar(n, rg);
        if (n.id === MESTRE && age(n)) esconderSelos(1 - p, 1, { p, slot: n.slot });
        if (n.id === NARUTO && n.caudas >= 6 && age(n)) n.barreira = true;
        if (n.veneno) { reg(`O veneno fere ${nome(n)}.`); dano(n, 1, { modo: 'veneno' }); if (n.hp <= 0) return; }
        if (n.amaterasu) { reg(`Amaterasu queima ${nome(n)}.`); dano(n, 1, { modo: 'tecnica' }); }
      });
    }
    jinchurikis(p).forEach(n => enfileirar(p, 0, n.ordem, function* () {
      if (!emCampo(n) || !n.selado) return;
      n.selado.furia++; ev({ t: 'furia', p, slot: n.slot, v: n.selado.furia }); reg(`A Fúria em ${nome(n)} sobe para ${n.selado.furia}.`);
      if (n.selado.furia >= FURIA) { reg(`O selo de ${nome(n)} se rompe!`); soltarPreso(n, false, true); n.eraJinchuriki = false; }
    }));
    if (comBlocos) { ninjas(p).forEach(n => filaB(n, 'inicio')); filaMesaB(p, 'inicio'); }
    const caidos = P.caidos, nagato = ninjas(p).find(n => n.id === NAGATO); P.caidos = [];
    if (nagato) enfileirar(p, 0, nagato.ordem, function* () { if (emCampo(nagato) && age(nagato)) yield* rinneTensei(p, caidos); });
    ninjas(p).filter(n => n.id === PAIN).forEach(n => enfileirar(p, 0, n.ordem, function* () { if (emCampo(n) && age(n)) yield* novoCaminho(p); }));
    P.tras.forEach(s => { if (s && s.id === FORMULA) enfileirar(p, 1, s.uid, function* () { yield* marcar(p, 1); }); });
    P.tras.forEach(s => { if (s && s.id === PERGAMINHO_MARIO) enfileirar(p, 1, s.uid, function* () { if (!marionetes(p).length) criar(p, MARIONETE, 1); }); });
    yield* rodarFila();
    if (!(P.turnos === 1 && p === G.primeiro)) { comprar(p); verificar(); }
    if (yield* principal(p, true)) { yield* batalha(p); yield* principal(p, false); }

    G.fase = 'fim';
    if (comBlocos) { ninjas(p).forEach(n => filaB(n, 'fim')); filaMesaB(p, 'fim'); }
    for (const n of ninjas(p)) {
      if (n.tsuku) enfileirar(p, 0, n.ordem, function* () { const k = n.tsuku; n.tsuku = null; if (emCampo(n)) { reg(`Tsukuyomi fere ${nome(n)}.`); dano(n, 2, { por: k, modo: 'habilidade' }); } });
      if (n.id === SACERDOTE) enfileirar(p, 0, n.ordem, function* () { if (emCampo(n) && age(n)) yield* dorAliada(p, n); });
      if (n.lotus) enfileirar(p, 0, n.ordem, function* () { n.lotus = false; if (emCampo(n)) { reg('A Lótus Primária cobra seu preço.'); dano(n, 2, { modo: 'efeito' }); } });
      if (n.id === GAI && n.portoes === 8) enfileirar(p, 0, n.ordem, function* () { if (emCampo(n)) { reg('Noite Gai cobra a vida de Maito Gai.'); n.hp = 0; n.golpe = {}; } });
      if (n.portoes === 5) enfileirar(p, 0, n.ordem, function* () { if (!emCampo(n)) return; n.atkB -= n.atkPortoes; n.atkPortoes = 0; n.portoes = 0; n.hp = Math.min(n.hp, 1); reg('Os portões de Rock Lee se fecham.'); paralisar(n, 2, p); });
    }
    if (P.campo && P.campo.id === VILA_AREIA) enfileirar(p, 2, 0, function* () { ninjas(p).filter(n => kw(n, 'guardiao')).forEach(n => curar(n, 1)); });
    yield* rodarFila();
    ninjas(p).forEach(n => {
      if (n.par) n.par--; if (n.ilusao && !--n.ilusao) n.ilusaoFirme = false; if (n.semPalavras) n.semPalavras--;
      const fim = n.copias.filter(c => c.ate <= P.turnos); if (fim.some(c => c.id === 'barreira')) n.barreira = false;
      n.copias = n.copias.filter(c => c.ate > P.turnos);
    });
    P.semInvocar = false; P.mao = P.mao.filter(c => !c.copia);                 // a cópia dos Mil Jutsus dura até aqui
    todos().forEach(n => { n.duplo = n.leitura = n.casulo = n.furaBarreira = n.semGuarda = false; n.atkTurno = 0; });
  }

  function* partida() {
    try {
      for (const p of [0, 1]) {
        const e = cfg.decks[p], d = typeof e === 'string' ? D.decks.find(x => x.id === e) : e, deck = [];   // pronto (id) ou próprio (objeto)
        d.cartas.forEach(([id, q]) => { for (let i = 0; i < q; i++) deck.push({ uid: ++uid, id }); });
        G.j.push({ nome: cfg.nomes[p], deckId: d.id, vida: 20, maxCh: 1, ch: 0, bonusCh: 0, reserva: 0, deck: embaralhar(deck), mao: [], frente: [null, null, null, null, null], marcas: [false, false, false, false, false], tras: [null, null, null, null, null], campo: null, cemiterio: [], caidos: [], fadiga: 0, moeda: false, gedo: 0, memNaruto: null, caminhos: [], caminhosCaidos: [], turnos: 0, escudoUsado: false, itachiUsado: false, clones: 0, cloneCaiu: false, nadaSePerde: false, livro: false, destilou: false, tecnicas: 0, tempo: TEMPO.max });
      }
      G.primeiro = G.ativo = rnd() < 0.5 ? 0 : 1;
      const seg = 1 - G.primeiro;
      for (let i = 0; i < 5; i++) comprar(G.primeiro);
      for (let i = 0; i < 6; i++) comprar(seg);
      G.j[seg].moeda = true; G.fase = 'mulligan';
      for (const p of [0, 1]) {
        const us = yield pedir(p, 'mulligan', [], 'Escolha as cartas que quer trocar'), P = G.j[p];
        const fora = P.mao.filter(c => us.includes(c.uid));
        P.mao = P.mao.filter(c => !us.includes(c.uid)); P.deck.push(...fora); embaralhar(P.deck);
        fora.forEach(() => comprar(p));
        reg(`${quem(p)} troca ${fora.length} carta${fora.length === 1 ? '' : 's'}.`);
      }
      for (let p = G.primeiro; ; p = 1 - p) yield* turno(p);
    } catch (e) { if (!(e instanceof Fim)) throw e; G.fase = 'acabou'; }
  }

  const it = partida();
  // Tempo esgotado: a opção que faz o turno andar. Numa escolha obrigatória, vale a primeira.
  const SEGUE = ['encerrar', 'fimBatalha', 'passar'];
  const padrao = q => q.tipo === 'mulligan' ? [] : q.ops.find(o => SEGUE.includes(o.k)) || q.ops[0];
  function estourar(q) {
    if (q.tipo === 'mulligan') { reg(`${quem(q.j)} não trocou a mão a tempo.`); ev({ t: 'tempo', p: q.j }); return; }
    const P = G.j[q.j], era = P.tempo; P.tempo = Math.max(TEMPO.min, P.tempo - TEMPO.passo);
    if (q.j === G.ativo) G.esgotado = true;             // no próprio turno, o resto dele é pulado
    reg(`Tempo esgotado: ${quem(q.j)} ${q.j === G.ativo ? 'perde a vez' : 'fica sem responder'}${P.tempo < era ? ` e passa a ter ${P.tempo} segundos por jogada` : ''}.`);
    ev({ t: 'tempo', p: q.j });
  }
  /* Sem nada a fazer: o índice da opção que leva o turno adiante, ou -1 se ainda há escolha. Só consulta; quem responde é a tela.
   * A moeda de Chakra sozinha não conta como ação, a não ser que o +1 permita jogar algo. */
  function semAcao() {
    const q = M.pedido; if (!q || q.tipo !== 'acao') return -1;
    const p = q.j, P = G.j[p], luta = G.fase === 'batalha', anda = ['encerrar', 'batalha', 'fimBatalha', 'moeda'], nada = l => l.every(o => anda.includes(o.k));
    if (!nada(q.ops) || (G.fase === 'principal1' && opsBatalha(p).length)) return -1;
    if (P.moeda) { P.ch++; try { if (!nada(luta ? opsAtiva(p) : opsPrincipal(p, false))) return -1; } finally { P.ch--; } }
    return q.ops.findIndex(o => o.k === (luta ? 'fimBatalha' : 'encerrar'));
  }
  const M = {
    G, pedido: null, respostas: [], antesDoGolpe: null,
    // resposta: índice da opção; no mulligan, lista de uids; com o tempo esgotado, 't'
    responder(r) {
      const q = M.pedido;
      if (!q) throw new Error('A partida acabou');
      let v;
      if (r === 't') { v = padrao(q); estourar(q); }
      else if (q.tipo === 'mulligan') { if (!Array.isArray(r) || r.some(u => !G.j[q.j].mao.some(c => c.uid === u))) throw new Error('Troca inválida'); v = r; }
      else { v = q.ops[r]; if (!v) throw new Error('Opção inválida: ' + r); }
      if (r !== 't') G.j[q.j].tempo = Math.min(TEMPO.max, G.j[q.j].tempo + TEMPO.passo);
      M.respostas.push(r); M.pedido = it.next(v).value || null;
      while (M.pedido && G.esgotado && M.pedido.j === G.ativo) M.pedido = it.next(padrao(M.pedido)).value || null;
    },
    desistir(p) { if (!G.fim) { G.fim = { vencedor: 1 - p, motivo: `${quem(p)} desistiu` }; G.fase = 'acabou'; M.pedido = null; } },
    // consultas para a tela, o computador e os testes
    semAcao, atk, maxHp, kw, face, faltaElemento, podePagar, daReserva, custoAtiva, marionetes, copiaveis, sobrepuja, podeAtacar, podeVoltar, presa, raio, marcado, escondido, enxerga, izanagi, raizes, ninjas, achar, def, efetivo, age, custoSacrificio, custoSelo, recipientes, jinchurikis, forcaRomper, selosNoDeck, blocosDe, alvosB, podeB,
    teste: { atualizar() { M.pedido.ops = opsPrincipal(M.pedido.j, G.fase === 'principal1'); }, entrar, limparMortos, comprar, dano, paralisar, iludir, esconderSelos, devolver, acorrentar, prender },
  };
  M.pedido = it.next().value || null;
  return M;
}

raiz.MOTOR = { TEMPO, pede, criarPartida, C, D, PALAVRAS, SELOS_PERTO };
})(typeof window !== 'undefined' ? window : globalThis);
