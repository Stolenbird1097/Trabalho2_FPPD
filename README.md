# T2 FPPD: multiplicação de matrizes com MPI em Go

Trabalho 2 de Fundamentos de Processamento Paralelo e Distribuído (98713-04).
Versão paralela com MPI em Go ([gompi](https://github.com/mvneves/gompi)) da multiplicação C = A × B
com N = 5000, medida no cluster Atlântica (LAD) e analisada com speedup, eficiência e Lei de Amdahl.

- **Integrantes:** Raffaella Aranha, Arthur Pimentel, Tiago Prudencio e Juliano Machado
- **Conta do LAD usada em todos os experimentos:** `fppd32010`
- **Versão do código usada nas medições:** tag `v1-medicao`
- **Relatório:** [`relatorio/relatorio-T2-FPPD.pdf`](relatorio/relatorio-T2-FPPD.pdf)
- **Grupo:** Grupo 10

## Conteúdo

```
sequencial/            versão sequencial fornecida no Moodle, sem alteração (go.mod, sequencial.job)
paralelo/              versão MPI (main.go; matriz.go com as funções do sequencial copiadas sem alteração)
jobs/                  todos os scripts submetidos com sbatch (hello, sequencial, valida, p-NxP) e submeter.sh
resultados/out/        .out de todos os jobs de medição, sem edição (número do job no nome),
                       incluindo hello.47726.out (01-hello em 2 nós + lscpu de um nó)
resultados/validacao/  .out do valida.job (checksum do paralelo igual ao sequencial; não é medição)
resultados/execucoes.csv  uma linha por execução: configuração, repetição, job e tempos
resultados/            demais tabelas geradas a partir dos .out (tabela, fases, cálculo por rank)
analise/agrega.py      lê os .out e gera os CSVs, a tabela e os gráficos
graficos/              gráficos usados no relatório
relatorio/             fonte LaTeX (main.tex + secoes/) e o PDF final
```

## Ambiente (frontend do Atlântica)

Go 1.23.2 e OpenMPI 4.1.1 do LAD, como na aula 19. No `~/.bashrc`:

```bash
export PATH=/LADAPPs/Go/go-1.23.2/bin:/LADAPPs/OpenMPI/openmpi-4.1.1/bin:$PATH
export PKG_CONFIG_PATH=/LADAPPs/OpenMPI/openmpi-4.1.1/lib/pkgconfig
export LD_LIBRARY_PATH=/LADAPPs/OpenMPI/openmpi-4.1.1/lib:$LD_LIBRARY_PATH
```

O `hello.job` usa o exemplo `01-hello` do [lad-go-mpi](https://github.com/mvneves/lad-go-mpi), compilado em `~/lad-go-mpi`:

```bash
git clone https://github.com/mvneves/lad-go-mpi.git ~/lad-go-mpi
cd ~/lad-go-mpi && source setup.sh && make
```

## Compilação

A partir da raiz do repositório:

```bash
(cd sequencial && go build -o sequencial .)
(cd paralelo && go mod download && go build -o paralelo .)
bash paralelo/confere-funcoes.sh     # confirma que geraMatrizes, multiplica e verifica são idênticas às do sequencial
```

## Execução

Teste rápido no frontend (não é medição):

```bash
./sequencial/sequencial -n 500
mpirun -np 4 --oversubscribe ./paralelo/paralelo -n 500
```

Sem `-n`, os dois programas usam N = 5000. O paralelo imprime o tempo total, o tempo de cada fase
(geração, distribuição, cálculo, coleta), o tempo de cálculo de cada processo e a mesma verificação do sequencial.

### Medições (sbatch, nós exclusivos, 10 repetições)

Todos os jobs são submetidos da raiz do repositório e gravam em `resultados/out/<nome>.<jobid>.out`:

```bash
mkdir -p resultados/out resultados/validacao
sbatch jobs/hello.job          # 01-hello em 2 nós + lscpu
sbatch jobs/sequencial.job     # referência do speedup
sbatch jobs/valida.job         # checksum do paralelo com N = 500 (não é medição)
nohup ./jobs/submeter.sh > resultados/submissoes.log 2>&1 &   # as 10 configurações paralelas, no máx. 2 na fila
```

| Job | Configuração (nós × processos por nó) | Série |
|---|---|---|
| `sequencial.job` | 1 × 1, sem MPI | referência |
| `p-1x2`, `p-1x4`, `p-1x6`, `p-1x8`, `p-2x8`, `p-4x8` | como no nome | escalabilidade |
| `p-1x8`, `p-2x4`, `p-4x2` | como no nome | rede |
| `p-1x8`, `p-1x16`, `p-1x32` | como no nome (1 × 32 com `--oversubscribe`) | processos por núcleo |

Detalhes de cada `#SBATCH` e do `mpirun` em [`jobs/README.md`](jobs/README.md).

Jobs usados no relatório: sequencial 47727; hello 47726; 1×2 48776, 1×4 48784, 1×6 48790, 1×8 48772,
2×8 48783, 4×8 48773, 2×4 48791, 4×2 48785, 1×16 48793, 1×32 48795.

## Análise

```bash
python3 analise/agrega.py resultados/out/*.out --graficos   # precisa de matplotlib
```

Gera `resultados/execucoes.csv`, `tabela.csv`/`tabela.md`, `fases.csv`, `calculo_ranks.csv` e os gráficos.
Todo número do relatório pode ser conferido nesses arquivos e nos `.out` de origem.
