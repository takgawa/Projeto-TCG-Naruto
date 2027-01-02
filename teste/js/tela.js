/* Tela do jogo. Lê o estado do motor e manda de volta só o índice da opção escolhida. */
(function () {
'use strict';
const { criarPartida, C, D } = MOTOR, $ = s => document.querySelector(s);
const KANJI = { 'rin-nohara': '癒', 'obito-uchiha': '帯', 'kakashi-hatake-jonin': '雷', 'formacao-do-hiraishin': '陣', 'kunai-de-tres-pontas': '標', 'segundo-passo': '弐', 'barreira-de-espaco-tempo': '界', 'formula-do-hiraishin': '式', 'kushina-uzumaki': '縛', 'mensageira-de-uzushio': '伝', 'ninja-de-uzushio': '渦', 'sacerdotisa-do-redemoinho': '巫', 'mito-uzumaki': '器', 'correntes-seladoras': '繋', 'romper-o-selo': '破', 'heranca-da-kyubi': '継', 'oito-trigramas': '卦', 'danzo-shimura': '蔵', 'shin-raiz': '信', 'anbu-de-konoha': '暗', 'sai-raiz': '墨', 'fuu-yamanaka': '念', 'agente-da-raiz': '根', 'tsuchinoto': '己', 'capitao-anbu': '隊', 'torune': '虫', 'olho-de-shisui': '瞳', 'fera-de-tinta': '獅', 'neutra-desarmar-armadilhas': '解', 'neutra-reconhecimento': '偵', 'neutra-pedido-de-reforcos': '援', 'neutra-algemas-de-chakra': '枷', 'neutra-clone-falso': '偽', 'neutra-rede-de-captura': '網', 'neutra-contragolpe': '返', 'neutra-quebra-armas': '砕', 'neutra-chuva-de-kunais': '降', 'neutra-correntes-de-aco': '鎖', 'neutra-ultima-defesa': '守', 'neutra-selo-protetor': '護', 'neutra-selo-de-exaustao': '疲', 'neutra-selo-de-gravidade': '重', 'neutra-sabotagem': '壊', 'neutra-brecha-na-defesa': '隙', 'pain': '痛', 'yahiko': '弥', 'rei-do-inferno': '閻', 'chamado-dos': '召', 'caminho-animal': '畜', 'caminho-asura': '修', 'caminho-preta': '餓', 'caminho-humano': '人', 'caminho-naraka': '獄', 'nagato': '輪', 'medica-de': '癒', 'vinculo-da': '絆', 'tesoureiro': '銭', 'devoto-de': '徒', 'sacerdote-de': '司', 'oracao-a': '祈', 'salamandra-filhote': '蠑', 'salamandra-ancia': '竜', 'chuva-de-agulhas': '針', 'cao-de-varias': '犬', 'ficha-cao': '牙', 'ibuse': '毒', 'chiyo': '蘇', 'yukata': '花', 'ebizo': '翁', 'troca-de-vida': '命', 'pergaminho-de-marionetes': '巻', 'kankuro': '傀', 'karasu': '烏', 'kuroari': '蟻', 'sanshouo': '魚', 'mecanismo-oculto': '仕', 'neutra-kunai': '苦', 'sasori': '蠍', 'marionetista-de': '糸', 'pai-e-mae': '親', 'mestre-marionetista': '操', 'hiruko': '甲', 'marionete-escudo': '盾', 'terceiro-kazekage': '鉄', 'temari-jonin': '扇', 'temari-genin': '扇', 'kamatari': '鎌', 'baki-jonin': '刃', 'reto-primeiro': '初', 'grande-rajada': '風', 'redemoinho-cortante': '渦', 'konan-jovem': '折', 'konan': '紙', 'mestre-dos-selos': '印', 'shuriken-de-papel': '紙', 'desfazer-em': '散', 'kakuzu': '心', 'hidan': '儀', 'amegakure': '雨', 'envenenador': '毒', 'protetor-da': '傘', 'recrutador': '誘', 'cacador-de': '賞', 'guarda-costas': '盾', 'zetsu': '根', 'destilador': '瓶', 'hanzo': '霧', 'campo-de-selos': '符', 'pacto-de': '血', 'livro-de': '帳', 'pele-de-ferro': '鉄', 'nunchaku': '棍', 'bandagens': '帯', 'pesos-de': '重', 'substituicao': '替', 'neji': '柔', 'tenten': '具', 'maito-gai': '猛', 'furacao': '旋', 'modo-sabio': '仙', 'fukasaku': '蛙', 'treino-de-clones': '分', 'ino-yamanaka': '花', 'shisui': '瞬', 'visao-do': '獄', 'hashirama': '木', 'kurama': '九', 'po-de-ouro': '粉', 'matsuri': '祭', 'minato-namikaze': '閃', 'rock-lee': '蓮', 'naruto-uzumaki-jin': '狐', 'naruto-uzumaki-genin': '影', 'clone-das': '影', 'clone-na-frente': '盾', 'clone-explosivo': '爆', 'esferas-de-vacuo': '空', 'ondas-de-vacuo': '波', 'sasuke': '雷', 'itachi-uchiha-akatsuki': '月', 'itachi-uchiha-renegado': '烏', 'gaara': '砂', 'rasa': '金', 'garimpeiro': '金', 'konohamaru': '孫', 'hayate': '剣', 'iwashi': '衛', 'genma': '針', 'raido': '刀', 'ficha-guarda': '兵', 'guarda-do-kaz': '衛', 'kiba': '牙', 'tsume': '爪', 'kakashi': '写', 'genin-da': '学', 'iruka': '師', 'kurenai': '幻', 'choji': '丸', 'choza': '棍', 'kotetsu': '門', 'matilha': '犬', 'sakura': '桜', 'gamakichi': '蛙', 'policial': '警', 'membro-do': '眼', 'fugaku': '長', 'marionete': '偶', 'maki': '布', 'yashamaru': '夜', 'sentinela': '壁', 'pakura': '灼', 'shamon': '紋', 'shukaku': '狸', 'golpe-surpresa': '襲', 'kunai-do': '苦', 'convocar': '召', 'grande-bola': '火', 'dragao': '龍', 'vila-da-folha': '葉', 'shuriken': '手', 'fio-com': '罠', 'jutsu-da-sombra': '縛', 'pergaminho': '巻', 'casulo': '繭', 'lamina': '風', 'vila-da-areia': '里', 'quatro-pilares': '結' };
const kanji = id => { if (C[id] && C[id].simbolo) return C[id].simbolo; const b = id.startsWith('vento-braco') ? '腕' : null; if (b) return b; const k = Object.keys(KANJI).find(x => id.includes(x)); return k ? KANJI[k] : '忍'; };
// Ilustrações de js/imagens.js; carta sem imagem continua com o kanji.
const IMG = new Set(window.IMAGENS || []), LARG = { ilus: '(orientation:landscape) 130px, min(18.2vw, 112px)', capa: '(min-width:700px) 200px, 45vw', retrato: '84px', grande: '(orientation:landscape) 300px, 82vw', mini: '(min-width:560px) 130px, 19vw' };
const fontes = id => [120, 240, 480].map(w => `imagens/${id}-${w}.webp ${w}w`).join(', ');
// Arte com o personagem longe: a versão --perto, recortada da mesma imagem, aparece em todo lugar menos na carta aberta.
const dePerto = id => IMG.has(id + '--perto') ? id + '--perto' : id;
// Carrega antes as artes dos dois decks, para não piscar a cada redesenho.
let prontas = [];
const preparar = decks => { if (!window.SO_EDITOR) FOLHA_ANIMADA.publicadas(new Set(decks.map(DECKS.achar).flatMap(d => d.cartas.map(([id]) => id)))); const ids = new Set(['ficha-guarda', 'ficha-clone-das-sombras', 'ficha-marionete', 'ficha-terceiro-kazekage', 'ficha-karasu', 'ficha-kuroari', 'ficha-sanshouo', 'ficha-ibuse', 'ficha-cao', 'ficha-caminho-animal', 'ficha-caminho-asura', 'ficha-caminho-preta', 'ficha-caminho-humano', 'ficha-caminho-naraka', 'ficha-fera-de-tinta']); decks.map(DECKS.achar).forEach(d => d.cartas.forEach(([id]) => ids.add(id).add(id + '--assinatura'))); if (window.HOLOGRAMAS) HOLOGRAMAS.carregar(ids); prontas = [...ids].filter(id => IMG.has(id)).map(dePerto).map(id => { const i = new Image(); i.sizes = LARG.ilus; i.srcset = fontes(id); return i; }); };
const daArte = id => (C[id] && C[id].de) || id;                 // a marionete humana usa a arte do ninja original
const daFace = (id, f) => f && f.assinatura && IMG.has(id + '--assinatura') ? id + '--assinatura' : id;
const arte = (id, cl, perto = cl !== 'grande') => { id = daArte(id); const e = window.EDICOES && EDICOES.arte(id, perto); if (e) return `<img class="${cl}" src="${e}" alt="" draggable="false" decoding="sync">`; if (!IMG.has(id)) return ''; const f = perto ? dePerto(id) : id; return `<img class="${cl}" sizes="${LARG[cl]}" srcset="${fontes(f)}" src="imagens/${f}-240.webp" alt="" draggable="false" decoding="sync">`; };
const cor = id => `var(--${C[id].pais === 'neutra' ? 'neutra' : C[id].pais})`;
const PC = { impeto: 'Ímpeto', guardiao: 'Guardião', genjutsu: 'Genjutsu', golpe_em_area: 'Área', paralisia: 'Paralisia', ataque_duplo: '2 ataques', sobrepujar: 'Sobrepuja', regeneracao: 'Regen.' };
const TIPO = { tecnica: 'Técnica', resposta: 'Resposta', armadilha: 'Armadilha', suporte: 'Suporte', campo: 'Campo' };

let config = null, M = null, eu = 0, sel = null, modo = null, fechado = null, lido = 0, relogio = null, trocas = [], anim = [], rede = null, assistindo = false, aviso = null, erroNet = '', ocupado = false, animando = false, arrasto = null, arrastou = false;
const NIVEIS = { facil: 'Fácil', normal: 'Normal', dificil: 'Difícil' }, guardado = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } };
const op = { nivel: NIVEIS[guardado('nivel')] ? guardado('nivel') : 'normal', deck: guardado('deck'), rival: 'sorte', codigo: (new URLSearchParams(location.search).get('sala') || '').toUpperCase().slice(0, 6) };

// ---------- menu ----------
function sairDaMesa() {
  PREPARO_.fechar(); REPLAY_.fechar(); M = null; animando = false; clearTimeout(relogio); semSeta(); semFantasma(); LEQUE.fechar(); $('#virar').hidden = true; aviso = null; CHAT.fechar(); $('#mesa').hidden = true; $('#mesa').innerHTML = ''; FX.limpar(); fecharCamada(); $('#menu').hidden = false;
}
function limpar() { if (rede) { rede.fechar(); rede = null; } sairDaMesa(); }
function menu() {
  if (window.SO_EDITOR) { editor(); return; } limpar();
  $('#menu').innerHTML = INICIO_.html();
}
// ---------- editor ao vivo ----------
/* Só na página separada, editor.html, que é este mesmo jogo com SO_EDITOR ligado: a tela inicial dela é o editor (js/editor.js). O beta não
 * tem caminho até ela nem baixa esses arquivos. No duelo de teste valem as edições da pessoa; emTeste guarda os dois decks. */
let emTeste = null, abrindo = false;
async function editor() {
  limpar(); emTeste = null; if (abrindo) return; if (window.EDITOR) EDITOR.sair();
  const topo = () => '<header class="edCab"><img src="imagens/inicio/logo.svg?v=1" alt="Duelo de Vilas" width="190" height="62"><h1>Editor</h1></header>';
  $('#menu').innerHTML = `<div class="ini">${topo()}<p role="status">Abrindo o editor…</p></div>`; abrindo = true;
  try {
    if (!window.EDITOR) for (const f of ['edicoes.js?v=2', 'recorte.js?v=1', 'editor.js?v=7']) await new Promise((ok, erro) => { const s = document.createElement('script'); s.src = 'js/' + f; s.onload = ok; s.onerror = () => { s.remove(); erro(new Error(f)); }; document.head.append(s); });
    if (!M && $('#menu .ini [role=status]')) await EDITOR.abrir({ topo, cartaHTML, cartao, arte, kanji, cor, menu, testar, apelido: FX.apelido, vestir: FX.vestir, termo });
  } catch (e) { console.warn('editor', e); if (!M && $('#menu .ini [role=status]')) $('#menu .ini [role=status]').textContent = 'Não consegui abrir o editor. Confira a internet e tente de novo.'; }
  finally { abrindo = false; }
}
function testar(meu, rival) {
  if (meu) emTeste = [meu, rival]; vendo = null; const a = new Uint32Array(1); crypto.getRandomValues(a);
  abrirMesa({ semente: a[0], decks: emTeste.slice() }, 0); seguir();
}
// ---------- tela inicial do aparelho ----------
let convite = null;                                            // o Chrome entrega o convite; no iPhone só dá pelo menu do Safari
const jaInstalado = () => navigator.standalone === true || ['fullscreen', 'standalone'].some(m => matchMedia(`(display-mode:${m})`).matches) && !document.fullscreenElement;
addEventListener('beforeinstallprompt', e => { e.preventDefault(); convite = e; });
addEventListener('appinstalled', () => { convite = null; if (!M && !rede) menu(); });
async function instalar() {
  if (convite) { const c = convite; convite = null; c.prompt(); await c.userChoice.catch(() => {}); return; }
  const apple = /iPhone|iPad|iPod/.test(navigator.userAgent) || navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1;
  const l = apple ? ['Abra esta página no <b>Safari</b>.', 'Toque em <b>Compartilhar</b> (o quadrado com a seta para cima).', 'Escolha <b>Adicionar à Tela de Início</b> e confirme.']
    : /Android/.test(navigator.userAgent) ? ['Abra esta página no <b>Chrome</b>.', 'Toque no menu de <b>três pontos</b>, no canto de cima.', 'Escolha <b>Adicionar à tela inicial</b> ou <b>Instalar app</b> e confirme.']
      : ['Abra esta página no <b>Chrome</b> ou no <b>Edge</b>.', 'Clique no ícone de <b>instalar</b>, no fim da barra de endereço.', 'Confirme. O jogo passa a abrir em janela própria.'];
  abrir(`<div class="instalar"><img src="imagens/icone-192.png" alt="" width="84" height="84"><h2>Colocar na tela inicial</h2></div><ol class="passosInst">${l.map(x => `<li>${x}</li>`).join('')}</ol><button class="bt forte" data-faz="fecharInst">Entendi</button>`);
}
const botaoEfeitos = () => `<button class="bt" data-faz="efeitos">${FX.ligado ? 'Reduzir efeitos' : 'Ligar todos os efeitos'}</button>`;
// Contra o computador também se escolhe o deck na preparação, logo antes da batalha.
function preparoPC(mesmo) {                                    // mesmo: na revanche, o deck que o computador acabou de usar
  menu(); const r = mesmo ? DECKS.achar(mesmo) : op.rival !== 'sorte' && DECKS.achar(op.rival);
  PREPARO_.abrir({ rival: DECKS.vale(r) ? r : null, nivel: NIVEIS[op.nivel].toLowerCase(), revanche: !!mesmo, confirmar() { vendo = null; comecar(mesmo); } });
}
function comecar(mesmo) {
  const nDe = id => { const d = DECKS.achar(id); return d.meu ? d : d.id; };
  const r = mesmo ? mesmo : op.rival === 'sorte' || !DECKS.vale(DECKS.achar(op.rival)) ? D.decks[Math.floor(Math.random() * D.decks.length)].id : nDe(op.rival);
  const a = new Uint32Array(1); crypto.getRandomValues(a);
  const cfg = { semente: a[0], decks: [nDe(op.deck), r] }; abrirMesa(cfg, 0); HISTORICO.acompanhar(M, cfg, 0, op.nivel); seguir();
}
function abrirMesa(cfg, lado, olha) {
  PREPARO_.fechar(); REPLAY_.fechar(); preparar(cfg.decks); novaMesa(Object.assign(cfg, olha ? {} : { nomes: lado ? ['Rival', 'Você'] : ['Você', 'Rival'] }), lado); assistindo = !!olha;
  $('#menu').hidden = true; $('#mesa').hidden = false; $('#camada').hidden = true; pedirParaVirar();
}
function novaMesa(cfg, lado) {
  config = cfg; M = criarPartida(cfg); M.antesDoGolpe = guardarMomento; momento = cena = null; assistindo = false; clearTimeout(relogio);
  animando = false; arrasto = null; semSeta(); semFantasma(); eu = lado; vendo = null; sel = modo = fechado = null; lido = 0; trocas = []; anim = []; FX.limpar();
}
// O CSS só mostra este aviso em celular na vertical; ao virar, ele some sozinho.
let ficarEmPe = false;
function pedirParaVirar() {
  const trava = document.documentElement.requestFullscreen && screen.orientation && screen.orientation.lock;   // iPhone não deixa a página girar a tela
  $('#virar').innerHTML = `<div class="celular" aria-hidden="true"></div><h2>Vire o celular</h2><p>Deitado, a mesa inteira cabe na tela, com as cartas da mão.</p>${trava ? '<button class="bt forte" data-faz="girar">Girar em tela cheia</button>' : '<p>Se a tela não girar, desligue o bloqueio de rotação do aparelho.</p>'}<button class="bt" data-faz="emPe">Continuar em pé</button>`;
  $('#virar').hidden = ficarEmPe;
}
async function girar() {
  try { if (!document.fullscreenElement) await document.documentElement.requestFullscreen(); await screen.orientation.lock('landscape'); }
  catch (e) { const p = $('#virar p'); if (p) p.textContent = 'Este navegador não deixou girar sozinho. Vire o aparelho e desligue o bloqueio de rotação.'; }
}

