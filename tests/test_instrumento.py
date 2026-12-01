"""Testes do instrumento. Rode com: python tests/test_instrumento.py [--modelos]

--modelos relê os 15 parágrafos publicados com os classificadores e compara
com os escores da pesquisa. Precisa de GREENRISK_REPO=<clone do GreenRisk>.
"""

import csv
import json
import os
import sys
import tempfile
from pathlib import Path

from greenrisk_triagem import dividir, ler, triar
from greenrisk_triagem.cli import main
from greenrisk_triagem.core import PERGUNTAS, SINAIS
from greenrisk_triagem.relatorio import gravar

RAIZ = Path(__file__).resolve().parents[1]
SINAL = dict(specificity=0.05, commitment=0.95, sentiment_asymmetry=0.8, netzero=0.1)


def item(texto="", **s):
    return {"texto": texto, "sinais": {**SINAL, **s}}


def test_fila_e_amostra():
    r = triar([item(specificity=k / 100) for k in range(100)], leituras=20)
    motivos = [i["motivo"] for i in r["itens"]]
    assert motivos.count("maior escore") == 18 and motivos.count("amostra") == 2
    assert motivos[:18] == ["maior escore"] * 18
    assert [i["escore"] for i in r["itens"]] == sorted((i["escore"] for i in r["itens"]), reverse=True)


def test_perguntas():
    r = triar([item(), item(specificity=0.9)])
    por_ordem = {i["ordem"]: i["perguntas"] for i in r["itens"]}
    assert por_ordem[1] == PERGUNTAS["pouco_detalhe"] and por_ordem[2] == PERGUNTAS["muito_detalhe"]


def test_divisao():
    longo = "This sentence has exactly seven words here. " * 100
    partes = dividir(longo + "\r\n\r\nShort title\r\n\r\n" + longo)
    assert len(partes) > 2 and all(len(p.split()) <= 250 for p in partes)


def test_portugues_recusado():
    try:
        triar(["Nós temos o compromisso de reduzir as emissões da empresa até 2030 com metas para o clima."])
    except ValueError as erro:
        assert "português" in str(erro)
    else:
        raise AssertionError("texto em português deveria ser recusado")


def test_html_nao_executa_texto():
    ataque = "</script><script>alert(1)</script>"
    with tempfile.TemporaryDirectory() as d:
        r = {**triar([item(ataque)]), "documento": ataque}
        html = gravar(r, d).read_text(encoding="utf-8")
        assert "<script>alert" not in html and html.count("</script>") == 1
        assert json.loads((Path(d) / "resultado.json").read_text(encoding="utf-8"))["itens"][0]["sha256"]


def test_exemplo_de_sinais_reproduz_a_pesquisa():
    itens = ler(RAIZ / "instrumento/greenrisk_triagem/exemplo_sinais.csv")
    esperado = {"GW-001": 76.07, "GW-002": 35.0}
    r = {i["id"]: i["escore"] for i in triar(itens)["itens"]}
    assert len(r) == 15
    for k, v in esperado.items():
        assert abs(r[k] - v) <= 0.05
    with tempfile.TemporaryDirectory() as d:
        assert main(["--exemplo", "sinais", "--saida", d]) == 0


def test_planilha_brasileira():
    texto = 'We cut emissions;=HYPERLINK("http://x","y");ok'
    with tempfile.TemporaryDirectory() as d:
        sinais = dict(reversed(SINAL.items()))
        gravar({**triar([{"texto": texto, "sinais": sinais}]), "documento": "x"}, d)
        with (Path(d) / "fila.csv").open(encoding="utf-8-sig", newline="") as f:
            linha = next(csv.DictReader(f, delimiter=";"))
        assert linha["texto"] == texto and linha["especificidade"] == "0,0500"
        entrada = Path(d) / "e.csv"
        entrada.write_text("id;" + ";".join(SINAIS) + "\nA;0,1;0,9;0,5;0\n", encoding="utf-8")
        assert ler(entrada)[0]["sinais"]["specificity"] == 0.1


def reproducao_com_modelos():
    base = Path(os.environ["GREENRISK_REPO"])
    with (base / "artifacts/contrast_run/contrast_scored.csv").open(encoding="utf-8") as f:
        publicado = {x["id"]: x for x in csv.DictReader(f)}
    r = triar(ler(base / "data/contrast_set.csv"), corte_clima=0)
    pior_s = pior_e = 0.0
    for i in r["itens"]:
        x = publicado[i["id"]]
        pior_s = max(pior_s, *(abs(i["sinais"][s] - float(x[s])) for s in SINAIS))
        pior_e = max(pior_e, abs(i["escore"] - float(x["risk"])))
    print(f"{len(r['itens'])} parágrafos; maior diferença: sinal {pior_s:.4f}, escore {pior_e:.2f}")
    assert len(r["itens"]) == len(publicado) and pior_s <= 0.001 and pior_e <= 0.5


if __name__ == "__main__":
    for nome, f in list(globals().items()):
        if nome.startswith("test_"):
            f()
            print("ok", nome)
    if "--modelos" in sys.argv:
        reproducao_com_modelos()
