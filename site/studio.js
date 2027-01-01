'use strict';
// All editorial links are explicit. A matching keyword or a nearby date never establishes causation.
const trails={
 bsd:{name:'BSD 猜想',tag:'数论',summary:'从有理数域上的秩，到数域上的完整公式。把研究范围与核验结果分开看。',parts:[
  ['有理数域 · 椭圆曲线的秩','mit-openai-bsd',[['提出主张','n3415dcbdd40b'],['相关手稿','naaec4b61dbd2'],['独立检查','n87112fd1dbe1'],['机构回应','nea80d2ded48c']]],
  ['数域 · 阿贝尔簇的完整公式','mit-full-bsd',[['证明稿与 Lean','n6974b0c729ac'],['分项复核','n6b8f094ba44b'],['批次复核','n068b0139fa7d']]],
  ['整体函数域 · 另一种情形','',[['证明稿','n6011e1f29a55']]]]},
 rh:{name:'黎曼猜想',tag:'数论',summary:'不同 L 函数对应不同命题，不能用一组检查替代另一组。',parts:[
  ['经典与扩展形式','mit-erh',[['手稿与 Lean','m11'],['机构回应','nea80d2ded48c'],['复核重现','n78abf4bc5cc3']]],
  ['椭圆曲线与对称幂','mit-openai-bsd',[['证明稿','n3b06951999e3'],['批次检查','n87112fd1dbe1'],['椭圆曲线复核','ne2856246bea6']]],
  ['大黎曼猜想 · 相关手稿','oa-math',[]]]},
 gln:{name:'朗兰兹互反律',tag:'数论',summary:'匿名项目与 OpenAI 采用不同来源和证明材料，分别展示。匿名项目的 AI 参与情况未确认。',parts:[
  ['匿名 GLₙ 项目','mit-gln',[['形式化主张','n03065ba63c12'],['早期检查','n2a3b41db617b']]],
  ['OpenAI · 算术张量曲线','oa-math',[]]]},
 ns:{name:'纳维–斯托克斯方程',tag:'分析',summary:'有外力和无外力是不同的数学问题。发布证明稿、检查代码和数学界认可是三件事。',parts:[
  ['平滑外力作用下','',[['证明稿与 Lean','m3']]],
  ['无外力三维情形','oa-math',[]]]},
 beal:{name:'比尔猜想',tag:'数论',summary:'对照公开的数学手稿与另一条路线的 Lean 证明。',parts:[
  ['比尔猜想与相关命题','mit-beal',[['证明稿与 Lean','m12']]]]},
 abc:{name:'ABC 猜想',tag:'数论',summary:'聚焦精简改写及其对应的形式化命题。',parts:[
  ['精简版','mit-abc-lean',[['改写与复核','nb7c9a827db4f']]]]},
 corpus:{name:'OpenAI 数学手稿',tag:'研究记录',summary:'批量发布、修订和撤回分列。点击仓库记录可查阅原始变更。',parts:[
  ['公开与修订','',[['首批手稿','m4'],['部分撤回','m5']]],
  ['近期仓库变更','oa-all',[]]]},
 protein:{name:'蛋白质结构预测',tag:'生命科学',summary:'从结构预测到分子相互作用，再到特定蛋白家族的应用。奖项只对应获奖所述的工作。',parts:[
  ['预测、拓展与应用','',[['公开研究','a50'],['扩展范围','a74'],['诺贝尔奖','a83'],['应用','c8']]]]},
 imo:{name:'数学竞赛与研究',tag:'数学推理',summary:'不同年份的试题和评测条件有差异，分数线和科研成果分别记录。',parts:[
  ['几何与竞赛','',[['专用系统','a70'],['银牌分数线','a79'],['金牌分数线','g2']]],
  ['开放问题','',[['研究评估','m0']]]]},
 conjectures:{name:'科学假设与实验',tag:'科研协作',summary:'两家机构分别公开假设、推出资助。这里只做主题对照，未见这笔资助用于这些假设的依据。',parts:[
  ['Anthropic','',[['提出假设','ndba874626752']]],['Google.org','',[['验证资助','nfca379319676']]]]}
};
// Each node encodes [id, column, row, short headline]. Rows are layout lanes only.
const routes={
 language:['语言模型的分岔','一项架构怎样走向多条路线',[
 ['a33',0,1,'序列到序列'],['a38',1,1,'Transformer'],['a42',2,0,'初代 GPT'],['a43',2,2,'BERT'],['a47',3,0,'GPT-3'],['a58',4,0,'ChatGPT'],['a61',3,2,'LLaMA'],['a68',4,2,'Gemini 1.0'],['a73',4,1,'Claude 3']],
 [[0,1,1],[1,2,0],[1,3,0],[2,4,0],[4,5,1],[1,6,0],[1,7,1],[1,8,1]]],
 foundations:['从人工神经元到对话模型','从早期神经网络回看现代语言模型',[
 ['a0',0,1,'人工神经元'],['a17',1,0,'反向传播'],['a27',2,0,'深层网络'],['a33',3,1,'序列到序列'],['a38',4,1,'Transformer'],['a42',5,0,'初代 GPT'],['a43',5,2,'BERT'],['a58',6,0,'ChatGPT'],['a68',6,1,'Gemini 1.0'],['a73',6,2,'Claude 3']],
 [[0,1,1],[1,2,1],[2,3,1],[3,4,1],[4,5,0],[4,6,0],[5,7,1],[4,8,1],[4,9,1]]],
 china:['国产模型的三条路线','对照 DeepSeek、通义千问与 Kimi 的迭代',[
 ['a80',0,1,'Qwen2.5'],['b4',2,1,'Qwen3'],['b18',3,1,'长流程编程'],['n69748ed58227',4,1,'Qwen4 适配器'],
 ['a86',0,0,'DeepSeek-V3'],['b0',1,0,'DeepSeek-R1'],['g3',2,0,'DeepSeekMath'],['b17',3,0,'DeepSeek V4'],['c11',4,0,'V4.1 Flash'],
 ['b7',1,2,'Kimi K2'],['b13',2,2,'Kimi K2.5'],['b20',3,2,'Kimi K3'],['n5323892b2291',4,2,'K3.2 Flash']],
 [[0,1,0],[1,2,1],[2,3,1],[4,5,0],[5,6,1],[6,7,1],[7,8,0],[9,10,0],[10,11,0],[11,12,0],[0,9,1],[4,1,1]]],
 neural:['神经网络的复兴','从神经元到大规模视觉识别',[
 ['a0',0,1,'人工神经元'],['a7',1,1,'感知机'],['a12',2,0,'感知机的边界'],['a17',2,2,'反向传播'],['a21',3,2,'手写邮编'],['a28',3,0,'ImageNet'],['a30',4,1,'AlexNet'],['a36',5,1,'ResNet']],
 [[0,1,1],[1,2,2],[1,3,1],[3,4,0],[3,6,0],[5,6,2],[6,7,1]]],
 games:['从博弈到自我对弈','棋盘如何成为学习算法的试验场',[
 ['a19',0,1,'时间差分'],['a22',1,0,'TD-Gammon'],['a20',1,2,'Q 学习'],['a25',2,0,'深蓝'],['a35',2,2,'DQN'],['a37',3,1,'AlphaGo'],['a40',4,1,'AlphaGo Zero'],['a41',5,1,'AlphaZero'],['a46',6,1,'MuZero']],
 [[0,1,0],[0,2,1],[1,3,1],[2,4,0],[3,5,1],[4,5,1],[5,6,0],[6,7,0],[7,8,0]]],
 science:['AI 与生命科学','从蛋白质结构到生物分子与基因组',[
 ['a50',0,1,'AlphaFold 2'],['a74',1,0,'AlphaFold 3'],['a83',1,2,'诺贝尔化学奖'],['b6',2,2,'AlphaGenome'],['c8',2,0,'AlphaFold Kinome']],
 [[0,1,0],[0,2,2],[0,3,1],[1,4,1]]],
 worlds:['生成与世界模拟','图像、视频和可以交互的世界',[
 ['a48',0,1,'扩散模型'],['a51',1,0,'DALL·E'],['a56',1,2,'Stable Diffusion'],['a71',2,1,'Sora'],['b11',3,0,'Sora 2'],['b8',3,2,'Genie 3'],['c0',4,2,'Genie 4'],['nb9e747c7eb9f',4,0,'Martel']],
 [[0,1,1],[0,2,0],[2,3,1],[1,3,1],[3,4,0],[3,5,1],[5,6,0],[4,7,1]]],
 olympiad:['数学推理','专用证明系统与通用推理模型',[
 ['a70',0,1,'AlphaGeometry'],['a79',1,1,'奥数银牌线'],['a81',2,0,'OpenAI o1'],['g2',2,2,'奥数金牌线'],['g3',3,0,'DeepSeekMath'],['m0',3,2,'开放问题'],['m1',4,1,'单位距离反例']],
 [[0,1,0],[1,2,1],[1,3,1],[2,4,1],[3,5,0],[4,6,1],[5,6,1]]],
 code:['从写代码到操作电脑','编程助手与操作型智能体',[
 ['a53',0,1,'Codex'],['a84',1,2,'Claude 操作电脑'],['b5',1,0,'云端 Codex'],['b1',2,2,'Claude Code'],['b16',2,0,'GPT-5.4'],['b14',3,2,'Claude 团队协作'],['ndb0dc8bb8f48',3,0,'Skydive'],['n88f5bfc0a828',4,1,'人类监督研究']],
 [[0,1,1],[0,2,1],[1,3,1],[2,4,1],[3,5,0],[4,6,1],[5,7,1],[6,7,1]]],
 robot:['机器人的感知和行动','机器人如何从视觉走向真实操作',[
 ['a49',0,1,'视觉 Transformer'],['a66',1,1,'RT-2'],['b2',2,1,'Gemini 机器人'],['b21',3,0,'多机协作'],['c3',3,2,'解开蝴蝶结'],['nb0322f4778df',4,2,'仿真到真机'],['nd9b691018809',4,0,'人形机器人'],['n9332ddf924d1',5,1,'离线规划']],
 [[0,1,1],[1,2,1],[2,3,1],[2,4,1],[4,5,1],[3,6,1],[6,7,1],[5,7,1]]],
 bsd:['BSD 的不同情形','同一问题的不同范围，及其独立核验',[
 ['n3415dcbdd40b',0,1,'有理数域的秩'],['n6011e1f29a55',0,0,'整体函数域'],['naaec4b61dbd2',0,2,'有限性'],['n87112fd1dbe1',1,1,'六项结果复核'],['nea80d2ded48c',2,2,'克雷研究所回应'],['n6974b0c729ac',2,0,'数域完整公式'],['n068b0139fa7d',3,1,'批次复核'],['n6b8f094ba44b',3,0,'等变秩公式']],
 [[0,3,2],[1,3,2],[2,3,2],[0,4,1],[0,5,1],[5,6,2],[5,7,1]]],
 gpt:['GPT 的演进','产品发布与研究分支',[
 ['a42',0,1,'初代 GPT'],['a44',1,1,'GPT-2'],['a47',2,1,'GPT-3'],['a58',3,0,'ChatGPT'],['a62',3,2,'GPT-4'],['a75',4,2,'GPT-4o'],['b9',4,0,'GPT-5'],['b23',5,0,'GPT-6'],['c10',6,0,'GPT-6.3'],['n446ffdd3202a',6,2,'GPT-Ada']],
 [[0,1,0],[1,2,0],[2,3,1],[2,4,0],[4,5,0],[4,6,0],[3,6,1],[6,7,0],[7,8,0],[7,9,1]]],
 gemini:['Gemini 与交互','同一系列的多模态、机器人与实时对话',[
 ['a68',0,1,'Gemini 1.0'],['a72',1,1,'Gemini 1.5'],['b2',2,2,'机器人'],['g2',2,0,'Deep Think'],['b12',3,1,'Gemini 3'],['b24',4,1,'Gemini 4 Argon'],['c0',5,0,'Genie 4'],['n426d0015ac99',5,2,'Gemini Live']],
 [[0,1,0],[1,2,1],[1,3,1],[1,4,0],[4,5,0],[5,6,1],[5,7,1]]],
 claude:['Claude 与科研','从通用模型到研究辅助',[
 ['a73',0,1,'Claude 3'],['a78',1,1,'3.5 Sonnet'],['a84',2,0,'操作电脑'],['b1',3,0,'Claude Code'],['b19',2,2,'Fable 5'],['c1',3,2,'Fable 5.2'],['ndba874626752',4,1,'科研假设'],['nfca379319676',5,1,'验证资助']],
 [[0,1,0],[1,2,2],[2,3,1],[1,4,1],[4,5,0],[5,6,1],[6,7,1]]]
};