// ---------- online ----------
async function naRede(f) {
  if (ocupado) return; ocupado = true; erroNet = 'Conectando…'; menu();
  let s = null; try { s = await f(); erroNet = ''; } catch (e) { erroNet = e instanceof TypeError || /^rede/.test(e.message) ? 'Sem conexão com o servidor. Tente de novo.' : e.message; }
  ocupado = false; menu(); if (s) entrarSala(s);
}
function prepararSala() {
  const s = rede.codigo;
  PREPARO_.abrir({ rede: s, link: `${location.origin}${location.pathname}?sala=${s}`, nome: () => REDE.sou.nome, confirmar: id => rede.escolher(id), sentar: j => rede.sentar(j), levantar: () => rede.levantar(), chamar: t => rede.chamar(t) });
}
/* Do fim do duelo para a sala. Quem lutou continua no lugar; com quer, o rival fica sabendo que ele quer revanche. */
function voltarASala(quer) { REDE.acabou(false); sairDaMesa(); prepararSala(); scrollTo(0, 0); rede.voltar(quer); }
/* Vai embora da sala. No meio do próprio duelo, o lugar continua dele, para poder voltar. */
function sairDaSala() {
  if (!M || M.G.fim || assistindo) rede.levantar();
  REDE.saiu(); op.codigo = ''; history.replaceState(null, '', location.pathname); menu();
}
function entrarSala(s) {
  if (rede) { rede.fechar(); rede = null; }
  sairDaMesa(); history.replaceState(null, '', `?sala=${s.codigo}`);
  rede = REDE.conectar(s, {
    sala(e) { PREPARO_.estado({ estado: e }); },
    invalido() { REDE.esquecer(); erroNet = 'Um dos decks da sala não é válido. Criem uma sala nova.'; menu(); },
    pronta(d) {
      const cfg = { semente: d.semente, decks: d.decks }, olha = d.eu === null; REDE.acabou(false); primeiraCarga = true;
      if (olha) { cfg.nomes = d.nomes[0] === d.nomes[1] ? d.nomes.map((n, i) => `${n} (${i + 1})`) : d.nomes; abrirMesa(cfg, 0, true); }
      else { abrirMesa(cfg, d.eu); HISTORICO.acompanhar(M, cfg, d.eu, 'online', s.codigo); }
      CHAT.abrir(rede);
    },
    mudou() { receber(); pintarRevanche(); },
    chat() { CHAT.atualizar(); },
    sumiu() { REDE.esquecer(); erroNet = 'Essa sala não existe mais. Crie uma nova.'; menu(); },
    conflito() { entrarSala(s); },
    versao() { REDE.esquecer(); menu(); erroNet = 'Essa sala é de outra versão do jogo. Atualizem a página e criem uma sala nova.'; menu(); },
    conexao(t) { if (t !== aviso) { aviso = t; PREPARO_.estado({ aviso: t }); const e = $('#aviso'); if (e) { e.textContent = t || ''; e.hidden = !t; } pintarRevanche(); } },
  });
  prepararSala();
}
// ---------- relógio da jogada ----------
/* Suspenso a pedido do dono do projeto, para testar sem pressa. Para religar: true aqui, a parte "O relógio" de js/regras.js,
   a seção 13.3 das regras e um número a mais em VERSAO, de js/rede.js. */
const RELOGIO_LIGADO = false;
/* Cada pedido do motor tem o seu prazo, que só começa quando a animação acaba.
   Online, quem joga conta o próprio tempo. O rival conta junto e, se o outro aparelho sumiu, encerra por ele:
   FOLGA depois do prazo se viu a contagem começar, SEM_SINAL se nem isso chegou. */
const FOLGA = 4000, SEM_SINAL = 12000;
let prazo = null;
const esgotou = () => !!(prazo && prazo.pedido && M && prazo.M === M && prazo.n === M.respostas.length);
function contar() {
  const q = M && M.pedido, agora = Date.now(), n = M ? M.respostas.length : 0;
  if (!RELOGIO_LIGADO || !q || M.G.fim || REPLAY_.ligado || !rede && q.j !== eu) { prazo = null; pintarTempo(); return; }
  if (!prazo || prazo.M !== M || prazo.n !== n) prazo = { M, n, j: q.j, lim: M.G.j[q.j].tempo * 1000, usado: 0, ult: agora, comecou: false, visto: false, pedido: false };
  const p = prazo, meu = p.j === eu && !assistindo, passou = Math.max(0, agora - p.ult); p.ult = agora;
  if (!p.comecou) {
    // O tempo do rival só corre depois que a minha última jogada chegou à sala.
    if (animando || meu && $('#virar').getClientRects().length || !meu && n && !rede.jogada(n - 1)) return;
    p.comecou = true;
    if (rede && meu) { const m = rede.marca(n); if (typeof m === 'number') p.usado = Math.max(0, agora - m); else rede.marcar(n); }   // recarregar a página não zera o relógio
  } else if (rede) p.usado += passou;
  else if (!document.hidden) p.usado += Math.min(passou, 1000);  // contra o computador, o relógio para com o jogo em segundo plano
  if (!meu && !p.visto && rede.marca(n)) { p.visto = true; p.usado = 0; }
  pintarTempo();
  if (assistindo || p.pedido || p.usado < p.lim + (meu ? 0 : p.visto ? FOLGA : SEM_SINAL)) return;
  p.pedido = true;
  if (rede) rede.esgotar(n, p.j); else { M.responder('t'); largar(); seguir(); }
}
setInterval(contar, 200);
document.addEventListener('visibilitychange', () => { if (!document.hidden) contar(); });
// O que estava aberto ou sendo arrastado não vale mais.
function largar() { sel = modo = vendo = arrasto = null; trocas = []; semSeta(); semFantasma(); if (!$('#camada').hidden && !$('.simNao')) fecharCamada(); }
const segundos = () => Math.max(0, Math.ceil((prazo.lim - prazo.usado) / 1000));
const tempoHTML = p => `<span class="tempo" data-tempo="${p}" role="timer" hidden></span>`;
function pintarTempo() {
  document.querySelectorAll('[data-tempo]').forEach(e => {
    const sim = !!prazo && prazo.M === M && +e.dataset.tempo === prazo.j; e.hidden = !sim; if (!sim) return;
    const s = segundos(), t = s + ' s'; if (e.textContent !== t) e.textContent = t;
    e.classList.toggle('acabando', s <= 5); e.style.setProperty('--resta', Math.max(0, 1 - prazo.usado / prazo.lim).toFixed(3));
  });
}
let primeiraCarga = true;
function receber() {
  if (!M || M.G.fim || animando) return;
  let mudou = !M.respostas.length && primeiraCarga, falta = 0;
  while (rede.jogada(M.respostas.length + falta)) falta++;
  const tudo = falta > 4;                                      // voltou de uma queda: sem reprisar animações
  try { for (let j, k = 0; M.pedido && (tudo || k < 1) && (j = rede.jogada(M.respostas.length)); mudou = true, k++) { if (j[0] !== M.pedido.j) throw new Error('vez trocada'); if (j[1] === 't' && j[0] === eu) largar(); M.responder(j[1]); } }
  catch (e) { if (!assistindo) HISTORICO.falhou(e); abrir('<h2>A partida perdeu a sincronia</h2><p>Todos precisam estar na mesma versão do jogo. Recarregue a página para tentar de novo.</p><button class="bt forte" data-faz="menu">Voltar ao menu</button>'); return; }
  if (tudo || !falta) [0, 1].forEach(j => { if (rede.desistiu(j)) { M.desistir(j); mudou = true; } });
  if (tudo) lido = M.G.eventos.length;
  if (mudou) { primeiraCarga = false; sel = modo = null; seguir(); }
}
/* Código digitado ou link aberto num aparelho que ainda não tem lugar na sala. */
let sala = null;
async function procurarSala() {
  if (ocupado) return; ocupado = true; erroNet = 'Conectando…'; menu();
  let i = null; try { i = await REDE.espiar(op.codigo); erroNet = ''; } catch (e) { erroNet = e instanceof TypeError || /^rede/.test(e.message) ? 'Sem conexão com o servidor. Tente de novo.' : e.message; }
  ocupado = false; menu(); if (!i) return;
  if (i.meu) { entrarSala(i.meu); return; }
  sala = i;
  const d = i.duelo, volta = (d || []).map((x, j) => x.caiu ? `<button class="bt" data-assento="${j}">Sou ${x.nome}, voltar ao duelo</button>` : '').join('');
  abrir(`<h2>Sala ${i.codigo}</h2><p>${d ? `${d[0].nome} e ${d[1].nome} estão duelando agora. Você entra para assistir.` : 'Lá dentro, quem vai lutar assume um dos dois lugares. Os outros assistem.'}</p><label class="nomeSala">Seu nome na sala<input name="nomeSala" maxlength="16" autocomplete="off" value="${REDE.sou.nome}"></label><div class="assentos"><button class="bt forte" data-assento="novo">${d ? 'Assistir ao duelo' : 'Entrar na sala'}</button>${volta}</div><button class="bt" data-faz="menu">Voltar ao menu</button>`);
}

// ---------- andamento ----------
function responder(i) {
  if (!minhaVez() || esgotou()) return;     // toque repetido ou tarde demais: a vez já passou
  const n = M.respostas.length; M.responder(i); if (rede) rede.enviar(n, [eu, i]);
  sel = modo = fechado = null; seguir(); }
/* Armadilha: tudo o que ela faz aparece antes de o atacante avançar. O motor resolve a armadilha e o golpe de uma vez, então avisa entre
   os dois, e a mesa daquele instante fica guardada: momento, até a hora de mostrar; cena, enquanto está na tela. */
let momento = null, cena = null;
/* O mesmo vale para quem ganha ataque na hora do combate (Golpe Surpresa, ou o +ATK que só existe contra aquele alvo): o número sobe antes
   do golpe. visto: o ataque que a mesa mostra de cada ninja; reforco: o que se soma a ele só neste combate. */
let visto = new Map(), reforco = new Map();
const atq = n => M.atk(n) + (reforco.get(n.uid) || 0), naFrente = () => M.G.j.flatMap(P => P.frente.filter(Boolean));
const verAtaques = () => { visto = new Map(naFrente().map(n => [n.uid, atq(n)])); };
function guardarMomento(o) {
  reforco = o.mais;
  try { if (o.armou || naFrente().some(n => visto.has(n.uid) && atq(n) > visto.get(n.uid))) fotografar(); }
  finally { reforco = new Map(); }
}
function fotografar() {
  const G = M.G, n = G.eventos.length; anim = G.eventos.slice(lido); parada = true;
  try { momento = { n, html: mesaHTML(), atq: new Map(naFrente().map(x => [x.uid, atq(x)])), G: { ativo: G.ativo, turno: G.turno, fase: G.fase, fim: null, j: G.j.map(P => Object.assign({}, P, { mao: P.mao.slice(), tras: P.tras.slice(), frente: P.frente.map(x => x && Object.assign({}, x)) })) } }; }
  finally { parada = false; anim = []; }
}
async function mostrarAntes(q, novos, imp) {
  const minha = M; cena = q;
  try {
    await FX.preludio(novos); if (M !== minha) return;
    const era = FX.antes(); porNaMesa(q.html); semSeta(); FX.guardar();   // sem a seta, que cobriria o número; ela volta na investida
    const l = lugar(imp.p, imp.slot); if (l) l.classList.add('flutua');
    await FX.depois(era, novos);
    if (M === minha) await pausa(750);                         // tempo de ler o dano antes do golpe
  } finally { if (cena === q) cena = null; }
}
async function seguir() {
  const minha = M, desde = lido, q0 = momento; let novos = M.G.eventos.slice(lido); lido = M.G.eventos.length; momento = null;
  clearTimeout(relogio);
  if (M.G.fim && rede) REDE.acabou(true);
  let selou = false;                                           // o Selamento já desfez as cartas
  let chegou = null;                                           // o dano à vida ainda voando
  const mostrar = () => { if (M === minha) { anim = novos; const era = FX.antes(); if (era && selou) era.saem = []; desenhar(); chegou = FX.depois(era, novos); } return chegou; }, imp = novos.find(e => e.t === 'impacto');
  if (novos.length && !document.hidden) {
    animando = true;
    try {
      if (q0 && imp && novos[q0.n - desde] === imp) { await mostrarAntes(q0, novos.slice(0, q0.n - desde), imp); if (M !== minha) return; novos = novos.slice(q0.n - desde); }
      const sl = novos.find(e => e.t === 'selamento');
      let antes = novos;
      if (sl) {
        const z = $(`.terreno.${sl.p === eu ? 'dele' : 'meu'} .tras`), dele = lugar(sl.p, sl.slot), rival = sl.ninjas.map(i => lugar(1 - sl.p, i)).concat(sl.tras.map(i => z && z.children[i])).filter(Boolean), folha = SELAMENTO.esfera.naturalWidth && window.FOLHA_ANIMADA && FOLHA_ANIMADA.minhas.usar.get(SELAMENTO.nome);
        await (folha && FX.ligado ? SELAMENTO.daFolha(folha, dele, rival, lugar(1 - sl.p, 2), FX.copiar).catch(e => console.warn('selamento', e)) : SELAMENTO.tocar(dele, rival)); if (M !== minha) return;
        if (FX.ligado) { selou = true; novos = novos.filter(e => e.t !== 'morte'); }
        antes = window.FOLHA_ANIMADA ? novos.filter(e => e.t !== 'usa' || e.nome !== SELAMENTO.nome) : novos;   // a folha já tocou aqui
      }
      await FX.preludio(antes); if (M !== minha) return;
      if (imp) await investida(imp, mostrar); else mostrar();
      await chegou;
      if (M === minha && M.G.fim && M.G.fim.vencedor >= 0 && !imp) await FX.golpeFinal(centro(lugar(1 - M.G.fim.vencedor, 'jogador')));
    } finally { if (M === minha) animando = false; }
    if (M !== minha) return;
  } else mostrar();
  if (desistindo === M && !M.G.fim) { desistir(); return; }
  if (REPLAY_.ligado) return;                                  // no replay, quem anda é js/replay.js
  if (rede) { receber(); passarSozinho(); return; }
  passarSozinho(); const q = M.pedido;
  if (!rede && q && q.j !== eu) relogio = setTimeout(() => { if (M === minha && M.pedido) { M.responder(COMPUTADOR.pensar(M, op.nivel, config)); seguir(); } }, q.tipo === 'mulligan' ? 0 : imp ? 500 : novos.length ? 950 : 350);
}

/* Sem ataque, carta, jutsu nem outra ação possível, as fases avançam sozinhas até a vez do rival (M.semAcao, em js/motor.js).
 * A conferência se repete a cada pedido do turno: um ataque cancelado pelo rival, por exemplo, também pode deixar tudo sem ação.
 * Para o outro aparelho é uma resposta comum. Quem está lendo ou segurando uma carta não é interrompido. */
const ESPERA = { fimBatalha: 700, encerrar: 1500 };            // tempo de ver a carta comprada e o aviso
const lendo = () => sel !== null || !!vendo;
function passarSozinho() {
  const q = M && M.pedido, i = minhaVez() ? M.semAcao() : -1; if (i < 0) return;
  const minha = M, tentar = () => {
    if (M !== minha || M.pedido !== q || !minhaVez()) return;
    if (animando || arrasto || lendo() || !$('#camada').hidden || $('#virar').getClientRects().length) { relogio = setTimeout(tentar, 700); return; }
    const k = M.semAcao(); if (k >= 0) responder(k);
  };
  clearTimeout(relogio); relogio = setTimeout(tentar, ESPERA[q.ops[i].k]);
}

