# Como acessar o LAD (cluster Atlântica)

Guia rápido para o Arthur e o Tiago. O passo a passo completo do ambiente está em [`../setup-lad.md`](../setup-lad.md).

## A conta do grupo

| | |
|---|---|
| Usuário do LAD | `fppd32010` (uma conta por grupo) |
| Senha do LAD | a Raffaella passa por mensagem privada. **Nunca** coloquem a senha no repositório, em issue ou em print. |
| Cluster | `atlantica.lad.pucrs.br` |
| Gateway externo | `sparta.pucrs.br`. O usuário é o **início do seu e-mail da PUCRS** (a parte antes do `@`) e a senha é a **senha do seu e-mail da PUCRS**. |

## 1. Entrar no cluster

Os comandos funcionam igual no **cmd/PowerShell** (o Windows 10/11 já vem com `ssh`) e no **Git Bash**.

**De dentro da rede da PUCRS** (Wi-Fi ou laboratório):

```bash
ssh fppd32010@atlantica.lad.pucrs.br
```

**De fora da PUCRS**, passando pelo Sparta. Troque `SEU_USUARIO_PUCRS` pelo início do seu e-mail da PUCRS. Por exemplo, se o e-mail é `arthur.silva@edu.pucrs.br`, o usuário é `arthur.silva`:

```bash
ssh -J SEU_USUARIO_PUCRS@sparta.pucrs.br fppd32010@atlantica.lad.pucrs.br
```

O ssh pede duas senhas: primeiro a **senha do seu e-mail da PUCRS** (para o Sparta) e depois a senha do LAD. Na primeira conexão ele pergunta `Are you sure you want to continue connecting?`. Respondam `yes`.

Se o `-J` não funcionar, entrem em duas etapas: `ssh SEU_USUARIO_PUCRS@sparta.pucrs.br` e, já dentro do Sparta, `ssh fppd32010@atlantica.lad.pucrs.br`.

Se der certo, o prompt fica assim: `fppd32010@atlantica:~$`. Para sair, use `exit`.

---

## 2. Regras de uso (a conta é de todos)

- **Só a Raffaella submete jobs** (`sbatch`). Quem precisar rodar alguma coisa, como o `valida.job` ou um teste, pede para ela.
- **O limite é de 2 jobs na fila para o grupo inteiro** (`MaxSubmit=2` na conta `fppd32010`). Jobs pendentes também contam. Um `sbatch` a mais trava o `submeter.sh` das medições.
- **Não rodem nada pesado no frontend.** Compilar (`go build`) e testar com `-n 500` pode. N = 5000, `mpirun` com muitos processos ou laços de repetição não podem. Toda medição é feita por job batch.
- **Não apaguem nem editem nada em `resultados/`.** Os `.out` são entregáveis e precisam ficar sem edição, e um `.out` perdido significa medição perdida.
- Não mexam no `~/.bashrc` nem em `~/.ssh/` da conta.
- O `/home` tem 10 GB (`usoQuota`). Não copiem arquivos grandes para lá.

Comandos que podem rodar à vontade:

```bash
squeue -u fppd32010      # jobs do grupo na fila
sinfo                    # estado dos nós
ls ~/Trabalho2_FPPD/resultados/out/   # .out já gerados
cat ~/Trabalho2_FPPD/resultados/out/<arquivo>.out
```

## 3. Limites do cluster (conferidos em 27/11)

| Item | Valor | Fonte |
|---|---|---|
| Jobs na fila por usuário | **2** (`MaxSubmit=2`) | `sacctmgr show assoc user=fppd32010` |
| Walltime máximo | sem limite (`MaxWall` vazio; `MaxTime=UNLIMITED` na partição) | `sacctmgr` e `scontrol show partition LAD_geral` |
| Partição | `LAD_geral` (padrão) | `sinfo` |
| Nós | 16 (`atlantica01`–`16`); `atlantica02` fora do ar em 27/11 | `sinfo` |
| Por nó | 16 CPUs = 2 sockets × 4 núcleos × 2 HT, 16 GB de RAM | `sinfo -N -l` |
| Quota do `/home` | 10 GB | `usoQuota` |

## 4. Problemas comuns

| Sintoma | O que fazer |
|---|---|
| `Connection timed out` no Sparta | Confira o usuário (início do e-mail da PUCRS) e a senha do e-mail. Se persistir, tente de dentro da rede da PUCRS. |
| `Permission denied` no Atlântica | Se foi na 1ª senha, é a do e-mail da PUCRS. Se foi na 2ª, a senha do LAD está errada (ela foi trocada em 27/11; peça a atual à Raffaella). |
| `ssh: command not found` no cmd | Usem o Git Bash, ou ativem o "Cliente OpenSSH" em Configurações → Aplicativos → Recursos opcionais. |
