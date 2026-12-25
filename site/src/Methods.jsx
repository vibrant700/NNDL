import React,{useState,useEffect,useRef} from 'react'
import {ScanText,Leaf,Sparkles,Network,ArrowRight,ChevronLeft,ChevronRight,Play,Pause,RotateCcw,Search,ChevronDown,OctagonAlert,Database,ScanLine,ClipboardCheck,Calculator,GitBranch,ShieldCheck,MousePointerClick,Columns2,ArrowDown} from 'lucide-react'
import CaptionFigure from './CaptionFigure.jsx'
import RecipeFigure from './RecipeFigure.jsx'
import RlFigure from './RlFigure.jsx'
import DepthFigure from './DepthFigure.jsx'
import PiFigure from './PiFigure.jsx'
import './methods.css'

const names=['总重量','热量','蛋白质','脂肪','碳水']
const unit=i=>i===1?'kcal':'g'
const choose=(en)=> (cn,english)=>en?english:cn
const fmt=(n,k=1)=>Number.isFinite(n)?n.toFixed(k):'—'
const tools=['inspect_geometry','lookup_foods','check_recipe','commit']
const icons=[ScanLine,Database,Calculator,ClipboardCheck]
const steps=(en)=>en?['Geometry','Food lookup','Recipe check','Decision']:['几何检查','食材检索','配方核算','提交决策']
const typ=s=>tools.indexOf(s?.action?.tool)
const status=(s,en)=>({blend:en?'Blend':'已融合',keep_expert:en?'Keep expert':'沿用专家',fallback:en?'Fallback':'异常回退'})[s]||s
const toolLabel=(s,en)=>steps(en)[typ(s)]||choose(en)('无效动作','Invalid request')

const getAlt=(str,en)=>{
 const name=String(str||'—').replaceAll('_',' ')
 return en?name:({'scrambled eggs':'炒蛋','bacon':'培根','grapes':'葡萄','almonds':'杏仁'}[name]||name)
}

function FigureStage({Component,pair,pairLabels,en,id,extraAction,isPi}){
 const t=choose(en)
 const [compare,setCompare]=useState(false)
 return <div id={id} style={id?{scrollMarginTop:84}:undefined}>
   <div className="fg-bar">
    <div><MousePointerClick size={16}/>{t('点击模块查看原理，可切换路线或放大细看','Select a module for details or expand the diagram')}</div>
    <div>{extraAction}
    <button className="fg-btn" aria-pressed={compare} onClick={()=>setCompare(!compare)}><Columns2 size={16}/>{compare?t('单图查看','Single view'):isPi?t('并排查看','Side by side'):t('并排对比','Compare')}</button></div>
   </div>
   {compare?<div className="fg-split">
     {pair.map((initialMode,i)=><div key={i} style={{minWidth:0}}><div className="fg-split-label"><b>{i?'B':'A'}</b>{pairLabels[i]}</div><Component {...{en,initialMode}}/></div>)}
   </div>:<Component en={en}/>}
 </div>
}

