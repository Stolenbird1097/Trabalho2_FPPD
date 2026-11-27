---
titulo: Garantir conta(s) no LAD e anotar os limites do cluster
papel: A
labels: papel: A (ambiente),tipo: setup,prioridade: bloqueante
milestone: 1
---
**Responsável:** A (Raffaella), com B e C informando se têm conta · **Prazo:** sexta 27/11, 13h

## Descrição
Sem conta no Atlântica não há medição. A conta é uma por grupo (a da Raffaella), então os 2 lugares na fila são do grupo inteiro. B e C acessam por chave SSH em `~/.ssh/authorized_keys`.

## Critérios de aceite
- [ ] Levantado quem do grupo tem conta no LAD (e acesso ao Sparta, para quem acessa de fora)
- [ ] Se ninguém tiver: pedido enviado hoje a suporte.lad@pucrs.br com o professor em cópia (nome, e-mail, matrícula)
- [ ] Primeiro login feito e senha trocada com `yppasswd`
- [ ] Anotados aqui, a partir do banner do login: **max jobs na fila** e **max walltime**
- [ ] Anotada a saída de `sinfo` (partições e nós) e de `usoQuota`
- [ ] Nome(s) de usuário do LAD anotados aqui (vão obrigatoriamente no relatório)
