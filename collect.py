"""Fetch public feeds. No API keys or third-party packages. Python 3.10+."""
from concurrent.futures import ThreadPoolExecutor
from dataclasses import dataclass
from datetime import date, datetime, timedelta, timezone
from email.utils import parsedate_to_datetime
import hashlib
import gzip
import io
import html
import json
import re
import time
from urllib.parse import urljoin, urlsplit, urlunsplit
from urllib.request import Request, HTTPRedirectHandler, build_opener
from xml.etree import ElementTree as ET

UTC = timezone.utc
MAX_BYTES = 10_000_000
DAYS = 60
# Limit per channel so a single busy feed cannot evict all the others.
@dataclass(frozen=True)
class Source:
    key: str
    name: str
    url: str
    fmt: str = 'rss'
    quota: int = 45

SOURCES = [
    Source('openai', 'OpenAI', 'https://openai.com/news/rss.xml'),
    Source('anthropic', 'Anthropic', 'https://www.anthropic.com/news', 'anthropic'),
    Source('research', 'Anthropic 研究', 'https://www.anthropic.com/research', 'anthropic'),
    Source('deepmind', 'Google DeepMind', 'https://deepmind.google/blog/rss.xml'),
    Source('google', 'Google AI', 'https://blog.google/technology/ai/rss/'),
    Source('gemini', 'Gemini', 'https://blog.google/innovation-and-ai/models-and-research/gemini-models/rss/'),
    Source('deepseek', 'DeepSeek', 'https://api-docs.deepseek.com/updates/', 'deepseek'),
    Source('hf', 'Hugging Face', 'https://huggingface.co/blog/feed.xml'),
    *[Source(author, name, 'https://huggingface.co/api/models?author=' + author +
             '&sort=createdAt&limit=10', 'models', 16)
      for author,name in [('Qwen','通义千问'),('moonshotai','Kimi'),('zai-org','智谱')]],
    *[Source(author, name, 'https://huggingface.co/api/models?author='+author+
             '&sort=createdAt&limit=10','models',16)
      for author,name in [('tencent','腾讯混元'),('MiniMaxAI','MiniMax')]],
    Source('oa-math','OpenAI Math','https://github.com/openai/math/commits/main.atom','atom',20),
    Source('formal','DeepMind · Formal Conjectures','https://github.com/google-deepmind/formal-conjectures/commits/main.atom','atom',10),
    Source('codex','OpenAI Codex','https://github.com/openai/codex/releases.atom','atom',6),
    Source('cc','Claude Code','https://github.com/anthropics/claude-code/releases.atom','atom',8),
    *[Source('mit-'+slug,'MIT · '+label,'https://math.mit.edu/~drew/'+slug+'/','verify',1)
      for slug,label in [('full-bsd','完整 BSD'),('openai-bsd','BSD 等六项'),('gln','朗兰兹互反律'),
                         ('erh','扩展黎曼猜想'),('abc-lean','ABC 证明改写'),('beal','比尔猜想')]],
    Source('mit-index','MIT · 核验目录','https://math.mit.edu/~drew/','index',12),
    Source('nature','Nature','https://www.nature.com/nature.rss','journal',12),
    Source('nmi','Nature Machine Intelligence','https://www.nature.com/natmachintell.rss','journal',12),
    Source('science','Science','https://www.science.org/action/showFeed?type=etoc&feed=rss&jc=science','journal',12),
    *[Source(code, 'arXiv · '+label, 'https://rss.arxiv.org/rss/'+code,'arxiv',21)
      for code,label in [('math.NT','数论'),('math.AP','偏微分方程'),('physics.comp-ph','计算物理'),('quant-ph','量子物理')]],
    Source('papers', 'arXiv · AI', 'https://rss.arxiv.org/rss/cs.AI', 'arxiv', 90)
]
FIELDS = {'理论':0,'模型':7,'多模态':12,'数学':9,'科学':16,'编程':3,'机器人':10}
RULES = [
    ('数学',r'\b(?:math(?:ematics|ematical)?|theorem\w*|proofs?|formalization|lean 4|conjecture\w*|olympiad|ramsey|zeta|geometry)\b|数学|定理|猜想'),
    ('机器人',r'\b(?:robot\w*|embodied|physical ai|humanoid\w*|dexterous|manipulation|autonomous driving)\b|机器人|具身'),
    ('科学',r'\b(?:science|scientific|physics|physicists?|quantum|cosmo\w*|astrono\w*|dark matter|particle\w*|weather|climate|materials?|fusion|protein\w*|chemistr\w*|molecul\w*|biolog\w*|health\w*|medic\w*|solar|energy|cancer|brain|biomedic\w*|alphafold\w*)\b|科学|物理'),
    ('多模态',r'\b(?:image\w*|audio|voice|spee(ch|king)|music|video\w*|multimodal|visual|vision|3d|lyria|veo|tts|nano banana|gemini live)\b|多模态|视频|图像'),
    ('编程',r'\b(?:coding|codex|code|programming|software|debug\w*|compiler\w*|github|developer\w*|agentic engineering)\b|编程'),
    ('理论',r'\b(?:theory|theoretical|alignment|aligning|oversight|self.improvement|interpretability|scaling laws?|optimization|reasoning|reinforcement learning)\b|理论'),
]
def classify(title, summary='', paper=False):
    for text in (title, summary[:230]):
        for field,pattern in RULES:
            if re.search(pattern, text, re.I):
                return field
        if re.search(r'\b(?:gpt|llm|claude|gemini|qwen|deepseek|kimi|glm|models?)\b',text,re.I):
            return '模型'
    return '理论' if paper else '综合'

