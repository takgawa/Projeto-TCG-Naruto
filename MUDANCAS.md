# Mudanças em teste

- **Oficial:** https://takgawa.github.io/Projeto-TCG-Naruto/ (arquivos na raiz do repositório)
- **Teste:** https://takgawa.github.io/Projeto-TCG-Naruto/teste/ (arquivos na pasta `teste/`)

Este arquivo diz o que está em teste, por quê e se foi aprovado. O código não fica aqui: quem o guarda é o commit de cada mudança.

## Como funciona

1. **Uma mudança por commit, só dentro de `teste/`.** Assim dá para aprovar uma e recusar outra. Os arquivos da raiz não mudam.
2. **Anote na tabela abaixo,** com o commit, e jogue no link de teste.
3. **Aprovada pelo dono do projeto,** leve o código exato para a oficial: `sh ferramentas/levar.sh oficial <commit>`. Rode `testes.html`, confira os números `?v=` do `index.html` e `VERSAO` em `js/rede.js`, e publique.
4. **Recusada,** desfaça só ela: `git revert <commit>`.
5. **Mudou a oficial direto?** Leve também para o teste, para as duas não se afastarem: `sh ferramentas/levar.sh teste <commit>`.

O commit que criou a pasta `teste/` não vai para a oficial.

## O que é separado

- **Decks e preferências do navegador:** os da oficial não aparecem no teste, nem o contrário.
- **Salas online:** quem está no teste só joga com quem está no teste.
- **Login na conta Google:** entrar ou sair em uma versão não muda a outra.

**Não é separado:** os decks da conta. Quem entra com o Google no teste usa os mesmos decks da oficial, e mudar ou apagar em uma vale nas duas. Para separá-los é preciso mudar as regras do banco no painel do Firebase. O histórico de batalhas é separado, embora fique na mesma conta.

## Lista

