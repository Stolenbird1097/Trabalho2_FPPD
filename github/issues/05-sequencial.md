---
titulo: Medir a versão sequencial no LAD e ajustar o walltime dos jobs
papel: A
labels: papel: A (ambiente),tipo: medição,entregável,prioridade: bloqueante
milestone: 1
---
**Responsável:** A (Raffaella) · **Prazo:** submeter até sexta 27/11, 16h · **Depende de:** {{#03}}

## Descrição
A medição sequencial não depende da versão paralela e é a base de speedup, eficiência e Amdahl, então vai para a fila hoje. O `jobs/sequencial.job` já está pronto (10 repetições, N = 5000, `--exclusive`).

```bash
(cd sequencial && go build -o sequencial . && ./sequencial -n 500)   # só teste no frontend, NÃO é medição
sbatch jobs/sequencial.job
```

## Critérios de aceite
- [ ] Teste `-n 500` no frontend roda e imprime a verificação (anotar o checksum aqui)
- [ ] `resultados/out/sequencial.<jobid>.out` com 10 blocos `== Repetição`, todos com `Tempo total`
- [ ] Tempo da 1ª repetição anotado aqui. Se passar de ~5 min: aumentar o `-t` de **todos** os jobs (respeitando o max walltime de {{#02}}) ou dividir em 2 jobs de 5 repetições
- [ ] Checksum de N = 5000 anotado aqui (é a referência para conferir todos os jobs paralelos)
- [ ] `.out` commitado sem edição
