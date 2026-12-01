"""Do documento à fila: leitura, divisão, pontuação e seleção.

O método não é reimplementado aqui. Classificadores, regras e escore vêm do
pacote `greenrisk`, fixado no commit usado na pesquisa.
"""

from __future__ import annotations

import csv
import hashlib
import re
from pathlib import Path

from greenrisk import __version__ as GREENRISK
from greenrisk.metadata import INSTRUMENT_COMMIT, INSTRUMENT_TAG, MODEL_REGISTRY
from greenrisk.rule_base import RULES, score_paragraph

SINAIS = ("specificity", "commitment", "sentiment_asymmetry", "netzero")
COLUNAS_TEXTO = ("paragraph", "paragrafo", "parágrafo", "texto", "text")
MAX_PALAVRAS = 250
MIN_PALAVRAS = 8
# Acima disso o classificador (512 tokens) pode cortar o fim do texto.
LIMITE_PALAVRAS = 350

PERGUNTAS = {
    "pouco_detalhe": [
        "Há prazo, ano-base e escopo?",
        "Os dados estão disponíveis?",
        "Há responsável, orçamento e plano?",
    ],
    "muito_detalhe": [
        "Alguém de fora verificou os números?",
        "O relatório conta o que ficou fora?",
        "Há responsável, orçamento e plano?",
    ],
}
_NOMES = {
    "specificity": ("especificidade", 1),
    "commitment": ("compromisso", 0),
    "sentiment_asymmetry": ("tom de oportunidade", 0),
    "netzero": ("net zero", 0),
}
_TERMOS = {
    "low": ("baixo", "baixa"),
    "medium": ("médio", "média"),
    "moderate": ("moderado", "moderada"),
    "elevated": ("elevado", "elevada"),
    "high": ("alto", "alta"),
}
_PT = set("que não para uma com dos das são mais nossa nosso também pela pelo até em os as de do da e".split())
_EN = set("the of and to in our we is for that with by on are as this from have be".split())


def dividir(texto: str) -> list[str]:
    """Divide por linhas em branco; parágrafos longos são partidos entre frases."""
    saida: list[str] = []
    for bloco in re.split(r"\n\s*\n", texto.replace("\r\n", "\n").replace("\r", "\n")):
        bloco = " ".join(bloco.split()).lstrip("#>*- ")
        if len(bloco.split()) < MIN_PALAVRAS:
            continue
        atual: list[str] = []
        for frase in re.split(r"(?<=[.!?])\s+", bloco):
            palavras = frase.split()
            if atual and len(atual) + len(palavras) > MAX_PALAVRAS:
                saida.append(" ".join(atual))
                atual = []
            atual += palavras
        if atual:
            saida.append(" ".join(atual))
    return saida


def ler(caminho: str | Path) -> list[dict]:
    """Lê .txt, .md ou .csv. Um CSV com os quatro sinais dispensa os modelos."""
    caminho = Path(caminho)
    tipo = caminho.suffix.lower()
    if tipo in {".txt", ".md"}:
        return [{"texto": t} for t in dividir(caminho.read_text(encoding="utf-8-sig"))]
    if tipo != ".csv":
        raise ValueError(f"Formato não aceito: {tipo or 'sem extensão'}. Use .txt, .md ou .csv.")
    with caminho.open(encoding="utf-8-sig", newline="") as arquivo:
        cabecalho = arquivo.readline()
        arquivo.seek(0)
        separador = ";" if cabecalho.count(";") > cabecalho.count(",") else ","
        leitor = csv.DictReader(arquivo, delimiter=separador)
        campos = leitor.fieldnames or []
        coluna = next((c for c in COLUNAS_TEXTO if c in campos), None)
        prontos = all(s in campos for s in SINAIS)
        if not coluna and not prontos:
            raise ValueError(
                f"O CSV precisa de uma coluna de texto ({', '.join(COLUNAS_TEXTO)}) "
                f"ou dos quatro sinais ({', '.join(SINAIS)})."
            )
        itens = []
        for numero, linha in enumerate(leitor, 2):
            item: dict = {"texto": (linha.get(coluna) or "").strip() if coluna else ""}
            if linha.get("id"):
                item["id"] = linha["id"]
            if prontos:
                try:
                    item["sinais"] = {s: float(linha[s].replace(",", ".")) for s in SINAIS}
                except (AttributeError, ValueError) as erro:
                    raise ValueError(f"Linha {numero}: sinal ausente ou não numérico.") from erro
            elif not item["texto"]:
                continue
            itens.append(item)
    return itens


def parece_portugues(textos: list[str]) -> bool:
    palavras = re.findall(r"[a-zà-ú]+", " ".join(textos).lower())
    return sum(p in _PT for p in palavras) > sum(p in _EN for p in palavras)


