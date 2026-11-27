#!/bin/bash
# Submete os jobs na ordem dada, mantendo no máximo 2 jobs do usuário na fila
# (limite do Atlântica: jobs pendentes também contam).
#
# Uso, a partir da RAIZ do repositório, no frontend:
#   nohup ./jobs/submeter.sh jobs/p-1x8.job jobs/p-4x8.job ... > resultados/submissoes.log 2>&1 &
# ou, sem argumentos, usa a ORDEM padrão abaixo.
# Acompanhar: tail -f resultados/submissoes.log ; squeue -u $USER
# Se a sessão do frontend cair e o nohup não sobreviver, rode de novo só com os
# jobs que faltam (o log mostra quais já foram submetidos).

MAX=${MAX_FILA:-2}
ORDEM=(
  jobs/p-1x8.job  jobs/p-4x8.job
  jobs/p-1x2.job  jobs/p-2x8.job
  jobs/p-1x4.job  jobs/p-4x2.job
  jobs/p-1x6.job  jobs/p-2x4.job
  jobs/p-1x16.job jobs/p-1x32.job
)
[ $# -gt 0 ] && ORDEM=("$@")

mkdir -p resultados/out
[ -x paralelo/paralelo ] || echo "AVISO: paralelo/paralelo não encontrado ou não executável"

for job in "${ORDEM[@]}"; do
  while [ "$(squeue -h -u "$USER" | wc -l)" -ge "$MAX" ]; do
    sleep 60
  done
  saida=$(sbatch "$job" 2>&1)
  echo "$(date '+%F %T')  $job  ->  $saida"
  sleep 5   # dá tempo do squeue enxergar o job novo
done
echo "$(date '+%F %T')  todos submetidos"