| Mudança | Por quê | Commit | Situação |
|---|---|---|---|
| **O defensor só revida se sobreviver ao golpe.** Quem cai não causa o dano do próprio ATK. O 1 do Escudo de Areia continua, e o Kakuzu salvo por um Coração Roubado revida. | Pedido do dono do projeto: um 3/2 que ataca um 2/2 vence e sai ileso; contra um 1/4, sai ferido. | `4349b60` | Em teste desde 26/12/2026, sem ok para a oficial |
| **Login com o Google ligado no teste,** com os mesmos decks da conta na oficial. | Pedido do dono do projeto: jogar no teste com o deck salvo em qualquer aparelho. | `95aa5a1` | No teste desde 26/12/2026. Só vale para o teste: não há o que levar para a oficial |
| **Tela inicial nova:** topo com abas, oponentes com retrato, vitrine dos decks com as cartas de cada um e coleção com todas as cartas do jogo. Código em `js/inicio.js`, desenhos em `imagens/inicio/`. Não muda regra nem carta. | Pedido do dono do projeto, a partir de uma imagem de referência. | `c1c462b` | Em teste desde 26/12/2026, com o ok do dono para o teste; sem ok para a oficial |
| **Regras do jogo em um popup,** no lugar do link para o GitHub: oito partes curtas, com exemplos e cartas do jogo. Texto em `js/regras.js`. Depende da tela inicial nova. | Pedido do dono do projeto: o botão levava para fora do site. | `c9b9878` | Em teste desde 26/12/2026, com o ok do dono para o teste; sem ok para a oficial. Se for para a oficial antes da regra do revide, corrigir a parte Combate |
| **Histórico de batalhas com replay:** com a conta Google, as últimas 30 partidas ficam na aba Histórico, para rever na mesa jogada por jogada, com velocidade de 1x a 4x, lista de jogadas e a mão do rival. Cada partida pode ser baixada em um arquivo de texto e aberta de novo. Código em `js/historico.js` e `js/replay.js`. Depende da tela inicial nova. Não muda regra nem carta. | Pedido do dono do projeto: rever a batalha turno a turno para verificar bugs. | `9a64085` | Em teste desde 26/12/2026, com o ok do dono para o teste; sem ok para a oficial. As regras do banco (`ferramentas/firebase-regras.json`) foram publicadas por ele no painel do Firebase no mesmo dia |
| **Baixar a partida em vídeo,** além do texto, em 1x, 2x ou 4x. **Com os efeitos** (só no computador): grava o replay em tela cheia, com a permissão do navegador. **Simples** (também no celular): .mp4 desenhado no próprio aparelho, com ou sem a mão do rival. Código em `js/video.js`; `js/externo/mp4-muxer.js` é uma biblioteca de terceiros (licença MIT). Depende do histórico de batalhas. | Pedido do dono do projeto. | `179956d` e `957955f` | Em teste, com o ok do dono |
| **Arte do Kakashi (Ninja que Copia)** com a ilustração do dono, no lugar da gravura, com ajuste no retrato da tela inicial e na entrada do Campeão. A arte da assinatura (Raikiri) continua em gravura. Não muda regra nem carta. O ajuste do retrato depende da tela inicial nova. | Pedido do dono do projeto. | `f2666fb` | Em teste desde 26/12/2026, com o ok do dono para o teste; sem ok para a oficial |
| **Arte do Naruto (Modo Sábio)** com a ilustração do dono, no lugar da gravura. Na carta aberta aparece a arte inteira; na mesa, na mão, nos retratos, no vídeo e na entrada em campo, um recorte mais próximo da mesma imagem (arquivos `--perto`, escolhidos em `js/tela.js`), porque o personagem é pequeno na arte. A arte da assinatura (Rasenshuriken) continua em gravura. Não muda regra nem carta. O ajuste do retrato depende da tela inicial nova, e o do vídeo, do histórico de batalhas. | Pedido do dono do projeto. | `16013c4` | Em teste desde 26/12/2026, com o ok do dono para o teste; sem ok para a oficial |
| **Arte do Minato (Quarto Hokage)** com a ilustração do dono, no lugar da gravura. Na carta aberta aparece a arte sem o alto (céu, pedras e a barra vermelha da capa), porque com ela inteira a caixa de texto cobria a boca; nos outros lugares, um recorte mais próximo da mesma imagem (arquivos `--perto`). A arte da assinatura (Rasengan) continua em gravura. Não muda regra nem carta. Depende da arte do Naruto (Modo Sábio), que criou o `--perto`. | Pedido do dono do projeto. | `4df4307` | Em teste desde 26/12/2026, com o ok do dono para o teste; sem ok para a oficial |
| **Deck da Temari (Jōnin),** só com ela de Campeã: 7 cartas novas, o efeito de devolver ninjas à mão, as três luas do leque (+1/+1 cada, e a Kamaitachi alcança mais 1 de custo) e a lufada, que causa 1 de dano a todos os outros ninjas em campo. Elementos dos 5 ninjas aprovados. Artes: só símbolos provisórios, faltam 8 ilustrações. Com o computador no Normal, vence 51% contra os outros onze (13.200 partidas). | Pedido do dono do projeto. | `3ac83e0` e `a35c2bb` | Em teste desde 26/12/2026, com o ok do dono para o teste; sem ok para a oficial |
| **Arte da Temari (Jōnin)** com a ilustração do dono, no lugar do símbolo provisório. Na carta aberta aparece a arte inteira; nos outros lugares, um recorte mais próximo da mesma imagem (arquivos `--perto`). A arte da assinatura (Kirikiri Mai) continua com o símbolo. Não muda regra nem carta. | Pedido do dono do projeto. | `350a911` | Em teste desde 26/12/2026, com o ok do dono para o teste; sem ok para a oficial |
| **Arte do Rasa (Quarto Kazekage)** com a ilustração do dono, no lugar da gravura. Na carta aberta aparece a arte inteira; nos outros lugares, um recorte mais próximo da mesma imagem (arquivos `--perto`). A arte da assinatura (Funeral de Ouro) continua em gravura. Não muda regra nem carta. | Pedido do dono do projeto. | `df03385` | Em teste desde 27/12/2026, com o ok do dono para o teste; sem ok para a oficial |
| **Deck do Sasori (Areia Vermelha),** só com ele de Campeão: 6 cartas novas. Ele transforma em marionete um ninja de qualquer custo do cemitério do rival, dá +1/+1 às marionetes que entram com ele presente, e o Núcleo Vivo o salva uma vez, destruindo no lugar dele uma marionete à escolha do dono. O Hiruko ganhou Guardião. O Sasori já usa a ilustração do dono (arte inteira na carta aberta, recorte `--perto` nos outros lugares); as outras cartas novas seguem com símbolos provisórios. Com o computador no Normal, vence 48% contra os outros doze (14.400 partidas). | Pedido do dono do projeto. | `67d8001`, `bbfcd68` e `5739395` | Em teste desde 27/12/2026, com o ok do dono para o teste; sem ok para a oficial |
| **Busca e filtros ao montar o deck.** Campo que procura pelo nome e pelo texto da carta, sem precisar de acento (primeiro as achadas pelo nome), e filtros de custo de Chakra (1 a 7+, pode marcar vários) e de elemento, além dos que já existiam (tipo e país). Botão para limpar tudo. No celular, país e elemento abrem no botão Filtros. Não muda regra nem carta. | Pedido do dono do projeto. | `47bfc32` | Em teste desde 27/12/2026, com o ok do dono para o teste; sem ok para a oficial |
| **Preparação para a batalha com o visual da tela inicial:** o confronto (você contra o computador ou o amigo, com retratos), a mesma vitrine de decks do início, com as cartas de cada um, e o código da sala em destaque. Editar ou criar um deck dali volta para a preparação. Código em `js/preparo.js`. Depende da tela inicial nova. Não muda regra nem carta. | Pedido do dono do projeto. | `066ebb7` | Em teste desde 27/12/2026, com o ok do dono para o teste; sem ok para a oficial |
| **Dois decks do Kankurō (Marionetista):** um só com ele de Campeão e um em dupla com o Gaara. 4 cartas novas no jogo (Kankurō, com a assinatura Kuro Higi, Kankurō Genin, Mecanismo Oculto e Kunai) e as marionetes Karasu, Kuroari e Sanshōuo. Ajuste na carta: a marionete criada pela Invocar Marionete já vem com um equipamento do deck, sem pagar. Artes: só símbolos provisórios. Com o computador no Normal, contra os outros treze decks (15.600 partidas cada): 54% sozinho e 59% com o Gaara; a lista original vencia 41%. | Pedido do dono do projeto: passar de 50% sozinho e em dupla. | `5f22b9c` | Em teste desde 27/12/2026, com o ok do dono para o teste; sem ok para a oficial |
| **Arte do Kankurō (Marionetista)** com a ilustração do dono, no lugar do símbolo provisório. Na carta aberta aparece a arte inteira; nos outros lugares, um recorte mais próximo (arquivos `--perto`). Karasu, Kuroari e Sanshōuo usam recortes da mesma imagem. Kuro Higi, Kankurō (Genin), Mecanismo Oculto e Kunai continuam com símbolos. Não muda regra nem carta. | Pedido do dono do projeto. | `43db990` | Em teste desde 27/12/2026, com o ok do dono para o teste; sem ok para a oficial |
| **Arte de Pai e Mãe (Primeiras Marionetes)** com a ilustração do dono: a Mãe e o Pai abraçando o Sasori criança, no lugar do símbolo provisório. Não muda regra nem carta. | Pedido do dono do projeto. | `e79085b` | Em teste desde 27/12/2026, com o ok do dono para o teste; sem ok para a oficial |
| **Sai o deck pronto "Kankurō e Gaara".** Fica só o Kankurō solo; as duplas ficam por conta do jogador. Nenhuma carta sai do jogo. | Pedido do dono do projeto: deck pronto é sempre solo. | `ad3f522` | Em teste desde 27/12/2026, com o ok do dono para o teste; sem ok para a oficial |
| **Deck da Chiyo (Anciã de Suna),** só com ela de Campeã, com o texto original das cartas: 5 cartas novas no jogo (Chiyo, com a assinatura Dez Marionetes, Yukata, Ebizō, Troca de Vida e Pergaminho de Marionetes). O motor ganhou sacrifício de qualquer ninja e reviver do cemitério. Lista refeita: sem Gaara, com 2 Shukaku e 3 Reto para reviver. A Chiyo usa a ilustração do dono (linha abaixo); as outras cartas novas, símbolos provisórios. Com o computador no Normal, vence 56% contra os outros quatorze, sem contar a dupla Kankurō e Gaara (14.000 partidas); com outro Campeão junto, de 58% a 69% sem o Gaara. | Pedido do dono do projeto: deck solo acima de 49%. | `eac5284` | Em teste desde 27/12/2026, com o ok do dono para o teste; sem ok para a oficial |
| **Arte da Chiyo (Anciã de Suna)** com a ilustração do dono. Na carta aberta aparece a arte inteira; nos outros lugares, um recorte mais próximo (arquivos `--perto`). Dez Marionetes continua com símbolo. Não muda regra nem carta. | Pedido do dono do projeto. | `d666667` | Em teste desde 27/12/2026, com o ok do dono para o teste; sem ok para a oficial |
| **Deck do Hanzō (Salamandra),** só com ele de Campeão: 5 cartas novas no jogo (Hanzō, com a assinatura Invocação: Ibuse, Salamandra Filhote, Salamandra Anciã, Chuva de Agulhas e Cão de Várias Cabeças). Mudança no texto do Hanzō: ao entrar, envenena todos os rivais, e, com ele em campo, os envenenados têm -1 de ATK. Ele também ganhou Ninjutsu, Katon e Suiton, como o Hanzō (Líder de Ame). Hanzō, Ibuse e as duas Salamandras usam ilustrações do dono (linhas abaixo); as outras cartas novas, símbolos provisórios. Com o computador no Normal, vence 53,5% contra os outros quinze (15.000 partidas); com o texto original, 42%. Com outro Campeão junto, de 55% a 68% sem o Gaara. | Pedido do dono do projeto: deck solo acima de 49%. | `707a07a` | Em teste desde 27/12/2026, com o ok do dono para o teste; sem ok para a oficial |
| **Arte do Hanzō (Salamandra)** com a ilustração do dono. A carta aberta usa a arte sem o alto do céu, para o texto não cobrir o Hanzō; os outros lugares, um recorte mais próximo (`--perto`). A Ibuse e a Invocação: Ibuse usam recortes da mesma imagem. Não muda regra nem carta. | Pedido do dono do projeto. | `2852d8f` | Em teste desde 27/12/2026, com o ok do dono para o teste; sem ok para a oficial |
| **Artes da Salamandra Filhote e da Salamandra Anciã** com as ilustrações do dono, com recorte mais próximo fora da carta aberta (`--perto`). Não muda regra nem carta. | Pedido do dono do projeto. | `4ebee61` | Em teste desde 27/12/2026, com o ok do dono para o teste; sem ok para a oficial |
| **Ilustração nova da Salamandra Anciã,** enviada pelo dono; a anterior passa para a Ibuse criada em campo. A Invocação: Ibuse continua com o recorte da arte do Hanzō. Não muda regra nem carta. | Pedido do dono do projeto. | `2dc9271` | Em teste desde 27/12/2026, com o ok do dono para o teste; sem ok para a oficial |
| **O Círculo da Maldição não trava mais a partida.** Com dois Hidans em campo, um no Círculo do outro, o dano ia e voltava sem fim. Agora chega ao segundo e para. O mesmo erro existe na oficial. | Erro achado ao medir o deck do Hidan. | `42afece` | Aguarda o ok do dono, não publicado |
| **Deck do Hidan (Devoto de Jashin),** só com ele de Campeão: 4 cartas novas no jogo (Devoto de Jashin, Sacerdote de Jashin, Oração a Jashin e Kakuzu, Tesoureiro), com símbolos provisórios. Mudança no texto do Hidan: o Ritual fere também o ninja que o feriu, e, na primeira vez que cairia por dano, ele fica com 1 de vida (Imortal). O computador aprendeu a jogar com isso. Com o computador no Normal, vence 54,4% contra os outros dezesseis (16.000 partidas); com o texto original, 34%. Com outro Campeão junto, de 56% a 73% sem o Gaara. O deck do Kakuzu, que usa 2 Hidans, sobe de 39% para 55%. Depende da linha acima. | Pedido do dono do projeto: deck solo acima de 49%. | `9de2b21` | Aguarda o ok do dono, não publicado |

### Medição da regra do revide

Vitórias de cada deck contra os outros dez, com o computador no nível Normal: 26.400 partidas de cada versão, 4.800 por deck, margem de cerca de 1,5 ponto.

| Deck | Oficial | Teste |
|---|---|---|
| Time Gai | 39% | 80% |
| Minato | 25% | 42% |
| Gaara | 51% | 61% |
| Rasa | 53% | 54% |
| Naruto (Modo Sábio) | 47% | 44% |
| Naruto (Jinchūriki) | 58% | 54% |
| Sasuke | 54% | 46% |
| Kakashi | 60% | 52% |
| Itachi | 51% | 43% |
| Konan | 55% | 39% |
| Kakuzu | 57% | 36% |

Quem começa vence 51% na oficial e 57% no teste. As partidas ficaram mais curtas: de 12,8 para 10,9 rodadas.

Para decidir se a regra for aprovada: o Reflexo Elétrico (Relâmpago, ainda fora do jogo) diz "Seu ninja causa dano primeiro. Se o outro cair, não revida", e passaria a servir só na defesa.
