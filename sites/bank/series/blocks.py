from listen import *
def blocks(part,titles,intro,start,end,raw):
 bank=[]
 for section in raw.strip().split('\n\n'):
  labels,frames,*cases=section.split('\n')
  rows=[]
  for case in cases:
   line,right,w1,w2,reason=case.split(';')
   rows.append('~'.join([right,line,reason,w1,w2]))
  bank.append(item(labels,frames,'\n'.join(rows)))
 assert len(bank)==10
 put(part,bank,words(titles),intro,start,end)
