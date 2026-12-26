#!/usr/bin/env python3
"""Local aggregate profile from the official GRID starter metadata. No raw data is copied."""
import argparse, csv, json
from collections import Counter
from pathlib import Path
def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--data-dir',required=True,type=Path)
    parser.add_argument('--team-id',required=True)
    parser.add_argument('--before',help='Exclusive ISO date cutoff e.g. 2026-01-01')
    parser.add_argument('--out',required=True,type=Path)
    a=parser.parse_args()
    with (a.data_dir/'meta/games.csv').open(newline='',encoding='utf-8-sig') as f:
        eligible={(r['series_id'],r['game_id'],r.get('session','1')) for r in csv.DictReader(f) if r.get('title')=='lol' and r.get('session_valid','').lower()=='true' and r.get('finished','').lower()=='true' and (not a.before or r.get('started_at','')<a.before)}
    picks=Counter(); games=set(); name=a.team_id; seen=set()
    with (a.data_dir/'meta/rosters.csv').open(newline='',encoding='utf-8-sig') as f:
        for r in csv.DictReader(f):
            key=(r['series_id'],r['game_id'],r.get('session','1'))
            pid=(key,r.get('player_id'))
            if r.get('title')!='lol' or r.get('team_id')!=a.team_id or key not in eligible or not r.get('character_name') or pid in seen or r.get('participation_status')!='active':continue
            seen.add(pid); games.add(key); picks[r['character_name']]+=1; name=r.get('team_name') or name
    if not picks:raise SystemExit('No completed valid games for the supplied team/cutoff.')
    top=picks.most_common(20);out={'schema':1,'source':'GRID metadata aggregate, locally generated','opponent':name,'team_id':a.team_id,'before':a.before,'games_count':len(games),'targets':[n for n,c in top],'weights':dict(top),'limitations':'Picks only; not ban frequencies, joint probabilities, or role comfort.'}
    a.out.parent.mkdir(parents=True,exist_ok=True);a.out.write_text(json.dumps(out,indent=2),encoding='utf-8');print(f'Wrote aggregate for {name}: {len(games)} games, {len(top)} candidate champions.')
if __name__=='__main__':main()
