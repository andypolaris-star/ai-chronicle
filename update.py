"""Update the cached feed, review a candidate, and build the static site."""
import argparse
from datetime import date, datetime, timedelta, timezone
from pathlib import Path
import json
import os
import re
import sys
from collect import FIELDS, canonical, identity, refresh, safe_link
from pack_site import bundle

ROOT=Path(__file__).resolve().parent
SITE=ROOT/'site'
DATA=ROOT/'data'
BASE='2026-12-15'

def load(name):
    return json.loads((DATA/name).read_text('utf8'))

def write(path, data):
    tmp=path.with_suffix(path.suffix+'.tmp')
    tmp.write_text(data,encoding='utf8',newline='\n')
    tmp.replace(path)

def save(name,data):
    write(DATA/name,json.dumps(data,indent=2,ensure_ascii=False)+'\n')

def validate(rows):
    ids=set()
    for r in rows:
        if r['id'] in ids or not re.fullmatch('[a-zA-Z0-9_-]{1,36}',r['id']):
            raise ValueError('重复或无效的事件编号')
        ids.add(r['id'])
        if not re.fullmatch(r'\d{4}(-\d\d(-\d\d)?)?',r['date']):
            raise ValueError('日期格式错误')
        date.fromisoformat(r['date']+'-01'*(2-r['date'].count('-')))
        if not safe_link(r['url']) or r['field'] not in FIELDS:
            raise ValueError('链接或领域无效 '+r['id'])
        if not all(isinstance(r[k],str) and r[k].strip() for k in ('by','title','summary','source')):
            raise ValueError('事件文字缺失 '+r['id'])
        if not (isinstance(r['rank'],int) and 0<=r['rank']<=10 and isinstance(r['art'],int) and 0<=r['art']<=17):
            raise ValueError('插图或排序值错误 '+r['id'])

def review(history, feed, picks, action, key, title='',summary='',field=''):
    if action=='仅刷新':
        return
    if not re.fullmatch('[0-9a-f]{12}',key):
        raise ValueError('请从前沿动态复制 12 位编号')
    approved=picks['approved']
    hidden=set(picks['hidden'])
    row=next((x for x in feed['items'] if x['id']==key),None)
    if action in ('隐藏动态','撤下或恢复'):
        if not row and key not in approved and key not in hidden:
            raise ValueError('未找到该编号')
        approved.pop(key,None)
        if action=='隐藏动态':
            hidden.add(key)
        else:
            hidden.discard(key)
    elif action in ('普通收录','重大收录'):
        if row is None:
            raise ValueError('候选不在当前动态库中，请刷新后重试')
        if any(canonical(e['url'])==canonical(row['url']) for e in history):
            raise ValueError('此来源已存在于初版时间线中')
        if not field or field=='自动':
            field=row['field'] if row['field'] in FIELDS else '模型'
        if field not in FIELDS or len(title)>40 or len(summary)>600:
            raise ValueError('领域、标题或简介不符合要求')
        if not title and len(row['title'])>40:
            raise ValueError('请为长标题提供 40 字以内的时间线标题')
        if not summary and not row['summary']:
            raise ValueError('此来源未提供摘要，请补充简介')
        approved[key]=dict(id='n'+key,title=title or row['title'],by=row['by'],date=row['date'],
                          field=field,summary=summary or row['summary'],source=row['source']+' · '+row['kind'],
                          url=row['url'],rank=7 if action=='重大收录' else 4,art=FIELDS[field])
        hidden.discard(key)
    else:
        raise ValueError('未知操作')
    picks['hidden']=sorted(hidden)

def script_json(obj):
    # Safe in both an external script and the self-contained offline edition.
    return json.dumps(obj,ensure_ascii=False,separators=(',',':')).replace('<','\\u003c').replace(
        '\u2028','\\u2028').replace('\u2029','\\u2029')

