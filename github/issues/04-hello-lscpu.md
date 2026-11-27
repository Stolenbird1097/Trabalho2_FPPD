---
titulo: Submeter hello.job (01-hello em 2 nós + lscpu) e guardar a saída
papel: A
labels: papel: A (ambiente),tipo: validação LAD,entregável
milestone: 1
---
**Responsável:** A (Raffaella) · **Prazo:** sexta 27/11, 15h · **Depende de:** {{#03}}

## Descrição
Entregável obrigatório do enunciado: saída do `01-hello` em 2 nós e `lscpu` de um nó de computação. O `jobs/hello.job` já está pronto; esta issue é rodar e conferir.

```bash
cd ~/<repo> && mkdir -p resultados/out
sbatch jobs/hello.job
squeue -u $USER
```

## Critérios de aceite
- [ ] `.out` gerado em `resultados/out/hello.<jobid>.out`, **sem edição**
- [ ] Ranks 0 a 15 aparecem, em 2 hosts diferentes, 8 em cada
- [ ] O `lscpu` mostra 8 núcleos físicos e 16 threads; modelo da CPU e caches L1/L2/L3 anotados aqui (servem para as perguntas 4 e 6)
- [ ] Início/fim com data, `SLURM_JOB_ID` e `SLURM_JOB_NODELIST` no `.out`
- [ ] `.out` commitado no repositório
