/* Conta Google, opcional: guarda os decks da pessoa no Firebase, para aparecerem em qualquer aparelho.
 * O login usa a biblioteca do Firebase; os decks vão por fetch, no mesmo banco das salas.
 * No banco: usuarios/<uid>/decks/<id do deck> = { n: nome, c: cartas em JSON ('' se foi apagado), t: quando mudou }.
 * Este navegador guarda uma cópia, então dá para jogar e editar sem internet; vence sempre a mudança mais nova.
 */
(function (raiz) {
'use strict';
const SDK = 'https://www.gstatic.com/firebasejs/13.5.1/', NOME = 'conta-nome';
const ativo = !!FIREBASE.apiKey;
const SALVOS = window.TESTE ? 'São os mesmos decks da versão oficial: mudar ou apagar aqui muda lá também.' : 'Decks salvos na sua conta.';
let auth = null, lib = null, carga = null, usuario = null, entrando = false, aviso = '', erro = '', relogio = null, fila = Promise.resolve();
const nomeSalvo = v => { try { if (v === undefined) return localStorage.getItem(NOME); if (v) localStorage.setItem(NOME, v); else localStorage.removeItem(NOME); } catch (e) { return null; } };
const logado = () => ativo && !!DECKS.dono();

// ---------- tela ----------
// curta: a versão do topo da tela inicial, com menos texto.
function html(curta) {
  if (!ativo) return '';
  if (curta) return logado() ? `<div class="conta curta"><p><b>${DECKS.limpo(nomeSalvo()) || 'Conta Google'}</b><small role="status">${erro || aviso || (window.TESTE ? 'Mesmos decks da versão oficial' : 'Decks salvos na conta')}</small></p><button class="bt" data-faz="sairConta">Sair</button></div>`
    : `<div class="conta curta"><p><b>Visitante</b><small role="status">${erro || 'Entre para ter seus decks em qualquer aparelho'}</small></p><button class="bt" data-faz="entrarConta" ${entrando ? 'disabled' : ''}>${entrando ? 'Entrando…' : 'Entrar com Google'}</button></div>`;
  if (logado()) return `<div class="conta"><p><b>${DECKS.limpo(nomeSalvo()) || 'Conta Google'}</b><small role="status">${erro || aviso || SALVOS}</small></p><button class="bt" data-faz="sairConta">Sair</button></div>`;
  return `<div class="conta"><p><b>Seus decks no celular e no computador</b><small role="status">${erro || (window.TESTE ? 'Entre com a sua conta Google para usar os mesmos decks da versão oficial. Os feitos aqui também vão para ela.' : 'Entre com a sua conta Google para salvá-los. É opcional.')}</small></p><button class="bt" data-faz="entrarConta" ${entrando ? 'disabled' : ''}>${entrando ? 'Entrando…' : 'Entrar com Google'}</button></div>`;
}
const pintar = () => document.querySelectorAll('.conta').forEach(e => { const h = html(e.classList.contains('curta')); if (e.outerHTML !== h) e.outerHTML = h; });
const avisar = () => { pintar(); dispatchEvent(new Event('decks')); };   // a lista de decks mudou por fora da tela

// ---------- login ----------
/* A biblioteca é carregada antes do toque: se a janela do Google demorar a abrir, o navegador a bloqueia. */
function carregar() {
  return carga = carga || Promise.all([import(SDK + 'firebase-app.js'), import(SDK + 'firebase-auth.js')]).then(([app, a]) => {
    // O teste tem login próprio: entrar ou sair nele não mexe no login da oficial, que fica no mesmo endereço.
    lib = a; auth = a.getAuth(window.TESTE ? app.initializeApp(FIREBASE, 'teste') : app.initializeApp(FIREBASE)); auth.languageCode = 'pt-BR';
    a.onAuthStateChanged(auth, u => { usuario = u; if (u) assumir(u); else if (DECKS.dono()) largar(); });
  }).catch(e => { carga = null; throw e; });
}
function assumir(u) {
  const novo = DECKS.dono() !== u.uid;
  nomeSalvo(DECKS.limpo(u.displayName)); DECKS.usar(u.uid); erro = '';
  // Decks feitos antes de entrar passam para a conta. A cópia antiga só sai quando o envio der certo.
  const soltos = DECKS.bruto(null); if (soltos.length) juntar(u.uid, soltos.map(d => Object.assign({ t: 1 }, d)));
  if (novo) avisar(); sincronizar(); dispatchEvent(new Event('conta'));
}
function largar() { nomeSalvo(''); DECKS.usar(null); aviso = ''; avisar(); dispatchEvent(new Event('conta')); }
const ERROS = {
  'auth/popup-closed-by-user': '', 'auth/cancelled-popup-request': '', 'auth/user-cancelled': '',
  'auth/popup-blocked': 'O navegador bloqueou a janela do Google. Permita janelas pop-up e tente de novo.',
  'auth/network-request-failed': 'Sem conexão. Tente de novo.',
  'auth/operation-not-supported-in-this-environment': 'Este navegador não deixa entrar. Abra o jogo no Chrome ou no Safari.',
};
async function entrar() {
  if (entrando) return; entrando = true; erro = ''; pintar();
  try {
    if (!auth) await carregar();
    const g = new lib.GoogleAuthProvider(); g.setCustomParameters({ prompt: 'select_account' });
    await lib.signInWithPopup(auth, g);
  } catch (e) { erro = !lib ? 'Sem conexão. Tente de novo.' : e.code in ERROS ? ERROS[e.code] : `Não consegui entrar. Tente de novo. (${e.code || 'erro'})`; }
  entrando = false; pintar();
}
// Os decks da conta seguem guardados neste navegador, fora da vista, até a pessoa entrar de novo.
async function sair() {
  erro = '';
  try { if (!auth) await carregar(); } catch (e) { erro = 'Sem conexão. Tente de novo para sair.'; pintar(); return; }
  await sincronizar(); const falhou = !!erro;
  await lib.signOut(auth); erro = falhou ? 'Alguns decks não subiram para a conta. Eles voltam quando você entrar de novo neste aparelho.' : ''; pintar();
}

// ---------- decks ----------
/* Junta uma lista à cópia deste navegador: por deck, fica a mudança mais nova. Devolve se algo mudou. */
function juntar(uid, lista) {
  const l = DECKS.bruto(uid); let mudou = false;
  lista.forEach(d => { const i = l.findIndex(x => x.id === d.id); if (i < 0) l.push(d); else if (JSON.stringify(l[i]) !== JSON.stringify(d) && d.t >= l[i].t) l[i] = d; else return; mudou = true; });
  if (mudou && !DECKS.gravarBruto(uid, l)) throw new Error('sem espaço');
  return mudou;
}
function daNuvem(id, v) {
  if (!v || typeof v.t !== 'number') return null;
  if (!v.c) return { id, x: 1, t: v.t };
  try { return { id, nome: DECKS.limpo(v.n), cartas: JSON.parse(v.c).filter(x => Array.isArray(x) && typeof x[0] === 'string' && Number.isInteger(x[1])), t: v.t }; } catch (e) { return null; }
}
const paraNuvem = d => d.x ? { n: '', c: '', t: d.t } : { n: d.nome, c: JSON.stringify(d.cartas), t: d.t };
async function trocar(u) {
  const chave = await u.getIdToken(), url = id => `${FIREBASE.databaseURL}/usuarios/${u.uid}/decks${id ? '/' + id : ''}.json?auth=${chave}`;
  for (let volta = 0; ; volta++) {
    const r = await fetch(url()); if (!r.ok) throw new Error('banco ' + r.status);
    const nuvem = await r.json() || {};
    if (juntar(u.uid, Object.entries(nuvem).map(([id, v]) => daNuvem(id, v)).filter(Boolean)) && DECKS.dono() === u.uid) dispatchEvent(new Event('decks'));
    const falta = DECKS.bruto(u.uid).filter(d => !nuvem[d.id] || !(nuvem[d.id].t >= d.t));
    const ok = await Promise.all(falta.map(d => fetch(url(d.id), { method: 'PUT', body: JSON.stringify(paraNuvem(d)) }).then(x => {
      if (!x.ok && x.status !== 401 && x.status !== 403) throw new Error('banco ' + x.status); return x.ok; })));
    if (ok.every(Boolean)) return;
    if (volta) throw new Error('banco recusou');               // na primeira vez, outro aparelho pode ter gravado no meio: lê de novo
  }
}
function sincronizar() {
  clearTimeout(relogio); const u = usuario; if (!u) return fila;
  return fila = fila.then(async () => {
    if (usuario !== u) return;
    const antes = JSON.stringify(DECKS.bruto(null)); aviso = 'Salvando na sua conta…'; pintar();
    try { await trocar(u); erro = ''; if (JSON.stringify(DECKS.bruto(null)) === antes) DECKS.gravarBruto(null, []); }
    catch (e) { erro = e instanceof TypeError || e.code === 'auth/network-request-failed' ? 'Sem conexão. Seus decks estão salvos neste aparelho e sobem depois.' : 'Não consegui salvar na conta. Seus decks continuam neste aparelho.'; }
    aviso = ''; pintar();
  });
}
if (ativo) {
  DECKS.aoMudar(() => { if (usuario) { clearTimeout(relogio); relogio = setTimeout(sincronizar, 1200); } });
  const voltou = () => { if (usuario) sincronizar(); else carregar().catch(() => {}); };
  document.addEventListener('visibilitychange', voltou); addEventListener('online', voltou);
  addEventListener('load', () => carregar().catch(() => {}));
}
/* Outros dados da pessoa (js/historico.js), em usuarios/<uid>/<caminho>. Devolve null se o login ainda não ficou pronto. */
async function banco(caminho, opcoes) {
  const u = usuario; if (!u || DECKS.dono() !== u.uid) return null;
  return fetch(`${FIREBASE.databaseURL}/usuarios/${u.uid}/${caminho}.json?auth=${await u.getIdToken()}`, opcoes);
}
raiz.CONTA = { html, entrar, sair, logado, banco };
})(window);