def _regra(termos: list, consequente: str) -> str:
    condicoes = []
    for nome, termo in termos:
        rotulo, genero = _NOMES[nome]
        condicoes.append(f"{rotulo} {_TERMOS[termo.lower()][genero]}")
    return f"{' e '.join(condicoes)}: risco {_TERMOS[consequente.lower()][0]}"


REGRAS = {rid: _regra(termos, consequente) for rid, termos, consequente, _ in RULES}


def pontuar_sinais(sinais: dict[str, float]) -> dict:
    """Escore GreenRisk de quatro sinais já medidos, com as regras em português."""
    risco, trace = score_paragraph(sinais)
    return {
        "escore": risco,
        "regras": [{"id": r["rule"], "texto": REGRAS[r["rule"]], "ativacao": r["fire"]} for r in trace],
        "trace": trace,
    }


def _medir(itens: list[dict], corte_clima: float, lote: int) -> None:
    try:
        from greenrisk.models import all_signals_batch, score_batch
    except ModuleNotFoundError as erro:
        raise RuntimeError(
            "Ler texto exige os modelos ClimateBERT. Instale com o extra [texto] "
            "ou use um CSV que já traga os quatro sinais."
        ) from erro
    textos = [i["texto"] for i in itens]
    for item, r in zip(itens, score_batch("detector", textos, batch_size=lote), strict=True):
        item["clima"] = r["yes"]
    dentro = [i for i in itens if i["clima"] >= corte_clima]
    if not dentro:
        return
    medidas = all_signals_batch([i["texto"] for i in dentro], batch_size=lote)
    for k, item in enumerate(dentro):
        item["sinais"] = {s: medidas[s][k] for s in SINAIS}


def _selecionar(pontuados: list[dict], leituras: int) -> None:
    """90% das leituras vão para os maiores escores; 10% amostram os demais."""
    n = min(leituras, len(pontuados))
    sobra = len(pontuados) > n
    amostra = max(1, round(n * 0.1)) if sobra and n >= 2 else 0
    topo = n - amostra
    demais = len(pontuados) - topo
    escolhidos = {topo + int((k + 0.5) * demais / amostra) for k in range(amostra)}
    for k, item in enumerate(pontuados):
        item["motivo"] = "maior escore" if k < topo else "amostra" if k in escolhidos else None


def triar(
    itens: list[dict] | list[str],
    leituras: int = 20,
    corte_clima: float = 0.5,
    lote: int = 16,
    outro_idioma: bool = False,
) -> dict:
    """Pontua e ordena os parágrafos. Aceita textos ou itens de `ler`."""
    if leituras < 1:
        raise ValueError("O número de leituras deve ser pelo menos 1.")
    itens = [{"texto": i} if isinstance(i, str) else dict(i) for i in itens]
    if not itens:
        raise ValueError("Nenhum parágrafo com texto suficiente foi encontrado.")
    for k, item in enumerate(itens, 1):
        item.setdefault("id", f"P{k:04d}")
        item["ordem"] = k
    com_texto = [i for i in itens if "sinais" not in i]
    portugues = bool(com_texto) and parece_portugues([i["texto"] for i in com_texto])
    if portugues and not outro_idioma:
        raise ValueError(
            "O texto parece estar em português. O GreenRisk só foi avaliado em inglês. "
            "Use o original em inglês ou assuma o limite com --outro-idioma."
        )
    if com_texto:
        _medir(com_texto, corte_clima, lote)
    pontuados = []
    for item in itens:
        if "sinais" not in item:
            continue
        item.update(pontuar_sinais(item["sinais"]))
        item["perguntas"] = PERGUNTAS[
            "pouco_detalhe" if item["sinais"]["specificity"] < 0.5 else "muito_detalhe"
        ]
        pontuados.append(item)
    pontuados.sort(key=lambda i: (-i["escore"], i["ordem"]))
    _selecionar(pontuados, leituras)
    for item in itens:
        if item["texto"]:
            item["cortado"] = "clima" in item and len(item["texto"].split()) > LIMITE_PALAVRAS
            item["sha256"] = hashlib.sha256(item["texto"].encode("utf-8")).hexdigest()
    return {
        "instrumento": {
            "greenrisk": GREENRISK,
            "tag": INSTRUMENT_TAG,
            "commit": INSTRUMENT_COMMIT,
            "origem_dos_sinais": "modelos" if com_texto else "fornecidos no arquivo",
            "modelos": {m["repo"]: m["revision"] for m in MODEL_REGISTRY.values()}
            if com_texto
            else {},
        },
        "parametros": {
            "leituras": leituras,
            "corte_clima": corte_clima,
            "outro_idioma": portugues,
        },
        "total": len(itens),
        "fora_do_tema": [i["id"] for i in itens if "sinais" not in i],
        "itens": pontuados,
    }
