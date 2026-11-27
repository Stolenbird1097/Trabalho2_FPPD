// Multiplicação de matrizes: versão paralela com MPI (pacote gompi).
//
// Uso: mpirun -np <p> ./paralelo [-n 5000]
//
// Divisão do trabalho: a matriz A é dividida em p blocos de linhas contíguas.
// Cada processo recebe floor(N/p) linhas e os N mod p primeiros recebem uma
// linha a mais, então o programa funciona com qualquer p (inclusive p > N,
// caso em que alguns processos ficam sem linhas). Todos precisam de B inteira.
//
// Comunicação (o gompi só oferece ponto a ponto, Send/Recv, e Barrier; não tem
// Bcast, Scatterv nem Gatherv, por isso as três operações são feitas à mão):
//   - B: broadcast em árvore binomial a partir do rank 0 (log2(p) etapas),
//     equivalente ao MPI_Bcast;
//   - A: o rank 0 envia a cada processo o seu bloco de linhas (equivale ao
//     MPI_Scatterv);
//   - C: cada processo envia o seu bloco de linhas ao rank 0, que o recebe
//     direto na posição final de C (equivale ao MPI_Gatherv).
//
// Medição de tempos (MPI_Wtime): há uma barreira no início e uma no fim de cada
// fase. Assim, o tempo de cada fase medido no rank 0 é o do processo mais lento
// naquela fase, e o tempo total (início da geração até o fim da coleta) é a
// soma das quatro fases e corresponde ao processo mais lento. Cada processo
// mede ainda o próprio tempo de distribuição (até ter A e B) e de cálculo
// (só a chamada a multiplica); esses tempos são enviados ao rank 0 depois do
// fim da medição, para não interferir nela.
package main

import (
	"flag"
	"fmt"
	"os"
	"sort"

	mpi "github.com/mvneves/gompi"
	mpicomm "github.com/mvneves/gompi/comm"
)

// Tags das mensagens.
const (
	tagB = iota + 1
	tagA
	tagC
	tagTempos
	tagHost
)

