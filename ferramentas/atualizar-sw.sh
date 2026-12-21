#!/bin/sh
# Atualiza a lista de arquivos guardados para uso sem internet (sw.js) e aumenta a VERSAO.
# Rode depois de acrescentar ou renomear arquivos em conteudo/ ou ilustracoes/:
#   sh ferramentas/atualizar-sw.sh
set -e
cd "$(dirname "$0")/.."
LISTA=$( { printf '%s\n' ./ index.html manifest.webmanifest; find app icones conteudo ilustracoes -type f ! -name '*.LICENSE' | sort; } | sed "s/.*/  '&',/" | sed '$ s/,$//')
ATUAL=$(sed -n "s/^var VERSAO = 'socorro-guiado-v\([0-9]*\)';/\1/p" sw.js)
NOVA=$((ATUAL + 1))
awk -v lista="$LISTA" -v nova="$NOVA" '
  /^var VERSAO/ { print "var VERSAO = '"'"'socorro-guiado-v" nova "'"'"';"; next }
  /^var ARQUIVOS = \[/ { print; print lista; pulando=1; next }
  pulando && /^\];/ { pulando=0 }
  !pulando { print }
' sw.js > sw.js.novo && mv sw.js.novo sw.js
echo "sw.js atualizado para a versão v$NOVA"