// ---------- ataque: mira, seta e investida ----------
const lugar = (p, s) => s === 'jogador' ? $(`.barra[data-jog="${p}"]`) : $(`[data-lugar="${p}-${s}"]`);
const centro = e => { const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height }; };
const pausa = ms => new Promise(r => setTimeout(r, ms / REPLAY_.vel));   // o replay pode ir mais rápido
// A espera tem limite próprio: em segundo plano o navegador pode congelar animações.
const animar = (e, q, o) => { const a = e.animate(q, Object.assign({ fill: 'forwards' }, o)); return Promise.race([a.finished.catch(() => {}), pausa(o.duration + 120)]).then(() => a); };
function seta(a, b) {
  const mx = (a.x + b.x) / 2 + (b.y - a.y) * 0.12, my = (a.y + b.y) / 2, g = Math.atan2(b.y - my, b.x - mx), t = 20;
  const p = (k, d) => `${b.x - Math.cos(g + k) * d},${b.y - Math.sin(g + k) * d}`;
  $('#seta').innerHTML = `<path class="fundo" d="M${a.x},${a.y} Q${mx},${my} ${p(0, t * .7)}"/><path class="fluxo" d="M${a.x},${a.y} Q${mx},${my} ${p(0, t * .7)}"/><polygon points="${b.x},${b.y} ${p(.5, t)} ${p(-.5, t)}"/>`;
}
const semSeta = () => { $('#seta').innerHTML = ''; };
function setaDoAtaque() {                                      // ataque declarado, esperando resposta
  const c = M.pedido && M.pedido.ctx; semSeta();
  if (!c || c.tipo !== 'ataque' || !M.achar(c.att.uid)) return;
  const a = lugar(c.att.dono, c.att.slot), b = lugar(1 - c.att.dono, c.alvo ? c.alvo.slot : 'jogador');
  if (a && b) { a.classList.add('flutua'); seta(centro(a), centro(b)); }
}
addEventListener('resize', () => { if (M && !animando && !arrasto) setaDoAtaque(); });
function explosao(c) {
  const d = document.createElement('div'); d.className = 'explosao'; d.style.left = c.x + 'px'; d.style.top = c.y + 'px';
  d.innerHTML = '<i class="clarao"></i><i class="anel"></i>' + Array.from({ length: 10 }, (_, i) => `<i class="risco" style="--g:${i * 36 + 9}deg"></i>`).join('');
  $('#efeitos').append(d); setTimeout(() => d.remove(), 700);
}
function tremer(e, ux, uy) {                                   // a mesa e o alvo sentem o golpe
  const k = i => ({ transform: `translate(${ux * i}px,${uy * i}px)` }), n = lugar(1 - e.p, e.alvo);
  $('#mesa').animate([k(0), k(7), k(-5), k(3), k(0)], { duration: 260 }); if (n) n.animate([k(0), k(15), k(-4), k(0)], { duration: 330, easing: 'ease-out' });
}
async function investida(e, mostrar) {
  const a = lugar(e.p, e.slot), b = lugar(1 - e.p, e.alvo);
  if (!a || !b || !a.querySelector('.carta')) { mostrar(); return; }
  const pn = $('.painel'); if (pn) pn.remove();
  a.classList.remove('flutua');
  const A = centro(a), B = centro(b), dx = B.x - A.x, dy = B.y - A.y, L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L;
  const d = Math.max(0, L - (e.alvo === 'jogador' ? A.h * .35 : A.h * .55)), X = ux * d, Y = uy * d, giro = Math.max(-14, Math.min(14, ux * 16));
  if (e.puxado && FX.puxa) {                                   // Banshō Ten'in: quem atravessa a mesa é o rival, até o Caminho (js/atracao.js)
    const minha = M; let bateu = null;
    const bater = p => { explosao(p); FX.impacto(a.querySelector('.carta').dataset.id, p); bateu = mostrar() || Promise.resolve(); $('#mesa').animate([0, -7, 5, -3, 0].map(i => ({ transform: `translate(${ux * i}px,${uy * i}px)` })), { duration: 260 }); return lugar(1 - e.p, e.alvo); };
    semSeta(); await FX.puxar(e, { a, b, bater });
    if (M !== minha) return; if (!bateu) bater(B);             // o efeito falhou no meio: o golpe aparece mesmo assim
    if (M.G.fim && M.G.fim.vencedor >= 0) { await bateu; await FX.golpeFinal(A); }
    return;
  }
  if (matchMedia('(prefers-reduced-motion:reduce)').matches) { seta(centro(a), centro(b)); await pausa(500); semSeta(); mostrar(); return; }
  a.style.zIndex = 24; b.classList.add('mirado'); seta(A, B); const dragao = FX.acompanhar(e); if (e.escudo) FX.escudo(1 - e.p, e.alvo);
  const minha = M, T = (x, y, s, r) => `translate(${x}px,${y}px) scale(${s}) rotate(${r}deg)`;
  const holo = FX.ligado && window.HOLOGRAMAS && HOLOGRAMAS.pode(e.p, e.slot) && !FX.marcado(e) && !dragao;
  if (FX.ligado && window.HOLOGRAMAS && typeof e.alvo === 'number') HOLOGRAMAS.defender(1 - e.p, e.alvo);
  if (holo) {                                                  // js/hologramas.js: a carta fica, quem avança é o holograma
    const fim = !!M.G.fim && M.G.fim.vencedor >= 0, quem = a.querySelector('.carta').dataset.id; let bateu = null, onde = B;
    const bater = p => { semSeta(); onde = p; if (!(e.escudo && FX.escudado)) explosao(p); FX.impacto(quem, p); bateu = mostrar() || Promise.resolve(); if (!fim) tremer(e, ux, uy); return bateu; };
    setTimeout(() => { if (M === minha && !bateu) semSeta(); }, 480);
    await HOLOGRAMAS.atacar({ p: e.p, s: e.slot, A, B, fim, bater, vale: () => M === minha, rastro: (q, ms) => FX.rastro(quem, q, ms) }).catch(x => console.warn('holograma', x));
    if (M !== minha) return; if (!bateu) bater(B);             // o efeito falhou no caminho: o golpe aparece mesmo assim
    a.style.zIndex = ''; if (fim) { await bateu; await FX.golpeFinal(onde); }
    return;
  }
  // flutua
  await animar(a, [{ transform: T(0, 0, 1, 0), filter: 'drop-shadow(0 0 0 #0000)' }, { transform: T(0, -9, 1.13, -1.5), filter: 'drop-shadow(0 18px 9px #000a)', offset: .45 }, { transform: T(0, -4, 1.12, 1.2), filter: 'drop-shadow(0 13px 8px #000a)', offset: .75 }, { transform: T(0, -8, 1.13, 0), filter: 'drop-shadow(0 18px 9px #000a)' }], { duration: 560, easing: 'ease-in-out' });
  if (M !== minha) return;                                     // saiu da partida, ou pulou de jogada no replay
  semSeta();
  const marca = FX.marcado(e);                                 // Hiraishin: não avança pela mesa, surge em cima do rival
  if (marca) {
    const fim = !!M.G.fim && M.G.fim.vencedor >= 0, quem = a.querySelector('.carta').dataset.id; let bateu = null, onde = B;
    const bater = p => { onde = p; if (!(e.escudo && FX.escudado)) explosao(p); FX.impacto(quem, p); bateu = mostrar() || Promise.resolve(); if (!fim) tremer(e, ux, uy); return lugar(e.p, e.slot); };
    await FX.hiraishin(marca, { a, A, B, animar, bater, fim });
    if (M !== minha) return; if (!bateu) bater(B);             // o efeito falhou no caminho: o golpe aparece mesmo assim
    if (fim) { await bateu; await FX.golpeFinal(onde); }
    return;
  }
  // recua e dispara, cada vez mais rápido
  await animar(a, [{ transform: T(0, -8, 1.13, 0), filter: 'drop-shadow(0 18px 9px #000a)' }, { transform: T(-ux * 24, -uy * 24, 1.16, -giro * .5), filter: 'drop-shadow(0 20px 10px #000a)' }], { duration: dragao ? 400 : 170, easing: 'ease-out' });   // com o dragão da Noite Gai, junta força por mais tempo
  if (M !== minha) return;
  const fim = FX.ligado && M.G.fim && M.G.fim.vencedor >= 0, vel = fim ? 420 : dragao ? 330 : 210, quem = a.querySelector('.carta').dataset.id;
  FX.rastro(quem, a, vel + 170);
  await animar(a, [{ transform: T(-ux * 24, -uy * 24, 1.16, -giro * .5) }, { transform: T(X, Y, 1.08, giro) }], { duration: vel, easing: 'cubic-bezier(.75,0,1,.45)' });
  if (M !== minha) return;
  // impacto: o estado novo aparece junto com o golpe
  const ponto = { x: A.x + ux * (d + A.h * .4), y: A.y + uy * (d + A.h * .4) };
  if (!(e.escudo && FX.escudado)) explosao(ponto); FX.impacto(quem, ponto);   // com o escudo de areia, quem mostra o golpe é ele
  const chegou = mostrar();
  if (fim) { await chegou; await FX.golpeFinal(ponto); return; }
  tremer(e, ux, uy); const v = lugar(e.p, e.slot);
  if (v && v.querySelector('.carta')) { v.style.zIndex = 24; const f = await animar(v, [{ transform: T(X, Y, 1.08, giro) }, { transform: T(X * .93, Y * .93, 1.08, giro), offset: .25 }, { transform: 'none' }], { duration: 380, easing: 'ease-in-out' }); f.cancel(); v.style.zIndex = ''; } else await pausa(380);
}
// Arrastar do ninja até o alvo
const opsAtaque = u => minhasOps().filter(o => o.k === 'atacar' && o.uid === u);
const opsArrasto = u => modo === 'ativa' && sel === u ? minhasOps().filter(o => o.k === 'ativa' && o.uid === u && o.alvo !== undefined) : opsAtaque(u);
function marcar(ops, sim) { document.querySelectorAll('#mesa .mira').forEach(x => x.classList.remove('mira', 'alvo', 'sobre')); if (sim) ops.forEach(o => { const x = o.alvo === 'jogador' ? $(`.barra[data-jog="${1 - eu}"]`) : $(`#mesa .linha .carta[data-uid="${o.alvo}"]`); if (x) x.classList.add('mira', 'alvo'); }); }
function sob(e) {
  const x = document.elementFromPoint(e.clientX, e.clientY), b = x && x.closest('.carta,.barra'); if (!b) return null;
  return { b, op: arrasto.ops.find(o => o.alvo === 'jogador' ? b.dataset.jog === String(1 - eu) : b.dataset.uid === String(o.alvo)) };
}
// Arrastar da mão para a mesa. Cada zona diz qual opção do motor ela joga.
let fantasma = null;
const semFantasma = () => { if (fantasma) fantasma.remove(); fantasma = null; document.querySelectorAll('#mesa .recebe,#mesa .cai,#mesa .saiu').forEach(x => x.classList.remove('recebe', 'cai', 'saiu')); };
const dentro = (e, x, y, g) => { const r = e.getBoundingClientRect(); return x >= r.left - g && x <= r.right + g && y >= r.top - g && y <= r.bottom + g; };
function zonasDaCarta(ops, cat) {
  const o = ops[0], meu = $('.terreno.meu');
  if (o.slot !== undefined) return ops.map(q => ({ e: lugar(eu, q.slot), i: q.i, perto: meu }));
  if (o.alvo !== undefined) return ops.map(q => ({ e: q.alvo === 'jogador' ? lugar(1 - eu, 'jogador') : $(`#mesa .linha .carta[data-uid="${q.alvo}"]`), i: q.i })).filter(z => z.e);
  if (cat === 'campo') return [{ e: meu.querySelector('.zcampo'), i: o.i, perto: meu }];
  if (cat === 'suporte' || cat === 'armadilha') return [{ e: meu.querySelector('.tras'), i: o.i, perto: meu }];
  return [{ e: $('.terreno.dele'), i: o.i }, { e: meu, i: o.i }, { e: $('.faixa'), i: o.i }];
}
// O dedo não precisa acertar em cheio: vale a zona mais próxima dentro do próprio terreno.
function zonaSob(x, y) {
  const d = z => { const c = centro(z.e); return Math.hypot(c.x - x, c.y - y); };
  return arrasto.zonas.filter(z => dentro(z.perto || z.e, x, y, z.perto ? 0 : 10)).sort((a, b) => d(a) - d(b))[0] || null;
}
function moverCarta(e) {
  const a = arrasto;
  if (M.pedido !== a.pedido) { arrasto = null; semFantasma(); return; }
  if (!a.on) {
    if (Math.hypot(e.clientX - a.x, e.clientY - a.y) < 10) return;
    a.on = true; const p = $('.painel'); if (p) p.remove(); LEQUE.fechar();
    const w = a.c.offsetWidth, h = a.c.offsetHeight; a.dx = w / 2; a.dy = e.pointerType === 'touch' ? h * .8 : h / 2;   // o tamanho dela na mão, sem o aumento
    fantasma = a.c.cloneNode(true); fantasma.removeAttribute('data-uid'); fantasma.classList.remove('sel', 'pronta'); fantasma.classList.add('fantasma'); fantasma.style.width = w + 'px'; $('#efeitos').append(fantasma);
    a.c.classList.add('saiu'); a.zonas = zonasDaCarta(a.ops, a.cat); a.zonas.forEach(z => z.e.classList.add('recebe'));
  }
  fantasma.style.transform = `translate(${e.clientX - a.dx}px,${e.clientY - a.dy}px) rotate(-2deg)`;
  const z = zonaSob(e.clientX, e.clientY); a.zonas.forEach(q => q.e.classList.toggle('cai', !!z && q.i === z.i));
}
function pegarDaMao(h, e) {                                    // devolve se a carta pode ser jogada agora
  const u = +h.dataset.uid, ops = minhasOps().filter(o => o.uid === u), c = M.G.j[eu].mao.find(x => x.uid === u);
  if (animando || !ops.length || !c) return false;
  arrasto = { mao: true, ops, cat: M.face(eu, c).categoria, pedido: M.pedido, c: h, x: e.clientX, y: e.clientY, on: false, id: e.pointerId }; return true;
}
document.addEventListener('pointerdown', e => {
  arrastou = false; if (!M || animando || arrasto || !e.isPrimary || e.button) return;
  const h = e.target.closest('#mesa .mao .carta[data-uid]');
  if (h) { if (e.pointerType === 'mouse') pegarDaMao(h, e); return; }   // no toque, quem decide entre ler e puxar é o leque
  const c = e.target.closest('#mesa .linha .carta[data-uid]'); if (!c) return;
  const ops = opsArrasto(+c.dataset.uid); if (ops.length) arrasto = { ops, c, x: e.clientX, y: e.clientY, on: false, id: e.pointerId };
});
document.addEventListener('pointermove', e => {
  if (!arrasto || e.pointerId !== arrasto.id) return;
  if (arrasto.mao) { moverCarta(e); return; }
  if (!arrasto.on) { if (Math.hypot(e.clientX - arrasto.x, e.clientY - arrasto.y) < 10) return; arrasto.on = true; arrasto.c.parentElement.classList.add('flutua'); const p = $('.painel'); if (p) p.remove(); marcar(arrasto.ops, true); }
  const s = sob(e); document.querySelectorAll('#mesa .sobre').forEach(x => x.classList.remove('sobre')); if (s && s.op) s.b.classList.add('sobre');
  seta(centro(arrasto.c), s && s.op ? centro(s.b) : { x: e.clientX, y: e.clientY });
});
function soltar(e) {
  if (arrasto && arrasto.mao && e.pointerId === arrasto.id) {
    const a = arrasto, z = a.on && e.type === 'pointerup' && M.pedido === a.pedido ? zonaSob(e.clientX, e.clientY) : null; arrasto = null; semFantasma();
    if (!a.on) return;
    arrastou = true; setTimeout(() => { arrastou = false; }, 60);
    if (z) { vendo = null; responder(z.i); } else { sel = null; desenhar(); }
    return;
  }
  if (!arrasto || e.pointerId !== arrasto.id) return; const a = arrasto, s = a.on && e.type === 'pointerup' ? sob(e) : null; arrasto = null;
  if (!a.on) return;
  arrastou = true; setTimeout(() => { arrastou = false; }, 60); semSeta();
  if (s && s.op) { vendo = null; responder(s.op.i); return; }
  const n = s && M.achar(+s.b.dataset.uid), some = n && naoVe(n); sel = null; desenhar(); if (n && n.dono !== eu) avisarGuardiao(n, some);
}
document.addEventListener('pointerup', soltar); document.addEventListener('pointercancel', soltar);
const naoVe = n => { const a = sel !== null && M.achar(sel); return !!a && M.escondido(n) && !M.enxerga(a); };   // camuflado para quem está atacando
const guardioes = () => M.ninjas(1 - eu).filter(n => M.kw(n, 'guardiao') && !naoVe(n));
let relAviso = null;
function avisarGuardiao(n, some = naoVe(n)) {
  const g = guardioes(), e = $('#aviso'); if (!some && !g.length || !e) return;
  e.textContent = some ? `${C[n.id].nome} está camuflado: só ninja com Sensor ou Camuflagem pode atacá-lo` : `Ataque primeiro o Guardião: ${g.map(n => C[n.id].nome).join(' ou ')}`; e.hidden = false; clearTimeout(relAviso);
  relAviso = setTimeout(() => { const x = $('#aviso'); if (x) { x.textContent = aviso || ''; x.hidden = !aviso; } }, 2200);
}

