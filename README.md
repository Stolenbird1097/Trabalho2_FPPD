# T2 FPPD: multiplicação de matrizes com MPI em Go

> **README interno do grupo.** Serve para a gente se organizar até a entrega e **será refeito antes do envio**, com as instruções de compilação e execução que o enunciado pede.

Trabalho 2 de FPPD (98713-04): paralelizar C = A × B com N = 5000 usando MPI em Go ([gompi](https://github.com/mvneves/gompi)), medir no cluster Atlântica (LAD) e analisar speedup, eficiência e Lei de Amdahl.

**Entrega interna: domingo 29/11 às 20h.** Segunda 30/11 fica só de reserva (o horário limite exato está no Moodle).

## Links

| O quê | Onde |
|---|---|
| Issues (o que cada um faz) | [Issues](https://github.com/Stolenbird1097/Trabalho2_FPPD/issues) |
| Prazos por dia | [Milestones](https://github.com/Stolenbird1097/Trabalho2_FPPD/milestones) |
| Plano completo, divisão e cronograma | [Plano do grupo](https://claude.ai/artifact/F6nbehdJKZRJnbzSZ5kUA5) |
| Como configurar o LAD | [`guia/setup-lad.md`](guia/setup-lad.md) |
| Jobs e ordem de submissão | [`jobs/README.md`](jobs/README.md) |
| Como funciona a versão paralela | [`paralelo/README.md`](paralelo/README.md) |

## Quem faz o quê

| Integrante | Papel | Issues |
|---|---|---|
| **A** · Raffaella ([@Stolenbird1097](https://github.com/Stolenbird1097)) | Ambiente, repositório, jobs e fila do LAD | label `papel: A (ambiente)` |
| **B** · _(nome)_ | Versão paralela: validação no LAD e descrição no relatório | label `papel: B (paralelo)` |
| **C** · _(nome)_ | Análise (CSV, tabela, gráficos) e montagem do relatório | label `papel: C (análise)` |
| **Todos** | Perguntas da discussão (2 por pessoa), vídeo e revisão cruzada | label `papel: todos` |

Perguntas: A → 3 e 4 (rede e Hyper-Threading) · B → 5 e 6 (desbalanceamento e anomalias) · C → 1 e 2 (Amdahl e sweet spot).

## Cronograma resumido

| Dia | Meta |
|---|---|
| **Sexta 27/11** | Repo pronto, conta e ambiente no LAD, `hello.job` + `lscpu` e `sequencial.job` na fila, esqueleto do relatório |
| **Sábado 28/11** | Paralelo validado no LAD até **9h**; medições das 10 configurações das 10h às **22h**; `agrega.py` rodando com os `.out` reais; slides |
| **Domingo 29/11** | Tabela e gráficos finais (10h), perguntas (13h), PDF, vídeo (14h–16h), revisão cruzada (16h–18h), envio (**20h**) |

## Estrutura do repositório

```
sequencial/       código fornecido no Moodle, SEM NENHUMA alteração
paralelo/         versão MPI (main.go, matriz.go com as funções copiadas sem alteração)
jobs/             scripts sbatch: hello, sequencial, valida, p-NxP (10 configs) e submeter.sh
resultados/out/   .out dos jobs de medição, SEM edição (vão no .zip)
resultados/validacao/  .out do valida.job (não entram na análise)
analise/          agrega.py: lê os .out e gera execucoes.csv, tabela e gráficos
relatorio/        fonte e PDF do relatório (4 a 6 páginas)
guia/             passo a passo do LAD
github/           rascunho das issues e script que as criou
```

## Status do que já existe

- [x] Versão paralela implementada e testada **fora do LAD** (checksum igual ao sequencial para vários N e p = 1 a 32)
- [x] Scripts dos 13 jobs e `submeter.sh` (mantém no máximo 2 jobs na fila)
- [x] `agrega.py` escrito (falta testar com os `.out` reais)
- [ ] Ambiente no LAD configurado
- [ ] Paralelo validado no LAD
- [ ] Medições (0 de 11 configurações)
- [ ] Relatório e vídeo

## Uso rápido no cluster

Sempre a partir da **raiz do repositório**, no frontend do Atlântica (detalhes em `guia/setup-lad.md`):

```bash
(cd sequencial && go build -o sequencial .)
(cd paralelo && go build -o paralelo .)
mkdir -p resultados/out resultados/validacao

sbatch jobs/hello.job          # entregável: 01-hello em 2 nós + lscpu
sbatch jobs/sequencial.job     # referência do speedup
sbatch jobs/valida.job         # paralelo -n 500 com checksum igual ao sequencial (não é medição)
nohup ./jobs/submeter.sh > resultados/submissoes.log 2>&1 &   # as 10 configurações paralelas
squeue -u $USER
```

Análise (na máquina de quem tiver `matplotlib`):

```bash
python3 analise/agrega.py resultados/out/*.out --graficos
```

## Regras que não podem ser quebradas

O enunciado é duro com isso, então vale ler antes de mexer em qualquer coisa:

1. **Não alterar `sequencial/`** nem as funções `geraMatrizes`, `multiplica` e `verifica` em `paralelo/matriz.go`. Para conferir: `cd paralelo && bash confere-funcoes.sh`.
2. **N = 5000, mesma semente e mesmo kernel** em todas as medições.
3. **Nada é medido no frontend** nem em job interativo. Só `sbatch` com `--exclusive`.
4. **Pelo menos 10 repetições** por configuração.
5. **`.out` nunca é editado**, renomeado nem apagado, mesmo de job que falhou. Job que falhou é resubmetido e os dois `.out` ficam.
6. **Dados simulados ou estimados = nota zero.** Todo número do relatório precisa estar num `.out`.
7. **Máximo de 2 jobs na fila por usuário.** Enquanto o `submeter.sh` estiver rodando, ninguém submete outro job com a mesma conta.
8. **Toda fonte consultada vai nas referências**, e cada um registra como usou IA (vai na seção de uso de IA do relatório).
9. **Nada de tokens, senhas ou chaves no repositório.**

## Como trabalhar no repositório

- Um branch por issue, com o número no nome: `tipo/#N-descricao` (ex.: `chore/#1-config-ambiente`, `docs/#7-perguntas-3-4`).
- Commit pequeno, mensagem em português dizendo o que mudou, com o número da issue: `Adiciona .out do sequencial (#5)`.
- Abrir PR para o `main` com `Closes #N` na descrição, para a issue fechar no merge.
- `.out` dos jobs pode ser commitado direto do cluster, em `resultados/out/`.
- Os scripts `.sh` e `.job` ficam com fim de linha LF (o `.gitattributes` garante). Se editar no Windows, não troque para CRLF, ou o bash do cluster quebra.
- Dúvida ou bloqueio: comente na issue e avise no grupo. Fila e prazo não esperam.
