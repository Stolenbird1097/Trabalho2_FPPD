---
titulo: Criar o repositório com a estrutura do guia e importar o que já está pronto
papel: A
labels: papel: A (ambiente),tipo: setup,prioridade: bloqueante
milestone: 1
---
**Responsável:** A (Raffaella) · **Prazo:** sexta 27/11, 13h · **Bloqueia:** todas as outras issues

## Descrição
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

## Critérios de aceite
- [ ] Repositório criado (público facilita o `git clone` no cluster; se privado, ver a seção 6 do guia para deploy key)
- [ ] B e C convidados como colaboradores e convites aceitos
- [ ] `sequencial/` idêntica ao arquivo do Moodle (sem nenhuma alteração)
- [ ] `paralelo/`, `jobs/`, `analise/` e `guia/` importados da pasta do projeto
- [ ] `.gitignore` sem binários nem tokens/senhas no histórico
- [ ] Horário limite da entrega de segunda conferido no Moodle e anotado nesta issue
