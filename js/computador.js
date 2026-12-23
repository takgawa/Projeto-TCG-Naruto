/* Adversário de computador: escolhe pela pontuação de cada opção. Só usa o que um jogador veria. */
(function (raiz) {
'use strict';
function pensar(M) {
  const q = M.pedido, G = M.G, p = q.j, P = G.j[p], O = G.j[1 - p], C = raiz.MOTOR.C;
  const val = n => n ? M.atk(n) * 1.5 + Math.min(n.hp, 8) + (M.def(n).campeao ? 4 : 0) + n.caudas : 0;
  const achar = M.achar;

  if (q.tipo === 'mulligan') return P.mao.filter(c => C[c.id].custo >= 5).map(c => c.uid);

  const danoEm = (n, v) => {                      // valor de causar v de dano em n
    if (!n) return -9;
    let s;
    if (n.barreira) s = 1; else if (n.hp <= v) s = 4 + val(n) - (v - n.hp) * 0.7; else s = v >= 3 ? 2 + v * 0.4 : 0.5;
    if (n.dono !== p) return s;
    return n.id.includes('jinchuriki') && !n.barreira && n.hp > v && v === 1 ? 5 : -9;
  };
  const buff = n => n && n.dono === p ? 3 + M.atk(n) * 0.5 : -9;

  function trocar(att, alvo, bA, bV) {            // saldo de um combate
    const a = M.atk(att) + (bA || 0);
    const gen = M.kw(att, 'genjutsu');
    const v = alvo.ilusao || (gen && M.def(alvo).custo <= gen) ? 0 : M.atk(alvo) + (bV || 0);
    const mata = !alvo.barreira && alvo.hp <= a, morre = !att.barreira && att.hp <= v;
    return { mata, morre, saldo: (mata ? val(alvo) + 2 : alvo.barreira ? 1.5 : a * 0.8) - (morre ? val(att) : v * 0.4) };
  }

  function nota(o) {
    const n = o.uid && achar(o.uid), a = o.alvo && o.alvo !== 'jogador' ? achar(o.alvo) : null;
    switch (o.k) {
      case 'passar': case 'fimBatalha': return 0;
      case 'encerrar': return -1;
      case 'batalha': return 0.2;
      case 'moeda': return P.mao.some(c => M.face(p, c).custo === P.ch + 1) && G.fase !== 'batalha' ? 20 : -5;
      case 'colocar': return 15;
      case 'jogar': {
        const c = P.mao.find(x => x.uid === o.uid), f = M.face(p, c), ini = M.ninjas(1 - p);
        if (f.categoria === 'personagem') return 10 + f.custo * 2 - o.slot * 0.01;
        if (f.categoria === 'campo') return P.campo ? -5 : 6;
        if (f.subtipo === 'equipamento') return a.enjoo && !M.kw(a, 'impeto') ? 6 + M.atk(a) : 3;
        if (f.subtipo === 'jutsu_continuo') return P.tras.some(s => s && s.id === f.id) ? -5 : 7;
        const quei = M.ninjas(p).some(x => x.id.includes('sasuke-uchiha-genin')) ? 2 : 0;
        if (o.prop === 'dano') { const s = danoEm(a, o.valor); return s > 3 || (s > 0 && quei) ? s + quei : -2; }
        if (o.prop === 'buff') return buff(a) + 2;
        if (f.id === 'fogo-dragao-de-fogo') return ini.reduce((s, x) => s + (x.hp <= 2 ? val(x) : 1.5), 0) - 4 + quei * 2;
        if (f.id.includes('rasa')) return ini.reduce((s, x) => s + (x.hp <= 3 ? val(x) : 2), 0) - 4;
        if (f.id === 'neutra-pergaminho-secreto') return P.mao.length < 8 && P.deck.length > 4 ? 8 : -2;
        if (f.id.includes('gaara')) return M.ninjas(p).filter(x => !x.barreira).length * 3 - 2;
        return 9;                                  // Convocar a Guarda
      }
      case 'ativa': {
        const id = n.id;
        if (id.includes('naruto')) return 6;
        if (id.includes('minato')) return M.ninjas(1 - p).length && M.podeAtacar(a) ? 5 + M.atk(a) : -3;
        if (id.includes('sasuke')) return q.ctx && q.ctx.att && [q.ctx.att, q.ctx.alvo].includes(n) && q.ctx.alvo && M.atk(q.ctx.att === n ? q.ctx.alvo : q.ctx.att) >= 2 ? 4 : -3;
        if (id.includes('rock-lee')) return n.portoes === 4 ? (M.podeAtacar(n) && O.vida <= 12 ? 5 : -3) : n.portoes === 3 && n.hp < 3 ? -3 : 6;
        if (id.includes('rasa')) return P.maxCh < 8 ? 7 : -1;
        if (q.tipo === 'resposta') return -3;
        return a.par ? -1 : 3 + val(a) * 0.4;      // Gaara e Itachi
      }
      case 'atacar': {
        const f = M.atk(n);
        if (!f) return -5;
        if (o.alvo === 'jogador') return f >= O.vida ? 100 : 20 + f;
        const t = trocar(n, a); return t.saldo + (t.mata && !t.morre ? 6 : 0);
      }
      case 'resposta': case 'armadilha': {
        const x = q.ctx;
        if (o.id === 'neutra-fio-com-kunais') return 6;
        if (o.id === 'vento-lamina-de-vento') return danoEm(a, 2) > 3 ? 6 : -1;
        if (o.id === 'fogo-jutsu-da-sombra') return (x.alvo ? trocar(x.att, x.alvo).mata : M.atk(x.att) >= 3) ? 6 : -1;
        if (o.id === 'vento-casulo-de-areia') return x.tipo === 'ataque' && a === x.alvo && trocar(x.att, x.alvo).mata ? 6 : -2;
        if (o.id === 'neutra-golpe-surpresa') {
          if (x.bonus.get(a.uid)) return -1;
          if (!x.alvo) return M.atk(a) + 2 >= O.vida ? 50 : -1;
          const s0 = trocar(x.att, x.alvo), s1 = a === x.att ? trocar(x.att, x.alvo, 2) : trocar(x.att, x.alvo, 0, 2);
          return a === x.att ? (s1.mata && !s0.mata ? 5 : -1) : (s1.morre && !s0.morre ? 5 : -1);
        }
        return -1;
      }
      case 'alvo': return q.prop === 'dano' ? danoEm(a, q.valor) : q.prop === 'cura' ? Math.min(2, M.maxHp(a) - a.hp) * 2 + val(a) * 0.1 : q.prop === 'par' ? val(a) - (a.par ? 9 : 0) : buff(a);
      case 'busca': return o.id === 'fogo-dragao-de-fogo' && P.maxCh >= 4 ? 2 : 1;
    }
    return 0;
  }
  let m = 0, melhor = -Infinity;
  q.ops.forEach((o, i) => { const s = nota(o); if (s > melhor) { melhor = s; m = i; } });
  return m;
}
raiz.COMPUTADOR = { pensar };
})(typeof window !== 'undefined' ? window : globalThis);
