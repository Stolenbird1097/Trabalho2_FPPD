# Relatório (LaTeX)

PDF final: 4 a 6 páginas. `main.tex` junta as seções de `secoes/`.

| Arquivo | Seção | Quem escreve |
|---|---|---|
| `secoes/01-identificacao.tex` | Identificação e usuário do LAD | Raffaella |
| `secoes/02-versao-paralela.tex` | Divisão, comunicação, medição | Arthur |
| `secoes/03-ambiente-metodologia.tex` | Cluster, `lscpu`, jobs, 10 repetições | Raffaella |
| `secoes/04-resultados.tex` | Tabela + 4 gráficos | Tiago |
| `secoes/05-discussao.tex` | Perguntas 1–2 (Tiago), 3–4 (Raffaella), 5–6 (Arthur) | 3 |
| `secoes/06-conclusao.tex` | Conclusão | Tiago (revisão: Juliano) |
| `secoes/07-uso-ia.tex` | Uso de IA (cada um a sua parte) | todos os 4 |
| `secoes/08-referencias.tex` | Referências | Tiago (todos informam) |

Cada pendência está marcada com `\todo{Nome}{...}` e aparece em vermelho no PDF.
Para procurar as suas: `grep -n 'todo{Raffaella' relatorio/secoes/*.tex`.

## Gráficos

As figuras são lidas de `resultados/graficos/` (`speedup.png`, `eficiencia.png`,
`fases_rede.png`, `fases_proc_nucleo.png`). Enquanto não existirem, aparece uma caixa no lugar.
Para gerar (na raiz do repositório):

```bash
python3 analise/agrega.py resultados/out/*.out --graficos
```

A tabela é preenchida a partir de `resultados/tabela.md`. Nenhum número digitado à mão.

## Compilar

```bash
cd relatorio
latexmk -pdf main.tex        # ou: pdflatex main.tex (2 vezes)
```

No Overleaf: subir `relatorio/` e `resultados/graficos/` mantendo a mesma estrutura de pastas.

Versão final: em `main.tex`, trocar `\mostrartodostrue` por `\mostrartodosfalse`
(os TODOs somem e o log avisa se algum ficou) e conferir que tem no máximo 6 páginas.
