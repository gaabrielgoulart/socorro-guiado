#!/bin/sh
# Gera em ./previa uma cópia do site para a pré-visualização no Claude.
# Lá, arquivos .yaml não são servidos; por isso cada YAML ganha o final .txt.
# O site tenta o .yaml primeiro e, se não achar, usa o .txt. No GitHub Pages nada disso é preciso.
set -e
cd "$(dirname "$0")/.."
rm -rf previa
mkdir previa
cp -r index.html manifest.webmanifest app conteudo icones ilustracoes previa/
find previa/conteudo -name '*.yaml' -exec sh -c 'mv "$1" "$1.txt"' _ {} \;
echo "Pré-visualização gerada em ./previa"
