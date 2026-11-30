# GreenRisk | Triagem climática

Demo interativa em português para comparar divulgações climáticas fictícias. Leva o método original a um fluxo simples: comparar, inspecionar regras e decidir o que investigar. Sem cadastro, armazenamento ou API.

## Rodar
- `python -m http.server 8000 --directory docs` e acesse http://localhost:8000
- `node tests/motor.test.mjs`

## O que roda e o que é ilustrativo
O navegador calcula a camada Mamdani do GreenRisk com entradas sintéticas, escolhidas manualmente para ilustrar o contraste. Esses sinais não são saídas do ClimateBERT. O teste de paridade compara o port com o motor Python da revisão de origem. O resultado é um escore de triagem por trecho: não é probabilidade de fraude, diagnóstico, parecer ou verificação factual. Um texto específico pode conter informação falsa.

## Origem
[GreenRisk, commit 333ad548](https://github.com/idcesares/GreenRisk/tree/333ad54853550c0e83bcb6cb63a02a48004e9809), código publicado antes do evento sob Apache 2.0. O port usa as funções de pertinência e a base congelada de 17 regras como fonte; a interface e as entradas sintéticas foram criadas para esta demo. A licença original está em `docs/LICENSE-GreenRisk.txt`. Não foram importados o histórico, a base de textos ou os modelos do projeto original.

## Publicar
Sirva `docs/` em hospedagem estática. No repositório novo, abra `Settings → Pages → Deploy from a branch → main /docs`. Não copie o histórico do repositório original.

Veja [SUBMISSAO.md](SUBMISSAO.md) para o recorte, o roteiro de vídeo e a lista de publicação.

O vídeo de 32 segundos em `docs/demo.mp4` é um percurso legendado pelos estados reais da interface, sem áudio. Depois de publicar, ele pode ser aberto diretamente na URL da demo seguida de `demo.mp4`.

Para repetir a paridade, instale `numpy scipy scikit-fuzzy networkx packaging` num ambiente Python e execute `PYTHONPATH=<checkout-original>/src python tests/parity.py` na raiz deste repositório.
