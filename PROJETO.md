# Duelo de Vilas: o que está pronto e a ideia atual

Atualizado em 26/12/2026. Leia este arquivo primeiro ao continuar o projeto em outro computador ou em outra conversa com o Claude.

- **Jogo no ar:** https://takgawa.github.io/Projeto-TCG-Naruto/
- **Versão de teste:** https://takgawa.github.io/Projeto-TCG-Naruto/teste/, na pasta `teste/`. Mudança nova entra primeiro lá; só vai para a oficial com o ok do dono. Como fazer e o que está em teste: `MUDANCAS.md`.
- **O que é:** jogo de cartas do Naruto, no navegador do celular ou do computador, para jogar online contra um amigo ou contra o computador.
- **Regras completas:** `regras_do_jogo.md`. O texto da carta vence a regra geral.

## 1. O que está pronto

**Partida**
- Duelo online por sala com código de 6 caracteres ou link de convite, com volta à sala se a conexão cair.
- Chat dentro da partida.
- Relógio de 20 segundos por jogada, na barra de quem está com a vez. Estourar passa o turno (ou só a resposta, no turno do outro) e tira 5 segundos do limite, até 10; cada ação no prazo devolve 5. Vale também contra o computador, onde para se o jogo ficar em segundo plano.
- Na versão de teste, o relógio está suspenso desde 28/12/2026, sem limite de tempo. Para religar: `RELOGIO_LIGADO` em `teste/js/tela.js`.
- Desistir pede confirmação, com Sim ou Não. A partida continua enquanto a janela está aberta.
- Contra o computador, em três níveis: Fácil, Normal e Difícil.
- Todas as cartas dos onze decks funcionam conforme o texto delas.

**Decks e cartas**
- Onze decks prontos: Minato, Gaara, Sasuke, Naruto (Jinchūriki da Kyūbi), Time Gai (Rock Lee e Maito Gai), Naruto (Modo Sábio), Rasa, Itachi, Kakashi (Ninja que Copia), Kakuzu e Konan.
- 104 cartas jogáveis, sendo 13 Campeões: Naruto (Jinchūriki), Naruto (Modo Sábio), Rock Lee, Maito Gai, Kakashi (Ninja que Copia), Sasuke, Itachi (Akatsuki), Minato, Rasa, Gaara, Kakuzu, Hidan e Konan.
- Editor de decks próprios, com aviso do que falta ou sobra. Os decks ficam salvos no navegador em que foram criados.
- Entrar com a conta Google, opcional: os decks passam para a conta e aparecem em qualquer aparelho. Cada pessoa vê só os seus. O botão só aparece quando a `apiKey` está em `js/firebase.js`.
- Tela de preparação para escolher o deck antes da batalha.

