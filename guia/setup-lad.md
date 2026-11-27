# T2 FPPD: configurar o ambiente no LAD (cluster Atlântica)

Fontes: README e `setup.sh` do repositório [mvneves/lad-go-mpi](https://github.com/mvneves/lad-go-mpi) (aula 19) e o [manual do LAD](https://lad-pucrs.github.io/docs/). Onde o guia supõe algo que essas fontes não dizem, aparece **(confirmar)**.

Repositório do grupo: **https://github.com/Stolenbird1097/Trabalho2_FPPD** (privado). Ele já traz `sequencial/`, `paralelo/`, `jobs/` (todos os `.job`, `valida.job` e `submeter.sh`), `analise/agrega.py` e `github/` (rascunho das issues). As issues #1 a #5 seguem este guia: #2 trata da conta, #3 do ambiente, #4 do hello e lscpu e #5 do sequencial.

Prazo: **domingo, 29/11, às 20h** (entrega interna). Segunda, 30/11, fica só de reserva. O limite é de 2 jobs na fila por usuário. Por isso a prioridade é ter o ambiente funcionando **hoje** e submeter o `hello.job` e o `sequencial.job` logo em seguida, porque os dois não dependem da versão paralela.

---

## 0. O que é necessário

| Item | Quem | Observação |
|---|---|---|
| Conta no LAD | **uma por grupo**, a da Raffaella | Todos usam o mesmo usuário. O relatório cita esse usuário. Para B e C entrarem sem a senha, cada um gera uma chave SSH no próprio computador (`ssh-keygen -t ed25519`) e manda a chave **pública** (`~/.ssh/id_ed25519.pub`). A Raffaella cola essa chave em `~/.ssh/authorized_keys` no cluster. Nunca passem a chave privada nem a senha. |
| Acesso ao Sparta | quem for acessar de fora da rede da PUCRS | É o gateway `sparta.pucrs.br`, com usuário e senha do e-mail da PUCRS. |
| Acesso ao repositório | todos | `Stolenbird1097/Trabalho2_FPPD` é privado. B e C precisam aceitar o convite de colaborador. O cluster precisa de uma chave SSH (seção 3b). |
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
- troque a senha com `yppasswd`. Se B e C entram por chave SSH, só a Raffaella precisa saber a senha;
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

O `hello.job` do repositório usa `~/lad-go-mpi/bin/01-hello`. Por isso, o lad-go-mpi tem que ficar **exatamente em `~/lad-go-mpi`**.

### 3b. Clonar o repositório do grupo no cluster

Como o repositório é privado, o clone por HTTPS pede login. O jeito mais simples é usar uma chave SSH gerada **no cluster**:

```bash
ssh-keygen -t ed25519 -C "lad-atlantica"     # Enter para aceitar o padrão
cat ~/.ssh/id_ed25519.pub                     # copie esta linha
```

Cole a chave pública no GitHub. Há dois jeitos:
- **Deploy key**: em *Trabalho2_FPPD → Settings → Deploy keys → Add deploy key*. Marque *Allow write access* para poder dar `git push` dos `.out` a partir do cluster. Quem faz isso é a dona do repositório. Vale só para este repo.
- **Chave da conta**: em *GitHub → Settings → SSH and GPG keys → New SSH key*, na conta de quem vai usar o cluster.

Depois, ainda no cluster:

```bash
ssh -T git@github.com                         # deve responder "Hi ...! You've successfully authenticated"
cd ~
git clone git@github.com:Stolenbird1097/Trabalho2_FPPD.git
cd Trabalho2_FPPD
git config user.name  "<seu nome>"
git config user.email "<seu e-mail do GitHub>"
```

Se o `ssh -T` travar, pode ser que o frontend bloqueie a porta 22 de saída **(confirmar)**. Nesse caso, acrescente em `~/.ssh/config`:

```
Host github.com
  Hostname ssh.github.com
  Port 443
  User git
```

Como último recurso, clone por HTTPS com um *fine-grained personal access token* que dê acesso só a esse repositório. Digite o token quando o git pedir a senha e **nunca** o grave em arquivo do repositório.

Para compilar as duas versões, a partir da raiz do repositório no frontend:

```bash
(cd sequencial && go build -o sequencial .)
(cd paralelo && go mod download && go build -o paralelo .)
bash paralelo/confere-funcoes.sh               # confirma que as funções são idênticas às do sequencial
mkdir -p resultados/out resultados/validacao
```

---

## 4. Entregáveis obrigatórios antes de medir: hello em 2 nós e lscpu

O enunciado exige as duas saídas. O job já está no repositório em `jobs/hello.job`. Ele roda o `01-hello` com 16 processos em 2 nós (8 em cada) e depois o `lscpu`. Submeta **da raiz do repositório**, porque o `.out` vai para `resultados/out/`:

```bash
cd ~/Trabalho2_FPPD
sbatch jobs/hello.job
squeue -u $USER                        # acompanha a fila
cat resultados/out/hello.<jobid>.out   # ranks 0–15, em 2 hosts diferentes, 8 em cada
```

Confira no `lscpu`: 8 núcleos físicos, 16 threads, o modelo da CPU e o tamanho das caches L1/L2/L3. Isso serve para as perguntas 4 e 6.

---

## 5. Primeira medição já hoje: a versão sequencial

Ela não depende do código paralelo. Use `jobs/sequencial.job`, que é igual ao fornecido mas grava o `.out` em `resultados/out/`:

```bash
cd ~/Trabalho2_FPPD
./sequencial/sequencial -n 500   # teste rápido no frontend (só para validar, NÃO é medição)
sbatch jobs/sequencial.job       # 10 repetições com N=5000, nó exclusivo
```

O hello e o sequencial cabem juntos nos 2 lugares da fila.

O job pede `-t 01:00:00`. Veja o tempo da 1ª repetição no `.out`. Se passar de uns 5 minutos, as 10 repetições não cabem. Nesse caso, aumente o `-t` respeitando o max walltime do banner (e ajuste também os `p-*.job`, ver `jobs/README.md`) ou divida em 2 jobs de 5 repetições, guardando os dois `.out`.

O `.out` sequencial também dá a **fração sequencial** do Amdahl, que é a geração dividida pelo tempo total.

---

## 6. Estrutura do repositório

```
Trabalho2_FPPD/
├── sequencial/          # código fornecido, sem alteração
├── paralelo/            # versão MPI: main.go, matriz.go (funções copiadas), go.mod (gompi v0.4.0), confere-funcoes.sh
├── jobs/                # hello.job, sequencial.job, valida.job, p-NxP.job (10 configs), submeter.sh, README.md
├── resultados/
│   ├── out/             # .out originais das medições, SEM edição (criado pelos jobs)
│   └── validacao/       # .out do valida.job (fora da agregação)
├── analise/agrega.py    # lê resultados/out/*.out e gera CSV, tabela e gráficos
├── relatorio/           # fonte e PDF final (4–6 págs), a criar (issue do esqueleto)
├── github/              # rascunho e script das issues
└── setup-lad.md         # este guia
```

Para guardar os `.out` no repositório, direto do cluster:

```bash
cd ~/Trabalho2_FPPD
git pull --rebase
git add resultados/out/*.out
git commit -m "Saídas do job <jobid> (<config>)"
git push
```

Alternativamente, copie para a máquina local com
`scp -J <usuario_pucrs>@sparta.pucrs.br "<usuario_lad>@atlantica.lad.pucrs.br:~/Trabalho2_FPPD/resultados/out/*.out" resultados/out/`.

Confirme que o `.gitignore` exclui os binários `sequencial/sequencial` e `paralelo/paralelo`.

---

## 7. Validação e medições paralelas

Os detalhes estão em `jobs/README.md`. A ordem é esta:

1. **Validar** (issue da validação): `sbatch jobs/valida.job`. O job roda `-n 500` com P = 1, 2, 3, 7, 16, 8 em 2 nós e 32 com oversubscribe, e compara o checksum com o sequencial. Todas as linhas `RESULTADO ...: OK` precisam aparecer em `resultados/validacao/`.
2. **Medir**: `nohup ./jobs/submeter.sh > resultados/submissoes.log 2>&1 &`, de preferência dentro de `tmux` ou `screen`. O script submete os 10 `p-*.job` em pares, sem passar de 2 na fila. Como a conta é uma só, **o limite de 2 jobs na fila vale para o grupo inteiro**. Enquanto o script roda, ninguém do grupo submete nada, nem o `valida.job` nem testes. Combinem quem vai submeter em cada momento.
3. **Conferir** cada `.out` assim que sair: 10 repetições, `Tempo total` em todas e o mesmo checksum do sequencial.
4. **Agregar**: `python3 analise/agrega.py resultados/out/*.out --graficos`.

Todos os jobs paralelos usam `--map-by ppr:X:node --bind-to core`. O 1×16 usa `--bind-to hwthread` e o 1×32 usa `--oversubscribe`. O manual do LAD recomenda `srun`, mas a aula usa `mpirun` com o OpenMPI de `/LADAPPs`. Sigam a aula.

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