def topic(title, paper, model, field):
    if paper:
        return '预印本'
    if model:
        return '模型仓库'
    if (re.search(r'(?i)\b(introducing|unveil\w*|releasing|launch\w*|announcing|update|now available|new)\b', title)
        and re.search(r'(?i)\b(GPT|Claude|Gemini|DeepSeek|Qwen|Lyria|Veo|Gemma|models?|Sora|AlphaFold|Kimi|GLM)\b',title)
        and not re.search(r'\b(?:API|adapters|services|conjectures)\b',title,re.I)):
        return '模型更新'
    return '机构发布'

def clean(raw):
    value = html.unescape(re.sub(r'<[^>]+>', ' ', raw or ''))
    return ' '.join(re.sub(r'[\x00-\x08\x0b-\x1f\x7f\u200b\u202a-\u202e\u2066-\u2069]', '', value).split())

def brief(text):
    text = clean(text)
    part = ' '.join(text.split()[:34])[:230]
    return part.rstrip(' ,.;')+'…' if len(part)<len(text) else text

def safe_link(url):
    if not isinstance(url,str) or len(url)>1500 or re.search(r'[\x00-\x20\\]',url):
        return False
    try:
        parsed=urlsplit(url)
        return bool(parsed.scheme=='https' and parsed.hostname and not parsed.username
                    and parsed.password is None and parsed.port in (None,443))
    except ValueError:
        return False

def canonical(url):
    p = urlsplit(url)
    # Article paths identify these sources. DeepSeek uses one section per date.
    anchor = p.fragment if p.hostname=='api-docs.deepseek.com' and p.fragment.startswith('date-') else ''
    path = p.path.rstrip('/')
    if p.hostname=='arxiv.org':
        path = re.sub(r'v\d+$','',path)
    return urlunsplit(('https',p.hostname.removeprefix('www.'),path,'',anchor))

def identity(url):
    return hashlib.sha256(canonical(url).encode()).hexdigest()[:12]

def date_string(s):
    s=clean(s)
    if re.match(r'^\d{4}-\d\d-\d\d',s):
        return date.fromisoformat(s[:10]).isoformat()
    if re.fullmatch(r'[A-Za-z]{3,9} \d{1,2}, \d{4}',s):
        month,d,y=s.replace(',','').split()
        m='Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split().index(month[:3])+1
        return date(int(y),m,int(d)).isoformat()
    return parsedate_to_datetime(s).date().isoformat()

