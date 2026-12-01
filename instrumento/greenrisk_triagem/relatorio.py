"""Saídas: fila.csv, resultado.json, relatorio.html e proveniência opcional."""

from __future__ import annotations

import csv
import json
from datetime import datetime, timezone
from pathlib import Path

from . import __version__
from .core import SINAIS


def _seguro(valor: str) -> str:
    """Evita que uma planilha execute texto de terceiros como fórmula."""
    return "'" + valor if valor[:1] in "=+-@\t\r" and valor else valor


def _proveniencia(item: dict, r: dict, caminho: Path) -> bool:
    if "clima" not in item:
        return False
    from greenrisk.provenance import write_score_provenance

    corte = r["parametros"]["corte_clima"]
    caminho.parent.mkdir(parents=True, exist_ok=True)
    write_score_provenance(
        {
            "schema_version": "1.0",
            "software_version": r["instrumento"]["greenrisk"],
            "instrument": {"tag": r["instrumento"]["tag"], "commit": r["instrumento"]["commit"]},
            "mode": "text",
            "input": {"sha256": item["sha256"], "char_count": len(item["texto"])},
            "gate": {"probability": item["clima"], "threshold": corte, "passed": True, "forced": False},
            "status": "scored",
            "signals": item["sinais"],
            "risk": item["escore"],
            "trace": item["trace"],
        },
        caminho,
    )
    return True


def gravar(r: dict, pasta: str | Path, prov: bool = False) -> Path:
    pasta = Path(pasta)
    pasta.mkdir(parents=True, exist_ok=True)
    r = {**r, "gerado_em": datetime.now(timezone.utc).isoformat(timespec="seconds"),
         "versao_triagem": __version__}
    (pasta / "resultado.json").write_text(
        json.dumps(r, ensure_ascii=False, indent=2), encoding="utf-8"
    )
    with (pasta / "fila.csv").open("w", encoding="utf-8-sig", newline="") as arquivo:
        # Formato brasileiro: ponto e vírgula entre colunas, vírgula decimal.
        w = csv.writer(arquivo, delimiter=";")
        w.writerow(["id", "escore", "motivo", "regra_principal", "especificidade", "compromisso",
                    "tom_oportunidade", "net_zero", "texto"])
        for i in r["itens"]:
            if i["motivo"]:
                w.writerow([_seguro(i["id"]), f"{i['escore']:.2f}".replace(".", ","), i["motivo"],
                            i["regras"][0]["texto"] if i["regras"] else "",
                            *(f"{i['sinais'][s]:.4f}".replace(".", ",") for s in SINAIS), _seguro(i["texto"])])
    # Proveniência de uma rodada anterior na mesma pasta não pode ficar ao lado desta.
    for velho in (pasta / "prov").glob("[0-9][0-9][0-9][0-9].ttl"):
        velho.unlink()
    if prov:
        for k, i in enumerate((i for i in r["itens"] if i["motivo"]), 1):
            _proveniencia(i, r, pasta / "prov" / f"{k:04d}.ttl")
    # Só a fila vai para o HTML; "<" escapado impede que o texto feche o <script>.
    dados = json.dumps(
        {**r, "itens": [{k: v for k, v in i.items() if k != "trace"}
                        for i in r["itens"] if i["motivo"]],
         "escores": [round(i["escore"], 2) for i in r["itens"]]},
        ensure_ascii=False,
    ).replace("<", "\\u003c")
    modelo = Path(__file__).with_name("relatorio.html").read_text(encoding="utf-8")
    html = pasta / "relatorio.html"
    html.write_text(modelo.replace("/*DADOS*/null", dados, 1), encoding="utf-8")
    return html
