/* Decks prontos e decks da pessoa. Os da pessoa ficam neste navegador (localStorage) e, se ela entrar, na conta (conta.js).
 * Um deck é { id, nome, titulo, arquetipo, principal, cartas: [[id, quantidade], …] }. */
(function (raiz) {
'use strict';
const { D, C, pede } = raiz.MOTOR, GUARDA = 'meus-decks', DONO = 'conta-dono', TOTAL = 40, COPIAS = 3, MAX = 12;
const PAIS = { fogo: 'Fogo', vento: 'Vento' }, ordem = D.cartas.map(c => c.id);
// O nome vem da pessoa e também chega pela rede: só letras, números e pontuação simples.
const limpo = t => String(t || '').replace(/[^\p{L}\p{N} .-]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 24);
const total = l => l.reduce((s, [, q]) => s + q, 0);
const capa = l => { const f = l.filter(([id]) => C[id].campeao).sort((a, b) => b[1] - a[1])[0] || l[0]; return f ? f[0] : null; };
const vestir = d => Object.assign({ titulo: 'Deck próprio', arquetipo: `${total(d.cartas)} de ${TOTAL} cartas`, principal: capa(d.cartas), meu: true }, d);

/* O que está guardado, como está: { id, nome, cartas, t } ou, se foi apagado da conta, { id, x: 1, t }.
   t é quando mudou. Cada conta tem a sua lista; sem conta, vale a do navegador. */
const chaveDe = uid => uid ? `${GUARDA}:${uid}` : GUARDA;
const dono = () => { try { return localStorage.getItem(DONO) || null; } catch (e) { return null; } };
const usar = uid => { try { if (uid) localStorage.setItem(DONO, uid); else localStorage.removeItem(DONO); } catch (e) { /* sem armazenamento */ } };
function bruto(uid) { try { const l = JSON.parse(localStorage.getItem(chaveDe(uid))); return Array.isArray(l) ? l.filter(d => d && /^meu-[a-z0-9]{1,24}$/.test(d.id) && (d.x || Array.isArray(d.cartas))) : []; } catch (e) { return []; } }
const gravarBruto = (uid, l) => { try { localStorage.setItem(chaveDe(uid), JSON.stringify(l)); return true; } catch (e) { return false; } };
let mudou = () => {};
const meus = () => bruto(dono()).filter(d => !d.x).map(d => vestir({ id: d.id, nome: limpo(d.nome) || 'Meu deck', cartas: d.cartas.filter(x => Array.isArray(x) && ordem.includes(x[0]) && x[1] >= 1 && x[1] <= COPIAS) }));
const todos = () => D.decks.concat(meus());
const achar = id => typeof id === 'object' ? id : todos().find(d => d.id === id) || null;
function por(n) {
  const l = bruto(dono()), i = l.findIndex(x => x.id === n.id); n.t = Math.max(Date.now(), i < 0 ? 0 : (l[i].t || 0) + 1);
  if (i < 0) l.push(n); else l[i] = n;
  const ok = gravarBruto(dono(), l); if (ok) mudou(); return ok;
}
const salvar = d => por({ id: d.id, nome: limpo(d.nome) || 'Meu deck', cartas: d.cartas });
// Na conta fica a marca de apagado, para o deck não voltar de outro aparelho.
const apagar = id => dono() ? por({ id, x: 1 }) : gravarBruto(null, bruto(null).filter(d => d.id !== id));
function criar(base) {
  const l = meus(); if (l.length >= MAX) return null;
  let n = 1; while (l.some(d => d.nome === `Meu deck ${n}`)) n++;
  const b = base && achar(base), d = { id: 'meu-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), nome: b ? limpo('Meu ' + b.nome) : `Meu deck ${n}`, cartas: b ? b.cartas.map(x => x.slice()) : [] };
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
raiz.DECKS = { TOTAL, COPIAS, MAX, PAIS, prontos: D.decks, meus, todos, achar, salvar, apagar, criar, problemas, vale, rotulo, total, limpo, paraRede, daRede, dono, usar, bruto, gravarBruto, aoMudar(f) { mudou = f; } };
})(typeof window !== 'undefined' ? window : globalThis);