def snapshot(history,feed,picks,now=None):
    """One end-of-day measurement in Beijing time. Never reconstruct old coverage."""
    moment=now or datetime.now(timezone.utc)
    stamp=moment.astimezone(timezone(timedelta(hours=8))).date().isoformat()
    events=history+list(picks['approved'].values())
    point={'day':stamp,'count':len(events),'major':sum(e['rank']>=6 for e in events),
           'sources':len(feed['sources']),'healthy':sum(s['ok'] for s in feed['sources']),
           'sample':sum(e['id'] not in picks['hidden'] for e in feed['items'])}
    ids=set(e['id'] for e in events)
    seen=set(feed.get('seenPublic',[]))
    previous=feed.get('daily',[])
    prior=previous[-1] if previous and previous[-1]['day']==stamp else {'added':0}
    if seen and prior.get('added') is not None:
        point['added']=prior['added']+len(ids-seen)
    feed['seenPublic']=sorted(seen | ids)
    feed['daily']=([p for p in feed.get('daily',[]) if p['day']<stamp]+[point])[-730:]

def compile_data(history,feed,picks):
    if not history:
        raise ValueError('缺少初版历史数据')
    events=history+list(picks['approved'].values())
    validate(events)
    last=max([BASE]+[x['date'] for x in events if len(x['date'])==10])
    if len(set(r['id'] for r in feed['items']))!=len(feed['items']):
        raise ValueError('动态编号重复')
    visible=[]
    for r in feed['items']:
        if not safe_link(r['url']) or r['id']!=identity(r['url']):
            raise ValueError('动态链接无效')
        date.fromisoformat(r['date'])
        if r['id'] not in picks['hidden']:
            visible.append(r)
    for source in feed['sources']:
        if not safe_link(source['url']):
            raise ValueError('来源链接无效')
    for history_rows in feed.get('checks',{}).values():
        for item in history_rows:
            if not safe_link(item['url']):
                raise ValueError('核验来源无效')
            date.fromisoformat(item['date'])
    output={**{k:v for k,v in feed.items() if k!='seenPublic'},'items':visible,'checks':{k:v for k,v in feed.get('checks',{}).items()
             if v and identity(v[-1]['url']) not in picks['hidden']}}
    return ('const cutoff='+script_json(last)+';\nconst records = '+script_json(events)+
            ';\nconst bulletin='+script_json(output)+';\n')

def main():
    arg=argparse.ArgumentParser(description=__doc__)
    arg.add_argument('--fetch',action='store_true',help='读取公开来源并更新缓存')
    arg.add_argument('--review',action='store_true',help='从经授权的 Actions 手动任务读取编辑选项')
    arg.add_argument('--offline',action='store_true',help='同时打包单文件离线版')
    args=arg.parse_args()
    history=load('history.json')
    feed=load('feed.json') if (DATA/'feed.json').exists() else dict(
        checked=None,lastOK=None,sources=[],items=[])
    picks=load('selection.json')
    if args.review:
        def get(key):
            return os.environ.get(key,'').strip()
        review(history,feed,picks,get('REVIEW_ACTION') or '仅刷新',get('NEWS_ID').lower(),
               get('NEWS_TITLE'),get('NEWS_SUMMARY'),get('NEWS_FIELD'))
    if args.fetch:
        feed=refresh(feed)
        if not any(s['ok'] for s in feed['sources']):
            print('所有来源读取失败，沿用之前的快照，检查网络或订阅源。',file=sys.stderr)
            return 1
    if args.fetch or args.review:
        snapshot(history,feed,picks)
    js=compile_data(history,feed,picks)
    write(SITE/'events.js',js)
    if args.offline:
        bundle(SITE,SITE/'offline.html')
    if args.review:
        save('selection.json',picks)
    if args.fetch or args.review:
        save('feed.json',feed)
    print('历史',len(history),'新增收录',len(picks['approved']),'动态缓存',len(feed['items']))
    return 0

if __name__=='__main__':
    sys.exit(main())
