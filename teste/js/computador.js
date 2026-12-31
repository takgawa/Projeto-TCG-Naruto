/* Adversário de computador, em três níveis. Todos usam só o que um jogador veria.
   normal: escolhe pela pontuação de cada opção; fácil: a mesma conta, com descuidos;
   difícil: ensaia as melhores opções até o próximo turno dele e fica com a que termina melhor. */
(function (raiz) {
'use strict';
const MINATO = 'fogo-minato-namikaze-quarto-hokage';
const KANKURO = 'vento-kankuro-marionetista', CHIYO = 'vento-chiyo-ancia-de-suna', HANZO = 'chuva-hanzo', HIDAN = 'chuva-hidan', NAGATO = 'chuva-nagato', PAIN = 'chuva-pain', KUSHINA = 'fogo-kushina-uzumaki-pimenta-sangrenta';
function avaliar(M) {
  const q = M.pedido, G = M.G, p = q.j, P = G.j[p], O = G.j[1 - p], C = raiz.MOTOR.C;
  const val = n => n ? M.atk(n) * 1.5 + Math.min(n.hp, 8) + (M.def(n).campeao ? 4 : 0) + n.caudas + n.coracoes * 2.5 + n.olhos * 1.5 + (n.selado ? 3 : 0) : 0;
  const achar = M.achar;
  // Núcleo Vivo do Sasori: a marionete que cairia no lugar dele, se houver.
  const nucleo = n => n.id === 'vento-sasori-areia-vermelha' && !n.nucleo && M.age(n) && M.marionetes(n.dono)[0];

  // Hidan: a primeira queda não vale, e quem o fere sofre o mesmo dano, dentro do limite do turno.
  const imortal = n => n.id === HIDAN && !n.imortal && M.age(n);
  const devolve = (n, v) => n.id === HIDAN && M.age(n) && !n.barreira ? Math.max(0, Math.min(v, 3 - n.ritual)) : 0;
  const danoEm = (n, v) => {                      // valor de causar v de dano em n
    if (!n) return -9;
    let s;
    if (n.barreira) s = 1; else if ((n.coracoes || nucleo(n) || imortal(n) || (n.id === 'fogo-danzo-shimura-lider-da-raiz' && M.izanagi(n))) && n.hp <= v) s = 5; else if (n.hp <= v) s = 4 + val(n) - (v - n.hp) * 0.7; else s = v >= 3 ? 2 + v * 0.4 : 0.5;
    if (n.dono !== p) return s;
    return n.id.startsWith('fogo-naruto-uzumaki-jinchuriki') && !n.barreira && n.hp > v && v === 1 ? 5 : -9;
  };
  // Esferas de Vácuo: a melhor divisão dos pontos que faltam, dado o que já foi escolhido.
  const esferas = ja => {
    const l = M.ninjas(1 - p).concat(M.ninjas(p).filter(n => n.id.startsWith('fogo-naruto-uzumaki-jinchuriki')));
    const soma = us => [...new Set(us)].reduce((s, u) => s + danoEm(achar(u), us.filter(x => x === u).length), 0);
    const ir = (us, i) => us.length >= 3 ? soma(us) : l.slice(i).reduce((m, n, k) => Math.max(m, ir(us.concat(n.uid), i + k)), -99);
    return ir(ja, 0);
  };
  // Olho que Copia: quanto vale cada palavra-chave para o Kakashi agora.
  const palavra = (n, id) => {
    const bate = G.fase === 'principal1' && !n.par && M.ninjas(1 - p).length;
    return { ataque_duplo: bate && M.podeAtacar(n) ? 7 : 1, impeto: n.enjoo && G.fase === 'principal1' ? 7 : 0, barreira: 6, gedo_mazo: 4, paralisia: bate ? 4 : 2, golpe_em_area: bate ? 3 : 1, guardiao: 2, regeneracao: 2, genjutsu: 1, sobrepujar: bate ? 3 : 1, camuflagem: 3, dreno_de_chakra: bate ? 2 : 0 }[id] || 0;
  };
  // Dor em um ninja do próprio lado: com o Hidan, vira dano no jogador rival.
  const dor = (n, v) => {
    if (!n || n.dono !== p) return -9;
    const q = devolve(n, v);
    if (q >= O.vida) return 100;
    if (n.id.startsWith('fogo-naruto-uzumaki-jinchuriki') && !n.barreira && n.hp > v) return 5;
    if (n.barreira) return -2;
    const cai = n.hp <= v && !n.circulo;
    return q * 2 + (n.circulo ? 2 + v : 0) - (cai ? n.coracoes || imortal(n) ? 5 : val(n) : v * .6);
  };
  /* Efeitos por blocos (cartas do editor ao vivo): soma o que cada bloco rende agora. */
  const bloco = (b, n, x) => {
    const v = b.v || 0, l = M.alvosB(p, n, b, x), um = a => {
      const meu = a.dono === p;
      switch (b.faz) {
        case 'dano': return meu ? -(a.barreira ? 1 : a.hp <= v ? val(a) : v * .6) : danoEm(a, v);
        case 'curar': return (meu ? .9 : -.9) * Math.min(v, M.maxHp(a) - a.hp);
        case 'forca': return (meu ? 1 : -1) * (v * 1.5 + (b.h || 0));
        case 'turno': return meu ? v > 0 ? forcaNoTurno(a, v) : v : -v;
        case 'barreira': case 'palavra': return meu ? 3.5 : -3.5;
        case 'paralisar': case 'iludir': return meu ? -4 : a.par || a.ilusao || M.atk(a) < 2 ? 0 : 1 + val(a) * .5;
        case 'envenenar': return meu ? -3 : veneno(a);
        case 'devolver': return meu ? -perda(a) : devolvido(a);
        case 'derrotar': return meu ? -perda(a) : val(a) + 2;
      } return 0;
    };
    switch (b.faz) {
      case 'comprar': return P.mao.length < 9 && P.deck.length > 4 ? v * 3.5 : 0;
      case 'danoJogador': return v >= O.vida ? 100 : v * 1.5;
      case 'curarJogador': return Math.min(v, 20 - P.vida) * .7;
      case 'chakra': return v * 1.5;
      case 'chakraMax': return P.maxCh < 8 ? 8 : 0;
      case 'criar': return !C[b.ficha] ? 0 : Math.min(v, P.frente.filter(y => !y).length) * (C[b.ficha].atk * 1.5 + C[b.ficha].hp);
      case 'buscar': return M.podeB(p, n, b) && P.mao.length < 9 ? 5 : 0;
      case 'descartar': return v * .4;
      case 'reviver': return M.podeB(p, n, b) ? Math.max(0, ...P.cemiterio.filter(i => C[i].categoria === 'personagem' && C[i].custo <= v).map(i => volta(i))) : 0;
      case 'cancelar': return 5;
    }
    const s = l.map(um); return ['rival', 'aliado', 'ninja'].includes(b.em) ? s.sort((a, c) => c - a).slice(0, b.q || 1).reduce((t, y, i) => t + (i ? Math.max(0, y) : y), 0) : s.reduce((t, y) => t + y, 0);
  };
  const blocos = (id, q, n, x) => M.blocosDe(id, q).reduce((t, b) => t + bloco(b, n, x), 0);
  const buff = n => n && n.dono === p ? 3 + M.atk(n) * 0.5 : -9;

  // Preso por um efeito que os Pesos de Treino tiram.
  const soltavel = n => n.ilusao > 0 || (n.par > 0 && !n.parPropria);
  // +v de ATK neste turno: só vale se derrubar alguém ou acabar com a partida.
  const forcaNoTurno = (a, v) => {
    if (G.fase === 'principal2' || !M.podeAtacar(a)) return -2;
    const ini = M.ninjas(1 - p), gs = ini.filter(x => M.kw(x, 'guardiao')), forca = M.atk(a);
    if (!ini.length) return forca + v >= O.vida ? 50 : 1;
    return (gs.length ? gs : ini).some(x => !x.barreira && x.hp <= forca + v && x.hp > forca) ? 6 + forca * 0.5 : -2;
  };
  // Noite Gai: ele morre no fim do turno, então os dois ataques precisam compensar.
  const noiteGai = n => {
    if (!M.podeAtacar(n)) return -5;
    const f = M.atk(n) + 2, ini = M.ninjas(1 - p); if (!ini.length) return f * 2 >= O.vida ? 60 : 2;
    const hp = ini.map(x => x.barreira ? 99 : x.hp).sort((x, y) => x - y), passa = Math.max(0, f - hp[0]) + (hp.length > 1 ? Math.max(0, f - hp[1]) : f);
    return passa >= O.vida ? 60 : passa >= 8 || n.hp <= 2 ? 5 : -3;
  };

  // Veneno: 1 de dano por turno do dono. Vale mais em quem é forte e ainda tem poucos turnos de vida.
  const veneno = n => !n || n.veneno ? 0 : n.hp <= 1 && !n.barreira ? 3 + val(n) * .8 : 2 + M.atk(n) * .5 + (M.def(n).campeao ? 1 : 0) + (n.hp <= 3 ? 1.5 : 0) - (M.kw(n, 'regeneracao') ? 2 : 0);
  const DZ = 'fogo-danzo-shimura-lider-da-raiz', iza = n => n.id === DZ && M.izanagi(n) > 0;   // Izanagi: a derrota não vale, mas ele não revida
  const nevoa = n => M.ninjas(n.dono).some(x => x.id === HANZO && M.age(x));
  // Com o Nagato em campo, o primeiro ninja barato que cair volta no próximo turno.
  const renasce = n => n.dono === p && !P.caidos.length && M.def(n).custo <= 5 && M.ninjas(p).some(x => x !== n && x.id === NAGATO && M.age(x));
  function trocar(att, alvo, bA, bV) {            // saldo de um combate
    const a = M.atk(att) + (bA || 0) + M.presa(att, alvo);
    const gen = M.kw(att, 'genjutsu');
    const cai = (n, f) => !n.barreira && n.hp <= f;
    // quem cai não revida
    const v = M.raio(att, alvo) || alvo.ilusao || M.escondido(att) || (gen && M.def(alvo).custo <= gen) || (cai(alvo, a) && !alvo.coracoes && !alvo.circulo && !nucleo(alvo) && !imortal(alvo)) ? 0 : M.atk(alvo) + (bV || 0);
    // o que o Hidan sofre volta para quem o feriu
    const mata = cai(alvo, a + devolve(att, v)) && !alvo.coracoes && !nucleo(alvo) && !imortal(alvo) && !iza(alvo), morre = cai(att, v + devolve(alvo, a)) && !att.coracoes && !nucleo(att) && !imortal(att) && !iza(att);
    const extra = (cai(alvo, a) && (alvo.coracoes || nucleo(alvo)) ? 3 : 0) - (cai(att, v) && (att.coracoes || nucleo(att)) ? (att.coracoes ? 3 : 6) : 0) + (mata && att.id === 'chuva-kakuzu' && att.coracoes < 4 ? 2 : 0)
      + (cai(alvo, a) && iza(alvo) ? 4 : 0) - (cai(att, v) && iza(att) ? 5 : 0) + (cai(alvo, a) && imortal(alvo) ? 3 : 0) - (cai(att, v) && imortal(att) ? 4 : 0)
      + (att.id === 'chuva-konan' && !alvo.barreira ? 1.8 : 0) - (alvo.id === 'chuva-konan' && v && !att.barreira ? 1.5 : 0)
      + (!mata && a && nevoa(att) && !alvo.barreira ? veneno(alvo) * .4 : 0) - (!morre && v && nevoa(alvo) && !att.barreira ? veneno(att) * .3 : 0)
      + (att.id === 'chuva-hidan' ? Math.min(v, 3) * .6 : 0) - (alvo.id === 'chuva-hidan' ? Math.min(a, 3) * .6 : 0)
      + (mata && M.raio(att, alvo) ? 30 : 0);                  // Relâmpago Amarelo: derrota, não leva revide e ataca de novo
    return { mata, morre, saldo: (mata ? val(alvo) + 2 : alvo.barreira ? 1.5 : a * 0.8) - (morre ? val(att) * (renasce(att) ? .5 : 1) : v * 0.4) + extra };
  }

  const trocarB = (t, b) => { const f = M.atk(t), morre = !b.barreira && b.hp <= f; return { morre, mata: !morre && !t.barreira && t.hp <= M.atk(b) }; };   // bloqueio: quem bloqueia revida se sobreviver

  /* Devolver um ninja à mão do rival: vale o ritmo que ele perde ao pagar de novo e tudo o que o ninja tinha ganhado.
     Criado por efeito some de vez. Já ferido ou preso vale menos, porque volta inteiro; com Ao entrar, o rival o usa outra vez. */
  const devolvido = a => {
    if (!a) return -9;
    const d = M.def(a); if (d.ficha) return 3 + val(a);
    const ganho = (M.atk(a) - d.atk) * 1.5 + (M.maxHp(a) - d.hp) + a.caudas * 2 + a.coracoes * 2.5 + O.tras.filter(s => s && s.ligado === a.uid).length * 3;
    let s = 1.5 + (M.ninjas(p).some(x => x.id === 'vento-temari-jonin' && x.luas < 3) ? 2 : 0) + d.custo * 1.7 + ganho - (M.maxHp(a) - a.hp) * .8 - (a.par || a.ilusao ? 2 : 0) - (/Ao entrar/.test(d.texto) ? 1.5 : 0);
    if (G.fase !== 'principal1' || q.tipo === 'resposta') return s;
    const resto = M.ninjas(1 - p).filter(x => x !== a), livre = !resto.length || (M.kw(a, 'guardiao') && !resto.some(x => M.kw(x, 'guardiao')));
    if (livre) { const f = M.ninjas(p).filter(x => M.podeAtacar(x)).reduce((t, x) => t + M.atk(x), 0); s += resto.length ? Math.min(f, 6) * .4 : f >= O.vida ? 60 : f * .8; }
    return s;
  };

  /* Sacrifício: o que se perde com o ninja, menos o que ele e a Chiyo devolvem ao cair. */
  const nadaSePerde = () => p === G.ativo && !P.nadaSePerde && M.ninjas(p).some(x => x.id === CHIYO && M.age(x));
  const melhorDano = v => Math.max(0, ...M.ninjas(1 - p).map(x => danoEm(x, v)));
  const perda = x => val(x) + (M.kw(x, 'guardiao') ? 1 : 0) - (nadaSePerde() ? 4 : 0) - (x.par || x.ilusao || x.veneno ? 2 : 0)
    + (G.fase === 'principal1' && M.podeAtacar(x) && M.atk(x) ? 2 + M.atk(x) : 0)
    - (M.age(x) ? x.id.includes('yukata') ? 3 : x.id.includes('yashamaru') ? melhorDano(3) * .8 : x.id.includes('pai-e-mae') ? 2.5 : 0 : 0);
  // Ninja que volta do cemitério: o corpo, as palavras-chave e o Ao entrar que ele faria agora.
  const volta = (id, hp) => {
    const d = C[id], ini = M.ninjas(1 - p); let s = d.atk * 1.5 + Math.min(hp || d.hp, 8) + d.palavras_chave.length * 1.5 + (d.campeao ? 4 : 0);
    if (id.includes('pakura')) s += Math.max(0, ...ini.filter(x => x.hp < M.maxHp(x)).map(x => danoEm(x, 3)));
    else if (id.includes('reto-') || id.includes('baki')) s += Math.max(0, ...ini.filter(x => M.def(x).custo <= (id.includes('reto-') ? 4 : 2)).map(devolvido));
    else if (id.includes('marionetista-de-suna') || id.includes('zetsu-branco')) s += 2.5;
    else if (id.includes('cacador-de-recompensas')) s += ini.map(x => danoEm(x, 1)).sort((x, y) => y - x).slice(0, 2).reduce((t, v) => t + v, 0);
    else if (id.includes('cao-de-varias')) s += 8;
    else if (id.includes('zetsu-espiao')) s += 3;
    else if (id.includes('tesoureiro')) s += 2;
    else if (id.includes('yukata') || id.includes('yashamaru') || id.includes('pai-e-mae') || id.includes('ebizo')) s += 2.5;
    else if (id.includes('maki')) s += ini.some(x => M.def(x).custo <= 2 && !x.par) ? 2 : 0;
    return s;
  };

  // Banshō Ten'in: o melhor Caminho para combater o ninja puxado. Ele não gasta o ataque, então só importa a troca.
  const puxar = a => Math.max(-9, ...M.ninjas(p).filter(x => x.id.startsWith('ficha-caminho-')).map(c => trocar(c, a).saldo));
  // Que Caminho criar: Asura para bater, Preta para segurar, Animal para agir já. Depende da mesa.
  const caminho = id => {
    const ini = M.ninjas(1 - p), meus = M.ninjas(p), forca = l => l.reduce((t, x) => t + M.atk(x), 0), aperto = forca(ini) > forca(meus) || P.vida <= 10;
    return id.endsWith('asura') ? 4 + (ini.length > 1 ? 1 : 0) : id.endsWith('preta') ? (aperto && !meus.some(x => M.kw(x, 'guardiao')) ? 6 : 3) : id.endsWith('animal') ? (!ini.length ? 5 : 3.5) + (O.vida <= 3 && !ini.length ? 50 : 0) : id.endsWith('humano') ? 3 : 2;
  };

  /* Selamento Uzumaki. selar(a, x, mais): quanto vale sacrificar x para selar a, se a tivesse "mais" Correntes além das de agora. */
  const temEfeito = n => M.age(n) && (M.def(n).campeao || /Contínu/.test(M.def(n).texto));
  const selar = (a, x, mais) => {
    const c = M.custoSacrificio(x), v = Math.max(0, M.custoSelo(a) - (mais || 0)), d = M.def(a), casa = M.recipientes(p, x).length;
    const perde = val(x) + (G.fase === 'principal1' && M.podeAtacar(x) ? M.atk(x) : 0) + (x.selado ? 15 : 0);
    if (c < v || !casa) return (temEfeito(a) ? (d.campeao ? 6 : 2) : -5) - perde;
    return val(a) + 4 + d.palavras_chave.length + (c === v ? d.atk * 1.5 + Math.min(d.hp, 8) + 2 : 5) - perde;
  };
  const melhorSelo = (a, mais) => Math.max(-9, ...M.ninjas(p).map(x => selar(a, x, mais)));
  const tenhoSelo = () => P.mao.some(c => c.id === KUSHINA) && M.ninjas(p).some(x => x.id === KUSHINA);
  // Uma Corrente a mais em a: tira ATK e pode acertar, ou estragar, a conta do Selo Perfeito.
  const corrente = a => {
    if (a.correntes > 2) return -9;
    const plano = P.mao.some(c => c.id === KUSHINA) ? melhorSelo(a, 1) - melhorSelo(a, 0) : 0;
    return 3 + Math.min(M.atk(a), 4) * .6 + val(a) * .15 + Math.max(-8, Math.min(12, plano)) * .8;
  };
  // Romper o Selo: os ninjas que o dano derruba, do que rende mais ao que rende menos, e a sobra no jogador se o selo é Perfeito.
  const romper = n => {
    let v = M.forcaRomper(n), s = 0; if (n.selado.perfeito && v >= O.vida) return 100;
    M.ninjas(1 - p).filter(x => !x.barreira).sort((x, y) => val(y) / y.hp - val(x) / x.hp).forEach(x => { if (x.hp <= v) { v -= x.hp; s += val(x) + 2; } });
    return s + (n.selado.perfeito ? v * .9 : 0) + 4 - (n.selado.furia >= 2 ? 0 : (n.selado.atk + n.selado.furia) * 1.5 + n.selado.hp * .7);
  };

  /* Marcas do Hiraishin. Quem marca prefere o ninja que o Minato derruba agora; sem ninja, o espaço que o rival costuma ocupar primeiro. */
  const marca = s => {
    const x = O.frente[s], k = M.ninjas(p).find(n => n.id === MINATO && M.efetivo(n));
    if (x) return 3 + val(x) * .5 + (k && M.podeAtacar(k) && x.hp <= M.atk(k) && !x.barreira ? 8 : 0);
    return s === O.frente.findIndex((y, i) => !y && !O.marcas[i]) ? 3 : 1;
  };
  /* Quem está marcado, ao invocar: um espaço marcado vazio deixa o Minato atacar direto, e um ninja que ele derruba ali lhe dá outro ataque.
     Então ninja barato ou que aguenta o golpe tampa o espaço, e o que vale mais fica fora dele. */
  const espaco = (s, f) => {
    if (!P.marcas[s]) return 0;
    const d = f.def, cai = d.hp <= 5 && !d.palavras_chave.some(k => k.id === 'barreira');
    return !cai || d.custo <= 2 ? (M.ninjas(1 - p).some(n => n.id === MINATO) ? .5 : -.2) : -.5;
  };
  function nota(o) {
    const n = o.uid && achar(o.uid), a = o.alvo && o.alvo !== 'jogador' ? achar(o.alvo) : null;
    switch (o.k) {
      case 'passar': case 'fimBatalha': return 0;
      case 'encerrar': return -1;
      case 'batalha': return 0.2;
      case 'moeda': return P.mao.some(c => { const f = M.face(p, c); return f.custo - M.daReserva(p, f) === P.ch + 1; }) && G.fase !== 'batalha' ? 20 : -5;
      case 'colocar': return 9;
      case 'jogar': {
        const c = P.mao.find(x => x.uid === o.uid), g = M.face(p, c), f = g.categoria === 'tecnica' && !g.assinatura && MOTOR.C[g.id].efeito ? Object.assign({}, g, { id: MOTOR.C[g.id].efeito }) : g, ini = M.ninjas(1 - p);
        if (f.categoria === 'personagem') return 10 + f.custo * 2 - o.slot * 0.01 + espaco(o.slot, f);
        if (f.categoria === 'campo') return P.campo ? -5 : 6;
        const criada = f.categoria === 'tecnica' && (C[f.def.id].criada || !f.def.efeito && M.blocosDe(f.def.id, f.assinatura ? 'assinatura' : 'usar').length && !o.alvo);
        if (criada) { const s = blocos(f.def.id, f.assinatura ? 'assinatura' : 'usar', f.assinatura && M.ninjas(p).find(x => x.id === f.def.id)); return s > 2.5 ? s + 1 : -2; }
        if (f.id === 'neutra-pesos-de-treino') return soltavel(a) ? 8 + M.atk(a) : forcaNoTurno(a, 2);
        if (f.id === 'neutra-nunchaku' || f.id === 'neutra-bandagens-da-lotus') return 5 + M.atk(a) * 0.4 + (M.def(a).campeao ? 2 : 0);
        if (f.id === 'neutra-kunai' || f.id === 'vento-mecanismo-oculto') {   // com o Kankurō, a marionete ganha mais e devolve o equipamento
          const fios = M.marionetes(p).includes(a) && M.ninjas(p).some(x => x.id === KANKURO && M.age(x));
          if (!fios && P.mao.some(x => x.id === KANKURO) && P.maxCh <= 5) return -2;
          return 5 + M.atk(a) * .4 + (M.def(a).campeao ? 1 : 0) + (fios ? 4 : 0) + (M.podeAtacar(a) && G.fase === 'principal1' ? 2 : 0) - (a.par || a.ilusao ? 3 : 0);
        }
        if (f.id === 'fogo-olho-de-shisui') return a.olhos < 3 ? 10 : -2;
        if (f.subtipo === 'equipamento') return a.enjoo && !M.kw(a, 'impeto') ? 6 + M.atk(a) : 3;
        if (f.id === 'chuva-vinculo-da-vida') return !P.tras.some(s => s && s.id === f.id) && M.ninjas(p).some(x => x.id === NAGATO) ? 8 : -2;
        if (f.subtipo === 'jutsu_continuo') return P.tras.some(s => s && s.id === f.id) ? -5 : 7;
        const quei = M.ninjas(p).some(x => x.id.includes('sasuke-uchiha-genin')) ? 2 : 0;
        if (f.id === 'fogo-clone-explosivo') { const s = danoEm(a, 3) - 2; return s > 3 ? s : -2; }
        if (f.id === 'fogo-lamina-voadora') {    // só vale se mudar o resultado de um ataque deste turno
          if (G.fase !== 'principal1' || !M.podeAtacar(a)) return -2;
          if (!ini.length) return M.atk(a) + 2 >= O.vida ? 50 : 1;
          const gs = ini.filter(x => M.kw(x, 'guardiao')), forca = M.atk(a);
          return (gs.length ? gs : ini).some(x => x.hp <= forca + 2 && (x.barreira || x.hp > forca)) ? 6 + forca * 0.5 : -2;
        }
        if (f.id === 'fogo-furacao-da-folha') return forcaNoTurno(a, 2);
        if (f.id.includes('maito-gai')) {          // Pavão da Manhã: 2 no alvo e 1 em quem está ao lado
          const s = danoEm(a, 2) + [a.slot - 1, a.slot + 1].map(i => G.j[a.dono].frente[i]).filter(Boolean).reduce((v, x) => v + danoEm(x, 1), 0);
          return s > 3 ? s : -2;
        }
        if (f.id === 'vento-troca-de-vida') { const s = 7 - perda(a); return P.mao.length < 9 && P.deck.length > 4 && s > 2 ? s + 2 : -2; }
        if (f.id === CHIYO + '--assinatura') { const q = P.frente.filter(x => !x).length; return q > 1 ? 6 + q * 2.5 : -2; }
        if (f.id === 'vento-sasori-areia-vermelha--assinatura') return 20;   // corpo 5/5 por 5
        if (f.id === 'vento-po-de-ouro') return P.maxCh < 8 ? 11 : -2;
        if (f.id === 'chuva-kakuzu--assinatura') {   // Jiongu: os melhores alvos, menos os Corações gastos
          const k = M.ninjas(p).find(x => x.id === 'chuva-kakuzu'), s = ini.map(x => danoEm(x, 3)).sort((x, y) => y - x).slice(0, k.coracoes).reduce((t, v) => t + v, 0) - k.coracoes * 3;
          return s > 3 ? s : -2;
        }
        if (o.prop === 'devolver') { const s = devolvido(a); return s > 4 ? s : -2; }
        if (f.id === 'vento-temari-jonin--assinatura') { const s = ini.filter(x => M.def(x).custo <= 5).map(devolvido).sort((x, y) => y - x).slice(0, 2).reduce((t, v) => t + Math.max(0, v), 0); return s > 8 ? s : -2; }
        if (f.id === NAGATO + '--assinatura') {   // os três melhores do cemitério, menos o Nagato que sai
          const k = Math.min(3, P.frente.filter(x => !x).length + 1), s = P.cemiterio.filter(i => C[i].categoria === 'personagem').map(i => volta(i)).sort((x, y) => y - x).slice(0, k).reduce((t, v) => t + v, 0) - val(M.ninjas(p).find(x => x.id === NAGATO));
          return s > 10 ? s : -2;
        }
        if (f.id === DZ + '--assinatura') {       // Selamento: a mesa do rival, mais o turno sem invocar, menos o Danzō
          const s = ini.reduce((t, x) => t + val(x), 0) + O.tras.filter(Boolean).length * 2.5 + (O.campo ? 3 : 0) + 5 - val(M.ninjas(p).find(x => x.id === DZ)); return s > 5 ? 8 + s : -2;
        }
        if (o.prop === 'selar') {
          const s = melhorSelo(a, 0), k = M.ninjas(p).find(x => x.id === KUSHINA), pode = k && !k.par && !k.ilusao && k.ativaTurno !== G.turno && P.ch >= 2 && P.ch + Math.min(P.reserva, 4) >= 6;
          return s < 5 || (pode && melhorSelo(a, 1) > s + 2) ? -2 : 8 + s;   // antes, a Corrente que falta para o Selo Perfeito
        }
        if (f.id === 'fogo-correntes-seladoras') { const l = ini.filter(x => x.correntes < 3).map(corrente).sort((x, y) => y - x); return l[0] > 4 ? 2 + l[0] : -2; }
        if (f.id === 'fogo-romper-o-selo') { const j = M.jinchurikis(p), s = Math.max(...j.map(romper)); return s >= 100 ? s : s > 8 && (G.fase !== 'principal1' || !j.some(M.podeAtacar) || j.some(x => x.selado.furia >= 2)) ? s + 4 : -2; }
        if (f.id === HANZO + '--assinatura') return (P.frente.some(x => !x) ? 12 : 0) + ini.reduce((s, x) => s + veneno(x), 0) - 3;
        if (f.id === PAIN + '--assinatura') { const s = ini.reduce((t, x) => t + (x.hp <= 4 ? danoEm(x, 4) : 3), 0) - 5; return s > 3 ? s + 3 : -2; }
        if (f.id === 'chuva-chamado-dos-caminhos') return 9;
        if (f.id === 'chuva-chuva-de-agulhas') { const s = ini.map(veneno).sort((x, y) => y - x).slice(0, 2).reduce((t, v) => t + v, 0); return s > 4 ? s : -2; }
        if (f.id === 'chuva-konan--assinatura') { const s = M.selosNoDeck(1 - p); return s >= 6 ? Math.min(s, 30) : -2; }
        if (f.id === 'chuva-shuriken-de-papel') return 3.5 + (a.id.startsWith('fogo-naruto-uzumaki-jinchuriki') && a.hp > 1 && !a.barreira ? -3 : danoEm(a, 1));
        if (f.id === 'chuva-oracao-a-jashin') { const s = dor(a, 2); return s >= 100 ? s : P.mao.length < 9 && P.deck.length > 4 ? 6 + s : -2; }
        if (o.prop === 'circulo') { const h = M.ninjas(p).find(x => x.id === 'chuva-hidan'); return h && !h.circulo && G.fase === 'principal1' && M.podeAtacar(h) && ini.length ? 3 + val(a) * .4 : -2; }
        if (o.prop === 'esfera') { const s = esferas([a.uid]); return s > 3 || (s > 0 && quei) ? s + quei : -2; }
        if (f.id === 'fogo-ondas-de-vacuo-em-serie') return ini.reduce((s, x) => s + (x.hp <= (x.barreira ? 1 : 2) ? val(x) : 1.5), 0) - 4 + quei * 2;
        if (o.prop === 'rasengan') { const s = danoEm(a, a.dono !== p && M.marcado(a) ? 5 : 3); return s > 3 ? s : -2; }
        if (f.id === 'fogo-kunai-de-tres-pontas') { const q = O.frente.filter((x, i) => x && !O.marcas[i]).length; return O.marcas.filter(Boolean).length < 2 && q ? 6 + Math.min(q, 2) : -2; }
        if (f.id === 'fogo-segundo-passo') { const s = ini.filter(M.marcado).reduce((t, x) => t + danoEm(x, 3) - 1.5, 0); return s > 4 ? s : -2; }
        if (o.prop === 'dano') { const s = danoEm(a, o.valor); return s > 3 || (s > 0 && quei) ? s + quei : -2; }
        if (o.prop === 'buff') return buff(a) + 2;
        if (f.id === 'fogo-dragao-de-fogo') return ini.reduce((s, x) => s + (x.hp <= 2 ? val(x) : 1.5), 0) - 4 + quei * 2;
        if (f.id.includes('rasa')) return ini.reduce((s, x) => s + (x.hp <= 3 ? val(x) : 2), 0) - 4;
        if (f.id === 'neutra-desarmar-armadilhas') return O.campo || O.tras.some(Boolean) ? 7 : -2;
        if (f.id === 'neutra-reconhecimento') return P.mao.length < 9 && P.deck.length > 4 ? 5 : -2;
        if (f.id === 'neutra-pedido-de-reforcos') return P.mao.length < 9 ? 6 : -2;
        if (o.prop === 'par') return a.par || a.ilusao || M.atk(a) < 2 ? -2 : 1 + val(a) * .5;
        if (f.id === 'neutra-pergaminho-secreto') return P.mao.length < 8 && P.deck.length > 4 ? 8 : -2;
        if (f.id.includes('gaara')) return M.ninjas(p).filter(x => !x.barreira).length * 3 - 2;
        return 9;                                  // Convocar a Guarda e Treino de Clones
      }
      case 'ativa': {
        const id = n.id;
        if (M.blocosDe(id, 'ativa').length) { const s = q.tipo === 'resposta' ? -3 : blocos(id, 'ativa', n) - M.def(n).habilidade_ativa.custo * .5; return s > 1 ? 4 + s : -3; }
        if (id === 'chuva-kakuzu') return danoEm(a, 3) - (a.hp <= 3 && !a.barreira && !a.coracoes ? 0 : 5);
        if (id === 'chuva-konan') return 5;
        if (id === DZ) {                               // Olho em troca de um aliado barato; falta Raiz no cemitério, vale mais
          if (q.tipo === 'resposta') return -3;
          const s = (n.olhos < 3 ? n.olhos ? 4 : 6 : 0) + (M.raizes(p) < 3 ? 1.5 : 0) + (P.mao.some(c => c.id === DZ) ? 2 : 0) + 3.5 - perda(a) + (a.id === 'fogo-shin-raiz' ? 3 : 0);
          return s > 1 ? 4 + s : -3;
        }
        if (id === NAGATO) { const c = M.maxHp(a) - a.hp; return q.tipo === 'resposta' || n.hp <= 3 || c < 3 ? -3 : c - .4; }
        if (id === PAIN) { const s = q.tipo === 'resposta' ? -3 : puxar(a); return s > 1 ? 6 + s : -3; }
        if (id === KUSHINA) return q.tipo === 'resposta' ? -3 : 2 + corrente(a) + (tenhoSelo() && P.ch - 2 + Math.min(P.reserva, 4) >= 4 && melhorSelo(a, 1) > Math.max(5, melhorSelo(a, 0) + 2) ? 8 + melhorSelo(a, 1) : 0);
        if (id === HANZO) return q.tipo === 'resposta' ? -3 : veneno(a) + 1;
        if (id === KANKURO) {                          // Karasu para bater já, Sanshōuo para segurar, Kuroari para fechar o Kuro Higi
          if (q.tipo === 'resposta') return -3;
          const ini = M.ninjas(1 - p), eq = P.mao.filter(c => C[c.id].subtipo === 'equipamento').length;
          return 13 + (o.carta === 'ficha-karasu' ? (G.fase === 'principal1' && (!ini.length || eq) ? 3 : 1) : o.carta === 'ficha-sanshouo' ? (ini.length > M.ninjas(p).length || P.vida <= 10 ? 3 : 1.5) : P.mao.some(c => c.id === KANKURO) ? 2.5 : .5);
        }
        if (id === CHIYO) {                            // troca um ninja barato, ferido ou que já rendeu por outro melhor
          if (q.tipo === 'resposta') return -3;
          const s = Math.max(...M.podeVoltar(n, a).map(volta)) - perda(a) - (a === n ? 3 : 0);
          return s > 3 ? 8 + s : -3;
        }
        if (id.includes('sasori')) { const d = C[o.carta]; return q.tipo === 'resposta' ? -3 : 6 + d.atk * 1.5 + Math.min(d.hp, 8) + d.palavras_chave.length * 1.5; }
        if (id.includes('temari')) {                   // a lufada fere todos os outros ninjas, os dois lados
          const meu = x => x.barreira ? 1 : x.hp <= 1 ? val(x) : .6;
          const s = devolvido(a) + M.ninjas(1 - p).filter(x => x !== a).reduce((t, x) => t + (x.id.startsWith('fogo-naruto-uzumaki-jinchuriki') && x.hp > 1 && !x.barreira ? -3 : danoEm(x, 1)), 0) - M.ninjas(p).filter(x => x !== n).reduce((t, x) => t + meu(x), 0);
          return s > 3 ? s : -3;
        }
        if (id === 'chuva-hidan') return O.vida <= 2 && n.ritual < 2 ? 100 : n.barreira || n.ritual > 1 ? -3 : n.circulo ? 6 : n.hp > 2 ? 2 : -3;
        if (id.includes('ninja-que-copia')) return q.tipo === 'resposta' ? -3 : Math.max(...M.copiaveis(n, a).map(k => palavra(n, k))) - 1.5;
        if (id.includes('naruto')) return 6;
        if (id === MINATO) return q.tipo === 'resposta' ? -3 : 5;
        if (id.includes('sasuke')) return q.ctx && q.ctx.att && [q.ctx.att, q.ctx.alvo].includes(n) && q.ctx.alvo && !(q.ctx.att === n && trocar(n, q.ctx.alvo).mata) && M.atk(q.ctx.att === n ? q.ctx.alvo : q.ctx.att) >= 2 ? 4 : -3;
        if (id.includes('maito-gai')) return n.portoes === 7 ? noiteGai(n) : n.portoes === 6 && n.hp < 2 ? -9 : 7;
        if (id.includes('rock-lee')) return n.portoes === 4 ? (M.podeAtacar(n) && O.vida <= 12 ? 5 : -3) : n.portoes === 3 && n.hp < 3 ? -3 : 6;
        if (id.includes('rasa')) return P.maxCh < 8 ? 7 : -1;
        if (q.tipo === 'resposta') return -3;
        if (id.includes('itachi')) return a.ilusao ? 1 : 3 + val(a) * 0.4;   // já em ilusão: só o dano e a duração
        return a.par ? -1 : 3 + val(a) * 0.4;      // Gaara
      }
      case 'tirar': return soltavel(n) ? 12 : forcaNoTurno(n, 3);
      case 'atacar': {
        const f = M.atk(n);
        if (!f) return -5;
        if (o.alvo === 'jogador') return f >= O.vida ? 100 : n.id === MINATO && M.ninjas(1 - p).length ? (O.vida <= f * 2 ? 12 : O.vida <= 10 ? 4 : 1.5) : 20 + f;   // pelo espaço vazio: só depois dos ninjas que ele derruba
        const passa = M.sobrepuja(n, !n.ataques) && !a.barreira ? Math.max(0, f - a.hp) : 0; if (passa >= O.vida) return 100;
        const t = trocar(n, a); return t.saldo + passa * 0.8 + (t.mata && !t.morre ? 6 : 0);
      }
      case 'resposta': case 'armadilha': {
        const x = q.ctx;
        if (C[o.id].blocos) return blocos(o.id, x.tipo === 'invocar' ? 'invocar' : 'ataque', null, { outro: a, meu: x.alvo, ctx: x }) > 2.5 ? 6 : -1;
        if (o.id === 'neutra-fio-com-kunais' || o.id === 'chuva-campo-de-selos') return 6;
        if (o.id === 'fogo-heranca-da-kyubi') {     // o Jinchūriki vai cair, ou a Fúria rompe o selo no próximo turno
          const j = achar(o.de), cai = x.tipo === 'ataque' && x.alvo && ((j === x.alvo && trocar(x.att, x.alvo).mata) || (j === x.att && trocar(x.att, x.alvo).morre)) || (x.tipo === 'tecnica' && x.prop === 'dano' && x.alvos.includes(j) && !j.barreira && j.hp <= x.valor);
          return cai || (j.selado.furia >= 2 && p !== G.ativo) ? 7 + a.hp * .1 : -1;
        }
        if (o.id === 'neutra-contragolpe') return trocar(x.att, x.alvo).mata && danoEm(x.att, M.atk(x.alvo)) > (M.atk(x.alvo) >= 3 ? 3 : 4) ? 6 : -1;
        if (o.id === 'neutra-quebra-armas') return O.tras.some(s => s && s.ligado === a.uid && s.id !== 'neutra-pesos-de-treino') ? 7 : -1;
        if (o.id === 'neutra-chuva-de-kunais') return M.ninjas(1 - p).filter(n => G.atacantes.has(n.uid)).reduce((t, n) => t + danoEm(n, 2), 0) > 1.5 ? 6 : -1;
        if (o.id === 'neutra-correntes-de-aco') { if (!x.alvo) return 6; const s0 = trocar(x.att, x.alvo), s1 = trocar(x.att, x.alvo, -3); return (s0.mata && !s1.mata) || (s1.morre && !s0.morre) ? 6 : -1; }
        if (o.id === 'neutra-ultima-defesa') return M.atk(x.att) >= Math.min(2, P.vida) ? 7 : -1;
        if (o.id === 'neutra-brecha-na-defesa') { if (a.barreira) return 6; const outros = M.ninjas(1 - p).filter(n => n !== a); return outros.length && !outros.some(n => M.kw(n, 'guardiao')) && M.ninjas(p).some(n => n !== x.att && M.podeAtacar(n)) ? 4 : -1; }
        if (o.id === 'neutra-rede-de-captura') return M.def(a).custo >= 3 || M.def(a).campeao || (M.kw(a, 'impeto') && M.atk(a) >= 3) ? 6 : -1;
        if (o.id === 'neutra-selo-de-gravidade') return M.atk(a) >= 2 ? 6 : -1;
        if (o.id === 'neutra-selo-protetor') return x.prop === 'dano' ? (a.hp <= x.valor || x.valor >= 3 || val(a) > 9 ? 6 : -1) : x.prop === 'esfera' ? 5 : -1;
        if (o.id === 'neutra-selo-de-exaustao') return a.id.startsWith('fogo-naruto-uzumaki-jinchuriki') && a.hp > 2 ? -1 : 5;
        if (o.id === 'neutra-sabotagem') return 6;
        if (o.id === 'neutra-clone-falso') return M.def(a).custo >= 3 || M.def(a).campeao ? 6 : -1;
        if (o.id === 'chuva-pacto-de-sangue') {      // 2 de dano nos dois antes do combate
          const meu = x.att.dono === p ? x.att : x.alvo, dele = meu === x.att ? x.alvo : x.att, cai = (n, v) => !n.barreira && !n.coracoes && n.hp <= v;
          const fm = M.atk(meu), fd = dele.ilusao ? 0 : M.atk(dele); if (meu.barreira && !dele.barreira) return cai(dele, 2) || (!cai(dele, fm) && cai(dele, fm + 2)) ? 6 : -1;
          // troca de golpes depois de os dois sofrerem x: quem ataca bate primeiro, e quem cai não revida
          const golpe = x => { const eu = cai(meu, fd + x), ele = cai(dele, fm + x); return meu === q.ctx.att ? [ele, eu && !ele] : [ele && !eu, eu]; };
          const vale = ([ele, eu]) => (ele ? val(dele) : 0) - (eu ? val(meu) : 0), mata = cai(dele, 2), morre = cai(meu, 2);
          const antes = vale(golpe(0)), dep = vale(mata || morre ? [mata, morre] : golpe(2));
          return dep - antes > 3 ? 6 : -1;
        }
        if (o.id === 'vento-redemoinho-cortante') return devolvido(a) > 5 || (x.alvo ? trocar(x.att, x.alvo).mata : M.atk(x.att) >= 3) ? 6 : -1;
        if (o.id === 'fogo-visao-do-inferno') return M.atk(x.att) >= 2 || (x.alvo && trocar(x.att, x.alvo).mata) ? 6 : -1;
        if (o.id === 'vento-marionete-escudo') return (x.alvo ? trocar(x.att, x.alvo).saldo : M.atk(x.att) * 1.5) - trocar(x.att, a).saldo > 3 ? 6 - val(a) * .05 : -1;
        if (o.id === 'vento-lamina-de-vento') return danoEm(a, 2) > 3 ? 6 : -1;
        if (o.id === 'fogo-jutsu-da-sombra') return (x.alvo ? trocar(x.att, x.alvo).mata : M.atk(x.att) >= 3) ? 6 : -1;
        if (o.id === 'chuva-desfazer-em-papel') return trocar(x.att, x.alvo).mata || M.atk(x.att) >= 4 ? 6 : -1;
        if (o.id === 'fogo-barreira-de-espaco-tempo') { const s = danoEm(a, M.atk(x.att)) + (x.alvo ? trocar(x.att, x.alvo).saldo : M.atk(x.att)); return s > 5 ? 5 + s * .1 : -1; }
        if (o.id === 'neutra-jutsu-de-substituicao') return trocar(x.att, x.alvo).mata ? 6 : -1;
        if (o.id === 'vento-casulo-de-areia') return x.tipo === 'ataque' && a === x.alvo && trocar(x.att, x.alvo).mata ? 6 : -2;
        if (o.id === 'fogo-clone-na-frente') {    // salva o Naruto que cairia: ele vive e ganha a cauda
          const r = x.att === a ? x.alvo : x.att, f = r.ilusao ? 0 : M.atk(r) + (x.bonus.get(r.uid) || 0);
          if (x.att === a && trocar(a, r).mata) return -1;   // o rival cai e não revida
          return !a.barreira && a.hp <= f && a.hp > Math.max(1, f - 3) ? 9 : -1;
        }
        if (o.id === 'neutra-golpe-surpresa') {
          if (x.bonus.get(a.uid)) return -1;
          if (!x.alvo) return M.atk(a) + 2 >= O.vida ? 50 : -1;
          const s0 = trocar(x.att, x.alvo), s1 = a === x.att ? trocar(x.att, x.alvo, 2) : trocar(x.att, x.alvo, 0, 2);
          return a === x.att ? (s1.mata && !s0.mata ? 5 : -1) : (s1.morre && !s0.morre ? 5 : -1);
        }
        return -1;
      }
      case 'espaco': return marca(o.slot);
      case 'quanto': { const x = q.alvo !== 'jogador' && achar(q.alvo); return x ? (o.v === Math.min(x.hp, q.valor) ? 5 : 0) : o.v; }
      case 'alvo':
        if (q.prop === 'oferenda') return selar(achar(q.valor), a, 0);
        if (q.prop === 'corrente') return corrente(a);
        if (q.prop === 'recipiente') return a.hp + (a.id.includes('mito') ? 6 : 0) + (M.podeAtacar(a) ? 2 : 0) - (a.par || a.ilusao ? 3 : 0);
        if (q.prop === 'rompe') return romper(a);
        if (q.prop === 'romper') return !a ? (q.valor >= O.vida ? 100 : 1.5) : a.barreira ? .2 : a.hp <= q.valor ? 4 + val(a) / a.hp : 1;
        if (q.prop === 'bloquear') { const t = achar(q.att), x = q.alvo && achar(q.alvo), b = trocarB(t, a); return (b.mata ? val(t) : 0) - (b.morre ? val(a) : M.atk(t) * .4) + (x ? (x.hp <= M.atk(t) && !x.barreira ? val(x) : M.atk(t) * .4) : M.atk(t) >= P.vida ? 99 : M.atk(t) * .8); }
        return q.prop === 'puxar' ? trocar(a, achar(q.valor)).saldo : q.prop === 'dor' ? dor(a, q.valor) : q.prop === 'devolver' ? devolvido(a) : q.prop === 'ate1' ? (a.barreira ? 2 : a.hp <= 1 ? (a.coracoes ? 4 : 4 + val(a)) : a.id.startsWith('fogo-naruto-uzumaki-jinchuriki') ? -3 : 1 + (a.hp <= 3 ? .5 : 0)) : q.prop === 'veneno' ? (a.barreira ? 1 : 3 + val(a) - a.hp * .2) : q.prop === 'esfera' ? esferas(q.ja.concat(a.uid)) : q.prop === 'sacrificio' ? -val(a) - (M.podeAtacar(a) ? 1 : 0) : q.prop === 'dano' ? danoEm(a, q.valor) : q.prop === 'cura' ? Math.min(2, M.maxHp(a) - a.hp) * 2 + val(a) * 0.1 : q.prop === 'par' ? val(a) - (a.par ? 9 : 0) : buff(a);
      case 'carta': { if (o.virada) return 4; const s = O.tras.find(x => x && x.uid === o.carta); if (!s) return 5; const e = s.ligado && achar(s.ligado); return s.id === 'neutra-pesos-de-treino' ? 0 : e ? 3 + M.atk(e) * .4 : 5; }
      case 'palavra': return palavra(achar(q.de), o.id);
      case 'busca': if (q.prop === 'reviver') return volta(o.id, q.hp);
        if (q.prop === 'caminho') return caminho(o.id);
        if (q.prop === 'buscar' && o.id.startsWith('chuva-')) {   // Akatsuki: primeiro o Campeão que ainda falta
          const d = M.def({ id: o.id }), tenho = P.mao.some(c => c.id === o.id) || M.ninjas(p).some(x => x.id === o.id);
          return o.id === PAIN ? (tenho ? 3 : P.maxCh >= 4 ? 9 : 4) : o.id === NAGATO ? (tenho ? 1 : 8.5) : o.id === 'chuva-konan' ? (tenho ? 4 : 9) : o.id === 'chuva-kakuzu' ? (tenho ? 3 : 8) : o.id === 'chuva-hidan' ? (tenho ? 1 : 5) : d.custo <= P.maxCh + 1 ? 2 + d.custo * .4 : 1;
        }
        if (o.id === KUSHINA) return tenhoSelo() ? 1 : 9;
        if (M.def({ id: o.id }).caracteristicas.includes('Uzumaki')) { const j = M.jinchurikis(p).length; return (P.mao.some(c => c.id === o.id) ? 0 : 2) + (o.id.includes('correntes') ? (j ? 0 : 1.5) : o.id.includes('romper') ? (j ? 2 : .5) : o.id.includes('trigramas') ? 1 : 0); }
        if (M.def({ id: o.id }).subtipo === 'equipamento') return (P.mao.some(c => c.id === o.id) ? 0 : 2) + (o.id === 'vento-mecanismo-oculto' ? 1 : 0) + (o.id === 'neutra-bandagens-da-lotus' ? .5 : 0) - (o.id === 'neutra-pesos-de-treino' ? 1 : 0);
        return o.id === 'fogo-dragao-de-fogo' && P.maxCh >= 4 ? 2 : 1;
    }
    return 0;
  }
  return q.ops.map(nota);
}
const troca = M => { const P = M.G.j[M.pedido.j]; return P.mao.filter(c => raiz.MOTOR.C[c.id].custo >= 5).map(c => c.uid); };
const maior = l => { let m = 0; l.forEach((s, i) => { if (s > l[m]) m = i; }); return m; };
const normal = M => M.pedido.tipo === 'mulligan' ? troca(M) : maior(avaliar(M));

/* Fácil: não troca a mão, deixa passar respostas, às vezes encerra antes da hora e joga sem calcular. */
function facil(M) {
  const q = M.pedido; if (q.tipo === 'mulligan') return [];
  const l = avaliar(M), r = Math.random();
  if (q.tipo === 'resposta') { const i = q.ops.findIndex(o => o.k === 'passar'); return i >= 0 && r < .7 ? i : maior(l); }
  const da = q.ops.map((o, i) => i).filter(i => l[i] > -4 && q.ops[i].k !== 'encerrar' && q.ops[i].k !== 'fimBatalha');
  if (r < .45 && da.length) return da[Math.floor(Math.random() * da.length)];
  if (r < .55) { const i = q.ops.findIndex(o => o.k === 'encerrar' || o.k === 'fimBatalha'); if (i >= 0) return i; }
  return maior(l);
}

// ---------- difícil ----------
function situacao(M, p) {                          // quanto a mesa vale para p
  const G = M.G; if (G.fim) return G.fim.vencedor === p ? 1000 - G.turno : G.fim.vencedor < 0 ? 0 : G.turno - 1000;
  const lado = j => {
    const P = G.j[j]; let s = Math.min(P.vida, 20) * 1.1 - (P.vida <= 6 ? (7 - P.vida) * 2 : 0) + Math.min(P.mao.length, 8) * 1.8 + P.maxCh * .8 + P.reserva * .5 + (P.campo ? 2 : 0) + P.tras.filter(Boolean).length * 1.5 + P.gedo * 2;
    M.ninjas(j).forEach(n => { s += 1.5 + M.atk(n) * 1.5 + Math.min(n.hp, 9) + (n.barreira ? 2 : 0) + (M.def(n).campeao ? 3 : 0) + n.caudas * (n.caudas >= 6 ? 3 : 1.6) - (n.par ? 2 : 0) - (n.ilusao ? 2 : 0) - (n.amaterasu ? 3 : 0) - (n.veneno ? 2 : 0) + n.coracoes * 3; });
    s -= M.selosNoDeck(j) * .8;
    if (P.memNaruto) s += P.memNaruto.caudas;
    return s;
  };
  return lado(p) - lado(1 - p);
}
// Embaralha o que p não vê: a mão do rival com o deck dele e a ordem do próprio deck.
function esconder(M, p, sorte) {
  const mistura = l => { const ids = l.map(c => c.id); for (let i = ids.length - 1; i > 0; i--) { const k = Math.floor(sorte() * (i + 1)); [ids[i], ids[k]] = [ids[k], ids[i]]; } l.forEach((c, i) => { c.id = ids[i]; }); };
  // a cópia dos Mil Jutsus e o ninja devolvido pela Temari ficam de fora: o rival viu quais são
  mistura(M.G.j[1 - p].mao.filter(c => !c.copia && !c.mais).concat(M.G.j[1 - p].deck)); mistura(M.G.j[p].deck);
  // Selos: caem perto do topo, então o ensaio os espalha só até a carta mais funda que tem um.
  for (const j of [0, 1]) {
    const d = M.G.j[j].deck, q = M.selosNoDeck(j); if (!q) continue;
    const n = Math.min(d.length, Math.max(raiz.MOTOR.SELOS_PERTO, d.length - d.findIndex(c => c.selo)));
    d.forEach(c => { delete c.selo; });
    for (let i = 0; i < q; i++) { const c = d[d.length - 1 - Math.floor(sorte() * n)]; c.selo = (c.selo || 0) + 1; }
  }
}
const dado = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
function dificil(M, cfg, limite) {
  const q = M.pedido; if (q.tipo === 'mulligan') return troca(M);
  const l = avaliar(M); if (!cfg || q.ops.length < 2) return maior(l);
  const p = q.j, vez = M.G.turno, cand = l.map((s, i) => [s, i]).sort((a, b) => b[0] - a[0]).slice(0, 7).map(x => x[1]);
  const fim = q.ops.findIndex(o => o.k === 'encerrar' || o.k === 'passar' || o.k === 'fimBatalha'); if (fim >= 0 && !cand.includes(fim)) cand.push(fim);
  const soma = cand.map(() => 0), t0 = Date.now(); let voltas = 0;
  while (voltas < 12) {
    const parcial = [], semente = M.respostas.length * 977 + voltas * 7919 + vez;
    for (const i of cand) {
      if (voltas && Date.now() - t0 > (limite || 160)) break;
      const E = raiz.MOTOR.criarPartida(cfg); for (const r of M.respostas) E.responder(r);
      esconder(E, p, dado(semente)); E.responder(i);
      for (let k = 0; E.pedido && k < 160 && !(E.G.turno > vez && E.G.ativo === p); k++) E.responder(normal(E));
      parcial.push(situacao(E, p));
    }
    if (parcial.length < cand.length) break;       // volta incompleta não conta
    parcial.forEach((s, k) => { soma[k] += s; }); voltas++;
    if (Date.now() - t0 > (limite || 160)) break;
  }
  if (!voltas) return maior(l);
  return cand[maior(soma.map((s, k) => s / voltas + Math.max(-3, Math.min(10, l[cand[k]])) * .05))];
}
function pensar(M, nivel, cfg, limite) {
  if (nivel === 'facil') return facil(M);
  if (nivel === 'dificil') try { return dificil(M, cfg, limite); } catch (e) { console.warn('computador', e); }
  return normal(M);
}
raiz.COMPUTADOR = { pensar };
})(typeof window !== 'undefined' ? window : globalThis);
