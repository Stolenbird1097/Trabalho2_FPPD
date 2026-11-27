#!/usr/bin/env python3
"""Agrega os .out dos jobs do T2 em CSVs e tabelas (speedup, eficiência, Amdahl).

Uso (na raiz do repositório):
    python3 analise/agrega.py resultados/out/*.out
    python3 analise/agrega.py resultados/out/*.out --graficos   # precisa de matplotlib

Gera em resultados/:
    execucoes.csv  1 linha por execução (config, repetição, job, tempos)  -> entregável 4
    tabela.csv     1 linha por configuração (mediana/mín/máx, speedup, eficiência, Amdahl)
    tabela.md      a mesma tabela em Markdown, para colar no relatório
    fases.csv      mediana de cada fase por configuração (gráficos das séries rede e proc/núcleo)
    calculo_ranks.csv  tempo de cálculo de cada rank em cada execução (pergunta 5)
    graficos/*.png (com --graficos)

Formato esperado da saída (uma por repetição, após a linha "== Repetição r"):
    sequencial: o que o main.go fornecido imprime (Tempo de geração / multiplicação / total).
    paralelo:   as mesmas linhas "Tempo de <fase>: X s" para geração, distribuição,
                cálculo e coleta, a linha "Tempo total: X s", uma linha por processo
                "Cálculo rank <r>: X s" e a mesma verificação (Checksum = ...).
O número de nós/processos vem da linha "Config: NxP" que os jobs imprimem
(ou do nome do arquivo, p-NxP.<job>.out).
"""
import argparse
import csv
import os
import re
import statistics as st
import sys

FASES = ["geracao", "distribuicao", "calculo", "coleta"]
NOMES_FASE = {
    "geração": "geracao", "geracao": "geracao",
    "distribuição": "distribuicao", "distribuicao": "distribuicao",
    "cálculo": "calculo", "calculo": "calculo",
    "multiplicação": "calculo", "multiplicacao": "calculo",
    "coleta": "coleta",
}
RE_FASE = re.compile(r"Tempo de ([\wçãáéíóú]+)\s*:\s*([\d.]+)\s*s", re.I)
RE_TOTAL = re.compile(r"Tempo total\s*:\s*([\d.]+)\s*s", re.I)
RE_RANK = re.compile(r"c[áa]lculo\s+(?:do\s+)?rank\s*(\d+)\s*:?\s*([\d.]+)\s*s", re.I)
RE_CHECK = re.compile(r"Checksum\s*=\s*([-\d.eE+]+)")
RE_REP = re.compile(r"^== Repeti[çc][ãa]o\s+(\d+)", re.M)
RE_CONFIG = re.compile(r"^Config:\s*(\S+)", re.M)
RE_JOB = re.compile(r"^Job:\s*(\d+)", re.M)
RE_NOS = re.compile(r"^Nós:\s*(\S+)", re.M)
RE_NOME = re.compile(r"(sequencial|p-(\d+)x(\d+))\.(\d+)\.out$")

ORDEM = ["sequencial", "1x2", "1x4", "1x6", "1x8", "2x8", "4x8", "2x4", "4x2", "1x16", "1x32"]
ESCALA = ["1x2", "1x4", "1x6", "1x8", "2x8", "4x8"]
SERIE = {"1x2": "escalabilidade", "1x4": "escalabilidade", "1x6": "escalabilidade",
         "1x8": "escalab./rede/proc-núcleo", "2x8": "escalabilidade", "4x8": "escalabilidade",
         "2x4": "rede", "4x2": "rede", "1x16": "proc-núcleo", "1x32": "proc-núcleo",
         "sequencial": "referência"}


def le_out(caminho):
    texto = open(caminho, encoding="utf-8", errors="replace").read()
    nome = os.path.basename(caminho)
    m_nome = RE_NOME.search(nome)
    m_cfg = RE_CONFIG.search(texto)
    if m_cfg:
        config = m_cfg.group(1)
    elif m_nome:
        config = "sequencial" if m_nome.group(1) == "sequencial" else f"{m_nome.group(2)}x{m_nome.group(3)}"
    else:
        print(f"AVISO: não sei a configuração de {nome}; ignorado", file=sys.stderr)
        return []
    m_job = RE_JOB.search(texto)
    job = m_job.group(1) if m_job else (m_nome.group(4) if m_nome else "")
    m_nos = RE_NOS.search(texto)
    nodelist = m_nos.group(1) if m_nos else ""
    if config == "sequencial":
        nos, ppn = 1, 1
    else:
        nos, ppn = (int(x) for x in config.split("x"))

    marcas = list(RE_REP.finditer(texto))
    execs = []
    for i, m in enumerate(marcas):
        bloco = texto[m.end(): marcas[i + 1].start() if i + 1 < len(marcas) else len(texto)]
        e = {"config": config, "nos": nos, "ppn": ppn, "np": nos * ppn,
             "repeticao": int(m.group(1)), "job": job, "nodelist": nodelist, "arquivo": nome}
        for f in FASES:
            e[f] = ""
        for nf, v in RE_FASE.findall(bloco):
            chave = NOMES_FASE.get(nf.lower())
            if chave:
                e[chave] = float(v)
        mt = RE_TOTAL.search(bloco)
        e["total"] = float(mt.group(1)) if mt else ""
        ranks = {int(r): float(v) for r, v in RE_RANK.findall(bloco)}
        e["ranks"] = ranks
        e["calc_rank_min"] = min(ranks.values()) if ranks else ""
        e["calc_rank_max"] = max(ranks.values()) if ranks else ""
        mc = RE_CHECK.search(bloco)
        e["checksum"] = mc.group(1) if mc else ""
        if e["total"] == "":
            print(f"AVISO: {nome} repetição {e['repeticao']} sem 'Tempo total' (execução falhou?)", file=sys.stderr)
            continue
        execs.append(e)
    return execs