**Visual**
- Arte em gravura japonesa em todas as cartas, com arte própria para as magias de assinatura. O Itachi (Akatsuki), o Naruto (Jinchūriki da Kyūbi), o Sasuke (Genin), o Gaara (Kazekage) e o Rock Lee (Genin) usam ilustrações enviadas pelo usuário, no lugar da gravura.
- Mesa em 5 colunas, para celular em pé, celular deitado e computador, com o Vale do Fim ao fundo.
- Placa de cada jogador com peças ilustradas (`imagens/mesa/`): no computador, pergaminho da vida, régua com 10 contas de chakra e reserva; no celular, placa única com o Campeão no retrato. O retrato do rival só mostra o Campeão depois que um dele entra em campo.
- O Maito Gai (Jōnin) também usa ilustração enviada pelo usuário; a arte da assinatura dele continua em gravura.
- Ao escolher uma carta ou jutsu, o chakra que vai ser gasto pisca. Gastar, recarregar e perder vida têm animação própria.
- Todo dano direto à vida mostra de onde vem: o golpe voa da carta até a barra de vida (Hōsenka do Sasuke, Sobrepujar, Nunchaku, Fadiga e o dano do Naruto com 4 caudas).
- Carta grande com ícones de estilos, elementos e habilidades.
- Efeitos de entrada, combate, derrota, estados, campo e troca de turno, com botão "Reduzir efeitos".
- Selos de mão antes dos jutsus, numa faixa no meio da tela: 2, 3 ou 5 selos conforme o custo. Com "Reduzir efeitos", não aparecem. São 11 selos; falta o javali. Na Bola de Fogo, no Dragão e no Rasengan, os selos são mais rápidos e o golpe já se forma sob o último selo (ao todo, 1,5 s, 1,9 s e 1,4 s).
- Vibração no Android e ícone para a tela inicial.
- Grande Bola de Fogo com animação própria: 21 quadros, 1,2 s, em linha reta do ninja de Katon até o alvo.
- Dragão de Fogo com animação própria: sai do ninja de Katon e se divide em um dragão menor para cada ninja adversário, com curva leve nos lados; contra um ninja só, vai inteiro. Cerca de 1,3 s.
- Rasengan com animação própria: 20 quadros, 1,2 s, em linha reta do Campeão que o usa (Naruto ou Minato) até o alvo. Com 4 caudas ou mais, o do Naruto aparece como Bijūdama, em vermelho-escuro e 20% maior; para desligar só ela, `BIJUDAMA = false` em `js/rasengan.js`.
- Impacto do genjutsu com animação própria: 15 quadros, 0,9 s. A estrela roxa nasce na carta atingida, a arte dela ondula e as penas saem de trás. Se a carta é sua, as bordas da tela também ficam roxas. Vale também para o Tsukuyomi do Itachi.
- Escudo de Areia do Gaara com animação própria: a areia sobe na frente do ninja atacado, segura o golpe e se desfaz, em cerca de 1,3 s, junto com o ataque. Se o ninja é derrotado, o escudo se quebra e não se refaz.
- Naruto (Jinchūriki) com caudas em campo: uma por batalha, brotando de trás da carta e balançando, com um manto de chakra em volta. Escurecem com 4 e com 6; com 8 a carta treme. Com o celular deitado, as suas saem para baixo.
- Aura dos portões do Rock Lee e do Maito Gai com animação própria: cada portão abre com uma explosão de 0,75 s, e as chamas ficam em volta da carta. Lee é verde até o 4º, mais alto a cada portão, e verde-limão no 5º, com a carta tremendo. Gai é verde até o 6º, azul no 7º e vermelho no 8º; derrotado com o 8º aberto, vira cinzas. As cores ficam em `ESTAGIOS`, em `js/portoes.js`.

## 2. Decisões de regra já tomadas

Não mudar sem uma nova decisão do dono do projeto.

- **Jutsus são livres de país.** Qualquer Técnica ou Resposta entra em qualquer deck. Se tiver elemento, basta o deck ter um ninja daquele elemento, Campeão ou comum.
- **Na partida,** um jutsu com elemento pede um ninja seu daquele elemento em campo. A magia de assinatura depende só do Campeão.
- **Ninjas, campos e suportes** continuam pedindo um Campeão do país.
- **Reserva de chakra:** no início do próprio turno, a sobra vai para a reserva, até 3. Paga só Técnicas e Respostas, inclusive assinaturas, e é gasta antes do chakra comum.
- **Armadilha:** o Chakra é pago ao colocar a carta virada. Ativar não custa nada.
- **Alvo do ataque:** quem ataca escolhe, salvo quando uma palavra-chave obriga.
- **Rock Lee e Maito Gai (Campeões)** têm só Taijutsu, sem elemento.
- **Sobrepujar** vale só no primeiro ataque de cada turno, e em ninjas escolhidos, não em todo Taijutsu. Neji não tem.
- **Maito Gai** sempre morre no fim do turno do 8º portão.
- **Vila da Folha** vale também para Guardas e Clones das Sombras.
- **Minato no teste:** desde 31/12/2026 usa as Marcas do Hiraishin, sem Mobilizar (ver `MUDANCAS.md`). O item seguinte vale só para a oficial.
- **Mobilizar do Minato:** um ataque interrompido conta entre os 3, e o Minato precisa estar em campo quando o terceiro ninja declara o ataque.
- **Naruto (Jinchūriki):** derrotar um ninja com Golpe em Área não dá cauda.
- **Tempo:** vale o relógio de 20 segundos por jogada. A regra original (90 segundos por turno, 15 por resposta e derrota após três turnos estourados) está suspensa por tempo indeterminado e pode voltar; o texto está na seção 13.3 das regras.
- **Tsukuyomi do Itachi:** deixa o alvo em ilusão, não mais paralisado, e dano não o desperta. O resto da ativa não mudou.
- **Clone na Frente:** o Naruto sempre sofre no mínimo 1 de dano. Esse mínimo é essencial para a carta.

