/* Duelo online pelo Firebase Realtime Database (REST + EventSource, sem biblioteca).
 * A sala guarda a semente, quem está nela, os decks e a lista de respostas. Cada navegador roda o mesmo motor.
 * Todo mundo entra pelo mesmo link. Quem vai lutar assume um dos dois lugares; os outros assistem.
 * O banco só aceita a primeira gravação de cada chave de "jogadas", e é isso que decide as disputas. As chaves:
 *   g-<pessoa>-<n>    entrou ({ n: nome }) ou saiu (0): vale a de maior n
 *   a<lugar>-<n>      quem ficou com o lugar ({ p: pessoa, n: nome }) ou 0, se ficou livre: vale a de maior n
 *   c0001, c0002…     conversa
 *   e, de cada duelo (o segundo leva r1- na frente, o terceiro r2-, …):
 *   deck<lugar>-<n>   o deck de quem assumiu o lugar naquele n
 *   comeca            { n: [n do lugar 0, n do lugar 1] }: o duelo começou, com essas duas pessoas
 *   0, 1, 2…          as jogadas; i<n>, o começo da contagem de cada uma; desiste<lugar>; quer<lugar>, pedido de revanche
 * Limite conhecido: quem abrir as ferramentas do navegador consegue ver a mão dos outros.
 */
(function (raiz) {
'use strict';
const BANCO = FIREBASE.databaseURL, VERSAO = 31, GUARDA = 'duelo-online', QUEM = 'quem-sou';
const AUSENTE = 45000, ABANDONOU = 120000;                   // sem sinal de quem está num lugar: avisa; depois, outra pessoa pode ficar com ele
const LETRAS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const url = (c, p) => `${BANCO}/salas/${c}${p ? '/' + p : ''}.json`;
const sorte = n => { const a = new Uint32Array(n); crypto.getRandomValues(a); return a; };
const espera = ms => new Promise(r => setTimeout(r, ms));
const obj = v => v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).filter(([, x]) => x !== null).map(([k, x]) => [k, obj(x)])) : v;
const ler = s => { try { return JSON.parse(s); } catch (e) { return null; } };

async function gravar(c, p, v) {
  const r = await fetch(url(c, p), { method: 'PUT', body: JSON.stringify(v) });
  if (r.ok) return true;
  if (r.status === 401 || r.status === 403) return false;       // já existe ou não pode
  throw new Error('rede ' + r.status);
}
async function buscar(c) { const r = await fetch(url(c)); if (!r.ok) throw new Error('rede ' + r.status); return obj(await r.json()); }

const salvo = () => ler(localStorage.getItem(GUARDA));
const guardar = s => { s.quando = Date.now(); localStorage.setItem(GUARDA, JSON.stringify(s)); };
const esquecer = () => localStorage.removeItem(GUARDA);
/* O duelo acabou, mas a sala continua guardada: ainda pode haver outro. */
const acabou = sim => { const s = salvo(); if (s && !!s.fim !== sim) { s.fim = sim; guardar(s); } };

/* Saiu da sala por vontade própria: recarregar a página não traz de volta. */
const saiu = () => { const s = salvo(); if (s) { s.saiu = true; guardar(s); } };

/* Quem é a pessoa nas salas: um código deste navegador e o nome que os outros veem. */
const nomeLimpo = t => DECKS.limpo(t).slice(0, 16).trim();
const sou = (() => {
  let q = ler(localStorage.getItem(QUEM)); if (!q || !/^[a-z0-9]{10}$/.test(q.id)) q = { id: [...sorte(10)].map(x => (x % 36).toString(36)).join(''), nome: 'Ninja ' + (10 + sorte(1)[0] % 90) };
  const por = () => { try { localStorage.setItem(QUEM, JSON.stringify(q)); } catch (e) { /* sem armazenamento */ } }; por();
  return { get id() { return q.id; }, get nome() { return nomeLimpo(q.nome) || 'Ninja'; }, chamar(t) { t = nomeLimpo(t); if (t) { q.nome = t; por(); } } };
})();