const studioLink=(url,s)=>'<a target="_blank" rel="noopener noreferrer" href="'+esc(url)+'">'+esc(s)+' '+icon('link')+'</a>';
const studioOpts=(data,value)=>data.map(([k,v])=>'<option value="'+esc(k)+'" '+(k===value?'selected':'')+'>'+esc(v)+'</option>').join('');
const available=id=>byId.has(id)&&!byId.get(id).local;
const topicsOf=id=>Object.keys(trails).filter(k=>trails[k].parts.some(p=>p[2].some(a=>a[1]===id)));
const pathsOf=id=>Object.keys(routes).filter(k=>routes[k][2].some(a=>a[0]===id));
function feedTopic(r){
 if(r.channel==='oa-math')return 'corpus';
 return Object.keys(trails).find(k=>trails[k].parts.some(p=>p[1]===r.channel))||'';
}
function linkStory(e){
 const topic=topicsOf(e.id),route=pathsOf(e.id);
 if(!topic.length&&!route.length)return;
 const line=(name,k,cap)=>'<button class="join" data-'+name+'="'+k+'">'+icon(name==='topic'?'broadcast':'branch')+'<span>'+cap+'</span>'+icon('next')+'</button>';
 panel.querySelector('a.source').insertAdjacentHTML('afterend','<div class="joins">'+topic.map(k=>line('topic',k,'追踪 · '+trails[k].name)).join('')+route.map(k=>line('route',k,'脉络 · '+routes[k][0])).join('')+'</div>');
 panel.querySelectorAll('.join').forEach(b=>b.onclick=()=>b.dataset.route?studioPath(b.dataset.route,e.id):studioTopic(b.dataset.topic))
}
let releaseStudio=null;
function clearStudio(){if(releaseStudio){releaseStudio();releaseStudio=null}}
function studioOpen(type,heading,title,body,tools=''){
 backTo=null;
 active=null;
 openPanel(type,heading,'<div class="studioTitle">'+title+'</div>'+body,'',tools);
 panel.className='studio '+type;
 panel.querySelector('.pbody').scrollTop=0
}
function studioGo(id,back){
 const e=byId.get(id);
 if(!e)return;
 backTo=back;
 detail(e,baseEvents)
}
function tabs(t,choices){
 return '<div class="studioTabs">'+choices.map(([k,s])=>'<button aria-pressed="'+(t===k)+'" data-tab="'+k+'">'+s+'</button>').join('')+'</div>'
}
function atlasNav(kind,key){
 const isPath=kind==='paths',list=isPath?routes:trails;
 return '<div class="studioTools">'+tabs(kind,[['study','成果追踪'],['paths','技术脉络']])+
 '<select id="switchTopic" aria-label="切换主题">'+studioOpts(Object.entries(list).map(([k,v])=>[k,isPath?v[0]:v.name]),key)+'</select></div>'
}
function bindAtlas(){
 $('switchTopic').onchange=e=>mode==='paths'?studioPath(e.target.value):studioTopic(e.target.value);
 panel.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>b.dataset.tab==='paths'?studioPath():studioTopic());
 panel.querySelectorAll('[data-path]').forEach(b=>b.onclick=()=>studioPath(b.dataset.path,b.dataset.at))
}
function studioTopic(key='bsd',scroll=0){
 const trail=trails[key];
 if(!trail)return;
 const nav=atlasNav('study',key);
 const title='<small>'+trail.tag+'　/　研究记录</small><h3>'+trail.name+'</h3><p>'+trail.summary+'</p>';
 const historyHtml=trail.parts.map(([name,monitor,stages])=>{
  const rows=stages.filter(p=>available(p[1]));
  let log='';
  if(monitor.startsWith('oa-')){
    const batch=monitor==='oa-all';
    const updates=bulletin.items.filter(r=>r.channel==='oa-math'&&(batch||r.url.endsWith('/pull/12')));
    log=updates.map(r=>'<div class="verify"><small>'+fmt(r.date)+'　·　仓库发布</small><b>'+studioLink(r.url,r.title)+'</b><p>'+esc(r.summary)+'</p></div>').join('');
    if(!batch)log+='<div class="verify">'+studioLink('https://github.com/openai/math/blob/a2bbc6fd79ca59f967fa6599169d1e688ca75185/history.md#december-31-2026','2026.12.31 · 研究目录与原文')+'<p>新批次含多组主张，独立核验进展需另行确认。</p></div>';
  }else if(monitor){
    const history=(bulletin.checks?.[monitor]||[]).slice().reverse();
    const source=bulletin.sources.find(r=>r.key===monitor);
    const entry=(r,i)=>'<div class="verify"><small>'+fmt(r.date)+'　·　'+(i?'此前记录':'核验页近况')+(i||source?.ok?'':' · 缓存')+'</small><p>'+esc(r.summary)+'</p>'+studioLink(r.url,'MIT · 查看检查范围')+'</div>';
    if(history.length)log=entry(history[0],0)+(history.length>1?'<details><summary>之前的核验页记录 · '+(history.length-1)+'</summary>'+history.slice(1).map(r=>entry(r,1)).join('')+'</details>':'');
    else log='<p class="note">本次快照没有核验页数据，见事件原文。</p>';
  }
  const itemsHTML=rows.map(([s,id])=>{
    const e=byId.get(id);
    return '<button class="stage'+(s.includes('撤回')?' withdrawn':'')+'" data-event="'+id+'"><time>'+fmt(e.date)+'</time><span>'+s+'</span><b>'+esc(e.title)+'</b>'+icon('next')+'</button>'
  }).join('');
  return '<section class="chapter"><h4>'+name+'</h4>'+itemsHTML+log+'</section>'
 }).join('');
 const collected=new Set(trail.parts.flatMap(p=>p[2].map(a=>a[1])));
 const related=Object.entries(routes).filter(([k,r])=>r[2].some(n=>collected.has(n[0])));
 const shortcuts=related.map(([name,r])=>'<button class="outline" data-path="'+name+'">'+icon('branch')+r[0]+'</button>').join('');
 studioOpen('study','成果脉络',title,historyHtml+'<div class="studioLinks">'+shortcuts+'</div><p class="note">事件由人工收录，核验页近况自动读取。形式化检查只针对给定的数学陈述，不代表原命题已获学界认可。未列出后续阶段时，本站还没有对应记录。</p>',nav);
 bindAtlas();
 const body=panel.querySelector('.pbody');
 body.scrollTop=scroll;
 panel.querySelectorAll('[data-event]').forEach(b=>b.onclick=()=>{
    const savedScroll=body.scrollTop;
    studioGo(b.dataset.event,()=>studioTopic(key,savedScroll))
 })
}
const relNames=['技术继承','研究关联','直接影响'];
function studioPath(key='language',selected=''){
 const r=routes[key];if(!r)return;
 const [title,caption,nodes,links]=r;
 if(!selected&&['language','foundations'].includes(key))selected='a38';
 if(!nodes.some(n=>n[0]===selected&&available(selected)))selected=nodes.find(n=>available(n[0]))?.[0];
 studioOpen('paths','成果脉络','<small>技术脉络　/　'+caption+'</small><h3>'+title+'</h3>',
 '<div class="keyline">'+relNames.map((l,i)=>'<span class="rel'+i+'">'+l+'</span>').join('')+'</div>'+
 '<div id="stars"></div><div id="nodePanel"></div><p class="note">点亮节点可追溯前序与后续。连线方向按选定的阅读顺序排列，虚线只表示主题关联。节点按层分布，间距不表示年数。</p>',atlasNav('paths',key));
 bindAtlas();
 const box=$('stars');
 if(!selected){box.textContent='此主题暂无可用节点';return}
 const valid=links.filter(([p,q])=>available(nodes[p][0])&&available(nodes[q][0]));
 function plot(){
  const mobile=box.clientWidth<Math.max(630,Math.max(...nodes.map(n=>n[1]+1))*124),cols=Math.max(...nodes.map(a=>a[1]))+1;
  const left=mobile?17:Math.max(8,50/cols),height=mobile?Math.max(324,cols*98):310;
  const pos=nodes.map(([id,x,y])=>{
    const u=left+(100-2*left)*x/(cols-1),v=16+34*y;
    return mobile?[v,(x+.5)/cols*100]:[u,v]
  });
  box.style.height=height+'px';
  const idx=nodes.findIndex(n=>n[0]===selected);
  const reach=new Set([idx]);
  for(const direction of [0,1]){
   const branch=new Set([idx]);
   for(let i=0;i<cols;i++)for(const pair of valid)if(branch.has(pair[direction]))branch.add(pair[1-direction]);
   branch.forEach(v=>reach.add(v))
  }
  let svg='<svg viewBox="0 0 1000 1000" preserveAspectRatio="none" aria-hidden="true">';
  for(const [p,q,t]of valid){
    const [x,y]=pos[p].map(v=>v*10),[a,b]=pos[q].map(v=>v*10);
    const bend=mobile?[x,(y+b)/2,a,(y+b)/2]:[(x+a)/2,y,(x+a)/2,b];
    const d='M'+x+','+y+' C'+bend.join(' ')+ ' '+a+' '+b;
    const on=reach.has(p)&&reach.has(q);
    svg+='<g class="rel'+t+'" opacity="'+(on?1:.19)+'"><path d="'+d+'" vector-effect="non-scaling-stroke"/>';
    if(on&&!window.matchMedia('(prefers-reduced-motion: reduce)').matches){
       svg+='<ellipse rx="'+(240/box.clientWidth)+'" ry="'+(240/height)+'"><animateMotion path="'+d+'" dur="1.7s" begin="'+(nodes[p][1]*.32)+'s" repeatCount="indefinite"/></ellipse>'
    }
    svg+='</g>'
  }
  box.innerHTML=svg+'</svg>'+nodes.map(([id,col,row,label],i)=>available(id)?'<button class="spark'+(reach.has(i)?'':' faded')+'" style="left:'+pos[i][0]+'%;top:'+pos[i][1]+'%;--lag:'+(col*.095)+'s" data-dot="'+id+'" aria-pressed="'+(id===selected)+'"><span>'+esc(byId.get(id).date.slice(0,4))+'</span><em></em><b>'+label+'</b></button>':'').join('');
  const e=byId.get(selected);
  const peers=valid.filter(([p,q])=>p===idx||q===idx).map(([p,q,t])=>'<button data-dot="'+nodes[p===idx?q:p][0]+'" class="rel'+t+'">'+(p===idx?'后续':'前序')+' · '+relNames[t]+'　'+nodes[p===idx?q:p][3]+icon('next')+'</button>').join('');
  $('nodePanel').innerHTML='<div class="nodeTop">'+plate(e,83)+'<div><small>'+fmt(e.date)+'　·　'+esc(e.by)+'</small><h4>'+esc(e.title)+'</h4><p>'+esc(e.summary)+'</p></div></div><div class="peerList">'+peers+'</div><div class="studioLinks"><button id="nodeDetail" class="outline">事件与来源 '+icon('next')+'</button><button class="outline" id="nodeLoc">'+icon('target')+'时间线定位</button></div>';
  $('nodeDetail').onclick=()=>studioGo(e.id,()=>studioPath(key,e.id));
  $('nodeLoc').onclick=()=>{closePanel();locate(e);active=e;requestDraw()};
  panel.querySelectorAll('[data-dot]').forEach(b=>b.onclick=()=>{
    selected=b.dataset.dot;plot();
    const chosen=box.querySelector('[aria-pressed=true]');
    chosen.focus({preventScroll:true});
    if(mobile)$('nodePanel').scrollIntoView({block:'nearest'})
  });
 }
 plot();
 let w=box.clientWidth;
 const observer=new ResizeObserver(()=>{if(box.clientWidth&&box.clientWidth!==w){w=box.clientWidth;plot()}});
 observer.observe(box);releaseStudio=()=>observer.disconnect()
}

