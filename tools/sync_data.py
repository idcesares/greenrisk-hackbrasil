"""Gera docs/data.mjs a partir dos artefatos publicados no GreenRisk (333ad548).

Uso: python tools/sync_data.py <checkout-greenrisk>
Copia sinais e escores; não copia os textos do corpus TCFD.
"""
import csv, json, sys
from pathlib import Path

src = Path(sys.argv[1])
read = lambda p: list(csv.DictReader((src / p).open(encoding="utf-8-sig")))
K = ["specificity", "commitment", "sentiment_asymmetry", "netzero"]
texts = {r["id"]: r for r in read("data/contrast_set.csv")}
contrast = [
    {"id": r["id"], "company": r["company"], "group": r["group"], "inputs": [float(r[k]) for k in K],
     "risk": float(r["risk"]), "rules": [x.split(":")[0] for x in r["fired_rules"].split("|")],
     **({"original": texts[r["id"]]["paragraph"], "document": texts[r["id"]]["source_document"]}
        if r["id"] in ("GW-003", "RD-004", "GW-004") else {})}
    for r in read("artifacts/contrast_run/contrast_scored.csv")]
corpus = [[float(r[k]) for k in K] + [float(r["risk"]), r["top_rule"]]
          for r in read("artifacts/corpus_run/tcfd_scored.csv")]
out = Path(__file__).parent.parent / "docs/data.mjs"
out.write_text(
    "// Gerado por tools/sync_data.py. Origem: GreenRisk 333ad548, Apache-2.0.\n"
    "export const contrast = " + json.dumps(contrast, ensure_ascii=False, indent=1) + ";\n"
    "// [especificidade, compromisso, assimetria, net zero, risco, regra principal]\n"
    "export const corpus = [\n" + ",\n".join(json.dumps(r) for r in corpus) + "\n];\n",
    encoding="utf-8", newline="\n")
print(len(contrast), len(corpus), out.stat().st_size)
