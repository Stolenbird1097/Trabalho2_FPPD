---
titulo: Gerar a tabela e os gráficos finais com todas as configurações
papel: C
labels: papel: C (análise),tipo: análise,entregável
milestone: 3
---
**Responsável:** C · **Prazo:** domingo 29/11, 10h · **Depende de:** {{#08}}, {{#09}}

## Critérios de aceite
- [ ] Tabela com 1 linha por configuração (11 linhas): nós, processos, tempo total (mediana, mín., máx.), speedup e eficiência, com o sequencial como referência
- [ ] Speedup da série de escalabilidade em log-log com a reta ideal e o teto de Amdahl
- [ ] Eficiência da série de escalabilidade
- [ ] Tempo por fase das séries de rede (1×8, 2×4, 4×2) e de processos por núcleo (1×8, 1×16, 1×32)
- [ ] `execucoes.csv` final commitado; nenhum aviso do `agrega.py`
- [ ] Todo número da tabela rastreável até um `.out` (nada estimado ou digitado à mão)
