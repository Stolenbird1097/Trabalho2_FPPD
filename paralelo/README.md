# T2: versão paralela (MPI em Go)

Multiplicação C = A × B com N = 5000, usando o pacote `github.com/mvneves/gompi`.
As funções `geraMatrizes`, `multiplica` e `verifica` (e a `semente`) estão em
`matriz.go`, copiadas **sem alteração** de `../sequencial/main.go`. Para conferir:

```bash
bash confere-funcoes.sh     # compara com ../sequencial/main.go
```

## Compilar (no frontend do LAD)

```bash
source ~/lad-go-mpi/setup.sh   # ou os export do ~/.bashrc (PKG_CONFIG_PATH do OpenMPI)
cd paralelo
go mod download                # baixa o gompi (precisa de internet: só no frontend)
go build -o paralelo .
```

## Executar

```bash
mpirun -np 4 ./paralelo -n 500   # teste rápido, NÃO é medição
mpirun -np 4 ./paralelo          # N = 5000 (padrão)
```

As medições são feitas pelos jobs em `../jobs/` (sbatch, nós exclusivos, 10 repetições).

## Como funciona

- **Divisão do trabalho:** A é dividida em p blocos de linhas contíguas. Cada processo
  recebe ⌊N/p⌋ linhas e os N mod p primeiros recebem uma a mais (ex.: N = 5000 e p = 6
  dá 834, 834, 833, 833, 833, 833). Funciona com qualquer p, inclusive p > N.
- **Comunicação:** só o rank 0 gera A e B. O gompi não tem operações coletivas (só
  `Send`/`Recv`/`Barrier`), então elas foram feitas com ponto a ponto:
  - B vai para todos por **broadcast em árvore binomial** (⌈log₂ p⌉ etapas, como o `MPI_Bcast`);
  - cada processo recebe do rank 0 o seu **bloco de linhas de A** (como o `MPI_Scatterv`);
  - cada processo devolve o seu **bloco de linhas de C** ao rank 0, que o grava direto na
    posição final (como o `MPI_Gatherv`). O rank 0 também calcula o seu bloco.
- **Medição (`MPI_Wtime`):** há uma barreira antes do início e no fim de cada fase. O tempo
  de cada fase impresso pelo rank 0 é, portanto, o do processo mais lento naquela fase, e
  o tempo total (do início da geração ao fim da coleta) é a soma das quatro fases. Cada
  processo mede também o seu tempo de cálculo (só a chamada a `multiplica`) e de
  distribuição; esses valores são enviados ao rank 0 depois do fim da medição.

## Saída (lida por `../analise/agrega.py`)

```
Paralelo: N=5000, processos=8, host=... (rank 0)
Divisão: blocos de linhas de A, 625 a 625 linhas por processo
Tempo de geração:       X s
Tempo de distribuição:  X s
Tempo de cálculo:       X s
Tempo de coleta:        X s
Tempo total:            X s
Cálculo rank 0: X s (host=..., linhas=..., distribuição=X s)
...
Cálculo por processo:   min=X s, mediana=X s, max=X s
Verificação:
  ... (mesma função verifica do sequencial; tem de ser idêntica)
```
