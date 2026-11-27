---
titulo: Configurar Go + OpenMPI no LAD e compilar os exemplos da aula 19
papel: A
labels: papel: A (ambiente),tipo: setup,tipo: validação LAD,prioridade: bloqueante
milestone: 1
---
**Responsável:** A (Raffaella) · **Prazo:** sexta 27/11, 15h · **Depende de:** {{#02}}

## Descrição
Seguir as seções 2 e 3 do `guia/setup-lad.md`: `export` de PATH, PKG_CONFIG_PATH e LD_LIBRARY_PATH no `~/.bashrc`, clone do `mvneves/lad-go-mpi` e `make` no frontend. Depois, clonar o repositório do grupo no `~`.

## Critérios de aceite
- [ ] `go version` mostra go1.23.2
- [ ] `mpirun --version` mostra Open MPI 4.1.1
- [ ] `pkg-config --cflags --libs ompi` sem `No package 'ompi' found`
- [ ] `~/lad-go-mpi/bin/01-hello` existe (o `make` baixou o gompi no frontend)
- [ ] Repositório do grupo clonado no cluster
- [ ] Itens marcados **(confirmar)** no guia conferidos e o guia corrigido onde estava errado
