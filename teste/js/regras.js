/* Popup "Regras do jogo", aberto na tela inicial: explica como jogar, em partes curtas.
 * É um resumo para quem joga. A regra completa é regras_do_jogo.md: mudou lá, confira aqui. */
window.REGRAS = function (T) {
'use strict';
const { C, cartinha } = T, $ = s => document.querySelector(s);
let parte = 'objetivo';

const p = t => `<p>${t}</p>`, dica = t => `<p class="dicaR">${t}</p>`;
const lista = l => `<ul>${l.map(x => `<li>${x}</li>`).join('')}</ul>`;
const termos = l => `<dl>${l.map(([n, t]) => `<div><dt>${n}</dt><dd>${t}</dd></div>`).join('')}</dl>`;
const passos = l => `<ol class="passosR">${l.map(([n, t]) => `<li><b>${n}</b><span>${t}</span></li>`).join('')}</ol>`;
const numeros = l => `<div class="numerosR">${l.map(([n, t]) => `<div><b>${n}</b><span>${t}</span></div>`).join('')}</div>`;
const carta = id => cartinha(id, 0, 'regras'), quem = id => `${C[id].nome} (${C[id].atk} de ataque, ${C[id].hp} de vida)`;

// Os dois exemplos de combate usam cartas do jogo, sem palavra-chave que mude a conta.
const ATACA = 'fogo-raido-namiashi-guarda-do-hokage', CAI = 'fogo-genin-da-academia', FICA = 'fogo-jonin-de-konoha';
const duelo = (a, b, t) => `<div class="dueloR"><div class="ladoR">${carta(a)}<span class="contra-seta" aria-hidden="true">→</span>${carta(b)}</div>${p(t)}</div>`;
const TIPOS = [
  ['fogo-kakashi-hatake-anbu', 'Ninja', 'Ataca e defende. Ocupa 1 dos 5 espaços da frente. O dano que ele sofre fica de um turno para o outro.'],
  ['fogo-naruto-uzumaki-jinchuriki-da-kyubi', 'Campeão', 'Ninja especial, com um efeito contínuo e uma habilidade ativa, que custa chakra e vale 1 vez por turno. Com ele em campo, as outras cópias na sua mão viram a magia de assinatura dele.'],
  ['fogo-grande-bola-de-fogo', 'Técnica', 'Jutsu usado só no seu turno, fora da batalha. Depois vai para o cemitério.'],
  ['fogo-jutsu-da-sombra', 'Resposta', 'Jutsu usado para reagir a uma ação, no seu turno ou no do rival.'],
  ['neutra-fio-com-kunais', 'Armadilha', 'Você paga ao colocá-la virada para baixo. A partir do turno seguinte, ela se ativa de graça quando o gatilho acontece.'],
  ['neutra-nunchaku', 'Suporte', 'Fica na fileira de trás. Pode ser um equipamento, preso a um ninja seu, ou um jutsu contínuo.'],
  ['fogo-vila-da-folha', 'Campo', 'Cenário com efeito permanente. Cada jogador tem 1; um novo troca o seu antigo.'],
];

const PARTES = {
  objetivo: ['Objetivo', () => p('Você e o rival comandam ninjas em turnos alternados. <b>Vence quem levar a vida do rival de 20 a 0.</b>')
    + numeros([['20', 'de vida para cada jogador'], ['40', 'cartas no deck'], ['5', 'espaços para ninjas'], ['10', 'cartas no máximo na mão']])
    + '<h3>Como começa</h3>' + lista(['Um sorteio decide quem joga primeiro.', 'Quem começa recebe 5 cartas e não compra no primeiro turno.', 'O segundo jogador recebe 6 cartas e uma moeda, que dá +1 de chakra em um turno à escolha dele, uma vez na partida.', 'Antes do primeiro turno, cada um pode trocar uma vez as cartas da mão que não quiser.'])
    + '<h3>Outras formas de terminar</h3>' + lista(['<b>9 caudas:</b> o Naruto (Jinchūriki da Kyūbi) vence a partida ao juntar 9 caudas. Quem tem ninjas com Gedō Mazō vence ao selar 9.', '<b>Deck vazio:</b> comprar sem ter cartas causa 1 de dano, depois 2, depois 3, e assim por diante.', '<b>Empate:</b> se a vida dos dois acabar ao mesmo tempo.'])],
  turno: ['O turno', () => p('Cada turno seu passa por estas etapas, nesta ordem:')
    + passos([['Início', 'O chakra se recupera e seu máximo sobe 1. Seus ninjas podem atacar de novo.'], ['Compra', 'Você compra 1 carta.'], ['Principal', 'Jogue ninjas, Técnicas, Armadilhas, Suportes e Campo, na ordem que quiser.'], ['Batalha', 'Ataque com seus ninjas, um por vez. É opcional.'], ['Principal 2', 'Use o chakra que sobrou para jogar mais cartas.'], ['Fim', 'A vez passa ao rival.']])
    + p('Quando não há ataque, carta, jutsu nem outra ação possível, as fases avançam sozinhas até a vez do rival.')
    + dica('Não há limite de cartas por turno: jogue quantas o seu chakra e os espaços livres permitirem.')
    + '<h3>O relógio</h3>' + p('Por enquanto, não há limite de tempo: cada um pensa o quanto quiser em cada jogada, na troca inicial e nas respostas. O relógio de 20 segundos está suspenso durante os testes e pode voltar.')],
  chakra: ['Chakra', () => p('Chakra é a energia que paga suas cartas e habilidades. O custo aparece no canto de cima da carta.')
    + lista(['Você tem 1 de chakra no primeiro turno, 2 no segundo e assim por diante, até 10.', 'No início do seu turno, ele se recupera por completo.', 'O que sobrar no seu turno ainda pode pagar Respostas no turno do rival.'])
    + '<h3>Reserva</h3>' + p('O chakra que não foi usado vai para a reserva no início do seu próximo turno, até 3. Ela paga <b>só Técnicas e Respostas</b>, inclusive as magias de assinatura, e é gasta primeiro.')
    + dica('Exemplo: você terminou com 2 de chakra e não respondeu a nada. No próximo turno, terá o chakra completo e mais 2 na reserva para um jutsu.')],
  cartas: ['Tipos de carta', () => p('Toque em uma carta para ver o texto dela.') + `<div class="tiposR">${TIPOS.map(([id, n, t]) => `<div>${carta(id)}<div><h3>${n}</h3>${p(t)}</div></div>`).join('')}</div>`
    + '<h3>Jutsus com elemento</h3>' + p('Um jutsu de Katon, por exemplo, pede um ninja seu de Katon em campo na hora de usar. A magia de assinatura só depende do Campeão.')
    + dica('Se o texto da carta disser algo diferente destas regras, vale a carta.')],
  combate: ['Combate', () => p('Cada ninja ataca 1 vez por turno. Quem acabou de entrar em campo espera até o seu próximo turno, a não ser que tenha Ímpeto.')
    + '<h3>Quem pode ser atacado</h3>' + lista(['Se o rival tem ninjas, você escolhe qual deles atacar. Ninjas com Guardião precisam ser atacados primeiro.', 'Se ele não tem nenhum, o ataque vai direto na vida dele.'])
    + '<h3>Como o dano funciona</h3>' + p('O atacante bate primeiro, com dano igual ao ataque dele. <b>O defensor só revida se sobreviver.</b>')
    + duelo(ATACA, CAI, `<b>Defensor cai:</b> ${quem(ATACA)} ataca ${quem(CAI)}. ${C[CAI].nome} é derrotado e não revida. ${C[ATACA].nome} sai ileso.`)
    + duelo(ATACA, FICA, `<b>Defensor sobrevive:</b> ${quem(ATACA)} ataca ${quem(FICA)}. ${C[FICA].nome} fica com ${C[FICA].hp - C[ATACA].atk} de vida e revida com ${C[FICA].atk} de dano, o que derrota ${C[ATACA].nome}.`)
    + dica('O dano que sobra não passa para a vida do rival, a não ser com Sobrepujar.')],
  respostas: ['Respostas', () => p('Quando alguém joga uma carta, usa uma habilidade ou declara um ataque, o outro pode reagir antes de aquilo acontecer.')
    + lista(['Você reage com Respostas da mão e com Armadilhas já colocadas em campo.', 'Uma resposta também pode ser respondida, até alguém passar.', '<b>A última carta jogada acontece primeiro.</b> Depois vem a anterior, até chegar à primeira.', 'Se o alvo de uma carta sair de campo antes, ela falha e o chakra gasto se perde.'])
    + '<h3>Exemplo</h3>' + passos([['O rival ataca', 'Ele declara um ataque contra um ninja seu.'], ['Você responde', 'Você usa Jutsu da Sombra, que cancela o ataque e paralisa o atacante.'], ['O rival passa', 'Ele não tem o que responder.'], ['Resultado', 'O jutsu acontece primeiro: o ataque é cancelado e ninguém sofre dano.']])
    + dica('O jogo só pergunta se você quer responder quando você tem carta e chakra para isso.')],
  palavras: ['Palavras das cartas', () => '<h3>Palavras-chave</h3>' + termos(T.palavras())
    + '<h3>Estados e marcadores</h3>' + termos([
      ['Paralisado', 'Não ataca nem usa a habilidade ativa. Ainda revida.'],
      ['Em ilusão', 'Não ataca, não revida e perde palavras-chave e efeitos. Sofrer dano o desperta, salvo se a carta disser que não.'],
      ['Envenenado', 'Sofre 1 de dano no início de cada turno do dono.'],
      ['Maldição', 'Fica no jogador: ele perde 1 de vida por marcador no início do turno dele. No máximo 3.'],
      ['Selo Explosivo', 'Fica escondido em uma das próximas 5 cartas do deck do rival. Quem compra a carta sofre 1 de dano por selo.'],
      ['Sacrificar', 'Derrotar um ninja seu para pagar um efeito.'],
      ['Marca do Hiraishin', 'Fica em um espaço da frente do rival, com ou sem ninja, à vista dos dois. Vale para quem estiver ali. No máximo 3 de uma vez, e só sai quando é gasta.']])],
  deck: ['Montar um deck', () => p('Um deck precisa de:')
    + lista(['<b>Exatamente 40 cartas</b>, com até 3 cópias de cada.', '<b>De 1 a 3 Campeões diferentes</b>, que contam nas 40 cartas. Dois Campeões não podem ser o mesmo personagem.', '<b>No máximo 2 países</b>, que são os países dos seus Campeões.', 'Ninjas, Armadilhas, Suportes e Campos desses países ou neutros.', 'Técnicas e Respostas de qualquer país. Se tiverem elemento, o deck precisa de um ninja com ele.'])
    + dica('Para começar, escolha um deck pronto e use "Copiar e editar". O editor avisa o que falta ou sobra.')],
};
const chaves = Object.keys(PARTES);
function abrir(nova) {
  if (PARTES[nova]) parte = nova;
  const i = chaves.indexOf(parte), bt = (k, t, cl) => `<button class="bt ${cl}" data-ini="regra" data-id="${k}">${t}</button>`;
  T.abrir(`<div class="topoR"><h2 id="tituloR">Regras do jogo</h2><button class="fecharR" data-faz="fecharInst" aria-label="Fechar as regras">×</button></div>
  <nav class="abasR" aria-label="Partes das regras">${chaves.map(k => `<button data-ini="regra" data-id="${k}" ${k === parte ? 'aria-current="true"' : ''}>${PARTES[k][0]}</button>`).join('')}</nav>
  <div class="textoR" tabindex="0" role="region" aria-label="${PARTES[parte][0]}"><h2>${PARTES[parte][0]}</h2>${PARTES[parte][1]()}</div>
  <div class="peR">${i ? bt(chaves[i - 1], 'Anterior', '') : '<span></span>'}<small>${i + 1} de ${chaves.length}</small>${i < chaves.length - 1 ? bt(chaves[i + 1], `Próximo: ${PARTES[chaves[i + 1]][0]}`, 'forte') : '<button class="bt forte" data-faz="fecharInst">Entendi</button>'}</div>`);
  const f = $('#camada .folha'); f.classList.add('folhaRegras'); f.setAttribute('aria-modal', 'true'); f.setAttribute('aria-labelledby', 'tituloR');
  $('.textoR').focus({ preventScroll: true });
}
return { abrir };
};
