---
titulo: Validar o agrega.py com os .out reais do LAD
papel: C
labels: papel: C (análise),tipo: análise,tipo: validação LAD,entregável
milestone: 2
---
**Responsável:** C · **Prazo:** sábado 28/11, tarde · **Depende de:** {{#05}} (e dos primeiros `.out` de {{#08}})

## Descrição
O `analise/agrega.py` **já está escrito**, mas só foi testado com saídas de exemplo. Rodar com os `.out` reais assim que saírem e corrigir o parser se o formato real for diferente.

```bash
python3 analise/agrega.py resultados/out/*.out --graficos   # precisa de matplotlib
```

## Critérios de aceite
- [ ] Lê o `.out` sequencial: 10 execuções, fração sequencial f = geração/total e teto de Amdahl 1/f anotados aqui
- [ ] Lê os `.out` paralelos já prontos sem aviso de checksum diferente nem de menos de 10 execuções
- [ ] `resultados/execucoes.csv` com 1 linha por execução (configuração, repetição, job, tempos), que é o entregável 4
- [ ] `tabela.md`, `fases.csv`, `calculo_ranks.csv` e os 4 gráficos gerados
- [ ] Conferido à mão: 1 mediana da tabela bate com os valores do `.out` correspondente
