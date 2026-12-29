"""Rebuild from the extracted dict/ in https://wordnetcode.princeton.edu/3.0/WordNet-3.0.tar.gz"""
from pathlib import Path
import sys,re,json,collections
src=Path(sys.argv[1])
out=Path('public/lexicon')
out.mkdir(exist_ok=True)
lic=(src/'LICENSE').read_text()
(out/'LICENSE.txt').write_text(lic)
words=collections.defaultdict(list)
for pos in ('noun','verb','adj','adv'):
 for row in (src/'dict'/('data.'+pos)).read_text().splitlines():
  if row.startswith(' '): continue
  fields,gloss=row.split('|',1)
  fields=fields.split()
  names=[re.sub(r'\((?:a|p|ip)\)$','',n.replace('_',' ')) for n in fields[4:4+int(fields[3],16)*2:2]]
  definition=gloss.split('"')[0].strip(' ;')
  if not definition:continue
  examples=re.findall('"([^"]+)"',gloss)
  for name in names:
   key=name.lower()
   if not re.match('[a-z]',key):continue
   words[key].append((int(fields[0]),name,pos,definition,next((e for e in examples if key in e.lower()),''),[n for n in names if n!=name][:4]))
# WordNet index files give the most frequent sense first within each part of speech.
order={}
for pos in ('noun','verb','adj','adv'):
 for row in (src/'dict'/('index.'+pos)).read_text().splitlines():
  if row.startswith(' '):continue
  cols=row.split()
  for rank,num in enumerate(cols[-int(cols[2]):]):order[(cols[0].replace('_',' '),pos,int(num))]=rank
groups=collections.defaultdict(list)
for k,entries in sorted(words.items()):
 entries.sort(key=lambda x:(order.get((k,x[2],x[0]),99),x[1]!=k))
 groups[k[:2] if k[:2].isalpha() and len(k)>1 else k[0]].append([k,entries[0][1],[x[2:] for x in entries]])
for key,rows in groups.items():
 (out/(key+'.json')).write_text(json.dumps(rows,separators=(',',':')))
Path('lexicon.js').write_text('export const wordCount='+str(len(words))+';export const prefixes='+json.dumps(sorted(groups))+';\n')
print(len(words),len(groups))
