# Relatório de apresentação: T2 FPPD (vídeo de até 5 min)

Alinhado com o **roteiro do vídeo** do grupo (4:35, 7 blocos, 9 slides), com o **relatório final** (`relatorio/relatorio-T2-FPPD.pdf`) e com os **slides prontos** (`slides.html` / `slides.pdf` / `slides.pptx`). Material do grupo conferido em 30/11.

- **Arquivos:** `slides.html` (abre no navegador; ← →, `f` = tela cheia), `styles.css` (toda a estilização), `slides.js` (navegação), `slides.pdf` (9 páginas, 16:9), `img/` (cópias sem edição de `graficos/`).
- **Números:** `resultados/tabela.md`, `fases.csv`, `calculo_ranks.csv` e `execucoes.csv`, gerados pelo `analise/agrega.py` a partir de `resultados/out/*.out`.
- **Diagramas:** SVG desenhados a partir de `paralelo/main.go`, do `lscpu` e dos `--report-bindings` dos `.out`.
- **Falas:** copiadas do roteiro, sem alteração.
- **Fonte de verdade:** os resultados, o relatório e o roteiro publicados pelos colegas. Os slides reproduzem o que eles afirmam; nada foi executado no cluster nem recalculado para contestar.

## Tempo

| Bloco | Tempo | Quem | Slide | Duração |
|---|---|---|---|---:|
| 1 · Abertura | 0:00 – 0:25 | Raffaella | 1 | 0:25 |
| 2 · Implementação | 0:25 – 1:20 | Arthur | 2 | 0:55 |
| 3 · Ambiente e desafios | 1:20 – 2:00 | Raffaella | 3 | 0:40 |
| 4 · Resultados | 2:00 – 2:25 | Tiago | 4 · tabela | 0:25 |
| | 2:25 – 2:50 | Tiago | 5 · speedup e eficiência | 0:25 |
| | 2:50 – 3:15 | Tiago | 6 · fases | 0:25 |
| 5 · Gargalo e anomalias | 3:15 – 3:55 | Juliano | 7 | 0:40 |
| 6 · Conclusão | 3:55 – 4:20 | Arthur | 8 | 0:25 |
| 7 · Bibliografia e uso de IA | 4:20 – 4:35 | Juliano | 9 | 0:15 |

Total: 4:35, com 25 s de folga até 5:00. Cada slide mostra no canto superior direito quem apresenta. Os tempos ficam só neste documento e no roteiro de falas, não aparecem nos slides, e o `.pptx` não tem notas do apresentador.

---

## Slide 1 · Abertura · Raffaella · 0:00 – 0:25

**Fala:**
> Olá! Somos Raffaella, Arthur, Tiago e Juliano, e este é o nosso Trabalho 2 de FPPD. Paralelizamos a multiplicação de matrizes de 5000 por 5000 com MPI em Go, usando o pacote gompi, e medimos tudo no cluster Atlântica do LAD. Foram 11 configurações, 10 repetições cada, totalizando 110 execuções.

**No slide:** título "Multiplicação de matrizes com MPI em Go"; subtítulo "C = A × B com N = 5000, pacote gompi, cluster Atlântica (LAD/PUCRS)"; números 11 / 10 / 110; os 4 integrantes; à direita, a imagem do gopher do Go (`img/golang.png`); rodapé com a disciplina e a conta `fppd32010`.

**Diferenças em relação ao roteiro:** a imagem do gopher foi acrescentada, a pedido, e o rodapé traz só a disciplina e a conta. O resto segue a descrição do roteiro (título e integrantes).

**Evidências:** 11 arquivos de medição em `resultados/out/` (sequencial + 10 configurações), com 10 blocos `== Repetição` em cada; integrantes e conta em `relatorio/secoes/01-identificacao.tex`.

**Livro:** o Atlântica é um *cluster* de estações ligadas em rede que se comunicam por troca de mensagens, o modelo que dá título ao livro de Wilkinson e Allen. Na apostila `MIMD.pdf` (seções 4.2 e 4.3), cada nó é um multiprocessador NUMA e o conjunto é um multicomputador do tipo COW/NORMA.

---

## Slide 2 · Implementação · Arthur · 0:25 – 1:20

