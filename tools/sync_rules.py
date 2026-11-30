"""Extract the original rules without importing model dependencies."""
import ast,json,sys,pathlib
src=pathlib.Path(sys.argv[1])/'src/greenrisk'
tree=ast.parse((src/'rule_base.py').read_text())
rules=next(ast.literal_eval(n.value) for n in tree.body if isinstance(n,ast.Assign) and any(isinstance(t,ast.Name) and t.id=='RULES' for t in n.targets))
pathlib.Path('docs/rules.mjs').write_text('// Derived from GreenRisk 333ad548, Apache-2.0. See LICENSE-GreenRisk.txt.\nexport default '+json.dumps(rules,indent=2)+';\n')