def xml_entries(s, body):
    if b'<!DOCTYPE' in body.upper() or b'<!ENTITY' in body.upper():
        raise ValueError('拒绝 XML 文档类型声明')
    root=ET.fromstring(body)
    channel=root.find('channel')
    if channel is None:
        raise ValueError('订阅源格式发生变化')
    for item in channel.findall('item'):
        title=item.findtext('title','')
        url=item.findtext('link','')
        raw=item.findtext('description','')
        by=s.name
        if s.fmt=='arxiv':
            if re.search(r'Announce Type:\s*(?:replace|withdraw)',raw,re.I):
                continue
            raw=raw.partition('Abstract:')[2] or raw
            by=item.findtext('{http://purl.org/dc/elements/1.1/}creator') or s.name
            if ',' in by:
                by=by.split(',')[0]+' 等'
        yield title,url,item.findtext('pubDate',''),raw,by

def anthropic_entries(s, markup):
    # Featured articles and compact rows use different nesting.
    for match in re.finditer(r'<(article|li)\b([^>]*)>(.*?)</\1>',markup,re.S|re.I):
        kind,attrs,card=match.groups()
        if kind=='li' and 'data-listing-row' not in attrs and '<time' not in card:
            continue
        stamp=re.search(r'<time\b[^>]*>([^<]+)</time>',card)
        title=re.search(r'<h[23]\b[^>]*>(.*?)</h[23]>',card,re.S)
        if not stamp or not title:
            continue
        links=re.findall(r'<a\b[^>]*\bhref="([^"]+)"',card[:title.end()])
        if not links:
            continue
        note=re.search(r'<p\b[^>]*>(.*?)</p>',card[title.end():],re.S)
        yield title[1],urljoin(s.url,html.unescape(links[-1])),stamp[1],note[1] if note else '',s.name

def deepseek_entries(s, markup):
    entries=re.split(r'<h2\b[^>]*id="date-(\d{4}-\d\d-\d\d)"[^>]*>',markup)
    for day,section in zip(entries[1::2],entries[2::2]):
        title=re.search(r'<h3\b[^>]*>(.*?)</h3>',section,re.S)
        note=re.search(r'<p\b[^>]*>(.*?)</p>',section,re.S)
        yield (title[1] if title else 'DeepSeek 更新', s.url+'#date-'+day,
               day,note[1] if note else '',s.name)

def model_entries(s,body):
    for model in json.loads(body):
        name=model.get('id','')
        if not name.startswith(s.key+'/') or model.get('private'):
            continue
        if re.search(r'-(?:fp8|awq|gguf|gptq|int[48])(?:-|$)',name,re.I):
            continue
        tag=model.get('pipeline_tag','')
        task={'text-generation':'文本生成','image-text-to-text':'图文理解',
              'image-to-text':'图像理解','text-to-image':'图像生成','automatic-speech-recognition':'语音识别'}.get(tag,tag)
        note=s.name+' 的 Hugging Face 仓库建档。'+('任务类型为 '+task+'。' if task else '')+'日期取仓库创建日，正式发布日期请核对模型卡。'
        yield name.split('/',1)[1],'https://huggingface.co/'+name,model.get('createdAt'),note,s.name


# These feeds are parsed as data. Never follow URLs found inside a document.
CROSS_AI = re.compile(r'\b(?:AI|LLMs?|GPT[-\d\w]*|Claude|Gemini|DeepSeek|Lean(?:4)?|machine learning|artificial intelligence|large language models?|foundation models?|neural networks?|deep learning|reinforcement learning|agentic|automated theorem proving|formal proofs?|transformers?|OpenAI|AlphaFold|DeepMind|chatgpt)\b', re.I)