func main() {
	nFlag := flag.Int("n", 5000, "dimensão das matrizes")
	flag.Parse()
	n := *nFlag

	mpi.Init()
	defer mpi.Finalize()
	comm := mpi.NewComm(true) // true: aborta se Send/Recv falhar
	rank := comm.GetRank()
	p := comm.GetSize()
	host, _ := os.Hostname()

	linhas, desloc := divideLinhas(n, p)
	minhas := linhas[rank]

	if rank == 0 {
		fmt.Printf("Paralelo: N=%d, processos=%d, host=%s (rank 0)\n", n, p, host)
		fmt.Printf("Divisão: blocos de linhas de A, %d a %d linhas por processo\n",
			linhas[p-1], linhas[0])
	}

	// ---- Início da medição -------------------------------------------------
	comm.Barrier()
	t0 := mpi.WTime()

	// Fase 1: geração. Só o rank 0 gera as matrizes.
	var A, B []float64
	if rank == 0 {
		A, B = geraMatrizes(n)
	}
	comm.Barrier()
	t1 := mpi.WTime()

	// Fase 2: distribuição. B inteira para todos; um bloco de linhas de A para cada um.
	if rank != 0 {
		B = make([]float64, n*n)
	}
	broadcastArvore(comm, B, rank, p)

	var Aloc []float64
	if rank == 0 {
		for r := 1; r < p; r++ {
			if linhas[r] > 0 {
				comm.Send(A[desloc[r]*n:(desloc[r]+linhas[r])*n], r, tagA)
			}
		}
		Aloc = A[:minhas*n]
	} else {
		Aloc = make([]float64, minhas*n)
		if minhas > 0 {
			comm.Recv(Aloc, 0, tagA)
		}
	}
	tDistLocal := mpi.WTime() - t1
	comm.Barrier()
	t2 := mpi.WTime()

	// Fase 3: cálculo. Cada processo multiplica o seu bloco de linhas por B.
	// No rank 0 o bloco de C já é a parte inicial da matriz C final.
	var C, Cloc []float64
	if rank == 0 {
		C = make([]float64, n*n)
		Cloc = C[:minhas*n]
	} else {
		Cloc = make([]float64, minhas*n)
	}
	tc := mpi.WTime()
	multiplica(Aloc, B, Cloc, n)
	tCalcLocal := mpi.WTime() - tc
	comm.Barrier()
	t3 := mpi.WTime()

	// Fase 4: coleta. O rank 0 recebe cada bloco direto na posição final de C.
	if rank == 0 {
		for r := 1; r < p; r++ {
			if linhas[r] > 0 {
				comm.Recv(C[desloc[r]*n:(desloc[r]+linhas[r])*n], r, tagC)
			}
		}
	} else if minhas > 0 {
		comm.Send(Cloc, 0, tagC)
	}
	t4 := mpi.WTime()
	// ---- Fim da medição (no rank 0, t4 é o fim da coleta) -------------------

	// Fora da medição: cada processo manda os seus tempos e o host ao rank 0.
	meus := []float64{float64(minhas), tDistLocal, tCalcLocal}
	if rank != 0 {
		comm.Send(meus, 0, tagTempos)
		comm.Send(host, 0, tagHost)
		return
	}

	todos := make([][]float64, p)
	hosts := make([]string, p)
	todos[0], hosts[0] = meus, host
	for r := 1; r < p; r++ {
		todos[r] = make([]float64, 3)
		comm.Recv(todos[r], r, tagTempos)
		comm.Recv(&hosts[r], r, tagHost)
	}

	fmt.Printf("Tempo de geração:       %.3f s\n", t1-t0)
	fmt.Printf("Tempo de distribuição:  %.3f s\n", t2-t1)
	fmt.Printf("Tempo de cálculo:       %.3f s\n", t3-t2)
	fmt.Printf("Tempo de coleta:        %.3f s\n", t4-t3)
	fmt.Printf("Tempo total:            %.3f s\n", t4-t0)

	// Uma linha por processo, no formato lido por analise/agrega.py.
	calc := make([]float64, p)
	for r := 0; r < p; r++ {
		fmt.Printf("Cálculo rank %d: %.3f s (host=%s, linhas=%d, distribuição=%.3f s)\n",
			r, todos[r][2], hosts[r], int(todos[r][0]), todos[r][1])
		calc[r] = todos[r][2]
	}
	sort.Float64s(calc)
	med := calc[p/2]
	if p%2 == 0 {
		med = (calc[p/2-1] + calc[p/2]) / 2
	}
	fmt.Printf("Cálculo por processo:   min=%.3f s, mediana=%.3f s, max=%.3f s\n",
		calc[0], med, calc[p-1])

	verifica(C, n)
}

// divideLinhas devolve quantas linhas de A cada processo recebe e a linha
// inicial de cada bloco. Os N mod p primeiros processos ficam com uma linha a mais.
func divideLinhas(n, p int) (linhas, desloc []int) {
	linhas = make([]int, p)
	desloc = make([]int, p)
	base, resto := n/p, n%p
	inicio := 0
	for r := 0; r < p; r++ {
		linhas[r] = base
		if r < resto {
			linhas[r]++
		}
		desloc[r] = inicio
		inicio += linhas[r]
	}
	return linhas, desloc
}

// broadcastArvore envia buf do rank 0 a todos os processos numa árvore
// binomial: na etapa k, cada processo que já tem os dados envia a quem está a
// 2^k posições de distância. São ceil(log2(p)) etapas, em vez de p-1 envios
// feitos só pelo rank 0. É o mesmo algoritmo clássico usado pelo MPI_Bcast.
func broadcastArvore(comm mpicomm.Communicator, buf []float64, rank, p int) {
	if len(buf) == 0 || p == 1 {
		return
	}
	// Recebe do "pai": o processo rank - (bit menos significativo de rank).
	mascara := 1
	for mascara < p {
		if rank&mascara != 0 {
			comm.Recv(buf, rank-mascara, tagB)
			break
		}
		mascara <<= 1
	}
	// Envia aos "filhos": rank + 2^k, para 2^k abaixo do bit em que recebeu.
	mascara >>= 1
	for mascara > 0 {
		if rank+mascara < p {
			comm.Send(buf, rank+mascara, tagB)
		}
		mascara >>= 1
	}
}
