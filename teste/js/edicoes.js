/* Edições do editor ao vivo (js/editor.js): põe nas cartas do jogo o que a pessoa mudou e tira de volta. Roda na página e no trabalhador que
 * mede as vitórias (js/editor-trabalho.js). Só vale no editor e no duelo de teste: fora deles, desfazer() devolve as cartas do beta.
 * Uma edição é { nome, titulo, texto, tContinua, tAtiva, tAssinatura, custo, atk, hp, ativa, assinatura, palavras, efeito }, só com o que mudou.
 * "blocos" são efeitos montados pela pessoa (BLOCOS, abaixo). Uma carta nova traz tudo: ver limparNova.
 * "efeito" é a carta de onde vem o "Ao entrar" (ninja) ou o efeito inteiro (Técnica); 'nada' tira o "Ao entrar". Quem o lê é js/motor.js. */
(function (raiz) {
'use strict';
const LIMITE = { custo: [0, 12], atk: [0, 20], hp: [1, 20], ativa: [0, 12], assinatura: [0, 12] };
/* Palavras-chave que o motor faz valer em qualquer ninja. O número é o maior valor aceito nas que têm X. */
const PALAVRAS = { guardiao: 0, impeto: 0, ataque_duplo: 0, sobrepujar: 0, barreira: 0, paralisia: 0, regeneracao: 5, golpe_em_area: 5, genjutsu: 12, gedo_mazo: 0, camuflagem: 0, sensor: 0, desgaste: 5, dreno_de_chakra: 5 };
const TEXTOS = { nome: 28, titulo: 32, texto: 400, tContinua: 500, tAtiva: 500, tAssinatura: 400 };
const nomeP = id => raiz.MOTOR.PALAVRAS[id].replace(/ \d+$/, ''), listaP = l => l.map(p => nomeP(p.id) + (p.valor ? ` ${p.valor}` : '')).join(', ');
const guardadas = new Map(), criadas = new Map(), humana = id => 'marionete:' + id, ENTRA = /Ao entrar: .*$/;
const original = id => guardadas.get(id) || raiz.MOTOR.C[id];
const doDeck = () => raiz.MOTOR.D.cartas;
const entradas = () => doDeck().filter(c => c.categoria === 'personagem' && !c.campeao && ENTRA.test(original(c.id).texto || ''));
const tecnicas = () => doDeck().filter(c => c.categoria === 'tecnica');
const doadoras = id => { const c = raiz.MOTOR.C[id]; return c.categoria === 'tecnica' ? tecnicas() : c.categoria === 'personagem' && !c.campeao ? entradas() : []; };

/* ---------- blocos: quando acontece, o que faz e em quem ----------
 * "em" diz onde o bloco cabe; em FAZ, v e h são os números que ele usa e alvo diz se ele escolhe ninjas. Quem os executa é js/motor.js. */
const QUANDO = {
  entrar: ['Ao entrar', ['personagem']], morrer: ['Ao morrer', ['personagem']], inicio: ['No início do seu turno', ['personagem', 'suporte', 'campo']], fim: ['No fim do seu turno', ['personagem', 'suporte', 'campo']],
  atacar: ['Ao atacar', ['personagem']], ferir: ['Ao causar dano em combate', ['personagem']], sofrer: ['Ao sofrer dano em combate e continuar em campo', ['personagem']], sempre: ['Contínuo', ['personagem', 'suporte', 'campo']],
  ativa: ['Habilidade ativa', ['personagem']], assinatura: ['Magia de assinatura', ['personagem']], usar: ['Ao usar', ['tecnica', 'suporte', 'campo']],
  ataque: ['Quando um ninja adversário atacar', ['resposta', 'armadilha']], invocar: ['Quando o adversário invocar um ninja', ['armadilha']],
};
const FAZ = {
  dano: ['Causar dano', { v: 1, alvo: 1 }], curar: ['Curar vida de ninja', { v: 1, alvo: 1 }], forca: ['Dar ataque e vida', { v: 1, h: 1, alvo: 1 }], turno: ['Dar ataque só neste turno', { v: 1, alvo: 1 }], barreira: ['Dar Barreira', { alvo: 1 }], palavra: ['Dar palavra-chave', { alvo: 1, palavra: 1 }],
  paralisar: ['Paralisar', { v: 1, alvo: 1 }], iludir: ['Pôr em ilusão', { alvo: 1 }], envenenar: ['Envenenar', { alvo: 1 }], devolver: ['Devolver para a mão', { alvo: 1 }], derrotar: ['Derrotar', { alvo: 1 }],
  comprar: ['Comprar cartas', { v: 1 }], buscar: ['Buscar carta no deck', { busca: 1 }], criar: ['Criar ninjas em campo', { v: 1, ficha: 1 }], reviver: ['Reviver do cemitério', { v: 1 }], danoJogador: ['Causar dano ao jogador', { v: 1 }], curarJogador: ['Recuperar a sua vida', { v: 1 }],
  chakra: ['Ganhar Chakra neste turno', { v: 1 }], chakraMax: ['Aumentar o Chakra máximo', { v: 1 }], descartar: ['Descartar do deck adversário', { v: 1 }], cancelar: ['Cancelar o ataque', {}],
};
const EM = { rival: 'Ninja adversário, à escolha', rivais: 'Todos os adversários', aliado: 'Outro ninja seu, à escolha', aliados: 'Todos os seus ninjas', outros: 'Os seus outros ninjas', ninja: 'Qualquer ninja, à escolha', todos: 'Todos em campo', proprio: 'Este ninja', equipado: 'O ninja equipado', oponente: 'O ninja do outro lado', defensor: 'O seu ninja atacado' };
const ESTADO = { ferido: 'ferido', envenenado: 'envenenado', preso: 'paralisado ou em ilusão' }, BUSCA = { ninja: 'um ninja', tecnica: 'uma Técnica', resposta: 'uma Resposta', armadilha: 'uma Armadilha', equipamento: 'um Equipamento', campo: 'um Campo' };
const TIPOS = ['personagem', 'tecnica', 'resposta', 'armadilha', 'suporte', 'campo'], PAISES = ['fogo', 'vento', 'chuva', 'neutra'], VISUAIS = ['katon', 'raiton', 'vento', 'areia', 'ouro', 'chakra', 'negro', 'metal', 'genjutsu', 'bolaDeFogo', 'dragaoDeFogo', 'chidori', 'raikiri', 'rasengan'];
const quandos = c => Object.keys(QUANDO).filter(q => QUANDO[q][1].includes(c.categoria) && (q !== 'assinatura' || c.campeao) && (q !== 'ativa' || c.criada || !original(c.id).habilidade_ativa));
const fazeres = q => q === 'sempre' ? ['forca'] : Object.keys(FAZ).filter(f => f !== 'cancelar' || q === 'ataque');
function alvos(c, q) {
  const ninja = c.categoria === 'personagem', eq = c.subtipo === 'equipamento';
  if (q === 'sempre') return ninja ? ['outros', 'aliados', 'proprio', 'rivais', 'todos'] : eq ? ['equipado', 'aliados', 'rivais'] : ['aliados', 'rivais', 'todos'];
  return ['rival', 'rivais', 'aliado', 'aliados', 'ninja', 'todos'].concat(ninja ? ['outros'].concat(q === 'morrer' ? [] : ['proprio']) : eq ? ['equipado'] : [], ['atacar', 'ferir', 'sofrer', 'ataque', 'invocar'].includes(q) ? ['oponente'] : [], q === 'ataque' ? ['defensor'] : []);
}
const inteiro = (x, a, b, d) => { x = Math.floor(+x); return Number.isFinite(x) ? Math.max(a, Math.min(b, x)) : d; }, semHTML = (t, max) => String(t == null ? '' : t).replace(/[<>&"`]/g, '').replace(/\s+/g, ' ').trim().slice(0, max);
const semAlvo = f => !FAZ[f][1].alvo;
function limparBloco(c, b) {
  if (!b || typeof b !== 'object' || !quandos(c).includes(b.quando) || !fazeres(b.quando).includes(b.faz)) return null;
  const u = FAZ[b.faz][1], r = { quando: b.quando, faz: b.faz }, neg = b.faz === 'forca' || b.faz === 'turno';
  if (u.v) r.v = inteiro(b.v, neg ? -10 : 1, b.faz === 'paralisar' ? 3 : b.faz === 'criar' ? 5 : b.faz === 'comprar' ? 5 : b.faz === 'chakra' || b.faz === 'chakraMax' ? 5 : 20, 1); if (u.h) r.h = inteiro(b.h, -10, 20, 1);
  if (u.alvo) { const l = alvos(c, b.quando); r.em = l.includes(b.em) ? b.em : l[0]; if (['rival', 'aliado', 'ninja'].includes(r.em)) r.q = inteiro(b.q, 1, 5, 1); if (Object.hasOwn(ESTADO, b.estado) && b.quando !== 'sempre') r.estado = b.estado; }
  if ((u.alvo || u.busca) && b.custo != null && b.custo !== '') r.custo = inteiro(b.custo, 0, 12, 12);
  if (u.alvo || u.busca) { const k = semHTML(b.carac, 24); if (k) r.carac = k; }
  if (u.palavra) r.palavra = Object.hasOwn(PALAVRAS, b.palavra) ? b.palavra : 'impeto';
  if (u.ficha) r.ficha = /^[a-z0-9-]{1,80}$/.test(b.ficha) ? b.ficha : 'ficha-clone-das-sombras';
  if (u.busca) r.tipo = Object.hasOwn(BUSCA, b.tipo) ? b.tipo : 'ninja';
  return r;
}
const limparBlocos = (c, l) => (Array.isArray(l) ? l : []).slice(0, 12).map(b => limparBloco(c, b)).filter(Boolean);
const sinal = v => (v < 0 ? '−' : '+') + Math.abs(v), pl = (n, um, uns) => `${n} ${n === 1 ? um : uns}`;
function frase(c, b) {
  const v = b.v, varios = !['rival', 'aliado', 'ninja', 'proprio', 'equipado', 'oponente', 'defensor'].includes(b.em) || b.q > 1, q = b.q > 1 ? `até ${b.q} ninjas` : 'um ninja';
  const extra = (b.custo != null ? ` de custo ${b.custo}${b.custo ? ' ou menor' : ''}` : '') + (b.estado ? ` ${ESTADO[b.estado]}${varios && b.estado !== 'preso' ? 's' : ''}` : '') + (b.carac ? ` com ${b.carac}` : '');
  const a = ({ rival: `${q} adversário${b.q > 1 ? 's' : ''}`, rivais: 'todos os ninjas adversários', aliado: b.q > 1 ? `até ${b.q} outros ninjas seus` : 'outro ninja seu', aliados: 'todos os seus ninjas', outros: 'os seus outros ninjas', ninja: q, todos: 'todos os ninjas em campo', proprio: 'este ninja', equipado: 'o ninja equipado', oponente: c.categoria === 'personagem' ? 'o ninja que o enfrenta' : 'esse ninja', defensor: 'o seu ninja atacado' }[b.em] || '') + extra;
  const ao = /^os? /.test(a) ? 'a' + a : 'a ' + a, doA = /^os? /.test(a) ? 'd' + a : /^este|^esse/.test(a) ? 'd' + a : 'de ' + a, ganha = varios ? 'ganham' : 'ganha', perde = varios ? 'têm' : 'tem';
  const ficha = raiz.MOTOR.C[b.ficha];
  switch (b.faz) {
    case 'dano': return `cause ${v} de dano ${ao}`; case 'curar': return `cure ${v} de HP ${doA}`;
    case 'forca': return b.h ? `${a} ${v < 0 || b.h < 0 ? perde : ganha} ${sinal(v)}/${sinal(b.h)}` : `${a} ${v < 0 ? perde : ganha} ${sinal(v)} ATK`; case 'turno': return `${a} ${v < 0 ? perde : ganha} ${sinal(v)} ATK neste turno`;
    case 'barreira': return `${a} ${ganha} Barreira`; case 'palavra': return `${a} ${ganha} ${raiz.MOTOR.PALAVRAS[b.palavra]}`;
    case 'paralisar': return `paralise ${a} por ${pl(v, 'turno', 'turnos')}`; case 'iludir': return `${a} ${varios ? 'caem' : 'cai'} em ilusão`; case 'envenenar': return `envenene ${a}`; case 'devolver': return `devolva ${a} para a mão do dono`; case 'derrotar': return `derrote ${a}`;
    case 'comprar': return `compre ${pl(v, 'carta', 'cartas')}`; case 'danoJogador': return `cause ${v} de dano ao jogador adversário`; case 'curarJogador': return `recupere ${v} de vida`;
    case 'chakra': return `ganhe ${v} de Chakra neste turno`; case 'chakraMax': return `aumente em ${v} o seu Chakra máximo`; case 'criar': return ficha ? `crie ${v} ${ficha.nome} ${ficha.atk}/${ficha.hp}` : 'crie um ninja que não existe mais';
    case 'buscar': return `procure ${BUSCA[b.tipo]}${extra} no seu deck e coloque na mão`; case 'descartar': return `o adversário descarta ${pl(v, 'carta', 'cartas')} do topo do deck`; case 'reviver': return `reviva um ninja de custo ${v}${v ? ' ou menor' : ''} do seu cemitério`; case 'cancelar': return 'cancele o ataque';
  }
}
const maiuscula = t => t.charAt(0).toUpperCase() + t.slice(1), juntar = l => l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' e ' + l[l.length - 1];
/* O texto dos blocos dos momentos pedidos. Sem o momento na frente quando ele já está dito: o "ao usar" da Técnica, a ativa e a assinatura. */
function textoBlocos(c, l, so) {
  return Object.keys(QUANDO).filter(q => so ? so.includes(q) : q !== 'ativa' && q !== 'assinatura').map(q => {
    const m = l.filter(b => b.quando === q).map(b => frase(c, b)); if (!m.length) return '';
    return q === 'ativa' || q === 'assinatura' || q === 'usar' && c.subtipo !== 'equipamento' ? maiuscula(juntar(m)) + '.' : `${QUANDO[q][0]}: ${juntar(m)}.`;
  }).filter(Boolean).join(' ');
}
/* Carta nova, criada no editor: { nome, titulo, pais, categoria, subtipo, campeao, custo, atk, hp, caracteristicas, palavras, blocos, nomeAtiva, ativa,
   nomeAssinatura, assinatura, nomeContinua, equipaAtk, equipaHp, equipaExige, simbolo, visual, texto }. */
const idNovo = id => /^minha-[a-z0-9]{4,24}$/.test(id);
function limparNova(id, e) {
  if (!idNovo(id) || !e || typeof e !== 'object') return null;
  const cat = TIPOS.includes(e.categoria) ? e.categoria : 'personagem', ninja = cat === 'personagem', r = { id, criada: true, nome: semHTML(e.nome, 28) || 'Carta sem nome', titulo: semHTML(e.titulo, 32), pais: PAISES.includes(e.pais) ? e.pais : 'neutra', categoria: cat, subtipo: cat === 'suporte' ? e.subtipo === 'jutsu_continuo' ? 'jutsu_continuo' : 'equipamento' : null, campeao: ninja && !!e.campeao, custo: inteiro(e.custo, 0, 12, 1) };
  if (ninja) { r.atk = inteiro(e.atk, 0, 20, 1); r.hp = inteiro(e.hp, 1, 20, 1); r.palavras = palavrasDe(e.palavras); } else r.palavras = [];
  r.caracteristicas = (Array.isArray(e.caracteristicas) ? e.caracteristicas : []).map(x => semHTML(x, 24)).filter((x, i, l) => x && l.indexOf(x) === i).slice(0, 10);
  r.blocos = limparBlocos(r, e.blocos);
  r.nomeAtiva = semHTML(e.nomeAtiva, 32); r.ativa = inteiro(e.ativa, 0, 12, 2); r.nomeAssinatura = semHTML(e.nomeAssinatura, 32); r.assinatura = inteiro(e.assinatura, 0, 12, 4); r.nomeContinua = semHTML(e.nomeContinua, 32);
  if (r.subtipo === 'equipamento') { r.equipaAtk = inteiro(e.equipaAtk, -5, 10, 1); r.equipaHp = inteiro(e.equipaHp, 0, 10, 0); r.equipaExige = semHTML(e.equipaExige, 24); }
  r.simbolo = semHTML([...String(e.simbolo || '')][0] || '', 2); r.visual = VISUAIS.includes(e.visual) ? e.visual : ''; r.texto = typeof e.texto === 'string' ? e.texto.replace(/[<>&`]/g, '').replace(/\s+/g, ' ').slice(0, 400) : '';
  return r;
}
const textoEquipa = r => r.subtipo === 'equipamento' ? `Equipamento${r.equipaExige ? `, só para ninja com ${r.equipaExige}` : ''}: ${sinal(r.equipaAtk)} ATK${r.equipaHp ? ` e ${sinal(r.equipaHp)} HP` : ''}.` : '';
function textoNova(r) { return [r.palavras.length ? listaP(r.palavras) + '.' : '', textoEquipa(r), textoBlocos(r, r.blocos)].filter(Boolean).join(' '); }
/* A carta no formato do motor. A assinatura de um Campeão existe sempre: é o que vira a segunda cópia dele na mão. */
function montar(r) {
  const temAtiva = r.blocos.some(b => b.quando === 'ativa'), base = textoBlocos(r, r.blocos), ass = r.nomeAssinatura || 'Assinatura', duas = r.campeao || temAtiva;
  return { id: r.id, criada: true, nome: r.nome, titulo: r.titulo || null, pais: r.pais, categoria: r.categoria, subtipo: r.subtipo, campeao: r.campeao, custo: r.custo, atk: r.categoria === 'personagem' ? r.atk : null, hp: r.categoria === 'personagem' ? r.hp : null, personagens: r.categoria === 'personagem' ? [r.id] : null,
    caracteristicas: r.caracteristicas, palavras_chave: r.categoria === 'personagem' ? r.palavras : null, texto: r.texto || textoNova(r), blocos: r.blocos, simbolo: r.simbolo, visual: r.visual, equipa: r.subtipo === 'equipamento' ? { atk: r.equipaAtk, hp: r.equipaHp, exige: r.equipaExige || null } : undefined,
    habilidade_continua: duas && (r.texto || base) ? { nome: r.nomeContinua, texto: r.texto || base } : null, habilidade_ativa: temAtiva ? { nome: r.nomeAtiva || 'Habilidade', custo: r.ativa, limite_por_turno: 1, texto: textoBlocos(r, r.blocos, ['ativa']) } : null,
    magia_de_assinatura: r.campeao ? { id: r.id + '--assinatura', nome: ass, custo: r.assinatura, texto: textoBlocos(r, r.blocos, ['assinatura']) || 'Ainda sem efeito.', caracteristicas: [] } : null };
}

/* Só passa o que a carta aceita: o arquivo de edições pode vir de fora. O nome e o texto entram no HTML da carta. */
function limpar(id, e) {
  const c = original(id), r = {}; if (!c || !e || typeof e !== 'object') return r;
  for (const [k, max] of Object.entries(TEXTOS)) {
    if (typeof e[k] !== 'string') continue;
    if (k === 'tContinua' && !c.habilidade_continua || k === 'tAtiva' && !c.habilidade_ativa || k === 'tAssinatura' && !c.magia_de_assinatura) continue;
    const t = e[k].replace(k === 'nome' || k === 'titulo' ? /[<>&"`]/g : /[<>&`]/g, '').replace(/\s+/g, ' ').slice(0, max); if (k !== 'nome' || t.trim()) r[k] = t.trim();
  }
  for (const [k, [a, b]] of Object.entries(LIMITE)) if (Number.isInteger(e[k]) && valor(c, k) != null) r[k] = Math.max(a, Math.min(b, e[k]));
  if (Array.isArray(e.palavras) && c.categoria === 'personagem') r.palavras = palavrasDe(e.palavras);
  if (Array.isArray(e.blocos) && !['resposta', 'armadilha'].includes(c.categoria)) { const l = limparBlocos(c, e.blocos); if (l.length) r.blocos = l; }
  if (typeof e.efeito === 'string' && doadoras(id).some(d => d.id === e.efeito && d.id !== id) || e.efeito === 'nada' && c.categoria === 'personagem' && !c.campeao && ENTRA.test(c.texto || '')) r.efeito = e.efeito;
  for (const k of Object.keys(r)) if (k === 'palavras' ? igualP(r.palavras, c.palavras_chave || []) : k !== 'efeito' && k !== 'blocos' && r[k] === valor(c, k)) delete r[k];
  return r;
}
const palavrasDe = l => (Array.isArray(l) ? l : []).filter((p, i, t) => p && Object.hasOwn(PALAVRAS, p.id) && t.findIndex(x => x && x.id === p.id) === i).map(p => PALAVRAS[p.id] ? { id: p.id, valor: inteiro(p.valor, 1, PALAVRAS[p.id], 1) } : { id: p.id });
const igualP = (a, b) => a.length === b.length && a.every(p => b.some(q => q.id === p.id && (q.valor || 0) === (p.valor || 0)));
/* O valor que a carta c tem em cada campo. null ou undefined: a carta não tem esse campo. */
function valor(c, k) {
  const h = c.habilidade_continua, a = c.habilidade_ativa, s = c.magia_de_assinatura;
  return k === 'ativa' ? a && a.custo : k === 'assinatura' ? s && s.custo : k === 'tContinua' ? h && h.texto : k === 'tAtiva' ? a && a.texto : k === 'tAssinatura' ? s && s.texto : k === 'palavras' ? c.palavras_chave || [] : k === 'titulo' || k === 'texto' ? c[k] || '' : c[k];
}
/* O texto que a carta mostra se a pessoa não escrever outro: acompanha as palavras-chave, o custo da ativa e o efeito trocado. */
function textoDe(id, e) {
  const c = original(id), a = c.habilidade_ativa; let t = c.texto || '';
  if (a && e.ativa != null) t = t.replace(`${a.nome} [${a.custo}]`, `${a.nome} [${e.ativa}]`);
  if (e.efeito) {
    const de = e.efeito === 'nada' ? '' : original(e.efeito).texto || '';
    if (c.categoria === 'tecnica') t = de; else { const novo = (de.match(ENTRA) || [''])[0]; t = ENTRA.test(t) ? t.replace(ENTRA, novo) : [t, novo].filter(Boolean).join(' '); t = t.trim(); }
  }
  if (e.palavras) { const velho = listaP(c.palavras_chave || []), novo = listaP(e.palavras); if (velho && t.startsWith(velho)) t = t.slice(velho.length).replace(/^[.;]\s*/, ''); t = [novo && novo + '.', t].filter(Boolean).join(' '); }
  if (e.blocos) t = [t, textoBlocos(c, e.blocos)].filter(Boolean).join(' ');
  return t;
}
function desfazer() { const { C } = raiz.MOTOR; for (const [id, o] of guardadas) { for (const k of ['efeito', 'semResumo', 'blocos']) delete C[id][k]; Object.assign(C[id], o); } guardadas.clear(); criadas.forEach((era, id) => { if (era) C[id] = era; else delete C[id]; }); criadas.clear(); API.ativo = false; }
const marionete = c => Object.assign({}, C0(), { de: c.id, id: humana(c.id), nome: c.nome, custo: c.custo, atk: c.atk, hp: c.hp, palavras_chave: c.palavras_chave }), C0 = () => { const { C, D } = raiz.MOTOR; return C[humana(D.cartas.find(x => x.categoria === 'personagem').id)]; };
/* O que já foi publicado (js/do-editor.js, feito por ferramentas/publicar-edicoes.js) já está em js/dados.js. No editor, as cartas do jogo mudadas por ele
   voltam ao que eram antes, e a mudança entra de novo como edição: senão, o texto e os efeitos entrariam duas vezes. */
const publicado = () => raiz.DO_EDITOR || { cartas: {}, novas: {}, antes: {}, decks: [], anims: {} };
function abrir() {
  const { C } = raiz.MOTOR;
  for (const [id, a] of Object.entries(publicado().antes)) { const c = C[id], m = C[humana(id)]; if (!c) continue; for (const k of ['efeito', 'semResumo', 'blocos']) delete c[k]; Object.assign(c, a); if (m) Object.assign(m, { nome: c.nome, custo: c.custo, atk: c.atk, hp: c.hp, palavras_chave: c.palavras_chave }); }
}
function aplicar(cartas, novas) {
  const { C } = raiz.MOTOR; desfazer(); API.ativo = true; const cria = id => { if (!criadas.has(id)) criadas.set(id, C[id] || null); };
  // As novas em duas voltas: o texto de uma pode falar de outra, que ela cria em campo.
  for (const volta of [0, 1]) for (const [id, bruta] of Object.entries(novas || {})) { const r = limparNova(id, bruta); if (!r) continue; cria(id); C[id] = montar(r); if (volta && r.categoria === 'personagem') { cria(humana(id)); C[humana(id)] = marionete(C[id]); } }
  for (const [id, bruta] of Object.entries(cartas || {})) {
    const c = Object.hasOwn(C, id) && C[id]; if (!c || c.ficha) continue; const e = limpar(id, bruta); if (!Object.keys(e).length) continue;
    const guarda = x => { const { nome, titulo, texto, custo, atk, hp, palavras_chave, habilidade_continua, habilidade_ativa, magia_de_assinatura } = x; guardadas.set(x.id, { nome, titulo, texto, custo, atk, hp, palavras_chave, habilidade_continua, habilidade_ativa, magia_de_assinatura }); for (const k of ['efeito', 'blocos', 'semResumo']) if (k in x) guardadas.get(x.id)[k] = x[k]; }; guarda(c);
    const texto = e.texto != null ? e.texto : textoDe(id, e);
    for (const k of ['nome', 'titulo', 'custo', 'atk', 'hp']) if (e[k] != null) c[k] = e[k];
    c.texto = texto; if (e.palavras) c.palavras_chave = e.palavras; if (e.efeito) c.efeito = e.efeito;
    if (e.blocos) {                                              // num Campeão, o texto novo entra na contínua e na assinatura, que é o que a carta mostra
      c.blocos = e.blocos; const base = textoBlocos(c, e.blocos), ass = textoBlocos(c, e.blocos, ['assinatura']);
      if (e.blocos.some(b => b.quando === 'ativa')) c.habilidade_ativa = { nome: 'Habilidade', custo: 2, limite_por_turno: 1, texto: textoBlocos(c, e.blocos, ['ativa']) };
      if (c.habilidade_continua || c.habilidade_ativa) { if (base) c.habilidade_continua = Object.assign({ nome: '' }, c.habilidade_continua, { texto: [(c.habilidade_continua || {}).texto, base].filter(Boolean).join(' ') }); c.semResumo = true; }
      if (ass && c.magia_de_assinatura) c.magia_de_assinatura = Object.assign({}, c.magia_de_assinatura, { texto: c.magia_de_assinatura.texto + ' ' + ass });
    }
    if (e.tContinua != null) c.habilidade_continua = Object.assign({}, c.habilidade_continua, { texto: e.tContinua });
    if (e.ativa != null || e.tAtiva != null) c.habilidade_ativa = Object.assign({}, c.habilidade_ativa, e.ativa != null && { custo: e.ativa }, e.tAtiva != null && { texto: e.tAtiva });
    if (e.assinatura != null || e.tAssinatura != null) c.magia_de_assinatura = Object.assign({}, c.magia_de_assinatura, e.assinatura != null && { custo: e.assinatura }, e.tAssinatura != null && { texto: e.tAssinatura });
    if (e.tContinua != null || e.tAtiva != null) c.semResumo = true;            // o resumo impresso no Campeão é outro texto: some para o novo aparecer
    const m = C[humana(id)]; if (m) { guarda(m); Object.assign(m, { nome: c.nome, custo: c.custo, atk: c.atk, hp: c.hp, palavras_chave: c.palavras_chave }); }
  }
}
const API = raiz.EDICOES = { LIMITE, PALAVRAS, TEXTOS, ativo: false, artes: {}, nomeP, listaP, QUANDO, FAZ, EM, ESTADO, BUSCA, TIPOS, PAISES, VISUAIS, quandos, fazeres, alvos, frase, idNovo, limparNova, textoNova, limparBloco, limpar, original, valor, textoDe, doadoras, aplicar, desfazer, abrir, publicado, igualP,
  /* A arte que a pessoa pôs, se as edições estão valendo: perto é a da mesa e da mão; a outra, a da carta aberta. */
  arte(id, perto) { const a = API.ativo && Object.hasOwn(API.artes, id) && API.artes[id]; return a ? perto ? a.perto : a.grande : null; } };
})(typeof window !== 'undefined' ? window : globalThis);