def atom_entries(s,body):
    root=ET.fromstring(body)
    entries=[]
    for e in root.findall('{*}entry'):
        link=e.find('{*}link')
        if link is None:
            continue
        url=link.get('href','')
        if not url.startswith(s.url.split('/commits/')[0].split('/releases.atom')[0]+'/'):
            continue
        title=clean(e.findtext('{*}title',''))
        raw=clean(e.findtext('{*}content',''))
        stamp=e.findtext('{*}updated','')
        if s.key=='oa-math':
            match=re.match(r'Merge pull request #(\d+)\b',title)
            if match:
                url='https://github.com/openai/math/pull/'+match[1]
                title=raw.removeprefix(title).strip() or title
            subject=title
            note='数学研究仓库更新。手稿、Lean 证明和独立核验需分开查看。'
            if url.endswith('/pull/12'):
                note='12 月 31 日批次，涉及无外力三维纳维–斯托克斯方程、宇宙监督、大黎曼猜想等。北京时间 1 月 1 日合入。手稿中的主张仍需核查。'
            if match and 'manuscripts and lean formalizations' in title.lower():
                title='OpenAI Math · 新增数学手稿与 Lean 形式化材料 #'+match[1]
                row=(title,url,stamp,note,s.name)
                entries.append((row,subject,True))
                continue
            note=note if match else brief(raw) or note
        else:
            match=None
            if s.key!='formal':
                title=s.name+' '+title
            note=raw
        entries.append(((title,url,stamp,note,s.name),title,bool(match)))
    # A merge and its underlying commit usually share the same subject.
    merged={clean(subject).rstrip('…').strip().lower()[:48] for _,subject,is_merge in entries if is_merge}
    for row,subject,is_merge in entries:
        sig=clean(subject).rstrip('…').strip().lower()[:48]
        if not is_merge and len(sig)>16 and sig in merged:
            continue
        yield row

def journal_entries(s,body):
    for e in ET.fromstring(body).findall('.//{*}item'):
        note=e.findtext('{*}description') or e.findtext('{*}encoded','')
        note=re.sub(r'^.*?(?:doi:\S+|Published online: [^;]+;)', '',clean(note))
        yield e.findtext('{*}title'),e.findtext('{*}link'),e.findtext('{*}date'),note,s.name

def check_entry(s,body):
    plain=clean(body.decode('utf-8'))
    m=re.search(r'Page last updated (\d{4}-\d\d-\d\d) (\d\d:\d\d) UTC\.\s*(.{1,265})',plain,re.I)
    if not m:
        raise ValueError('缺少核验页时间戳')
    note=m[3].split('. ')[0]
    detail=note+'。仅指页面所列形式化命题。'
    num=re.match(r'All (\d+) checks passed',note,re.I)
    partial=re.match(r'(\d+) of (\d+) checks passed',note,re.I)
    if num:
        detail=num[1]+' 项形式化检查全部通过。'
        if 'patch' in note.lower():
            detail+='部分检查使用了补丁，适用范围见原文。'
    elif partial:
        unknown=re.search(r'(\d+) gave no verdict',note,re.I)
        detail=f'{partial[2]} 项检查中有 {partial[1]} 项通过。'
        if unknown:
            detail+=unknown[1]+' 项未给出结论。'
    elif note.startswith('All checks have finished'):
        detail='检查已结束，逐项结果请查看核验页。'
    return s.name+' · 核验页更新',s.url,m[1],m[2]+' UTC · '+detail,s.name

def index_entries(s,body):
    # Discover newly listed projects even before a dedicated monitor is added.
    text=body.decode('utf8')
    for line in re.split(r'<br\s*/?>',text,flags=re.I):
        if not re.search(r'Verification of (?:the )?Lean proofs?',line,re.I):
            continue
        stamp=re.search(r'\(([A-Z][a-z]+ \d{1,2}, \d{4})',line)
        if not stamp:
            continue
        for slug,title in re.findall(r'href="([a-z0-9-]+)/?"[^>]*>(.*?)</a>',line,re.S):
            yield '核验目录 · '+clean(title),s.url+slug+'/',stamp[1],'目录列出检查项目。进度以对应原页为准。',s.name