let loadPi
function loadData(){
 if(window.PI_DATA)return Promise.resolve(window.PI_DATA)
 if(!loadPi)loadPi=new Promise((resolve,reject)=>{
  const s=document.createElement('script')
  s.src='./data/pi/traces.js';s.onload=()=>window.PI_DATA?resolve(window.PI_DATA):reject()
  s.onerror=()=>{loadPi=null;reject()};document.head.appendChild(s)
 })
 return loadPi
}
export default function Methods({en,method,setMethod}){
 const t=choose(en)
 const [data,setData]=useState(window.PI_DATA),[err,setErr]=useState(false)
 const load=()=>{setErr(false);loadData().then(setData).catch(()=>setErr(true))}
 useEffect(()=>{if(method===3&&!data)load()},[method])
 useEffect(()=>{
   if(method!==3||!data)return
   function scrollTarget(){
     const id=location.hash.slice(1)
     if(id==='trace'||id==='agent'||id==='geometry')requestAnimationFrame(()=>document.getElementById(id)?.scrollIntoView({behavior:'instant'}))
   }
   scrollTarget();window.addEventListener('hashchange',scrollTarget)
   return()=>window.removeEventListener('hashchange',scrollTarget)
 },[method,data])
 const tabNames=en?['Task 1','Task 2','Task 3 · RL','Task 3 · Challenge']:['任务一','任务二','任务三强化学习','任务三极限挑战']
 const tabColors=['var(--blue)','var(--teal)','var(--purple)','var(--amber)']
 return <section id="methods"><div className="wrap block">
  <div className="section-head"><h2>How it <em>works</em></h2><span>{t('四项任务的模型架构演进与智能体决策','Model architectures across all four tasks')}</span></div>
  <div className="tabs">{[ScanText,Leaf,Sparkles,Network].map((Icon,i)=><button key={i} style={{'--tab':tabColors[i]}} onClick={()=>setMethod(i)} aria-pressed={method===i}><Icon size={19}/><span>{tabNames[i]}</span></button>)}</div>
  {method===0&&<FigureStage key="m0" Component={CaptionFigure} en={en} pair={[2,3]}
   pairLabels={[t('路线三 · CNN 空间网格 + Transformer','Route 3 · CNN Grid + Transformer'),t('路线四 · ViT-B/16 + Transformer','Route 4 · ViT-B/16 + Transformer')]}/>}
  {method===1&&<FigureStage key="m1" Component={RecipeFigure} en={en} pair={[2,3]}
   pairLabels={[t('第 7 组 · 4-bit QLoRA + 相对深度','Group 7 · 4-bit QLoRA + Depth'),t('第 8 组 · 原生 BF16 LoRA + 相对深度','Group 8 · Native BF16 LoRA + Depth')]}/>}
  {method===2&&<FigureStage key="m2" Component={RlFigure} en={en} pair={[0,1]}
   pairLabels={[t('GRPO-1 · 单一 CIDEr-D 奖励实现','GRPO-1 · Single CIDEr-D Reward'),t('GRPO-2 · 综合语义奖励实现','GRPO-2 · Composite Semantic Reward')]}/>}
  {method===3&&<>
   <FigureStage key="m3-geo" id="geometry" Component={DepthFigure} en={en} pair={[3,4]}
    extraAction={<><a className="fg-btn" href="#agent"><ArrowDown size={15}/>{t('第 6 组 Pi-Agent','G6 Pi-Agent')}</a><a className="fg-btn" href="#trace"><ArrowDown size={15}/>{t('逐图回放','Traces')}</a></>}
    pairLabels={[t('第 4 组 · DA3 绝对深度 (专家 W2)','Group 4 · DA3 Metric Depth (W2)'),t('第 5 组 · SAM + 空间体积双路融合','Group 5 · SAM + Spatial Volume')]}/>
   <div style={{marginTop:42}}>
    {data?<>
     <FigureStage key="m3-pi" id="agent" Component={PiFigure} en={en} pair={[0,1]} isPi
      extraAction={<a className="fg-btn" href="#trace"><ArrowDown size={15}/>{t('逐图回放','Traces')}</a>}
      pairLabels={[t('单图受控工具调用环 (Pi-Core + 4 Tools)','Per-Dish Tool Loop (Pi-Core + 4 Tools)'),t('RSI 策略版本树与外部验证器','RSI Policy Tree & Verifier')]}/>
     <Explorer data={data} en={en}/>
    </>:err?<button className="action" onClick={load}>{t('重新读取训练记录','Reload traces')}</button>:<p role="status">{t('读取本地训练记录…','Loading training records…')}</p>}
   </div>
  </>}
 </div></section>
}

