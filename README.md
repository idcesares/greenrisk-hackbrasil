# GreenRisk | Promessa ou prova?

Triagem explicável de textos climáticos corporativos, em um aplicativo interativo em português. O GreenRisk apoia a pesquisa e a fiscalização ambiental: aponta quais parágrafos investigar primeiro e mostra por quê. Ele não decide se houve greenwashing.

<<<<<<< Updated upstream
[Experimente a demo](https://idcesares.github.io/greenrisk-hackbrasil/) · [Veja um relatório com dados fictícios](https://idcesares.github.io/greenrisk-hackbrasil/exemplo/relatorio.html) · [Rode no seu documento](#use-no-seu-documento)

A demo e os relatórios são em português. A triagem de texto usa o método avaliado em parágrafos em inglês.
=======
Demo: https://greenrisk-hackbrasil.vercel.app/
>>>>>>> Stashed changes

## O percurso
Um aplicativo em 19 telas curtas, uma ideia por vez, com botões, setas do teclado e cinco capítulos.

1. **Contexto.** O problema e a missão.
2. **Aquecimento.** Três frases fictícias: é só promessa ou dá para conferir?
3. **Investigação.** Três trechos reais, sem o nome da empresa. A pessoa decide, vê a leitura do GreenRisk e só então quem escreveu.
4. **Descoberta.** Um desafio no mapa e a escolha de quantos dos 1.009 parágrafos ler.
5. **Decisão.** O alerta vira pergunta, a pessoa decide e o registro pode ser copiado.

O botão "Por dentro" reúne a parte técnica: regras acionadas, resultados, os 15 casos com erros e limites.

Sem cadastro, API, armazenamento ou etapa de build.

## Use no seu documento
A demo mostra a ideia. O `greenrisk-triagem` a executa: entra um documento em inglês, sai uma fila de investigação. Ele não copia o método. Instala o pacote de pesquisa [GreenRisk](https://github.com/idcesares/GreenRisk) no commit 333ad548 e acrescenta leitura, fila, perguntas e registro de decisão.

Requer Git, [uv](https://docs.astral.sh/uv/) e Python 3.12 ou mais recente.

Sem baixar modelos, com os sinais dos 15 parágrafos da pesquisa:
```
uvx --from "git+https://github.com/idcesares/greenrisk-hackbrasil" greenrisk-triagem --exemplo sinais --abrir
```
Com o seu texto (na primeira vez baixa PyTorch e cerca de 1,9 GB de modelos; depois roda local, e o texto não sai da sua máquina):
```
uvx --from "greenrisk-triagem[texto] @ git+https://github.com/idcesares/greenrisk-hackbrasil" greenrisk-triagem relatorio.txt --leituras 20 --abrir
```
Em Python:
```python
from greenrisk_triagem import ler, triar
resultado = triar(ler("relatorio.txt"), leituras=20)
```

| Entra | Sai na pasta `triagem/` |
|---|---|
| `.txt` ou `.md`, com parágrafos separados por linha em branco | `relatorio.html`: fila, regras acionadas, perguntas e decisão humana, que se baixa como `decisoes.json` |
| `.csv` com uma coluna `text` ou `paragraph` | `fila.csv`: a fila para planilha, no formato brasileiro |
| `.csv` com `specificity`, `commitment`, `sentiment_asymmetry`, `netzero` | `resultado.json`: todos os escores, hash do texto, versão do instrumento e, quando os modelos leem o texto, a revisão de cada um |
| `--prov` | `prov/*.ttl`: proveniência W3C PROV-O de cada trecho da fila |

Quando nem tudo cabe, a fila dá cerca de 90% das leituras aos maiores escores e 10% (ao menos um trecho, a partir de duas leituras) a uma amostra dos demais, porque escore baixo também pode esconder problema. PDF precisa ser convertido em texto antes. Texto em português é recusado por padrão: o método só foi avaliado em inglês. Parágrafos com menos de 8 palavras são ignorados em `.txt` e `.md`.

<<<<<<< Updated upstream
=======
Veja um [relatório gerado](https://greenrisk-hackbrasil.vercel.app/exemplo/relatorio.html), com texto fictício.

>>>>>>> Stashed changes
## O que é real, calculado e editorial
| Parte | Origem |
|---|---|
| Sinais dos trechos e dos 1.009 parágrafos | Pré-computados com ClimateBERT no projeto de pesquisa, sobre os textos em inglês. O ClimateBERT não roda na página. |
| Escores e regras acionadas | Motor Mamdani em JavaScript, com a base congelada de 17 regras (`rulebase-locked-v1`). Os três trechos e o mapa são calculados no navegador; a tela dos 1.009 parágrafos usa os escores publicados. |
| Tradução e marca-texto | Editoriais. Não são saída do modelo. |
| Perguntas e protocolo de decisão | Proposta desta demo. O artigo avalia o escore, não o protocolo. |
| Abertura e aquecimento | Frases fictícias. |

Cada escore vale para um trecho, não para a empresa. Não é probabilidade de fraude, parecer ou verificação factual. Um texto específico pode ser falso ou omitir o principal, como discute o caso Volkswagen na própria demo.

## Rodar e testar
```
python -m http.server 8000 --directory docs
node tests/motor.test.mjs
```
O teste confere os 15 casos e os 1.009 parágrafos contra os escores publicados (tolerância de 0,02 ponto) e as regras acionadas. Para comparar com o motor Python original, instale `numpy scipy scikit-fuzzy networkx packaging` e rode `PYTHONPATH=<checkout-original>/src python tests/parity.py`. Para regenerar `docs/data.mjs`: `python tools/sync_data.py <checkout-original>`.

Instrumento: `python tests/test_instrumento.py`, com o pacote instalado. Com `--modelos` e `GREENRISK_REPO=<checkout-original>`, relê os 15 parágrafos publicados com os classificadores. Nesta versão, sinais e escores coincidiram com os publicados (diferença 0,00 no escore).

## Origem e licenças
Método, regras e dados: [GreenRisk, commit 333ad548](https://github.com/idcesares/GreenRisk/tree/333ad54853550c0e83bcb6cb63a02a48004e9809), publicado antes do evento sob Apache 2.0 ([DOI](https://doi.org/10.5281/zenodo.21122389)). Licença em `docs/LICENSE-GreenRisk.txt`. A interface, o jogo e o protocolo foram criados para esta demo. O histórico do projeto original não foi copiado. Os trechos corporativos são citações curtas, com documento indicado, e pertencem aos seus autores. Fontes Bricolage Grotesque e Source Serif 4 sob OFL, licenças em `docs/fonts/`.

Contexto: [Comissão Europeia](https://environment.ec.europa.eu/topics/circular-economy/green-claims_en), [SEC](https://www.sec.gov/newsroom/press-releases/2023-194), [SBTi](https://sciencebasedtargets.org/companies-taking-action/case-studies/orsted), [EPA](https://www.epa.gov/vw/learn-about-volkswagen-violations).