def chave_ordem(cfg):
    return ORDEM.index(cfg) if cfg in ORDEM else len(ORDEM)


def fmt(x, casas=3):
    return "" if x == "" or x is None else f"{x:.{casas}f}"


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("arquivos", nargs="+")
    ap.add_argument("--saida", default="resultados")
    ap.add_argument("--graficos", action="store_true")
    args = ap.parse_args()

    execs = [e for a in args.arquivos for e in le_out(a)]
    if not execs:
        sys.exit("Nenhuma execução encontrada.")
    os.makedirs(args.saida, exist_ok=True)

    # --- execucoes.csv
    campos = ["config", "nos", "ppn", "np", "repeticao", "job", "nodelist",
              "geracao", "distribuicao", "calculo", "coleta", "total",
              "calc_rank_min", "calc_rank_max", "checksum", "arquivo"]
    execs.sort(key=lambda e: (chave_ordem(e["config"]), e["job"], e["repeticao"]))
    with open(os.path.join(args.saida, "execucoes.csv"), "w", newline="") as f:
        w = csv.DictWriter(f, fieldnames=campos, extrasaction="ignore")
        w.writeheader()
        w.writerows(execs)

    with open(os.path.join(args.saida, "calculo_ranks.csv"), "w", newline="") as f:
        w = csv.writer(f)
        w.writerow(["config", "job", "repeticao", "rank", "calculo"])
        for e in execs:
            for r, v in sorted(e["ranks"].items()):
                w.writerow([e["config"], e["job"], e["repeticao"], r, v])

    por_cfg = {}
    for e in execs:
        por_cfg.setdefault(e["config"], []).append(e)

    # --- verificações
    if "sequencial" not in por_cfg:
        sys.exit("Falta o .out da versão sequencial: sem ela não há speedup.")
    ref_check = {e["checksum"] for e in por_cfg["sequencial"]}
    for cfg, lst in por_cfg.items():
        if len(lst) < 10:
            print(f"AVISO: {cfg} tem só {len(lst)} execuções válidas (mínimo 10)", file=sys.stderr)
        ruins = [e for e in lst if e["checksum"] and e["checksum"] not in ref_check]
        if ruins:
            print(f"AVISO: {cfg} tem {len(ruins)} execução(ões) com checksum diferente do sequencial", file=sys.stderr)
    falta = [c for c in ORDEM if c not in por_cfg]
    if falta:
        print("AVISO: configurações sem dados: " + ", ".join(falta), file=sys.stderr)

    seq = por_cfg["sequencial"]
    t_seq = st.median(e["total"] for e in seq)
    # Fração sequencial: parte que não se paraleliza = geração das matrizes (só o rank 0 gera).
    f_seq = st.median(e["geracao"] / e["total"] for e in seq)
    teto = 1 / f_seq

    def amdahl(p):
        return 1 / (f_seq + (1 - f_seq) / p)

    # --- tabela por configuração
    linhas = []
    for cfg in sorted(por_cfg, key=chave_ordem):
        tot = [e["total"] for e in por_cfg[cfg]]
        np_ = por_cfg[cfg][0]["np"]
        med = st.median(tot)
        s = t_seq / med
        linhas.append({
            "config": cfg, "serie": SERIE.get(cfg, ""), "nos": por_cfg[cfg][0]["nos"],
            "processos": np_, "n_exec": len(tot),
            "t_mediana": med, "t_min": min(tot), "t_max": max(tot),
            "speedup": s, "eficiencia": s / np_, "amdahl": amdahl(np_),
        })
    cab = ["config", "serie", "nos", "processos", "n_exec", "t_mediana", "t_min", "t_max",
           "speedup", "eficiencia", "amdahl"]
    with open(os.path.join(args.saida, "tabela.csv"), "w", newline="") as f:
        w = csv.DictWriter(f, fieldnames=cab)
        w.writeheader()
        for l in linhas:
            w.writerow({k: (fmt(v, 4) if isinstance(v, float) else v) for k, v in l.items()})

    md = [f"Fração sequencial medida f = {f_seq:.5f} (mediana de geração/total na versão sequencial); "
          f"teto de Amdahl 1/f = {teto:.1f}. Referência: T_seq mediano = {t_seq:.3f} s.", "",
          "| Config | Série | Nós | Proc. | Exec. | T mediana (s) | T mín (s) | T máx (s) | Speedup | Eficiência | Amdahl S(p) |",
          "|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|"]
    for l in linhas:
        md.append(f"| {l['config']} | {l['serie']} | {l['nos']} | {l['processos']} | {l['n_exec']} | "
                  f"{l['t_mediana']:.3f} | {l['t_min']:.3f} | {l['t_max']:.3f} | {l['speedup']:.2f} | "
                  f"{l['eficiencia']:.2%} | {l['amdahl']:.2f} |")
    open(os.path.join(args.saida, "tabela.md"), "w").write("\n".join(md) + "\n")

    # --- fases (mediana por configuração)
    with open(os.path.join(args.saida, "fases.csv"), "w", newline="") as f:
        w = csv.writer(f)
        w.writerow(["config", "processos"] + FASES + ["total", "calc_rank_min_med", "calc_rank_max_med"])
        for cfg in sorted(por_cfg, key=chave_ordem):
            lst = por_cfg[cfg]
            def med(campo):
                v = [e[campo] for e in lst if e[campo] != ""]
                return fmt(st.median(v), 4) if v else ""
            w.writerow([cfg, lst[0]["np"]] + [med(x) for x in FASES] +
                       [med("total"), med("calc_rank_min"), med("calc_rank_max")])

    print("\n".join(md))
    print(f"\nArquivos gerados em {args.saida}/: execucoes.csv, tabela.csv, tabela.md, fases.csv, calculo_ranks.csv")

    if args.graficos:
        graficos(args.saida, linhas, por_cfg, amdahl, teto)


