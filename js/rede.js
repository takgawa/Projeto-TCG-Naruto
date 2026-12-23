/* Duelo online pelo Firebase Realtime Database (REST + EventSource, sem biblioteca).
 * A sala guarda a semente, os decks e a lista de respostas. Cada navegador roda o mesmo motor.
 * Limite conhecido: quem abrir as ferramentas do navegador consegue ver a mão do outro.
 */
(function (raiz) {
'use strict';
const BANCO = 'https://duelo-de-vilas-default-rtdb.firebaseio.com', VERSAO = 2, GUARDA = 'duelo-online';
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
const guardar = s => localStorage.setItem(GUARDA, JSON.stringify(s));
const esquecer = () => localStorage.removeItem(GUARDA);

async function criar(deck) {
  for (let i = 0; i < 5; i++) {
    const codigo = [...sorte(6)].map(x => LETRAS[x % LETRAS.length]).join('');
    if (await gravar(codigo, 'dados', JSON.stringify({ v: VERSAO, deck, semente: sorte(1)[0] }))) { const s = { codigo, eu: 0 }; guardar(s); return s; }
  }
  throw new Error('Não consegui criar a sala.');
}
async function entrar(codigo, deck) {
  codigo = codigo.trim().toUpperCase();
  if (codigo.length !== 6) throw new Error('O código tem 6 letras ou números.');
  const s0 = salvo(); if (s0 && s0.codigo === codigo) return s0;
  const sala = await buscar(codigo), d = sala && ler(sala.dados);
  if (!d) throw new Error('Não achei essa sala. Confira o código.');
  if (d.v !== VERSAO) throw new Error('Vocês estão com versões diferentes do jogo. Atualizem a página.');
  if (sala.visitante || !await gravar(codigo, 'visitante', JSON.stringify({ deck, semente: sorte(1)[0] }))) throw new Error('Essa sala já está cheia.');
  const s = { codigo, eu: 1 }; guardar(s); return s;
}

/* av: { pronta({decks, semente}), mudou(), conexao(texto|null) } */
function conectar(s, av) {
  let sala = {}, fonte = null, viva = true, iniciada = false, visto = Date.now(), ultima = null, fila = Promise.resolve(), falhou = false, caiu = false;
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
    if (a && a.v !== VERSAO) { av.versao(); return; }
    if (!a || !b) return;
    if (!iniciada) { iniciada = true; av.pronta({ decks: [a.deck, b.deck], semente: (a.semente ^ b.semente) >>> 0 }); }
    av.mudou();
  }
  function situacao() { av.conexao(caiu || falhou ? 'Sem conexão. Tentando de novo…' : iniciada && Date.now() - visto > 45000 ? 'O rival parece desconectado' : null); }
  function abrir() {
    if (fonte) fonte.close();
    fonte = new EventSource(url(s.codigo));
    fonte.addEventListener('put', e => { if (!viva) return; const m = JSON.parse(e.data); caiu = false; por(m.path, m.data); tratar(); });
    fonte.addEventListener('patch', e => { if (!viva) return; const m = JSON.parse(e.data); Object.entries(m.data).forEach(([k, v]) => por(m.path + '/' + k, v)); tratar(); });
    fonte.onerror = () => { if (!viva) return; caiu = true; situacao(); if (fonte.readyState === 2) setTimeout(() => viva && caiu && abrir(), 3000); };
  }
  const bater = () => { if (viva && !document.hidden) gravar(s.codigo, 'presenca/' + s.eu, Date.now()).catch(() => {}); situacao(); };
  const voltou = () => { if (viva && !document.hidden) { bater(); if (caiu || fonte.readyState === 2) abrir(); } };
  const relogio = setInterval(bater, 15000);
  document.addEventListener('visibilitychange', voltou); addEventListener('online', voltou);
  abrir(); bater();
  function enviar(chave, v) {                                  // em ordem, repetindo até chegar

    fila = fila.then(async () => {
      for (let t = 0; viva || t < 30; t++) { try { await gravar(s.codigo, 'jogadas/' + chave, JSON.stringify(v)); falhou = false; break; } catch (e) { falhou = true; situacao(); await espera(2000); } }
      if (viva) situacao();
    });
    return fila;
  }
  return {
    eu: s.eu, codigo: s.codigo,
    jogada: n => { const v = (sala.jogadas || {})[n]; return v === undefined ? null : ler(v); },
    desistiu: j => !!(sala.jogadas || {})['desiste' + j],
    enviar,
    fechar() { viva = false; clearInterval(relogio); if (fonte) fonte.close(); document.removeEventListener('visibilitychange', voltou); removeEventListener('online', voltou); },
  };
}
raiz.REDE = { criar, entrar, conectar, salvo, esquecer };
})(window);