def parse(s,body,today):
    # Some CDN edges gzip RSS even when the request preferred identity.
    if body.startswith(b'\x1f\x8b'):
        with gzip.GzipFile(fileobj=io.BytesIO(body)) as source:
            body=source.read(MAX_BYTES+1)
        if len(body)>MAX_BYTES:
            raise ValueError('展开后超出体积限制')
    if s.fmt in ('rss','arxiv','journal','atom') and (b'<!DOCTYPE' in body.upper() or b'<!ENTITY' in body.upper()):
        raise ValueError('拒绝 XML 文档类型声明')
    if s.fmt=='verify':
        entries=[check_entry(s,body)]
    elif s.fmt=='index':
        entries=index_entries(s,body)
    elif s.fmt=='atom':
        entries=atom_entries(s,body)
    elif s.fmt=='journal':
        entries=journal_entries(s,body)
    elif s.fmt in ('rss','arxiv'):
        entries=xml_entries(s,body)
    elif s.fmt=='models':
        entries=model_entries(s,body)
    else:
        parser=anthropic_entries if s.fmt=='anthropic' else deepseek_entries
        entries=parser(s,body.decode('utf-8'))
    valid,rows=0,[]
    hosts={urlsplit(s.url).hostname.removeprefix('www.')}
    if s.fmt=='arxiv':
        hosts.add('arxiv.org')
    if s.key=='deepmind':
        hosts.add('blog.google')
    for title,url,stamp,note,by in entries:
        url=(url or '').strip()
        if not safe_link(url) or urlsplit(url).hostname.removeprefix('www.') not in hosts:
            continue
        title=clean(title)[:240]
        if not title:
            continue
        try:
            day=date_string(stamp)
        except (ValueError,TypeError,OverflowError):
            continue
        valid+=1
        if s.fmt!='verify' and not (today-timedelta(days=DAYS)<=date.fromisoformat(day)<=today):
            continue
        cross=s.fmt in ('arxiv','journal') and s.key not in ('papers','nmi')
        if cross and not CROSS_AI.search(title+' '+clean(note)):
            continue
        note=brief(note)
        paper=s.fmt=='arxiv'
        field=classify(title,note,paper)
        if s.fmt=='models' and field=='综合':
            field='模型'
        kind=topic(title,paper,s.fmt=='models',field)
        if s.fmt=='journal':
            kind='期刊动态'
        if s.fmt=='atom':
            kind='研究仓库' if s.key in ('oa-math','formal') else '工具版本'
            field='数学' if kind=='研究仓库' else '编程'
        if s.fmt in ('verify','index'):
            kind='独立核验'
            field='数学'
        if s.key in ('math.NT','math.AP'):
            field='数学'
        elif s.key in ('physics.comp-ph','quant-ph'):
            field='科学'
        if not cross and paper and field in ('理论','模型') and not re.search(
            r'foundation models?|frontier|reasoning|large language|llms?|agents?|self.improv',title,re.I):
            continue
        rows.append(dict(id=identity(url),date=day,field=field,title=title,by=clean(by)[:78] or s.name,
                         url=url,summary=note,channel=s.key,source=s.name,kind=kind))
    if not valid:
        raise ValueError('未识别到带日期和安全链接的条目')
    if s.fmt=='arxiv':
        # Keep a balanced daily sample. RSS covers announcements, not all submissions.
        groups={}
        for item in rows:
            groups.setdefault(item['field'],[]).append(item)
        rows=[group[i] for i in range(3) for group in groups.values() if i<len(group)]
    return rows[:s.quota]

class SameOriginRedirect(HTTPRedirectHandler):
    def redirect_request(self,req,fp,code,msg,headers,newurl):
        if not safe_link(newurl) or urlsplit(req.full_url).hostname!=urlsplit(newurl).hostname:
            raise ValueError('拒绝跨站重定向')
        return super().redirect_request(req,fp,code,msg,headers,newurl)

