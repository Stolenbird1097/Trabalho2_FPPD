---
titulo: Escrever a descrição da versão paralela no relatório
papel: B
labels: papel: B (paralelo),tipo: relatório
milestone: 2
---
**Responsável:** B · **Prazo:** sábado 28/11, tarde · **Depende de:** {{#06}}, {{#07}}

## Descrição
O enunciado exige no relatório a divisão do trabalho, a comunicação entre processos e a forma de medir cada tempo. A base está no `paralelo/README.md`.

## Critérios de aceite
- [ ] Divisão: blocos de linhas contíguas de A, ⌊N/p⌋ linhas e +1 para os N mod p primeiros (com exemplo p = 6)
- [ ] Comunicação: gompi sem coletivas; broadcast de B em árvore binomial, envio dos blocos de A e coleta dos blocos de C só com Send/Recv
- [ ] Medição: barreiras entre fases, tempo de fase = processo mais lento, total = soma das fases, tempo de cálculo por processo
- [ ] Afirmação de que `geraMatrizes`, `multiplica` e `verifica` foram usadas sem alteração e de que só o rank 0 gera
- [ ] Cabe em ~1 página