// ---------- desenho ----------
const naoAtaca = n => n.descansa >= M.G.j[n.dono].turnos;       // Shinra Tensei, Fū e Olho de Shisui
function cartaHTML(id, o) {
  const d = C[id], f = o.face, n = o.n, camp = d.campeao, tem = IMG.has(daArte(id)) || !!(window.EDICOES && EDICOES.arte(daArte(id)));
  const st = f && f.categoria !== 'personagem' ? '' : `<span class="atq ${n && reforco.get(n.uid) ? 'mais' : ''}">${n ? atq(n) : d.atk}</span><span class="hp ${n && n.hp < M.maxHp(n) ? 'ferido' : ''}">${n ? Math.max(0, n.hp) : d.hp}</span>`;
  const marcas = [];
  if (n) {
    if (d.humana) marcas.push(['Marionete']);
    if (n.dono === eu && minhasOps().some(o => o.k === 'ativa' && o.uid === n.uid)) marcas.push(['Jutsu', 'jut']);
    if (M.marcado(n)) marcas.push(['Marca', 'hira']);
    if (n.par) marcas.push(['Paralisado', 1]); if (n.ilusao) marcas.push(['Em ilusão', 1]); if (n.amaterasu) marcas.push(['Amaterasu', 1]); if (n.veneno) marcas.push(['Veneno', 1]); if (n.semPalavras) marcas.push(['Sem palavras', 1]);
    if (n.olhos) marcas.push([n.olhos + (n.olhos > 1 ? ' Olhos' : ' Olho')]); if (M.escondido(n)) marcas.push(['Camuflado', 'some']); if (naoAtaca(n)) marcas.push(['Não ataca', 1]);
    if (n.selado) marcas.push([`Fúria ${n.selado.furia}/3`, 'furia']); if (n.correntes) marcas.push([grande ? n.correntes + (n.correntes > 1 ? ' Correntes' : ' Corrente') : n.correntes, 'elo']); if (n.bracos) marcas.push(['Braços selados', 1]);
    if (n.caudas) marcas.push([n.caudas + '/9 caudas']); if (n.coracoes) marcas.push([n.coracoes + (n.coracoes > 1 ? ' Corações Roubados' : ' Coração Roubado')]); if (n.luas) marcas.push([n.luas + (n.luas > 1 ? ' luas' : ' lua')]); if (n.circulo) marcas.push(['Círculo']); if (n.portoes) marcas.push([n.portoes + 'º portão']); if (n.atkTurno) marcas.push([`+${n.atkTurno} ATQ`]);
    const vale = minhaVez() && M.pedido.prop === 'oferenda' && M.pedido.ops.find(o => o.alvo === n.uid);   // Shiki Fūjin: o que o sacrifício deste ninja faz
    if (vale) marcas.splice(0, 9, [maiuscula(vale.faz), vale.faz === 'Selo Perfeito' ? 'jut' : '']);
    else for (const k of ['guardiao', 'impeto', 'genjutsu', 'golpe_em_area', 'paralisia', 'ataque_duplo']) if (marcas.length < 3 && (grande || !n.selado) && M.kw(n, k) && (k !== 'impeto' || n.enjoo)) marcas.push([PC[k]]);
    if (!vale && marcas.length < 3 && n.enjoo && !M.kw(n, 'impeto')) marcas.push(['Novo']);
  } else if (f && f.copia) marcas.push(['Cópia']);
  const cls = ['carta', tem && 'arte', d.humana && 'humana', camp && 'campeao', n && M.kw(n, 'guardiao') && 'guardiao', n && n.barreira && 'barreira', n && (n.par || n.ilusao) && 'preso', n && M.escondido(n) && 'camuflado', o.cls].filter(Boolean).join(' ');
  const nome = f ? f.nome : d.nome, elos = n && n.correntes ? `<span class="elos e${n.correntes}" aria-hidden="true"></span>` : '';
  const cativo = n && n.selado ? `<span class="cativo ${n.selado.perfeito ? 'perfeito' : ''}" title="${C[n.selado.id].nome}, preso">${arte(n.selado.id, 'retrato') || `<b>${kanji(n.selado.id)}</b>`}</span>` : '';
  return `<button class="${cls}" style="--cor:${cor(id)}${o.estilo ? `;${o.estilo}` : ''}" ${o.attr || ''} aria-label="${nome}${n ? `, ataque ${M.atk(n)}, vida ${n.hp}${n.selado ? `, guarda ${C[n.selado.id].nome}` : ''}` : f ? `, custo ${f.custo}` : ''}">${arte(daFace(id, f), 'ilus')}${elos}${cativo}<span class="n ${nome.length > 24 ? 'longo extra' : nome.length > 17 ? 'longo' : ''}">${nome}</span>${tem ? '' : `<span class="kanji" aria-hidden="true">${kanji(id)}</span>`}${st}<span class="custo">${f ? f.custo : d.custo}</span><span class="marcas">${marcas.map(m => `<span class="marca ${m[1] === 1 ? 'ruim' : m[1] || ''}">${m[0]}</span>`).join('')}</span></button>`;
}
/* No replay e na plateia, ninguém daqui responde. */
let parada = false;                                            // desenhando um instante que já passou: nada aceita toque
const minhaVez = () => !parada && !!M.pedido && !REPLAY_.ligado && !assistindo && M.pedido.j === eu;
const minhasOps = () => minhaVez() && M.pedido.tipo === 'acao' ? M.pedido.ops.map((o, i) => Object.assign({ i }, o)) : [];
function opsSel() {
  const t = minhasOps().filter(o => o.uid === sel && o.k !== 'tirar');   // tirar os Pesos tem botão próprio if (!t.length) return { t, m: [] };
  const ks = [...new Set(t.map(o => o.k))]; if (!ks.includes(modo)) modo = ks.includes('atacar') ? 'atacar' : ks[0] === 'ativa' ? null : ks[0];   // o jutsu só mira depois do botão
  return { t, ks, m: t.filter(o => o.k === modo) };
}
// Avisos do selamento Uzumaki sobre a carta: quem foi preso, quem guarda, Correntes e Fúria.
function selo(p, slot, e) {
  const em = anim.find(x => x.t === 'prende' && x.em.p === p && x.em.slot === slot), tem = t => e.some(x => x.t === t), f = e.filter(x => x.t === 'furia').pop();
  const t = em ? em.perfeito ? 'Selo Perfeito' : 'Selado' : tem('prende') ? 'Preso' : tem('bracos') ? 'Braços selados' : tem('solta') ? 'Livre' : tem('rompe') ? 'Selo rompido' : tem('heranca') ? 'Herança' : tem('corrente') ? 'Corrente' : f ? `Fúria ${f.v}` : '';
  return t && `<span class="num outro">${t}</span>`;
}
function num(p, slot) {
  const e = anim.filter(x => x.p === p && x.slot === slot);
  const d = e.filter(x => x.t === 'dano').reduce((s, x) => s + x.v, 0), c = e.filter(x => x.t === 'cura').reduce((s, x) => s + x.v, 0);
  const cal = e.find(x => x.t === 'calado'), aviso = cal ? `<span class="num calado"><span>${cal.gen ? 'Genjutsu' : 'Em ilusão'}<br>não revida</span></span>` : '';
  return aviso + (e.some(x => x.t === 'izanagi') ? '<span class="num outro">Izanagi</span>' : d ? `<span class="num">-${d}</span>` : c ? `<span class="num cura">+${c}</span>` : e.some(x => x.t === 'barreira') ? '<span class="num outro">Barreira</span>' : e.some(x => x.t === 'perdido') ? '<span class="num outro">Ataque perdido</span>' : selo(p, slot, e) || (e.some(x => x.t === 'morte') ? '<span class="num outro">Derrotado</span>' : ''));
}
// ---------- placa do jogador: vida e chakra ----------
/* Tela de computador usa o pergaminho e a régua de imagens/mesa/; celular, a placa compacta. */
const telaGrande = matchMedia('(orientation:landscape) and (min-width:900px) and (min-height:600px)');
let grande = false;
const vestirMesa = () => { grande = telaGrande.matches; document.body.classList.toggle('mesa-pergaminho', grande); document.body.classList.toggle('mesa-placa', !grande); };
vestirMesa();
telaGrande.addEventListener('change', () => { vestirMesa(); if (M && !animando && !arrasto) desenhar(); });
const PECAS = ['pergaminho', 'regua', 'reserva', 'vida', 'esfera', 'gema', 'placa', 'placa-larga', 'pastilha', 'pastilha-gasta', 'gema-celular', 'vida-celular'].map(n => { const i = new Image(); i.src = `imagens/mesa/${n}.webp`; return i; });   // já carregadas quando a mesa abre
/* Quanto a carta ou o jutsu escolhido vai custar, para mostrar no chakra antes de pagar. */
function custoEscolhido() {
  if (sel === null || M.G.ativo !== eu) return [0, 0];
  const c = M.G.j[eu].mao.find(x => x.uid === sel); if (c) { const f = M.face(eu, c); return [f.custo, M.daReserva(eu, f)]; }
  const n = modo === 'ativa' && M.achar(sel); return n ? [M.custoAtiva(n), 0] : [0, 0];
}
function chakraHTML(p) {
  const P = M.G.j[p], [custo, res] = p === eu ? custoEscolhido() : [0, 0], comum = custo - res, falta = Math.max(0, comum - P.ch), total = Math.max(10, P.ch);
  const est = i => i < P.ch ? (!falta && i >= P.ch - comum ? 'cheia vai' : 'cheia') : i < P.ch + falta ? 'falta' : i < P.maxCh ? 'gasta' : 'fechada';
  const l = Array.from({ length: total }, (_, i) => est(i));
  if (grande) return `<span class="pecaChakra ${custo ? falta ? 'semChakra' : 'pagando' : ''}" data-chakra="${p}" role="img" aria-label="Chakra: ${P.ch} de ${P.maxCh}${P.moeda ? ', mais a moeda' : ''}"><i class="nucleo" style="--n:${Math.min(1, P.ch / Math.max(1, P.maxCh)).toFixed(2)}"></i>${l.slice(0, 10).map((c, i) => `<i class="gt perola ${c}" style="--i:${i}"></i>`).join('')}<span class="qt"><b>${P.ch}</b><i>/${P.maxCh}</i></span>${P.moeda ? '<span class="moeda" title="Moeda de chakra: +1, uma vez">+1</span>' : ''}${custo ? `<span class="preco">${falta ? 'falta ' + falta : '−' + custo}</span>` : ''}</span>`;
  return `<span class="chakraC ${custo ? falta ? 'semChakra' : 'pagando' : ''}" data-chakra="${p}" role="img" aria-label="Chakra: ${P.ch} de ${P.maxCh}${P.moeda ? ', mais a moeda' : ''}">${l.slice(0, 10).map((c, i) => `<i class="gt pastilha ${c}" style="--i:${i}"></i>`).join('')}<span class="qt"><b>${P.ch}</b><i>/${P.maxCh}</i></span>${P.moeda ? '<span class="moeda" title="Moeda de chakra: +1, uma vez">+1</span>' : ''}${custo ? `<span class="preco">${falta ? 'falta ' + falta : '−' + custo}</span>` : ''}</span>`;
}
// O meu retrato é o Campeão do deck. O do rival só aparece depois que um Campeão dele entrou em campo.
const vistos = new WeakMap();
function retratoDe(p) {
  if (!vistos.has(M)) vistos.set(M, []); const v = vistos.get(M), n = M.ninjas(p).find(x => C[x.id].campeao); if (n) v[p] = n.id;
  const d = p === eu && !assistindo && DECKS.achar(config.decks[p]), id = v[p] || d && d.principal; return id ? arte(id, 'retrato') || kanji(id) : '<span class="kanji">忍</span>';
}
function barra(p, alvos) {
  const usa = p === eu ? custoEscolhido()[1] : 0, gemas = n => Array.from({ length: 3 }, (_, i) => `<i class="gema ${i >= n ? 'vazia' : i >= n - usa ? 'vai' : ''}" style="--i:${i}"></i>`).join('');
  const P = M.G.j[p], al = p !== eu && alvos.has('jogador'), v = Math.max(0, P.vida), k = Math.min(100, v * 5), vez = M.G.ativo === p, ch = chakraHTML(p);
  const quem = `<span class="quem"><span class="nome ${vez ? 'vez' : ''}">${P.nome}${al ? ' (atacar)' : ''}</span>${tempoHTML(p)}${P.semInvocar ? '<span class="info selado" title="Não pode pôr ninjas em campo neste turno">Selado</span>' : ''}${P.gedo ? `<span class="info"><i>Selos</i> ${P.gedo}/9</span>` : ''}${p !== eu || assistindo ? `<span class="info"><i>Mão</i> ${P.mao.length}</span>` : ''}</span>`;
  const dentro = grande ? `${quem}<span class="pecaReserva" data-reserva="${p}" title="Chakra guardado: paga só Técnicas e Respostas">${gemas(P.reserva)}</span><span class="pecaVida selo ${v <= 5 ? 'fraca' : ''}"><span class="calha"><i class="perdeu"></i><i class="resta"></i><i class="fimVida"></i></span><span class="numero"><b class="vida">${v}</b><i>/20</i></span>${num(p, 'jogador')}</span>${ch}`
    : `<span class="placaC selo ${v <= 5 ? 'fraca' : ''}"><span class="retratoC" aria-hidden="true">${retratoDe(p)}</span><span class="calha"><i class="perdeu"></i><i class="resta"></i><i class="fimVida"></i></span><span class="numero"><b class="vida">${v}</b><i>/20</i></span>${num(p, 'jogador')}</span><span class="reservaC" data-reserva="${p}" title="Chakra guardado: paga só Técnicas e Respostas">${gemas(P.reserva)}</span>${ch}${quem}`;
  return `<button data-jog="${p}" class="barra ${p === eu ? 'minha' : 'rival'} ${vez ? 'naVez' : ''} ${al ? 'alvo mira' : ''}" style="--v:${k}" ${al ? 'data-alvo="jogador"' : `data-cem="${p}"`} aria-label="${P.nome}: ${P.vida} de vida, ${P.ch} de chakra${P.reserva ? ` e ${P.reserva} na reserva` : ''}${al ? ', atacar' : ', ver cemitério'}">${dentro}</button>`;
}
// Aura (caudas e portões) atrás da carta; faíscas, ilusão e chamas negras por cima.
function estadoHTML(n) {
  const a = n.caudas ? ['caudas', n.caudas / 9] : n.portoes ? ['portoes', n.portoes / (n.id === 'fogo-maito-gai-jonin' ? 8 : 5)] : null;
  return (a ? `<i class="aura ${a[0]}" style="--k:${a[1].toFixed(2)}"></i>` : '') + (n.par ? '<i class="estado par"><b></b><b></b><b></b></i>' : '') + (n.ilusao ? '<i class="estado ilusao"></i>' : '') + (n.amaterasu ? '<i class="estado amaterasu"><b></b><b></b><b></b><b></b><b></b></i>' : '');
}
/* Espaço marcado pelo Minato: as opções da escolha, por lugar. */
const espacos = () => new Map(minhaVez() && M.pedido.tipo === 'escolha' ? M.pedido.ops.map((o, i) => [o.k === 'espaco' ? `${o.p}-${o.slot}` : '', i]).filter(x => x[0]) : []);
function frente(p, alvos, slots) {
  const ops = minhasOps(), mirando = modo === 'atacar' && sel !== null && alvos.size > 0, esp = espacos();
  return `<div class="linha">${M.G.j[p].frente.map((n, s) => {
    const x = num(p, s), hira = M.G.j[p].marcas[s], mira = esp.get(`${p}-${s}`), cls = hira ? ' hira' : '';
    if (!n && mira !== undefined) return `<button class="esp alvo" data-lugar="${p}-${s}" data-op="${mira}" aria-label="Marcar o espaço ${s + 1}, vazio">${x}</button>`;
    if (!n) return slots.has(s) && p === eu ? `<button class="esp alvo${cls}" data-lugar="${p}-${s}" data-slot="${s}" aria-label="Espaço ${s + 1}${hira ? ', com a Marca do Hiraishin' : ''}">${x}</button>` : `<div class="esp${cls}" data-lugar="${p}-${s}"${hira ? ` role="img" aria-label="Espaço ${s + 1} vazio, com a Marca do Hiraishin"` : ''}>${x}</div>`;
    const cl = [mira !== undefined && 'alvo', alvos.has(n.uid) && (mirando ? 'alvo mira' : 'alvo'), mirando && p !== eu && !alvos.has(n.uid) && 'bloq', sel === n.uid && 'sel', ops.some(o => o.uid === n.uid) && 'pronta'].filter(Boolean).join(' ');
    return `<div class="lugar ${mirando && sel === n.uid ? 'flutua' : ''}" data-lugar="${p}-${s}">${cartaHTML(n.id, { n, cls: cl, attr: `data-uid="${n.uid}" data-id="${n.id}"` })}${estadoHTML(n)}${x}</div>`;
  }).join('')}</div>`;
}
// Carta sem alvo escolhida na mão: a zona dela acende e aceita o toque.
function zonaDaMao() {
  const c = sel !== null && M.G.j[eu].mao.find(x => x.uid === sel); if (!c) return {};
  const o = minhasOps().find(x => x.uid === sel && x.alvo === undefined && x.slot === undefined); if (!o) return {};
  const cat = M.face(eu, c).categoria;
  return cat === 'campo' ? { campo: o.i } : cat === 'suporte' || cat === 'armadilha' ? { tras: o.i } : {};
}
const mini = id => (arte(id, 'mini') || `<span class="kanji">${kanji(id)}</span>`) + `<span class="nm">${C[id].nome}</span>`;
function tras(p, z) {
  return `<div class="tras">${M.G.j[p].tras.map(s => !s ? (z.tras !== undefined ? `<button class="esp alvo" data-op="${z.tras}" aria-label="Colocar aqui"></button>` : '<div class="esp"></div>') : s.virada && (assistindo || (p !== eu && !s.vista)) ? '<div class="esp cheio virada" role="img" aria-label="Carta virada"></div>' : `<button class="esp cheio ${s.virada ? 'virada minha' : ''}" data-ver="${s.id}" aria-label="${C[s.id].nome}${s.virada ? ', virada' : ''}">${mini(s.id)}</button>`).join('')}</div>`;
}
function ladoDaMesa(p, alvos, slots) {
  const P = M.G.j[p], z = p === eu ? zonaDaMao() : {}, topo = P.cemiterio[P.cemiterio.length - 1], c = P.campo;
  const campo = z.campo !== undefined ? `<button class="zona zcampo alvo ${c ? 'cheio' : ''}" data-op="${z.campo}" aria-label="Jogar no campo">${c ? mini(c.id) : '<span>Campo</span>'}</button>`
    : c ? `<button class="zona zcampo cheio" data-ver="${c.id}" aria-label="Magia de campo: ${C[c.id].nome}">${mini(c.id)}</button>` : '<div class="zona zcampo"><span>Campo</span></div>';
  const cem = `<button class="zona zcem ${topo ? 'cheio' : ''}" data-cem="${p}" aria-label="Cemitério de ${P.nome}: ${P.cemiterio.length} cartas">${topo ? arte(topo, 'mini') : ''}<span class="rot">Cemitério</span><b>${P.cemiterio.length}</b></button>`;
  const selos = M.selosNoDeck(p);                       // quantos há é público; em quais cartas, não
  const deck = `<div class="zona zdeck ${P.deck.length ? 'cheio' : ''}" role="img" aria-label="Deck de ${P.nome}: ${P.deck.length} cartas${selos ? `, ${selos} Selo${selos > 1 ? 's Explosivos' : ' Explosivo'}` : ''}"><span class="rot">Deck</span><b>${P.deck.length}</b>${selos ? `<i class="selado">${selos} selo${selos > 1 ? 's' : ''}</i>` : ''}</div>`;
  // Nenhuma carta dos decks atuais bane; o motor passará a preencher P.banidas quando houver.
  const B = P.banidas || [], ult = B[B.length - 1];
  const ban = `<button class="zona zban ${ult ? 'cheio' : ''}" data-ban="${p}" aria-label="Banidas de ${P.nome}: ${B.length} cartas">${ult ? arte(ult, 'mini') : ''}<span class="rot">Banidas</span><b>${B.length}</b></button>`;
  return `<section class="terreno ${p === eu ? 'meu' : 'dele'}">${campo}${frente(p, alvos, slots)}${tras(p, z)}${ban}${cem}${deck}</section>`;
}
const PASSOS = [['principal1', 'Principal'], ['batalha', 'Batalha'], ['principal2', 'Principal 2']];
const FASES = { principal1: 'fase principal', batalha: 'batalha', principal2: 'segunda fase principal', inicio: 'início', fim: 'fim do turno', mulligan: 'troca inicial', acabou: 'fim' };
function faixa() {
  const G = M.G, q = M.pedido, ult = G.registro.filter(l => !l.startsWith('—')).slice(-5).map(l => `<span>${l}</span>`).join('');
  const replay = REPLAY_.ligado, dono = vezDe(G.ativo);
  let b = '';
  if (minhaVez() && q.tipo === 'acao') {
    const i = k => q.ops.findIndex(o => o.k === k), bt = (k, t, f) => i(k) >= 0 ? `<button class="bt ${f ? 'forte' : ''}" data-op="${i(k)}">${t}</button>` : '';
    const s = lendo() ? -1 : M.semAcao();
    b = s >= 0 ? `<span class="semAcao" role="status">${q.ops[s].k === 'encerrar' ? 'Sem ações: passando a vez' : 'Sem ações: fim da batalha'}</span>` : bt('moeda', 'Moeda +1') + bt('fimBatalha', G.mobilizar && !G.mobUsado ? 'Segunda Batalha' : 'Fim da batalha', 1) + bt('batalha', 'Batalhar', 1) + bt('encerrar', 'Encerrar', i('batalha') < 0);
  }
  const diz = `<button class="diz" data-faz="registro" aria-label="Abrir registro da partida"><b>${replay ? REPLAY_.rotulo() + '. ' : assistindo ? 'Assistindo. ' : ''}${dono}: ${FASES[G.fase]}${q && rede && (assistindo ? q.j !== G.ativo : q.j !== eu && G.ativo === eu) ? ` (esperando ${assistindo ? G.j[q.j].nome : 'o rival'})` : ''}</b>${ult}</button>`;
  return `<div class="faixa">${grande ? '' : diz}<ol class="trilha ${G.ativo === eu ? 'minha' : ''}" aria-hidden="true"><li class="dono">${assistindo ? 'Assistindo · ' : ''}${dono}</li>${PASSOS.map(([k, t]) => `<li class="${G.fase === k ? 'agora' : ''}">${t}</li>`).join('')}</ol><div class="acoes">${replay ? REPLAY_.controles() : ''}${b}<button class="bt btLog" data-faz="registro" aria-label="Log de batalha e opções"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2 3h12M2 6.5h12M2 10h8M2 13.5h5"/></svg>Log<span> e opções</span></button>${!grande && document.body.classList.contains('online') ? `<button class="bt btChat ${$('#abreChat').className}" data-faz="chat">${$('#abreChat').textContent || 'Chat'}</button>` : ''}</div>${painel()}</div>${grande ? `<div class="faixa ditos">${diz}</div>` : ''}`;
}
// ---------- carta por extenso ----------
const REGRA = {
  impeto: ['Ímpeto', () => 'Pode atacar no turno em que entra em campo.'],
  guardiao: ['Guardião', () => 'O adversário precisa atacá-lo antes dos outros ninjas.'],
  barreira: ['Barreira', () => 'Anula o primeiro dano que receber e some.'],
  sensor: ['Sensor', () => 'Pode atacar e bloquear ninjas camuflados.'],
  paralisia: ['Paralisia', () => 'Ao causar dano em combate, paralisa o alvo no próximo turno dele.'],
  genjutsu: ['Genjutsu', v => `Ao atacar um ninja de custo ${v} ou menor, ele não revida e fica em ilusão até o fim do próximo turno dele.`],
  golpe_em_area: ['Golpe em Área', v => `Ao atacar, causa ${v} de dano também aos ninjas adjacentes ao alvo.`],
  ataque_duplo: ['Ataque Duplo', () => 'Pode atacar 2 vezes por turno.'],
  sobrepujar: ['Sobrepujar', () => 'No primeiro ataque de cada turno contra um ninja, o dano que passar da vida dele atinge o jogador adversário. Não vale ao revidar.'],
  regeneracao: ['Regeneração', v => `Cura ${v} de vida no início do seu turno.`],
  camuflagem: ['Camuflagem', () => 'Só ninjas com Sensor ou Camuflagem podem atacá-lo ou bloqueá-lo. Sem bloqueio, quem ele ataca não revida. Depois de atacar, fica visível até o início do próximo turno do dono.'],
  desgaste: ['Desgaste', v => `Ao atacar, o adversário descarta ${v} carta${v > 1 ? 's' : ''} do topo do deck.`],
  dreno_de_chakra: ['Dreno de Chakra', v => `Ao causar dano em combate, o adversário terá ${v} de chakra a menos no próximo turno dele.`],
  gedo_mazo: ['Gedō Mazō', () => 'Ao derrotar um ninja adversário, sela 1 cauda, ou 2 se ele for Bijū ou Jinchūriki. Com 9 caudas seladas, você vence. Ninjas criados por efeito não contam.'],
};
// Na tela, as cartas dizem ATQ e vida.
const termo = s => s.replace(/\bo HP cheio\b/g, 'a vida cheia').replace(/\btodo o HP\b/g, 'toda a vida').replace(/\bdo HP\b/g, 'da vida').replace(/\bATK\b/g, 'ATQ').replace(/(\d) HP\b/g, '$1 de vida').replace(/\bHP\b/g, 'vida');
/* Resumo impresso nos Campeões: [etiqueta, nome, texto, etapas]. A regra completa fica na lista da carta aberta. */
const RESUMO = {
  'fogo-kushina-uzumaki-pimenta-sangrenta': [['c', 'Correntes de Adamantina', 'entrou: 1 Corrente. Cada uma: −1 ATQ e −1 no custo para o selo (máx. 3).'], ['a', 'Acorrentar', 'põe 1 Corrente em um rival.']],
  'fogo-danzo-shimura-lider-da-raiz': [['c', 'Izanagi', 'entrou: 1 Olho e 3 de dano. Cairia: gasta 1 Olho e fica com 1. Outros ANBU: +1 ATQ.'], ['a', 'Transplante de Sharingan', 'sacrifica 1 da Raiz: +1 Olho e +1 carta.']],
  'chuva-kakuzu': [['c', 'Corações Roubados', 'derrotou ou sacrificou: +1 (máx. 4). Cairia: gasta 1 e volta com 3.'], ['a', 'Máscaras Elementais', 'gasta 1 Coração Roubado: 3 de dano.']],
  'chuva-konan': [['c', 'Mar de Papel', 'causou dano em combate: 3 Selos nas próximas 5 cartas do rival.'], ['a', 'Dança do Papel', 'esconde mais 2 Selos.']],
  'chuva-hanzo': [['c', 'Névoa Venenosa', 'entrou: envenena todos os rivais. Seus golpes envenenam. Envenenado: −1 ATQ.'], ['a', 'Sopro de Ibuse', 'envenena 1 ninja rival.']],
  'chuva-nagato': [['c', 'Rinne Tensei', 'entrou: revive 1 ninja de custo até 5, inteiro. Início do turno: revive com 1 de vida um que caiu.'], ['a', 'Força Vital', 'perde 2: outro ninja seu recupera tudo.']],
  'chuva-hidan': [['c', 'Ritual de Jashin', 'dano nele também fere o jogador rival e quem o feriu (até 3 por turno).'], ['c', 'Imortal', '1ª vez que cairia: fica com 1.'], ['a', 'Autossacrifício', '2 de dano nele mesmo.']],
  'chuva-pain': [['c', 'Seis Caminhos', 'início do turno: cria 1 dos 5 Caminhos que ainda não surgiu.'], ['a', 'Banshō Ten\'in', 'puxa 1 ninja rival: ele combate na hora um Caminho seu.']],
  'fogo-naruto-uzumaki-jinchuriki-da-kyubi': [['c', 'Fúria da Kyūbi', '+1 cauda por luta.', [[1, 'Regeneração'], [4, 'Golpe em Área'], [6, 'Barreira'], [9, 'Vitória']]], ['a', 'Kage Bunshin', 'cria um Clone 1/1.']],
  'fogo-rock-lee-genin': [['c', 'Gênio do Esforço', '+1 por combate (máx. +3)'], ['a', 'Abrir Portão', 'cada uso custa +1.', [['1-2', '+1 e cura'], [3, 'Barreira'], [4, '+1 ATQ'], [5, 'Ataque Duplo']]]],
  'fogo-maito-gai-jonin': [['c', 'Mestre do Lee', 'Abrir Portão: −1 chakra.'], ['a', 'Oito Portões', 'avança um quadro.', [['1-6', '+2 e cura'], [7, 'Barreira'], [8, 'Noite Gai']]]],
  'fogo-itachi-uchiha-akatsuki': [['c', 'Mestre das Ilusões', 'travou rival: +1 carta.'], ['a', 'Tsukuyomi', '1 ninja em ilusão e 2 de dano.']],
  'vento-gaara-kazekage': [['c', 'Escudo de Areia', '1º ataque: −2, devolve 1.'], ['a', 'Caixão de Areia', '1 ninja rival.', [['1º uso', 'Paralisa'], ['Repetiu nele', '5 de dano']]]],
  'fogo-sasuke-uchiha-genin': [['c', 'Hōsenka', 'Técnica causa 1 (Katon e Raiton: 2).'], ['a', 'Leitura do Sharingan', 'sofre −2.']],
  'fogo-naruto-uzumaki-modo-sabio': [['c', 'Experiência Compartilhada', '1º clone derrotado no turno: clones +1/+1 (máx. +3).'], ['a', 'Tajū Kage Bunshin', 'cria 2 Clones 1/1.']],
  'fogo-kakashi-hatake-ninja-que-copia': [['c', 'Mil Jutsus', 'copia a 1ª Técnica do rival no turno.'], ['a', 'Olho que Copia', 'copia 1 palavra-chave de um rival.']],
  'fogo-minato-namikaze-quarto-hokage': [['c', 'Relâmpago Amarelo', 'no espaço marcado, sem revide. Derrotou: gasta a Marca e ataca de novo. Vazio: gasta e ataca o jogador.'], ['a', 'Hiraishin', 'marca 1 espaço do rival (máx. 3).']],
  'vento-temari-jonin': [['c', 'Vento Contrário', 'cada ninja devolvido custa +1 e abre 1 lua: +1/+1 (máx. 3).'], ['a', 'Kamaitachi', 'devolve 1 rival de custo até 3 + luas; 1 de dano nos outros.']],
  'vento-kankuro-marionetista': [['c', 'Fios de Chakra', 'marionete: +1/+1 por equipamento; se sair, eles voltam à mão.'], ['a', 'Invocar Marionete', 'cria 1 das três, já com um equipamento do deck.']],
  'vento-chiyo-ancia-de-suna': [['c', 'Nada se Perde', '1º sacrifício no seu turno: +1 carta e +1 chakra.'], ['a', 'Kishō Tensei', 'sacrifica 1 ninja seu e revive outro de custo até +2.']],
  'vento-sasori-areia-vermelha': [['c', 'Cem Marionetes', 'marionete que entra ganha +1/+1.'], ['c', 'Núcleo Vivo', '1ª vez que cairia: perde 1 marionete à sua escolha e fica com 1.'], ['a', 'Marionete Humana', '1 ninja do cemitério rival vira sua marionete.']],
  'vento-rasa-quarto-kazekage': [['c', 'Tesouro da Vila', 'jogou custo 7+: +1 carta.'], ['a', 'Garimpar Ouro', '+1 Chakra máximo.']],
};
const NOME_CONTINUA = { 'fogo-naruto-uzumaki-jinchuriki-da-kyubi': 'Fúria da Kyūbi', 'fogo-rock-lee-genin': 'Gênio do Esforço', 'fogo-maito-gai-jonin': 'Mestre do Lee' };
const VILA = { fogo: 'Fogo', vento: 'Vento', chuva: 'Chuva', neutra: 'Neutra' };
const maiuscula = s => s.charAt(0).toUpperCase() + s.slice(1);
// Efeitos em etapas (caudas, portões) viram uma sublista.
function etapas(txt) {
  let m = txt.match(/^(.*?)Efeitos cumulativos: (.*?)\. (Se .*)$/);
  if (m) return { txt: m[1].trim(), lista: m[2].split('; ').map(s => s.replace(/^com (\d+ caudas?), /, '$1: ')), fim: m[3] };
  const p = txt.split(/ (?=\dº(?: ao \dº)?(?: \([^)]*\))?: )/);
  return p.length > 2 ? { txt: p[0], lista: p.slice(1) } : { txt };
}
const ELEM = ['Katon', 'Fūton', 'Raiton', 'Doton', 'Suiton', 'Jiton'];
/* Lista de efeitos da carta: { tipo, nome, custo, limite, txt, lista, fim } */
function efeitos(id) {
  const d = C[id], r = [], ks = d.palavras_chave || [], ct = d.habilidade_continua, at = d.habilidade_ativa, s = d.magia_de_assinatura;
  ks.forEach(k => { const [nome, txt] = REGRA[k.id]; r.push({ tipo: nome + (k.valor ? ' ' + k.valor : ''), txt: txt(k.valor) }); });
  if (ct) r.push({ tipo: 'Habilidade contínua', nome: ct.nome || NOME_CONTINUA[id], ...etapas(ct.texto) });
  if (at) r.push({ tipo: 'Habilidade ativa', nome: at.nome, custo: at.custo, limite: at.limite_por_turno, ...etapas(at.texto) });
  if (!ct && !at && !d.ficha && d.texto) {
    let x = d.texto;
    if (ks.length) x = x.replace(/^(?:(?:Ímpeto|Guardião|Barreira|Sensor|Paralisia|Genjutsu \d|Golpe em Área \d|Gedō Mazō|Ataque Duplo|Sobrepujar|Regeneração \d|Camuflagem|Desgaste \d|Dreno de Chakra \d)(?:[,;.] ?|$))+/, '');
    const m = x.match(/^(Ao entrar|Ao morrer|Contínuo|Jutsu contínuo|Equipamento|Quando [^:]+): (.*)$/);
    if (x) r.push(m ? { tipo: m[1] === 'Contínuo' ? 'Habilidade contínua' : m[1], txt: maiuscula(m[2]) } : { tipo: 'Efeito', txt: maiuscula(x) });
  }
  if (d.humana) r.push({ tipo: 'Marionete Humana', txt: d.texto });
  if (d.ficha) r.push({ tipo: 'Ficha', txt: 'Criada por efeito de carta. Ao sair de campo, some: não vai para o cemitério nem volta para a mão.' });
  const el = ['tecnica', 'resposta'].includes(d.categoria) ? (d.caracteristicas || []).filter(x => ELEM.includes(x)) : [];
  if (el.length) r.push({ tipo: 'Exigência', txt: `Só pode ser usada com um ninja seu com ${el.join(' e ')} em campo.` });
  if (s) r.push({ tipo: 'Magia de assinatura', nome: s.nome, custo: s.custo, txt: s.texto, fim: 'Como usar: com este ninja em campo, outra cópia desta carta na sua mão vira esta magia.' });
  r.forEach(e => { if (e.txt) e.txt = termo(e.txt); if (e.fim) e.fim = termo(e.fim); if (e.lista) e.lista = e.lista.map(termo); });
  return r;
}
const linhaEfeito = e => `<li><h3>${e.tipo}${e.nome ? `: <span>${e.nome}</span>` : ''}</h3>${e.custo !== undefined ? `<p class="paga">${e.custo} de Chakra${e.limite ? ` · ${e.limite} ${e.limite > 1 ? 'vezes' : 'vez'} por turno` : ''}</p>` : ''}${e.txt ? `<p>${e.txt}</p>` : ''}${e.lista ? `<ul>${e.lista.map(l => { const i = l.indexOf(': '); return `<li><b>${l.slice(0, i)}:</b> ${l.slice(i + 2)}</li>`; }).join('')}</ul>` : ''}${e.fim ? `<p>${e.fim}</p>` : ''}</li>`;
function estados(n) {
  const est = []; if (!n) return est;
  if (n.barreira) est.push('Barreira ativa'); if (naoAtaca(n)) est.push(`${n.id === 'chuva-pain' ? 'Shinra Tensei: não' : 'Não'} ataca no ${M.G.ativo === n.dono && n.descansa === M.G.j[n.dono].turnos ? 'turno atual' : 'próximo turno'} do dono`);
  if (n.olhos) est.push(`${n.olhos} de 3 Olhos`); if (M.escondido(n)) est.push('Camuflado: só ninja com Sensor ou Camuflagem pode atacá-lo ou bloqueá-lo, e quem ele ataca não revida'); else if (n.revelado && M.kw(n, 'camuflagem')) est.push('Revelado: atacou e volta a ficar camuflado no próximo turno do dono'); if (n.par) est.push('Paralisado: não ataca nem usa a ativa'); if (n.ilusao) est.push(`Em ilusão: não ataca, não revida e perde efeitos${n.ilusaoFirme ? '. Dano não o desperta' : ''}`);
  if (n.correntes) est.push(`${n.correntes} de 3 Correntes: vale ${M.custoSelo(n)} de custo para o Shiki Fūjin${M.ninjas(1 - n.dono).some(x => x.id === KUSHINA && M.age(x)) ? ` e tem ${n.correntes} a menos de ATQ` : ''}`);
  if (n.bracos) est.push('Braços selados: perdeu a habilidade contínua e a ativa para sempre');
  if (n.selado) { const s = n.selado, r = 3 - s.furia; est.push(`Jinchūriki: guarda ${C[s.id].nome}${s.perfeito ? ' em um Selo Perfeito' : ''}, com +${s.atk + s.furia} de ATQ, +${s.hp} de vida e as palavras-chave dele`, `Fúria ${s.furia} de 3: o preso volta em ${r} ${r > 1 ? 'turnos' : 'turno'} do dono, ou se este ninja sair de campo`); }
  if (n.semPalavras) est.push('Perdeu as palavras-chave por enquanto');
  if (n.furaBarreira) est.push(`Lâmina Voadora: +${n.atkTurno} de ATQ e ignora Barreira neste turno`);
  if (n.amaterasu) est.push('Amaterasu: sofre 1 por turno e não pode ser curado'); if (n.veneno) est.push('Envenenado: sofre 1 no início de cada turno do dono' + (M.ninjas(1 - n.dono).some(x => x.id === 'chuva-hanzo' && M.efetivo(x)) ? ' e, com Hanzō em campo, tem 1 a menos de ATQ' : ''));
  if (n.circulo) est.push(`Círculo da Maldição: ${C[n.circulo.id].nome} sofre o dano dele, e ele não cai`);
  if (n.enjoo && !M.kw(n, 'impeto')) est.push('Chegou agora: ataca no próximo turno');
  n.copias.forEach(c => est.push(`Copiou ${MOTOR.PALAVRAS[c.id]} até o fim do ${n.dono === eu ? 'seu ' : ''}${M.G.ativo === n.dono && c.ate === M.G.j[n.dono].turnos ? 'turno' : 'próximo turno'}${n.dono === eu ? '' : ' dele'}`));
  M.G.j[n.dono].tras.forEach(s => { if (s && s.ligado === n.uid) est.push('Equipado com ' + C[s.id].nome); });
  if (n.fios) est.push(`Fios de Chakra: +${n.fios}/+${n.fios}`);
  return est;
}
/* Carta grande, com moldura: custo e ataque em cima, efeitos no meio, nome, palavras-chave e vida no rodapé. */
function cartao(id, f) {
  const d = C[id], ac = f && f.assinatura, pers = (d.categoria === 'personagem' || d.ficha) && !ac, R = !ac && !d.semResumo && RESUMO[id];
  const et = (cl, t) => `<span class="et ${cl}">${t}</span>`, linha = (e, n, t) => `<p>${e}${n ? `<b>${n}:</b> ` : ''}${t}</p>`;
  const passos = l => `<div class="passos">${l.map(([n, x], i) => `<span class="${i === l.length - 1 ? 'fim' : ''}"><b>${n}</b>${x}</span>`).join('')}</div>`;
  const ks = ac ? [] : (d.palavras_chave || []).map(k => REGRA[k.id][0] + (k.valor ? ' ' + k.valor : ''));
  const ef = R ? R.map(([q, n, t, l]) => linha(q === 'c' ? et('', 'Contínua') : et('ativa', `Ativa · ${d.habilidade_ativa.custo} chakra`), n, t) + (l ? passos(l) : '')).join('') + '<small>Resumo: regra completa na lista</small>'
    : ac ? linha(et('', 'Efeito'), '', termo(d.magia_de_assinatura.texto))
      : efeitos(id).slice(ks.length).filter(e => e.tipo !== 'Ficha' && e.tipo !== 'Exigência').map(e => /^Quando/.test(e.tipo) ? linha(et('', 'Efeito'), '', `${e.tipo}: ${e.txt.charAt(0).toLowerCase()}${e.txt.slice(1)}`) : linha(et('', e.tipo.replace('Habilidade contínua', 'Contínua')), e.nome, e.txt)).join('');
  const sep = ICONES.separar(ac ? d.magia_de_assinatura.caracteristicas : d.caracteristicas);
  const tipo = ac ? 'Assinatura' : d.campeao ? 'Campeão' : d.ficha ? 'Ficha' : pers ? 'Ninja' : d.subtipo === 'equipamento' ? 'Equipamento' : TIPO[d.categoria];
  return `<div class="cartao" style="--cor:${cor(id)}"><div class="dentro">${arte(daFace(id, f), 'grande') || `<span class="kanji semArte" aria-hidden="true">${kanji(id)}</span>`}<div class="cCusto"><small>Custo</small><b>${ac ? f.custo : d.custo}</b></div>${pers ? `<div class="cAtq"><small>ATQ</small><b>${d.atk}</b></div>` : ''}<div class="cBaixo">${ef ? `<div class="cEf">${ef}</div>` : ''}<div class="cPe"><h2>${ac ? f.nome : d.nome}</h2><p>${[VILA[d.pais], ac ? d.nome : d.titulo].filter(Boolean).join(' / ')}</p><p class="car">${ac ? '' : [...sep.texto, ...ks.map(k => `<b>${k}</b>`)].join(' / ')}</p>${pers ? `<div class="cVida"><small>Vida</small>${d.hp}</div>` : ''}<div class="cTipo">${tipo}</div></div></div></div>${sep.icones.length ? `<div class="cIcones">${sep.icones.map(ICONES.svg).join('')}</div>` : ''}</div>`;
}
let naFaixa = null, cartaAberta = null;                        // carta resumida na faixa; carta aberta por extenso
/* Com mouse, a carta se abre ao parar o ponteiro nela. No toque, o toque abre a carta, com as ações embaixo. */
let toque = !matchMedia('(hover:hover) and (pointer:fine)').matches;
document.addEventListener('pointerdown', e => { toque = e.pointerType !== 'mouse'; }, true);
function miolo(c) {
  const { id, n, f } = c, d = C[id], ac = f && f.assinatura, s = d.magia_de_assinatura, est = estados(n);
  // A carta mostra os valores impressos; aqui entram os de agora.
  if (n) est.unshift(`Ataque ${M.atk(n)}${M.atk(n) !== d.atk ? ` (na carta, ${d.atk})` : ''} e vida ${n.hp} de ${M.maxHp(n)}`, ...(n.caudas ? [`${n.caudas} de 9 caudas`] : []), ...(n.portoes ? [`${n.portoes}º portão aberto`] : []), ...(n.id === 'vento-temari-jonin' ? [`${n.luas} de 3 luas abertas`] : []), ...(n.id === 'vento-sasori-areia-vermelha' ? [n.nucleo ? 'Núcleo Vivo já usado' : 'Núcleo Vivo pronto'] : []), ...(n.id === 'chuva-hidan' ? [n.imortal ? 'Imortal já usado' : 'Imortal pronto', `Ritual neste turno: ${n.ritual} de 3`] : []), ...(n.id === 'chuva-kakuzu' ? [`${n.coracoes} de 4 Corações Roubados`] : []));
  // A cópia na mão com o Campeão em campo vale como assinatura: só ela interessa.
  const l = ac ? [{ tipo: 'Efeito', txt: termo(s.texto) }, { tipo: 'Depois de usar', txt: 'Volta embaralhada ao deck.' }] : efeitos(id);
  const ics = ICONES.separar(ac ? d.magia_de_assinatura.caracteristicas : d.caracteristicas).icones;
  return `<div class="porExtenso">${cartao(id, f)}<ul class="efeitos">${est.length ? `<li class="agora"><h3>Agora em campo</h3><ul>${est.map(x => `<li>${x}</li>`).join('')}</ul></li>` : ''}${l.length ? l.map(linhaEfeito).join('') : '<li><p>Sem efeito.</p></li>'}${ics.length ? `<li><h3>Ícones</h3><p class="legenda">${ics.map(x => `<span>${ICONES.svg(x)}${x}</span>`).join('')}</p></li>` : ''}</ul></div>`;
}
function telaCarta(c, volta, acoes, mesa) {
  cartaAberta = { volta, mesa, pedido: M && M.pedido }; espiada.fechar(); LEQUE.fechar();
  abrir(`${miolo(c)}<div class="acoesCarta">${acoes || ''}<button class="bt ${/class="bt( forte)?"/.test(acoes || '') ? '' : 'forte'}" data-faz="fecharCarta">Fechar</button></div>`);
  $('#camada .folha').classList.add('larga');
}
function fecharCarta() {
  const c = cartaAberta, v = c && c.volta; cartaAberta = null; if (v) { v(); return; }
  fecharCamada(); if (c && c.mesa) { sel = modo = vendo = null; desenhar(); }
}
// Toque numa carta da mesa ou da mão: abre a carta escolhida, com o que dá para fazer com ela.
function abrirDaMesa() { if (!toque || !naFaixa || sel === null && !vendo) return; telaCarta(naFaixa, null, naFaixa.acoes, true); }
/* Visão ampliada ao lado da carta. Não recebe cliques: clicar e arrastar continuam iguais. */
const espiada = (() => {
  const CARTA = '[data-uid],[data-ver],[data-carta],[data-troca]', e = document.createElement('div'); e.id = 'espiada'; e.hidden = true; e.setAttribute('aria-hidden', 'true'); document.body.append(e);
  let chave = null, trava = null, relogio = 0;                               // chave: a carta sob o ponteiro, mesmo que a mesa seja redesenhada
  const chaveDe = b => b && M && b.closest('#mesa,#camada') ? ['uid', 'ver', 'carta', 'troca'].map(k => b.dataset[k] || '').join() : null;
  const dados = d => {
    if (d.uid || d.troca) { const u = +(d.uid || d.troca), n = M.achar(u), c = !n && M.G.j[eu].mao.find(x => x.uid === u); return n ? { id: n.id, n } : c ? { id: c.id, f: M.face(eu, c) } : null; }
    return { id: d.ver || d.carta };
  };
  function fechar() { clearTimeout(relogio); e.hidden = true; }
  let x = 0, y = 0;                                            // onde o ponteiro está
  function mostrar() {
    if (!M || arrasto) return; const b = (document.elementFromPoint(x, y) || document.body).closest(CARTA); if (chaveDe(b) !== chave) return;
    const c = dados(b.dataset); if (!c) return; e.innerHTML = miolo(c); e.className = ''; e.hidden = false;
    const r = b.getBoundingClientRect(), W = document.documentElement.clientWidth, H = innerHeight, dir = r.left + r.width / 2 < W / 2, L = Math.max(440, Math.min(660, (dir ? W - r.right : r.left) - 22));
    e.style.width = L + 'px'; const l = e.querySelector('.efeitos'); if (l.scrollHeight > l.clientHeight + 1) e.className = 'cheia';
    e.style.left = Math.max(8, Math.min(W - L - 8, dir ? r.right + 14 : r.left - L - 14)) + 'px'; e.style.top = Math.max(8, Math.min(H - e.offsetHeight - 8, r.top + r.height / 2 - e.offsetHeight / 2)) + 'px';
  }
  document.addEventListener('pointerover', v => {
    if (v.pointerType !== 'mouse' || v.target.closest('#mesa .mao')) return; const k = chaveDe(v.target.closest(CARTA)); if (k === chave) return;   // na mão, quem abre é o leque
    fechar(); chave = k; x = v.clientX; y = v.clientY; if (k && k !== trava && !v.buttons) relogio = setTimeout(mostrar, 500);
  });
  document.addEventListener('pointermove', v => { const andou = v.clientX !== x || v.clientY !== y; x = v.clientX; y = v.clientY; if (trava && andou && chaveDe(v.target.closest(CARTA)) !== trava) trava = null; });
  document.addEventListener('pointerdown', v => { fechar(); trava = chaveDe(v.target.closest(CARTA)); }, true);   // clicou: só abre de novo depois de sair da carta
  document.documentElement.addEventListener('mouseleave', () => { fechar(); chave = null; });
  document.addEventListener('wheel', v => { if (!e.hidden) e.querySelector('.efeitos').scrollTop += v.deltaY; }, { passive: true });
  /* Carta da mão: a leitura abre acima dela, para não tapar as vizinhas. O texto encolhe até caber. */
  function daMao(u, meio, teto) {
    const c = dados({ uid: u }); fechar(); chave = null; if (!c) return;
    e.innerHTML = miolo(c); e.className = 'daMao'; e.hidden = false;
    const W = document.documentElement.clientWidth, L = Math.min(620, W - 16), l = e.querySelector('.efeitos');
    e.style.width = L + 'px'; e.style.setProperty('--alto', Math.min(520, teto - 16) + 'px');
    for (let f = 1; f > .66; f -= .06) { e.style.setProperty('--f', f); if (l.scrollHeight <= l.clientHeight + 1) break; }
    if (l.scrollHeight > l.clientHeight + 1) { e.classList.add('cortada'); e.dataset.dica = toque ? 'Solte e toque na carta para ler tudo' : 'Use a roda do mouse para ler tudo'; }   // Campeões de texto longo
    e.style.left = Math.max(8, Math.min(W - L - 8, meio - L / 2)) + 'px'; e.style.top = Math.max(8, teto - 8 - e.offsetHeight) + 'px';
  }
  /* Troca inicial, com o dedo parado na carta: a leitura abre do lado oposto ao dedo e cresce até o texto caber. */
  function soba(u, px, py) {
    const c = dados({ uid: u }); fechar(); chave = null; if (!c) return;
    e.innerHTML = miolo(c); e.className = 'daMao soba'; e.hidden = false;
    const W = document.documentElement.clientWidth, H = innerHeight, L = Math.min(760, W - 16), l = e.querySelector('.efeitos'), emCima = py > H / 2, FOLGA_DEDO = 64;
    const cabe = () => l.scrollHeight <= l.clientHeight + 1 && l.scrollWidth <= l.clientWidth + 1, lado = Math.min(H - 16, (emCima ? py : H - py) - FOLGA_DEDO);
    e.style.width = L + 'px';
    // Primeiro sem encostar no dedo; depois a altura toda; por fim, com a arte menor (Rock Lee, o texto mais longo).
    busca: for (const [alto, justa] of [...(H > W ? [[lado, false]] : []), [H - 16, false], [H - 16, true]]) {
      e.classList.toggle('justa', justa); e.style.setProperty('--alto', alto + 'px');
      for (let f = 1; f > .66; f -= .06) { e.style.setProperty('--f', f); if (cabe()) break busca; }
    }
    const h = e.offsetHeight, topo = H > W ? (emCima ? py - FOLGA_DEDO - h : py + FOLGA_DEDO) : (H - h) / 2;
    e.style.left = (H > W ? (W - L) / 2 : px > W / 2 ? 8 : W - L - 8) + 'px'; e.style.top = Math.max(8, Math.min(H - h - 8, topo)) + 'px';
  }
  return { fechar, daMao, soba };
})();
/* Troca inicial no toque: o toque simples marca a carta; segurar lê, deslizar lê as outras, e soltar fecha sem marcar. */
const SEGURAR = (() => {
  const ESPERA = 300, FOLGA_TOQUE = 10;
  let d = null;                                                // o dedo na carta: { id, x, y, u, lendo, espera }
  const carta = e => e && e.closest && e.closest('#camada [data-troca]');
  function fechar() { if (!d) return; clearTimeout(d.espera); if (d.lendo) espiada.fechar(); d = null; }
  function ler() { d.lendo = true; espiada.soba(d.u, d.x, d.y); }
  document.addEventListener('pointerdown', e => {
    if (e.pointerType === 'mouse' || d && e.pointerId !== d.id) return; fechar(); const c = e.isPrimary && carta(e.target); if (!c) return;
    d = { id: e.pointerId, x: e.clientX, y: e.clientY, u: +c.dataset.troca, lendo: false, espera: setTimeout(ler, ESPERA) };
  });
  document.addEventListener('pointermove', e => {
    if (!d || e.pointerId !== d.id) return;
    if (!d.lendo) { if (Math.hypot(e.clientX - d.x, e.clientY - d.y) > FOLGA_TOQUE) fechar(); return; }   // está rolando a janela
    const c = carta(document.elementFromPoint(e.clientX, e.clientY)); if (!c || +c.dataset.troca === d.u) return;
    d.u = +c.dataset.troca; espiada.soba(d.u, e.clientX, e.clientY);
  });
  function solta(e) {
    if (!d || e.pointerId !== d.id) return; const lia = d.lendo; fechar();
    if (lia) { arrastou = true; setTimeout(() => { arrastou = false; }, 60); }   // estava lendo: não conta como toque
  }
  document.addEventListener('pointerup', solta); document.addEventListener('pointercancel', solta);
  document.addEventListener('touchmove', e => { if (d && d.lendo) e.preventDefault(); }, { passive: false });
  document.addEventListener('contextmenu', e => { if (toque && carta(e.target)) e.preventDefault(); });   // no Android, segurar abriria o menu do navegador
  return { fechar };
})();
/* A mão em leque. A carta sob o mouse, ou sob o dedo, sobe, cresce e afasta as vizinhas; a leitura dela abre logo acima.
   No toque: deslizar para os lados lê uma por uma, puxar para cima joga, e o toque simples abre a carta como antes. */
