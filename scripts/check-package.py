"""Check local references, frontmatter presence and dependency-free package invariants."""
from pathlib import Path
import re,json,sys
root=Path(__file__).resolve().parent.parent
errors=[]
skill=(root/'SKILL.md').read_text()
if not skill.startswith('---\n') or not re.search(r'^name: mortgagewebsitebuilder$',skill,re.M):errors.append('invalid frontmatter/name')
if not re.search(r'^description: .+',skill,re.M):errors.append('missing discovery description')
count=0
for path in root.rglob('*.md'):
 count+=1
 for target in re.findall(r'\]\(([^)]+)\)',path.read_text()):
  if '://' in target or target.startswith('#') or '<' in target:continue
  if not (path.parent/target.split('#')[0]).exists():errors.append(f'Unresolved {path.relative_to(root)} -> {target}')
for name in ['sampleloanofficer','sampleteam','samplepersonalbrand']:
 data=json.loads((root/'examples'/f'{name}.json').read_text())
 if data.get('synthetic') is not True:errors.append(name+' is not synthetic')
print(json.dumps({'ok':not errors,'markdownFiles':count,'errors':errors},indent=2))
sys.exit(bool(errors))
