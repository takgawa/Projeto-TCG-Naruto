# Card game Naruto: regras do jogo

**Versão 2.13 (em teste), 26/12/2026.** Reúne só as regras vigentes, com todas as decisões aprovadas até esta data.

- As cartas estão em `cartas.json`, na mesma pasta. Este arquivo diz como o jogo funciona; aquele diz o que cada carta faz.
- **Texto da carta vence regra geral.** Quando os dois discordam, vale a carta.
- O histórico até a v1.77 está em `planejamento_naruto_card_game.md`. Onde ele discordar deste arquivo, vale este.
- O que ainda não foi decidido fica na seção 14, com um código. Hoje não há pergunta em aberto.

## 1. Números do jogo

| Item | Valor |
|---|---|
| Jogadores | 2, um contra o outro |
| Vida inicial e máxima do jogador | 20 |
| Cartas no deck | exatamente 40 |
| Cópias da mesma carta | até 3 |
| Campeões diferentes no deck | de 1 a 3 |
| Países no deck | até 2 |
| Mão inicial | 5 para quem começa, 6 para o segundo jogador |
| Limite da mão | 10 |
| Compra por turno | 1 (quem começa não compra no primeiro turno dele) |
| Chakra máximo | 1 no primeiro turno de cada jogador, +1 a cada turno próprio seguinte, até 10 |
| Reserva de Chakra | até 3; paga só Técnicas e Respostas |
| Moeda de Chakra | só o segundo jogador: +1 de Chakra, 1 vez por partida |
| Espaços de personagem | 5 por jogador |
| Espaços de trás (Armadilhas e Suportes) | 5 por jogador, divididos entre os dois tipos |
| Zona de Campo | 1 por jogador |
| Ataques por ninja | 1 por turno próprio |
| Marcadores de Maldição | até 3 no mesmo jogador |
| Caudas para vencer | 9 |
| Tempo por jogada | sem limite: o relógio de 20 segundos está suspenso durante os testes (seção 13.3) |
| Tempo para reconectar | 60 segundos |

O tempo para reconectar é ponto de partida para testes e ainda não é cobrado na partida.

**Turno e rodada.** Um turno é a vez de um jogador. Uma rodada é um turno de cada jogador e serve para contar o andamento da partida. **As durações escritas nas cartas contam turnos, não rodadas.**

## 2. Zonas

Cada jogador tem:
- **Deck**, embaralhado e virado para baixo.
- **Mão**, escondida do adversário.
- **Fileira da frente**, com 5 espaços em linha para personagens. A ordem importa quando uma carta cita adjacentes, esquerda ou direita.
- **Fileira de trás**, com 5 espaços para Armadilhas (viradas para baixo) e Suportes (virados para cima).
- **Campo**, com 1 carta de cenário.
- **Cemitério**.

**Fora da partida:** cartas banidas ficam aqui e não podem ser revividas.

## 3. Montagem do deck

1. O deck tem exatamente 40 cartas, sem limite por categoria. Os Campeões contam nas 40.
2. Até 3 cópias da mesma carta. A identidade de uma carta é **nome + título** (Naruto Uzumaki, Genin é diferente de Naruto Uzumaki, Modo Sábio).
3. De 1 a 3 Campeões diferentes, só entre as cartas marcadas como Campeão, com até 3 cópias de cada.
4. O mesmo personagem só aparece uma vez entre os Campeões do deck. Naruto Jinchūriki e Naruto Modo Sábio não vão juntos. Pain e Nagato contam como personagens distintos e podem ir juntos.
5. A regra do item 4 vale só entre Campeões: a versão comum de um herói pode ir no deck com a versão Campeã dele.
6. Os países do deck são os países dos Campeões, no máximo 2. Não dá para escolher um país sem ter um Campeão dele.
7. Toda carta do deck é de um desses países ou neutra. Exceção: Técnica e Resposta, com ou sem elemento, entram em deck de qualquer país.
8. Para levar uma Técnica ou Resposta com elemento (Katon, Fūton, Raiton, Doton, Suiton ou Jiton), o deck precisa ter pelo menos um ninja com aquele elemento, Campeão ou não. Em campo vale também a afinidade da seção 7.2.
9. Clã, estilo e outras características não limitam a montagem, fora o item 8. Servem para sinergias.

**Países:** Fogo (Konoha), Vento (Suna), Água (Kiri), Relâmpago (Kumo), Terra (Iwa), Chuva (Ame) e Som (Oto). A Akatsuki não é um país: cada membro usa o país da própria carta. Hidan e Kakuzu são da Chuva.

## 4. Início da partida

1. Um sorteio automático define quem começa.
2. Quem começa recebe 5 cartas. O segundo jogador recebe 6 cartas e a moeda de Chakra.
3. **Mulligan:** os dois escolhem ao mesmo tempo quantas cartas querem trocar, uma única vez. As cartas devolvidas voltam embaralhadas ao deck, e o jogador compra a mesma quantidade. O segundo jogador faz o mulligan já com as 6 cartas.
4. O primeiro turno começa.

**Moeda de Chakra:** dá +1 de Chakra num turno à escolha do segundo jogador, uma única vez na partida. Só pode ser usada no próprio turno, inclusive no primeiro, e pode fazer o Chakra passar de 10 naquele turno.

## 5. Chakra

1. Chakra paga invocações, Técnicas, Respostas, Suportes, Campos, Armadilhas (ao serem colocadas) e habilidades ativas.
2. No primeiro turno de cada jogador, ele tem 1 de Chakra. No segundo tem 2, e assim por diante até 10.
3. O Chakra volta só no início do próprio turno. O que foi gasto não volta no mesmo turno, salvo efeito de carta.
4. O Chakra que sobra no próprio turno pode pagar respostas no turno do adversário. No início do seu próximo turno, o que ainda sobrou vai para a **reserva**, antes de o Chakra recarregar.
   - A reserva guarda no máximo 3. O que passar disso se perde.
   - Ela paga só **Técnicas e Respostas**, incluindo magias de assinatura. Não paga ninjas, Suportes, Campos, Armadilhas nem habilidades ativas.
   - Ao pagar uma Técnica ou Resposta, a reserva é gasta primeiro, e o Chakra comum completa o que faltar.
5. Ninguém pode gastar mais Chakra do que tem.
6. Alguns efeitos aumentam o **Chakra máximo** para sempre (até 10) ou o reduzem.

## 6. O turno

| Fase | O que acontece |
|---|---|
| 1. Início | O Chakra que sobrou vai para a reserva, até 3. O Chakra máximo sobe 1, até 10 (no primeiro turno do jogador ele já é 1 e não sobe). O Chakra é recuperado até o máximo. Os ninjas voltam a poder atacar. Ativam os efeitos de início de turno. |
| 2. Compra | Compra 1 carta. Quem começa pula esta fase no primeiro turno dele. Com o deck vazio, sofre fadiga. |
| 3. Principal 1 | Invocar, jogar Técnicas, colocar Armadilhas e Suportes, jogar Campo e usar habilidades ativas, em qualquer ordem. |
| 4. Batalha | Opcional. Os ninjas atacam um por vez. Só entram ataques, Respostas, Armadilhas e habilidades ativas. |
| 5. Principal 2 | Igual à Principal 1, com o Chakra que sobrou. |
| 6. Fim | Ativam os efeitos de fim de turno. A vez passa ao adversário. |

