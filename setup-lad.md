# T2 FPPD: configurar o ambiente no LAD (cluster Atlântica)

Fontes: README e `setup.sh` do repositório [mvneves/lad-go-mpi](https://github.com/mvneves/lad-go-mpi) (aula 19) e o [manual do LAD](https://lad-pucrs.github.io/docs/). Onde o guia supõe algo que essas fontes não dizem, aparece **(confirmar)**.

Prazo: **segunda, 30/11**. Hoje é sexta, 27/11, e o limite é de 2 jobs na fila por usuário. Por isso a prioridade é ter o ambiente funcionando **hoje** e submeter o job sequencial logo em seguida, porque ele não depende da versão paralela.

---

## 0. O que é necessário

| Item | Quem | Observação |
|---|---|---|
| Conta no LAD | pelo menos 1 pessoa do grupo (melhor 2 ou 3) | Se ninguém tiver conta, peça por e-mail a suporte.lad@pucrs.br com o professor em cópia (nome, e-mail, matrícula e papel no grupo). Isso pode levar dias, então peça já. O relatório precisa citar o(s) usuário(s) usados. |
| Acesso ao Sparta | quem for acessar de fora da rede da PUCRS | É o gateway `sparta.pucrs.br`, com usuário e senha do e-mail da PUCRS. |
| Repositório no GitHub | Raffaella | A estrutura sugerida está na seção 6. |
| Cliente SSH | todos | O do Linux/macOS, ou o PowerShell/WSL no Windows. |

No cluster já estão instalados o Go 1.23.2 (`/LADAPPs/Go/go-1.23.2/bin/go`) e o OpenMPI 4.1.1 (`/LADAPPs/OpenMPI/openmpi-4.1.1/`). Não é preciso instalar nada.

---

## 1. Entrar no cluster

Dentro da rede da PUCRS:

```bash
ssh <usuario_lad>@atlantica.lad.pucrs.br
```

De fora, passando pelo Sparta num único comando:

```bash
ssh -J <usuario_pucrs>@sparta.pucrs.br <usuario_lad>@atlantica.lad.pucrs.br
```

Se o `-J` não funcionar, entre em duas etapas: primeiro `ssh <usuario_pucrs>@sparta.pucrs.br` e, de lá, o `ssh` do Atlântica.

No primeiro login:
- troque a senha com `yppasswd`;
- **anote os limites que aparecem no banner do login** (max jobs na fila e max walltime). Eles vão no relatório e definem o `-t` dos jobs;
- rode `sinfo` para ver as partições e os nós, e `usoQuota` para ver o espaço livre (a cota é de 10 GB, e cada matriz de N=5000 tem cerca de 200 MB, mas só na RAM).

O `/home` é compartilhado entre o frontend e os nós de computação. Por isso, o que você compila no frontend roda direto nos jobs.

---

## 2. Configurar Go + MPI (uma vez só)

Acrescente ao `~/.bashrc`, para valer também dentro dos jobs:

```bash
cat >> ~/.bashrc <<'EOF'
# T2 FPPD: Go + OpenMPI do LAD
export PATH=/LADAPPs/Go/go-1.23.2/bin:/LADAPPs/OpenMPI/openmpi-4.1.1/bin:$PATH
export PKG_CONFIG_PATH=/LADAPPs/OpenMPI/openmpi-4.1.1/lib/pkgconfig
export LD_LIBRARY_PATH=/LADAPPs/OpenMPI/openmpi-4.1.1/lib:$LD_LIBRARY_PATH
EOF
source ~/.bashrc
```

O `setup.sh` do professor só define o `PKG_CONFIG_PATH`. As linhas de `PATH` e `LD_LIBRARY_PATH` são uma precaução, caso `go` ou `mpirun` não sejam encontrados ou o binário reclame de `libmpi.so` **(confirmar)**.

Para verificar:

```bash
go version          # deve mostrar go1.23.2
mpirun --version    # deve mostrar Open MPI 4.1.1
pkg-config --cflags --libs ompi   # não pode dar "No package 'ompi' found"
```

---

## 3. Testar com os exemplos da aula (01-hello)

```bash
cd ~
git clone https://github.com/mvneves/lad-go-mpi.git
cd lad-go-mpi
source setup.sh
make                 # roda go mod tidy (baixa o gompi) e compila tudo em bin/
```

O `go mod tidy` baixa o pacote `github.com/mvneves/gompi` da internet, então tem que ser rodado **no frontend**. Não se sabe se os nós de computação têm acesso à internet **(confirmar)**. Compile sempre no frontend e só execute nos jobs.

---

## 4. Entregáveis obrigatórios antes de medir: hello em 2 nós e lscpu

O enunciado exige as duas saídas. Rode as duas por job batch, para ficarem num `.out` com o número do job. Salve como `jobs/hello.job`:

```bash
#!/bin/bash
#SBATCH -J hello
#SBATCH -N 2
#SBATCH --ntasks-per-node=8
#SBATCH --exclusive
#SBATCH -t 00:05:00
#SBATCH -o %x.%j.out

echo "Início: $(date)"
echo "Job:    $SLURM_JOB_ID"
echo "Nós:    $SLURM_JOB_NODELIST"

mpirun -np 16 --map-by ppr:8:node ~/lad-go-mpi/bin/01-hello | sort -t= -k4 -n

echo "== lscpu (nó $(hostname))"
lscpu

echo "Fim:    $(date)"
```

```bash
sbatch jobs/hello.job
squeue -u $USER        # acompanha a fila
cat hello.<jobid>.out  # deve listar ranks 0–15 em 2 hosts diferentes, 8 em cada
```

Confira no `lscpu`: 8 núcleos físicos, 16 threads, o modelo da CPU e o tamanho das caches L1/L2/L3. Isso serve para as perguntas 4 e 6.

---

## 5. Primeira medição já hoje: a versão sequencial

Ela não depende do código paralelo e ocupa só 1 dos 2 lugares na fila.

```bash
cd ~/<repo>/sequencial
go build -o sequencial .
./sequencial -n 500        # teste rápido no frontend (só para validar, NÃO é medição)
sbatch sequencial.job      # 10 repetições com N=5000, nó exclusivo
```

O `sequencial.job` pede `-t 01:00:00`. Se cada execução levar mais de uns 5 minutos, as 10 repetições não cabem nesse tempo. Veja o tempo da primeira repetição no `.out` e, se precisar, aumente o `-t` respeitando o max walltime do banner. Ou divida em 2 jobs de 5 repetições, guardando os dois `.out`.

O `.out` sequencial também dá a **fração sequencial** do Amdahl, que é a geração dividida pelo tempo total.

---

## 6. Estrutura sugerida do repositório

```
t2-fppd/
├── sequencial/          # cópia exata do código fornecido (main.go, go.mod, README.md)
├── paralelo/
│   ├── go.mod           # module paralelo; require github.com/mvneves/gompi v0.4.0
│   ├── main.go          # MPI: main, distribuição/coleta, medição de tempos
│   ├── matriz.go        # geraMatrizes, multiplica, verifica COPIADAS SEM ALTERAÇÃO
│   └── README.md        # como compilar e executar
├── jobs/                # todos os .job submetidos (hello, sequencial, paralelo-1x2, ...)
├── resultados/
│   ├── out/             # .out originais, SEM edição (nome com o nº do job)
│   └── execucoes.csv    # 1 linha por execução: config, repetição, job, tempos
├── analise/             # script que lê os .out, gera o CSV, a tabela e os gráficos
├── relatorio/           # fonte e PDF final (4–6 págs)
└── .gitignore           # binários: sequencial/sequencial, paralelo/paralelo, bin/
```

Para criar o `go.mod` da versão paralela, no frontend:

```bash
cd paralelo
go mod init paralelo
go get github.com/mvneves/gompi@v0.4.0
```

Para levar o repositório ao cluster: com o repo **público**, basta um `git clone https://...`. Com o repo privado, gere uma chave SSH no cluster (`ssh-keygen -t ed25519`) e cadastre a chave pública como *deploy key* no GitHub, ou adicione-a à conta de quem for fazer o clone. Não coloquem tokens nem senhas no repositório.

Para trazer os `.out` de volta, rode na máquina local:

```bash
scp -J <usuario_pucrs>@sparta.pucrs.br "<usuario_lad>@atlantica.lad.pucrs.br:~/<repo>/*.out" resultados/out/
```

Também dá para fazer `git add` dos `.out` direto do cluster, o que é mais simples.

---

## 7. Como os jobs paralelos vão rodar (modelo)

Mesmo cabeçalho do `sequencial.job`. Muda só a alocação e a chamada do `mpirun`. Exemplos:

| Config | `#SBATCH` | `mpirun` |
|---|---|---|
| 1×4 | `-N 1 --ntasks-per-node=4 --exclusive` | `mpirun -np 4 --map-by ppr:4:node --bind-to core ./paralelo` |
| 2×4 | `-N 2 --ntasks-per-node=4 --exclusive` | `mpirun -np 8 --map-by ppr:4:node --bind-to core ./paralelo` |
| 4×8 | `-N 4 --ntasks-per-node=8 --exclusive` | `mpirun -np 32 --map-by ppr:8:node --bind-to core ./paralelo` |
| 1×16 | `-N 1 --ntasks-per-node=16 --exclusive` | `mpirun -np 16 --bind-to hwthread ./paralelo` |
| 1×32 | `-N 1 --ntasks-per-node=16 --exclusive` | `mpirun -np 32 --oversubscribe --bind-to none ./paralelo` |

- O `ppr:X:node` garante X processos por nó. Sem ele, o OpenMPI pode encher o primeiro nó antes de usar o segundo.
- Com `--bind-to core`, cada processo fica num núcleo físico, que é o que a série de escalabilidade exige.
- O 1×32 passa do limite de 16 tarefas reservadas, por isso precisa de `--oversubscribe`.
- O manual do LAD recomenda `srun`, mas a aula usa o OpenMPI de `/LADAPPs` com `mpirun`. Sigam a aula.
- Para usar bem os 2 lugares na fila, é melhor juntar várias configurações num mesmo job, cada uma com 10 repetições e cabeçalho de data/job/nós. Isso vale desde que o número de nós seja o mesmo e o tempo caiba no walltime. Exemplo: um job de 1 nó roda 1×2, 1×4, 1×6, 1×8, 1×16 e 1×32. O enunciado não proíbe isso, mas confirmem com o professor se tiverem dúvida.

---

## 8. Erros comuns

| Erro | Causa e solução |
|---|---|
| `No package 'ompi' found` | O `PKG_CONFIG_PATH` não está definido. Rode `source setup.sh` ou ajuste o `~/.bashrc`. |
| `not enough slots available` | `-np` maior que as tarefas reservadas. Ajuste o `--ntasks-per-node` ou use `--oversubscribe` (só no 1×32). |
| `undefined: mpi.Start` | Usem `mpi.Init()`, `defer mpi.Finalize()` e `world := mpi.NewComm(true)`. |
| `go: command not found` no job | O PATH não vale no job. Coloque os `export` no `~/.bashrc` ou no início do `.job`. |
| `go mod` tentando baixar dentro do job | Compile no frontend antes de submeter. O job só executa o binário. |
| Job preso em `PD` | Fila cheia. Veja o motivo com `squeue -u $USER`. Planejem os jobs com antecedência. |
