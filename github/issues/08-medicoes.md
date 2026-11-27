---
titulo: Rodar as medições paralelas (rodadas 1 a 5) e conferir cada .out
papel: A
labels: papel: A (ambiente),tipo: medição,entregável,prioridade: bloqueante
milestone: 2
---
**Responsável:** A (Raffaella) · **Prazo:** iniciar até sábado 28/11, 10h · concluir até **sábado 22h** · **Depende de:** {{#07}}

## Descrição
Os 10 scripts `jobs/p-NxP.job` e o `jobs/submeter.sh` **já estão prontos** (ver `jobs/README.md`). O `submeter.sh` mantém no máximo 2 jobs na fila e submete na ordem das rodadas. Esta issue é rodar, acompanhar e conferir.

```bash
cd ~/<repo> && git checkout v1-medicao
(cd paralelo && go build -o paralelo .)
nohup ./jobs/submeter.sh > resultados/submissoes.log 2>&1 &    # se o frontend matar, usar tmux/screen
tail -f resultados/submissoes.log ; squeue -u $USER
```

Com 2 ou 3 contas, dividir as rodadas entre as contas e citar todas no relatório. Durante a rodada, ninguém submete outro job com a mesma conta.

## Critérios de aceite (um .out por configuração, sem edição)
Cada `.out`: 10 blocos `== Repetição`, `Tempo total` em todos, mesmo checksum de {{#05}}, data/`SLURM_JOB_ID`/`SLURM_JOB_NODELIST` no início e data no fim, `--report-bindings` na 1ª repetição.
- [ ] Rodada 1: 1×8 · 4×8
- [ ] Rodada 2: 1×2 · 2×8
- [ ] Rodada 3: 1×4 · 4×2
- [ ] Rodada 4: 1×6 · 2×4
- [ ] Rodada 5: 1×16 · 1×32
- [ ] Job que falhou ou estourou o walltime foi resubmetido na hora (anotar aqui o job ID antigo e o novo; o `.out` antigo também fica guardado)
- [ ] Todos os `.out` e o `submissoes.log` commitados em `resultados/out/`
- [ ] Domingo até 10h fica só como reserva para refazer o que faltar