**Fala:**
> A matriz A é dividida em blocos de linhas contíguas, um por processo. Quando N não é divisível, os primeiros processos ganham uma linha a mais, então qualquer número de processos funciona. Escolhemos linhas porque cada linha de C só depende da linha de A e da matriz B inteira: cada processo chama a função multiplica original, sem trocar dados durante o cálculo.
>
> Só o rank 0 gera as matrizes. Como o gompi não tem operações coletivas, montamos tudo com Send e Recv: a B, que tem 200 megabytes, vai para todos por um broadcast em árvore binomial; os blocos de A saem do rank 0 para cada processo; e os blocos de C voltam direto para a posição certa. Em todas as 100 execuções paralelas o checksum foi igual ao da versão sequencial.

**No slide:** 3 cartões, na ordem da fala:
1. **Divisão de A:** faixas de linhas com uma cor por processo (p = 6: 834, 834, 833, 833, 833, 833). O texto do cartão diz "um bloco de linhas seguidas por processo", palavra mais simples que "contíguas" da fala; o sentido é o mesmo.
2. **B para todos:** árvore binomial com p = 8 em 3 etapas (0→4; 0→2, 4→6; 0→1, 2→3, 4→5, 6→7). B = 200 MB.
3. **A sai, C volta:** rank 0 enviando os blocos de A (linha cheia) e recebendo os blocos de C (tracejada). Checksum igual em 100/100.

Abaixo dos cartões, uma caixa resume a fala: cada processo recebe um bloco de linhas de A e chama a `multiplica` original, sem trocar dados durante o cálculo; sem coletivas no gompi, tudo usa `Send`/`Recv` (B pela árvore, A sai do rank 0, C volta direto à posição certa).

**Evidências:** `paralelo/main.go` (cabeçalho e função `broadcastArvore`); `relatorio/secoes/02-versao-paralela.tex`; 100 linhas `Checksum = 31248548289.730186462402344` nos `p-*.out`.

**Livro (Wilkinson e Allen, 2. ed.):** cap. 2 (*Message-Passing Computing*): *send/recv* e as coletivas *broadcast*, *scatter* e *gather*, feitas aqui à mão; o *broadcast* em árvore reduz de p − 1 para ⌈log₂ p⌉ etapas. Cap. 11 (*Numerical Algorithms*): multiplicação de matrizes com particionamento em blocos.

---

## Slide 3 · Ambiente e desafios · Raffaella · 1:20 – 2:00

**Fala:**
> Cada nó do Atlântica tem dois processadores Xeon com 4 núcleos e Hyper-Threading, ou seja, 8 núcleos e 16 threads. Tivemos alguns desafios. O cluster só aceita 2 jobs na fila por conta, e o grupo tinha uma conta só; então escrevemos um script que fica no frontend e submete o próximo job assim que abre vaga. O 1×32 precisou de oversubscribe, porque o Slurm reserva no máximo 16 tarefas por nó. E, para cada medição valer, todos os jobs rodaram com exclusive, 10 repetições, e os arquivos de saída foram guardados sem edição.

**No slide:** à esquerda, o nó em SVG: 2 sockets × 4 núcleos × 2 threads, CPUs pares no socket 0 e ímpares no socket 1, L3 16 MB, 16 GB, 2 nós NUMA. À direita, 3 desafios com ícones, na ordem da fala: fila de 2 jobs (`submeter.sh`), 1×32 com `--oversubscribe`, medição válida (`--exclusive`, 10 repetições, `.out` sem edição).

**Evidências:** `lscpu` em `resultados/out/hello.47726.out`; `MaxSubmit=2` em `guia/acesso-lad.md`; `resultados/submissoes.log`; `jobs/p-1x32.job`; `relatorio/secoes/03-ambiente-metodologia.tex`.

**Livro:** a apostila `MIMD.pdf` (seção 4.2, NUMA) explica por que os dois sockets de um nó não são equivalentes no acesso à memória. É a base do slide 7.

---

## Slide 4 · Resultados: tabela · Tiago · 2:00 – 2:25

**Fala:**
> A versão sequencial leva 175,7 segundos. A geração das matrizes, que é a única parte sequencial, leva 0,65 segundo, então a fração sequencial é 0,37 % e o teto de Amdahl fica em torno de 270. O melhor resultado foi o 4×8, com 32 processos: 18,5 segundos, speedup de 9,48. As repetições variaram menos de 1,5 %, exceto no 1×32.

**No slide:** título "Melhor resultado: 4×8, 18,5 s, speedup 9,48×". Tabela com as 11 configurações (Config., Proc., Mediana, Speedup, Eficiência), com a linha 4×8 em destaque e as três séries separadas. Abaixo da tabela, as fórmulas de speedup e eficiência e os grupos. À direita, centralizados: T_seq 175,7 s, f = 0,37 % (geração 0,65 s), teto ≈ 270 e variação < 1,5 %, exceto no 1×32 (9,3 %).