function Explorer({data,en}){
 const t=choose(en),[filter,setFilter]=useState('blend'),[round,setRound]=useState(0),[query,setQuery]=useState(''),[selected,setSelected]=useState('dish_1563295334')
 const [cursor,setCursor]=useState(null),[running,setRunning]=useState(false)
 const list=React.useMemo(()=>{
   let pool=data.rows.filter(r=>(!round||round===r.round)&&(filter==='all'||filter===r.status||(filter==='errors'&&r.trace.some(s=>s.result.error))))
   const key=query.trim().toLowerCase()
   return pool.filter(r=>!key||r.dish_id.includes(key)||r.trace.some(s=>Array.isArray(s.action.names)&&s.action.names.some(n=>String(n).toLowerCase().includes(key))))
 },[round,filter,query])
 const idx=Math.max(0,list.findIndex(x=>x.dish_id===selected)),row=list[idx]
 const r=data.rounds[(row?.round||1)-1]
 const n=row?.trace.length||0, step=Math.min(cursor??n,n)
 const reset=()=>{setRunning(false);setCursor(null)}
 const goTo=(i)=>{reset();setSelected(list[(i+list.length)%list.length].dish_id)}
 const nextStep=i=>{setRunning(false);setCursor(i)}
 const decision=step===n
 const rail=useRef(null)
 useEffect(()=>{
   const el=rail.current, chosen=el?.querySelector('.chosen')
   if(chosen) el.scrollLeft=chosen.offsetLeft-(el.clientWidth-chosen.offsetWidth)/2
 },[row,list])
 useEffect(()=>{
   if(!running)return
   const timer=setTimeout(()=>{if(step>=n)setRunning(false);else setCursor(step+1)},2100)
   return()=>clearTimeout(timer)
 },[step,n,running])
 const play=()=>{if(running){setRunning(false);return}if(step>=n)setCursor(0);setRunning(true)}
 const allOptions=['blend','keep_expert','fallback','errors','all']
 const rows=data.rows
 const tp=t('训练样本','Training images')
 return <div className="mx" id="trace">
  <div className="mx-intro">
   <div><h3>{t('一次预测，经过哪些工具？','Which tools shaped this prediction?')}</h3>
   <p>{t('用第 6 组 Pi-Agent 的训练反馈记录逐步回放。悬停上方流向图查看各工具调用与分流张数，点击下方餐盘逐帧核对。','Inspect Group 6 Pi-Agent tool routing across all 2,338 dishes, then step through individual plates below.')}</p></div>
   <div className="mx-counter"><span>2,338 <small>{tp}</small></span><i/><span>9,087 <small>{t('步骤','Steps')}</small></span></div>
  </div>
  <ToolFlowMap rows={round?rows.filter(x=>x.round===round):rows} round={round} en={en} onPickOutcome={k=>{reset();setFilter(k);setQuery('')}}/>
  <div className="mx-bar">
   <div className="mx-filters">
    <label><select aria-label={t('筛选决策','Filter decisions')} value={filter} onChange={e=>{reset();setFilter(e.target.value);setQuery('');setRound(0);setSelected('dish_1563295334')}}>{allOptions.map(k=><option key={k} value={k}>{k==='all'?t('全部样本','All dishes'):k==='errors'?t('含工具报错','With errors'):status(k,en)} · {rows.filter(x=>k==='all'||k===x.status||(k==='errors'&&x.trace.some(s=>s.result.error))).length.toLocaleString('en')}</option>)}</select><ChevronDown size={15}/></label>
    <label><select aria-label={t('筛选反馈轮次','Feedback round')} value={round} onChange={e=>{reset();setRound(+e.target.value);setSelected('dish_1563295334')}}><option value={0}>{t('全部轮次','All rounds')}</option>{data.rounds.map(v=><option key={v.version} value={v.round}>{t('第 '+v.round+' 轮','Round '+v.round)}</option>)}</select><ChevronDown size={15}/></label>
    <label className="mx-search"><Search size={15}/><input type="search" aria-label={t('搜索图片编号或英文食材','Dish ID or ingredient')} placeholder={t('图片 ID / 英文食材','Dish ID / ingredient')} value={query} onChange={e=>{reset();setQuery(e.target.value);setSelected('')}}/></label>
   </div>
   {row&&<div className="mx-page"><button onClick={()=>goTo(idx-1)} disabled={list.length<2} aria-label={t('上一张训练图','Previous training dish')}><ChevronLeft size={18}/></button>
    <form onSubmit={e=>{e.preventDefault();const i=Number(e.currentTarget.elements.page.value);if(i>=1&&i<=list.length)goTo(i-1)}}><input key={idx+'-'+list.length} name="page" aria-label={t('输入序号后回车','Jump to number')} type="number" min="1" max={list.length} defaultValue={idx+1}/></form><span>/ {list.length.toLocaleString('en')}</span>
    <button onClick={()=>goTo(idx+1)} disabled={list.length<2} aria-label={t('下一张训练图','Next training dish')}><ChevronRight size={18}/></button></div>}
  </div>
  {!row?<div className="mx-empty"><p>{t('当前筛选条件下没有匹配的图片。','No training image matches these filters.')}</p><button onClick={()=>{reset();setFilter('all');setQuery('');setRound(0)}}>{t('清空筛选','Reset filters')}</button></div>:<>
  <div className="mx-thumbs" ref={rail}>
   {list.slice(Math.max(0,Math.min(idx-4,list.length-9)),Math.max(0,Math.min(idx-4,list.length-9))+9).map(o=><button className={o===row?'chosen':''} key={o.dish_id} title={o.dish_id} aria-pressed={o===row} onClick={()=>{reset();setSelected(o.dish_id)}}><img alt={o.dish_id} src={o.image}/></button>)}
  </div>
  <div className="mx-mapwrap">
   <div className="mx-cap"><span>{row.dish_id} &nbsp; · &nbsp; {t('第 '+r.round+' 轮','Round '+r.round)} &nbsp; / &nbsp; {status(row.status,en)}</span>
    <div className="mx-legend">{(en?['Current','Visited','Inactive','Rejected']:['当前步骤','已执行','未激活','被拒绝']).map((v,i)=><span key={v}><b className={'leg'+i}/>{v}</span>)}</div></div>
   <NetworkGraph {...{row,step,en,nextStep}}/>
   <div className="mx-timeline"><button className="mx-play" onClick={play}>{running?<Pause size={15}/>:<Play size={15}/>} {running?t('暂停','Pause'):decision?t('逐步演示','Play steps'):t('继续','Resume')}</button>
   <div className="mx-ticks">{[null,...row.trace].map((s,i)=><button key={i} aria-pressed={i===step} className={s?.result.error?'bad':''} onClick={()=>nextStep(i)}><b>{String(i).padStart(2,'0')}</b> {s?toolLabel(s,en):t('初始值','Expert')}{s?.result.error&&<OctagonAlert size={13}/>}</button>)}</div></div>
  </div>
  <Evidence {...{row,en,step}} key={row.dish_id+step}/>
  <Feedback {...{row,data,en,r}} onRound={k=>{reset();setRound(k);setQuery('');setFilter('blend');setSelected('dish_1563295334')}}/>
  </>}
 </div>
}

function bezierPt(x1,y1,x2,y2,t){
 const my=(y1+y2)/2,u=1-t
 const x=u*u*u*x1+3*u*u*t*x1+3*u*t*t*x2+t*t*t*x2
 const y=u*u*u*y1+3*u*u*t*my+3*u*t*t*my+t*t*t*y2
 return [x,y]
}

