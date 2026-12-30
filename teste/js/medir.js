/* Página de medição (medir.html): troca cartas de um deck, muda custos, ATK e HP e mede as vitórias contra os decks prontos.
 * Nada do que se faz aqui muda o jogo nem os decks guardados. As partidas rodam em js/medir-trabalho.js. */
(async function () {
'use strict';
const $ = s => document.querySelector(s), esc = t => String(t).replace(/[&<>"]/g, x => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[x]));
const num = (x, c = 1) => x.toFixed(c).replace('.', ','), milhar = n => Math.round(n).toLocaleString('pt-BR');

/* As cartas e as regras vêm dos mesmos arquivos do jogo, com os números ?v= que o index.html usa.
   Assim, mudou uma carta no beta, a página já mede com ela. */
const arquivos = {};
try {
  const html = await (await fetch('index.html', { cache: 'no-cache' })).text();
  for (const f of ['versao', 'imagens', 'dados', 'motor', 'decks', 'computador']) arquivos[f] = new URL(html.match(new RegExp(`js/${f}\\.js\\?v=\\d+`))[0], location.href).href;
  for (const f of ['versao', 'imagens', 'dados', 'motor', 'decks']) await new Promise((ok, erro) => { const s = document.createElement('script'); s.src = arquivos[f]; s.onload = ok; s.onerror = erro; document.head.append(s); });
} catch (e) { $('#abrindo').textContent = 'Não consegui carregar as cartas. Confira a internet e recarregue a página.'; return; }
document.title = 'Medir decks · Duelo de Vilas';

const { C, D } = MOTOR, GUARDA = 'medir', NIVEIS = { facil: 'Fácil', normal: 'Normal', dificil: 'Difícil' };
const TIPO = { personagem: 'Ninja', tecnica: 'Técnica', resposta: 'Resposta', armadilha: 'Armadilha', suporte: 'Suporte', campo: 'Campo' };
const LIMITE = { custo: [1, 12], atk: [0, 20], hp: [1, 20], ativa: [0, 12], assinatura: [1, 12] }, ROTULO = { custo: 'Custo', atk: 'Ataque', hp: 'Vida', ativa: 'Ativa', assinatura: 'Assinatura' };
/* Palavras-chave que o motor de hoje faz valer em qualquer ninja. O número é o maior valor aceito nas que têm X. */
const PALAVRAS = { guardiao: 0, impeto: 0, ataque_duplo: 0, sobrepujar: 0, barreira: 0, paralisia: 0, regeneracao: 5, golpe_em_area: 5, genjutsu: 12, gedo_mazo: 0, camuflagem: 0, sensor: 0, desgaste: 5, dreno_de_chakra: 5 };
const nomeP = id => MOTOR.PALAVRAS[id].replace(/ \d+$/, ''), listaP = l => l.map(p => nomeP(p.id) + (p.valor ? ` ${p.valor}` : '')).join(', ');
// O que dá para mudar em cada carta. A ativa e a assinatura são os custos delas; null: a carta não tem.
const doJogo = (id, k) => { const c = C[id], x = k === 'ativa' ? c.habilidade_ativa : k === 'assinatura' ? c.magia_de_assinatura : null; return k === 'ativa' || k === 'assinatura' ? x ? x.custo : null : c[k] ?? null; };
const campos = id => Object.keys(LIMITE).filter(k => doJogo(id, k) != null);
const rotulo = (id, k) => k === 'ativa' ? `${C[id].habilidade_ativa.nome} <small>(custo da ativa)</small>` : k === 'assinatura' ? `${C[id].magia_de_assinatura.nome} <small>(custo da assinatura)</small>` : ROTULO[k];
const nome = c => c.nome + (c.titulo ? ` (${c.titulo})` : ''), nomeDeck = d => d.meu ? `${d.nome} (meu deck)` : `${d.nome}, ${d.titulo}`;
const CURTO = { 'deck-naruto-jinchuriki': 'Naruto Jinchūriki', 'deck-naruto-sabio': 'Naruto Sábio', 'deck-rock-lee': 'Time Gai' };
const curto = d => CURTO[d.id] || d.nome.split(' ')[0];

// ---------- o que a pessoa escolheu ----------
let E = { deck: D.decks[0].id, lista: null, cartas: {}, fora: [], nivel: 'normal', partidas: 100 }, R = null, rodando = null, busca = '', recado = '';
const base = () => DECKS.achar(E.deck) || D.decks[0], original = () => Object.fromEntries(base().cartas);
try {
  const g = JSON.parse(localStorage.getItem(GUARDA));
  if (g && DECKS.achar(g.deck)) {
    E = Object.assign(E, g);
    if (E.lista) for (const id in E.lista) if (!C[id]) delete E.lista[id];
    for (const id in E.cartas) if (!C[id]) delete E.cartas[id];
  }
} catch (e) { /* sem armazenamento */ }
const guardar = () => { try { localStorage.setItem(GUARDA, JSON.stringify(E)); } catch (e) { /* idem */ } };
const lista = () => E.lista || original();
const val = (id, k) => (E.cartas[id] || {})[k] ?? doJogo(id, k);
// O texto da carta mostra o custo da ativa entre colchetes: acompanha o que a pessoa mudou.
// E começa pelas palavras-chave: troca esse começo pelas de agora.
const texto = id => {
  const c = C[id], a = c.habilidade_ativa; let t = c.texto || '';
  if (a) t = t.replace(`${a.nome} [${a.custo}]`, `${a.nome} [${val(id, 'ativa')}]`);
  if ((E.cartas[id] || {}).palavras) { const velho = listaP(c.palavras_chave || []), novo = listaP(palavras(id)); if (velho && t.startsWith(velho)) t = t.slice(velho.length).replace(/^[.;]\s*/, ''); t = [novo && novo + '.', t].filter(Boolean).join(' '); }
  return t;
};
const palavras = id => (E.cartas[id] || {}).palavras || C[id].palavras_chave || [];
const pares = l => Object.entries(l).filter(([, q]) => q > 0);
const trocas = () => { const o = original(), l = lista(); return [...new Set([...Object.keys(o), ...Object.keys(l)])].map(id => [id, (l[id] || 0) - (o[id] || 0)]).filter(x => x[1]); };
const alteradas = () => Object.keys(E.cartas);
const temMudanca = () => trocas().length + alteradas().length > 0;
const rivais = () => D.decks.map((d, pos) => ({ id: d.id, pos, cartas: d.cartas })).filter(d => d.id !== base().id && !E.fora.includes(d.id));
const chave = () => JSON.stringify([E.deck, pares(lista()).sort(), Object.entries(E.cartas).sort()]);

function por(id, q) { const l = Object.assign({}, lista()); l[id] = Math.max(0, Math.min(DECKS.COPIAS, q)); if (!l[id]) delete l[id]; E.lista = l; if (!trocas().length) E.lista = null; }
function mudar(id, k, x) {
  const [a, b] = LIMITE[k], v = Math.max(a, Math.min(b, x)), m = Object.assign({}, E.cartas[id], { [k]: v });
  if (m[k] === doJogo(id, k)) delete m[k];
  if (Object.keys(m).length) E.cartas[id] = m; else delete E.cartas[id];
}

const igualP = (a, b) => a.length === b.length && a.every(p => b.some(q => q.id === p.id && (q.valor || 0) === (p.valor || 0)));
// valor 0 tira a palavra-chave; nas que não têm X, qualquer outro valor põe.
function mudarPalavra(id, p, valor) {
  const max = PALAVRAS[p], nova = max ? { id: p, valor: Math.min(max, valor) } : { id: p }, l = palavras(id), tem = l.some(x => x.id === p);
  const r = !valor ? l.filter(x => x.id !== p) : tem ? l.map(x => x.id === p ? nova : x) : l.concat(nova), m = Object.assign({}, E.cartas[id], { palavras: r });
  if (igualP(r, C[id].palavras_chave || [])) delete m.palavras;
  if (Object.keys(m).length) E.cartas[id] = m; else delete E.cartas[id];
}

// ---------- desenho ----------
const atributos = id => { const c = C[id]; return `${TIPO[c.categoria]} · custo ${val(id, 'custo')}${c.atk == null ? '' : ` · ${val(id, 'atk')}/${val(id, 'hp')}`}${(E.cartas[id] || {}).palavras ? ` · ${listaP(palavras(id)) || 'sem palavras-chave'}` : ''}`; };
function linha(id, dif) {
  const q = lista()[id] || 0;
  return `<li class="${E.cartas[id] ? 'mudou' : ''}"><button class="nome" data-abre="${id}"><b>${C[id].campeao ? '★ ' : ''}${esc(nome(C[id]))}</b><small>${atributos(id)}${dif ? ` <span class="dif">${dif > 0 ? '+' : '−'}${Math.abs(dif)}</span>` : ''}</small></button>
  <span class="conta"><button data-q="${id}" data-d="-1" aria-label="Tirar uma ${esc(C[id].nome)}" ${q ? '' : 'disabled'}>−</button><output>${q}</output><button data-q="${id}" data-d="1" aria-label="Pôr uma ${esc(C[id].nome)}" ${q >= DECKS.COPIAS ? 'disabled' : ''}>+</button></span></li>`;
}
const semAcento = t => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const ordem = (a, b) => (C[b].campeao - C[a].campeao) || Object.keys(TIPO).indexOf(C[a].categoria) - Object.keys(TIPO).indexOf(C[b].categoria) || C[a].custo - C[b].custo || C[a].nome.localeCompare(C[b].nome);
function achados() {
  const t = semAcento(busca.trim()); if (t.length < 2) return '<p class="nota">Digite pelo menos 2 letras do nome ou do efeito.</p>';
  const l = D.cartas.filter(c => semAcento(nome(c)).includes(t)), n = new Set(l.map(c => c.id)), m = l.concat(D.cartas.filter(c => !n.has(c.id) && semAcento(c.texto || '').includes(t)));
  return m.length ? `<ul class="cartas">${m.slice(0, 25).map(c => linha(c.id)).join('')}</ul>${m.length > 25 ? `<p class="nota">Mais ${m.length - 25}. Escreva mais letras para achar.</p>` : ''}` : '<p class="nota">Nenhuma carta com esse nome ou efeito.</p>';
}
function blocoDeck() {
  const l = lista(), dif = Object.fromEntries(trocas()), ids = [...new Set([...Object.keys(l), ...Object.keys(dif)])].sort(ordem), t = DECKS.total(pares(l)), p = DECKS.problemas(pares(l)), foraDele = alteradas().filter(id => !ids.includes(id));
  return `<h2>Cartas do deck: ${t} de ${DECKS.TOTAL}</h2><p class="nota">Toque no nome para ler a carta e mudar custo, ataque, vida, palavras-chave e o custo das habilidades.</p>
  ${p.length ? `<div class="aviso">${p.map(esc).join('.<br>')}.</div>` : ''}<ul class="cartas">${ids.map(id => linha(id, dif[id])).join('')}</ul>
  ${foraDele.length ? `<h2>Alteradas, fora deste deck</h2><p class="nota">Valem nos rivais que usam a carta.</p><ul class="cartas">${foraDele.map(id => linha(id)).join('')}</ul>` : ''}
  ${temMudanca() ? '<p style="margin-top:14px"><button class="bt" data-f="limpar">Desfazer todas as mudanças</button></p>' : ''}`;
}
function blocoContra() {
  return `<h2>Contra quais decks</h2><p class="fila"><button class="bt" data-f="todos">Marcar todos</button><button class="bt" data-f="nenhum">Desmarcar todos</button></p>
  <div class="fila">${D.decks.filter(d => d.id !== base().id).map(d => `<button class="bt" data-rival="${d.id}" aria-pressed="${!E.fora.includes(d.id)}">${esc(curto(d))}</button>`).join('')}</div>
  <h2>Nível do computador</h2><div class="fila">${Object.entries(NIVEIS).map(([k, t]) => `<button class="bt" data-nivel="${k}" aria-pressed="${E.nivel === k}">${t}</button>`).join('')}</div>
  <p class="nota" style="margin-top:8px">${{ normal: 'O melhor para comparar: todos os winrates do projeto foram medidos nele.', facil: 'Joga em parte ao acaso. Diz pouco sobre a força do deck.', dificil: 'Cada partida leva segundos. Use poucos rivais e poucas partidas. O resultado também varia com a velocidade do aparelho.' }[E.nivel]}</p>`;
}
const erroMax = n => n ? 98 / Math.sqrt(n) : 0;
function blocoPartidas() {
  return `<h2>Partidas contra cada deck</h2><div class="fila">${[20, 50, 100, 300, 1000].map(n => `<button class="bt" data-n="${n}" aria-pressed="${E.partidas === n}">${milhar(n)}</button>`).join('')}<input type="number" id="partidas" inputmode="numeric" min="2" max="10000" step="2" value="${E.partidas}" aria-label="Outra quantidade de partidas"></div><p class="nota" id="notaN" style="margin-top:8px">${notaN()}</p>`;
}
const notaN = () => { const n = E.partidas * rivais().length; return n ? `Margem de erro: cerca de ${num(erroMax(n))} ponto${erroMax(n) >= 2 ? 's' : ''} no total e ${num(erroMax(E.partidas), 0)} contra cada deck.` : ''; };

const soma = o => Object.values(o || {}).reduce((s, x) => ({ v: s.v + x.v, n: s.n + x.n, rodadas: s.rodadas + x.rodadas, erros: s.erros + x.erros }), { v: 0, n: 0, rodadas: 0, erros: 0 });
const pct = x => x && x.n ? 100 * x.v / x.n : null, mostra = (x, c = 1) => x == null ? '–' : num(x, c) + '%';
// Soma 2 vitórias e 2 derrotas: sem isso, 100% em poucas partidas teria margem zero.
const margem = x => { const n = x.n + 4, p = (x.v + 2) / n; return 196 * Math.sqrt(p * (1 - p) / n); };
const comSinal = (x, c = 1) => (x >= 0 ? '+' : '−') + num(Math.abs(x), c);
function blocoResultado() {
  if (!R) return '';
  const a = soma(R.antes), b = soma(R.depois), pa = pct(a), pb = pct(b), dois = R.compara, velho = R.chave !== chave();
  let dizer = '';
  if (dois && pa != null && pb != null) {
    const d = pb - pa, m = Math.hypot(margem(a), margem(b));
    dizer = Math.abs(d) <= m ? `Diferença de ${comSinal(d)}, dentro da margem de ${num(m)}. Não dá para dizer que mudou: rode mais partidas.` : `A mudança ${d > 0 ? 'fortalece' : 'enfraquece'} o deck: ${comSinal(d)} pontos, com margem de ${num(m)}.`;
  } else if (pb != null) dizer = `Margem de ${num(margem(b))} ponto${margem(b) >= 2 ? 's' : ''}.`;
  const erros = a.erros + b.erros;
  return `<h2 id="res">Resultado${rodando ? ' até agora' : R.parou ? ' (parado antes do fim)' : ''}</h2>
  ${velho ? '<div class="aviso">Você mudou o deck ou as cartas depois desta medição. Meça de novo para atualizar.</div>' : ''}
  <p class="nota">${esc(R.nome)} · ${NIVEIS[R.nivel]} · ${milhar(a.n + b.n)} partidas</p>
  <div class="placar">${dois ? `<div><span>Sem as mudanças</span><b>${mostra(pa)}</b></div>` : ''}<div><span>${dois ? 'Com as mudanças' : 'Vitórias'}</span><b class="${dois && pa != null && pb != null ? pb > pa ? 'sobe' : 'desce' : ''}">${mostra(pb)}</b></div></div>
  <p>${dizer}</p>${erros ? `<div class="aviso">${erros} partida${erros > 1 ? 's deram erro e ficaram' : ' deu erro e ficou'} de fora da conta.</div>` : ''}
  <table><thead><tr><th scope="col">Contra</th>${dois ? '<th scope="col">Sem</th><th scope="col">Com</th><th scope="col">Dif.</th>' : '<th scope="col">Vitórias</th>'}</tr></thead><tbody>${R.rivais.map(r => {
    const x = pct(R.antes[r.id]), y = pct(R.depois[r.id]);
    return `<tr><td>${esc(curto(DECKS.achar(r.id)))}</td>${dois ? `<td>${mostra(x, 0)}</td>` : ''}<td>${mostra(y, 0)}</td>${dois ? `<td class="${x == null || y == null ? '' : y > x ? 'sobe' : y < x ? 'desce' : ''}">${x == null || y == null ? '–' : comSinal(y - x, 0)}</td>` : ''}</tr>`;
  }).join('')}</tbody></table>`;
}
function blocoGemini() {
  return `<h2>Pedir ideias ao Gemini</h2><p class="nota">Copia o deck, o texto das cartas, a última medição e um pedido pronto. Cole no Gemini, traga a resposta e meça aqui: quem confere os números é esta página.</p>
  <p class="fila"><button class="bt" data-f="copiar">Copiar para o Gemini</button></p>
  <details id="volta"><summary>Colar a resposta do Gemini</summary><textarea id="colado" aria-label="Resposta do Gemini" placeholder="Cole aqui a resposta inteira"></textarea><p style="margin-top:8px"><button class="bt" data-f="aplicar">Aplicar as trocas</button></p></details>
  <p id="recado" role="status">${recado}</p>`;
}
function montar() {
  $('#pagina').innerHTML = `<h1>Medir decks</h1><p class="nota">Nada aqui muda o jogo nem os seus decks. Usa as cartas e as regras do beta.</p>
  <h2><label for="deck">Deck</label></h2><select id="deck">${DECKS.todos().map(d => `<option value="${d.id}" ${d.id === base().id ? 'selected' : ''}>${esc(nomeDeck(d))}</option>`).join('')}</select>
  <section id="sDeck"></section><h2><label for="busca">Procurar outra carta</label></h2><input type="search" id="busca" autocomplete="off" placeholder="Nome ou efeito" value="${esc(busca)}"><div id="achados" style="margin-top:8px"></div>
  <section id="sContra"></section><section id="sN"></section><section id="sRes"></section><section id="sGem"></section>`;
  $('#sGem').innerHTML = blocoGemini(); atualizar(); $('#sN').innerHTML = blocoPartidas();
}
function atualizar() {
  $('#sDeck').innerHTML = blocoDeck(); $('#achados').innerHTML = achados(); $('#sContra').innerHTML = blocoContra(); resultado(); pe();
  if ($('#notaN')) $('#notaN').textContent = notaN();
}
const resultado = () => { $('#sRes').innerHTML = blocoResultado(); };
const tempo = s => s < 60 ? `${Math.max(1, Math.round(s))} s` : s < 5400 ? `${Math.round(s / 60)} min` : `${num(s / 3600)} h`;
function pe() {
  $('#pe').hidden = false; const bt = $('#medir'), barra = $('#barra');
  if (rodando) {
    const { feitas, total, t0 } = rodando, seg = (Date.now() - t0) / 1000;
    bt.textContent = 'Parar'; bt.disabled = false; barra.hidden = false; barra.value = feitas / total;
    $('#conta').innerHTML = `${milhar(feitas)} de ${milhar(total)} partidas<br><small>${feitas ? `Faltam cerca de ${tempo(seg / feitas * (total - feitas))}. ` : ''}Deixe a tela aberta.</small>`; return;
  }
  const n = rivais().length, p = DECKS.problemas(pares(lista())), vezes = temMudanca() ? 2 : 1, total = n * E.partidas * vezes;
  bt.textContent = 'Medir'; barra.hidden = true; bt.disabled = !n || p.length > 0;
  $('#conta').innerHTML = p.length ? 'O deck precisa de ajuste antes de medir.' : !n ? 'Marque pelo menos um deck rival.' : `${milhar(total)} partidas<br><small>${vezes > 1 ? 'Sem e com as mudanças' : 'Deck como está no beta'}</small>`;
}

// ---------- carta aberta ----------
function blocoPalavras(id) {
  if (C[id].categoria !== 'personagem') return '';
  const l = palavras(id), antes = C[id].palavras_chave || [], mudou = (E.cartas[id] || {}).palavras;
  return `<h3>Palavras-chave${mudou ? ` <small class="dif">era ${esc(listaP(antes) || 'nenhuma')}</small>` : ''}</h3>
  <div class="fila">${Object.keys(PALAVRAS).map(p => `<button class="bt" data-p="${p}" aria-pressed="${l.some(x => x.id === p)}">${nomeP(p)}</button>`).join('')}</div>
  ${l.filter(x => PALAVRAS[x.id]).map(x => `<div class="ajuste"><span>${nomeP(x.id)}</span><span class="conta"><button data-p="${x.id}" data-v="${x.valor - 1}" data-d="-1" aria-label="Menos ${nomeP(x.id)}" ${x.valor <= 1 ? 'disabled' : ''}>−</button><output>${x.valor}</output><button data-p="${x.id}" data-v="${x.valor + 1}" data-d="1" aria-label="Mais ${nomeP(x.id)}" ${x.valor >= PALAVRAS[x.id] ? 'disabled' : ''}>+</button></span></div>`).join('')}`;
}
function abrir(id) {
  const c = C[id], arte = (window.IMAGENS || []).includes(id) ? `<img class="arte" src="imagens/${id}-240.webp" alt="" width="92">` : '', ks = campos(id), usam = D.decks.filter(d => d.cartas.some(x => x[0] === id)).map(curto), a = c.magia_de_assinatura;
  $('#ficha').innerHTML = `${arte}<h2 id="fichaNome">${esc(nome(c))}</h2><p class="nota">${TIPO[c.categoria]}${c.campeao ? ', Campeão' : ''}</p><p>${esc(texto(id) || 'Sem efeito.')}</p>${a ? `<p><b>${esc(a.nome)}</b> (assinatura, custo ${val(id, 'assinatura')}): ${esc(a.texto)}</p>` : ''}
  ${ks.map(k => `<div class="ajuste"><span>${rotulo(id, k)}${val(id, k) !== doJogo(id, k) ? ` <small class="dif">era ${doJogo(id, k)}</small>` : ''}</span><span class="conta"><button data-k="${k}" data-d="-1" aria-label="Menos ${ROTULO[k]}" ${val(id, k) <= LIMITE[k][0] ? 'disabled' : ''}>−</button><output>${val(id, k)}</output><button data-k="${k}" data-d="1" aria-label="Mais ${ROTULO[k]}" ${val(id, k) >= LIMITE[k][1] ? 'disabled' : ''}>+</button></span></div>`).join('')}
  ${blocoPalavras(id)}
  <p class="nota" style="margin-top:8px">${usam.length ? `A mudança vale em todos os decks que usam a carta: ${esc(usam.join(', '))}.` : 'Nenhum deck pronto usa esta carta.'}</p>
  <p class="fila" style="margin:0"><button class="bt forte" data-k="fechar">Pronto</button>${E.cartas[id] ? '<button class="bt" data-k="voltar">Voltar ao original</button>' : ''}</p>`;
  $('#ficha').dataset.id = id; if (!$('#ficha').open) $('#ficha').showModal();
}
$('#ficha').addEventListener('click', e => {
  if (e.target === $('#ficha')) return $('#ficha').close();
  const id = $('#ficha').dataset.id, pal = e.target.closest('[data-p]');
  if (pal) {
    const { p, v, d } = pal.dataset; mudarPalavra(id, p, v ? +v : palavras(id).some(x => x.id === p) ? 0 : 1);
    guardar(); const y = $('#ficha').scrollTop; abrir(id); $('#ficha').scrollTop = y;
    const f = $(`#ficha [data-p="${p}"]${d ? `[data-d="${d}"]` : ''}`); if (f && !f.disabled) f.focus({ preventScroll: true }); atualizar(); return;
  }
  const b = e.target.closest('[data-k]'); if (!b) return; const k = b.dataset.k;
  if (k === 'fechar') return $('#ficha').close();
  if (k === 'voltar') delete E.cartas[id]; else mudar(id, k, val(id, k) + +b.dataset.d);
  guardar(); abrir(id); const f = $(`#ficha [data-k="${k}"][data-d="${b.dataset.d}"]`); if (f && !f.disabled) f.focus(); atualizar();
});

// ---------- medição ----------
let trava = null;
const acordado = async () => { try { trava = await navigator.wakeLock.request('screen'); } catch (e) { trava = null; } };
document.addEventListener('visibilitychange', () => { if (rodando && document.visibilityState === 'visible') acordado(); });
function parar(parou) {
  if (!rodando) return; rodando.grupos.forEach(g => g.forEach(w => w.terminate())); rodando = null; R.parou = parou;
  if (trava) { trava.release().catch(() => {}); trava = null; }
  atualizar();
}
function medir() {
  const rv = rivais(), compara = temMudanca(), lote = E.nivel === 'dificil' ? 1 : 10, versoes = compara ? ['antes', 'depois'] : ['depois'];
  R = { chave: chave(), nome: nomeDeck(base()), nivel: E.nivel, partidas: E.partidas, compara, rivais: rv, antes: {}, depois: {}, parou: false };
  const filas = {}, inicio = {}, monta = l => ({ id: 'medido', nome: base().nome, principal: base().principal, cartas: l });
  for (const q of versoes) {
    filas[q] = [];
    for (let de = 0; de < E.partidas; de += lote) rv.forEach((r, i) => filas[q].push({ rival: i, de, ate: Math.min(E.partidas, de + lote) }));
    inicio[q] = { arquivos, nivel: E.nivel, rivais: rv, cartas: q === 'antes' ? {} : E.cartas, deck: monta(q === 'antes' ? base().cartas : pares(lista())) };
  }
  // Metade dos trabalhadores em cada versão: as duas andam juntas, com as mesmas sementes.
  const cabem = Math.max(1, Math.min(8, (navigator.hardwareConcurrency || 4) - 1)), cada = Math.max(1, Math.floor(cabem / versoes.length));
  const eu = rodando = { feitas: 0, total: rv.length * E.partidas * versoes.length, t0: Date.now(), grupos: [] }; let abertos = versoes.length * cada, desenho = 0;
  for (const q of versoes) eu.grupos.push(Array.from({ length: cada }, () => {
    const w = new Worker('js/medir-trabalho.js?v=3');
    const mais = () => { const j = filas[q].shift(); if (j) w.postMessage(j); else { w.terminate(); if (!--abertos) parar(false); } };
    w.onmessage = e => {
      if (rodando !== eu) return; const m = e.data;
      if (!m.pronto) {
        const id = rv[m.lote.rival].id, x = R[q][id] = R[q][id] || { v: 0, n: 0, rodadas: 0, erros: 0 };
        for (const k of ['v', 'n', 'rodadas', 'erros']) x[k] += m[k]; eu.feitas += m.lote.ate - m.lote.de;
        if (Date.now() - desenho > 400) { desenho = Date.now(); resultado(); pe(); }
      }
      mais();
    };
    w.onerror = e => { e.preventDefault(); if (rodando !== eu) return; parar(true); $('#conta').textContent = 'A medição parou com um erro. Recarregue a página e tente de novo.'; };
    w.postMessage({ inicio: inicio[q] }); return w;
  }));
  acordado(); resultado(); pe(); $('#res').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' });
}
$('#medir').addEventListener('click', () => rodando ? parar(true) : medir());

// ---------- Gemini ----------
const EXPLICA = { camuflagem: 'só ninja com Sensor ou Camuflagem pode atacá-lo ou bloqueá-lo; quem ele ataca não revida; depois de atacar, fica visível até o próximo turno do dono.', sensor: 'pode atacar e bloquear ninjas camuflados.', desgaste: 'ao atacar, o adversário descarta X cartas do topo do deck.', dreno_de_chakra: 'ao causar dano em combate, o adversário terá X de chakra a menos no próximo turno dele.', guardiao: 'o adversário precisa atacá-lo antes dos outros.', impeto: 'pode atacar no turno em que entra.', ataque_duplo: 'pode atacar duas vezes por turno.', sobrepujar: 'no primeiro ataque do turno contra um ninja, o dano que passar do HP dele vai para a vida do adversário.', barreira: 'anula o primeiro dano que receber.', paralisia: 'quem sofre dano dele em combate não ataca nem usa a ativa no próximo turno.', regeneracao: 'cura X no início do seu turno.', golpe_em_area: 'ao atacar, causa X também aos vizinhos do alvo.', genjutsu: 'ninja atacado de custo X ou menor não revida e fica em ilusão.', gedo_mazo: 'sela 1 cauda ao derrotar um ninja (2 se for Bijū ou Jinchūriki); com 9, você vence.' };
const descreve = id => { const c = C[id], a = c.magia_de_assinatura; return `${nome(c)} | ${TIPO[c.categoria]}${c.campeao ? ' Campeão' : ''} | custo ${val(id, 'custo')}${c.atk == null ? '' : ` | ${val(id, 'atk')}/${val(id, 'hp')}`}${(c.caracteristicas || []).length ? ` | ${c.caracteristicas.join(', ')}` : ''} | ${texto(id) || 'sem efeito'}${a ? ` Assinatura ${a.nome} (custo ${val(id, 'assinatura')}): ${a.texto}` : ''}`; };
function pedido() {
  const l = pares(lista()).sort((a, b) => ordem(a[0], b[0])), tem = new Set(l.map(x => x[0])), paises = new Set(l.filter(([id]) => C[id].campeao).map(([id]) => C[id].pais)), t = trocas();
  const cabe = D.cartas.filter(c => !tem.has(c.id) && !c.campeao && (['tecnica', 'resposta'].includes(c.categoria) || c.pais === 'neutra' || paises.has(c.pais)));
  const medido = R && R.chave === chave() && soma(R.depois).n, vale = medido ? R.rivais.filter(r => pct(R.depois[r.id]) != null).map(r => `${curto(DECKS.achar(r.id))} ${num(pct(R.depois[r.id]), 0)}%`).join(', ') : '';
  return `Você vai me ajudar a melhorar um deck de um jogo de cartas do Naruto, o Duelo de Vilas.

REGRAS RESUMIDAS
- Deck de 40 cartas, até 3 cópias de cada. O jogador começa com 20 de vida.
- Ninjas têm custo de Chakra e ATK/HP. O defensor só revida se sobreviver ao golpe.
- Jutsu com elemento (Katon, Fūton, Raiton, Doton, Suiton, Jiton) pede um ninja com esse elemento no deck.

DECK: ${nomeDeck(base())}
${l.map(([id, q]) => `${q}x ${descreve(id)}`).join('\n')}
${t.length ? `\nTROCAS QUE JÁ FIZ\n${t.map(([id, q]) => `${q > 0 ? '+' : '-'}${Math.abs(q)} ${nome(C[id])}`).join('\n')}\n` : ''}${alteradas().length ? `\nCARTAS QUE JÁ ALTEREI\n${alteradas().map(id => `${nome(C[id])}: ${Object.keys(E.cartas[id]).map(k => k === 'palavras' ? `palavras-chave: ${listaP(C[id].palavras_chave || []) || 'nenhuma'} -> ${listaP(palavras(id)) || 'nenhuma'}` : `${{ ativa: 'custo da ativa', assinatura: 'custo da assinatura' }[k] || ROTULO[k].toLowerCase()} ${doJogo(id, k)} -> ${E.cartas[id][k]}`).join(', ')}`).join('\n')}\n` : ''}
VITÓRIAS MEDIDAS
${medido ? `${num(pct(soma(R.depois)))}% no geral (computador no ${NIVEIS[R.nivel]}, ${milhar(soma(R.depois).n)} partidas).${R.compara ? ` Antes das mudanças: ${mostra(pct(soma(R.antes)))}.` : ''}\nContra cada deck: ${vale}.` : 'Ainda não medi esta versão.'}

OUTRAS CARTAS QUE CABEM NO DECK
${cabe.map(c => descreve(c.id)).join('\n')}

O QUE EU QUERO
Sugira de 1 a 3 ideias de troca para o deck vencer mais, principalmente nos piores confrontos, sem perder o estilo do Campeão. Explique cada uma em uma ou duas frases. Prefira mudar o custo a cortar atributos. Não invente porcentagens de vitória: quem mede sou eu, em uma página que roda as partidas. Use só cartas das listas acima, com o nome exato.
No fim, escreva a sua ideia preferida neste formato, uma por linha, sem mais nada na linha. O total que sai deve ser igual ao que entra:
-2 Nome da Carta (Título)
+2 Nome da Carta (Título)
Se quiser mudar custo, ataque, vida ou palavras-chave de um ninja, ou o custo da habilidade ativa ou da assinatura de um Campeão, escreva assim, só com o que muda, com + para pôr e - para tirar uma palavra-chave:
MUDAR Nome da Carta (Título): custo 3, ataque 4, vida 5, ativa 2, assinatura 4, +Guardião, -Ímpeto
Palavras-chave que posso pôr ou tirar (as que têm X pedem um número, como +Regeneração 2):
${Object.keys(PALAVRAS).map(p => `${nomeP(p)}${PALAVRAS[p] ? ' X' : ''}: ${EXPLICA[p]}`).join('\n')}`;
}
async function copiar() {
  const t = pedido();
  try { await navigator.clipboard.writeText(t); return true; } catch (e) {
    const a = document.createElement('textarea'); a.value = t; a.style.cssText = 'position:fixed;top:0;opacity:0'; document.body.append(a); a.select(); let ok = false; try { ok = document.execCommand('copy'); } catch (x) { /* sem permissão */ } a.remove(); return ok;
  }
}
/* Lê só as linhas no formato pedido. Se alguma não bater com uma carta, não aplica nada: meia sugestão mediria outra coisa. */
function aplicar(texto) {
  const limpa = t => semAcento(t).replace(/[*_`"“”]/g, '').replace(/\s+/g, ' ').trim().replace(/[.;,]$/, ''), acha = n => { const x = limpa(n), l = D.cartas.filter(c => limpa(nome(c)) === x); if (l.length) return l[0]; const s = D.cartas.filter(c => limpa(c.nome) === x); return s.length === 1 ? s[0] : null; };
  const l = Object.assign({}, lista()), muda = [], erros = []; let n = 0;
  for (const bruta of texto.split('\n')) {
    const s = bruta.replace(/[*`]/g, '').trim().replace(/^•\s*/, ''); let m;
    if ((m = s.match(/^([-+−–])\s*(\d+)\s*x?\s+(.+)$/i))) {
      const c = acha(m[3]), q = +m[2] * (m[1] === '+' ? 1 : -1); if (!c) { erros.push(`não achei a carta "${m[3]}"`); continue; }
      const r = (l[c.id] || 0) + q; if (r < 0 || r > DECKS.COPIAS) { erros.push(`${nome(c)} ficaria com ${r} cópias`); continue; } l[c.id] = r; n++;
    } else if ((m = s.match(/^[-–]?\s*MUDAR\s+(.+?):\s*(.+)$/i))) {
      const c = acha(m[1]); if (!c) { erros.push(`não achei a carta "${m[1]}"`); continue; }
      let leu = 0; for (const parte of m[2].split(/[,;]| e /)) {   // a ativa e a assinatura antes: "custo da ativa 2" não é o custo da carta
        const pt = parte.trim().match(/^(\+|[-−–]|p[ôo]r\s|tirar\s)\s*(.*?)\s*(\d+)?$/i), pal = pt && Object.keys(PALAVRAS).find(p => limpa(nomeP(p)) === limpa(pt[2]));
        if (pal && c.categoria === 'personagem') {
          const poe = /^(\+|p)/i.test(pt[1]); if (poe && PALAVRAS[pal] && !+pt[3]) { leu = 0; break; }
          muda.push([c.id, 'palavra', pal, poe ? +pt[3] || 1 : 0]); leu++; continue;
        }
        if (/[+−-]\s*\d/.test(parte) || pt) { leu = 0; break; }          // "+1 ataque" não diz o valor final
        const k = [['ativa', /ativa/i], ['assinatura', /assinatura/i], ['custo', /custo/i], ['atk', /ataque|atk|atq/i], ['hp', /vida|hp/i]].find(x => x[1].test(parte)), x = parte.match(/(\d+)\D*$/);
        if (k && x && doJogo(c.id, k[0]) != null) { muda.push([c.id, k[0], +x[1]]); leu++; } else if (parte.trim()) { leu = 0; break; }
      }
      if (leu) n++; else erros.push(`não entendi a mudança de ${nome(c)}`);
    }
  }
  if (erros.length) return `Não apliquei nada: ${erros.map(esc).join('; ')}.`;
  if (!n) return 'Não achei trocas nesse texto. Elas precisam vir em linhas como "-2 Nome da Carta (Título)".';
  E.lista = Object.fromEntries(pares(l)); if (!trocas().length) E.lista = null; muda.forEach(x => x[1] === 'palavra' ? mudarPalavra(x[0], x[2], x[3]) : mudar(...x));
  return `Apliquei ${n} linha${n > 1 ? 's' : ''}. Confira o deck acima e toque em Medir.`;
}

// ---------- toques ----------
$('#pagina').addEventListener('click', async e => {
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if (d.abre) return abrir(d.abre);
  if (d.f === 'copiar') { const ok = await copiar(); $('#recado').textContent = ok ? 'Copiado. Agora cole no Gemini.' : 'O navegador não deixou copiar. Tente de novo ou abra a página no Chrome.'; return; }
  if (rodando) { $('#conta').innerHTML = 'Pare a medição antes de mudar algo.'; return; }
  if (d.q) por(d.q, (lista()[d.q] || 0) + +d.d);
  else if (d.rival) E.fora = E.fora.includes(d.rival) ? E.fora.filter(x => x !== d.rival) : E.fora.concat(d.rival);
  else if (d.nivel) { E.nivel = d.nivel; if (d.nivel === 'dificil' && E.partidas > 20) { E.partidas = 20; $('#sN').innerHTML = blocoPartidas(); } }
  else if (d.n) { E.partidas = +d.n; $('#sN').innerHTML = blocoPartidas(); }
  else if (d.f === 'limpar') { E.lista = null; E.cartas = {}; }
  else if (d.f === 'todos') E.fora = [];
  else if (d.f === 'nenhum') E.fora = D.decks.map(x => x.id);
  else if (d.f === 'aplicar') $('#recado').textContent = aplicar($('#colado').value).replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>');
  guardar(); atualizar();
});
$('#pagina').addEventListener('input', e => {
  if (e.target.id === 'busca') { busca = e.target.value; $('#achados').innerHTML = achados(); }
  if (e.target.id === 'partidas' && !rodando) { const n = Math.floor(+e.target.value); if (n >= 2) { E.partidas = Math.min(10000, n + n % 2); guardar(); $('#notaN').textContent = notaN(); document.querySelectorAll('[data-n]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.n === E.partidas)); pe(); } }
});
$('#pagina').addEventListener('change', e => {
  if (e.target.id === 'partidas') e.target.value = E.partidas;
  if (e.target.id === 'deck') { if (rodando) { e.target.value = E.deck; return; } E.deck = e.target.value; E.lista = null; guardar(); atualizar(); }
});
montar();
})();