def fetch(s):
    req=Request(s.url,headers={'User-Agent':'AI-Chronicle/1.0 (+https://github.com/andypolaris-star/ai-chronicle)',
                               'Accept-Encoding':'identity'})
    with build_opener(SameOriginRedirect()).open(req,timeout=22) as response:
        body=response.read(MAX_BYTES+1)
        if len(body)>MAX_BYTES:
            raise ValueError('来源体积超限')
        return body

def merge(rows,sources=SOURCES):
    seen,labels,out,counts=set(),set(),[],{}
    caps={s.key:s.quota for s in sources}
    for row in sorted(rows,key=lambda r:(r['date'],r['channel']=='oa-math',r['kind']=='独立核验'),reverse=True):
        label=re.sub(r'[\W_]+','',row['title'].casefold().replace('&',' and '))
        key=row['channel']
        if row['id'] in seen or (len(label)>8 and label in labels) or counts.get(key,0)>=caps.get(key,0):
            continue
        out.append(row)
        seen.add(row['id'])
        labels.add(label)
        counts[key]=counts.get(key,0)+1
    return out

def refresh(old,sources=SOURCES,request=fetch,now=None,retries=1):
    now=now or datetime.now(UTC)
    today=now.date()
    prior={r['id']:r for r in old.get('items',[])}
    stamp=now.isoformat(timespec='seconds')
    last={status['key']:status for status in old.get('sources',[])}
    def read(s):
        for attempt in range(retries+1):
            try:
                return parse(s,request(s),today),None
            except Exception as exc:
                error=type(exc).__name__+(' '+str(exc.code) if hasattr(exc,'code') else '')
                if attempt<retries:
                    time.sleep(2)
        return [],error
    new,states,failed=[],[],set()
    with ThreadPoolExecutor(max_workers=4) as pool:
        for s,(rows,error) in zip(sources,pool.map(read,sources)):
            if error:
                failed.add(s.key)
            print(s.name, '失败 '+error if error else str(len(rows))+' 条',flush=True)
            prev=last.get(s.key,{})
            # Observation time, publication date and transport success are distinct.
            changed=any(any(prior.get(r['id'],{}).get(k)!=r[k] for k in ('title','summary','date')) for r in rows)
            latest=max((r['date'] for r in rows),default=None)
            states.append(dict(key=s.key,name=s.name,url=s.url,ok=not error,
                          lastOK=prev.get('lastOK') if error else stamp,error=error,
                          latest=prev.get('latest') if error else latest,
                          changed=stamp if changed else prev.get('changed'),
                          matches=None if error else len(rows)))
            new.extend(rows)
    # Never expire failed channels while their most recent data cannot be checked.
    floor=(today-timedelta(days=DAYS)).isoformat()
    cached=[r for r in old.get('items',[]) if r['date']>=floor or r['channel'] in failed]
    # A dated listing must not replace a monitoring page when that page times out.
    watched={canonical(s.url) for s in sources if s.fmt=='verify'}
    new=[r for r in new if r['channel']!='mit-index' or canonical(r['url']) not in watched]
    items=merge(new+cached,sources)
    if not items and old.get('items'):
        items=old['items']
    print('去重后保留',len(items),'条，成功读取',len(states)-len(failed),'/',len(states))
    checks={k:list(v) for k,v in old.get('checks',{}).items()}
    for r in items:
        if r['channel'].startswith('mit-') and r['channel']!='mit-index':
            history=checks.setdefault(r['channel'],[])
            if not history or (r['date'],r['summary'])!=(history[-1]['date'],history[-1]['summary']):
                history.append({k:r[k] for k in ('date','summary','url')})
                del history[:-36]
    return dict(checks=checks,daily=old.get('daily',[]),seenPublic=old.get('seenPublic',[]),checked=stamp,lastOK=stamp if len(failed)<len(states) else old.get('lastOK'),
                sources=states,items=items)