function ToolFlowMap({rows,round,en,onPickOutcome}){
 const t=choose(en)
 const [hover,setHover]=useState(null) // {side:'top'|'bot', id:string} | null
 const stats=React.useMemo(()=>{
  const total=rows.length||1
  const topCounts={geo:0,lookup1:0,lookup2:0,recipe1:0,recipe2:0,commit:0}
  const botCounts={stop_geo:0,stop_kb:0,stop_recipe:0,fallback:0,blend:0}
  const edges={}
  const inc=(a,b)=>{const k=a+'|'+b;edges[k]=(edges[k]||0)+1}
  for(const r of rows){
   const tr=r.trace||[]
   const lc=tr.filter(s=>s.action?.tool==='lookup_foods').length
   const rc=tr.filter(s=>s.action?.tool==='check_recipe').length
   const b=r.status==='blend'?'blend':r.status==='fallback'?'fallback':lc===0?'stop_geo':rc===0?'stop_kb':'stop_recipe'
   botCounts[b]++
   topCounts.geo++;inc('geo',b)
   if(lc===1){topCounts.lookup1++;inc('lookup1',b)}
   else if(lc>=2){topCounts.lookup2++;inc('lookup2',b)}
   if(rc===1){topCounts.recipe1++;inc('recipe1',b)}
   else if(rc>=2){topCounts.recipe2++;inc('recipe2',b)}
   topCounts.commit++;inc('commit',b)
  }
  return {total,topCounts,botCounts,edges}
 },[rows])

 const topNodes=[
  {id:'geo',x:108,title:'1. inspect_geometry',code:t('输出整盘体积 V','Outputs V')},
  {id:'lookup1',x:288,title:'2. lookup_foods (×1)',code:t('输出密度 ρ 与营养 u','Outputs ρ, u')},
  {id:'lookup2',x:468,title:'2. lookup_foods (×2+)',code:t('再次查库输出 ρ, u','Retry ρ, u')},
  {id:'recipe1',x:648,title:'3. check_recipe (×1)',code:t('公式汇总估算 r','Computes r')},
  {id:'recipe2',x:828,title:'3. check_recipe (×2+)',code:t('重新汇总估算 r','Recomputes r')},
  {id:'commit',x:1008,title:'4. commit',code:t('门控融合输出','Gated output')},
 ]
 const botNodes=[
  {id:'stop_geo',x:128,title:t('1. 几何有效性校验未通过','1. Geometry check fails'),sub:t('keep_expert → 沿用初值 e','keep_expert → keep e'),filter:'keep_expert',tone:'muted'},
  {id:'stop_kb',x:344,title:t('2. 密度完整性校验未通过','2. Density coverage fails'),sub:t('keep_expert → 沿用初值 e','keep_expert → keep e'),filter:'keep_expert',tone:'muted'},
  {id:'stop_recipe',x:560,title:t('3. 基本物理常识检查未通过','3. Physical check fails'),sub:t('keep_expert → 沿用初值 e','keep_expert → keep e'),filter:'keep_expert',tone:'muted'},
  {id:'fallback',x:776,title:t('异常回退 (fallback)','Fallback'),sub:t('沿用初值 e','keep e'),filter:'fallback',tone:'red'},
  {id:'blend',x:992,title:t('全部校验通过 (blend)','All checks pass (blend)'),sub:'ŷ = (1 − α) e + α r',filter:'blend',tone:'green'},
 ]
 const pct=n=>((n/stats.total)*100).toFixed(n>0&&n/stats.total<0.001?2:1)+'%'
 const allEdges=[]
 for(const tn of topNodes){
  for(const bn of botNodes){
   const c=stats.edges[tn.id+'|'+bn.id]||0
   if(c>0)allEdges.push({tid:tn.id,bid:bn.id,tx:tn.x,bx:bn.x,c,isBlend:bn.id==='blend'})
  }
 }
 const activeCount=hover?(hover.side==='top'?stats.topCounts[hover.id]:stats.botCounts[hover.id]):0

 return <div className="mx-flow">
  <div className="mx-flow-head">
   <span>{round?t(`第 ${round} 轮 · 工具调用与校验分流统计（${stats.total.toLocaleString('en')} 张）`,`Round ${round} · Tool calls & check outcomes (${stats.total.toLocaleString('en')} dishes)`):t(`工具调用与校验分流统计（${stats.total.toLocaleString('en')} 张）`,`Tool calls & check outcomes (${stats.total.toLocaleString('en')} dishes)`)}</span>
   <small>{t('连线粗细与深浅代表样本量 · 悬停节点看精确张数 · 点击下方结果筛选','Line weight encodes dish count · Hover any node for exact counts · Click bottom outcome to filter')}</small>
  </div>
  <svg viewBox="0 0 1120 342" role="img" aria-label={t('Pi-Agent 全量工具调用与最终分流图','Pi-Agent aggregate tool call and outcome flow')}>
   <defs>
    <marker id="tf-arr" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto" markerUnits="userSpaceOnUse">
     <path d="M0 0.5 L6.5 3.5 L0 6.5 Z" fill="#94a3b8"/>
    </marker>
   </defs>

   {/* Top rail backdrop */}
   <rect x="20" y="54" width="1080" height="62" rx="10" fill="#f5f6fa"/>
   {/* Bottom rail backdrop */}
   <rect x="20" y="232" width="1080" height="62" rx="10" fill="#f5f6fa"/>

   {/* Top sequential arrows */}
   {topNodes.slice(0,-1).map((n,i)=><line key={n.id} x1={n.x+77} y1={85} x2={topNodes[i+1].x-79} y2={85} stroke="#94a3b8" strokeWidth="1.4" markerEnd="url(#tf-arr)"/>)}

   {/* Weighted curved Bézier web */}
   {allEdges.map(e=>{
    const hit=hover?((hover.side==='top'&&hover.id===e.tid)||(hover.side==='bot'&&hover.id===e.bid)):true
    const wGlobal=e.c/stats.total
    const wLocal=activeCount?e.c/activeCount:wGlobal
    const sw=hover?(hit?1.5+Math.pow(wLocal,0.65)*4.6:0.8):(0.9+Math.pow(wGlobal,0.72)*5.2)
    const op=hover?(hit?0.34+Math.pow(wLocal,0.55)*0.66:0.045):(0.09+Math.pow(wGlobal,0.75)*0.76)
    const col=e.isBlend?'#059669':'#6d4fc2'
    const d=`M${e.tx} 109 C${e.tx} 174, ${e.bx} 174, ${e.bx} 239`
    return <path key={e.tid+'-'+e.bid} d={d} fill="none" stroke={col} strokeWidth={sw.toFixed(2)} strokeOpacity={op.toFixed(3)} strokeLinecap="round" style={{transition:'stroke-opacity .18s, stroke-width .18s'}}/>
   })}

   {/* Hover count pills placed near the fanned-out opposite end to avoid overlaps */}
   {hover&&allEdges.filter(e=>(hover.side==='top'&&hover.id===e.tid)||(hover.side==='bot'&&hover.id===e.bid)).map(e=>{
    const [px,py]=bezierPt(e.tx,109,e.bx,239,hover.side==='top'?0.76:0.24)
    const col=e.isBlend?'#059669':'#5b3fb3'
    const label=e.c.toLocaleString('en')+(en?'':' 张')
    return <g key={'lbl-'+e.tid+'-'+e.bid} style={{pointerEvents:'none'}}>
     <rect x={px-31} y={py-11} width={62} height={22} rx={11} fill="#fff" stroke={col} strokeWidth="1.2"/>
     <text x={px} y={py+4} textAnchor="middle" fontSize="11.5" fontWeight="650" fill={col}>{label}</text>
    </g>
   })}

   {/* Top rail nodes */}
   {topNodes.map(n=>{
    const c=stats.topCounts[n.id]||0
    const active=hover?.side==='top'&&hover.id===n.id
    return <g key={n.id} className="mx-flow-node" onMouseEnter={()=>setHover({side:'top',id:n.id})} onMouseLeave={()=>setHover(null)}>
     <text x={n.x} y={24} textAnchor="middle" fontSize="12.5" fontWeight="650" fill={active?'#5b3fb3':'#1e293b'}>{c.toLocaleString('en')}{en?'':' 张'} · {pct(c)}</text>
     <text x={n.x} y={42} textAnchor="middle" fontSize="11" fill="#64748b">{n.code}</text>
     <rect x={n.x-76} y={62} width={152} height={46} rx={8} fill="#fff" stroke={active?'#6d4fc2':'#cbd5e1'} strokeWidth={active?2.2:1.2}/>
     <text x={n.x} y={90} textAnchor="middle" fontSize="12" fontWeight="620" fill={active?'#4c2f9e':'#0f172a'}>{n.title}</text>
    </g>
   })}

   {/* Bottom rail nodes */}
   {botNodes.map(n=>{
    const c=stats.botCounts[n.id]||0
    const active=hover?.side==='bot'&&hover.id===n.id
    const stroke=n.tone==='green'?(active?'#047857':'#10b981'):n.tone==='red'?(active?'#b91c1c':'#fca5a5'):(active?'#6d4fc2':'#cbd5e1')
    const fill=n.tone==='green'?'#ecfdf5':n.tone==='red'?'#fef2f2':'#fff'
    const textCol=n.tone==='green'?'#065f46':n.tone==='red'?'#991b1b':'#0f172a'
    return <g key={n.id} className="mx-flow-node" role="button" tabIndex={0} onClick={()=>onPickOutcome(n.filter)} onKeyDown={e=>{if(e.key==='Enter')onPickOutcome(n.filter)}} onMouseEnter={()=>setHover({side:'bot',id:n.id})} onMouseLeave={()=>setHover(null)}>
     <rect x={n.x-98} y={240} width={196} height={46} rx={8} fill={fill} stroke={stroke} strokeWidth={active?2.3:n.tone==='green'?1.7:1.2}/>
     <text x={n.x} y={268} textAnchor="middle" fontSize="12" fontWeight="620" fill={textCol}>{n.title}</text>
     <text x={n.x} y={314} textAnchor="middle" fontSize="13" fontWeight="680" fill={n.tone==='green'?'#059669':active?'#5b3fb3':'#1e293b'}>{c.toLocaleString('en')}{en?'':' 张'} ({pct(c)})</text>
     <text x={n.x} y={331} textAnchor="middle" fontSize="10.5" fill="#94a3b8">{n.sub}</text>
    </g>
   })}
  </svg>
 </div>
}