**Evidências:** `resultados/tabela.md` (Tabela 1 do relatório): f = 0,00371, 1/f = 269,9. A variação (máx − mín)/mediana, calculada sobre `execucoes.csv`, fica em no máximo 1,40 % (2×8); no 1×32 é 9,33 %.

**Livro:** cap. 1 de Wilkinson e Allen: fator de speedup S(p) = t_s/t_p, eficiência E = S(p)/p e Lei de Amdahl S(p) = p/(1 + (p − 1)f), com limite 1/f. Também na aula 18.

---

## Slide 5 · Resultados: speedup e eficiência · Tiago · 2:25 – 2:50

**Fala:**
> No gráfico log-log dá para ver a distância: para 32 processos, Amdahl prevê 28,7, e medimos 9,48, um terço. A melhor eficiência é do 1×2, com 68 %; depois ela fica entre 27 e 35 %. Mesmo assim o tempo continua caindo até o 4×8, que é o sweet spot desta série.

**No slide:** título "Amdahl previa 28,7× com 32 processos; medimos 9,48×"; `speedup.png` e `eficiencia.png` lado a lado, com uma legenda curta cada.

**Evidências:** Amdahl S(32) = 28,70 e medido 9,48 (`tabela.md`). Eficiência 67,6 % no 1×2 (a fala arredonda para 68 %) e entre 27,2 e 35,2 % de 1×4 a 4×8. *Sweet spot* 4×8: relatório, pergunta 2.

---

## Slide 6 · Resultados: fases · Tiago · 2:50 – 3:15

**Fala:**
> Na série de rede, com 8 processos, o 4×2 levou 36 segundos, quase metade do 1×8, mesmo usando a rede. A comunicação custa só 1 a 2 segundos. Já na série de processos por núcleo, passar de 8 para 16 e 32 processos no mesmo nó piora: 64, 69 e 75 segundos. O Hyper-Threading não compensou.

**No slide:** título "Espalhar em mais nós ajudou; empilhar no mesmo nó, não"; `fases_rede.png` e `fases_proc_nucleo.png` lado a lado, com legendas que repetem os números e a redação da fala ("a comunicação custa só 1 a 2 s", como na seção 5 do relatório).

**Evidências (`fases.csv`, medianas):** 4×2 = 36,27 s e 1×8 = 64,00 s; no 4×2, distribuição 1,73 s e coleta 1,30 s; 1×16 = 68,61 s; 1×32 = 74,67 s.

**Livro:** cap. 2 de Wilkinson e Allen: tempo paralelo = computação + comunicação (t_p = t_comp + t_comm). Os gráficos de fases separam essas duas parcelas.

---

## Slide 7 · Gargalo e anomalias · Juliano · 3:15 – 3:55

**Fala:**
> O que explica tudo isso? Cada linha de C percorre a B inteira, 200 megabytes, muito mais que os 16 de cache. Então o cálculo é limitado pela banda de memória de cada socket, que satura com uns 2 processos. E o OpenMPI enche primeiro o socket 0. Por isso o 1×4 quase empata com o 1×2, e no 1×6 os processos do socket 0 levam 82 segundos e os do socket 1, só 43. *(opcional)* Vimos também duas anomalias: o nó atlantica10 calcula em 9 segundos, contra 15 nos outros, e a distribuição do 2×8 levou 7 segundos, provavelmente pelo enlace entre dois nós.

**No slide:**
- Título: "O limite é a banda de memória por socket". Subtítulo: 200 MB contra 16 MB de L3; um socket satura com cerca de 2 processos.
- À esquerda, cartão do 1×4 com P0–P3 no socket 0 e o socket 1 vazio; embaixo, os 3 marcadores (1×6, 4×8/`atlantica10`, 2×8).
- À direita, `calculo_por_processo.png`, com a moldura justa à imagem.

**Diferença em relação ao roteiro:** o roteiro sugere o gráfico pequeno no canto. Ele ficou grande, a pedido, para os valores 43,1/82,2 e 8,9/15,6 ficarem legíveis. A frase de destaque virou o título do slide.

