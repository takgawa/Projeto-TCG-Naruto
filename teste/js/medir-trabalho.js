/* Roda as partidas da página de medição (medir.html) fora da tela, para o celular não travar.
 * Usa o mesmo motor e o mesmo computador do jogo. Primeiro recebe { inicio } com os arquivos, as cartas
 * alteradas e as versões do deck; depois, um lote de partidas por vez. */
'use strict';
let cfg = null;
onmessage = e => {
  const m = e.data;
  if (m.inicio) {
    cfg = m.inicio;
    importScripts(cfg.arquivos.dados);
    // Antes do motor: ele copia custo, ATK e HP ao abrir.
    for (const c of self.DADOS.cartas) {
      const { ativa, assinatura, palavras, ...resto } = cfg.cartas[c.id] || {}; Object.assign(c, resto);
      if (palavras) c.palavras_chave = palavras;
      if (ativa != null) c.habilidade_ativa.custo = ativa;
      if (assinatura != null) c.magia_de_assinatura.custo = assinatura;
    }
    importScripts(cfg.arquivos.motor, cfg.arquivos.computador);
    postMessage({ pronto: true }); return;
  }
  const r = { lote: m, v: 0, n: 0, rodadas: 0, erros: 0 }, rival = cfg.rivais[m.rival];
  for (let s = m.de; s < m.ate; s++) {
    const lado = s % 2;                                  // metade das partidas começa em cada lado
    const partida = { semente: 1000003 * (rival.pos + 1) + s * 7919 + 17, decks: lado ? [rival, cfg.deck] : [cfg.deck, rival], nomes: ['A', 'B'] };
    try {
      const M = MOTOR.criarPartida(partida); let passos = 0;
      while (M.pedido) {
        if (++passos > 6000) throw new Error('partida sem fim');
        M.responder(M.pedido.ops.length === 1 && M.pedido.tipo !== 'mulligan' ? 0 : COMPUTADOR.pensar(M, cfg.nivel, partida));
      }
      const f = M.G.fim.vencedor; r.v += f === lado ? 1 : f < 0 ? .5 : 0; r.rodadas += M.G.turno; r.n++;
    } catch (x) { r.erros++; }
  }
  postMessage(r);
};
