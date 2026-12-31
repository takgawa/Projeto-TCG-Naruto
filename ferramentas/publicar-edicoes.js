#!/usr/bin/env node
/* Passa o arquivo do editor ao vivo (teste/editor.html, botão "Baixar as minhas edições") para o jogo de teste.
 *
 *   node ferramentas/publicar-edicoes.js edicoes.json                        tudo, menos o exemplo que já vem no editor
 *   node ferramentas/publicar-edicoes.js edicoes.json --so "Kushina Uzumaki,Meu deck"   só estas cartas e decks, pelo nome ou pelo id
 *
 * Escreve teste/cartas.json, decks.json, js/dados.js, js/imagens.js, js/do-editor.js e as imagens, e sobe os ?v= e a VERSAO. Arte e animação vão
 * com a carta delas. Usa o próprio editor num navegador (Playwright), então o resultado é o do duelo de teste. Rodar de novo com o mesmo
 * arquivo, ou com um mais novo, troca o que já estava publicado. Não mede vitórias. Depois: teste/testes.html, MUDANCAS.md e git. */
'use strict';
const fs = require('fs'), path = require('path'), http = require('http'), { chromium } = require('playwright');
const RAIZ = path.join(__dirname, '..'), B = path.join(RAIZ, 'teste'), le = f => fs.readFileSync(path.join(B, f), 'utf8'), grava = (f, t) => fs.writeFileSync(path.join(B, f), t);
const [arq, ...resto] = process.argv.slice(2), so = resto[0] === '--so' ? resto[1].split(',').map(x => x.trim().toLowerCase()).filter(Boolean) : null;
const EXEMPLO = /^(minha|edit|anim)-exemplo\d?$/, MUDA = ['nome', 'titulo', 'texto', 'custo', 'atk', 'hp', 'palavras_chave', 'habilidade_continua', 'habilidade_ativa', 'magia_de_assinatura'], EXTRA = ['efeito', 'blocos', 'semResumo'];
const pare = t => { console.error('Nada foi mudado: ' + t); process.exit(1); };
/* decks.json tem o seu jeito: listas simples e cada carta do deck numa linha só. */
const linha = v => JSON.stringify(v, null, 1).replace(/\n\s*/g, ' ').replace(/([[{]) | ([\]}])/g, '$1$2');
const folha = x => x === null || typeof x !== 'object', simples = v => folha(v) || (Array.isArray(v) ? v.every(folha) && !v.some(x => String(x).length > 60) : Object.values(v).every(folha));
const textoJSON = (v, r = '') => simples(v) ? linha(v) : Array.isArray(v) ? `[\n${v.map(x => r + '  ' + textoJSON(x, r + '  ')).join(',\n')}\n${r}]` : `{\n${Object.entries(v).map(([k, x]) => `${r}  ${JSON.stringify(k)}: ${textoJSON(x, r + '  ')}`).join(',\n')}\n${r}}`;
const avaliar = f => { const w = {}; new Function('window', 'globalThis', le(f))(w, w); return w; };