def graficos(saida, linhas, por_cfg, amdahl, teto):
    try:
        import matplotlib
        matplotlib.use("Agg")
        import matplotlib.pyplot as plt
    except ImportError:
        print("matplotlib não instalado: pulando gráficos (pip install matplotlib)", file=sys.stderr)
        return
    d = os.path.join(saida, "graficos")
    os.makedirs(d, exist_ok=True)
    esc = [l for l in linhas if l["config"] in ESCALA]
    esc.sort(key=lambda l: l["processos"])
    p = [l["processos"] for l in esc]
    if esc:
        pmax = [1] + p
        fig, ax = plt.subplots(figsize=(6, 4.5))
        ax.plot(p, [l["speedup"] for l in esc], "o-", label="medido (mediana)")
        ax.plot(pmax, pmax, "--", color="gray", label="ideal")
        ax.plot(pmax, [amdahl(x) for x in pmax], ":", color="red", label=f"Amdahl (teto {teto:.0f})")
        ax.set_xscale("log", base=2); ax.set_yscale("log", base=2)
        ax.set_xticks(pmax); ax.set_xticklabels(pmax)
        ax.set_xlabel("processos"); ax.set_ylabel("speedup"); ax.grid(True, which="both", alpha=.3)
        for l in esc:
            ax.annotate(l["config"], (l["processos"], l["speedup"]), textcoords="offset points", xytext=(4, -10), fontsize=8)
        ax.legend(); fig.tight_layout(); fig.savefig(os.path.join(d, "speedup.png"), dpi=150); plt.close(fig)

        fig, ax = plt.subplots(figsize=(6, 4))
        ax.plot(p, [l["eficiencia"] * 100 for l in esc], "o-")
        ax.axhline(100, ls="--", color="gray")
        ax.set_xticks(p); ax.set_xticklabels([l["config"] for l in esc])
        ax.set_xlabel("configuração (nós × proc/nó)"); ax.set_ylabel("eficiência (%)"); ax.grid(alpha=.3)
        fig.tight_layout(); fig.savefig(os.path.join(d, "eficiencia.png"), dpi=150); plt.close(fig)

    for nome, cfgs in (("fases_rede", ["1x8", "2x4", "4x2"]), ("fases_proc_nucleo", ["1x8", "1x16", "1x32"])):
        cfgs = [c for c in cfgs if c in por_cfg]
        if not cfgs:
            continue
        fig, ax = plt.subplots(figsize=(6, 4))
        base = [0.0] * len(cfgs)
        for fase in FASES:
            v = []
            for c in cfgs:
                xs = [e[fase] for e in por_cfg[c] if e[fase] != ""]
                v.append(st.median(xs) if xs else 0.0)
            ax.bar(cfgs, v, bottom=base, label=fase)
            base = [b + x for b, x in zip(base, v)]
        ax.set_ylabel("tempo mediano (s)"); ax.set_xlabel("configuração (nós × proc/nó)")
        ax.legend(); ax.grid(axis="y", alpha=.3)
        fig.tight_layout(); fig.savefig(os.path.join(d, nome + ".png"), dpi=150); plt.close(fig)
    print(f"Gráficos em {d}/")


if __name__ == "__main__":
    main()