// ---------- ler a sala ----------
const antes = k => k ? `r${k}-` : '';
/* Última entrada de uma lista gravada como <raiz>0, <raiz>1, … */
function ultima(js, raiz) { let n = -1; while (js[raiz + (n + 1)] !== undefined) n++; return { n, v: n < 0 ? null : ler(js[raiz + n]) }; }
const lugarDe = (js, j) => { const { n, v } = ultima(js, `a${j}-`); return { n, p: v && typeof v.p === 'string' ? v.p : null, nome: v && nomeLimpo(v.n) || 'Ninja' }; };
function genteDe(js) {
  const l = new Map(); Object.keys(js).forEach(k => { const m = /^g-([a-z0-9]{10})-0$/.exec(k); if (m) { const v = ultima(js, `g-${m[1]}-`).v; if (v) l.set(m[1], nomeLimpo(v.n) || 'Ninja'); } });
  return l;
}
const comecoDe = (js, k) => { const c = ler(js[antes(k) + 'comeca'] || null); return c && Array.isArray(c.n) ? c.n : null; };
const quantos = js => { let k = 0; while (comecoDe(js, k)) k++; return k; };
/* Tudo o que define o duelo k, igual em todos os aparelhos. Nulo se um dos decks não vale. */
function dueloDe(sala, k) {
  const js = sala.jogadas || {}, c = comecoDe(js, k), m = c.map((n, j) => ler(js[`${antes(k)}deck${j}-${n}`] || null)), ds = m.map(DECKS.daRede); if (!ds[0] || !ds[1]) return null;
  const quem = c.map((n, j) => { const v = ler(js[`a${j}-${n}`] || null) || {}; return { n, p: v.p, nome: genteDe(js).get(v.p) || nomeLimpo(v.n) || 'Ninja' }; });
  return { k, quem, decks: ds.map(d => d.meu ? d : d.id), semente: (ler(sala.dados).semente ^ m[0].s ^ m[1].s) >>> 0 };
}
/* Joga o duelo k de uma vez para saber se já acabou. Um duelo que não dá para refazer conta como acabado. */
function terminou(sala, k) {
  const d = dueloDe(sala, k), js = sala.jogadas || {}; if (!d) return true;
  try {
    const M = raiz.MOTOR.criarPartida({ semente: d.semente, decks: d.decks, nomes: ['1', '2'] });
    for (let j; M.pedido && (j = ler(js[antes(k) + M.respostas.length] || null));) M.responder(j[1]);
    return !!M.G.fim || [0, 1].some(j => js[`${antes(k)}desiste${j}`] !== undefined);
  } catch (e) { return true; }
}

const SALA = window.TESTE ? 'teste-' + VERSAO : VERSAO;   // sala de teste e sala da oficial não se misturam

// Quem cria a sala também entra sem lugar: assume um lá dentro, se for lutar.
async function criar() {
  for (let i = 0; i < 5; i++) {
    const codigo = [...sorte(6)].map(x => LETRAS[x % LETRAS.length]).join('');
    if (await gravar(codigo, 'dados', JSON.stringify({ v: SALA, semente: sorte(1)[0] }))) { return entrar(codigo); }
  }
  throw new Error('Não consegui criar a sala.');
}
/* Olha a sala antes de entrar: quem está nela, se há um duelo e se este aparelho já esteve lá. */
async function espiar(codigo) {
  codigo = codigo.trim().toUpperCase();
  if (codigo.length !== 6) throw new Error('O código tem 6 letras ou números.');
  const s0 = salvo(); if (s0 && s0.codigo === codigo) return { codigo, meu: s0 };
  const sala = await buscar(codigo), d = sala && ler(sala.dados);
  if (!d) throw new Error('Não achei essa sala. Confira o código.');
  if (d.v !== SALA) throw new Error('Vocês estão com versões diferentes do jogo. Atualizem a página.');
  const js = sala.jogadas || {}, k = quantos(js) - 1, x = k >= 0 && !terminou(sala, k) ? dueloDe(sala, k) : null;
  const caiu = j => Math.abs(Date.now() - ((sala.presenca || {})[j] || 0)) > AUSENTE;
  return { codigo, gente: genteDe(js).size, duelo: x && x.quem.map((q, j) => ({ nome: q.nome, p: q.p, caiu: caiu(j) })) };
}
/* pessoa: retoma o lugar de quem caiu no meio do duelo, vindo de outro navegador ou aparelho. */
function entrar(codigo, pessoa) { const s = { codigo, p: pessoa || undefined }; guardar(s); return s; }

