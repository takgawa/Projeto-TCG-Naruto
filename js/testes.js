/* Cenários das regras + partidas completas entre os 4 decks. */
(function () {
'use strict';
const { criarPartida, C, D } = MOTOR, res = []; window.RESULTADO = null;
const F = { minato: 'fogo-minato-namikaze-quarto-hokage', lee: 'fogo-rock-lee-genin', naruto: 'fogo-naruto-uzumaki-jinchuriki-da-kyubi', sasuke: 'fogo-sasuke-uchiha-genin', itachi: 'fogo-itachi-uchiha-akatsuki', gaara: 'vento-gaara-kazekage', rasa: 'vento-rasa-quarto-kazekage', genin: 'fogo-genin-da-academia', iruka: 'fogo-iruka-umino-chunin', kono: 'fogo-konohamaru-sarutobi-aprendiz', kotetsu: 'fogo-kotetsu-e-izumo-guardas-do-portao', gama: 'fogo-gamakichi-sapo-jovem', kurenai: 'fogo-kurenai-yuhi-jonin', ninken: 'fogo-matilha-ninken', hayate: 'fogo-hayate-gekko-examinador', tsume: 'fogo-tsume-inuzuka-jonin', shamon: 'vento-shamon-segundo-kazekage', guarda: 'ficha-guarda', yasha: 'vento-yashamaru-cuidador', choza: 'fogo-choza-akimichi-jonin', shukaku: 'vento-shukaku-biju-de-uma-cauda', ninjaV: 'vento-matsuri-aluna-de-gaara' };
const igual = (a, b, m) => { if (a !== b) throw new Error(`${m || ''} esperado ${b}, veio ${a}`); };
let uidT = 90000;

// Mesa vazia, 10 de Chakra para os dois, sem cartas na mão.
function mesa() {
  const M = criarPartida({ semente: 7, decks: ['deck-minato', 'deck-gaara'], nomes: ['A', 'B'] });
  M.responder([]); M.responder([]);
  const eu = M.pedido.j, el = 1 - eu;
  M.G.j.forEach(P => { P.mao = []; P.ch = P.maxCh = 10; P.moeda = false; P.turnos = 5; });
  const T = {
    M, eu, el, G: M.G,
    poe(p, id, slot, pronto) { const n = M.teste.entrar(p, id, slot); M.G.fila.length = 0; if (pronto !== false) n.enjoo = false; return n; },
    mao(p, id) { const c = { uid: ++uidT, id }; M.G.j[p].mao.push(c); return c; },
    tras(p, id, extra) { const s = Object.assign({ uid: ++uidT, id }, extra); const t = M.G.j[p].tras; t[t.indexOf(null)] = s; return s; },
    op(f) { if (M.pedido.tipo === 'acao' && M.G.fase.startsWith('principal')) M.teste.atualizar(); const i = M.pedido.ops.findIndex(f); if (i < 0) throw new Error('Opção não oferecida: ' + f + ' em ' + JSON.stringify(M.pedido.ops.map(o => o.txt))); M.responder(i); },
    tem(f) { if (M.G.fase.startsWith('principal')) M.teste.atualizar(); return M.pedido.ops.some(f); },
    passa() { while (M.pedido && M.pedido.tipo === 'resposta') M.responder(M.pedido.ops.findIndex(o => o.k === 'passar')); },
    batalha() { T.op(o => o.k === 'batalha'); },
    ataca(n, a) { T.op(o => o.k === 'atacar' && o.uid === n.uid && o.alvo === (a ? a.uid : 'jogador')); T.passa(); },
    usa(n, a) { T.op(o => o.k === 'ativa' && o.uid === n.uid && (!a || o.alvo === a.uid)); T.passa(); },
    joga(c, a) { T.op(o => o.k === 'jogar' && o.uid === c.uid && (!a || o.alvo === a.uid)); T.passa(); },
    fim() { const j = M.pedido.j, t = M.G.turno; while (M.pedido && M.G.turno === t) { const o = M.pedido.ops; let i = o.findIndex(x => ['encerrar', 'fimBatalha', 'passar'].includes(x.k)); M.responder(i < 0 ? 0 : i); } },
  };
  return T;
}
const testes = {
  'Combate simultâneo: Rock Lee 5/4 x Kotetsu 2/4 sem Barreira'() { const t = mesa(), l = t.poe(t.eu, F.lee, 0), k = t.poe(t.el, F.kotetsu, 0); k.barreira = false; t.batalha(); t.ataca(l, k); igual(l.hp, 2); igual(t.M.ninjas(t.el).length, 0); igual(t.M.atk(l), 6, 'cresce'); },
  'Barreira anula o primeiro dano e some'() { const t = mesa(), l = t.poe(t.eu, F.lee, 0), k = t.poe(t.el, F.kotetsu, 0); t.batalha(); t.ataca(l, k); igual(k.hp, 4); igual(k.barreira, false); },
  'Enjoo de invocação e Ímpeto'() { const t = mesa(), g = t.poe(t.eu, F.genin, 0, false), k = t.poe(t.eu, F.kono, 1, false); t.batalha(); igual(t.tem(o => o.uid === g.uid), false); igual(t.tem(o => o.uid === k.uid), true); },
  'Guardião obriga o ataque; em ilusão, não'() { const t = mesa(), g = t.poe(t.eu, F.genin, 0), i = t.poe(t.el, F.iruka, 0), x = t.poe(t.el, F.genin, 3); t.batalha(); igual(t.tem(o => o.alvo === x.uid), false); i.ilusao = 1; t.op(o => o.k === 'fimBatalha'); const u = mesa(), a = u.poe(u.eu, F.genin, 0), ii = u.poe(u.el, F.iruka, 0), y = u.poe(u.el, F.genin, 3); ii.ilusao = 1; u.batalha(); igual(u.tem(o => o.uid === a.uid && o.alvo === y.uid), true); },
  'Sem ninjas, o ataque é direto'() { const t = mesa(), l = t.poe(t.eu, F.lee, 0); t.batalha(); t.ataca(l); igual(t.G.j[t.el].vida, 15); igual(l.crescimento, 0); },
  'Golpe em Área atinge só adjacentes'() { const t = mesa(), s = t.poe(t.eu, F.tsume, 0), a = t.poe(t.el, F.choza, 1), b = t.poe(t.el, F.gama, 2), c = t.poe(t.el, F.gama, 4); t.batalha(); t.ataca(s, a); igual(a.hp, 2); igual(b.hp, 4); igual(c.hp, 5); },
  'Genjutsu: não revida, cai em ilusão e perde o turno'() { const t = mesa(), k = t.poe(t.eu, F.kurenai, 0), x = t.poe(t.el, F.iruka, 0); t.batalha(); t.ataca(k, x); igual(k.hp, 3); igual(x.hp, 2); t.fim(); t.op(o => o.k === 'batalha'); igual(t.tem(o => o.uid === x.uid), false); t.fim(); igual(x.ilusao, 0); },
  'Genjutsu não funciona contra custo maior'() { const t = mesa(), k = t.poe(t.eu, F.kurenai, 0), x = t.poe(t.el, F.gama, 0); t.batalha(); t.ataca(k, x); igual(x.ilusao, 0); igual(t.M.ninjas(t.eu).length, 0); },
  'Paralisia (Ninken) dura até o fim do próximo turno do dono'() { const t = mesa(), k = t.poe(t.eu, F.ninken, 0), x = t.poe(t.el, F.gama, 0); t.batalha(); t.ataca(k, x); igual(x.par, 1); t.fim(); t.batalha(); igual(t.tem(o => o.uid === x.uid), false); t.fim(); igual(x.par, 0); },
  'Escudo de Areia: -2 no primeiro ataque e 1 no atacante'() { const t = mesa(), l = t.poe(t.eu, F.lee, 0), l2 = t.poe(t.eu, F.choza, 1), g = t.poe(t.el, F.gaara, 0); t.batalha(); t.ataca(l, g); igual(g.hp, 4); igual(t.M.ninjas(t.eu).length, 1, 'Lee morre com 3+1'); t.ataca(l2, g); igual(t.G.j[t.el].frente[0], null); igual(l2.hp, 3); },
  'Reduções iguais não somam; diferentes somam; mínimo 1'() { const t = mesa(), g = t.poe(t.el, F.gaara, 0); t.poe(t.el, F.shamon, 1); t.tras(t.el, 'neutra-barreira-de-quatro-pilares'); t.M.teste.dano(g, 3); igual(g.hp, 5); t.M.teste.dano(g, 1); igual(g.hp, 4); t.M.teste.dano(g, 5, { red: [2] }); igual(g.hp, 2); },
  'Caixão de Areia e Funeral no turno seguinte'() { const t = mesa(), g = t.poe(t.eu, F.gaara, 0), x = t.poe(t.el, F.choza, 0); t.usa(g, x); igual(x.par, 1); t.fim(); t.fim(); t.usa(g, x); igual(x.hp, 1); },
  'Muralha de Areia vira assinatura e volta ao deck'() { const t = mesa(), g = t.poe(t.eu, F.gaara, 0), c = t.mao(t.eu, F.gaara), n = t.G.j[t.eu].deck.length; t.joga(c); igual(g.barreira, true); igual(t.G.j[t.eu].deck.length, n + 1); igual(t.G.j[t.eu].ch, 6); },
  'Mobilizar: 3 atacantes dão segunda Batalha, 1 ataque cada'() { const t = mesa(), m = t.poe(t.eu, F.minato, 0), a = t.poe(t.eu, F.genin, 1), b = t.poe(t.eu, F.genin, 2); t.G.j[t.el].vida = 99; t.batalha(); t.ataca(a); t.ataca(b); t.ataca(m); t.op(o => o.k === 'fimBatalha'); igual(t.G.batalha2, true); t.ataca(m); igual(t.tem(o => o.uid === m.uid && o.k === 'atacar'), false); t.op(o => o.k === 'fimBatalha'); igual(t.G.fase, 'principal2'); },
  'Mobilizar: ataque cancelado conta'() { const t = mesa(); t.poe(t.eu, F.minato, 0); const n = [1, 2, 3].map(s => t.poe(t.eu, F.genin, s)); t.poe(t.el, F.choza, 0); t.mao(t.el, 'fogo-jutsu-da-sombra'); const v = t.G.j[t.el].frente[0]; t.batalha(); t.ataca(n[0], v); t.ataca(n[1], v); t.op(o => o.uid === n[2].uid && o.k === 'atacar'); t.op(o => o.k === 'resposta'); t.passa(); igual(n[2].hp, 2); igual(n[2].par, 2); igual(t.G.mobilizar, true); },
  'Mobilizar: sem o Minato no terceiro ataque, não vale'() { const t = mesa(), m = t.poe(t.eu, F.minato, 0), n = [1, 2].map(s => t.poe(t.eu, F.genin, s)), v = t.poe(t.el, F.choza, 0); m.hp = 1; t.batalha(); t.ataca(m, v); t.ataca(n[0], v.hp > 0 && t.M.achar(v.uid)); t.ataca(n[1], t.M.achar(v.uid)); igual(t.G.mobilizar, false); },
  'Hiraishin passa por Guardião, mas não tira o enjoo'() { const t = mesa(), m = t.poe(t.eu, F.minato, 0), a = t.poe(t.eu, F.genin, 1), b = t.poe(t.eu, F.genin, 2, false); t.poe(t.el, F.iruka, 0); t.usa(m, a); b.hira = true; t.batalha(); igual(t.tem(o => o.uid === a.uid && o.alvo === 'jogador'), true); igual(t.tem(o => o.uid === b.uid), false); },
  'Vila da Folha: +1 HP também em Guardas; ao sair não derrota'() { const t = mesa(), g = t.poe(t.eu, F.guarda, 0), v = t.poe(t.eu, F.ninjaV, 1), c = t.mao(t.eu, 'fogo-vila-da-folha'); t.joga(c); igual(g.hp, 2); igual(t.M.maxHp(g), 2); igual(v.hp, 1); },
  'Naruto: sobreviver dá cauda; derrotar dá cauda e +1/+1'() { const t = mesa(), n = t.poe(t.eu, F.naruto, 0), x = t.poe(t.el, F.genin, 0); t.batalha(); t.ataca(n, x); igual(n.caudas, 2); igual(t.M.atk(n), 4); igual(n.hp, 3); igual(t.M.maxHp(n), 4); },
  'Naruto: derrota por Golpe em Área não dá cauda'() { const t = mesa(), n = t.poe(t.eu, F.naruto, 0); n.caudas = 4; n.barreira = true; const x = t.poe(t.el, F.choza, 0); t.poe(t.el, F.guarda, 1); t.batalha(); t.ataca(n, x); igual(t.G.j[t.el].frente[1], null); igual(n.caudas, 4); igual(t.G.j[t.eu].vida, 19); },
  'Naruto: Clone e Rasengan não dão cauda'() { const t = mesa(), n = t.poe(t.eu, F.naruto, 0), x = t.poe(t.el, F.genin, 0), c = t.mao(t.eu, F.naruto); t.joga(c, x); igual(t.G.j[t.el].frente[0], null); igual(n.caudas, 0); },
  'Naruto: próxima cópia mantém caudas e ATK, com 3 de HP'() { const t = mesa(), n = t.poe(t.eu, F.naruto, 0); n.caudas = 5; n.atkB = n.atkCaudas = 5; n.hpB = 2; n.hp = 0; t.M.teste.limparMortos(); const c = t.mao(t.eu, F.naruto); t.joga(c); const m = t.M.ninjas(t.eu)[0]; igual(m.caudas, 5); igual(t.M.atk(m), 7); igual(m.hp, 3); },
  'Naruto: 9 caudas vencem'() { const t = mesa(), n = t.poe(t.eu, F.naruto, 0), x = t.poe(t.el, F.genin, 0); n.caudas = 7; t.batalha(); t.ataca(n, x); igual(t.G.fim && t.G.fim.vencedor, t.eu); },
  'Sasuke: Hōsenka 2 com Katon e 1 sem'() { const t = mesa(); t.poe(t.eu, F.sasuke, 0); const x = t.poe(t.el, F.choza, 0); t.joga(t.mao(t.eu, 'fogo-grande-bola-de-fogo'), x); igual(t.G.j[t.el].vida, 18); t.joga(t.mao(t.eu, 'neutra-shuriken'), x); igual(t.G.j[t.el].vida, 17); },
  'Sasuke: Leitura do Sharingan reduz 2 no próximo combate'() { const t = mesa(), s = t.poe(t.eu, F.sasuke, 0), x = t.poe(t.el, F.choza, 0); t.usa(s); t.batalha(); t.ataca(s, x); igual(s.hp, 3); },
  'Itachi: Tsukuyomi paralisa, compra e fere no fim; não repete'() { const t = mesa(), i = t.poe(t.eu, F.itachi, 0), x = t.poe(t.el, F.choza, 0); t.usa(i, x); igual(t.G.j[t.eu].mao.length, 1); igual(x.hp, 6); t.fim(); igual(x.par, 1); t.fim(); igual(x.hp, 4); igual(x.par, 0); igual(t.tem(o => o.k === 'ativa' && o.alvo === x.uid), false); },
  'Itachi: Gedō Mazō vale 1, 2 com Bijū e 0 com criado'() { const t = mesa(), i = t.poe(t.eu, F.itachi, 0), g = t.poe(t.el, F.guarda, 0), s = t.poe(t.el, F.shukaku, 2); s.hp = 1; s.barreira = false; t.batalha(); t.ataca(i, s); igual(t.G.j[t.eu].gedo, 2); const u = mesa(), i2 = u.poe(u.eu, F.itachi, 0), g2 = u.poe(u.el, F.guarda, 0), c2 = u.poe(u.el, F.genin, 1); u.batalha(); u.ataca(i2, g2); igual(u.G.j[u.el].frente[0], null); igual(u.G.j[u.eu].gedo, 0); const w = mesa(), i3 = w.poe(w.eu, F.itachi, 0), c3 = w.poe(w.el, F.genin, 1); w.batalha(); w.ataca(i3, c3); igual(w.G.j[w.eu].gedo, 1); },
  'Amaterasu queima no início do turno e impede cura'() { const t = mesa(); t.poe(t.eu, F.itachi, 0); const x = t.poe(t.el, F.choza, 0); t.joga(t.mao(t.eu, F.itachi), x); igual(x.hp, 3); t.fim(); igual(x.hp, 2); },
  'Rock Lee: portões, Ataque Duplo e fechamento'() { const t = mesa(), l = t.poe(t.eu, F.lee, 0); l.portoes = 4; l.atkB = l.atkPortoes = 3; l.barreira = true; const g = t.poe(t.el, F.genin, 0); t.usa(l); t.batalha(); t.ataca(l, g); igual(t.G.j[t.el].vida, 14, 'sobra 8-2'); t.ataca(l); igual(t.G.j[t.el].vida, 5); t.fim(); igual(l.hp, 1); igual(l.par, 2); igual(t.M.atk(l), 6); },
  'Fio com Kunais não ativa no turno em que foi colocado'() { const t = mesa(), k = t.poe(t.eu, F.kono, 0); t.poe(t.el, F.genin, 0); const x = t.G.j[t.el].frente[0], s = t.tras(t.el, 'neutra-fio-com-kunais', { virada: true, turno: t.G.turno }); t.batalha(); t.op(o => o.k === 'atacar'); igual(t.M.pedido.tipo, 'acao'); const u = mesa(), k2 = u.poe(u.eu, F.kono, 0), y = u.poe(u.el, F.genin, 0); u.tras(u.el, 'neutra-fio-com-kunais', { virada: true, turno: 0 }); u.batalha(); u.op(o => o.k === 'atacar'); u.op(o => o.k === 'armadilha'); u.passa(); igual(u.M.ninjas(u.eu).length, 0); igual(y.hp, 2); },
  'Armadilha: paga ao colocar e ativa com 0 de Chakra'() { const t = mesa(), k = t.mao(t.el, 'neutra-fio-com-kunais'), a = t.poe(t.eu, F.choza, 0); t.fim(); t.G.j[t.el].ch = 1; t.op(o => o.k === 'colocar' && o.uid === k.uid); igual(t.G.j[t.el].ch, 0, 'pagou'); t.G.j[t.el].mao = []; t.fim(); t.batalha(); t.op(o => o.k === 'atacar'); igual(t.M.pedido.j, t.el); t.op(o => o.k === 'armadilha'); igual(t.G.j[t.el].ch, 0, 'não paga de novo'); igual(a.hp, 4); igual(t.G.j[t.el].cemiterio.includes('neutra-fio-com-kunais'), true); },
  'Armadilha: sem Chakra, não pode ser colocada'() { const t = mesa(); t.mao(t.eu, 'neutra-fio-com-kunais'); t.G.j[t.eu].ch = 0; igual(t.tem(o => o.k === 'colocar'), false); },
  'Atacante responde mesmo se o defensor não responder'() { const t = mesa(), k = t.poe(t.eu, F.kono, 0), y = t.poe(t.el, F.iruka, 0); t.mao(t.eu, 'neutra-golpe-surpresa'); t.batalha(); t.op(o => o.k === 'atacar'); igual(t.M.pedido.j, t.eu); t.op(o => o.k === 'resposta'); t.passa(); igual(t.M.ninjas(t.el).length, 0); },
  'Lâmina de Vento atinge o atacante antes do combate'() { const t = mesa(), k = t.poe(t.eu, F.hayate, 0), y = t.poe(t.el, F.iruka, 0); t.mao(t.el, 'vento-lamina-de-vento'); t.batalha(); t.op(o => o.k === 'atacar'); t.op(o => o.k === 'resposta'); t.passa(); igual(y.hp, 3); igual(t.M.ninjas(t.eu).length, 0); },
  'Casulo de Areia: -3 no próximo dano'() { const t = mesa(), l = t.poe(t.eu, F.lee, 0), y = t.poe(t.el, F.iruka, 0); t.mao(t.el, 'vento-casulo-de-areia'); t.batalha(); t.op(o => o.k === 'atacar'); t.op(o => o.k === 'resposta'); t.passa(); igual(y.hp, 1); },
  'Yashamaru causa 3 ao morrer; Policial busca Katon'() { const t = mesa(), l = t.poe(t.eu, F.choza, 0), y = t.poe(t.el, F.yasha, 0); t.batalha(); t.ataca(l, y); igual(l.hp, 1); const u = mesa(), p = u.eu; u.G.j[p].deck.push({ uid: 99999, id: 'fogo-grande-bola-de-fogo' }, { uid: 99998, id: 'fogo-dragao-de-fogo' }); u.joga(u.mao(p, 'fogo-policial-uchiha')); u.op(o => o.id === 'fogo-dragao-de-fogo'); igual(u.G.j[p].mao[0].id, 'fogo-dragao-de-fogo'); },
  'Rasa: carta de custo 7+ compra 1; Garimpar aumenta o máximo'() { const t = mesa(); const r = t.poe(t.eu, F.rasa, 0); t.joga(t.mao(t.eu, F.shukaku)); igual(t.G.j[t.eu].mao.length, 1); t.G.j[t.eu].maxCh = 5; t.usa(r); igual(t.G.j[t.eu].maxCh, 6); },
  'Kunai do Quarto dá +1 ATK e Ímpeto e cai com o ninja'() { const t = mesa(), g = t.poe(t.eu, F.genin, 0, false); t.joga(t.mao(t.eu, 'fogo-kunai-do-quarto-hokage'), g); igual(t.M.atk(g), 2); igual(t.M.podeAtacar(g), true); g.hp = 0; t.M.teste.limparMortos(); igual(t.G.j[t.eu].tras.filter(Boolean).length, 0); },
  'Fadiga cresce 1, 2, 3'() { const t = mesa(); t.G.j[0].deck = []; for (let i = 0; i < 3; i++) t.M.teste.comprar(0); igual(t.G.j[0].vida, 14); },
  'Mão cheia descarta'() { const t = mesa(); for (let i = 0; i < 11; i++) t.M.teste.comprar(t.eu); igual(t.G.j[t.eu].mao.length, 10); igual(t.G.j[t.eu].cemiterio.length, 1); },
  'Mãos iniciais 5 e 6, moeda só do segundo'() { const M = criarPartida({ semente: 3, decks: ['deck-sasuke', 'deck-gaara'], nomes: ['A', 'B'] }), p = M.G.primeiro; igual(M.G.j[p].mao.length, 5); igual(M.G.j[1 - p].mao.length, 6); igual(M.G.j[p].moeda, false); igual(M.G.j[1 - p].moeda, true); M.responder([]); M.responder([]); igual(M.G.j[p].mao.length, 5, 'não compra no 1º turno'); igual(M.G.j[p].ch, 1); },
};
for (const [n, f] of Object.entries(testes)) { try { f(); res.push([true, n]); } catch (e) { res.push([false, n + ' → ' + e.message]); } }

// Partidas completas, conferindo limites a cada passo.
function invariantes(M) {
  const G = M.G, us = new Set();
  G.j.forEach((P, p) => {
    if (P.ch < 0 || P.mao.length > 10 || P.maxCh > 10 || P.vida > 20) throw new Error('limite do jogador violado');
    P.frente.forEach((n, s) => { if (n) { if (n.slot !== s || n.dono !== p) throw new Error('espaço errado'); if (M.pedido && n.hp <= 0 ) throw new Error('ninja morto em campo'); if (n.hp > M.maxHp(n)) throw new Error('HP acima do máximo: ' + n.id); if (us.has(n.uid)) throw new Error('uid repetido'); us.add(n.uid); } });
    const champs = P.frente.filter(n => n && C[n.id].campeao).map(n => n.id); if (new Set(champs).size !== champs.length) throw new Error('Campeão repetido');
    const total = P.deck.length + P.mao.length + P.cemiterio.length + P.frente.filter(n => n && !C[n.id].ficha).length + P.tras.filter(Boolean).length + (P.campo ? 1 : 0);
    if (M.pedido && M.pedido.tipo === 'acao' && total !== 40) throw new Error('cartas somam ' + total);
  });
}
const ids = D.decks.map(d => d.id), tab = {}; let jogos = 0, turnos = 0, travadas = 0, falha = null, replayOk = true; const t0 = performance.now(), motivos = {};
fora: for (let s = 1; performance.now() - t0 < 20000 && s <= 60; s++) for (const a of ids) for (const b of ids) {
  if (a >= b) continue;
  const inv = s % 2, dk = inv ? [b, a] : [a, b], cfg = { semente: s * 7919 + jogos, decks: dk, nomes: ['A', 'B'] };
  let M;
  try {
    M = criarPartida(cfg); let i = 0;
    while (M.pedido && i++ < 6000) { M.responder(COMPUTADOR.pensar(M)); invariantes(M); }
    if (M.pedido) { travadas++; continue; }
    if (s <= 4) { const R = criarPartida(cfg); M.respostas.forEach(r => R.responder(r)); if (JSON.stringify(R.G.registro) !== JSON.stringify(M.G.registro)) replayOk = false; }
  } catch (e) { falha = `${dk} semente ${cfg.semente}: ${e.stack}`; break fora; }
  jogos++; turnos += M.G.turno; motivos[M.G.fim.motivo] = (motivos[M.G.fim.motivo] || 0) + 1;
  const v = M.G.fim.vencedor; dk.forEach((d, k) => { const x = tab[d] = tab[d] || { v: 0, n: 0 }; x.n++; if (v === k) x.v++; });
}
res.push([!falha, falha || `${jogos} partidas completas sem erro`], [!travadas, `${travadas} partidas travadas`], [replayOk, 'Mesma semente e respostas repetem a mesma partida']);
window.RESULTADO = { falhas: res.filter(r => !r[0]).map(r => r[1]), total: res.length, jogos, mediaTurnos: +(turnos / jogos).toFixed(1), vitorias: Object.fromEntries(Object.entries(tab).map(([k, x]) => [k, Math.round(100 * x.v / x.n) + '%'])), motivos, ms: Math.round(performance.now() - t0) };
document.getElementById('r').innerHTML = res.map(r => `<div class="${r[0] ? 'ok' : 'erro'}">${r[0] ? '✓' : '✗'} ${r[1].replace(/</g, '&lt;')}</div>`).join('') + '<pre>' + JSON.stringify(window.RESULTADO, null, 1) + '</pre>';
})();