**Sem ações possíveis:** quando quem joga não pode atacar, jogar carta, usar jutsu nem fazer outra escolha, a tela avança as fases sozinha até a vez do adversário. A conferência se repete durante o turno, inclusive depois de um ataque cancelado. A moeda de Chakra só conta como ação se o +1 permitir jogar algo; se não, continua guardada. Cartas de Resposta na mão não seguram o próprio turno.

**Invocações:** não há limite por turno além do Chakra e dos espaços livres.

**Mão cheia:** com 10 cartas na mão, a carta comprada é descartada automaticamente e vai para o cemitério. O mesmo vale para cartas buscadas ou devolvidas para a mão.

**Fadiga:** quem precisa comprar com o deck vazio sofre 1 de dano na primeira vez, 2 na segunda, 3 na terceira e assim por diante. O contador nunca reinicia na partida, mesmo que cartas voltem ao deck. Só a compra causa fadiga; descartar do topo de um deck vazio não causa.

**Mobilizar** (nenhuma carta do teste usa, desde que o Minato mudou)**:** quando um efeito manda Mobilizar, o turno ganha uma segunda Fase de Batalha, em que seus ninjas podem atacar de novo. Só 1 vez por turno.
- A segunda Batalha vem logo depois da primeira, antes da Principal 2.
- Nela, cada ninja ataca só 1 vez, mesmo com Ataque Duplo.
- Quando a carta pede 3 ninjas atacando, contam 3 ninjas diferentes, mesmo os que foram derrotados.

## 7. Categorias de carta

### 7.1 Personagem
1. Fica na fileira da frente e tem custo, ATK e HP. Não existe defesa.
2. Só entra com espaço livre. O jogador escolhe o espaço ao colocar o ninja e não pode movê-lo depois. Um espaço vazio separa os ninjas: eles deixam de ser adjacentes.
3. O dano recebido permanece de um turno para o outro, até ser curado.
4. A cura nunca passa do HP máximo: o HP original da carta mais os bônus ativos.
5. Um **bônus de HP** aumenta o HP atual e o máximo. Quando acaba, o máximo volta ao que era, e o HP atual só cai se passar dele. O fim de um bônus nunca derrota o ninja. Por isso, um bônus temporário pode acabar curando um ninja ferido: um 2/6 com 2 de HP que ganha +3 e não sofre dano termina com 5.
6. Com 0 de HP ou menos, o ninja é derrotado e vai para o cemitério.
7. Só Campeões têm habilidade ativa e magia de assinatura.
8. **Ninjas criados por efeito** (clones, marionetes, Guardas e outros) ocupam espaço como qualquer ninja. Ao sair de campo, somem: não vão para o cemitério nem voltam para a mão.
9. **Custo de um ninja criado por efeito:** metade da soma de ATK e HP com que ele é criado, arredondada para baixo. Exemplos: Clone 1/1 = 1, Ibuse 3/5 = 4, Golem 5/6 = 5. O custo vem escrito na carta dele e não muda se o ATK ou o HP mudarem depois. Serve para efeitos que olham o custo, porque ninguém paga por ele. A Marionete Humana do Sasori mantém o custo do ninja original.
10. Ninjas genéricos que são cartas do deck vão para o cemitério normalmente.

### 7.2 Técnica
1. Só no próprio turno, na Principal 1 ou 2.
2. Paga o custo, escolhe os alvos e abre resposta. Depois resolve e vai para o cemitério.
3. Se o alvo sumir antes de a Técnica resolver, ela falha, vai para o cemitério e o Chakra é perdido.
4. **Afinidade de elemento:** uma Técnica ou Resposta com elemento (Katon, Fūton, Raiton, Doton, Suiton ou Jiton) só pode ser jogada com um ninja seu daquele elemento em campo. A magia de assinatura fica fora dessa regra, porque já depende do Campeão. Sem elemento, a carta não exige ninja em campo, salvo quando ela diz. Quando há exigência, de elemento ou de outra característica, como Ninjutsu, basta ter em campo um ninja seu com ela ao jogar, mesmo paralisado ou em ilusão. Se exige duas no mesmo ninja, ele precisa ter as duas. O mesmo vale para as Respostas.
5. **Transformação** é um tipo de Técnica que fortalece um personagem compatível, pelo nome ou pela característica indicada. O bônus dura enquanto o personagem estiver em campo ou até o fim da condição escrita. Não pode ser usada em um personagem incompatível.

### 7.3 Resposta
1. Jogada da mão quando há uma janela de resposta aberta (seção 10), no turno do adversário ou no próprio.
2. Paga o custo, resolve e vai para o cemitério.

### 7.4 Armadilha
1. Colocada virada para baixo na fileira de trás, na fase principal. O custo em Chakra é pago ao colocar. Colocar não abre resposta.
2. Ativar não custa Chakra: o custo já foi pago ao colocar.
3. Não ativa no turno em que foi colocada. Depois disso, pode ativar em qualquer turno, quando o gatilho acontecer.
4. Ativa sempre como elo de uma cadeia, resolve e vai para o cemitério.
5. O dono não pode descartá-la por vontade própria. Ela ocupa o espaço até ser ativada ou destruída.
6. Destruída virada para baixo, não faz efeito.
7. Ativada por um ataque, ela resolve por inteiro antes do combate: o dano e os efeitos dela vêm antes de o atacante avançar. Se o atacante for derrotado, sair de campo ou tiver o ataque cancelado, não há combate, e o ataque se perde (seção 9.3).
8. **Clone Falso** é a exceção: o dono decide no momento em que o ninja cairia em combate, depois do golpe e antes do revide (seção 10.1).

### 7.5 Suporte
1. Fica virado para cima na fileira de trás. Paga o custo ao ser colocado e abre resposta.
2. **Equipamento:** ligado a um ninja seu, pode ter requisito. Vai para o cemitério quando o ninja sai de campo, salvo texto de carta (o Kankurō é uma exceção). O dono não pode descartá-lo por vontade própria. Um ninja pode ter quantos equipamentos couberem na fileira de trás, salvo texto de carta (Suigetsu segura só 1 espada). Se o ninja perder o requisito, o equipamento vai para o cemitério.
3. **Jutsu contínuo:** vale enquanto estiver em jogo. O dono pode quebrá-lo para iniciar outro, e o adversário pode quebrá-lo por efeito.

### 7.6 Campo
1. Paga o custo, entra virado para cima e abre resposta.
2. Cada jogador tem a própria zona. O Campo de um não substitui o do outro.
3. Um Campo novo do mesmo jogador manda o antigo para o cemitério.
4. A carta diz se o efeito vale para o dono ou para os dois.

## 8. Campeões