## 3. A ideia atual

**Taijutsu.** O deck Time Gai (25/12/2026) deu ao Rock Lee um conjunto próprio: a palavra-chave Sobrepujar, Maito Gai como Campeão, Neji, Tenten e três equipamentos. Para equilibrar, o Rock Lee passou a custar 3, com 4/4, e o deck leva 3 Tsume. O computador venceu 46% das partidas com ele contra os outros sete decks, no nível Normal (2.100 partidas). No teste, desde 31/12/2026, o Rock Lee é 3/3 só com Ímpeto, os portões custam 3, 4, 5 e 6, e o deck troca as Bandagens da Lótus por Jōnin de Konoha: vence 56%.

**Rumo do projeto:** liberdade para montar decks e variedade de jutsus, sem prender a pessoa a um país.

**No teste (31/12/2026):** `teste/cartas.json` tem 407 cartas, com 46 Campeões, e `teste/decks.json` tem 45 decks. Vinte e um deles já podem ser jogados; o mais novo é o da Kushina Uzumaki.

**O que já existe no papel:** `cartas.json` tem 373 cartas, com 44 Campeões de 7 países, e `decks.json` tem 43 decks: um para cada Campeão, com Rock Lee e Maito Gai no mesmo. Os 32 decks que não estão no jogo ainda precisam de:
1. a lista de elementos dos ninjas;
2. o código de cada efeito em `js/motor.js`;
3. a arte das cartas.

**Equilíbrio, no nível Normal, entre os quatro decks**

| Deck | Vitórias |
|---|---|
| Gaara | 65% |
| Naruto | 61% |
| Sasuke | 51% |
| Minato | 22% |

O Minato está fraco e precisa de ajuste.

Contra esses quatro, os decks novos venceram: Rasa 62%, o antigo deck do Rock Lee 54%, Itachi 51% e Naruto Modo Sábio 50%.

Com o Tsukuyomi em ilusão (26/12/2026), o Itachi foi de 49% para 53% contra os outros sete decks (7.000 partidas de cada versão, nível Normal).

Com a reserva de chakra (26/12/2026), nas mesmas condições (7.000 partidas de cada versão): Naruto Jinchūriki de 59% para 62%, Rock Lee de 46% para 42%, Minato de 28% para 26%; os outros mudaram até 1,5 ponto.

Com o deck do Kakashi (26/12/2026), já com 2 Kurenai no lugar de 2 Tenten: 61% contra os outros oito (24.000 partidas, nível Normal). No Difícil, cerca de 50%, em só 256 partidas. O nível Normal joga mal com o Minato, então as vitórias contra ele saem infladas.

As artes de Jōnin de Konoha, Asuma, Yamato, Gamabunta e Mangekyō Sharingan são símbolos provisórios, até o usuário mandar as ilustrações.

Com o deck do Kakuzu (26/12/2026), 55% contra os outros dez (30.000 partidas, nível Normal). O Kakuzu entra sem Corações Roubados e ganha 1 ao derrotar um ninja em combate ou quando o dono sacrifica um aliado; o deck leva 2 Zetsu (Espião). Quando ele entrava com 1 Coração, essa mesma lista vencia 74%.

