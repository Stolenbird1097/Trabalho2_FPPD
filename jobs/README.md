# Jobs e plano de testes no LAD

Todos os jobs são submetidos **a partir da raiz do repositório** e gravam o `.out` em `resultados/out/<nome>.<jobid>.out`, sem edição. Cada job imprime data, `SLURM_JOB_ID`, `SLURM_JOB_NODELIST` e a linha `Config:` no início, e a data no fim. Todos usam `--exclusive` e 10 repetições com N = 5000.

| Job | Série | Nós × proc/nó | `#SBATCH` | `mpirun` | `-t` |
|---|---|---|---|---|---|
| `sequencial.job` | referência | 1 × 1 | `-N 1 -n 1` | (sem MPI) | 1h |
| `p-1x2.job` | escalabilidade | 1 × 2 | `-N 1 --ntasks-per-node=2` | `--map-by ppr:2:node --bind-to core` | 45min |
| `p-1x4.job` | escalabilidade | 1 × 4 | `-N 1 --ntasks-per-node=4` | `--map-by ppr:4:node --bind-to core` | 30min |
| `p-1x6.job` | escalabilidade | 1 × 6 | `-N 1 --ntasks-per-node=6` | `--map-by ppr:6:node --bind-to core` | 30min |
| `p-1x8.job` | as três séries | 1 × 8 | `-N 1 --ntasks-per-node=8` | `--map-by ppr:8:node --bind-to core` | 30min |
| `p-2x8.job` | escalabilidade | 2 × 8 | `-N 2 --ntasks-per-node=8` | `--map-by ppr:8:node --bind-to core` | 30min |
| `p-4x8.job` | escalabilidade | 4 × 8 | `-N 4 --ntasks-per-node=8` | `--map-by ppr:8:node --bind-to core` | 30min |
| `p-2x4.job` | rede | 2 × 4 | `-N 2 --ntasks-per-node=4` | `--map-by ppr:4:node --bind-to core` | 30min |
| `p-4x2.job` | rede | 4 × 2 | `-N 4 --ntasks-per-node=2` | `--map-by ppr:2:node --bind-to core` | 30min |
| `p-1x16.job` | proc. por núcleo | 1 × 16 | `-N 1 --ntasks-per-node=16` | `--map-by hwthread --bind-to hwthread` | 30min |
| `p-1x32.job` | proc. por núcleo | 1 × 32 | `-N 1 --ntasks-per-node=16` | `--oversubscribe --bind-to none` | 45min |

Extra (entregável obrigatório, não é medição): `hello.job` roda o `01-hello` em 2 nós e o `lscpu`.

Validação (não é medição): `valida.job` não compila nada (compile antes no frontend), só roda `-n 500` com P = 1, 2, 3, 7, 16 em 1 nó, P = 8 em 2 nós e P = 32 com `--oversubscribe`, e compara cada `Checksum` com o do sequencial (linhas `RESULTADO ...: OK`). Grava em `resultados/validacao/`, fora de `resultados/out/`, para não entrar na agregação.

A 1ª repetição de cada job paralelo usa `--report-bindings`, que registra no `.out` em que núcleo/thread cada processo ficou. Isso serve de evidência para as perguntas 4 e 6.

## Estimativa de tempo e walltime

Sem medição ainda, a estimativa é de 1 a 3 min por execução sequencial com N = 5000 (1,25 × 10¹¹ multiplicações-somas). **Confirmem na 1ª repetição do `sequencial.job`.** Se uma execução passar de ~5 min, as 10 repetições não cabem em 1h: aumentem o `-t` de todos os jobs proporcionalmente (respeitando o max walltime do banner do login) ou dividam em dois jobs de 5 repetições, guardando os dois `.out`.

## Ordem de submissão (máx. 2 jobs na fila por usuário)

**Hoje (sexta, 27/11), assim que o ambiente estiver pronto** (não dependem da versão paralela):
1. `sbatch jobs/hello.job`
2. `sbatch jobs/sequencial.job`

**Assim que a versão paralela estiver validada** (resultado idêntico ao sequencial num teste com `-n 500` no frontend e num job curto), em pares:

| Rodada | Jobs | Por quê |
|---|---|---|
| 1 | `p-1x8`, `p-4x8` | 1×8 entra nas três séries; 4 nós exclusivos tendem a esperar mais na fila, então vão cedo |
| 2 | `p-1x2`, `p-2x8` | 1×2 é o paralelo mais longo |
| 3 | `p-1x4`, `p-4x2` | outro de 4 nós cedo |
| 4 | `p-1x6`, `p-2x4` | |
| 5 | `p-1x16`, `p-1x32` | |

Para não ter que ficar olhando a fila, o `submeter.sh` faz isso sozinho: espera ter menos de 2 jobs seus na fila e submete o próximo.

```bash
cd ~/<repo>
(cd paralelo && go build -o paralelo .)
nohup ./jobs/submeter.sh > resultados/submissoes.log 2>&1 &   # usa a ordem acima
tail -f resultados/submissoes.log
squeue -u $USER
```

Observações:
- Os jobs pendentes também contam no limite de 2. Por isso o script não usa `--dependency` (encadear jobs deixaria vários na fila ao mesmo tempo).
- Se o frontend matar processos em segundo plano, rodem o `submeter.sh` dentro de `tmux` ou `screen`, ou passem só os jobs que faltam: `./jobs/submeter.sh jobs/p-1x6.job jobs/p-2x4.job`.
- Durante a rodada, **ninguém do grupo deve submeter outro job com o mesmo usuário**, senão o limite trava o script. A conta do LAD é uma só por grupo, então o limite de 2 jobs vale para o grupo inteiro.
- Confiram cada `.out` assim que terminar: 10 blocos `== Repetição`, `Tempo total` em todos e o mesmo `Checksum` do sequencial. Job que falhou é refeito na hora, não perto do prazo.

## Checklist dos .out

- [ ] hello (2 nós, ranks 0–15) e lscpu
- [ ] sequencial
- [ ] 1×2  - [ ] 1×4  - [ ] 1×6  - [ ] 1×8  - [ ] 2×8  - [ ] 4×8
- [ ] 2×4  - [ ] 4×2
- [ ] 1×16  - [ ] 1×32

## Agregação

```bash
python3 analise/agrega.py resultados/out/*.out --graficos
```

Gera em `resultados/`: `execucoes.csv` (1 linha por execução, que é o entregável 4), `tabela.csv`/`tabela.md` (mediana, mín., máx., speedup, eficiência e Amdahl por configuração), `fases.csv`, `calculo_ranks.csv` (pergunta 5) e, com `--graficos` (precisa de `matplotlib`), `graficos/speedup.png` (log-log, ideal e teto de Amdahl), `eficiencia.png`, `fases_rede.png` e `fases_proc_nucleo.png`. Avisa se alguma configuração tem menos de 10 execuções ou checksum diferente do sequencial.

- Fração sequencial f = mediana de (tempo de geração / tempo total) na versão sequencial. Teto de Amdahl = 1/f, e S(p) = 1 / (f + (1 − f)/p).
- Speedup = T_seq mediano / T mediano da configuração. Eficiência = speedup / nº de processos.

### Formato de saída que a versão paralela precisa imprimir (para o script ler)

Pelo rank 0, uma vez por execução:

```
Tempo de geração:      X s
Tempo de distribuição: X s
Tempo de cálculo:      X s
Tempo de coleta:       X s
Tempo total:           X s
Cálculo rank 0: X s
Cálculo rank 1: X s
...
Verificação:            (a mesma função verifica do sequencial)
  ...
  Checksum    = ...
```
