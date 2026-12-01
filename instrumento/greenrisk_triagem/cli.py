"""Linha de comando: greenrisk-triagem documento.txt"""

from __future__ import annotations

import argparse
import csv
import sys
from pathlib import Path

from . import __version__
from .core import ler, triar
from .relatorio import gravar


def main(argv: list[str] | None = None) -> int:
    p = argparse.ArgumentParser(
        prog="greenrisk-triagem",
        description="Transforma um documento climático (em inglês) em fila de investigação.",
    )
    p.add_argument("documento", nargs="?", help=".txt, .md ou .csv")
    p.add_argument("--exemplo", choices=["texto", "sinais"],
                   help="roda um exemplo incluído; 'sinais' não baixa modelos")
    p.add_argument("--leituras", type=int, default=20, help="quantos trechos cabem na sua equipe")
    p.add_argument("--saida", type=Path, default=Path("triagem"), help="pasta de saída")
    p.add_argument("--corte-clima", type=float, default=0.5)
    p.add_argument("--outro-idioma", action="store_true", help="aceita texto fora do inglês")
    p.add_argument("--prov", action="store_true",
                   help="grava proveniência W3C PROV-O dos trechos da fila")
    p.add_argument("--abrir", action="store_true", help="abre o relatório no navegador")
    p.add_argument("--version", action="version", version=__version__)
    a = p.parse_args(argv)
    if bool(a.documento) == bool(a.exemplo):
        p.error("informe um documento ou --exemplo texto|sinais")
    origem = a.documento or Path(__file__).with_name(
        "exemplo.txt" if a.exemplo == "texto" else "exemplo_sinais.csv"
    )
    for canal in (sys.stdout, sys.stderr):
        if hasattr(canal, "reconfigure"):
            canal.reconfigure(encoding="utf-8", errors="replace")
    try:
        r = triar(ler(origem), a.leituras, a.corte_clima, outro_idioma=a.outro_idioma)
        r["documento"] = Path(origem).name
        html = gravar(r, a.saida, a.prov)
    except (OSError, ValueError, RuntimeError, csv.Error) as erro:
        print(f"Erro: {erro}", file=sys.stderr)
        return 1
    fila = [i for i in r["itens"] if i["motivo"]]
    print(f"{r['total']} parágrafos, {len(r['fora_do_tema'])} fora do tema, {len(fila)} na fila.\n")
    for i in fila[:10]:
        regra = i["regras"][0]["texto"] if i["regras"] else "nenhuma regra acionada"
        print(f"{i['escore']:5.1f}  {i['id']:<8} {i['motivo']:<13} {regra}")
    print(f"\nRelatório: {html.resolve()}")
    print("O escore indica por onde começar. Não prova fraude nem verifica fatos.")
    if a.prov and not any("clima" in i for i in fila):
        print("Proveniência não gravada: ela exige texto lido pelos modelos.")
    if a.abrir:
        import webbrowser

        webbrowser.open(html.resolve().as_uri())
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