As artes das 17 cartas do deck do Kakuzu, das duas assinaturas e do Zetsu criado também são símbolos provisórios.

Com o deck da Konan (26/12/2026), sem nenhum Kakuzu: 57% contra os outros dez (20.000 partidas, nível Normal). Os Selos Explosivos passaram a cair só nas próximas 5 cartas do deck rival, e a Konan passou de 3/5 para 4/6. A quantidade de selos aparece na pilha do deck, na mesa.

As artes das 5 cartas novas e da assinatura da Konan também são símbolos provisórios.

Selos Explosivos e Veneno já estão no motor e servem aos outros decks da Chuva.

**Ideias já conversadas, ainda sem decisão**
- Revanche na mesma sala, com placar.
- Reações rápidas, como "Boa!" e "Pensando...".
- Chat de voz, direto entre os navegadores. Pode falhar em algumas redes de celular.
- Sons simples, com botão de silenciar.
- Tutorial, galeria de cartas e histórico de vitórias.
- Reflexo na carta dos Campeões e cenário com névoa e folhas.
- Um tabuleiro para cada deck.

## 4. Limites conhecidos

- Quem abrir as ferramentas do navegador consegue ver a mão do outro. Entre amigos, foi aceito assim.
- O prazo de 60 segundos para reconectar ainda não é cobrado: quem some perde a vez a cada estouro do relógio, mas não a partida.
- Online, se o aparelho de quem joga some, o do rival encerra a vez por ele de 4 a 12 segundos depois do prazo.
- Os testes foram feitos em tela de celular simulada. A fluidez em celulares reais depende do relato dos jogadores.
- `planejamento_naruto_card_game.md` e a pasta `cartas/`, citados nas regras, não estão neste repositório nem na pasta do jogo.
- O repositório é público. Não colocar senhas nem dados pessoais nele.

## 5. Continuar em outro computador

1. Instale o Git para Windows: https://git-scm.com
2. Abra o PowerShell na pasta em que quer guardar o jogo e baixe tudo:
   ```powershell
   git clone https://github.com/takgawa/Projeto-TCG-Naruto.git
   ```
3. Entre na pasta:
   ```powershell
   cd Projeto-TCG-Naruto
   ```
4. Ligue o servidor de testes. O perl vem com o Git:
   ```powershell
   & "C:\Program Files\Git\usr\bin\perl.exe" ferramentas/servidor.pl
   ```
5. Abra http://localhost:8123 para jogar e http://localhost:8123/testes.html para rodar os testes de regras.

O botão "Download ZIP" do GitHub também traz todos os arquivos, mas sem o histórico e sem a ligação para enviar mudanças de volta.

Os decks criados no editor não vêm junto, porque ficam no navegador ou na conta Google de quem criou.

## 6. Onde fica cada coisa