/* av: { sala(estado), pronta({ eu, nomes, decks, semente }), invalido(), mudou(), chat(), conexao(texto|null), conflito(), sumiu(), versao() }
   Em pronta, eu é 0 ou 1 para quem luta e nulo para quem assiste. */
function conectar(s, av) {
  const pessoa = s.p || sou.id;
  let sala = {}, fonte = null, viva = true, fila = Promise.resolve(), filaChat = Promise.resolve(), falhou = false, caiu = false, parou = false, sinal = Date.now();
  let duelo = null, visto = -2, comecando = -1;                // duelo: o que está na mesa; visto: o último que já foi para a mesa ou já tinha acabado (-2: ainda não olhou)
  let anotando = false, indo = false, renomeia = null;
  const batida = [0, 1].map(() => ({ v: null, t: Date.now() }));   // último sinal de quem está em cada lugar, no relógio deste aparelho
  const jogadas = () => sala.jogadas || {}, lugar = j => lugarDe(jogadas(), j);
  const meuLugar = () => { const j = [0, 1].findIndex(x => lugar(x).p === pessoa); return j < 0 ? null : j; };
  const calado = j => Date.now() - batida[j].t;
  const daqui = chave => antes(duelo.k) + chave;
  const por = (caminho, v) => {
    const ks = caminho.split('/').filter(Boolean); v = obj(v);
    if (!ks.length) { sala = v || {}; return; }
    let o = sala; ks.slice(0, -1).forEach(k => { o = o[k] = o[k] || {}; });
    if (v === null) delete o[ks[ks.length - 1]]; else o[ks[ks.length - 1]] = v;
  };
  const tentar = (chave, v) => gravar(s.codigo, 'jogadas/' + chave, JSON.stringify(v));

  // ---------- quem está na sala ----------
  const anotado = () => ultima(jogadas(), `g-${pessoa}-`);
  function anotar() {
    const { n, v } = anotado(); if (anotando || indo || !viva || v && v.n === sou.nome) return;
    anotando = true; tentar(`g-${pessoa}-${n + 1}`, { n: sou.nome }).catch(() => {}).finally(() => { anotando = false; });
  }
  // keepalive: o aviso chega mesmo com a página fechando.
  const despedir = () => { const { n, v } = anotado(); if (v) fetch(url(s.codigo, `jogadas/g-${pessoa}-${n + 1}`), { method: 'PUT', body: '"0"', keepalive: true }).catch(() => {}); };
  function estado() {
    const js = jogadas(), k = visto + 1, g = genteDe(js), eu = meuLugar();
    const deck = j => { const l = lugar(j); return l.p ? DECKS.daRede(ler(js[`${antes(k)}deck${j}-${l.n}`] || null)) : null; };
    const lugares = [0, 1].map(j => { const l = lugar(j); return { livre: !l.p, eu: !!l.p && l.p === pessoa, nome: g.get(l.p) || l.nome, feito: !!deck(j), ausente: !!l.p && j !== eu && calado(j) > AUSENTE, vago: !!l.p && j !== eu && calado(j) > ABANDONOU }; });
    const sentados = [0, 1].map(j => lugar(j).p);
    return { pronta: true, eu, meu: eu === null ? null : deck(eu), lugares, plateia: [...g].filter(([p]) => !sentados.includes(p)).map(([p, nome]) => ({ nome, eu: p === pessoa })) };
  }

  // ---------- andamento ----------
  function tratar() {
    const a = ler(sala.dados); if (a && a.v !== SALA) { av.versao(); return; } if (!a) { av.sumiu(); return; }
    [0, 1].forEach(j => { const v = `${lugar(j).n}/${(sala.presenca || {})[j]}`; if (v !== batida[j].v) { batida[j].v = v; batida[j].t = Date.now(); } });
    anotar();
    const n = quantos(jogadas()) - 1;
    if (visto === -2) visto = n < 0 || terminou(sala, n) ? n : n - 1;
    if (n > visto) {
      const d = dueloDe(sala, n); visto = n; if (!d) { av.invalido(); return; }
      const j = d.quem.findIndex(q => q.p === pessoa); duelo = Object.assign(d, { eu: j < 0 ? null : j }); parou = false;
      av.pronta({ eu: duelo.eu, nomes: d.quem.map(q => q.nome), decks: d.decks, semente: d.semente }); bater();
    }
    situacao();
    if (duelo) { av.mudou(); av.chat(); }
  }
  function mostrarSala() {
    if (duelo || visto === -2) return; const e = estado(), k = visto + 1; av.sala(e);
    // Os dois confirmaram: um deles registra o começo. Se os dois tentarem, vale o primeiro.
    if (e.eu !== null && e.lugares.every(l => l.feito) && comecando !== k) { comecando = k; mandar(antes(k) + 'comeca', { n: [0, 1].map(j => lugar(j).n) }, true); }
  }
  function situacao() {
    const some = duelo ? [0, 1].find(j => j !== duelo.eu && calado(j) > AUSENTE) : undefined;
    av.conexao(caiu || falhou ? 'Sem conexão. Tentando de novo…' : some === undefined ? null : `${duelo.eu === null ? duelo.quem[some].nome : 'O rival'} parece desconectado`);
    mostrarSala();
  }
  function abrir() {
    if (fonte) fonte.close();
    sinal = Date.now(); fonte = new EventSource(url(s.codigo));
    fonte.addEventListener('keep-alive', () => { sinal = Date.now(); });
    fonte.addEventListener('put', e => { if (!viva) return; const m = JSON.parse(e.data); caiu = false; sinal = Date.now(); por(m.path, m.data); tratar(); });
    fonte.addEventListener('patch', e => { if (!viva) return; const m = JSON.parse(e.data); Object.entries(m.data).forEach(([k, v]) => por(m.path + '/' + k, v)); tratar(); });
    fonte.onerror = () => { if (!viva) return; caiu = true; situacao(); if (fonte.readyState === 2) setTimeout(() => viva && caiu && abrir(), 3000); };
  }
  const bater = () => {
    if (viva && !document.hidden) {
      const j = duelo && duelo.eu !== null ? duelo.eu : meuLugar(); if (j !== null) gravar(s.codigo, 'presenca/' + j, Date.now()).catch(() => {});
      const g = salvo(); if (g && g.codigo === s.codigo) guardar(g);
      if (Date.now() - sinal > 80000) abrir();                 // o servidor dá sinal a cada 30 s: passou disso, a conexão morreu calada
    }
    if (viva) situacao();
  };
  // Ao voltar para a aba, reconecta sempre: o celular pode ter congelado a conexão sem avisar.
  const voltou = () => { if (viva && !document.hidden) { indo = false; batida.forEach(b => { b.t = Date.now(); }); bater(); abrir(); } };
  const reviver = e => { if (e.persisted) voltou(); }, partir = () => { indo = true; despedir(); };
  const relogio = setInterval(bater, 15000);
  document.addEventListener('visibilitychange', voltou); addEventListener('online', voltou); addEventListener('pageshow', reviver); addEventListener('pagehide', partir);
  const naSala = async p => { const r = await fetch(url(s.codigo, p)); if (!r.ok) throw new Error('rede ' + r.status); return ler(await r.json()); };
  /* Em ordem, repetindo até chegar. O banco só aceita a primeira gravação de cada número: é isso que decide
     entre a jogada e o fim do tempo. Com disputa, perder não é conflito: a resposta que valeu chega pela sala. */
  function mandar(chave, v, disputa, jogada) {
    const onde = 'jogadas/' + chave;                           // já com o duelo na chave, mesmo que a gravação só aconteça depois
    fila = fila.then(async () => {
      if (parou && jogada) return;                             // uma jogada anterior foi recusada: as seguintes não valem mais
      for (let t = 0; viva || t < 30; t++) { try {
        const ok = await gravar(s.codigo, onde, JSON.stringify(v)); falhou = false;
        // Já havia outra jogada nesse número: a pessoa também está jogando em outro aparelho.
        if (!ok && !disputa && JSON.stringify(await naSala(onde)) !== JSON.stringify(v)) { parou = true; if (viva) av.conflito(); }
        break;
      } catch (e) { falhou = true; if (viva) situacao(); await espera(2000); } }
      if (viva) situacao();
    });
    return fila;
  }
  const enviar = (chave, v, disputa) => duelo && duelo.eu !== null ? mandar(daqui(chave), v, disputa, typeof chave === 'number') : Promise.resolve();
  const levantar = () => { const j = meuLugar(); return j === null ? Promise.resolve() : mandar(`a${j}-${lugar(j).n + 1}`, 0, true); };
  /* Chat: fica em jogadas/c0001, c0002… O banco não deixa sobrescrever, então o número também dá a ordem. */
  const chave = n => 'c' + String(n).padStart(4, '0');
  const conversa = () => { const l = []; for (let n = 1, m; (m = ler(jogadas()[chave(n)] || null)); n++) l.push({ meu: m[0] === pessoa, nome: nomeLimpo(m[3]) || 'Ninja', txt: String(m[1]) }); return l; };
  function falar(txt) {
    const m = JSON.stringify([pessoa, txt, sorte(1)[0], sou.nome]);
    const p = filaChat.then(async () => {
      let n = conversa().length + 1;
      for (let t = 0; t < 15; t++) {                           // segue mesmo se a sala reconectar no meio
        try { if (await gravar(s.codigo, 'jogadas/' + chave(n), m) || JSON.stringify(await naSala('jogadas/' + chave(n))) === m) return true; n++; }
        catch (e) { await espera(2000); }
      }
      return false;
    });
    filaChat = p.catch(() => {}); return p;
  }
  { const g = salvo(); if (g && g.codigo === s.codigo) { delete g.saiu; guardar(g); } }
  abrir(); bater();
  return {
    conversa, falar, enviar, codigo: s.codigo,
    get eu() { return duelo ? duelo.eu : null; },
    plateia: () => estado().plateia.length,
    // ---------- lugares ----------
    sentar(j) { const l = lugar(j); if (meuLugar() === null && (!l.p || calado(j) > ABANDONOU)) mandar(`a${j}-${l.n + 1}`, { p: pessoa, n: sou.nome }, true).then(() => { if (viva) bater(); }); },
    levantar,
    chamar(nome) { sou.chamar(nome); clearTimeout(renomeia); renomeia = setTimeout(anotar, 600); },   // com folga: o toque que tirou o foco do nome pode ter sido num botão
    escolher(id) { const j = meuLugar(); if (j !== null) mandar(`${antes(visto + 1)}deck${j}-${lugar(j).n}`, Object.assign({ s: sorte(1)[0] }, DECKS.paraRede(id))); },
    // ---------- o duelo na mesa ----------
    jogada: n => { const v = jogadas()[daqui(n)]; return v === undefined ? null : ler(v); },
    desistiu: j => !!jogadas()[daqui('desiste' + j)],
    /* Relógio: quem joga avisa quando a vez dele começou a contar neste aparelho, para os outros contarem junto. */
    marcar(n) { if (duelo.eu !== null) tentar(daqui('i' + n), Date.now()).catch(() => {}); },
    marca: n => ler(jogadas()[daqui('i' + n)] || null),
    esgotar: (n, j) => enviar(n, [j, 't'], true),
    // ---------- depois do duelo ----------
    rival() { const j = 1 - duelo.eu, q = duelo.quem[j]; return { nome: q.nome, quer: !!jogadas()[`${antes(duelo.k + 1)}quer${j}`], saiu: lugar(j).n !== q.n }; },
    /* Deixa a mesa e volta para a sala. Quem lutou continua no lugar, até deixar. */
    voltar(quer) { if (duelo && duelo.eu !== null && quer) mandar(`${antes(duelo.k + 1)}quer${duelo.eu}`, 1, true); duelo = null; tratar(); },
    fechar() {
      if (!viva) return; viva = false; clearInterval(relogio); clearTimeout(renomeia); if (fonte) fonte.close(); despedir();
      document.removeEventListener('visibilitychange', voltou); removeEventListener('online', voltou); removeEventListener('pageshow', reviver); removeEventListener('pagehide', partir);
    },
  };
}
raiz.REDE = { VERSAO, criar, espiar, entrar, conectar, salvo, esquecer, acabou, saiu, sou };
})(window);
