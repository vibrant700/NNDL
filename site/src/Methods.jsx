import React,{useState,useEffect,useRef} from 'react'
import {ScanText,Leaf,Sparkles,Network,ArrowRight,ChevronLeft,ChevronRight,Play,Pause,RotateCcw,Search,ChevronDown,OctagonAlert,Database,ScanLine,ClipboardCheck,Calculator,GitBranch,ShieldCheck,MousePointerClick,Columns2,ArrowDown} from 'lucide-react'
import CaptionFigure from './CaptionFigure.jsx'
import RecipeFigure from './RecipeFigure.jsx'
import RlFigure from './RlFigure.jsx'
import DepthFigure from './DepthFigure.jsx'
import PiFigure from './PiFigure.jsx'
import { PI_WORKFLOW } from './piWorkflowData.js'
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
    {pair&&<button className="fg-btn" aria-pressed={compare} onClick={()=>setCompare(!compare)}><Columns2 size={16}/>{compare?t('单图查看','Single view'):isPi?t('并排查看','Side by side'):t('并排对比','Compare')}</button>}</div>
   </div>
   {compare&&pair?<div className="fg-split">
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
     <FigureStage key="m3-pi" id="agent" Component={PiFigure} en={en}
      extraAction={<a className="fg-btn" href="#trace"><ArrowDown size={15}/>{t('逐图回放','Traces')}</a>}/>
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
  <Evidence row={row} r={r} en={en} key={row.dish_id}/>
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

function ToolFlowMap({en,onPickOutcome}){
 const t=choose(en)
 const [hover,setHover]=useState(null)
 const wf=PI_WORKFLOW
 const total=wf.total
 const topCounts={segment:total,refine:wf.refined,lookup:total-wf.ineligible_geo_cov,physics:total-wf.ineligible_geo_cov-wf.ineligible_kb,commit:wf.blend_light+wf.blend_medium}
 const botCounts={cov_block:wf.ineligible_geo_cov,kb_block:wf.ineligible_kb,guard_block:wf.ineligible_phys_guard,blend_light:wf.blend_light,blend_medium:wf.blend_medium}

 const topNodes=[
  {id:'segment',x:128,title:'1. segment_and_measure',code:t('逐框 SAM 掩码积分 V_k','Per-box SAM V_k')},
  {id:'refine',x:344,title:'1\'. refine_boxes',code:t('覆盖 <65% 自动补框','Auto box refine')},
  {id:'lookup',x:560,title:'2. lookup_foods',code:t('查库 + 消歧 (225 张)','KB + rename (225)')},
  {id:'physics',x:776,title:'3. compute_recipe',code:t('物理汇总与常识自检','Physics & 25% guard')},
  {id:'commit',x:992,title:'4. commit (动态选档)',code:t('第 5 组交叉核验融合','G5 cross-check')},
 ]
 const botNodes=[
  {id:'cov_block',x:128,title:t('1. 几何与覆盖率未通过','1. Coverage check fails'),sub:t('keep_expert → 沿用 G5','keep_expert → keep G5'),filter:'keep_expert',tone:'muted'},
  {id:'kb_block',x:344,title:t('2. 密度完整性未通过','2. Density check fails'),sub:t('keep_expert → 沿用 G5','keep_expert → keep G5'),filter:'keep_expert',tone:'muted'},
  {id:'guard_block',x:560,title:t('3. 基本物理常识/25%拦截','3. Physics/25% guard'),sub:t('keep_expert → 沿用 G5','keep_expert → keep G5'),filter:'keep_expert',tone:'muted'},
  {id:'blend_light',x:776,title:t('轻度融合 (blend_light)','Light blend (8%)'),sub:'α = 0.08 · ŷ = 0.92e + 0.08r',filter:'blend',tone:'green'},
  {id:'blend_medium',x:992,title:t('中度融合 (blend_medium)','Medium blend (16%)'),sub:'α = 0.16 · ŷ = 0.84e + 0.16r',filter:'blend',tone:'green'},
 ]
 const pct=n=>((n/total)*100).toFixed(1)+'%'
 const allEdges=[]
 for(const tn of topNodes){
  for(const bn of botNodes){
   const c=wf.edges[tn.id+'|'+bn.id]||0
   if(c>0)allEdges.push({tid:tn.id,bid:bn.id,tx:tn.x,bx:bn.x,c,isBlend:bn.tone==='green'})
  }
 }
 const activeCount=hover?(hover.side==='top'?topCounts[hover.id]:botCounts[hover.id]):0

 return <div className="mx-flow">
  <div className="mx-flow-head">
   <span>{t(`第 6 组测试集工作流分流统计（${total} 张 · 平均 3D 体积覆盖率 ${(wf.mean_coverage*100).toFixed(1)}%）`,`Group 6 test workflow routing (${total} dishes · ${(wf.mean_coverage*100).toFixed(1)}% mean 3D coverage)`)}</span>
   <small>{t('仅画终止分流连线 · 悬停节点看精确张数','Terminal decision edges only · Hover any node for exact counts')}</small>
  </div>
  <svg viewBox="0 0 1120 342" role="img" aria-label={t('Pi-Agent 测试集工作流分流图','Pi-Agent test workflow routing')}>
   <defs>
    <marker id="tf-arr" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto" markerUnits="userSpaceOnUse">
     <path d="M0 0.5 L6.5 3.5 L0 6.5 Z" fill="#94a3b8"/>
    </marker>
   </defs>
   <rect x="20" y="54" width="1080" height="62" rx="10" fill="#f5f6fa"/>
   <rect x="20" y="232" width="1080" height="62" rx="10" fill="#f5f6fa"/>
   {topNodes.slice(0,-1).map((n,i)=><line key={n.id} x1={n.x+88} y1={85} x2={topNodes[i+1].x-90} y2={85} stroke="#94a3b8" strokeWidth="1.4" markerEnd="url(#tf-arr)"/>)}
   {allEdges.map(e=>{
    const hit=hover?((hover.side==='top'&&hover.id===e.tid)||(hover.side==='bot'&&hover.id===e.bid)):true
    const wGlobal=e.c/total
    const wLocal=activeCount?e.c/activeCount:wGlobal
    const sw=hover?(hit?1.5+Math.pow(wLocal,0.65)*4.6:0.8):(0.9+Math.pow(wGlobal,0.72)*5.2)
    const op=hover?(hit?0.34+Math.pow(wLocal,0.55)*0.66:0.045):(0.14+Math.pow(wGlobal,0.75)*0.76)
    const col=e.isBlend?'#059669':'#6d4fc2'
    const d=`M${e.tx} 109 C${e.tx} 174, ${e.bx} 174, ${e.bx} 239`
    return <path key={e.tid+'-'+e.bid} d={d} fill="none" stroke={col} strokeWidth={sw.toFixed(2)} strokeOpacity={op.toFixed(3)} strokeLinecap="round" style={{transition:'stroke-opacity .18s, stroke-width .18s'}}/>
   })}
   {hover&&allEdges.filter(e=>(hover.side==='top'&&hover.id===e.tid)||(hover.side==='bot'&&hover.id===e.bid)).map(e=>{
    const [px,py]=bezierPt(e.tx,109,e.bx,239,hover.side==='top'?0.76:0.24)
    const col=e.isBlend?'#059669':'#5b3fb3'
    const label=e.c.toLocaleString('en')+(en?'':' 张')
    return <g key={'lbl-'+e.tid+'-'+e.bid} style={{pointerEvents:'none'}}>
     <rect x={px-31} y={py-11} width={62} height={22} rx={11} fill="#fff" stroke={col} strokeWidth="1.2"/>
     <text x={px} y={py+4} textAnchor="middle" fontSize="11.5" fontWeight="650" fill={col}>{label}</text>
    </g>
   })}
   {topNodes.map(n=>{
    const c=topCounts[n.id]||0
    const active=hover?.side==='top'&&hover.id===n.id
    return <g key={n.id} className="mx-flow-node" onMouseEnter={()=>setHover({side:'top',id:n.id})} onMouseLeave={()=>setHover(null)}>
     <text x={n.x} y={24} textAnchor="middle" fontSize="12.5" fontWeight="650" fill={active?'#5b3fb3':'#1e293b'}>{c.toLocaleString('en')}{en?'':' 张'} · {pct(c)}</text>
     <text x={n.x} y={42} textAnchor="middle" fontSize="11" fill="#64748b">{n.code}</text>
     <rect x={n.x-86} y={62} width={172} height={46} rx={8} fill="#fff" stroke={active?'#6d4fc2':'#cbd5e1'} strokeWidth={active?2.2:1.2}/>
     <text x={n.x} y={90} textAnchor="middle" fontSize="12" fontWeight="620" fill={active?'#4c2f9e':'#0f172a'}>{n.title}</text>
    </g>
   })}
   {botNodes.map(n=>{
    const c=botCounts[n.id]||0
    const active=hover?.side==='bot'&&hover.id===n.id
    const stroke=n.tone==='green'?(active?'#047857':'#10b981'):(active?'#6d4fc2':'#cbd5e1')
    const fill=n.tone==='green'?'#ecfdf5':'#fff'
    const textCol=n.tone==='green'?'#065f46':'#0f172a'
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

function Evidence({row,r,en}){
 const t=choose(en), n=row.trace.length, s=row.trace[n-1]
 const fields=en?['Weight','Calories','Protein','Fat','Carbs']:names
 const recipe=row.trace.filter(k=>k.result.blend).at(-1)
 const calc=recipe?.result
 const geometry=row.trace.filter(k=>k.result.volume_cm3!=null).at(-1)?.result
 return <div className="mx-evidence">
  <div className="mx-readout" aria-live="polite">
    <div className="mx-kicker">{row.dish_id} &nbsp; · &nbsp; {t('第 '+r.round+' 轮','Round '+r.round)} &nbsp; / &nbsp; {t('提交决策 (commit)','Commit decision')}</div>
    <h4>{status(row.status,en)}</h4>
    {row.status==='blend'&&calc?<p>{t('估计体积','Estimated volume')} {fmt(geometry?.volume_cm3)} cm³ · {recipe.action.items.map(o=>getAlt(o.food,en)+' '+fmt(o.share*100,0)+'%').join(' / ')}<br/>
     {t('热量估计采用','Calorie estimate uses')} {fmt((1-calc.alpha[1])*100,0)}% W2 + {fmt(calc.alpha[1]*100,0)}% {t('配方核算值','recipe estimate')}</p>:<p>{row.reason}</p>}
    {row.status==='fallback'&&<p>{t('未能成功提交，系统回退至专家初值。','No valid commit. The system fell back to the expert.')}</p>}
    {calc&&row.status==='blend'&&<div className="mx-math">{fmt(row.expert[1],2)} × {fmt(1-calc.alpha[1],2)} + {fmt(calc.recipe[1],2)} × {fmt(calc.alpha[1],2)} ≈ <b>{fmt(row.prediction[1])} kcal</b></div>}
    {row.status==='blend'&&<details><summary>{t('查看 Agent 提交理由','Agent decision rationale')}</summary><p lang="en">{row.reason}</p></details>}
    <details><summary>{t('查看原始输入与输出','View raw inputs and outputs')}</summary><pre>{JSON.stringify(s||{dish_id:row.dish_id,expert:row.expert},null,2)}</pre></details>
  </div>
  <table className="mx-numbers">
   <thead><tr><th>{t('指标','Measure')}</th><th>W2</th><th>{t('最终值','Final')}</th><th>{t('修正量','Change')}</th><th>{t('标注','Label')}</th></tr></thead>
   <tbody>{fields.map((k,j)=><tr key={k}><td>{k} <small>{unit(j)}</small></td><td>{fmt(row.expert[j])}</td><td><strong>{fmt(row.prediction[j])}</strong></td><td>{(row.delta[j]>0?'+':'')+fmt(row.delta[j],2)}</td><td>{fmt(row.target[j])}</td></tr>)}</tbody>
  </table>
 </div>
}

function Feedback({en}){
 const t=choose(en)
 const wf=PI_WORKFLOW
 const [rsiRound,setRsiRound]=useState(2)
 const isR2=rsiRound===2
 const stages=isR2?[
  [Database,t('训练集误差挖掘','Error Mining'),t('80 张新训练图','80 fresh train dishes'),t('在 v1 基础上抽取 Top-8 高误差案例','Top-8 high-error cases on v1')],
  [GitBranch,t('策略生成','SKILL Synthesis'),'v1 → v2',t('新增 2 条案例纠偏规则（累计 4 条）','+2 case-grounded lessons (4 total)')],
  [ShieldCheck,t('414 图验证门控','414-Dish Val Gate'),fmt(wf.val_v2_pmae,4)+'%',t('优于 v1 (','Beats v1 (')+fmt(wf.val_v1_pmae,4)+'%) · '+t('较 v0 降 ','−')+'0.0501 pp'],
  [RotateCcw,t('验证通过 · 测试','Validated · Test'),t('评估中','Evaluating'),t('v1 已达 ','v1 at ')+fmt(wf.test_agent_pmae,4)+'% · '+t('v2 506 图运行中','v2 506-dish test running')]
 ]:[
  [Database,t('训练集误差挖掘','Error Mining'),t('80 张训练图','80 train dishes'),t('抽取 Top-8 典型高误差案例','Top-8 high-error cases')],
  [GitBranch,t('策略生成','SKILL Synthesis'),'v0 → v1',t('生成 2 条案例纠偏规则','2 case-grounded lessons')],
  [ShieldCheck,t('414 图验证门控','414-Dish Val Gate'),fmt(wf.val_v1_pmae,4)+'%',t('优于 v0 (','Beats v0 (')+fmt(wf.val_v0_pmae,4)+'%) & G5 ('+fmt(wf.val_expert_pmae,4)+'%)'],
  [RotateCcw,t('验证通过 · 测试','Validated · Test'),fmt(wf.test_agent_pmae,4)+'%',t('相对 G5 (23.4206%) 再降 0.1873 pp','−0.1873 pp vs. G5 (23.4206%)')]
 ]
 return <div className="mx-feedback" id="round-feedback">
  <div className="mx-fb-head">
   <h3>{t('案例反思式 RSI：从训练误差案例到 SKILL.md 更新','Case-Driven RSI: Training Error Cases → SKILL.md Update')}</h3>
   <div>{[1,2].map(k=><button key={k} aria-pressed={rsiRound===k} onClick={()=>setRsiRound(k)}>{t('第 '+k+' 轮','Round '+k)}</button>)}</div>
  </div>
  <p>{t('从训练集高误差案例中总结视觉与框选纠偏经验写入 SKILL.md 并注入提示词，经 414 张验证集门控验收后应用于 506 张测试集。','Synthesizes visual and localization lessons from high-error training cases into SKILL.md, validates on 414 held-out dishes, and evaluates on 506 test dishes.')}</p>
  <div className="mx-process">
   {stages.map(([Icon,tag,v,d],i)=><React.Fragment key={tag}>{i>0&&<span className="mx-path"><ArrowRight size={18}/></span>}<div className="mx-stage"><small><Icon size={16}/>{tag}</small><b>{v}</b><span>{d}</span></div></React.Fragment>)}
  </div>
  <div className="mx-changes">
   {isR2?<>
    <p><b>SKILL.md · Lesson 3</b> {t('案例 dish_1563307519：橄榄油（olive oil）边界框纳入了周围食材，掩码体积 104.31 cm³，实际仅 1.9 cm³ → 对高密度油脂与调味品需收紧边界框，避免混入相邻食材。','Case dish_1563307519: olive oil bounding box included surrounding items (104.31 cm³ vs. 1.9 cm³ expected) — tighten boxes around dense oils and dressings.')}</p>
    <p><b>SKILL.md · Lesson 4</b> {t('案例 dish_1562602918：红薯（sweet potato）未单独识别而被并入西瓜（watermelon）体积区域 → 遇到外观色泽相近食材需细粒度区分并独立框选。','Case dish_1562602918: sweet potato was merged into the watermelon region — distinguish visually similar foods and localize them separately.')}</p>
    <p><b>{t('验证集演进 (414 张)','Val progression (414)')}</b> {t(`第 5 组 ${fmt(wf.val_expert_pmae,4)}% → v0 ${fmt(wf.val_v0_pmae,4)}% → v1 ${fmt(wf.val_v1_pmae,4)}% → v2 ${fmt(wf.val_v2_pmae,4)}%（两轮均通过验证门控）。`,`G5 ${fmt(wf.val_expert_pmae,4)}% → v0 ${fmt(wf.val_v0_pmae,4)}% → v1 ${fmt(wf.val_v1_pmae,4)}% → v2 ${fmt(wf.val_v2_pmae,4)}% (both rounds passed validation gate).`)}</p>
   </>:<>
    <p><b>SKILL.md · Lesson 1</b> {t('案例 dish_1567110631：生菜（lettuce）叶片蓬松空隙大，掩码体积 888.67 cm³ 导致白盒算重偏高，实际仅 217.28 g → 遇到叶菜类需注意空隙膨胀、保守融合。','Case dish_1567110631: lettuce leaves have large air gaps (888.67 cm³ vs. 217.28 g actual) — avoid over-trusting raw volume on leafy greens.')}</p>
    <p><b>SKILL.md · Lesson 2</b> {t('案例 dish_1565210009：鸡肉块（chicken）堆叠遮挡导致单框掩码体积偏低（287.38 cm³）→ 遇到成堆叠放的主菜需仔细检查框选范围与融合档位。','Case dish_1565210009: overlapping chicken pieces underestimated volume (287.38 cm³) — refine box coverage on clustered main proteins.')}</p>
    <p><b>{t('测试集分布 (506 张)','Test split (506)')}</b> {t(`平均 3D 体积覆盖率 ${(wf.mean_coverage*100).toFixed(2)}% · 轻度融合 (8%) ${wf.blend_light} 张 · 中度融合 (16%) ${wf.blend_medium} 张 · 沿用第 5 组 ${wf.total-wf.blend_light-wf.blend_medium} 张 · 0% 异常回退。`,`Mean 3D coverage ${(wf.mean_coverage*100).toFixed(2)}% · Light blend (8%): ${wf.blend_light} · Medium blend (16%): ${wf.blend_medium} · Keep G5: ${wf.total-wf.blend_light-wf.blend_medium} · 0% fallback.`)}</p>
   </>}
  </div>
 </div>
}
