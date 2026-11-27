#!/bin/bash
# Cria no GitHub os labels, os 3 milestones e as 19 issues de github/issues/*.md.
#
# Uso (precisa do gh autenticado: gh auth login):
#   REPO=dono/nome LOGIN_B=loginDoB LOGIN_C=loginDoC ./github/criar-issues.sh
#   DRY_RUN=1 REPO=dono/nome ./github/criar-issues.sh     # só mostra o que faria
#
# LOGIN_A tem padrão Stolenbird1097. Se LOGIN_B/LOGIN_C ficarem vazios, as issues
# desses papéis ficam sem responsável (dá para atribuir depois no GitHub).
# Os responsáveis precisam ter aceitado o convite de colaborador antes.
# SO=01,02,... cria só essas (padrão: todas). Os números já criados ficam em
# github/numeros.txt (id do rascunho -> nº no GitHub), então dá para rodar de novo
# depois com as que faltam: as já criadas são puladas. "Depende de" de uma issue
# ainda não criada vira o título dela com "(ainda não criada)".
set -euo pipefail

: "${REPO:?defina REPO=dono/nome}"
LOGIN_A=${LOGIN_A:-Stolenbird1097}
LOGIN_B=${LOGIN_B:-}
LOGIN_C=${LOGIN_C:-}
DRY=${DRY_RUN:-}
DIR="$(cd "$(dirname "$0")" && pwd)/issues"

run() { if [ -n "$DRY" ]; then echo "[dry-run] $*"; else "$@"; fi; }

