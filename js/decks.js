/* Decks prontos e decks da pessoa. Os da pessoa ficam só neste navegador (localStorage).
 * Um deck é { id, nome, titulo, arquetipo, principal, cartas: [[id, quantidade], …] }. */
(function (raiz) {
'use strict';
const { D, C, pede } = raiz.MOTOR, GUARDA = 'meus-decks', TOTAL = 40, COPIAS = 3, MAX = 12;
const PAIS = { fogo: 'Fogo', vento: 'Vento' }, ordem = D.cartas.map(c => c.id);
// O nome vem da pessoa e também chega pela rede: só letras, números e pontuação simples.
const limpo = t => String(t || '').replace(/[^\p{L}\p{N} .-]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 24);
const total = l => l.reduce((s, [, q]) => s + q, 0);
const capa = l => { const f = l.filter(([id]) => C[id].campeao).sort((a, b) => b[1] - a[1])[0] || l[0]; return f ? f[0] : null; };
const vestir = d => Object.assign({ titulo: 'Deck próprio', arquetipo: `${total(d.cartas)} de ${TOTAL} cartas`, principal: capa(d.cartas), meu: true }, d);

function meus() {
  try {
    const l = JSON.parse(localStorage.getItem(GUARDA)) || [];
    return l.filter(d => d && /^meu-/.test(d.id) && Array.isArray(d.cartas)).map(d => vestir({ id: d.id, nome: limpo(d.nome) || 'Meu deck', cartas: d.cartas.filter(([id, q]) => ordem.includes(id) && q >= 1 && q <= COPIAS) }));
  } catch (e) { return []; }
}
const gravar = l => { try { localStorage.setItem(GUARDA, JSON.stringify(l.map(({ id, nome, cartas }) => ({ id, nome, cartas })))); return true; } catch (e) { return false; } };
const todos = () => D.decks.concat(meus());
const achar = id => typeof id === 'object' ? id : todos().find(d => d.id === id) || null;
function salvar(d) { const l = meus(), i = l.findIndex(x => x.id === d.id), n = { id: d.id, nome: limpo(d.nome) || 'Meu deck', cartas: d.cartas }; if (i < 0) l.push(n); else l[i] = n; return gravar(l); }
const apagar = id => gravar(meus().filter(d => d.id !== id));
function criar(base) {
  const l = meus(); if (l.length >= MAX) return null;
  let n = 1; while (l.some(d => d.nome === `Meu deck ${n}`)) n++;
  const b = base && achar(base), d = { id: 'meu-' + Date.now().toString(36), nome: b ? limpo('Meu ' + b.nome) : `Meu deck ${n}`, cartas: b ? b.cartas.map(x => x.slice()) : [] };
  return salvar(d) ? d.id : null;
}

/* O que falta para o deck valer, segundo a seção 3 das regras. Lista vazia: pode jogar. */
function problemas(cartas) {
  const r = [], n = total(cartas), camp = cartas.filter(([id]) => C[id].campeao).map(([id]) => C[id]);
  if (n < TOTAL) r.push(`Falta${TOTAL - n > 1 ? 'm' : ''} ${TOTAL - n} carta${TOTAL - n > 1 ? 's' : ''}`); else if (n > TOTAL) r.push(`Passou ${n - TOTAL} das ${TOTAL} cartas`);
  if (cartas.some(([, q]) => q > COPIAS || q < 1 || q % 1)) r.push(`No máximo ${COPIAS} cópias de cada carta`);
  if (new Set(cartas.map(x => x[0])).size < cartas.length) r.push('Carta repetida na lista');
  if (!camp.length) r.push('Escolha pelo menos 1 Campeão'); else if (camp.length > 3) r.push('No máximo 3 Campeões diferentes');
  const pers = camp.flatMap(c => c.personagens || []); if (new Set(pers).size < pers.length) r.push('Dois Campeões são o mesmo personagem');
  const paises = new Set(camp.map(c => c.pais).filter(p => p !== 'neutra')); if (paises.size > 2) r.push('No máximo 2 países');
  // Jutsu (Técnica ou Resposta) entra em deck de qualquer país. Ninjas, campos e suportes seguem o país dos Campeões.
  const fora = {}; if (camp.length) cartas.map(([id]) => C[id]).filter(c => !['tecnica', 'resposta'].includes(c.categoria) && c.pais !== 'neutra' && !paises.has(c.pais)).forEach(c => (fora[c.pais] = fora[c.pais] || []).push(c.nome));
  Object.entries(fora).forEach(([p, l]) => r.push(`Sem Campeão do ${PAIS[p] || p}, tire: ${l.join(', ')}`));
  // Jutsu com elemento pede no deck um ninja que saiba usar, Campeão ou não.
  const falta = {}; cartas.forEach(([id]) => pede(C[id]).forEach(e => { if (!cartas.some(([x]) => C[x].categoria === 'personagem' && (C[x].caracteristicas || []).includes(e))) (falta[e] = falta[e] || []).push(C[id].nome); }));
  Object.entries(falta).forEach(([e, l]) => r.push(`${l.join(' e ')} pede${l.length > 1 ? 'm' : ''} um ninja com ${e} no deck`));
  return r;
}
// Dois decks prontos podem ter o mesmo nome: aí o título entra junto.
const rotulo = d => D.decks.some(x => x.id !== d.id && x.nome === d.nome) && !d.meu ? `${d.nome}, ${d.titulo}` : d.nome;
const vale = d => !!d && !problemas(d.cartas).length;

/* Pela rede vai o nome de um deck pronto, ou as cartas: 2 letras da posição na lista + 1 da quantidade. */
function paraRede(id) {
  const d = achar(id); if (!vale(d)) return null;
  return d.meu ? { n: d.nome, c: d.cartas.map(([x, q]) => ordem.indexOf(x).toString(36).padStart(2, '0') + q).join('') } : { d: d.id };
}
function daRede(m) {
  if (!m) return null;
  if (m.d) return D.decks.find(x => x.id === m.d) || null;
  const cartas = (String(m.c || '').match(/.{3}/g) || []).map(t => [ordem[parseInt(t.slice(0, 2), 36)], +t[2]]);
  if (!cartas.length || cartas.some(([id]) => !id)) return null;
  const d = vestir({ id: 'proprio', nome: limpo(m.n) || 'Deck próprio', cartas }); return vale(d) ? d : null;
}
raiz.DECKS = { TOTAL, COPIAS, MAX, PAIS, prontos: D.decks, meus, todos, achar, salvar, apagar, criar, problemas, vale, rotulo, total, limpo, paraRede, daRede };
})(typeof window !== 'undefined' ? window : globalThis);
