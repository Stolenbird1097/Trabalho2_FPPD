#!/bin/bash
# Confere que geraMatrizes, multiplica, verifica e a constante semente em
# matriz.go são idênticas às de ../sequencial/main.go (byte a byte).
# Uso (dentro de paralelo/): ./confere-funcoes.sh [caminho/para/sequencial/main.go]
SEQ=${1:-../sequencial/main.go}
extrai() {
  sed -n '/^\/\/ Semente fixa/,/^const semente/p' "$1"
  sed -n '/^\/\/ geraMatrizes devolve/,$p' "$1"
}
if diff <(extrai "$SEQ") <(extrai matriz.go); then
  echo "OK: funções idênticas às de $SEQ"
else
  echo "ERRO: matriz.go difere de $SEQ"; exit 1
fi