const LEQUE = (() => {
  const CRESCE = 1.5, DEDO = 1.14, ESPERA = 350;
  let u = null, x = 0, y = 0, dedo = null, espera = 0, lendo = false, clicada = null;
  const mao = () => M && $('#mesa .mao'), cartas = m => [...m.querySelectorAll('.carta[data-uid]')];
  // Vale a posição de repouso, e não a carta já aumentada: assim ela não foge do ponteiro.
  function sobX(m, px) {
    const X = px - m.getBoundingClientRect().left, l = cartas(m); if (!l.length) return null;
    const f = l[l.length - 1]; if (X < l[0].offsetLeft - 6 || X > f.offsetLeft + f.offsetWidth + 6) return null;
    return l.filter(c => c.offsetLeft <= X).pop() || l[0];
  }
  function pintar() {                                          // devolve a carta em destaque
    const m = mao(); if (!m) return null; const l = cartas(m), i = l.findIndex(c => +c.dataset.uid === u), s = dedo ? DEDO : CRESCE;
    l.forEach((c, k) => {
      const d = k - i, e = c.style; c.classList.toggle('vista', i >= 0 && !d);
      if (i < 0) { ['--x', '--s', '--sobe'].forEach(v => e.removeProperty(v)); return; }
      if (d) { e.removeProperty('--s'); e.removeProperty('--sobe'); e.setProperty('--x', `${Math.sign(d) * Math.max(0, .2 - .06 * (Math.abs(d) - 1)) * c.offsetWidth}px`); return; }
      const sobra = c.offsetWidth * (s - 1) / 2, L = c.offsetLeft - sobra, R = L + c.offsetWidth * s;   // não sai da largura da mão
      e.setProperty('--s', s); e.setProperty('--sobe', dedo ? '-14px' : '0px'); e.setProperty('--x', `${Math.max(0, -L) + Math.min(0, m.clientWidth - R)}px`);
    });
    return l[i] || null;
  }
  function ler() {
    const m = mao(), c = m && cartas(m).find(k => +k.dataset.uid === u); if (!c || arrasto || !$('#camada').hidden) return;
    lendo = true; const r = m.getBoundingClientRect(), s = dedo ? DEDO : CRESCE;
    espiada.daMao(u, r.left + c.offsetLeft + c.offsetWidth / 2, r.top + c.offsetTop + c.offsetHeight * (1 - s) - (dedo ? 14 : 0));
  }
  function ver(novo) {
    if (novo === u) return; u = novo; clicada = null; clearTimeout(espera); pintar();
    if (u === null) { if (lendo) espiada.fechar(); lendo = false; return; }
    if (dedo || lendo) ler(); else espera = setTimeout(ler, ESPERA);   // aberta a primeira, as outras aparecem na hora
  }
  function fechar() { clearTimeout(espera); if (dedo) clearTimeout(dedo.espera); dedo = null; ver(null); }
  function mouse(alvo) {
    const m = mao(); if (!m || arrasto || !alvo || !alvo.closest || !alvo.closest('#mesa')) return ver(null);
    const v = m.querySelector('.vista'), t = m.getBoundingClientRect(), dentroDaVista = v && alvo.closest('.vista') === v;
    if (!dentroDaVista && (y < t.top || y > t.bottom || !alvo.closest('.mao'))) return ver(null);
    const c = sobX(m, x) || (dentroDaVista ? v : null); ver(c ? +c.dataset.uid : null);
  }
  document.addEventListener('pointermove', e => {
    if (e.pointerType === 'mouse') { x = e.clientX; y = e.clientY; if (!e.buttons) mouse(e.target); return; }
    if (!dedo || e.pointerId !== dedo.id) return; const m = mao(); if (!m) return fechar();
    const dx = e.clientX - dedo.x, dy = e.clientY - dedo.y, puxou = dy < -8 && -dy > Math.abs(dx);
    if (!dedo.on && Math.hypot(dx, dy) < 8) return;
    // Puxar para cima: no primeiro gesto, a carta tocada; depois de deslizar, a que está em destaque ao sair da mão.
    if (dedo.on ? e.clientY < m.getBoundingClientRect().top - 4 : puxou) {
      const c = cartas(m).find(k => +k.dataset.uid === (dedo.on ? u : dedo.u));
      if (c && pegarDaMao(c, e)) { fechar(); arrasto.y += 99; moverCarta(e); return; }   // os 99 passam do limite: já sai arrastando
    }
    comecar(e.pointerId); const c = sobX(m, e.clientX); if (c) ver(+c.dataset.uid);
  });
  function comecar(id) {                                       // a mesa segura o dedo: as cartas podem ser redesenhadas no meio do gesto
    if (dedo.on) return; dedo.on = true; clearTimeout(dedo.espera); try { $('#mesa').setPointerCapture(id); } catch (e) { /* o dedo já saiu */ }
  }
  document.addEventListener('pointerdown', e => {
    if (e.pointerType === 'mouse') { clearTimeout(espera); lendo = false; clicada = u; return; }   // a visão ampliada já se fecha sozinha
    if (dedo) { if (e.pointerId !== dedo.id) return; } else if (u !== null) fechar();
    const h = M && !arrasto && e.isPrimary && e.target.closest('#mesa .mao .carta[data-uid]'); if (!h) return;
    dedo = { id: e.pointerId, x: e.clientX, y: e.clientY, u: +h.dataset.uid, on: false, espera: setTimeout(() => { if (dedo) { comecar(dedo.id); ver(dedo.u); } }, 320) };
  });
  function solta(e) {
    if (!dedo || e.pointerId !== dedo.id) return; const lia = dedo.on; fechar();
    if (lia) { arrastou = true; setTimeout(() => { arrastou = false; }, 60); }   // estava lendo: não conta como toque
  }
  document.addEventListener('pointerup', solta); document.addEventListener('pointercancel', solta);
  // Sem isto o navegador trata o deslize como rolagem e pode ignorar o toque seguinte.
  document.addEventListener('touchmove', e => { if (dedo && dedo.on || arrasto && arrasto.mao) e.preventDefault(); }, { passive: false });
  document.documentElement.addEventListener('mouseleave', () => { if (!dedo) ver(null); });
  /* A mesa foi redesenhada: a carta em destaque continua, se ainda está na mão. */
  function refazer() {
    if (u === null) return; const parada = clicada; if (pintar()) { if (lendo) ler(); return; }
    const m = mao(); if (dedo) { u = null; espiada.fechar(); lendo = false; return; }
    ver(null); if (m && !arrasto) mouse(document.elementFromPoint(x, y)); if (parada !== null) { clearTimeout(espera); clicada = u; }
  }
  return { fechar, refazer };
})();
// Resumo que cabe na faixa do meio: nome, custo e o que dá para fazer.
function resumo(id, n, f, acoes, naCarta) {
  const d = C[id], ac = f && f.assinatura, est = estados(n); naFaixa = { id, n, f, acoes: naCarta };
  return `<h3>${ac ? f.nome : d.nome} <small>[${ac ? f.custo : d.custo}]${n ? ` · ${M.atk(n)}/${n.hp}` : (d.categoria === 'personagem' || d.ficha) && !ac ? ` · ${d.atk}/${d.hp}` : ''}</small></h3>${acoes || ''}${est.length ? `<p class="dica est">${est.join('. ')}.</p>` : ''}`;
}
const faltaChakra = (c, res) => { const x = M.G.j[eu].ch + (res || 0); return `Falta${c - x > 1 ? 'm' : ''} ${c - x} de chakra: custa ${c} e você tem ${x}.`; };
const KANKURO = 'vento-kankuro-marionetista', DANZO = 'fogo-danzo-shimura-lider-da-raiz';
const KUSHINA = 'fogo-kushina-uzumaki-pimenta-sangrenta';
const USO = {                                                  // o que o jutsu faz, em uma frase
  [KUSHINA]: 'Põe 1 Corrente em 1 ninja rival: 1 a menos de ATQ e de custo para os seus selos, até 3.',
  'fogo-danzo-shimura-lider-da-raiz': 'Sacrifica outro ninja da Raiz seu: Danzō ganha 1 Olho (até 3) e você compra 1 carta.',
  'fogo-itachi-uchiha-akatsuki': 'Deixa 1 ninja rival em ilusão e causa 2 de dano no fim do turno dele. Dano não o desperta.',
  'vento-gaara-kazekage': 'Paralisa 1 ninja rival. Repetido no mesmo ninja no turno seguinte, causa 5 de dano.',
  'fogo-sasuke-uchiha-genin': 'No próximo combate dele neste turno, sofre 2 de dano a menos.',
  'fogo-rock-lee-genin': 'Abre o próximo portão e fica mais forte. Cada uso custa 1 a mais.',
  'fogo-maito-gai-jonin': 'Abre os próximos portões. No 8º, ele é derrotado no fim do turno.',
  'fogo-naruto-uzumaki-modo-sabio': 'Cria 2 Clones das Sombras em espaços vazios.',
  'fogo-kakashi-hatake-ninja-que-copia': 'Copia uma palavra-chave de um ninja rival até o fim do seu próximo turno.',
  'fogo-minato-namikaze-quarto-hokage': 'Marca um espaço do rival, com ou sem ninja. No máximo 3 Marcas.',
  'chuva-hanzo': 'Envenena 1 ninja rival: ele sofre 1 no início de cada turno do dono e, com Hanzō em campo, tem 1 a menos de ATQ.',
  'vento-temari-jonin': 'Devolve 1 ninja rival de custo 3 ou menor, mais 1 por lua aberta. Depois, 1 de dano em todos os outros ninjas, os seus também.',
  'vento-kankuro-marionetista': 'Cria Karasu (ataca já), Kuroari (paralisa) ou Sanshōuo (protege), com um equipamento do seu deck, sem pagar.',
  'vento-chiyo-ancia-de-suna': 'Sacrifica 1 ninja seu e revive outro do seu cemitério que custe até 2 a mais. Se for a própria Chiyo, qualquer custo, e ela é banida.',
  'vento-sasori-areia-vermelha': 'Transforma em marionete sua 1 ninja do cemitério do rival. Ela ataca no próximo turno.',
  'vento-rasa-quarto-kazekage': 'Aumenta em 1 o seu chakra máximo.',
};
// Bloco da habilidade ativa: botão com o custo, o que faz e, se não der para usar, o motivo.
function jutsu(n) {
  const d = C[n.id], h = d.habilidade_ativa, s = d.magia_de_assinatura; let r = '';
  if (h) {
    const ops = minhasOps().filter(o => o.k === 'ativa' && o.uid === n.uid), q = M.pedido, faz = USO[n.id] || termo(h.texto), custo = M.custoAtiva(n);
    const nao = ops.length ? '' : M.G.ativo !== eu || !q || q.j !== eu || q.tipo !== 'acao' ? 'Só dá para usar no seu turno.' : n.par ? 'Não dá para usar: ele está paralisado.' : n.ilusao ? 'Não dá para usar: ele está em ilusão.' : n.bracos ? 'Não dá para usar: os braços dele estão selados.'
      : n.ativaTurno === M.G.turno ? 'Já usado neste turno.' : M.G.j[eu].ch < custo ? faltaChakra(custo) : ['vento-sasori-areia-vermelha', KANKURO].includes(n.id) ? (M.ninjas(eu).length > 4 ? 'Sem espaço livre no seu campo.' : n.id === KANKURO ? 'As três marionetes já estão em campo.' : 'Nenhum ninja no cemitério do rival.') : n.id === DANZO ? 'Precisa de outro ninja da Raiz seu em campo.' : n.id === 'fogo-minato-namikaze-quarto-hokage' ? 'Já há 3 Marcas em campo.' : n.id === 'vento-chiyo-ancia-de-suna' ? 'Nenhum ninja que possa voltar do seu cemitério.' : n.id === KUSHINA && M.ninjas(1 - eu).length ? 'Todos os ninjas do rival já têm 3 Correntes.' : !M.ninjas(1 - eu).length && /advers/.test(h.texto) ? 'O rival não tem ninjas para receber.' : 'Sem alvo possível agora.';
    r += `<div class="jutsu"><button class="bt" ${nao ? 'disabled' : ops[0].carta ? 'data-faz="escolherCarta"' : ops[0].alvo === undefined ? `data-op="${ops[0].i}"` : 'data-modo="ativa"'}>Usar ${h.nome}<small>${custo} chakra</small></button><p>${faz}${nao ? ` <b>${nao}</b>` : ''}</p></div>`;
  }
  if (s && M.G.j[eu].mao.some(c => c.id === n.id)) r += `<p class="dica">${s.nome} está na sua mão: toque na outra cópia de ${d.nome}.</p>`;
  return r;
}
const PRECISA = {                                              // por que a carta da mão não pode ser usada agora
  [KUSHINA]: 'Precisa da Kushina em campo e de um ninja rival para selar.',
  'fogo-correntes-seladoras': 'Precisa de um Uzumaki seu em campo e de um ninja rival com menos de 3 Correntes.',
  'fogo-romper-o-selo': 'Precisa de um Uzumaki seu que esteja guardando um ninja preso.',
  'fogo-heranca-da-kyubi': 'Use quando o rival agir ou num ataque. Precisa de um Uzumaki com um preso e de outro livre.',
  'fogo-selo-dos-oito-trigramas': 'Precisa de um espaço livre atrás.',
  'fogo-kunai-de-tres-pontas': 'Já há 3 Marcas em campo.',
  'fogo-segundo-passo': 'Precisa do Minato ou da Formação do Hiraishin em campo e de um ninja rival em espaço marcado.',
  'fogo-barreira-de-espaco-tempo': 'Use quando um ninja rival atacar e houver um ninja dele em espaço marcado.',
  'fogo-danzo-shimura-lider-da-raiz': 'Precisa do Danzō em campo com 3 Olhos e de 3 cartas da Raiz no seu cemitério.',
  'fogo-olho-de-shisui': 'Precisa do Danzō em campo e de um espaço livre atrás.',
  'neutra-desarmar-armadilhas': 'O rival não tem Suporte, Campo nem carta virada.',
  'neutra-pedido-de-reforcos': 'Não há ninja de custo 2 ou menor no seu deck.',
  'fogo-clone-na-frente': 'Use num combate do seu Naruto. Precisa de Ninjutsu e de um clone seu em campo.',
  'fogo-clone-explosivo': 'Precisa de um ninja com Ninjutsu e de um clone seu em campo.',
  'fogo-furacao-da-folha': 'Precisa de um ninja seu com Taijutsu em campo.',
  'neutra-pesos-de-treino': 'Precisa de um ninja seu com Taijutsu em campo e de um espaço livre atrás.',
  'neutra-bandagens-da-lotus': 'Precisa de um ninja seu com Taijutsu em campo e de um espaço livre atrás.',
  'neutra-jutsu-de-substituicao': 'Use quando um ninja rival atacar um ninja seu.',
  'fogo-treino-de-clones': 'Precisa de um Naruto seu e de um espaço livre em campo.',
  'vento-grande-rajada': 'Precisa de um ninja seu com Fūton em campo e de um ninja rival de custo 2 ou menor.',
  'vento-mecanismo-oculto': 'Precisa de uma marionete sua em campo e de um espaço livre atrás.',
  'neutra-kunai': 'Precisa de um ninja seu em campo e de um espaço livre atrás.',
  'vento-marionete-escudo': 'Use quando um ninja rival atacar. Precisa de uma marionete sua em campo, além de quem foi atacado.',
  'vento-sasori-areia-vermelha': 'Precisa de um espaço livre no seu campo.',
  'vento-chiyo-ancia-de-suna': 'Precisa de um espaço livre no seu campo.',
  'chuva-oracao-a-jashin': 'Precisa de um ninja seu em campo.',
  'chuva-chuva-de-agulhas': 'Precisa de um ninja rival que ainda não esteja envenenado.',
  'vento-troca-de-vida': 'Precisa de um ninja seu em campo para sacrificar.',
  'vento-pergaminho-de-marionetes': 'Precisa de um espaço livre atrás.',
  'vento-po-de-ouro': 'Seu chakra máximo já é 10.',
  'fogo-lamina-voadora': 'Precisa de um ninja seu com Ninjutsu e Fūton em campo.',
};
const faltaElem = f => { const l = M.faltaElemento(eu, f); return l.length ? `Precisa de um ninja seu com ${l.join(' e ')} em campo.` : ''; };
let vendo = null;
function painel() {
  const q = M.pedido, replay = REPLAY_.ligado || assistindo;
  if (minhaVez() && (q.tipo === 'resposta' || q.tipo === 'escolha')) {
    if (q.prop === 'esfera') {                                 // até 10 alvos: a faixa fica curta e a pessoa toca no ninja
      const ja = [...new Set(q.ja)].map(u => { const n = M.achar(u); return `${n.dono === eu ? 'seu ' : ''}${C[n.id].nome}: ${q.ja.filter(x => x === u).length}`; }).join(', ');
      return `<section class="painel pergunta" role="dialog" aria-label="Escolher"><h3>${q.txt}</h3><p class="dica">Toque em um ninja destacado. Pode repetir o mesmo. Já escolhido: ${ja}.</p></section>`;
    }
    if (q.prop === 'oferenda' && !grande) return `<section class="painel pergunta" role="dialog" aria-label="Escolher"><h3>${q.txt}</h3><p class="dica">Toque em um ninja seu. A etiqueta mostra o que o sacrifício dele faz.</p></section>`;
    if (q.prop === 'quanto') return `<section class="painel pergunta" role="dialog" aria-label="Escolher"><h3>${q.txt}</h3><div class="ops quantos">${q.ops.map((o, i) => `<button class="bt" data-op="${i}" aria-label="${o.txt}">${o.v}</button>`).join('')}</div></section>`;
    if (q.prop === 'marcar') return `<section class="painel pergunta" role="dialog" aria-label="Escolher"><h3>${q.txt}</h3><p class="dica">Toque em um espaço destacado do rival, com ou sem ninja.</p></section>`;
    if (vendo) resumo(vendo.id, vendo.n);
    return `<section class="painel pergunta" role="dialog" aria-label="${q.tipo === 'resposta' ? 'Responder' : 'Escolher'}"><h3>${termo(q.txt)}${q.tipo === 'resposta' ? '. Quer responder?' : ''}</h3><div class="ops">${q.ops.map((o, i) => `<button class="bt ${o.k === 'passar' ? 'forte' : ''}" data-op="${i}">${termo(o.txt)}${o.custo ? ` [${o.custo}]` : ''}</button>`).join('')}</div></section>`;
  }
  if (sel === null && !vendo) return '';
  const { t, ks, m } = opsSel();
  let id, n = null, f = null;
  if (vendo && sel === null) { id = vendo.id; n = vendo.n; }
  else { n = M.achar(sel); const c = !n && M.G.j[eu].mao.find(x => x.uid === sel); if (n) id = n.id; else if (c) { id = c.id; f = M.face(eu, c); } else return ''; }
  let a = '', mira = '';                                       // mira: o botão que fecha a carta para escolher o alvo na mesa
  if (t.length) {
    if (ks.includes('atacar') && modo === 'ativa') a += '<div class="ops"><button class="bt" data-modo="atacar">Voltar a atacar</button></div>';
    if (m.length && m[0].k === 'atacar') mira = 'Atacar'; else if (m.length && m[0].slot !== undefined) mira = 'Invocar'; else if (m.length) mira = 'Escolher alvo';
    const direto = m.find(o => o.alvo === undefined && o.slot === undefined);
    if (modo === 'ativa') a = `<p class="dica">${m[0].nome}: ${['vento-chiyo-ancia-de-suna', DANZO].includes(id) ? 'escolha quem será sacrificado' : 'escolha o alvo'}, toque em um ninja destacado em amarelo.</p>` + (a || '<div class="ops"><button class="bt" data-faz="semModo">Cancelar</button></div>');
    else if (m.length) a += direto ? `<div class="ops"><button class="bt forte" data-op="${direto.i}">${direto.txt}${direto.k === 'colocar' ? ` [${direto.custo}]` : ''}</button></div>` : m[0].k === 'atacar' ? `<p class="dica">Escolha quem atacar: toque no alvo ou arraste até ele.${guardioes().length ? ` ${guardioes().map(n => C[n.id].nome).join(' e ')} tem Guardião e precisa ser atacado antes dos outros${id === 'fogo-minato-namikaze-quarto-hokage' && M.ninjas(1 - eu).some(M.marcado) ? ', menos de quem está em espaço marcado' : ''}.` : ''}</p>` : `<p class="dica">Toque em ${m[0].slot !== undefined ? 'um espaço destacado para invocar' : 'um alvo destacado'}${f ? ', ou arraste a carta até ele' : ''}.</p>`;
  } else if (f && !replay && M.pedido && M.pedido.j === eu && M.pedido.tipo === 'acao') a = `<p class="dica">${f.categoria === 'resposta' ? PRECISA[f.id] || faltaElem(f) || 'Você poderá usar quando o rival agir ou num ataque.' : f.categoria === 'personagem' && M.G.j[eu].semInvocar ? 'Selado: você não pode invocar ninjas neste turno.' : !M.podePagar(eu, f) ? faltaChakra(f.custo, M.daReserva(eu, f)) : PRECISA[f.id] || faltaElem(f) || 'Não dá para jogar agora.'}</p>`;
  if (f && f.copia) a += '<p class="dica">Cópia dos Mil Jutsus: não pede ninja em campo e some no fim do seu turno.</p>';
  if (n && !replay && n.dono === eu && modo !== 'ativa') {
    const x = minhasOps().find(o => o.k === 'tirar' && o.uid === n.uid);
    if (x) a += `<div class="jutsu"><button class="bt" data-op="${x.i}">${x.txt}</button><p>Livra de Paralisia e ilusão e dá +2 de ATQ neste turno.${n.par && n.parPropria ? ' <b>A paralisia dos portões continua.</b>' : ''}</p></div>`;
    a += jutsu(n);
  }
  const dica = /<p class="dica">(Escolha quem atacar|Toque em )[^]*?<\/p>/, direta = m.length && m[0].alvo === undefined && m[0].slot === undefined;
  const naCarta = mira && !direta && modo !== 'ativa' ? `<div class="ops"><button class="bt forte" data-faz="mirar">${mira}</button></div>` + a.replace(dica, '') : a;
  const retrato = arte(daFace(id, f), 'retrato');
  return `<section class="painel resumo">${retrato}<button class="x" data-faz="fechar" aria-label="Fechar">×</button>${resumo(id, n, f, a, naCarta)}</section>`;
}
function mesaHTML() {
  const G = M.G, q = M.pedido, { m } = opsSel(), alvos = new Set(m.map(o => o.alvo).filter(x => x !== undefined)), slots = new Set(m.map(o => o.slot).filter(x => x !== undefined));
  if (minhaVez() && q.tipo === 'escolha') q.ops.forEach(o => o.alvo && alvos.add(o.alvo));
  const ops = minhasOps(), naMao = G.j[eu].mao.length, leque = i => `style="--k:${i - (naMao - 1) / 2}"`, el = 1 - eu;
  const mao = assistindo ? G.j[eu].mao.map((c, i) => `<div class="carta virada" ${leque(i)}></div>`).join('') : G.j[eu].mao.map((c, i) => { const f = M.face(eu, c), ok = ops.some(o => o.uid === c.uid); return cartaHTML(c.id, { face: f, cls: (sel === c.uid ? 'sel ' : '') + (ok ? 'pronta' : 'cara'), estilo: `--k:${i - (naMao - 1) / 2}`, attr: `data-uid="${c.uid}"` }); }).join('');
  return barra(el, alvos) + ladoDaMesa(el, alvos, slots) + faixa() + ladoDaMesa(eu, alvos, slots) + barra(eu, alvos) + `<div class="mao" style="--n:${naMao};--v:${Math.max(1, naMao - 1)}" ${assistindo ? `role="img" aria-label="Mão de ${G.j[eu].nome}: ${G.j[eu].mao.length} cartas"` : ''}>${mao}</div><p id="aviso" role="status" ${aviso ? '' : 'hidden'}>${aviso || ''}</p>`;
}
function porNaMesa(html) {
  $('#mesa').innerHTML = html;
  $('#mesa').style.setProperty('--agora', `-${Math.round(performance.now() % 60000)}ms`);   // as auras seguem de onde estavam
  LEQUE.refazer();
}
function desenhar() {
  const G = M.G, q = M.pedido, voa = FX.ligado && anim.some(e => e.t === 'dano' && e.slot === 'jogador' && e.de) ? 1400 : 0;
  porNaMesa(mesaHTML()); verAtaques(); anim = []; setaDoAtaque(); FX.guardar(); pintarTempo();
  if (cartaAberta && q !== cartaAberta.pedido && minhaVez() && q.tipo !== 'acao') { cartaAberta = null; fecharCamada(); }   // chegou uma pergunta
  else if (cartaAberta && cartaAberta.mesa && q !== cartaAberta.pedido) { if (sel !== null || vendo && (!vendo.n || M.achar(vendo.n.uid))) abrirDaMesa(); else { cartaAberta = null; fecharCamada(); } }   // as ações mudaram
  if (G.fim && $('.simNao')) fecharCamada();                   // a partida acabou antes da resposta
  if (REPLAY_.ligado) return;                                  // sem perguntas nem tela de fim
  if (minhaVez() && q.tipo === 'mulligan') telaTroca();
  else if (G.fim) setTimeout(telaFim, (FX.ligado && G.fim.vencedor >= 0 ? FX.esperaFim : 700) + voa);
}
const abrir = h => { $('#camada').innerHTML = `<div class="folha" role="dialog">${M && M.pedido ? tempoHTML(eu) : ''}${h}</div>`; $('#camada').hidden = false; pintarTempo(); };
const fecharCamada = () => { cartaAberta = null; SEGURAR.fechar(); $('#camada').hidden = true; };
const botaoTroca = () => trocas.length ? `Trocar ${trocas.length} carta${trocas.length > 1 ? 's' : ''}` : 'Manter a mão';
function telaTroca() {
  const G = M.G;
  abrir(`<h2>Troca inicial</h2><p>${G.primeiro === eu ? 'Você começa.' : 'O rival começa. Você tem 1 carta a mais e a moeda de Chakra.'}</p><p class="comoTroca">${toque ? 'Toque para trocar, segure para ler.' : 'Clique para trocar, pare o mouse na carta para ler.'}</p><div class="troca trocaInicial">${G.j[eu].mao.map(c => cartaHTML(c.id, { face: M.face(eu, c), attr: `data-troca="${c.uid}" aria-pressed="${trocas.includes(c.uid)}"` })).join('')}</div><button class="bt forte" data-faz="trocar" aria-live="polite">${botaoTroca()}</button>`);
  $('#camada .folha').classList.add('folhaTroca');
}
// Muda só a carta e o botão: refazer a tela no meio de um gesto perderia o dedo.
function marcarTroca(b) {
  const u = +b.dataset.troca, sim = !trocas.includes(u);
  trocas = sim ? trocas.concat(u) : trocas.filter(x => x !== u);
  b.setAttribute('aria-pressed', sim); $('#camada [data-faz=trocar]').textContent = botaoTroca();
}
function telaFim() {
  if (!M || !M.G.fim) return; const f = M.G.fim;
  if (assistindo) {
    if (!$('#camada').hidden && $('.fimAssistido')) return;
    const nome = p => M.G.j[p].nome; $('#virar').hidden = true;
    abrir(`<h2 class="fimAssistido">${f.vencedor < 0 ? 'Empate' : `${nome(f.vencedor)} venceu`}</h2><p>${f.motivo === 'A vida do adversário acabou' ? `A vida de ${nome(1 - f.vencedor)} acabou` : f.motivo}. A partida durou ${M.G.turno} turnos.</p><p>Na sala, os dois continuam nos lugares. Quando um deles deixar o seu, você pode assumir.</p><div class="lado"><button class="bt forte" data-faz="aSala">Voltar à sala</button><button class="bt" data-faz="menu">Sair da sala</button></div>`);
    return;
  }
  $('#virar').hidden = true;                // esta tela cabe em pé: o aviso de virar não pode cobrir a revanche
  if (emTeste) { abrir(`<h2>${f.vencedor < 0 ? 'Empate' : f.vencedor === eu ? 'Vitória' : 'Derrota'}</h2><p>Duelo de teste, com as suas edições. Durou ${M.G.turno} turnos.</p><div class="lado"><button class="bt forte" data-faz="menu">Voltar ao editor</button><button class="bt" data-faz="testarDeNovo">Jogar de novo</button></div>`); return; }
  abrir(`<h2>${f.vencedor < 0 ? 'Empate' : f.vencedor === eu ? 'Vitória' : 'Derrota'}</h2><p>${f.motivo === 'A vida do adversário acabou' ? (f.vencedor === eu ? 'A vida do rival acabou' : 'Sua vida acabou') : f.motivo}. A partida durou ${M.G.turno} turnos.</p><div class="lado">${rede ? '' : '<button class="bt forte" data-faz="denovo">Revanche</button><button class="bt" data-faz="revancheDeck">Revanche com outro deck</button>'}${rede ? '<button class="bt" data-faz="darVez">Dar a vez a outra pessoa</button>' : ''}<button class="bt" data-faz="rever">Rever partida</button><button class="bt" data-faz="menu">${rede ? 'Sair da sala' : 'Voltar ao menu'}</button></div>`);
  if (rede) { $('#camada .lado').insertAdjacentHTML('beforebegin', '<div class="revanche"></div>'); pintarRevanche(); }
}
/* Só este pedaço da tela de fim muda com o que o rival faz. */
function pintarRevanche() {
  const e = $('#camada .revanche'); if (!e || !rede || assistindo || !M || $('#camada').hidden) return;
  const r = rede.rival(), bt = t => `<button class="bt forte" data-faz="revanche">${t}</button>`;
  const h = r.saiu ? `<p role="status">${r.nome} deixou o lugar. Na sala, outra pessoa pode assumir.</p><button class="bt forte" data-faz="aSala">Voltar à sala</button>`
    : r.quer ? `<p role="status"><b>${r.nome} quer revanche!</b> Vocês podem manter ou trocar o deck.</p>${bt('Aceitar revanche')}`
      : `<p role="status">${aviso || 'Na revanche, vocês voltam à sala e podem manter ou trocar o deck.'}</p>${bt('Pedir revanche')}`;
  if (e.dataset.h !== h) { e.dataset.h = h; e.innerHTML = h; }
}
function telaRegistro() {
  abrir(`<h2>Log de batalha</h2><div class="registro">${M.G.registro.map(l => `<div class="${l.startsWith('—') ? 't' : ''}">${l}</div>`).join('')}</div><div class="lado"><button class="bt forte" data-faz="voltar">Voltar ao ${REPLAY_.ligado ? 'replay' : 'jogo'}</button>${M.G.fim || REPLAY_.ligado ? '' : emTeste ? '<button class="bt" data-faz="menu">Voltar ao editor</button>' : (rede ? `<button class="bt" data-faz="menu">${assistindo ? 'Sair da sala' : 'Sair sem desistir'}</button>` : '') + (assistindo ? '' : '<button class="bt" data-faz="desistir">Desistir da partida</button>')}${botaoEfeitos()}</div>`);
  const r = $('.registro'); r.scrollTop = r.scrollHeight;
}
/* Pede confirmação antes de desistir. A partida continua por trás da janela. */
let desistindo = null;                                         // disse sim no meio de uma animação: vale assim que ela acabar
function telaDesistir() {
  abrir('<h2>Desistir da partida?</h2><p>Desistir conta como derrota.</p><div class="lado simNao"><button class="bt" data-faz="desistirSim">Sim</button><button class="bt forte" data-faz="desistirNao">Não</button></div>');
  $('[data-faz=desistirNao]').focus();
}
function desistir() {
  fecharCamada(); if (M.G.fim) return;
  if (animando) { desistindo = M; return; }
  desistindo = null;
  if (rede) { rede.enviar('desiste' + eu, 1); REDE.acabou(true); }
  M.desistir(eu); clearTimeout(relogio); desenhar();
}
function telaCemiterio(p, ban) { const c = ban ? M.G.j[p].banidas || [] : M.G.j[p].cemiterio; abrir(`<h2>${ban ? 'Banidas' : 'Cemitério'}: ${M.G.j[p].nome}</h2>${c.length ? `<div class="troca">${c.map(id => cartaHTML(id, { face: { nome: C[id].nome, custo: C[id].custo, categoria: C[id].categoria }, attr: `data-carta="${id}" data-lista="${p}-${ban ? 1 : 0}"` })).join('')}</div>` : '<p>Nenhuma carta ainda.</p>'}<button class="bt forte" data-faz="voltar">Voltar ao jogo</button>`); }

