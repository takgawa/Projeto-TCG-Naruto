/* Duelo online pelo Firebase Realtime Database (REST + EventSource, sem biblioteca).
 * A sala guarda a semente, os decks e a lista de respostas. Cada navegador roda o mesmo motor.
 * Limite conhecido: quem abrir as ferramentas do navegador consegue ver a mão do outro.
 */
(function (raiz) {
'use strict';
const BANCO = FIREBASE.databaseURL, VERSAO = 23, GUARDA = 'duelo-online';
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
/* O duelo acabou, mas o lugar na sala continua guardado: ainda pode haver revanche. */
const acabou = sim => { const s = salvo(); if (s && !!s.fim !== sim) { s.fim = sim; guardar(s); } };

/* Revanche: a mesma sala guarda vários duelos. O primeiro usa jogadas/0, jogadas/deck0…; a revanche número k, jogadas/r<k>-0, jogadas/r<k>-deck0…
   Ela existe quando os dois pediram: r<k>-quer0 e r<k>-quer1. Quem vai embora no fim do duelo deixa r<k>-nao<lado>. */
const antes = k => k ? `r${k}-` : '';
const rodadaDe = js => { let k = 0; while (js[antes(k + 1) + 'quer0'] && js[antes(k + 1) + 'quer1']) k++; return k; };

const SALA = window.TESTE ? 'teste-' + VERSAO : VERSAO;   // sala de teste e sala da oficial não se misturam

// O deck não vai aqui: cada um confirma o seu dentro da sala, em jogadas/deck0 e jogadas/deck1.
async function criar() {
  for (let i = 0; i < 5; i++) {
    const codigo = [...sorte(6)].map(x => LETRAS[x % LETRAS.length]).join('');
    if (await gravar(codigo, 'dados', JSON.stringify({ v: SALA, semente: sorte(1)[0] }))) { const s = { codigo, eu: 0 }; guardar(s); return s; }
  }
  throw new Error('Não consegui criar a sala.');
}
/* Olha a sala antes de entrar: quem está nela e se este aparelho já tem um lugar. */
async function espiar(codigo) {
  codigo = codigo.trim().toUpperCase();
  if (codigo.length !== 6) throw new Error('O código tem 6 letras ou números.');
  const s0 = salvo(); if (s0 && s0.codigo === codigo) return { codigo, meu: s0 };
  const sala = await buscar(codigo), d = sala && ler(sala.dados), v = sala && ler(sala.visitante);
  if (!d) throw new Error('Não achei essa sala. Confira o código.');
  if (d.v !== SALA) throw new Error('Vocês estão com versões diferentes do jogo. Atualizem a página.');
  const on = j => Math.abs(Date.now() - ((sala.presenca || {})[j] || 0)) < 40000;
  const js = sala.jogadas || {}, r = antes(rodadaDe(js)), deck = j => DECKS.daRede(ler(js[r + 'deck' + j] || null));
  return { codigo, cheia: !!v, decks: [deck(0), deck(1)], online: [on(0), on(1)] };
}
/* Retoma um lugar que já é da pessoa, vindo de outro navegador ou aparelho. */
function assumir(codigo, eu) { const s = { codigo, eu }; guardar(s); return s; }
async function entrar(codigo) {
  if ( !await gravar(codigo, 'visitante', JSON.stringify({ semente: sorte(1)[0] }))) throw new Error('Essa sala já está cheia.');
  const s = { codigo, eu: 1 }; guardar(s); return s;
}

/* av: { preparo({entrou, meu, rival, revanche}), revanche(), pronta({decks, semente}), invalido(), mudou(), conexao(texto|null) } */
function conectar(s, av) {
  let sala = {}, fonte = null, viva = true, iniciada = false, visto = Date.now(), ultima = null, fila = Promise.resolve(), filaChat = Promise.resolve(), falhou = false, caiu = false, parou = false, sinal = Date.now(), rodada = 0;
  const jogadas = () => sala.jogadas || {}, daqui = chave => antes(rodada) + chave;
  const por = (caminho, v) => {
    const ks = caminho.split('/').filter(Boolean); v = obj(v);
    if (!ks.length) { sala = v || {}; return; }
    let o = sala; ks.slice(0, -1).forEach(k => { o = o[k] = o[k] || {}; });
    if (v === null) delete o[ks[ks.length - 1]]; else o[ks[ks.length - 1]] = v;
  };
  function tratar() {
    const p = (sala.presenca || {})[1 - s.eu]; if (p !== ultima) { ultima = p; visto = Date.now(); }
    situacao();
    const a = ler(sala.dados), b = ler(sala.visitante);
    if (a && a.v !== SALA) { av.versao(); return; }
    if (!a) { av.sumiu(); return; }
    const r = rodadaDe(jogadas());
    if (r !== rodada) { rodada = r; if (iniciada) { iniciada = parou = false; av.revanche(); } }
    if (!iniciada) {
      const m = [0, 1].map(j => ler(jogadas()[daqui('deck' + j)] || null)), ds = m.map(DECKS.daRede);
      if (m.some((x, j) => x && !ds[j])) { av.invalido(); return; }
      if (!b || !ds[0] || !ds[1]) { av.preparo({ pronta: true, entrou: !!b, meu: ds[s.eu], rival: !!ds[1 - s.eu], revanche: rodada > 0, saiu: rodada > 0 && !!jogadas()[daqui('nao' + (1 - s.eu))] }); return; }
      iniciada = true; av.pronta({ decks: ds.map(d => d.meu ? d : d.id), semente: (a.semente ^ b.semente ^ m[0].s ^ m[1].s) >>> 0 });
    }
    av.mudou(); av.chat();
  }
  function situacao() { av.conexao(caiu || falhou ? 'Sem conexão. Tentando de novo…' : (iniciada || rodada) && Date.now() - visto > 45000 ? 'O rival parece desconectado' : null); }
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
      gravar(s.codigo, 'presenca/' + s.eu, Date.now()).catch(() => {});
      const g = salvo(); if (g && g.codigo === s.codigo && g.eu === s.eu) guardar(g);
      if (Date.now() - sinal > 80000) abrir();                 // o servidor dá sinal a cada 30 s: passou disso, a conexão morreu calada
    }
    situacao();
  };
  // Ao voltar para a aba, reconecta sempre: o celular pode ter congelado a conexão sem avisar.
  const voltou = () => { if (viva && !document.hidden) { visto = Date.now(); bater(); abrir(); } };
  const reviver = e => { if (e.persisted) voltou(); };
  const relogio = setInterval(bater, 15000);
  document.addEventListener('visibilitychange', voltou); addEventListener('online', voltou); addEventListener('pageshow', reviver);
  abrir(); bater();
  const naSala = async p => { const r = await fetch(url(s.codigo, p)); if (!r.ok) throw new Error('rede ' + r.status); return ler(await r.json()); };
  /* Em ordem, repetindo até chegar. O banco só aceita a primeira gravação de cada número: é isso que decide
     entre a jogada e o fim do tempo. Com disputa, perder não é conflito: a resposta que valeu chega pela sala. */
  function enviar(chave, v, disputa, r = rodada) {
    const onde = 'jogadas/' + antes(r) + chave;                   // o duelo de agora, mesmo que a gravação só aconteça depois
    fila = fila.then(async () => {
      if (parou && typeof chave === 'number') return;          // uma jogada anterior foi recusada: as seguintes não valem mais
      for (let t = 0; viva || t < 30; t++) { try {
        const ok = await gravar(s.codigo, onde, JSON.stringify(v)); falhou = false;
        // Já havia outra jogada nesse número: a pessoa também está jogando em outro aparelho.
        if (!ok && !disputa && JSON.stringify(await naSala(onde)) !== JSON.stringify(v)) { parou = true; if (viva) av.conflito(); }
        break;
      } catch (e) { falhou = true; situacao(); await espera(2000); } }
      if (viva) situacao();
    });
    return fila;
  }
  /* Chat: fica em jogadas/c0001, c0002… O banco não deixa sobrescrever, então o número também dá a ordem. */
  const chave = n => 'c' + String(n).padStart(4, '0');
  const conversa = () => { const l = []; for (let n = 1, m; (m = ler((sala.jogadas || {})[chave(n)] || null)); n++) l.push({ j: m[0], txt: String(m[1]) }); return l; };
  function falar(txt) {
    const m = JSON.stringify([s.eu, txt, sorte(1)[0]]);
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
  return {
    conversa, falar,
    eu: s.eu, codigo: s.codigo,
    jogada: n => { const v = jogadas()[daqui(n)]; return v === undefined ? null : ler(v); },
    desistiu: j => !!jogadas()[daqui('desiste' + j)],
    /* O pedido de revanche do duelo que acabou. */
    revanche() { const tem = (q, j) => !!jogadas()[antes(rodada + 1) + q + j]; return { minha: tem('quer', s.eu), dele: tem('quer', 1 - s.eu), saiu: tem('nao', 1 - s.eu) }; },
    responderRevanche: sim => enviar((sim ? 'quer' : 'nao') + s.eu, 1, false, rodada + 1),
    enviar,
    /* Relógio: quem joga avisa quando a vez dele começou a contar neste aparelho, para o rival contar junto. */
    marcar(n) { gravar(s.codigo, 'jogadas/' + daqui('i' + n), JSON.stringify(Date.now())).catch(() => {}); },
    marca: n => ler(jogadas()[daqui('i' + n)] || null),
    esgotar: (n, j) => enviar(n, [j, 't'], true),
    escolher: id => enviar('deck' + s.eu, Object.assign({ s: sorte(1)[0] }, DECKS.paraRede(id))),
    fechar() { viva = false; clearInterval(relogio); if (fonte) fonte.close(); document.removeEventListener('visibilitychange', voltou); removeEventListener('online', voltou); removeEventListener('pageshow', reviver); },
  };
}
raiz.REDE = { VERSAO, criar, espiar, assumir, entrar, conectar, salvo, esquecer, acabou };
})(window);