1. Começam no deck, são comprados e invocados como qualquer personagem, pelo custo original.
2. Têm uma **habilidade contínua**, uma **habilidade ativa** e uma **magia de assinatura**.
3. A **ativa** custa Chakra, só pode ser usada 1 vez por turno e não gasta o ataque, salvo texto. Só pode ser usada **no próprio turno**, salvo quando a carta diz o contrário. Hoje a única exceção é o Espelho d'Água do Yagura, usado quando um ninja adversário ataca.
4. Nunca há duas cópias do mesmo Campeão do mesmo jogador em campo ao mesmo tempo. Se os dois usam o mesmo Campeão, cada um pode ter o seu. Campeões diferentes podem estar juntos.
5. Derrotado, vai para o cemitério, sem penalidade de custo. Só volta por outra cópia ou por efeito de carta.

**Magia de assinatura**
1. Enquanto o Campeão está fora de campo, todas as cópias dele na mão são o próprio Campeão.
2. Enquanto ele está em campo, as outras cópias dele, na mão ou compradas depois, viram a magia de assinatura.
3. Cada Campeão transforma só as próprias cópias.
4. Quando ele sai de campo por qualquer motivo, as cópias voltam a ser o Campeão.
5. A magia conta como **Técnica** e segue as regras dela. Por isso ativa efeitos como a Hōsenka do Sasuke.
6. Depois de usada, volta embaralhada ao deck em vez de ir para o cemitério.
7. A magia não pode invocar o Campeão.

## 9. Combate

### 9.1 Quem pode atacar e o quê
1. Cada ninja ataca 1 vez por turno do dono, salvo Ataque Duplo, Mobilizar ou texto da carta, e volta a poder atacar no início do próximo turno dele.
2. Um ninja não ataca no turno em que entra em campo (**enjoo de invocação**), salvo com Ímpeto ou texto da carta. Vale para todo ninja que entra: invocado, revivido ou criado por efeito.
3. Se o adversário tem ninjas em campo, o ataque vai contra um ninja. O atacante escolhe o alvo, respeitando Guardião e Camuflagem.
4. Se o adversário não tem ninjas em campo, ou se **todos** os ninjas dele estão camuflados, o ataque pode ir direto ao jogador, com dano igual ao ATK. A exceção é o Guardião camuflado, que ainda obriga o ataque de quem pode atingi-lo.
5. Com pelo menos um ninja adversário visível em campo, só ataca direto quem tem efeito para isso, como Infiltração. O dano que sobra de um combate não passa para o jogador, salvo com Sobrepujar (seção 11) ou texto de carta.

### 9.2 Passo a passo
1. O atacante declara quem ataca e qual é o alvo.
2. Se o atacante está camuflado, o defensor escolhe se bloqueia com um ninja que tenha Camuflagem ou Sensor.
3. O **defensor** responde primeiro, ou passa.
4. O **atacante** pode responder, mesmo que o defensor tenha passado.
5. A cadeia resolve.
6. Se o ataque ainda vale, resolvem os efeitos que a carta coloca "antes do combate". Só agem aqui os que dizem isso por escrito.
7. O atacante causa dano igual ao próprio ATK. **O defensor só revida se sobreviver ao golpe:** aí ele causa dano igual ao próprio ATK. Se cair, não causa esse dano, nem o que vem dele, como a Paralisia ou o Mar de Papel.
8. Quem ficou com 0 de HP ou menos é derrotado. Um defensor que um efeito mantém em campo, como um Coração Roubado do Kakuzu, sobreviveu e revida. O dano de efeitos do combate, como o 1 do Escudo de Areia do Gaara, não é revide: fere o atacante mesmo que o defensor caia.
9. Um atacante com Camuflagem a perde, mesmo que o ataque tenha sido cancelado (seção 11.1).

Exemplo: Tsume 4/5 ataca Kotetsu e Izumo 2/4 sem Barreira. Kotetsu e Izumo são derrotados e não revidam, e a Tsume continua com 5 de HP. Se eles tivessem 5 de HP, ficariam com 1, revidariam, e a Tsume ficaria com 3.

