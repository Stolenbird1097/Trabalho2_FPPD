# Issues do GitHub do T2 FPPD (rascunho)

Geradas a partir do cronograma do grupo (fechamento no domingo 29/11 às 20h; segunda 30/11 só de reserva). Horários de Brasília. Cada issue está em `github/issues/NN-*.md` e é criada pelo `github/criar-issues.sh` (ver o fim deste arquivo). Os números `#N` abaixo são os do rascunho. **Em 27/11 foram criadas no GitHub só as 8 issues de A** (rascunho 01, 02, 03, 04, 05, 08, 14, 19 → #1 a #8 em Stolenbird1097/Trabalho2_FPPD); a correspondência fica em `github/numeros.txt`. As outras 11 entram quando B e C aceitarem o convite: `SO=06,07,09,10,11,12,13,15,16,17,18 REPO=Stolenbird1097/Trabalho2_FPPD LOGIN_B=... LOGIN_C=... bash github/criar-issues.sh`.

Papéis: **A** = Raffaella (ambiente, repositório, jobs), **B** = versão paralela, **C** = análise e relatório. O que já está feito (código paralelo, jobs, submeter.sh, agrega.py) virou issue de **validação no LAD**, não de implementação.

## Milestones

| Milestone | Vence | Foco |
|---|---|---|
| 1 · Sexta 27/11: ambiente e sequencial | sex 27/11, 23:59 | repo, conta e ambiente no LAD, hello+lscpu, sequencial na fila, esqueleto do relatório |
| 2 · Sábado 28/11: validação e medições | sáb 28/11, 22h | paralelo validado até 9h, todas as medições até 22h, agrega.py validado, slides |
| 3 · Domingo 29/11: relatório, vídeo e entrega | dom 29/11, 20h | tabela e gráficos finais, 6 perguntas, PDF, vídeo, revisão, envio |

## Resumo

| # | Issue | Papel | Prazo | Labels |
|---|---|---|---|---|
| #1 | Criar o repositório com a estrutura do guia e importar o que já está pronto | A | sexta 27/11, 13h | papel: A (ambiente), tipo: setup, prioridade: bloqueante |
| #2 | Garantir conta(s) no LAD e anotar os limites do cluster | A | sexta 27/11, 13h | papel: A (ambiente), tipo: setup, prioridade: bloqueante |
| #3 | Configurar Go + OpenMPI no LAD e compilar os exemplos da aula 19 | A | sexta 27/11, 15h | papel: A (ambiente), tipo: setup, tipo: validação LAD, prioridade: bloqueante |
| #4 | Submeter hello.job (01-hello em 2 nós + lscpu) e guardar a saída | A | sexta 27/11, 15h | papel: A (ambiente), tipo: validação LAD, entregável |
| #5 | Medir a versão sequencial no LAD e ajustar o walltime dos jobs | A | submeter até sexta 27/11, 16h | papel: A (ambiente), tipo: medição, entregável, prioridade: bloqueante |
| #6 | Montar o esqueleto do relatório com as seções do enunciado | C | sexta 27/11, fim da tarde | papel: C (análise), tipo: relatório |
| #7 | Validar a versão paralela no LAD (compilação e checksum igual ao sequencial) | B | sábado 28/11, 9h | papel: B (paralelo), papel: A (ambiente), tipo: validação LAD, prioridade: bloqueante |
| #8 | Rodar as medições paralelas (rodadas 1 a 5) e conferir cada .out | A | iniciar até sábado 28/11, 10h | papel: A (ambiente), tipo: medição, entregável, prioridade: bloqueante |
| #9 | Validar o agrega.py com os .out reais do LAD | C | sábado 28/11, tarde | papel: C (análise), tipo: análise, tipo: validação LAD, entregável |
| #10 | Escrever a descrição da versão paralela no relatório | B | sábado 28/11, tarde | papel: B (paralelo), tipo: relatório |
| #11 | Preparar os slides do vídeo de apresentação | C | sábado 28/11, noite | papel: C (análise), tipo: vídeo |
| #12 | Gerar a tabela e os gráficos finais com todas as configurações | C | domingo 29/11, 10h | papel: C (análise), tipo: análise, entregável |
| #13 | Responder às perguntas 1 e 2 (Amdahl e sweet spot) | C | domingo 29/11, 13h | papel: C (análise), tipo: relatório |
| #14 | Responder às perguntas 3 e 4 (rede e Hyper-Threading) | A | domingo 29/11, 13h | papel: A (ambiente), tipo: relatório |
| #15 | Responder às perguntas 5 e 6 (desbalanceamento e anomalias) | B | domingo 29/11, 13h | papel: B (paralelo), tipo: relatório |
| #16 | Montar o relatório final em PDF (4 a 6 páginas) | C | domingo 29/11, 14h | papel: C (análise), tipo: relatório, entregável |
| #17 | Gravar e editar o vídeo de apresentação (até 5 min) | todos | domingo 29/11, 14h–16h | papel: todos, tipo: vídeo, entregável |
| #18 | Fazer a revisão cruzada do relatório contra os .out | todos | domingo 29/11, 16h–18h | papel: todos, tipo: relatório |
| #19 | Montar o .zip e enviar no Moodle | A | domingo 29/11, 20h (segunda 30/11 fica só de reserva) | papel: A (ambiente), tipo: entrega, entregável, prioridade: bloqueante |

---

## #1 · Criar o repositório com a estrutura do guia e importar o que já está pronto

**Responsável:** A (Raffaella) · **Prazo:** sexta 27/11, 13h · **Bloqueia:** todas as outras issues

### Descrição
Criar o repositório do grupo no GitHub com a estrutura da seção 6 do `guia/setup-lad.md` e subir o material que já existe na pasta do projeto, para que B e C trabalhem a partir do mesmo lugar e o cluster faça `git clone` dele.

Estrutura esperada:
```
sequencial/   (main.go, go.mod, README.md, cópia EXATA do Moodle)
paralelo/     (go.mod, go.sum, main.go, matriz.go, confere-funcoes.sh, README.md)
jobs/         (hello.job, sequencial.job, p-*.job, valida.job, submeter.sh, README.md)
resultados/out/  (vazia, com .gitkeep)
analise/      (agrega.py)
relatorio/    (vazia por enquanto)
guia/         (setup-lad.md)
.gitignore    (sequencial/sequencial, paralelo/paralelo, bin/, *.zip)
```

### Critérios de aceite
- [ ] Repositório criado (público facilita o `git clone` no cluster; se privado, ver a seção 6 do guia para deploy key)
- [ ] B e C convidados como colaboradores e convites aceitos
- [ ] `sequencial/` idêntica ao arquivo do Moodle (sem nenhuma alteração)
- [ ] `paralelo/`, `jobs/`, `analise/` e `guia/` importados da pasta do projeto
- [ ] `.gitignore` sem binários nem tokens/senhas no histórico
- [ ] Horário limite da entrega de segunda conferido no Moodle e anotado nesta issue

---

## #2 · Garantir conta(s) no LAD e anotar os limites do cluster

**Responsável:** A (Raffaella), com B e C informando se têm conta · **Prazo:** sexta 27/11, 13h

### Descrição
Sem conta no Atlântica não há medição. Cada conta tem 2 lugares na fila, então 2 ou 3 contas dobram ou triplicam a vazão no sábado.

### Critérios de aceite
- [ ] Levantado quem do grupo tem conta no LAD (e acesso ao Sparta, para quem acessa de fora)
- [ ] Se ninguém tiver: pedido enviado hoje a suporte.lad@pucrs.br com o professor em cópia (nome, e-mail, matrícula)
- [ ] Primeiro login feito e senha trocada com `yppasswd`
- [ ] Anotados aqui, a partir do banner do login: **max jobs na fila** e **max walltime**
- [ ] Anotada a saída de `sinfo` (partições e nós) e de `usoQuota`
- [ ] Nome(s) de usuário do LAD anotados aqui (vão obrigatoriamente no relatório)

---

## #3 · Configurar Go + OpenMPI no LAD e compilar os exemplos da aula 19

**Responsável:** A (Raffaella) · **Prazo:** sexta 27/11, 15h · **Depende de:** #2

### Descrição
Seguir as seções 2 e 3 do `guia/setup-lad.md`: `export` de PATH, PKG_CONFIG_PATH e LD_LIBRARY_PATH no `~/.bashrc`, clone do `mvneves/lad-go-mpi` e `make` no frontend. Depois, clonar o repositório do grupo no `~`.

### Critérios de aceite
- [ ] `go version` mostra go1.23.2
- [ ] `mpirun --version` mostra Open MPI 4.1.1
- [ ] `pkg-config --cflags --libs ompi` sem `No package 'ompi' found`
- [ ] `~/lad-go-mpi/bin/01-hello` existe (o `make` baixou o gompi no frontend)
- [ ] Repositório do grupo clonado no cluster
- [ ] Itens marcados **(confirmar)** no guia conferidos e o guia corrigido onde estava errado

---

## #4 · Submeter hello.job (01-hello em 2 nós + lscpu) e guardar a saída

**Responsável:** A (Raffaella) · **Prazo:** sexta 27/11, 15h · **Depende de:** #3

### Descrição
Entregável obrigatório do enunciado: saída do `01-hello` em 2 nós e `lscpu` de um nó de computação. O `jobs/hello.job` já está pronto; esta issue é rodar e conferir.

```bash
cd ~/<repo> && mkdir -p resultados/out
sbatch jobs/hello.job
squeue -u $USER
```

### Critérios de aceite
- [ ] `.out` gerado em `resultados/out/hello.<jobid>.out`, **sem edição**
- [ ] Ranks 0 a 15 aparecem, em 2 hosts diferentes, 8 em cada
- [ ] O `lscpu` mostra 8 núcleos físicos e 16 threads; modelo da CPU e caches L1/L2/L3 anotados aqui (servem para as perguntas 4 e 6)
- [ ] Início/fim com data, `SLURM_JOB_ID` e `SLURM_JOB_NODELIST` no `.out`
- [ ] `.out` commitado no repositório

---

## #5 · Medir a versão sequencial no LAD e ajustar o walltime dos jobs

**Responsável:** A (Raffaella) · **Prazo:** submeter até sexta 27/11, 16h · **Depende de:** #3

### Descrição
A medição sequencial não depende da versão paralela e é a base de speedup, eficiência e Amdahl, então vai para a fila hoje. O `jobs/sequencial.job` já está pronto (10 repetições, N = 5000, `--exclusive`).

```bash
(cd sequencial && go build -o sequencial . && ./sequencial -n 500)   # só teste no frontend, NÃO é medição
sbatch jobs/sequencial.job
```

### Critérios de aceite
- [ ] Teste `-n 500` no frontend roda e imprime a verificação (anotar o checksum aqui)
- [ ] `resultados/out/sequencial.<jobid>.out` com 10 blocos `== Repetição`, todos com `Tempo total`
- [ ] Tempo da 1ª repetição anotado aqui. Se passar de ~5 min: aumentar o `-t` de **todos** os jobs (respeitando o max walltime de #2) ou dividir em 2 jobs de 5 repetições
- [ ] Checksum de N = 5000 anotado aqui (é a referência para conferir todos os jobs paralelos)
- [ ] `.out` commitado sem edição

---

## #6 · Montar o esqueleto do relatório com as seções do enunciado

**Responsável:** C · **Prazo:** sexta 27/11, fim da tarde

### Descrição
Criar em `relatorio/` o esqueleto do PDF (4 a 6 páginas) com todas as seções exigidas, para que cada um só preencha a sua parte no domingo. Ferramenta livre (LaTeX/Overleaf, Google Docs, Typst…), mas o fonte ou o link fica no repositório.

Seções:
1. Identificação: integrantes e **usuário(s) do LAD**
2. Versão paralela: divisão do trabalho, comunicação, medição dos tempos (B)
3. Ambiente e metodologia: cluster, `lscpu`, jobs, 10 repetições, `--exclusive`
4. Resultados: tabela + gráficos (speedup log-log com ideal e teto de Amdahl, eficiência, fases das séries de rede e de proc./núcleo)
5. Discussão: perguntas 1 a 6
6. Uso de IA: ferramentas, etapas e de que maneira (cada um escreve a sua parte)
7. Referências: aulas 17–19, lad-go-mpi, gompi, manual do LAD e tudo que for consultado

### Critérios de aceite
- [ ] Esqueleto no repositório com as 7 seções e quem escreve cada uma
- [ ] Modelo cabe em 4–6 páginas com espaço reservado para 4 gráficos e 1 tabela
- [ ] Seção de uso de IA já com os tópicos do enunciado (ferramentas, etapas, maneira)

---

## #7 · Validar a versão paralela no LAD (compilação e checksum igual ao sequencial)

**Responsável:** B, com A submetendo o job · **Prazo:** sábado 28/11, 9h · **Depende de:** #3, #5 (checksum de referência)

### Descrição
A versão paralela (`paralelo/`) **já está implementada** e foi testada fora do LAD (verificação idêntica à sequencial para N = 1, 7, 100, 501 com p = 1 a 32). Falta comprovar no Atlântica, com o Go e o OpenMPI de `/LADAPPs`, antes de gastar fila com as medições. Não é medição: N pequeno.

```bash
cd ~/<repo>/paralelo && bash confere-funcoes.sh && go mod download && go build -o paralelo . && cd ..
mpirun -np 3 ./paralelo/paralelo -n 500     # rápido no frontend, só para ver se roda
sbatch jobs/valida.job                      # job curto com todos os casos abaixo
```

### Critérios de aceite
- [ ] `confere-funcoes.sh` imprime `OK` (funções idênticas às do sequencial)
- [ ] Compila no frontend sem erro (`go mod download` baixou o gompi v0.4.0)
- [ ] `valida.job`: checksum de `-n 500` idêntico ao sequencial para P = 1, 2, 3, 7, 16 (3 e 7 testam N não divisível)
- [ ] P = 8 em 2 nós: mesmo checksum e ranks em hosts diferentes
- [ ] P = 32 com `--oversubscribe` em 1 nó: roda sem `not enough slots`
- [ ] Saída tem todas as linhas que o `analise/agrega.py` lê (`Tempo de <fase>`, `Tempo total`, `Cálculo rank r`, `Checksum`)
- [ ] Versão congelada: tag `v1-medicao` no commit usado nas medições (nada muda em `paralelo/` depois disso)

---

## #8 · Rodar as medições paralelas (rodadas 1 a 5) e conferir cada .out

**Responsável:** A (Raffaella) · **Prazo:** iniciar até sábado 28/11, 10h · concluir até **sábado 22h** · **Depende de:** #7

### Descrição
Os 10 scripts `jobs/p-NxP.job` e o `jobs/submeter.sh` **já estão prontos** (ver `jobs/README.md`). O `submeter.sh` mantém no máximo 2 jobs na fila e submete na ordem das rodadas. Esta issue é rodar, acompanhar e conferir.

```bash
cd ~/<repo> && git checkout v1-medicao
(cd paralelo && go build -o paralelo .)
nohup ./jobs/submeter.sh > resultados/submissoes.log 2>&1 &    # se o frontend matar, usar tmux/screen
tail -f resultados/submissoes.log ; squeue -u $USER
```

Com 2 ou 3 contas, dividir as rodadas entre as contas e citar todas no relatório. Durante a rodada, ninguém submete outro job com a mesma conta.

### Critérios de aceite (um .out por configuração, sem edição)
Cada `.out`: 10 blocos `== Repetição`, `Tempo total` em todos, mesmo checksum de #5, data/`SLURM_JOB_ID`/`SLURM_JOB_NODELIST` no início e data no fim, `--report-bindings` na 1ª repetição.
- [ ] Rodada 1: 1×8 · 4×8
- [ ] Rodada 2: 1×2 · 2×8
- [ ] Rodada 3: 1×4 · 4×2
- [ ] Rodada 4: 1×6 · 2×4
- [ ] Rodada 5: 1×16 · 1×32
- [ ] Job que falhou ou estourou o walltime foi resubmetido na hora (anotar aqui o job ID antigo e o novo; o `.out` antigo também fica guardado)
- [ ] Todos os `.out` e o `submissoes.log` commitados em `resultados/out/`
- [ ] Domingo até 10h fica só como reserva para refazer o que faltar

---

## #9 · Validar o agrega.py com os .out reais do LAD

**Responsável:** C · **Prazo:** sábado 28/11, tarde · **Depende de:** #5 (e dos primeiros `.out` de #8)

### Descrição
O `analise/agrega.py` **já está escrito**, mas só foi testado com saídas de exemplo. Rodar com os `.out` reais assim que saírem e corrigir o parser se o formato real for diferente.

```bash
python3 analise/agrega.py resultados/out/*.out --graficos   # precisa de matplotlib
```

### Critérios de aceite
- [ ] Lê o `.out` sequencial: 10 execuções, fração sequencial f = geração/total e teto de Amdahl 1/f anotados aqui
- [ ] Lê os `.out` paralelos já prontos sem aviso de checksum diferente nem de menos de 10 execuções
- [ ] `resultados/execucoes.csv` com 1 linha por execução (configuração, repetição, job, tempos), que é o entregável 4
- [ ] `tabela.md`, `fases.csv`, `calculo_ranks.csv` e os 4 gráficos gerados
- [ ] Conferido à mão: 1 mediana da tabela bate com os valores do `.out` correspondente

---

## #10 · Escrever a descrição da versão paralela no relatório

**Responsável:** B · **Prazo:** sábado 28/11, tarde · **Depende de:** #6, #7

### Descrição
O enunciado exige no relatório a divisão do trabalho, a comunicação entre processos e a forma de medir cada tempo. A base está no `paralelo/README.md`.

### Critérios de aceite
- [ ] Divisão: blocos de linhas contíguas de A, ⌊N/p⌋ linhas e +1 para os N mod p primeiros (com exemplo p = 6)
- [ ] Comunicação: gompi sem coletivas; broadcast de B em árvore binomial, envio dos blocos de A e coleta dos blocos de C só com Send/Recv
- [ ] Medição: barreiras entre fases, tempo de fase = processo mais lento, total = soma das fases, tempo de cálculo por processo
- [ ] Afirmação de que `geraMatrizes`, `multiplica` e `verifica` foram usadas sem alteração e de que só o rank 0 gera
- [ ] Cabe em ~1 página

---

## #11 · Preparar os slides do vídeo de apresentação

**Responsável:** C · **Prazo:** sábado 28/11, noite · **Depende de:** #9

### Descrição
Slides curtos para o vídeo de até 5 min, seguindo o roteiro do plano (mirando 4:30): abertura (A), implementação (B), desafios (A), resultados (C), conclusão (B), bibliografia (C).

### Critérios de aceite
- [ ] 1 slide por parte do roteiro, com o nome de quem apresenta
- [ ] Resultados com a tabela e os gráficos gerados pelo `agrega.py` (atualizados no domingo, se mudarem)
- [ ] Slide de bibliografia: aulas 17–19, lad-go-mpi, gompi, manual do LAD, ferramentas de IA usadas
- [ ] Link ou arquivo no repositório

---

## #12 · Gerar a tabela e os gráficos finais com todas as configurações

**Responsável:** C · **Prazo:** domingo 29/11, 10h · **Depende de:** #8, #9

### Critérios de aceite
- [ ] Tabela com 1 linha por configuração (11 linhas): nós, processos, tempo total (mediana, mín., máx.), speedup e eficiência, com o sequencial como referência
- [ ] Speedup da série de escalabilidade em log-log com a reta ideal e o teto de Amdahl
- [ ] Eficiência da série de escalabilidade
- [ ] Tempo por fase das séries de rede (1×8, 2×4, 4×2) e de processos por núcleo (1×8, 1×16, 1×32)
- [ ] `execucoes.csv` final commitado; nenhum aviso do `agrega.py`
- [ ] Todo número da tabela rastreável até um `.out` (nada estimado ou digitado à mão)

---

## #13 · Responder às perguntas 1 e 2 (Amdahl e sweet spot)

**Responsável:** C · **Prazo:** domingo 29/11, 13h · **Depende de:** #12

### Perguntas
1. Qual é a fração sequencial medida e qual o teto de speedup que ela impõe? Comparar com o speedup medido: o que explica a distância entre os dois?
2. Na série de escalabilidade, qual configuração tem o menor tempo e qual tem a melhor eficiência? Onde fica o sweet spot desta aplicação?

### Critérios de aceite
- [ ] Cada resposta cita números da tabela/gráficos (com a configuração)
- [ ] Pergunta 1 usa f medida no `.out` sequencial e as fases (distribuição/coleta) para explicar a distância
- [ ] Pergunta 2 justifica o sweet spot com tempo e eficiência juntos
- [ ] Parte de C na seção de uso de IA escrita

---

## #14 · Responder às perguntas 3 e 4 (rede e Hyper-Threading)

**Responsável:** A (Raffaella) · **Prazo:** domingo 29/11, 13h · **Depende de:** #12

### Perguntas
3. Na série de rede, em que fases aparece a diferença entre 1, 2 e 4 nós? Além da rede, que outro complicador visto em aula pode contribuir para ela?
4. Na série de processos por núcleo, o que acontece quando o número de processos passa do número de núcleos físicos? E quando passa do número de threads de hardware? O Hyper-Threading compensa nesta aplicação? Por quê?

### Critérios de aceite
- [ ] Pergunta 3 usa o gráfico de fases da série de rede (1×8, 2×4, 4×2)
- [ ] Pergunta 4 usa o gráfico de fases de 1×8, 1×16, 1×32, o `lscpu` e o `--report-bindings` dos `.out`
- [ ] Usuário(s) do LAD e limites do cluster (de #2) inseridos no relatório
- [ ] Parte de A na seção de uso de IA escrita

---

## #15 · Responder às perguntas 5 e 6 (desbalanceamento e anomalias)

**Responsável:** B · **Prazo:** domingo 29/11, 13h · **Depende de:** #12

### Perguntas
5. Os processos gastam o mesmo tempo no cálculo? Se não, qual é a causa e qual o efeito no tempo total?
6. Algum resultado contraria o esperado, como speedup maior que o número de processos, speedup acima do teto de Amdahl ou grande variação entre repetições? Apontar e investigar a causa.

### Critérios de aceite
- [ ] Pergunta 5 usa `resultados/calculo_ranks.csv` (mín./mediana/máx. por configuração) e relaciona com a divisão de linhas e com a barreira
- [ ] Pergunta 6 aponta resultados concretos (ou diz explicitamente que não houve) e investiga a causa (cache, bindings, nós diferentes, variação entre repetições); nada é descartado nem editado
- [ ] Parte de B na seção de uso de IA escrita

---

## #16 · Montar o relatório final em PDF (4 a 6 páginas)

**Responsável:** C · **Prazo:** domingo 29/11, 14h · **Depende de:** #10, #12, #13, #14, #15

### Critérios de aceite
- [ ] Usuário(s) do LAD citados
- [ ] Descrição da versão paralela (divisão, comunicação, medição)
- [ ] Tabela, os 4 gráficos e as 6 respostas
- [ ] Seção de uso de IA com as partes dos 3 integrantes (ferramentas, etapas, de que maneira)
- [ ] Referências completas (deixar de citar fonte usada conta como plágio)
- [ ] Entre 4 e 6 páginas; PDF em `relatorio/`

---

## #17 · Gravar e editar o vídeo de apresentação (até 5 min)

**Responsáveis:** todos · **Prazo:** domingo 29/11, 14h–16h · **Depende de:** #11, #12

### Descrição
Gravar numa chamada (Meet/Zoom) com tela compartilhada e câmeras ligadas, ou cada um grava a sua parte e alguém junta. Roteiro em 4:30: abertura (A), implementação (B), desafios (A), resultados (C), conclusão (B), bibliografia (C).

### Critérios de aceite
- [ ] Cobre implementação, desafios, resultados, conclusão e bibliografia
- [ ] Imagem e som funcionando; os 3 integrantes aparecem
- [ ] Duração final ≤ 5:00
- [ ] Enviado como não listado no YouTube ou no Drive com "qualquer pessoa com o link"; link anotado aqui

---

## #18 · Fazer a revisão cruzada do relatório contra os .out

**Responsáveis:** todos · **Prazo:** domingo 29/11, 16h–18h · **Depende de:** #16

### Descrição
Dados simulados, estimados ou alterados dão nota zero, e tempo sem `.out` é considerado não medido. Cada um revisa a parte de outro integrante (A revisa B, B revisa C, C revisa A).

### Critérios de aceite
- [ ] Cada número do relatório foi encontrado num `.out` ou no `execucoes.csv`
- [ ] Todas as 11 configurações com ≥ 10 repetições
- [ ] Seção de uso de IA completa; usuário do LAD citado; referências completas
- [ ] Relatório entre 4 e 6 páginas

---

## #19 · Montar o .zip e enviar no Moodle

**Responsável:** A (Raffaella) · **Prazo:** domingo 29/11, 20h (segunda 30/11 fica só de reserva) · **Depende de:** #17, #18

### Critérios de aceite (checklist da entrega)
- [ ] `sequencial/` e `paralelo/`, cada um com `go.mod` e instruções de compilação e execução
- [ ] Todos os `.job` submetidos nas medições (incluindo `hello.job` e, se houve, os resubmetidos)
- [ ] Todos os `.out` de medição sem edição, com o número do job no nome, + saída do 01-hello e do `lscpu`
- [ ] CSV com 1 linha por execução (`resultados/execucoes.csv`)
- [ ] Relatório PDF de 4 a 6 páginas
- [ ] Link do vídeo testado numa aba anônima
- [ ] `.zip` aberto de novo depois de gerado para conferir o conteúdo
- [ ] Enviado no Moodle e comprovante (print) anotado aqui

---

## Como criar no GitHub

Precisa do `gh` autenticado (`gh auth login`) e dos convites de colaborador já aceitos por B e C. Na raiz do repositório:

```bash
DRY_RUN=1 DRY_BODY=1 REPO=dono/nome LOGIN_B=<login de B> LOGIN_C=<login de C> bash github/criar-issues.sh   # só mostra
REPO=dono/nome LOGIN_B=<login de B> LOGIN_C=<login de C> bash github/criar-issues.sh                       # cria
```

O script cria os 13 labels, os 3 milestones (com data de vencimento) e as 19 issues em ordem, trocando os "Depende de" pelos números reais. Ele se recusa a rodar se o repositório já tiver issues, para não duplicar. Sem `LOGIN_B`/`LOGIN_C`, as issues desses papéis ficam sem responsável.