SO=${SO:-}
MAPA="$(cd "$(dirname "$0")" && pwd)/numeros.txt"
declare -A NUM
[ -f "$MAPA" ] && while read -r k v; do NUM[$k]=$v; done < "$MAPA"
existentes=$(gh issue list -R "$REPO" --state all --limit 1 --json number -q 'length' 2>/dev/null || echo 0)
if [ "$existentes" != "0" ] && [ ${#NUM[@]} -eq 0 ] && [ -z "$DRY" ]; then
  echo "O repositório $REPO já tem issues e não há github/numeros.txt. Abortei para não duplicar." >&2; exit 1
fi

echo "== Labels"
while IFS='|' read -r nome cor desc; do
  run gh label create "$nome" -R "$REPO" --color "$cor" --description "$desc" --force
done <<'L'
papel: A (ambiente)|1f77b4|Ambiente, repositório, jobs e fila (Raffaella)
papel: B (paralelo)|2ca02c|Versão paralela MPI
papel: C (análise)|9467bd|Análise, gráficos e relatório
papel: todos|7f7f7f|Tarefa de todo o grupo
tipo: setup|c5def5|Configuração de conta, ambiente ou repositório
tipo: validação LAD|0e8a16|Conferir no cluster algo que já foi feito fora dele
tipo: medição|d93f0b|Jobs de medição (N=5000, 10 repetições, --exclusive)
tipo: análise|5319e7|CSV, tabela, gráficos
tipo: relatório|bfdadc|Texto do relatório PDF
tipo: vídeo|f9d0c4|Vídeo de apresentação (até 5 min)
tipo: entrega|000000|Montagem e envio do .zip
entregável|fbca04|Produz um item obrigatório do .zip
prioridade: bloqueante|b60205|Atrasar isto atrasa a fila ou a entrega
L

echo "== Milestones"
declare -A MS MSN
while IFS='|' read -r num titulo due desc; do
  if [ -n "$DRY" ]; then MS[$num]="$titulo"; echo "[dry-run] milestone '$titulo' due $due"; continue; fi
  n=$(gh api "repos/$REPO/milestones?state=all&per_page=100" -q ".[] | select(.title==\"$titulo\") | .number")
  if [ -z "$n" ]; then
    n=$(gh api "repos/$REPO/milestones" -f title="$titulo" -f due_on="$due" -f description="$desc" -q .number)
  fi
  MS[$num]="$titulo"; MSN[$num]=$n
done <<'M'
1|1 · Sexta 27/11: ambiente e sequencial|2026-11-28T02:59:00Z|Repo, conta e ambiente no LAD, hello+lscpu, sequencial na fila, esqueleto do relatório.
2|2 · Sábado 28/11: validação e medições|2026-11-29T01:00:00Z|Paralelo validado no LAD até 9h; todas as medições até 22h; agrega.py validado; slides.
3|3 · Domingo 29/11: relatório, vídeo e entrega|2026-11-29T23:00:00Z|Tabela/gráficos finais, 6 perguntas, PDF, vídeo, revisão e envio até 20h. Segunda 30/11 é só reserva.
M

cabecalho() { awk -v k="$2" 'NR==1&&/^---$/{f=1;next} f&&/^---$/{exit} f{ i=index($0,": "); if (substr($0,1,i-1)==k) print substr($0,i+2) }' "$1"; }
corpo() { awk 'NR==1&&/^---$/{f=1;next} f==1&&/^---$/{f=2;next} f==2' "$1"; }

echo "== Issues"
SUBST=""
for k in "${!NUM[@]}"; do SUBST="$SUBST s/\{\{#$k\}\}/#${NUM[$k]}/g;"; done
for arq in "$DIR"/[0-9][0-9]-*.md; do
  id=$(basename "$arq" | cut -c1-2)
  if [ -n "${NUM[$id]:-}" ]; then echo "$id já criada (#${NUM[$id]}), pulando"; continue; fi
  if [ -n "$SO" ] && [[ ",$SO," != *",$id,"* ]]; then
    SUBST_FALTA="${SUBST_FALTA:-} s/\{\{#$id\}\}/«$(cabecalho "$arq" titulo | sed 's/[\/&]/\\&/g')» (ainda não criada)/g;"
    continue
  fi
  titulo=$(cabecalho "$arq" titulo)
  papel=$(cabecalho "$arq" papel)
  labels=$(cabecalho "$arq" labels)
  msk=$(cabecalho "$arq" milestone); ms=${MS[$msk]}; msn=${MSN[$msk]:-}
  case $papel in
    A) resp=$LOGIN_A ;; B) resp=$LOGIN_B ;; C) resp=$LOGIN_C ;;
    todos) resp=$(echo "$LOGIN_A,$LOGIN_B,$LOGIN_C" | sed 's/,,*/,/g; s/^,//; s/,$//') ;;
  esac
  tmp=$(mktemp)
  corpo "$arq" | sed -E "$SUBST ${SUBST_FALTA:-}" > "$tmp"
  printf '\n---\n_Gerada a partir do cronograma do grupo (%s)._\n' "$(basename "$arq")" >> "$tmp"
  # REST (gh issue create usa GraphQL, que pode não estar disponível)
  json=$(jq -n --arg t "$titulo" --rawfile b "$tmp" --arg l "$labels" --arg a "$resp" --arg m "$msn" \
    '{title:$t, body:$b, labels:($l|split(",")), assignees:(if $a=="" then [] else ($a|split(",")) end)}
     + (if $m=="" then {} else {milestone:($m|tonumber)} end)')
  if [ -n "$DRY" ]; then
    url="https://github.com/$REPO/issues/$((10#$id))"
    echo "[dry-run] issue: $titulo | milestone: $ms | labels: $labels | responsável: ${resp:-(nenhum)}"
    [ -n "${DRY_BODY:-}" ] && { echo "----- corpo -----"; cat "$tmp"; echo "-----------------"; }
    grep -o '{{#[0-9][0-9]}}' "$tmp" | sort -u | sed 's/^/   ainda sem número: /' || true
  else
    url=$(echo "$json" | gh api "repos/$REPO/issues" --input - -q .html_url)
  fi
  NUM[$id]=${url##*/}
  [ -z "$DRY" ] && echo "$id ${NUM[$id]}" >> "$MAPA"
  SUBST="$SUBST s/\{\{#$id\}\}/#${NUM[$id]}/g;"
  echo "$id -> #${NUM[$id]}  $titulo"
  rm -f "$tmp"
done
echo "Pronto: https://github.com/$REPO/issues"