**Evidências:**
- *Bindings* nos `.out`: no 1×4, os ranks 0–3 ficam no socket 0 (`p-1x4.48784.out`); no 1×6, os ranks 0–3 ficam no socket 0 e os 4–5 no socket 1 (`p-1x6.48790.out`).
- 1×4 = 124,6 s e 1×2 = 129,9 s (`tabela.md`).
- 1×6: socket 0 com 81,9–82,2 s e socket 1 com 43,2 s (relatório, pergunta 5).
- 4×8: ranks 24–31 no nó `atlantica10` (nós `atlantica[07-10]` em `p-4x8.48773.out`) com 8,9–9,0 s, contra 15,4–15,6 s nos demais (`calculo_ranks.csv`).
- 2×8: distribuição mediana de 7,008 s (`fases.csv`); a suspeita do enlace `atlantica06`→`atlantica07` está no relatório, pergunta 6.

Se a frase *(opcional)* for cortada, os marcadores do 4×8 e do 2×8 continuam no slide sem serem falados.

**Livro:** cap. 7 de Wilkinson e Allen (*Load Balancing*): com divisão estática, o tempo é ditado pelo processo mais lento, como no 1×6. Cap. 6 (*Synchronous Computations*): na barreira, os processos mais rápidos esperam o mais lento.

---

## Slide 8 · Conclusão · Arthur · 3:55 – 4:20

**Fala:**
> Concluindo: a versão paralela deu o resultado correto em todas as execuções e chegou a um speedup de 9,48. O que limita não é a fração sequencial, mas a banda de memória: o tempo cai com o número de sockets, não de núcleos. Com mais tempo, testaríamos distribuir os processos entre os dois sockets e dividir em blocos 2D.

**No slide:**
- Título "Escala com sockets, não com núcleos" e subtítulo "4×2 (36 s) vence 1×8 (64 s) com os mesmos 8 processos".
- 3 destaques: **100/100** ("execuções paralelas com o resultado correto": as 100 tiveram o mesmo checksum do sequencial), **9,48×** (4×8, 18,5 s) e **banda** (de memória por socket limita, não a fração sequencial).
- Texto de fechamento: "A versão paralela deu o resultado correto nas 100 execuções e chegou a 9,48× no 4×8. O limite não é a fração sequencial, mas a banda de memória: o desempenho cresce com o número de sockets, não de núcleos."
- Faixa de próximos passos: `--map-by socket`, blocos 2D, repetir 2×8 e 4×8 em outros nós.

**Evidências:** `relatorio/secoes/06-conclusao.tex`. O "100/100" são as 10 configurações paralelas × 10 repetições, todas com o checksum do sequencial.

---

## Slide 9 · Referências · Juliano · 4:20 – 4:35

**Fala:**
> Nossas referências foram as aulas 17 a 19, os exemplos do lad-go-mpi, o pacote gompi, o manual do LAD e a documentação do OpenMPI. O uso de ferramentas de IA está descrito no relatório. Obrigado!

**No slide:** as 6 referências, na ordem da fala: aulas 17–19, lad-go-mpi, gompi, manual do LAD, OpenMPI (`mpirun`), ferramentas de IA (Claude, Anthropic, modelo Claude Opus; seção 7 do relatório). O "Obrigado!" é só falado.

**Evidências:** `relatorio/secoes/08-referencias.tex` e `07-uso-ia.tex`.

---

## Checklist do roteiro (revisado em 30/11)

| Item | Situação | Como foi conferido |
|---|---|---|
| Slides 1 a 9 na ordem, com o nome de quem apresenta | **Feito** | Ordem e nomes iguais ao roteiro: Raffaella (1, 3), Arthur (2, 8), Tiago (4, 5, 6), Juliano (7, 9); tempos somam 4:35. |
| Gráficos gerados pelo `agrega.py`, não prints da prévia | **Feito** | As 5 imagens dos slides são idênticas byte a byte às de `graficos/`, as mesmas que o relatório final usa. |
| Ensaio cronometrado (cortar *(opcional)* se passar de 4:45) | Pendente | Depende do grupo. |
| Câmeras e microfones testados; os 4 aparecem | Pendente | Depende do grupo. |
| Vídeo ≤ 5:00, não listado, link anotado na entrega | Pendente | Depende do grupo. |


## Pendência

**Livro da disciplina:** o roteiro, o relatório e o slide 9 não citam o livro de Wilkinson e Allen. As ligações com ele ficam só neste documento, como apoio ao estudo. Para citá-lo, ele precisa entrar em `08-referencias.tex` e no slide 9. Antes, conferir o autor (o plano de ensino diz "WILKINSON, Philip"; a 2ª edição é de Barry Wilkinson e Michael Allen) e as páginas no exemplar.
