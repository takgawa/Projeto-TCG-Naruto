#!/bin/sh
# Leva uma mudança já testada de uma versão do jogo para a outra, com o código exato do commit.
#   sh ferramentas/levar.sh oficial <commit>   leva o que o commit mudou em teste/ para o jogo oficial
#   sh ferramentas/levar.sh teste <commit>     leva o que o commit mudou no jogo oficial para teste/
# Só prepara os arquivos: confira, rode os testes e faça o commit. Se os dois lados mexeram na mesma linha,
# o git marca o conflito no arquivo (o normal é nos números ?v= do index.html e em VERSAO, de js/rede.js).
# Para desfazer antes do commit: git restore --staged --worktree .
set -e
cd "$(dirname "$0")/.."
para=$1; c=$2
[ -n "$c" ] || { sed -n '2,7p' "$0"; exit 1; }
[ -z "$(git status --porcelain --untracked-files=no)" ] || { echo "Há mudanças sem commit. Guarde-as antes."; exit 1; }
JOGO="index.html estilo.css testes.html manifesto.webmanifest cartas.json decks.json regras_do_jogo.md js imagens"
parte=$(mktemp); trap 'rm -f "$parte"' EXIT
case $para in
  oficial) git diff --binary --full-index --relative=teste "$c^" "$c" > "$parte"; onde= ;;
  teste) git diff --binary --full-index "$c^" "$c" -- $JOGO > "$parte"; onde=--directory=teste ;;
  *) echo "Diga para onde: oficial ou teste."; exit 1 ;;
esac
[ -s "$parte" ] || { echo "Esse commit não mudou nada desse lado."; exit 1; }
git apply --3way --index $onde "$parte" || { echo "Há conflito: resolva os arquivos marcados antes do commit."; git diff --name-only --diff-filter=U; exit 1; }
git diff --cached --stat