function NetworkGraph({row,step,en,nextStep}){
 const t=choose(en), n=row.trace.length
 const active=row.trace[step-1]
 const recent=typ(active), end=step===n, fail=row.status==='fallback'
 const pos=[48,132,216,300]
 const mood=(i)=>{const found=row.trace.slice(0,step).filter(s=>typ(s)===i)
  return i===recent?(active.result.error?'denied':'hot'):found.length?(found.at(-1).result.error?'denied':'past'):'off'}
 const route=i=>{
   const found=row.trace.map((s,j)=>typ(s)===i?j+1:0).filter(Boolean)
   if(!found.length)return
   nextStep(found.find(k=>k>step)??found[0])
 }
 const final=end?(fail?'denied':'hot'):'off'
 return <div className="mx-net">
   <svg viewBox="0 0 1040 368" role="group" aria-label={t('模型架构与工具路径','Agent architecture and calls')}>
    <defs>{['off','past','hot','denied'].map(s=><marker id={'arr-'+s} key={s} markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto" markerUnits="userSpaceOnUse"><path d="M0 0L8 4 0 8Z" fill={'var(--'+s+')'}/></marker>)}
    <clipPath id="inputPhoto"><rect x="5" y="100" width="160" height="121" rx="10"/></clipPath></defs>
    {[
      ['M165 159 H195 V92 H235',step?'past':'hot'],
      ['M165 166 H195 V224 H235',step?'past':'hot'],
      ['M337 128 V182',step?'past':'hot'],
      ...pos.map((y,i)=>['M439 '+(198+i*18)+' H'+(476+i*28)+' V'+y+' H608',mood(i)]),
      ['M818 300 H869 V173 H891',final],
      ...pos.slice(0,3).map((y,i)=>['M818 '+y+' H'+(833+9*i)+' V'+(342+6*i)+' H'+(392-22*i)+' V268',mood(i)]),
    ].map(([d,s],j)=>{
      const i=j>=8?j-8:j-3,live=i>=0&&i<=3&&row.trace.some(k=>typ(k)===i)
      return <g key={d} className={live?'mx-line-target':''} onClick={live?()=>route(i):undefined}><path d={d} fill="none" className={'edge '+s+(j>=8?' back':'')} markerEnd={'url(#arr-'+s+')'}/>{live&&<path d={d} fill="none" stroke="transparent" strokeWidth="14"/>}</g>
    })}
    <image href={row.image} x="5" y="100" width="160" height="121" clipPath="url(#inputPhoto)" preserveAspectRatio="xMidYMid slice"/>
    <text x="85" y="246" className="graph-label">RGB · 640×480</text>
    <g className={'mx-box '+(step?'past':'hot')} onClick={()=>nextStep(0)} role="button" tabIndex={0} onKeyDown={e=>{if(e.key==='Enter')nextStep(0)}}><rect x="235" y="52" width="204" height="76" rx="10"/><text x="337" y="85">{t('第 4 组专家 W2','G4 · W2 expert')}</text><text x="337" y="109" className="graph-label">{fmt(row.expert[1])} kcal · {fmt(row.expert[0])} g</text></g>
    <g className="mx-core"><rect x="235" y="182" width="204" height="86" rx="12"/><text x="337" y="216">Pi-Core · 7B</text><text x="337" y="240" className="graph-label">{t('312 tok · Session ≤7 步','312 tok · Session ≤7 steps')}</text></g>
    <g className="mx-box past"><rect x="235" y="292" width="112" height="44" rx="8"/><text x="291" y="311" style={{fontSize:13}}>{t('策略 v0','Policy v0')}</text><text x="291" y="327" className="graph-label" style={{fontSize:11.5}}>α = 0.12</text></g>
    <path d="M291 292 V268" fill="none" className="edge past back"/>
    <text x="515" y="329" className="graph-label">{t('工具观测返回 · 写入单图 JSONL','Observations · Session JSONL')}</text>
    {tools.map((k,i)=>{
     const calls=row.trace.filter(s=>s.action.tool===k).length
     const visited=row.trace.slice(0,step).filter(s=>s.action.tool===k).length
     const Icon=icons[i]
     return <g className={'mx-box '+mood(i)} role="button" tabIndex={calls?0:-1} aria-disabled={!calls} aria-label={k} key={k} onKeyDown={e=>{if(e.key==='Enter')route(i)}} onClick={()=>route(i)}>
     <rect x="608" y={pos[i]-32} width="210" height="64" rx="10"/>
     <Icon x="623" y={pos[i]-10} size={20}/><text x="657" y={pos[i]-3} style={{textAnchor:'start'}}>{steps(en)[i]}</text>
     <text x="657" className="graph-label" y={pos[i]+17} style={{textAnchor:'start'}}>{k}</text>
     {visited>1&&<text x="798" y={pos[i]-6}>×{visited}</text>}
     </g>
    })}
    <g className={'mx-box '+final}><rect x="891" y="131" width="145" height="84" rx="11"/><text x="964" y="166">{end?status(row.status,en):t('等待提交','Pending')}</text>
     <text className="graph-label" x="964" y="190">{end?fmt(row.prediction[1])+' kcal':'—'}</text></g>
   </svg>
   <div className="mx-mobile">
    <div><img src={row.image} alt={row.dish_id}/><span>W2 · {fmt(row.expert[1])} kcal<br/><b>Pi-Agent</b></span><ArrowRight size={18}/><b>{end?status(row.status,en):t('等待提交','Pending')}<br/>{end&&fmt(row.prediction[1])+' kcal'}</b></div>
    <div className="mx-mobile-tools">{tools.map((k,i)=><button className={mood(i)} key={k} disabled={!row.trace.some(s=>s.action.tool===k)} onClick={()=>route(i)}>{steps(en)[i]}<small>{k}</small></button>)}</div>
   </div>
 </div>
}

function Evidence({row,step,en}){
 const t=choose(en),s=row.trace[step-1], i=typ(s),res=s?.result,a=s?.action, end=step===row.trace.length
 const fields=en?['Weight','Calories','Protein','Fat','Carbs']:names
 const recipe=row.trace.slice(0,step).filter(k=>k.result.blend).at(-1)
 const calc=recipe?.result
 const geometry=row.trace.slice(0,step).filter(k=>k.result.volume_cm3!=null).at(-1)?.result
 const initial=step===0
 const messages={
  'shares must sum to one':'食材占比之和不等于 1','include all foods':'没有包含全部食材','unexpected or missing fields':'字段缺失或多余','use one of the four tools':'工具名称无效','give a short reason':'提交理由过长'
 }
 const hdr=initial?t('专家初值','Expert estimate'):a.tool||'invalid'
 return <div className="mx-evidence">
  <div className="mx-readout" aria-live="polite">
    <div className="mx-kicker">{t('步骤','STEP')} {String(step).padStart(2,'0')} &nbsp; / &nbsp; {hdr}</div>
    {initial?<p>{t('第 4 组专家 W2 从 RGB 图像预测五项数值，作为本次复核的起点。','Group 4 (W2) estimates five totals from RGB, providing the starting point for review.')}</p>:
     res?.error?<p className="mx-error">{t('请求被拒绝','Rejected')} · {en?res.error:messages[res.error]||res.error}</p>:
     i===0?<><h4>{res.reliable?t('几何信息通过检查','Geometry accepted'):t('几何信息可靠性不足','Geometry unreliable')}</h4>
      <p>{t('体积','Volume')} {fmt(res.volume_cm3)} cm³　{t('高度 P90','Height P90')} {fmt(res.height_p90_cm,2)} cm<br/>{t('前景占比','Area')} {fmt(res.area_ratio*100)}%　{t('盘面内点率','Plane inliers')} {fmt(res.plane_inlier_ratio*100)}%</p></>:
     i===1?<><h4>{t('食材档案','Food profiles')} · {Object.keys(res.profiles||{}).length}</h4>
       {Object.entries(res.profiles||{}).map(([k,v])=><p key={k}>{getAlt(k,en)}　{fmt(v.density_g_cm3,3)} g/cm³ · {fmt(v.per_100g?.[0])} kcal/100 g</p>)}
       {Object.keys(res.unresolved||{}).length>0&&<p>{t('未匹配','Unmatched')} · {Object.keys(res.unresolved).join(', ')}</p>}</>:
     i===2?<><h4>{t('体积占比 → 估计重量','Volume share → mass')}</h4>
       {a.items?.map(({food,share},j)=><p key={j}>{getAlt(food,en)}　{fmt(share*100,0)}% → {fmt(res.grams?.[food])} g</p>)}
       <p>{t('配方热量','Recipe estimate')} {fmt(res.recipe?.[1])} kcal</p>
       {!!res.blocked?.length&&<p>{t('未通过约束','Blocked')} · {res.blocked.join(', ')}</p>}</>:
     <><h4>{status(row.status,en)}</h4>
      {row.status==='blend'&&calc?<p>{t('估计体积','Estimated volume')} {fmt(geometry?.volume_cm3)} cm³ · {recipe.action.items.map(o=>getAlt(o.food,en)+' '+fmt(o.share*100,0)+'%').join(' / ')}<br/>
       {t('热量估计采用','Calorie estimate uses')} {fmt((1-calc.alpha[1])*100,0)}% W2 + {fmt(calc.alpha[1]*100,0)}% {t('配方核算值','recipe estimate')}</p>:<p>{row.reason}</p>}</>}
    {end&&row.status==='fallback'&&<p>{t('未能成功提交，系统回退至专家初值。','No valid commit. The system fell back to the expert.')}</p>}
    {calc&&end&&row.status==='blend'&&<div className="mx-math">{fmt(row.expert[1],2)} × {fmt(1-calc.alpha[1],2)} + {fmt(calc.recipe[1],2)} × {fmt(calc.alpha[1],2)} ≈ <b>{fmt(row.prediction[1])} kcal</b></div>}
    {end&&row.status==='blend'&&<details><summary>{t('查看 Agent 提交理由','Agent decision rationale')}</summary><p lang="en">{row.reason}</p></details>}
    <details><summary>{t('查看原始输入与输出','View raw inputs and outputs')}</summary><pre>{JSON.stringify(s||{dish_id:row.dish_id,expert:row.expert},null,2)}</pre></details>
  </div>
  <table className="mx-numbers">
   <thead><tr><th>{t('指标','Measure')}</th><th>W2</th><th>{t('最终值','Final')}</th><th>{t('修正量','Change')}</th><th>{t('标注','Label')}</th></tr></thead>
   <tbody>{fields.map((k,j)=><tr key={k}><td>{k} <small>{unit(j)}</small></td><td>{fmt(row.expert[j])}</td><td><strong>{end?fmt(row.prediction[j]):'—'}</strong></td><td>{end?(row.delta[j]>0?'+':'')+fmt(row.delta[j],2):'—'}</td><td>{fmt(row.target[j])}</td></tr>)}</tbody>
  </table>
 </div>
}

function Feedback({row,r,data,en,onRound}){
 const t=choose(en),[open,setOpen]=useState(false)
 return <div className="mx-feedback" id="round-feedback">
  <div className="mx-fb-head"><h3>{t('从单图反馈到一轮 RSI','From one dish to a round of RSI')}</h3>
   <div>{data.rounds.map(x=><button key={x.round} aria-pressed={x.round===r.round} title={t('切换到本轮的融合样本','Show a blended dish from this round')} onClick={()=>onRound(x.round)}>{t('第 '+x.round+' 轮','Round '+x.round)}</button>)}</div>
  </div>
  <p>{t('这张图由初始策略 v0 处理。整轮汇总之后才提出候选策略，单张图不会触发一次更新。','The parent policy v0 processed this plate. A candidate is proposed after aggregating the whole round, never from one plate alone.')}</p>
  <div className="mx-process">
   {[
    [Database,t('训练反馈','Feedback'),r.n_train+t(' 张训练图',' dishes'),r.eligible+t(' 张可参与融合校准',' eligible for calibration')],
    [GitBranch,t('候选策略','Candidate'),r.parent+' → '+r.version,t('更新融合权重与规则','Adjust weights & rules')],
    [ShieldCheck,t('验证门控','Validation'),fmt(r.gate_pmae,4)+'%','PMAE · '+r.gate_n+t(' 张筛选图',' validation dishes')],
    [RotateCcw,t('回滚','Rewind'),t('保留 ','Keep ')+r.selected,'v0 · '+fmt(data.baseline.gate_pmae,4)+'%']
   ].map(([Icon,tag,v,d],i)=><React.Fragment key={tag}>{i>0&&<span className="mx-path"><ArrowRight size={18}/></span>}<div className="mx-stage"><small><Icon size={16}/>{tag}</small><b>{v}</b><span>{d}</span></div></React.Fragment>)}
  </div>
  <div className="mx-gate"><span>{t('本轮 PMAE 比初始策略高 ','PMAE rose by ')}{fmt(r.gate_pmae-data.baseline.gate_pmae,4)}{t(' 个百分点，未达标。三轮均回滚，最终使用 v0。',' pp. All three proposals were rolled back. The final policy stayed at v0.')}</span><button onClick={()=>setOpen(!open)} aria-expanded={open}>{t('策略变更明细','Policy changes')}<ChevronDown size={16}/></button></div>
  {open&&<div className="mx-changes">
    <p><b>SKILL.md</b> {en?r.added_rule:r.round===1?'重量冲突超过 35% 时沿用专家结果。':'混合菜品沿用专家结果。'}</p>
    <p><b>calibration.json</b> {t('重量 / 热量 / 蛋白质 / 脂肪 / 碳水','Weight / calories / protein / fat / carbs')}<br/>{data.baseline.alpha.join(' · ')}　→　{r.alpha.join(' · ')}</p>
    <p><b>aliases.json</b> {t('本轮没有新增别名。','No aliases added.')}</p>
    <p>{t('验收条件为 PMAE 至少下降 0.05 个百分点，异常回退率不高于 5%。训练图分三批，仅知识库排除当前批次。W2 曾在全部训练图上训练。','The gate requires at least 0.05 pp lower PMAE and at most 5% fallback. Only the knowledge base excluded the current partition. W2 was trained on all training images.')}</p>
   </div>}
 </div>
}