// Marionete Humana: a escolha é entre cartas do cemitério, e não entre ninjas da mesa.
function telaEscolherCarta() {
  const ops = minhasOps().filter(o => o.k === 'ativa' && o.uid === sel && o.carta); if (!ops.length) return;
  abrir(`<h2>${ops[0].nome}</h2><p>${C[ops[0].carta].ficha ? 'Escolha a marionete.' : 'Escolha o ninja que vira sua marionete.'} Custa ${ops[0].custo} de chakra.</p><div class="troca">${ops.map(o => cartaHTML(o.carta, { face: { nome: C[o.carta].nome, custo: C[o.carta].custo, categoria: C[o.carta].categoria }, attr: `data-usa="${o.i}" data-carta="${o.carta}"` })).join('')}</div><button class="bt forte" data-faz="voltar">Cancelar</button>`);
}

// ---------- toques ----------
document.addEventListener('click', e => {
  if (e.target.id === 'camada' && cartaAberta) { fecharCarta(); return; }
  if (e.target.id === 'camada' && !M && $('.folhaRegras,.folhaDeck')) { e.target.hidden = true; return; }
  const b = e.target.closest('button'); if (!b || b.disabled) return; const d = b.dataset;
  if (d.faz === 'girar') { girar(); return; }
  if (d.faz === 'emPe') { ficarEmPe = true; $('#virar').hidden = true; return; }
  if (M && d.faz === 'desistirSim') return desistir();         // respondem mesmo durante uma animação
  if (M && d.faz === 'desistirNao') return fecharCamada();
  if (animando || arrastou) { arrastou = false; return; }
  if (PREPARO_.toque(d, b)) return;
  if (!M && INICIO_.toque(d)) return;
  if (d.faz === 'jogar') { preparoPC(); return; }
  if (d.faz === 'denovo') { if (DECKS.vale(DECKS.achar(op.deck))) { vendo = null; comecar(config.decks[1]); } else preparoPC(config.decks[1]); return; }
  if (emTeste && d.faz === 'testarDeNovo') { fecharCamada(); testar(); return; }
  if (M && d.faz === 'revancheDeck') { preparoPC(config.decks[1]); return; }
  if (rede && M && (d.faz === 'revanche' || d.faz === 'aSala')) { voltarASala(d.faz === 'revanche'); return; }
  if (rede && M && d.faz === 'darVez') { rede.levantar(); voltarASala(false); return; }
  if (d.faz === 'oficina') { PREPARO_.oficina(); return; }
  if (d.faz === 'fecharCarta' && !M) { fecharCarta(); return; }
  if (d.faz === 'menu') { if (rede) sairDaSala(); else menu(); return; }
  if (d.faz === 'entrarConta') { CONTA.entrar(); return; }
  if (d.faz === 'sairConta') { CONTA.sair(); return; }
  if (d.faz === 'instalar') { instalar(); return; }
  if (d.faz === 'fecharInst') { $('#camada').hidden = true; return; }
  if (d.faz === 'criarSala') { naRede(() => REDE.criar()); return; }
  if (d.assento) { REDE.sou.chamar($('#camada [name=nomeSala]').value); entrarSala(REDE.entrar(sala.codigo, d.assento === 'novo' ? null : sala.duelo[+d.assento].p)); return; }
  if (d.faz === 'entrarSala') return;                          // o formulário cuida
  if (d.faz === 'retomar') { entrarSala(REDE.salvo()); return; }
  if (d.faz === 'esquecerSala') { REDE.esquecer(); menu(); return; }
  if (d.faz === 'copiar') { navigator.clipboard.writeText(d.link).then(() => { b.textContent = 'Link copiado'; }, () => { b.textContent = 'Copie o código acima'; }); return; }
  if (d.faz === 'efeitos' && !M) { FX.trocar(); menu(); return; }
  if (!M) return;
  if (d.faz === 'efeitos') { FX.trocar(); telaRegistro(); return; }
  if (d.faz === 'registro') return telaRegistro();
  if (d.faz === 'rever') { HISTORICO.abrir(HISTORICO.ultima.id).then(rever); return; }
  if (d.faz === 'escolherCarta') return telaEscolherCarta();
  if (d.usa) { vendo = null; fecharCamada(); responder(+d.usa); return; }
  if (d.faz === 'chat') return CHAT.mostrar();
  if (d.faz === 'voltar') return fecharCamada();
  if (d.faz === 'desistir') return telaDesistir();
  if (d.faz === 'fechar') { sel = vendo = null; desenhar(); return; }
  if (d.faz === 'trocar') { const t = trocas; trocas = []; vendo = null; fecharCamada(); responder(t); return; }
  if (d.troca) { marcarTroca(b); return; }
  if (d.faz === 'mirar') { cartaAberta = null; fecharCamada(); return; }
  if (d.faz === 'fecharCarta') { fecharCarta(); return; }
  if (d.lista) { const [p, ban] = d.lista.split('-'); telaCarta({ id: d.carta }, () => telaCemiterio(+p, ban === '1')); return; }
  if (d.cem) return telaCemiterio(+d.cem);
  if (d.ban) return telaCemiterio(+d.ban, true);
  if (cartaAberta && cartaAberta.mesa) fecharCamada();         // jogou ou vai mirar: a carta sai da frente
  if (d.faz === 'semModo') { modo = null; desenhar(); return; }
  if (d.modo) { modo = d.modo; desenhar(); return; }
  if (d.op) { vendo = null; responder(+d.op); return; }
  if (d.ver) { sel = null; vendo = { id: d.ver }; desenhar(); abrirDaMesa(); return; }
  if (d.alvo && minhaVez() && M.pedido.tipo === 'escolha') { const i = M.pedido.ops.findIndex(o => String(o.alvo) === d.alvo); if (i >= 0) { vendo = null; responder(i); } return; }   // Romper o Selo no jogador
  const { m } = opsSel();
  if (d.alvo || d.slot) { const o = m.find(x => d.alvo ? x.alvo === d.alvo : x.slot === +d.slot); if (o) { vendo = null; responder(o.i); } return; }
  if (d.uid) {
    const u = +d.uid, q = M.pedido;
    if (minhaVez() && q.tipo === 'escolha') { const z = M.achar(u), i = q.ops.findIndex(o => o.k === 'espaco' ? z && o.p === z.dono && o.slot === z.slot : o.alvo === u); if (i >= 0) { vendo = null; responder(i); return; } }
    const o = sel !== null && m.find(x => x.alvo === u); if (o) { vendo = null; responder(o.i); return; }
    const n = M.achar(u);
    if (n && n.dono !== eu && modo === 'atacar' && m.length) { avisarGuardiao(n); return; }
    if (sel === u && !toque) { sel = vendo = null; }
    else if (n && (n.dono !== eu || !minhasOps().some(x => x.uid === u))) { sel = null; vendo = { id: n.id, n }; }
    else { sel = u; modo = vendo = null; }
    desenhar(); abrirDaMesa();
  }
});
document.addEventListener('submit', e => { e.preventDefault(); op.codigo = e.target.codigo.value.toUpperCase(); procurarSala(); });
document.addEventListener('input', e => { if (e.target.name === 'codigo') op.codigo = e.target.value.toUpperCase(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !M && cartaAberta) fecharCarta(); else if (e.key === 'Escape' && !M && $('.folhaRegras,.folhaDeck')) $('#camada').hidden = true; else if (e.key === 'Escape' && M && !animando) { if (cartaAberta) fecharCarta(); else if (!$('#camada').hidden && !M.G.fim && !(M.pedido && M.pedido.tipo === 'mulligan')) fecharCamada(); else if (sel !== null || vendo) { sel = vendo = null; desenhar(); } } });
const PREPARO_ = PREPARO({ C, D, arte, cor, kanji, op, termo, guardado, menu, verCarta: id => telaCarta({ id }), inicio: () => INICIO_, voltarAoInicio(id) { if (id) INICIO_.mostrar(id); menu(); scrollTo(0, 0); } });
const INICIO_ = INICIO({ C, D, arte, kanji, op, guardado, menu, abrir, niveis: NIVEIS, tipos: TIPO, salva: () => REDE.salvo(), rever, baixar: p => VIDEO_.baixar(p), rede: () => ({ ocupado, erro: erroNet }), efeitos: () => FX.ligado, instalado: jaInstalado, palavras: () => Object.keys(REGRA).filter(k => D.cartas.some(c => (c.palavras_chave || []).some(x => x.id === k) || (c.texto || '').includes(REGRA[k][0]))).map(k => [REGRA[k][0] + (REGRA[k][1].length ? ' X' : ''), REGRA[k][1]('X')]),
  verCarta: (id, volta) => telaCarta({ id }, volta), oficina: () => PREPARO_.oficina(), editar: id => PREPARO_.editar(id), criar: base => PREPARO_.criar(base) });