| Arquivo | O que tem |
|---|---|
| `index.html`, `estilo.css` | Página e visual |
| `js/motor.js` | Regras da partida e efeito de cada carta |
| `js/dados.js` | Cartas e decks usados pelo jogo |
| `js/decks.js` | Regras de montagem e decks próprios |
| `js/preparo.js` | Escolha do deck e editor |
| `js/tela.js` | Mesa e toques |
| `js/efeitos.js` | Animações |
| `js/selos.js`, `imagens/selos/` | Selos de mão: sequência de cada jutsu e as imagens |
| `js/icones.js`, `js/imagens.js` | Ícones e lista das cartas com arte |
| `js/bola-de-fogo.js`, `js/dragao-de-fogo.js`, `js/rasengan.js`, `imagens/efeitos/` | Animações próprias da Grande Bola de Fogo, do Dragão de Fogo e do Rasengan |
| `js/genjutsu.js`, `imagens/efeitos/genjutsu.webp` | Impacto do genjutsu |
| `js/escudo-de-areia.js`, `imagens/efeitos/escudo-de-areia.webp` | Escudo de Areia do Gaara |
| `js/caudas.js`, `imagens/efeitos/cauda-*.webp` | Caudas e manto do Naruto (Jinchūriki) |
| `js/hologramas.js`, `imagens/efeitos/holo-*.webp` | Hologramas dos ninjas sobre a carta (só no teste) |
| `js/portoes.js`, `imagens/efeitos/portoes.webp` | Aura dos portões do Rock Lee e do Maito Gai |
| `js/computador.js` | Adversário controlado pelo computador |
| `js/rede.js`, `js/chat.js` | Duelo online e conversa |
| `js/firebase.js` | Endereço do projeto no Firebase: único lugar a mudar para trocar de projeto ou de conta |
| `js/conta.js` | Login com Google e cópia dos decks na conta |
| `js/testes.js`, `testes.html` | 114 testes de regras |
| `cartas.json`, `decks.json` | Todas as cartas e decks planejados |
| `regras_do_jogo.md` | Regras vigentes |
| `arte/gravura.pl`, `arte/svg/` | Gerador e desenhos originais |
| `imagens/` | Artes usadas no jogo, em 120, 240 e 480 pixels |
| `ferramentas/servidor.pl` | Servidor de testes |
| `teste/medir.html`, `teste/js/medir.js`, `teste/js/medir-trabalho.js` | Página para medir decks e mudanças de carta (só no teste) |
| `teste/editor.html`, `teste/js/editor.js`, `teste/editor.css`, `teste/js/edicoes.js`, `teste/js/editor-trabalho.js` | Editor ao vivo, em página separada que nada no beta aponta: abre o `teste/index.html` com `SO_EDITOR` ligado. As telas, o que ele põe nas cartas e nos blocos de efeito, e a medição das vitórias. Os blocos rodam em `teste/js/motor.js` |
| `teste/js/recorte.js`, `teste/js/folha-animada.js` | Cortador de folhas de quadros do editor e quem toca a animação pronta |
| `teste/`, `MUDANCAS.md` | Versão de teste do jogo e a lista do que está em teste |
| `ferramentas/publicar-edicoes.js` | Passa o arquivo baixado no editor (`teste/editor.html`) para o jogo de teste: cartas, decks, artes e animações |
| `ferramentas/levar.sh` | Leva uma mudança do teste para a oficial, ou da oficial para o teste |
| `ferramentas/firebase-regras.json` | Cópia das regras de acesso do banco |

## 7. Cuidados ao mudar o jogo

- **Arquivo alterado:** aumente o número `?v=` dele no `index.html`. Sem isso, o celular pode mostrar a versão antiga.
- **Regra ou carta alterada:** aumente `VERSAO` em `js/rede.js`. As salas abertas deixam de funcionar, e os dois jogadores precisam recarregar a página.
- **Carta alterada:** mude em `cartas.json` e também em `js/dados.js`. O que vem do editor ao vivo entra nos dois com `node ferramentas/publicar-edicoes.js <arquivo>`.
- **Sorteios:** use só o sorteio do motor. Os dois navegadores rodam a mesma partida, e um sorteio diferente tira os dois de sincronia.
- **Arte nova:** o gerador cria o desenho em `arte/svg/`. Falta converter para `.webp` nos três tamanhos e incluir o nome em `js/imagens.js`.
- **Antes de publicar:** rode os testes e termine as partidas em andamento. O site leva alguns minutos para atualizar.
- **Regras do banco:** mudar `ferramentas/firebase-regras.json` não muda o banco. É preciso colar o arquivo no painel do Firebase e publicar.
- **Banco online:** Firebase Realtime Database, projeto `tcg-card-game-15315`, na conta Google pessoal do dono. O endereço está em `js/firebase.js`, e o acesso ao painel é pela conta Google do dono.
