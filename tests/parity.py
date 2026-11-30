"""Run with PYTHONPATH pointing to src/ of the pinned GreenRisk checkout."""
import json, random, subprocess
from greenrisk.rule_base import score_paragraph
K=['specificity','commitment','sentiment_asymmetry','netzero']
rng=random.Random(420)
cases=[[.08,.93,.76,.95],[.95,.93,.22,.13],[0,0,0,0],[1,1,1,1]]
cases += [[rng.random() for _ in K] for _ in range(80)]
result=subprocess.run(['node','--input-type=module','-e',"""
import fs from 'node:fs'; import {score} from './docs/engine.mjs';
console.log(JSON.stringify(JSON.parse(fs.readFileSync(0,'utf8')).map(score)));
"""],input=json.dumps(cases),text=True,check=True,capture_output=True)
for inputs, got in zip(cases,json.loads(result.stdout),strict=True):
    exp, tr=score_paragraph(dict(zip(K,inputs,strict=True)))
    assert abs(exp-got['value'])<=.0100001,(inputs,exp,got['value'])
    trace={r['rule']:r['fire'] for r in tr}
    assert trace.keys()=={r['id'] for r in got['trace']}
    assert all(abs(r['fire']-trace[r['id']])<1e-9 for r in got['trace'])
print(f'Paridade com GreenRisk Python: {len(cases)} vetores (até 0,01 ponto); mesmas regras e ativações.')
