/* Roda as partidas do editor ao vivo fora da tela. Fica aberto entre uma edição e outra: cada lote diz com que cartas e com que deck jogar.
 * As sementes são as de js/medir-trabalho.js, então os números batem com os da página de medir decks. */
'use strict';
let atual = null;
onmessage = e => {
  const m = e.data;
  if (m.arquivos) { importScripts(m.arquivos.dados, m.arquivos.motor, m.arquivos.computador, m.arquivos.doEditor, m.arquivos.edicoes); EDICOES.abrir(); postMessage({ pronto: true }); return; }
  if (m.versao !== atual) { EDICOES.aplicar(m.cartas, m.novas); atual = m.versao; }
  const r = { v: 0, n: 0, erros: 0 }, rival = m.rival;
  for (let s = m.de; s < m.ate; s++) {
    const lado = s % 2, partida = { semente: 1000003 * (rival.pos + 1) + s * 7919 + 17, decks: lado ? [rival, m.deck] : [m.deck, rival], nomes: ['A', 'B'] };
    try {
      const M = MOTOR.criarPartida(partida); let passos = 0;
      while (M.pedido) {
        if (++passos > 6000) throw new Error('partida sem fim');
        M.responder(M.pedido.ops.length === 1 && M.pedido.tipo !== 'mulligan' ? 0 : COMPUTADOR.pensar(M, 'normal', partida));
      }
      const f = M.G.fim.vencedor; r.v += f === lado ? 1 : f < 0 ? .5 : 0; r.n++;
    } catch (x) { r.erros++; }
  }
  postMessage(Object.assign(r, { lote: { qual: m.qual, rival: rival.id, versao: m.versao } }));
};