### 9.3 Ataques alterados
- **Combate sem ataque (Banshō Ten'in):** os dois ninjas causam dano ao mesmo tempo, porque ninguém atacou, e não conta como ataque nem gasta o ataque de ninguém.
- **Cancelado:** ninguém sofre dano, e aquele ninja perde o ataque do turno. O jogador continua o turno.
- **Redirecionado:** o combate acontece normalmente com o novo alvo.
- **Alvo que sai de campo antes do combate:** o ataque se perde, como um ataque cancelado. O atacante não escolhe outro alvo.

## 10. Respostas e cadeia

**Abrem resposta:** invocar, jogar Técnica, jogar Suporte, jogar Campo, usar habilidade ativa e declarar ataque.

**Não abrem resposta:** colocar carta virada para baixo, passar de fase e encerrar o turno.

1. O jogador faz uma ação por vez. Se ela abre resposta, o adversário pode responder ou passar.
2. Cada resposta também pode ser respondida, até um jogador passar.
3. A cadeia resolve **de trás para frente**: a última carta jogada resolve primeiro.
4. Entram na cadeia: Respostas da mão, Armadilhas viradas e habilidades ativas de Campeões, estas só no turno do dono, salvo texto da carta. Técnicas não entram.
5. Se uma carta perde o alvo, só ela falha. Vai para o cemitério, e o Chakra é perdido. O resto da cadeia continua.
6. **Anular** só atinge Técnicas e Respostas, nunca habilidades ativas. Só três cartas anulam: Interromper Selos, Absorção de Chakra e Preço da Areia.
7. No jogo online, a janela é pulada quando o jogador não tem carta ou Chakra para responder.

### 10.1 Efeitos automáticos
São os que ativam sozinhos, como Ao entrar, Ao morrer, Do Além e os de início e fim de turno.

1. Um efeito automático **nunca interrompe uma cadeia**. Ele espera a cadeia terminar e então entra na fila.
2. Quando vários ativam juntos, resolvem um por vez, nesta ordem:
   1. os do jogador do turno;
   2. os do adversário.
3. Entre os do mesmo jogador, a ordem é: ninjas em campo, Suportes, Campo e, por último, cartas que ativam do cemitério.
4. Dentro de cada grupo, vem primeiro o da carta que chegou antes.
5. A ordem é automática. O jogador não escolhe.
6. **Efeitos que trocam uma derrota por outra coisa agem na hora**, sem esperar a fila. Exemplos: Corações Roubados (Kakuzu), Reencarnação (Orochimaru), Núcleo Vivo (Sasori), Imortal (Hidan), o vínculo do Haku com o Zabuza, Clone Falso e Sacrifício Leal.

**Exceções já aprovadas:**
- **Do Além:** se duas cartas chegarem juntas ao cemitério, o dono escolhe qual ativa, por causa do limite de 1 por turno.
- **Troca de Pele:** o Ao morrer do ninja ativa antes de ele voltar ao campo.

## 11. Palavras-chave

Quando há X, o número vem escrito na carta.

| Palavra-chave | Regra |
|---|---|
| **Ímpeto** | Pode atacar no turno em que entra. Não dá ataques extras. |
| **Ataque Duplo** | Pode atacar 2 vezes por turno. |
| **Sobrepujar** | No primeiro ataque do ninja em cada turno, se o alvo for um ninja, o dano que passar do HP dele vai para a vida do adversário. Não vale ao revidar. A Barreira segura tudo, e reduções de dano diminuem a sobra. Um ataque cancelado conta como o primeiro. |
| **Guardião** | O adversário precisa atacá-lo antes dos outros ninjas. Infiltração e Hiraishin passam por ele e vão direto ao jogador. Um Guardião camuflado só obriga o ataque de quem pode atingi-lo (Camuflagem ou Sensor). |
| **Barreira** | Anula o primeiro dano que receber e some. Não acumula: o ninja tem no máximo uma por vez. |
| **Regeneração X** | Cura X de HP no início do turno do dono. Não soma: com duas, vale a maior. |
| **Golpe em Área X** | Ao atacar, causa X de dano também aos ninjas adjacentes ao alvo. |
| **Paralisia** | Ao causar dano em combate, paralisa o alvo no próximo turno dele. Ver Paralisado, na seção 12. |
| **Genjutsu X** | Ao atacar um ninja de custo X ou menor, ele não revida e fica em ilusão até o fim do próximo turno dele. Contra custo maior, não funciona e o alvo revida. |
| **Dreno de Chakra X** | Ao causar dano a um **ninja em combate**, o adversário começa o próximo turno com X de Chakra a menos. Drenos não se somam: vale só o maior do turno. Ataque direto não drena. |
| **Maldição X** | Ao entrar, coloca X marcadores de Maldição no adversário. |
| **Infiltração** | Pode atacar o jogador diretamente mesmo com ninjas adversários em campo. |
| **Desgaste X** | Sempre que atacar, o adversário descarta X cartas do topo do deck. |
| **Roubo de Vida** | Ao causar dano, você recupera a mesma quantidade de vida, até 20. |
| **Sensor** | Pode atacar e bloquear ninjas camuflados, mesmo sem ter Camuflagem. |
| **Camuflagem** | Ver 11.1. |
| **Gedō Mazō** | Ver 13.2. |

### 11.1 Camuflagem
1. Um ninja camuflado só pode ser atacado por ninjas com Camuflagem ou Sensor.
2. Ele ataca escolhendo um alvo normalmente. Só ninjas com Camuflagem ou Sensor podem bloquear; aí o combate é contra quem bloqueou, e ele revida se sobreviver. Isso vale também quando o camuflado ataca o jogador direto.
3. Sem bloqueio, o alvo escolhido sofre o dano e **não revida**.
4. **Quem ataca se revela.** Depois do combate, o atacante perde a Camuflagem até o início do próximo turno do dono. Ataque cancelado também revela. Bloquear não revela. Vale também para a Camuflagem dada por equipamento, como a Máscara de Caçador-nin: ela volta no início do próximo turno do dono.
5. **Mais de um ataque no turno:** a partir do segundo ataque, o ninja já está visível. O ataque segue as regras normais, e o alvo revida. Vale para Ataque Duplo, Mobilizar e ataques extras de cartas.
6. Um efeito que dê Camuflagem depois disso esconde o ninja de novo. Exemplos: Passo na Névoa na Principal 2 e Névoa Oculta.
7. Técnicas e outros efeitos podem escolher um camuflado como alvo.
8. Efeitos que removem palavras-chave tiram a Camuflagem.
9. **Campo só com camuflados não protege o jogador:** se todos os ninjas do adversário estão camuflados, os seus podem atacá-lo diretamente. Se houver também um ninja visível, valem as regras normais.

### 11.2 Momentos em que efeitos ativam

| Rótulo | Quando ativa |
|---|---|
| **Ao entrar** | Quando o ninja entra em campo de qualquer forma: invocado, revivido ou criado por efeito. |
| **Contínuo** | Enquanto a carta estiver em campo. |
| **Ao morrer** | Quando o ninja em campo é derrotado de qualquer forma: combate, Técnica, efeito ou sacrifício. Não custa Chakra. |
| **Do Além** | Só no momento em que a carta chega ao cemitério, vinda do campo, da mão ou do deck. Não custa Chakra. Limite de 1 por turno; se chegarem duas juntas, o dono escolhe. A carta continua no cemitério. |
| **Início e fim do turno** | Nas fases 1 e 6 do turno. |

- **Do Além em Técnicas** só ativa se a carta chegar ao cemitério sem ter sido usada.

## 12. Estados, marcadores e termos

| Termo | Significado |
|---|---|
| **Paralisado** | Não ataca nem usa habilidade ativa. A contínua e a magia de assinatura continuam valendo. Ele ainda revida quando é atacado. Duração em 12.1. |
| **Em ilusão** | Não ataca nem usa habilidade ativa. Causa 0 de dano quando é atacado e perde palavras-chave e efeitos. Se sofrer outro dano, desperta, salvo texto da carta (Tsukuyomi). |
| **Envenenado** | Sofre 1 de dano no início de cada turno do dono. Não acumula no mesmo ninja. |
| **Efeito negativo** | O que uma carta adversária colocou no ninja: Paralisia, ilusão, Veneno, redução de ATK ou HP. Não inclui marcadores de Maldição nem custos da própria carta. |
| **Marcador de Maldição** | Fica no jogador. Ele perde 1 de vida por marcador no início do turno dele. Limite de 3; os marcadores não saem sozinhos. |
| **Selo Explosivo** | Cada selo é escondido, ao acaso, em uma das próximas 5 cartas do deck adversário (ou nas que restarem, se forem menos). Quem compra a carta sofre 1 de dano por selo. Se o deck for embaralhado, o selo continua na mesma carta. Se a carta sair do deck de outro jeito, o selo se perde sem explodir. |
| **Cauda, Sintonia, Coração Roubado** | Contadores próprios do Naruto Jinchūriki e da Gedō Mazō, do Killer Bee e do Kakuzu. |
| **Ferido** | Ninja que está com menos HP do que o máximo dele. |
| **Aliado** | Outro ninja seu, nunca o próprio. |
| **Sacrificar** | Derrotar um ninja seu para pagar um efeito. Conta como ser derrotado. |
| **Reviver** | Trazer um ninja do cemitério para o campo. Ele entra com o HP cheio e sem os bônus que tinha antes, salvo texto da carta. Ativa o Ao entrar e tem enjoo de invocação. |
| **Jogar da mão** | Invocar um ninja da mão, pagando o custo. Rede de Captura e Cimento (Kurotsuchi) só valem para ninjas jogados da mão, não para revividos nem criados por efeito. |
| **Perder HP** | Não é sofrer dano. Não gasta a Barreira, não é reduzido e não ativa efeitos de quem sofre dano. Com 0 de HP, o ninja é derrotado do mesmo jeito. |
| **Devolver** | Mandar um ninja de volta para a mão do dono. Não é ser derrotado: não ativa Ao morrer, e o ninja perde o dano, os bônus, os contadores e os estados. Os equipamentos dele vão para o cemitério. Ninjas criados por efeito somem, mas contam como devolvidos. |
| **Controlar** | Usar um ninja do adversário como seu. Ele tem enjoo de invocação, salvo quando a carta diz que pode atacar (Marca da Serpente). Derrotado, vai para o cemitério do dono original. Não dá para controlar um Campeão que você já tem em campo. |
| **Banir** | A carta sai da partida e não pode ser revivida. |

### 12.1 Duração da Paralisia
1. **"Por 1 turno"** vale até o fim do próximo turno do dono do ninja.
2. **"Por 2 turnos"** vale até o fim dos dois próximos turnos do dono.
3. Se o ninja for paralisado durante o turno do próprio dono (Jutsu da Sombra, Rede de Captura), ele fica preso no resto desse turno e também em todo o período acima. O turno em andamento não entra na conta.

### 12.2 Reduções de dano
**Reduções de dano iguais não se somam.** Iguais são as que tiram o mesmo valor: vale só uma. Exemplo: Barreira de Quatro Pilares e Shamon juntos reduzem 1, não 2.

**Reduções de dano diferentes se somam.** Exemplo: uma de 1 e uma de 2 tiram 3. Mesmo assim, um dano reduzido causa sempre no mínimo 1. A Barreira não é uma redução: ela anula o dano inteiro.

### 12.3 Regras de cartas específicas
**Marionetes sem o Kankurō:** sem ele em campo, só não atacam as que ele cria (Karasu, Kuroari e Sanshōuo). As outras atacam normalmente.

**Fios de Chakra (Kankurō):** o +1/+1 por equipamento vale enquanto ele está em campo, e some se ele sair ou cair em ilusão. Ao perder o bônus, a vida da marionete só cai se passar do novo máximo. Os equipamentos só voltam para a mão se o Kankurō continuar em campo: se ele cair no mesmo golpe que a marionete, vão para o cemitério. Com a mão cheia (10 cartas), também.

**Invocar Marionete (Kankurō):** o equipamento vem do deck, à escolha do dono, e o deck é embaralhado. Sem equipamento que sirva no deck ou sem espaço livre na fileira de trás, a marionete entra sem ele.

**Kuro Higi (Kankurō):** olha se Karasu e Kuroari estão em campo quando a magia resolve.

**Névoa Venenosa (Hanzō):** o veneno ao entrar pega quem está em campo naquela hora, com ou sem Barreira. Em combate, vale para qualquer ninja do dono do Hanzō, atacando ou revidando, com ele em campo, e só se o golpe causar dano e o alvo sobreviver. O -1 de ATK some se o Hanzō sair de campo ou cair em ilusão; o Veneno fica. O Veneno não se acumula, e um ninja devolvido à mão volta sem ele.

**Salamandra Filhote:** o +2 vale só ao atacar, não ao revidar.

**Kishō Tensei (Chiyo):** o sacrifício é parte do custo: acontece ao usar, antes das respostas, e a escolha de quem volta também. O ninja sacrificado já está no cemitério nessa hora, então pode ser ele mesmo quem volta. O ninja revivido entra quando a habilidade resolve, antes do Ao morrer do sacrificado. Um criado por efeito conta com o custo escrito nele. Um Campeão que já está em campo não pode ser revivido.

**Nada se Perde (Chiyo):** vale para qualquer sacrifício do dono no turno dele, inclusive o da própria Chiyo, com ela em campo na hora. O Chakra recuperado não passa do máximo.

**Troca de Vida:** o sacrifício é parte do custo e acontece ao jogar a carta. Se ela for anulada, o ninja não volta.

**Formas do Killer Bee:** ao mudar de forma, ele mantém o dano sofrido e os bônus. Só soma a diferença de ATK e HP entre as formas. Exemplo: um 4/6 com 3 de HP que vira 5/7 fica com 4 de HP.

**Portões do Rock Lee:** o primeiro uso custa 3 de Chakra e abre o 1º e o 2º; o 3º custa 4, o 4º custa 5 e o 5º custa 6. Com o Maito Gai em campo, cada uso custa 1 a menos. Quando se fecham, ele perde o +3 de ATK dos portões e pode abri-los de novo, desde o início e pelo custo inicial. O bônus da contínua por sobreviver a combates fica. Rock Lee só tem Sobrepujar com o 5º portão aberto, e aí vale nos dois ataques.

**Lótus Primária (Rock Lee):** dá só o Ataque Duplo. Os dois ataques têm Sobrepujar apenas se o 5º portão estiver aberto.

**Desenho do Sai (Chōjū Giga):** não é um ninja. Ocupa um espaço da fileira da frente até o fim do turno, não ataca e não pode ser atacado.

**Clone na Frente e Clone Explosivo:** sacrificar o clone é parte do custo e acontece ao jogar a carta. Se ela falhar, o clone não volta. No Clone na Frente, o Naruto ainda sofre no mínimo 1: se sobreviver, ganha a cauda. A redução vale só para o dano do combate, não para efeitos "antes do combate".

**Esferas de Vácuo:** os 3 pontos são distribuídos ao jogar a carta, antes da resposta do adversário. Cada ninja recebe a parte dele de uma vez só. Se um dos alvos sumir, a parte dele se perde e os outros ainda sofrem.

**Ondas de Vácuo em Série:** são dois danos separados. O primeiro pode gastar uma Barreira e o segundo já fere.

**Lâmina Voadora:** o dano de combate do ninja passa pela Barreira, que não é gasta.

**Experiência Compartilhada (Naruto, Modo Sábio):** só o primeiro clone derrotado em cada turno conta, seja no turno de quem for. Se ele caiu sem o Naruto em campo, os clones não crescem naquele turno. Sacrificar um clone conta como derrota.

**Mil Jutsus (Kakashi, Ninja que Copia):** só vale a primeira Técnica do adversário no turno. Se ela for uma Transformação ou uma assinatura, nada é copiado naquele turno. A cópia dispensa qualquer ninja exigido, inclusive o de elemento, mas não o que faz parte do custo, como sacrificar um clone. Depois de usada, ela some: não vai para o cemitério. Com a mão cheia, a cópia se perde.

**Olho que Copia (Kakashi, Ninja que Copia):** copia uma palavra-chave que o alvo tem naquele momento e que o Kakashi ainda não tem. Uma Barreira já gasta não pode ser copiada. A Barreira copiada some no fim do prazo, se não for usada antes.

**Corações Roubados (Kakuzu):** ele entra em campo sem nenhum, e o máximo é 4. Ganha 1 quando derrota um ninja adversário em combate, atacando ou revidando, inclusive um criado por efeito. Ganha 1 também sempre que o dono dele sacrifica um aliado com o Kakuzu em campo. Aliado que cai em combate ou por dano não é sacrifício. Nas Máscaras Elementais, o Coração Roubado gasto volta se o alvo cair, mas não vem outro junto. Ninjas derrotados pelo Jiongu não dão Coração Roubado. No dano letal, ele gasta 1 na hora e fica com 3 de HP, e quem o atacou não o derrotou. Se estava defendendo, ele sobreviveu e revida. Sem nenhum, é derrotado. Outra cópia que entrar depois começa do zero.

**Mar de Papel (Konan):** vale quando ela ataca, quando revida e quando ataca o jogador diretamente. Se uma Barreira anular o dano, nenhum selo é escondido. O número de selos em cada deck é público; as cartas em que eles estão, não.

**Ritual de Jashin (Hidan):** o limite de 3 vale por turno, no turno de quem for, e conta igual para o jogador e para o ninja que o feriu. O dano que derrota o Hidan também conta. O ninja só sofre o dano se foi ele mesmo que feriu: em combate, com Golpe em Área ou com a habilidade dele. Técnicas, armadilhas, Veneno e o dano que você causa no próprio Hidan atingem só o jogador. Um ninja que sai de campo antes não sofre nada.

**Imortal (Hidan):** vale uma vez para cada vez que ele entra em campo, e só contra dano; sacrifício não é dano. Em ilusão, não vale. Se ele estava defendendo, sobreviveu e revida. Com o Círculo da Maldição ativo, o Círculo o segura primeiro, e o Imortal não é gasto.

**Círculo da Maldição (Hidan):** o dano que passa pelo Círculo não passa por outro. Com dois Hidans, um no Círculo do outro, ele chega ao segundo e para.

**Rinne Tensei (Nagato):** ao entrar, ele revive qualquer ninja seu de custo 5 ou menor do cemitério, com o HP cheio. No início do turno, só vale quem foi derrotado desde o começo do seu turno anterior, mesmo que o Nagato ainda não estivesse em campo, e o ninja volta com 1 de HP. Quem volta ativa o Ao entrar e tem enjoo de invocação. Criados por efeito não voltam. Em ilusão, o Nagato não revive ninguém. Sem espaço livre no campo, ninguém volta.

**Força Vital e Sacrifício Final (Nagato):** os 2 de HP da Força Vital são perdidos, não são dano: Barreira e reduções não valem. Com 2 de HP ou menos, o Nagato cai, e o aliado é curado mesmo assim. No Sacrifício Final, o Nagato é banido primeiro, e o espaço dele já serve para um dos revividos. Banido não é derrotado.

**Vínculo da Vida:** os 2 de HP a mais só mudam algo para quem voltaria sem o HP cheio, como no Rinne Tensei do início do turno. Duas cópias não se somam.

**Devoto de Jashin e Sacerdote de Jashin:** causar o dano é opcional. O dano do Sacerdote no fim do turno conta no limite do Ritual daquele turno.

**Recrutador da Akatsuki:** as cartas que não forem para a mão continuam no topo do deck, na mesma ordem.

**Seis Caminhos (Pain):** o Caminho surge no início do turno do dono, com o Pain em campo e sem estar em ilusão. Cada um surge uma vez por partida, mesmo que outra cópia do Pain entre depois. Sem espaço livre, nada surge, e ele continua disponível. Ele entra com enjoo de invocação, e só o Animal, com Ímpeto, ataca no mesmo turno.

**Banshō Ten'in (Pain):** o dono escolhe o Caminho quando a habilidade resolve. É um combate, mas não um ataque: o Guardião não o desvia, armadilhas e respostas a ataques não valem, e o Caminho não usa Golpe em Área. O Caminho bate primeiro, e o ninja puxado só revida se sobreviver. Funciona com um Caminho que acabou de surgir ou que já atacou, e não gasta o ataque dele.

**Shinra Tensei (Pain):** só o Pain que está em campo quando a magia resolve fica sem atacar no turno seguinte do dono. Ele ainda pode atacar no turno em que a usou, revidar e usar a habilidade ativa.

**Rei do Inferno e Chamado dos Caminhos:** criam de novo só Caminhos que foram derrotados. O Caminho volta inteiro, sem os bônus que tinha, e pode ser recriado outra vez se cair de novo. Um Caminho devolvido à mão some e não foi derrotado, então não volta.

**Oito Portões (Maito Gai):** são três usos: portões 1 a 6, depois o 7º e depois o 8º. No turno do 8º, os dois ataques têm Sobrepujar, e ele é sempre derrotado no fim do turno, mesmo que um ataque seja cancelado. A Barreira não o salva, porque ser derrotado não é sofrer dano. Outra cópia que entrar depois começa com os portões fechados.

**Nunchaku:** o adversário perde a vida se o primeiro ataque do ninja no turno derrotar pelo menos um ninja, inclusive por Golpe em Área. Dois Nunchakus no mesmo ninja somam.

**Izanagi (Danzō):** vale uma vez por turno, seu ou do adversário. Ele não sai de campo nem conta como derrotado. Sem Olhos, a carta da Raiz banida é a primeira que caiu no cemitério. Em ilusão, o Danzō não usa o Izanagi. Ele também não o salva de efeito que devolve à mão, bane ou sacrifica.

**Transplante de Sharingan (Danzō):** o ninja é sacrificado ao pagar a habilidade, e o Danzō não pode sacrificar a si mesmo. Com 3 Olhos, ainda dá para usar, só para comprar a carta.

**Marcas do Hiraishin (Minato):** ficam em um espaço da frente do adversário, com ou sem ninja, à vista dos dois. Marcam o espaço, não o ninja: valem para quem estiver nele, e ficam quando o ninja sai. No máximo 3 de uma vez, uma por espaço. Só saem quando são gastas, e continuam mesmo sem o Minato em campo.

**Relâmpago Amarelo (Minato):** contra um ninja em espaço marcado, o Minato pode atacá-lo mesmo com outro Guardião em campo ou camuflado, e não leva revide. A Marca só é gasta se ele derrotar o ninja em combate; aí ele pode atacar de novo, quantas vezes conseguir repetir. Com um espaço marcado vazio, ele pode atacar o jogador; a Marca gasta é a do primeiro espaço vazio, da esquerda para a direita. Se o adversário não tem ninjas, o ataque direto é o comum e não gasta Marca. Em ilusão, nada disso vale.

**Barreira de Espaço-Tempo:** responde a qualquer ataque, ao jogador ou a um ninja, e pode mandar o golpe para o próprio atacante, se ele estiver marcado. O dano é o ATK do atacante quando ela resolve. Se a Marca já tiver sido gasta por outra resposta, o ataque é cancelado, mas ninguém sofre o golpe.

**Segundo Passo:** gasta todas as Marcas de espaços com ninjas; as de espaços vazios ficam.

**Selamento dos Quatro Símbolos Reverso:** destruir não é dano, então Barreira e reduções não protegem. O próprio Danzō é sacrificado, sem Izanagi. Até o fim do próximo turno dele, o adversário não põe ninjas em campo de nenhum jeito: nem da mão, nem do cemitério, nem criados por efeito.

**Fū e Olho de Shisui:** o ninja escolhido não ataca no próximo turno do dono. Ele ainda revida, bloqueia e usa a habilidade ativa.

**Correntes (clã Uzumaki):** ficam no ninja até ele sair de campo, até 3. Tiram ATK só enquanto a Kushina estiver em campo e com a contínua valendo; o desconto no custo para o Shiki Fūjin vale sempre.

**Shiki Fūjin (Kushina):** o ninja é sacrificado ao pagar a magia, e pode ser a própria Kushina. O custo do alvo é o impresso, menos 1 por Corrente. Para prender, é preciso um Uzumaki seu em campo sem ninguém preso; sem ele, a magia sela só os braços. O preso sai de campo sem ser derrotado: não ativa Ao morrer, e os bônus, equipamentos e Correntes dele acabam.

**Braços selados:** o ninja perde a contínua e a ativa enquanto estiver em campo, e não serve de exigência para jutsu de elemento ou estilo. Ele mantém as palavras-chave, ataca, revida e ainda permite usar a magia de assinatura.

**Jinchūriki e Fúria:** a Fúria sobe no início do turno do dono do Jinchūriki. Com 3, o preso volta com o HP cheio. Se o Jinchūriki cair ou voltar para a mão, o preso volta com o HP que tinha ao ser preso. Nos dois casos ele não ativa Ao entrar. Sem espaço, ou com o mesmo Campeão já em campo, ele vai para a mão do dono. Um Jinchūriki derrotado com o preso vale 2 caudas para o Gedō Mazō.

**Romper o Selo:** quem joga escolhe os alvos e quanto dano vai em cada um. O dano é de Técnica, então Barreira e reduções valem.

**Herança da Kyūbi:** pode ser usada em resposta a um ataque ou a uma carta. O selo continua Perfeito se era Perfeito. Se o Uzumaki que ia receber sair de campo antes, a carta se perde.

**Selo dos Oito Trigramas:** só vale quando o Jinchūriki é derrotado ou sacrificado, não quando a Fúria chega a 3 nem quando ele volta para a mão.

**Pesos de Treino:** tirar os pesos só é possível no próprio turno, não custa Chakra e não abre resposta. Funciona mesmo com o ninja paralisado ou em ilusão. Não livra o Rock Lee da paralisia que vem do 5º portão.

**Desarmar Armadilhas:** o alvo é escolhido ao jogar a carta. Uma carta virada é escolhida sem ser vista e, destruída, vai para o cemitério virada para cima, sem fazer efeito.

**Reconhecimento:** só quem jogou vê as cartas, e continua vendo enquanto elas ficarem viradas. Armadilhas colocadas depois não são vistas. Sem carta virada, ele só compra.

**Algemas de Chakra:** o ninja não ataca nem usa a ativa no próximo turno do dono. Ele ainda revida.

**Contragolpe:** se o ninja cair, ele revida com tudo o que vem do dano dele, como a Paralisia ou o Mar de Papel. Em ilusão ou sob Genjutsu, ele não revida.

**Quebra-Armas e Sabotagem:** a carta destruída vai para o cemitério, mesmo com o Kankurō em campo. O ninja perde o bônus na hora, sem ser derrotado por isso. A Sabotagem não anula nada: o Suporte ou o Campo entra e é destruído em seguida. Não vale para equipamento colocado por habilidade.

**Chuva de Kunais:** conta ninjas diferentes. Só pode ser ativada no ataque do segundo ninja do turno, e fere todos os que já atacaram e continuam em campo, inclusive ele.

**Correntes de Aço:** o ATK 5 conta com os bônus que o ninja tem ao declarar o ataque.

**Selo Protetor:** vale quando o alvo é escolhido ao jogar a carta, inclusive na magia de assinatura. Técnicas que atingem todos, ou que escolhem o alvo só ao resolver, não a ativam. A Barreira só segura dano: outros efeitos da Técnica acontecem, e a Barreira que sobrar fica no ninja.

**Selo de Exaustão:** só pode responder logo depois da ativa. Se o Campeão sair de campo antes, não acontece nada.

**Brecha na Defesa:** é a única armadilha usada no próprio ataque. O Guardião volta no fim do turno; a Barreira, não.

**Clone Falso:** o ninja salvo sobreviveu: se defendia, revida, e o Naruto (Jinchūriki) ganha a cauda. Vale para os dois ninjas do combate, inclusive no Banshō Ten'in, mas não para quem é atingido por Golpe em Área.

**Neji (Genin):** o ninja que sofre dano dele perde as palavras-chave que tem, inclusive a Barreira, até o fim do próximo turno do dono. Se o dano aconteceu no turno do próprio dono, esse turno não entra na conta. Uma Barreira ou um Ataque Duplo ganhos depois valem normalmente. Vale quando ele ataca e quando revida.

**Vento Contrário (Temari, Jōnin):** vale para os ninjas devolvidos com ela em campo. Se o ninja voltar durante o turno do próprio dono, por exemplo com o Redemoinho Cortante, o turno em andamento não entra: ele custa 1 a mais no turno seguinte do dono. A magia de assinatura não fica mais cara. As três luas do leque se abrem só com ela em campo, no turno de quem for; se ela sair, a próxima cópia começa sem nenhuma.

**Kamaitachi (Temari, Jōnin):** o limite de custo conta as luas abertas ao usar. O ninja volta para a mão primeiro; depois, a lufada causa 1 de dano a todos os outros ninjas em campo, dos dois lados, menos à própria Temari. Se o alvo sumir antes, não há lufada.

**Cem Marionetes (Sasori):** vale para qualquer marionete que entra no campo do dono com o Sasori já presente, seja carta ou criada por efeito. O +1/+1 fica mesmo se ele sair depois. As que já estavam em campo não ganham.

**Núcleo Vivo (Sasori):** vale uma vez para cada vez que ele entra em campo. O dono escolhe qual marionete cai, logo depois do golpe, entre as que estavam em campo quando ele seria derrotado; se só havia uma, ela cai sem perguntar. Se uma delas já caiu no mesmo golpe (Golpe em Área, Dragão de Fogo), foi ela no lugar dele, e o jogo não pergunta. Ela conta como derrotada, então o Ao morrer dela ativa. Se ele estava defendendo, sobreviveu e revida.

**Marionete Humana (Sasori):** a escolha é feita ao usar a habilidade. A marionete tem o custo do ninja original, entra com enjoo de invocação e não ativa o Ao entrar dele. Só a característica Marionete vale nela. Ao sair de campo, ela some, e a carta original continua banida.

**Marionete Escudo:** responde a um ataque do adversário, contra um ninja ou direto ao jogador. O combate acontece com a marionete escolhida, mesmo que haja um Guardião em campo.

**Kirikiri Mai (Temari, Jōnin):** os ninjas são escolhidos quando a magia resolve. O segundo é opcional.

**Naruto (Jinchūriki) devolvido:** ele não foi derrotado, então as caudas se perdem e a próxima cópia não as recebe.

**Jutsu de Substituição:** só responde a ataque contra um ninja, não a ataque direto ao jogador.

**Tsukuyomi:** a ilusão dele não acaba quando o ninja sofre dano. Se ela for retirada antes (Sakura, Pesos de Treino), os 2 de dano do fim também não acontecem.

**Visão do Inferno:** o ninja em ilusão não ataca, então o ataque dele é cancelado.

**Efeitos com moeda** são raros e trazem sempre a chance escrita na carta.

## 13. Fim da partida

### 13.1 Quando verificar
1. O jogo verifica vitória e derrota depois de cada ação, de cada elo da cadeia e de cada efeito automático. Quem completa a condição primeiro vence na hora.
2. Um jogador perde quando a vida dele chega a 0 ou menos.
3. Os dois com 0 ou menos na mesma verificação: empate.
4. Duas vitórias especiais na mesma verificação: empate.
5. Vitória especial e derrota por vida na mesma verificação: vence quem completou a vitória especial com vida acima de 0. Se a dele também zerou, empate.
6. Não há limite de turnos.

### 13.2 Vitórias especiais
**Naruto Uzumaki, Jinchūriki da Kyūbi.** Com 9 caudas nele, o dono vence. As caudas continuam contando se ele for derrotado: a próxima cópia volta com o ATK e os efeitos das caudas, mas com 3 de HP. Os efeitos de cada etapa estão na carta.

**Gedō Mazō.** Quando um ninja com esta palavra-chave derrota um ninja adversário, sela 1 cauda, ou 2 se o derrotado for Bijū ou Jinchūriki. Com 9 caudas seladas, o jogador vence.
- Contam derrotas em combate e por habilidade do próprio ninja.
- Derrotas por magia de assinatura não contam, porque ela é uma Técnica.
- Um ninja derrotado por um Pássaro de Argila conta enquanto o Deidara estiver em campo.
- Derrotar ninjas criados por efeito não conta.
- O contador é do jogador e continua mesmo que o ninja seja derrotado.

### 13.3 Tempo e conexão
**Relógio suspenso por tempo indeterminado (decisão de 28/12/2026).** Durante os testes, não há limite de tempo em jogada nenhuma, nem na troca inicial, nem nas respostas. Vale contra o computador e online. As regras 1 a 6 abaixo ficam guardadas e podem voltar; na regra 7, o tempo também não corre.

1. Cada jogada tem no máximo 20 segundos. O relógio recomeça a cada jogada e não corre durante as animações.
2. Se o tempo acaba no turno do próprio jogador, o turno passa para o outro. Uma escolha que estava pendente fica com a primeira opção.
3. Se o tempo acaba numa resposta durante o turno do adversário, só a resposta é passada. O turno do adversário continua.
4. Cada ausência tira 5 segundos do tempo por jogada desse jogador: 15 depois da primeira e 10 depois da segunda. O mínimo é 10.
5. Cada ação feita no prazo, inclusive passar ou encerrar, devolve 5 segundos, até voltar a 20.
6. Na troca inicial, quem não decide em 20 segundos fica com a mão, sem penalidade.
7. Quem se desconecta tem 60 segundos para voltar. O tempo continua correndo, com as mesmas penalidades. Sem voltar, perde.
8. Desistir é derrota.
9. Partidas entre amigos podem ter outros tempos ou nenhum. Isso não afeta as ranqueadas.

**Regra original, suspensa por tempo indeterminado (decisão de 25/12/2026).** Não vale hoje, mas pode voltar no futuro:
- O turno dura 90 segundos e termina sozinho quando o tempo acaba. Três turnos seguidos assim são derrota.
- Cada janela de resposta dura 15 segundos. Sem resposta, conta como passar.

### 13.4 Já decidido para a tela
- Mostrar quais ninjas ainda podem atacar.
- Ao ampliar uma carta que remove efeitos negativos, listar quais efeitos ela remove.
- Campeões têm borda diferente. A magia de assinatura aparece numa segunda face da carta.
- O título da versão fica abaixo do nome.

## 14. Pontos em aberto e anotações

### 14.1 Perguntas em aberto

Nenhuma. As perguntas P01 a P38 já foram decididas.

### 14.2 Decisão adiada
O corte dos ninjas do Fogo (hoje 67) fica para antes do lançamento. A proposta está em `cartas/fogo_cortes_proposta_v1.md`.

### 14.3 Regra para criar cartas
Um jutsu que já é de um Campeão (contínua, ativa ou assinatura) não vira carta comum. Armas ficam fora dessa regra: a Samehada é a contínua do Kisame e também uma das Espadas da Névoa.

### 14.4 O que mudou nas cartas em relação aos arquivos antigos
**Características:** Itachi (Akatsuki) e Deidara ganharam Akatsuki. Naruto (Jinchūriki da Kyūbi) ganhou Jinchūriki e, na versão 2.2, Fūton. Na versão 2.3, Kakashi (ANBU), Itachi (Akatsuki), Iruka (Chūnin) e Naruto (Genin) ganharam Ninjutsu. Na versão 2.4, os ninjas dos quatro decks do jogo ganharam os elementos da lista aprovada em 24/12/2026; Rock Lee fica só com Taijutsu. Na versão 2.5, os ninjas novos dos decks de Rock Lee, Naruto Modo Sábio, Rasa e Itachi ganharam elementos, e Naruto (Modo Sábio) e Kakashi (Ninja que Copia) ganharam Ninjutsu; Maito Gai fica só com Taijutsu. Na versão 2.6, Maito Gai virou Campeão, Rock Lee ganhou Sobrepujar e passou a custar 3, com 4/4, Tenten trocou o Golpe em Área pela busca de Equipamento, e entraram Nunchaku, Bandagens da Lótus e Pesos de Treino. Os demais decks ainda não têm a lista. O Ninja da Névoa perdeu Espadachim. Os Espadachins da lista das Espadas da Névoa têm a característica por escrito. Konohamaru usa as características do arquivo do Fogo.

**Títulos:** os 18 Campeões do Relâmpago, da Terra e da Chuva ganharam título. Os ids não mudaram.

**Textos:**
- "Ao ser derrotado" virou "Ao morrer", e "sai da partida" virou "é banido".
- Kin Tsuchi tem Genjutsu 1.
- Rede de Captura e Cimento (Kurotsuchi) dizem "jogar da mão".
- Tsukuyomi do Itachi (Akatsuki) dizia "fica paralisado" e, desde a versão 2.7 das cartas, diz "fica em ilusão": o ninja não ataca, não usa a ativa, não causa dano ao ser atacado e perde palavras-chave e efeitos.
- Anko não cita mais o limite antigo de 5 marcadores.
- Jirōbō diz "Conta como Dreno".
- Kankurō diz quais marionetes param de atacar sem ele.
- Gaara (Kazekage) diz que o Escudo de Areia fere durante o combate.
- Rock Lee diz que perde o ATK dos portões quando eles se fecham.
- Treino de Clones diz Clones das Sombras.
- Ino (Aluna) dizia "Ao ser invocada" e agora diz "Ao entrar". Por isso, também ativa se ela for revivida.
- Teuchi, Udon, Sakura (Aluna) e Neji ganharam os mesmos rótulos das outras cartas.

### 14.5 O que ficou de fora
Propostas sem aprovação e versões substituídas: os exemplos iniciais, os rascunhos do Fogo, os decks de teste, as palavras-chave guardadas (Resistência, Proteger, Formação, Vingança e Kuchiyose) e a ideia de supressão de caudas.