const measures=[
 ['GPT-4o mini','2024.07',82,40.2,.15,.60],
 ['GPT-4.1 nano','2025.04',80.1,50.3,.10,.40],
 ['GPT-4.1 mini','2025.04',87.5,65,.40,1.60],
 ['GPT-4.1','2025.04',90.2,66.3,2,8]
];
const pairs=[
 ['有理数域 · 秩部分 → 首批独立检查','n3415dcbdd40b','n87112fd1dbe1','bsd'],
 ['数域 · 完整公式 → 批次复核','n6974b0c729ac','n068b0139fa7d','bsd'],
 ['扩展黎曼猜想 → 重复构建检查','m11','n78abf4bc5cc3','rh'],
 ['朗兰兹匿名项目 → 阶段性复核','n03065ba63c12','n2a3b41db617b','gln']
];
function tally(yr,field=''){
 const all=baseEvents.filter(e=>e.date.startsWith(yr)),subset=all.filter(e=>!field||e.field===field);
 const majors=subset.filter(majorEvent),days=majors.filter(e=>e.date.length===10).map(e=>getDay(e.date)).sort((a,b)=>a-b);
 const mean=days.length<2?null:(days.at(-1)-days[0])/(days.length-1);
 const monthly=Array.from({length:12},(_,i)=>subset.filter(e=>Number(e.date.slice(5,7))===i+1));
 return {all,subset,majors,days,mean,monthly}
}
const latestYear=()=>Math.max(...baseEvents.map(e=>Number(e.date.slice(0,4)))).toString();
function statPanel(tab='events',yr=latestYear(),field='',month=-1){
 let tools='<div class="studioTools">'+tabs(tab,[['events','发展节奏'],['lab','研究核验'],['bench','能力与成本'],['diary','采集记录']])+'</div>';
 let title='',content='';
 const rowList=(heads,rows)=>'<div class="dataScroll"><table><thead><tr>'+heads.map(h=>'<th>'+h+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map(c=>'<td>'+c+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
 if(tab==='events'){
   const {all,subset,majors,days,mean,monthly}=tally(yr,field);
   const years=Array.from(new Set(baseEvents.map(e=>e.date.slice(0,4)))).sort().reverse();
   const max=Math.max(...monthly.map(m=>m.length),1),missing=subset.filter(e=>e.date.length<7).length;
   title='<div class="datepick"><select id="statYear" aria-label="统计年份">'+studioOpts(years.map(y=>[y,y+' 年']),yr)+'</select><select id="statField" aria-label="统计领域">'+studioOpts(fields.map((f,i)=>[i?f:'',labels[i]]),field)+'</select></div>'+
   '<div class="kpis"><div><small>收录事件</small><strong>'+subset.length+'</strong></div><div><small>重大事件</small><strong>'+majors.length+'</strong></div><div><small>重大事件平均间隔</small><strong>'+(mean===null?'—':mean.toFixed(1)+'<em> 天</em>')+'</strong></div></div>';
   const selected=month<0?[]:monthly[month];
   content='<div class="plotTop"><h4>每月事件</h4><span>金色 · 重大　灰蓝 · 其他</span></div><div class="histogram">'+monthly.map((rows,i)=>{
     const big=rows.filter(majorEvent).length, future=(yr+'-'+String(i+1).padStart(2,'0'))>cutoff.slice(0,7);
     return '<button data-month="'+i+'" aria-pressed="'+(i===month)+'" '+(rows.length?'':'disabled')+' title="'+(i+1)+' 月 · '+rows.length+' 条，重大 '+big+' 条"><span>'+(future?'—':rows.length)+'</span><b style="height:'+rows.length/max*78+'%"><i style="height:'+(rows.length?big/rows.length*100:0)+'%"></i></b><small>'+(i+1)+'</small></button>'
   }).join('')+'</div><p class="note">按事件发生月统计，点柱查看原始事件。'+(missing?'另有 '+missing+' 项仅有年份，未分摊到月份。':'')+'平均间隔取 '+days.length+' 个日期精确到日的重大事件，相邻同日记 0 天。主时间线截至 '+fmt(cutoff)+'。</p>'+
   (selected.length?'<details class="expList" open><summary>'+yr+' 年 '+(month+1)+' 月 · '+selected.length+' 项，其中重大 '+selected.filter(majorEvent).length+' 项</summary>'+entries(selected)+'</details>':'')+
   '<h4>各领域收录量 <small>· '+yr+' 年全领域</small></h4><div class="fieldBars">'+fields.slice(1).map((v,i)=>{
     const n=all.filter(e=>e.field===v).length;
     return '<button data-field="'+v+'" aria-pressed="'+(field===v)+'">'+labels[i+1]+'<span><b style="width:'+100*n/all.length+'%"></b></span>'+n+'</button>'
   }).join('')+'</div>'+
   '<details><summary>逐年比较 · 全领域</summary>'+rowList(['年份','收录','重大','重大事件平均间隔'],years.map(y=>{const s=tally(y);return ['<button class="textLink" data-year="'+y+'">'+y+'</button>',s.all.length,s.majors.length,s.mean===null?'—':s.mean.toFixed(1)+' 天']}))+'</details>'+
   '<p class="note">统计限公开时间线，重大指事件权重至少为 6。覆盖范围不同，补录会改变历史分布，空月仅表示未收录。请勿据此推算智能增长率或加速度。</p>';
 }else if(tab==='lab'){
   const sample=pairs.filter(p=>available(p[1])&&available(p[2])).map(([label,a,b,t])=>{
     const x=byId.get(a),y=byId.get(b);
     return ['<button class="textLink" data-study="'+t+'">'+label+'</button>',fmt(x.date),fmt(y.date),(getDay(y.stamp)-getDay(x.stamp))+' 天']
   });
   title='<small>研究记录　/　人工配对</small><h3>从公开到核验</h3><p>每一行都可回到对应的研究记录。不同复核阶段分开计算。</p>';
   content=rowList(['研究与复核范围','公开日','复核日','间隔'],sample)+'<p class="note">按两条已收录记录的日期相减。复核可能是中间进度或重复检查，不能当作同行评议耗时。</p>'+
   '<section class="chapter"><h4>AI 自主完成的研究任务</h4><div class="researchNumber"><strong>4</strong> 道开放问题　/　700 道候选</div><p>Google DeepMind 报告在一次半自动评估中，模型独立解出 4 道埃尔德什开放问题。这个数字只对应这组任务，模型提出猜想、协助整理和生成批量手稿均不计入。</p>'+
   studioLink('https://deepmind.google/blog/accelerating-mathematical-and-scientific-discovery-with-gemini-deep-think/','查看研究团队的任务定义')+'</section>'+
   '<section class="chapter"><h4>数学推理 · 国际数学奥赛</h4><p>2024 年为 28 / 42，2025 年为 35 / 42。不同届的试题、时间限制和人工形式化条件不同。</p><button class="textLink" data-study="imo">对照两次评测 '+icon('next')+'</button></section>';
 }else if(tab==='bench'){
   title='<small>历史样本　/　文本 API</small><h3>同一份任务，花费多少？</h3><p>按发布时的非缓存单价估算，统一使用 GPT-4.1 公告中的两项测试。切换测试或修改输入和输出词元数量。</p>';
   content='<div class="costFields"><label>测试<select id="benchPick"><option value="2">MMLU</option><option value="3">GPQA Diamond</option></select></label><label>输入词元<input type="number" min="0" max="1000000000" step="1000" value="1000000" id="tokensIn"></label><label>输出词元<input type="number" min="0" max="1000000000" step="1000" value="200000" id="tokensOut"></label></div><div id="benchTable"></div>'+
   '<p class="note">价格单位为美元 / 百万词元，按多次任务合计。费用仅含按量文本输入与输出，未计折扣、其他工具或重试。样本由人工整理，并非实时报价。基准分数只反映相应任务表现。</p><div class="studioLinks">'+studioLink('https://openai.com/index/gpt-4-1/','GPT-4.1 评测与单价')+studioLink('https://openai.com/index/gpt-4o-mini-advancing-cost-efficient-intelligence/','GPT-4o mini 单价')+'</div>';
 }else{
   const data=(bulletin.daily||[]).slice().reverse();
   title='<small>来源覆盖　/　北京时间</small><h3>每天的观测规模</h3><p>同一天只保留最后一次公开快照。统计从实际启用日起开始，未采集的日子留空。</p>';
   content=rowList(['记录日','公开事件','重大','当日加入','动态样本','读取成功'],data.map(p=>[fmt(p.day),p.count,p.major,p.added??'—',p.sample,p.healthy+' / '+p.sources]))+
   '<p class="note">首日建立基线，不计当日加入。加入量包括补录的旧事件。动态有期限和来源上限，样本量不等于当天的发布数。读取成功也不保证覆盖所有研究。</p><button class="outline" id="checkFeed">查看来源状态 '+icon('next')+'</button>';
 }
 studioOpen('statistics','发展统计',title,content,tools);
 panel.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>statPanel(b.dataset.tab,yr,field,month));
 panel.querySelectorAll('[data-study]').forEach(b=>b.onclick=()=>studioTopic(b.dataset.study));
 const restoreStats=()=>statPanel(tab,yr,field,month);
 if(tab==='events'){
   panel.querySelectorAll('[data-year]').forEach(b=>b.onclick=()=>statPanel(tab,b.dataset.year));
   $('statYear').onchange=e=>statPanel(tab,e.target.value,field);
   $('statField').onchange=e=>statPanel(tab,yr,e.target.value);
   panel.querySelectorAll('[data-month]').forEach(b=>b.onclick=()=>statPanel(tab,yr,field,+b.dataset.month===month?-1:+b.dataset.month));
   panel.querySelectorAll('[data-field]').forEach(b=>b.onclick=()=>statPanel(tab,yr,b.dataset.field===field?'':b.dataset.field));
   panel.querySelectorAll('[data-rec]').forEach(b=>b.onclick=()=>studioGo(b.dataset.rec,restoreStats))
 }
 if(tab==='diary')$('checkFeed').onclick=()=>{viewState.scroll=0;showFeed();panel.querySelector('.feedHealth').open=true};
 if(tab==='bench'){
   function compute(){
     const idx=Number($('benchPick').value);
     const [a,b]=['tokensIn','tokensOut'].map(id=>clamp(Math.round(Number($(id).value)||0),0,1e9)/1e6);
     $('benchTable').innerHTML=rowList(['模型 · 发布月','得分','输入 / 输出单价','估计费用'],measures.map(v=>[v[0]+'<small>'+v[1]+'</small>','<div class="benchMark" style="--score:'+v[idx]+'%">'+v[idx].toFixed(1)+'%</div>',v[4].toFixed(2)+' / '+v[5].toFixed(2),'<b class="gold">$'+(a*v[4]+b*v[5]).toFixed(4)+'</b>']))
   }
   for(const id of ['tokensIn','tokensOut','benchPick'])$(id).oninput=compute;
   compute()
 }
}
$('atlas').onclick=()=>studioTopic();
$('metrics').onclick=()=>statPanel();
function openSection(){
 const [page,item]=(location.hash||'').slice(1).split('/');
 if(page==='research')studioTopic(Object.hasOwn(trails,item)?item:'bsd');
 if(page==='paths')studioPath(Object.hasOwn(routes,item)?item:'language');
 if(page==='stats')statPanel(['lab','diary','bench'].includes(item)?item:'events');
 if(page==='frontier'){viewState.tab='research';viewState.scroll=0;showFeed()}
}
window.addEventListener('hashchange',openSection);
openSection();

