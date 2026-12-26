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
- **Conta Google:** desligada no teste. Os decks feitos lá ficam só no navegador.

## Lista

| Mudança | Por quê | Commit | Situação |
|---|---|---|---|