/* Replay: a mesma mesa, comandada por js/replay.js. A cada pulo a partida é refeita do começo, sem animação. */
let voltaAoHistorico = false, voltaASala = false;             // da tela de fim online, o replay volta para a sala, onde ainda cabe a revanche
const voce = () => REPLAY_.ligado ? REPLAY_.meu : eu;          // no replay dá para olhar do lado do rival
const vezDe = p => assistindo ? `Vez de ${M.G.j[p].nome}` : p === voce() ? 'Sua vez' : 'Vez do rival';
const jogar = x => { if (x.desiste !== undefined) M.desistir(x.desiste); else M.responder(x.r); };
const REPLAY_ = REPLAY({ pausa, animando: () => animando,
  entrar(cfg) { preparar(cfg.decks); $('#menu').hidden = true; $('#mesa').hidden = false; pedirParaVirar(); },
  mesa(cfg, lado, passos) { fecharCamada(); novaMesa(cfg, lado); passos.forEach(jogar); lido = M.G.eventos.length; desenhar(); },
  andar(x) { sel = modo = vendo = null; if (cartaAberta) fecharCamada(); jogar(x); return seguir(); },
  baixar: p => VIDEO_.baixar(p), desenhar: () => desenhar(),
  sair() { const s = voltaASala && REDE.salvo(); menu(); if (s) entrarSala(s); else if (voltaAoHistorico) INICIO_.toque({ ini: 'ir', id: 'historico' }); },
});
function rever(p, parado) { voltaASala = REPLAY_.ligado ? voltaASala : !!(rede && M && M.G.fim); voltaAoHistorico = !M || REPLAY_.ligado && voltaAoHistorico; menu(); REPLAY_.abrir(p, parado === true); }
const VIDEO_ = VIDEO({ C, kanji, abrir, fechar: fecharCamada, rever, replay: REPLAY_, efeitos: { get ligado() { return FX.ligado; }, trocar: () => FX.trocar() } });
const FX = EFEITOS({ C, get M() { return M; }, get G() { return cena ? cena.G : M && M.G; }, atq: n => cena ? cena.atq.get(n.uid) : M.atk(n), get eu() { return eu; }, get voce() { return voce(); }, get assistindo() { return assistindo; }, vezDe, get vel() { return REPLAY_.vel; }, lugar, centro, pausa, arte, cor, cartaHTML });
/* Cartas publicadas pelo editor: o jutsu novo usa o efeito escolhido lá, e o nome trocado segue com o efeito do nome antigo. */
D.cartas.filter(c => c.criada).forEach(c => [c.categoria !== 'personagem' && c, c.habilidade_ativa, c.magia_de_assinatura].forEach(h => { if (h) FX.vestir(h.nome, c.visual, c.id); }));
Object.entries(window.DO_EDITOR.antes).forEach(([id, a]) => { if (C[id] && C[id].nome !== a.nome) FX.apelido(C[id].nome, a.nome); });
window.TELA = { video: VIDEO_, efeitos, cartao, get M() { return M; }, get eu() { return eu; }, get assistindo() { return assistindo; } };
menu();
if (!window.SO_EDITOR) { // recarregou a página numa sala recente: volta sozinho
  const s = REDE.salvo();
  if (s && !s.saiu && Date.now() - (s.quando || 0) < (s.fim ? 3 : 30) * 60000 && (!op.codigo || op.codigo === s.codigo)) { erroNet = 'Voltando à sala…'; menu(); erroNet = ''; entrarSala(s); }
  else if (op.codigo) procurarSala();                          // abriu o link de uma sala
}
})();