async function montar(g) {
  const tipos = { html: 'text/html; charset=utf-8', js: 'text/javascript', css: 'text/css', svg: 'image/svg+xml', webp: 'image/webp', json: 'application/json' };
  const s = http.createServer((q, r) => { const f = path.join(RAIZ, decodeURIComponent(new URL(q.url, 'http://x').pathname)); if (!f.startsWith(RAIZ) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'Content-Type': tipos[f.split('.').pop()] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
  await new Promise(ok => s.listen(0, '127.0.0.1', ok)); const b = await chromium.launch();
  try {
    const p = await b.newPage(); await p.goto(`http://127.0.0.1:${s.address().port}/teste/editor.html`); await p.waitForSelector('.edi .edTopo');
    return await p.evaluate(async g => {
      const r = await EDITOR.pacote(g), { C, D } = MOTOR; r.C = {};
      for (const id of Object.keys(r.estado.cartas).concat(Object.keys(r.estado.novas))) r.C[id] = JSON.parse(JSON.stringify(C[id]));
      r.antes = Object.fromEntries(Object.keys(r.estado.cartas).filter(id => !r.estado.novas[id]).map(id => [id, JSON.parse(JSON.stringify(EDICOES.original(id)))]));
      r.problemas = Object.fromEntries(r.estado.decks.map(d => [d.id, DECKS.problemas(d.cartas)])); r.nomes = Object.fromEntries(D.cartas.map(c => [c.id, C[c.id].nome])); return r;
    }, g);
  } finally { await b.close(); s.close(); }
}

(async () => {
  let g; try { g = JSON.parse(fs.readFileSync(arq, 'utf8')); } catch (e) { pare('não consegui ler o arquivo de edições.'); } if (g.editor !== 1) pare('o arquivo não é do editor.');
  const r = await montar(g), E = r.estado, PUB = avaliar('js/do-editor.js').DO_EDITOR, DADOS = avaliar('js/dados.js').DADOS, IMG = avaliar('js/imagens.js').IMAGENS, nomeDe = id => (r.C[id] || {}).nome || r.nomes[id] || id;
  const quer = (id, nome) => so ? so.includes(id) || so.includes(nome.toLowerCase()) : !EXEMPLO.test(id);
  const base = k => k.replace(/--assinatura$/, ''), daqui = id => g.estado.cartas && g.estado.cartas[id] || g.estado.novas && g.estado.novas[id];   // o que só veio do que já estava publicado não conta
  const cartas = Object.keys(r.C).filter(id => daqui(id) && quer(id, nomeDe(id))), decks = E.decks.filter(d => quer(d.id, d.nome)), artes = Object.keys(r.imagens).filter(k => quer(base(k), nomeDe(base(k)))), anims = Object.entries(r.anims).filter(([id, a]) => !EXEMPLO.test(id) && quer(a.carta, nomeDe(a.carta)));
  if (!cartas.length && !decks.length && !artes.length && !anims.length) pare('não achei nada para publicar' + (so ? ' com esses nomes.' : '.'));
  if (so) for (const n of so) if (![...cartas, ...artes.map(base), ...anims.map(([, a]) => a.carta)].some(id => id === n || nomeDe(id).toLowerCase() === n) && !decks.some(d => d.id === n || d.nome.toLowerCase() === n)) pare(`não achei "${n}" no arquivo.`);

  const existe = new Set(DADOS.cartas.map(c => c.id).concat(cartas));
  for (const a of [...artes.map(base), ...anims.map(([, x]) => x.carta)]) if (!existe.has(a)) pare(`a carta ${nomeDe(a)} tem arte ou animação, mas não está no jogo nem entre as escolhidas.`);
  for (const id of cartas) for (const b of r.C[id].blocos || []) if (b.ficha && b.ficha.startsWith('minha-') && !existe.has(b.ficha)) pare(`${nomeDe(id)} cria ${nomeDe(b.ficha)}, que também precisa ser publicada.`);
  for (const d of decks) { if (r.problemas[d.id].length) pare(`o deck ${d.nome}: ${r.problemas[d.id].join(' ')}`); const f = d.cartas.find(([id]) => !existe.has(id)); if (f) pare(`o deck ${d.nome} usa ${nomeDe(f[0])}, que também precisa ser publicada.`); }

  const CJ = JSON.parse(le('cartas.json')), DJ = JSON.parse(le('decks.json')), dj = le('decks.json'), hoje = new Date(Date.now() - 4 * 36e5).toISOString().slice(0, 10), acha = (l, id) => l.findIndex(x => x.id === id);
  for (const id of cartas) {
    const nova = !!E.novas[id], c = r.C[id];
    for (const [l, papel] of [[DADOS.cartas, false], [CJ.cartas, true]]) {
      let i = acha(l, id);
      if (nova) { const v = papel ? Object.assign({}, c, { aprovacao: 'a_aprovar', cria: [], pendencias: [], fonte: 'editor ao vivo, ' + hoje }) : c; if (i < 0) l.push(v); else l[i] = v; }
      else { if (i < 0) pare(`não achei ${id} em ${papel ? 'cartas.json' : 'js/dados.js'}.`); for (const k of EXTRA) delete l[i][k]; for (const k of MUDA.concat(EXTRA)) if (c[k] !== undefined) l[i][k] = c[k]; }
    }
    if (nova) PUB.novas[id] = E.novas[id]; else { PUB.cartas[id] = E.cartas[id]; PUB.antes[id] = Object.fromEntries(MUDA.map(k => [k, r.antes[id][k] === undefined ? null : r.antes[id][k]])); }
  }
  CJ.total = CJ.cartas.length; for (const x of [CJ.contagem, ...Object.values(CJ.contagem_por_pais)]) for (const k of Object.keys(x)) x[k] = 0;
  for (const c of CJ.cartas) { const k = c.campeao ? 'campeoes' : c.categoria === 'personagem' ? 'ninjas' : 'outras'; CJ.contagem[k]++; CJ.contagem_por_pais[c.pais][k]++; }
  CJ.data = hoje;

  let textoDecks = dj;
  for (const d of decks) {
    const id = 'deck-minha-' + d.id.slice(5), todas = Object.fromEntries(DADOS.cartas.map(c => [c.id, c])), camps = d.cartas.filter(([x]) => todas[x].campeao).sort((a, b) => b[1] - a[1]).map(x => x[0]), c = todas[camps[0]];
    const j = { id, nome: d.nome, titulo: (c && c.titulo) || 'Deck do editor', arquetipo: 'Feito no editor', principal: camps[0], cartas: d.cartas }, i = acha(DADOS.decks, id); if (i < 0) DADOS.decks.push(j); else DADOS.decks[i] = j;
    const p = { id, nome: d.nome, titulo: j.titulo, arquetipo: j.arquetipo, paises: [...new Set(d.cartas.map(([x]) => todas[x].pais).filter(x => x !== 'neutra'))], campeao_principal: camps[0], campeoes: camps, aprovacao: 'a_aprovar', montagem: 'editor ao vivo', cartas: d.cartas.map(([x, q]) => ({ id: x, copias: q, nome: todas[x].nome + (todas[x].titulo ? ` (${todas[x].titulo})` : '') })) }, k = acha(DJ.decks, id);
    if (k < 0) DJ.decks.push(p); else DJ.decks[k] = p;
  }
  if (decks.length) { DJ.total = DJ.decks.length; DJ.data = hoje; textoDecks = textoJSON(DJ) + '\n'; }

  // Daqui para baixo só escreve: tudo já foi conferido.
  const dado = u => Buffer.from(u.split(',')[1], 'base64');
  let listaImg = le('js/imagens.js'), novasImg = [];
  for (const k of artes) for (const [f, u] of Object.entries(r.imagens[k])) { grava('imagens/' + f, dado(u)); const n = f.replace(/-\d+\.webp$/, ''); if (!IMG.includes(n) && !novasImg.includes(n)) novasImg.push(n); }
  if (novasImg.length) { listaImg = listaImg.replace(/\n\];\s*$/, '\n' + novasImg.map(n => `  '${n}',`).join('\n') + '\n];\n'); grava('js/imagens.js', listaImg); }
  fs.mkdirSync(path.join(B, 'imagens/editor'), { recursive: true });
  for (const [id, a] of anims) {
    for (const [x, v] of Object.entries(PUB.anims)) if (x !== id && v.mapa === a.mapa && v.chave === a.chave) delete PUB.anims[x];      // duas no mesmo momento da mesma carta: fica a mais nova
    const b = dado(a.img), v = require('crypto').createHash('md5').update(b).digest('hex').slice(0, 8); grava(`imagens/editor/${id}.webp`, b); PUB.anims[id] = Object.assign({}, a, { img: undefined, arquivo: `imagens/editor/${id}.webp?v=${v}` });
  }
  if (cartas.length) grava('cartas.json', JSON.stringify(CJ, null, 1) + '\n'); if (decks.length) grava('decks.json', textoDecks);
  if (cartas.length || decks.length) { const l = v => v.map(x => '  ' + JSON.stringify(x)).join(',\n'); grava('js/dados.js', `${le('js/dados.js').split('\n')[0]}\n(typeof window!=='undefined'?window:globalThis).DADOS={\n cartas:[\n${l(DADOS.cartas)}\n ],\n fichas:[\n${l(DADOS.fichas)}\n ],\n decks:[\n${l(DADOS.decks)}\n ]\n};\n`); }
  grava('js/do-editor.js', le('js/do-editor.js').split('\n')[0] + `\n(typeof window!=='undefined'?window:globalThis).DO_EDITOR=${JSON.stringify(PUB)};\n`);

  let idx = le('index.html'); const sobe = f => { idx = idx.replace(new RegExp(`(js/${f}\\.js\\?v=)(\\d+)`), (_, a, n) => a + (+n + 1)); };
  sobe('do-editor'); if (novasImg.length) sobe('imagens');
  if (cartas.length || decks.length) { sobe('dados'); sobe('rede'); grava('js/rede.js', le('js/rede.js').replace(/VERSAO = (\d+)/, (_, n) => 'VERSAO = ' + (+n + 1))); }
  grava('index.html', idx);
  const diz = (t, l) => l.length && console.log(`${t}: ${l.join(', ')}`);
  diz('Cartas', cartas.map(id => nomeDe(id) + (E.novas[id] ? ' (nova)' : ' (mudada)'))); diz('Decks', decks.map(d => d.nome)); diz('Artes', artes.map(k => nomeDe(base(k)) + (k.endsWith('--assinatura') ? ' (assinatura)' : ''))); diz('Animações', anims.map(([, a]) => `${a.nome} em ${nomeDe(a.carta)}`));
})().catch(e => { console.error(e); process.exit(1); });
