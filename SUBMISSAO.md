# Hack Brasil | Material para submissão

**Nome:** GreenRisk | Triagem climática  
**Trilha:** Meio ambiente & economia verde  
**Frase:** Priorize a revisão de alegações climáticas com um escore explicável e regras que qualquer pessoa pode inspecionar.

**Descrição:** Pesquisadores, analistas de sustentabilidade e jornalistas frequentemente precisam escolher quais trechos de relatórios climáticos revisar primeiro. A demo GreenRisk compara dois casos fictícios usando a base de regras publicada pelo projeto de pesquisa. Ela mostra os sinais, o escore e as regras que o produziram, e permite testar como uma mudança na especificidade afeta a pontuação. Os sinais da demo são sintéticos; o ClimateBERT não está em execução. O resultado organiza a revisão humana e não verifica fatos nem conclui que houve greenwashing.

## Roteiro para vídeo (cerca de 75 segundos)
1. **0:00–0:15:** “Ler um relatório inteiro é uma coisa. Saber que alegações checar primeiro é outra. O GreenRisk é um instrumento de triagem que mostra o motivo de cada pontuação.”
2. **0:15–0:35:** Na página, mostre os dois trechos fictícios. Abra as regras de **Promessa vaga**. “O compromisso é forte, mas o texto não diz prazo ou escopo. Veja a regra S3 e os sinais que a acionaram.”
3. **0:35–0:55:** Mova o controle de especificidade. “Ao variar um sinal, o escore e as regras mudam na hora. Aqui os sinais são sintéticos e a inferência Mamdani roda no navegador. Não estamos reclassificando o texto.”
4. **0:55–1:15:** Abra **Meta com referência**. “A pontuação é menor; a referência ainda precisa ser conferida. O escore sugere onde investigar, não prova fraude.”

## Envio por Isaac
- [ ] Novo repositório público, sem fork ou histórico copiado. Commit inicial atribui a origem da base de regras. Por exemplo: `feat: demo de triagem climática (base: https://github.com/idcesares/GreenRisk)`.
- [ ] GitHub Pages em **Settings → Pages → Deploy from a branch → main /docs**. Abra a URL da demo sem login e confira os dois casos e o controle.
- [ ] Use `demo.mp4` na URL do GitHub Pages (32 segundos, legendado), ou grave o roteiro acima. O vídeo precisa abrir sem login.
- [ ] Enviar no [painel do Hack Brasil](https://hackbrasil.com/painel) somente depois de conferir os links e aceitar o regulamento. Prazo indicado: 30/11 às 23h59, Brasília.
