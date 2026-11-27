---
titulo: Validar a versão paralela no LAD (compilação e checksum igual ao sequencial)
papel: B
labels: papel: B (paralelo),papel: A (ambiente),tipo: validação LAD,prioridade: bloqueante
milestone: 2
---
**Responsável:** B, com A submetendo o job · **Prazo:** sábado 28/11, 9h · **Depende de:** {{#03}}, {{#05}} (checksum de referência)

## Descrição
A versão paralela (`paralelo/`) **já está implementada** e foi testada fora do LAD (verificação idêntica à sequencial para N = 1, 7, 100, 501 com p = 1 a 32). Falta comprovar no Atlântica, com o Go e o OpenMPI de `/LADAPPs`, antes de gastar fila com as medições. Não é medição: N pequeno.

```bash
cd ~/<repo>/paralelo && bash confere-funcoes.sh && go mod download && go build -o paralelo . && cd ..
mpirun -np 3 ./paralelo/paralelo -n 500     # rápido no frontend, só para ver se roda
sbatch jobs/valida.job                      # job curto com todos os casos abaixo
```

## Critérios de aceite
- [ ] `confere-funcoes.sh` imprime `OK` (funções idênticas às do sequencial)
- [ ] Compila no frontend sem erro (`go mod download` baixou o gompi v0.4.0)
- [ ] `valida.job`: checksum de `-n 500` idêntico ao sequencial para P = 1, 2, 3, 7, 16 (3 e 7 testam N não divisível)
- [ ] P = 8 em 2 nós: mesmo checksum e ranks em hosts diferentes
- [ ] P = 32 com `--oversubscribe` em 1 nó: roda sem `not enough slots`
- [ ] Saída tem todas as linhas que o `analise/agrega.py` lê (`Tempo de <fase>`, `Tempo total`, `Cálculo rank r`, `Checksum`)
- [ ] Versão congelada: tag `v1-medicao` no commit usado nas medições (nada muda em `paralelo/` depois disso)
