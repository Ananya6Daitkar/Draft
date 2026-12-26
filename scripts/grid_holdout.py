#!/usr/bin/env python3
"""Recompute chronological candidate coverage from locally authorized GRID metadata.
Output contains aggregate counts only. No raw records included."""
import argparse,csv,json,itertools
from collections import Counter,defaultdict
from pathlib import Path
parser=argparse.ArgumentParser(description=__doc__)
parser.add_argument('--data-dir',required=True,type=Path);parser.add_argument('--out',required=True,type=Path)
a=parser.parse_args()
def read(name,n):
    with (a.data_dir/'meta'/name).open(newline='',encoding='utf-8-sig') as f:
        return list(itertools.islice(csv.DictReader(f),n))
def key(r):return (r['series_id'],r['game_id'],r['session'])
games={key(r):r for r in read('games.csv',1799) if r['title']=='lol' and r['finished'].lower()=='true' and r['session_valid'].lower()=='true' and r['started_at']}
groups={}
for r in read('rosters.csv',17999):
    k=key(r)
    if r['title']!='lol' or r['participation_status']!='active' or not r['character_name'] or k not in games:continue
    x=groups.setdefault((*k,r['team_id']),{'team':r['team_id'],'name':r['team_name'],'series':r['series_id'],'time':games[k]['started_at'],'picks':{}})
    x['picks'][r['player_id']]=r['character_name']
records=[x for x in groups.values() if len(x['picks'])==5 and len(set(x['picks'].values()))==5]
def top(rows):
    c=Counter(p for r in rows for p in r['picks'].values())
    return set(k for k,v in sorted(c.items(),key=lambda x:(-x[1],x[0].casefold()))[:12])
results=[]
for team in ['47351','340','47363','53073']:
    t=sorted([r for r in records if r['team']==team],key=lambda r:r['time'])
    if not t:continue
    series=list(dict.fromkeys(r['series'] for r in t));held=set(series[int(len(series)*.8):])
    test=[r for r in t if r['series'] in held];cutoff=test[0]['time']
    train=[r for r in t if r['series'] not in held and r['time']<cutoff]
    league=[r for r in records if r['time']<cutoff and r['series'] not in held]
    picks=[p for r in test for p in r['picks'].values()]
    ttop,ltop=top(train),top(league)
    results.append({'team':t[0]['name'],'trainGames':len(train),'testGames':len(test),'trainSeries':len(set(r['series'] for r in train)),'testSeries':len(held),'testPicks':len(picks),'teamHits':sum(p in ttop for p in picks),'leagueHits':sum(p in ltop for p in picks),'topN':12,'cutoff':cutoff,'baselineTrainTeamGames':len(league)})
a.out.parent.mkdir(parents=True,exist_ok=True);a.out.write_text(json.dumps({'scope':'Bounded chronological series holdout, pick coverage only', 'results':results},indent=2))
print('Aggregate report written:',a.out)
