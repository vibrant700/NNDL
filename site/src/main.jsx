import React,{useState,useEffect} from 'react'
import {createRoot} from 'react-dom/client'
import {Sun,Moon,Github,ArrowUp,ArrowUpRight,ScanText,ChartNoAxesColumn,Leaf,Sparkles,Menu,X,CirclePlay,CirclePause,ArrowRight,Workflow,Languages} from 'lucide-react'
import './base.css'
import Playground from './Playground.jsx'
import Methods from './Methods.jsx'
import Results from './Results.jsx'
import Ink from './Ink.jsx'
import './pages.css'
const github='https://github.com/vibrant700/NNDL'
const names=['Overview','Playground','Methods','Results']
const hrefs=['index','playground','methods','results']
const page=document.body.dataset.page||'index'
const active=hrefs.indexOf(page)
const methodIds=['task1','task2','task3-rl','task3-challenge']
const hashToMethod={task1:0,caption:0,task2:1,recipe:1,'task3-rl':2,rl:2,'task3-challenge':3,depth:3,agent:3,trace:3,geometry:3}
const methodIndex=()=>hashToMethod[location.hash.slice(1)]??0
const route=new URLSearchParams(location.search)
const pref=key=>{try{return localStorage.getItem('plate-'+key)==='1'}catch{return false}}
const legacy={playground:'playground.html',methods:'methods.html',agent:'methods.html#agent',results:'results.html'}
if(page==='index'&&Object.hasOwn(legacy,location.hash.slice(1)))location.replace(legacy[location.hash.slice(1)])
const colors=['var(--blue)','var(--teal)','var(--purple)','var(--amber)']
const taskLabels=en=>en?['Task 1','Task 2','Task 3 · RL','Task 3 · Challenge']:['任务一','任务二','任务三强化学习','任务三极限挑战']
function Logo(){return <a className="logo" href="./index.html"><img src="./mark.svg" width="34" height="34" alt=""/>Beyond <em>the</em> Plate</a>}
function Nav({en,setEn,dark,setDark}){
 const [open,setOpen]=useState(false)
 useEffect(()=>{
   const escape=e=>{if(e.key==='Escape')setOpen(false)}
   window.addEventListener('keydown',escape)
   return ()=>window.removeEventListener('keydown',escape)
 },[])
 return <header><div className="wrap nav">
   <Logo/>
   <nav className={open?'open':''}>{names.map((n,i)=><a key={n} aria-current={i===active?'page':undefined} onClick={()=>setOpen(false)} href={'./'+hrefs[i]+'.html'}>{n}</a>)}</nav>
   <div className="utilities">
    <button title={en?'切换到中文':'Switch to English'} onClick={()=>setEn(!en)}><Languages size={17}/>{en?'中':'EN'}</button>
    <i/><a title="GitHub · vibrant700/NNDL" href={github} aria-label="GitHub" target="_blank" rel="noreferrer"><Github size={19}/></a>
    <button title={en?'Change theme':'切换明暗主题'} aria-label={en?'Change theme':'切换明暗主题'} onClick={()=>setDark(!dark)}>{dark?<Sun size={19}/>:<Moon size={18}/>}</button>
    <button className="nav-trigger" aria-label="Menu" aria-expanded={open} onClick={()=>setOpen(!open)}>{open?<X/>:<Menu/>}</button>
   </div>
 </div></header>
}
function Waves(){
 return <svg className="waves" viewBox="0 0 1440 820" preserveAspectRatio="none" aria-hidden="true">
  <defs><linearGradient id="wave"><stop stopColor="#597ad2"/><stop offset=".25" stopColor="#83abcf"/><stop offset=".54" stopColor="#9ba2c0"/><stop offset=".78" stopColor="#c4a16f"/><stop offset="1" stopColor="#6399ca"/></linearGradient></defs>
  <g fill="none" stroke="url(#wave)" strokeWidth=".78">
    {Array.from({length:43},(_,i)=><path key={i} d={'M-50 '+(530+4.1*i)+' C200 '+(375+i*6.5)+' 285 '+(805-i*8.8)+' 528 '+(578-i*.7)+' S964 '+(525+i*6)+' 1150 '+(543-i*.9)+' S1370 '+(482+i*4.6)+' 1500 '+(630-i*5.2)}/>)}
    {Array.from({length:23},(_,i)=><path opacity=".68" key={'t'+i} d={'M-100 '+(225+6*i)+' C65 '+(170-6*i)+' 137 '+(102+3*i)+' 391 '+(230+i*2)+' M970 '+(210-i*3)+' C1268 '+(20+12*i)+' 1330 '+(330-3*i)+' 1550 '+(120-i*2)}/>)}
  </g></svg>
}
function Plates({en}){
 const [slide,setSlide]=useState(0)
 const [paused,setPaused]=useState(()=>matchMedia('(prefers-reduced-motion: reduce)').matches),[hover,setHover]=useState(false)
 const list=[3782,3276,4437,563,4573,3985,273,2225]
 const {captions}=window.DEMO_DATA
 useEffect(()=>{if(paused||hover)return;const t=setInterval(()=>{if(!document.hidden && window.scrollY<670)setSlide(i=>(i+1)%list.length)},8500);return()=>clearInterval(t)},[paused,hover])
 return <div className="plate-wrap" onMouseEnter={()=>setHover(true)} onMouseLeave={()=>setHover(false)} onFocus={()=>setHover(true)} onBlur={()=>setHover(false)}>
  <div className="atlas">
  <svg viewBox="0 0 1160 415" className="orbits" aria-hidden="true">
    <g fill="none" stroke="currentColor">
     <path d="M0 228 Q 120 340 350 197 T 795 187 T 1160 215" strokeDasharray="2 5"/>
     <path d="M-50 191 Q 95 83 280 164 T 631 221 T 981 170 Q 1102 220 1210 120" opacity=".45"/>
     <ellipse cx="580" cy="208" rx="380" ry="117" transform="rotate(-7 580 208)" opacity=".45"/>
     <ellipse cx="580" cy="208" rx="364" ry="106" transform="rotate(-7 580 208)" strokeDasharray="3 6"/>
    </g>
    {[[225,160],[349,285],[927,125],[1040,217],[860,296],[335,97],[146,302]].map(([x,y],i)=><g key={x} transform={'translate('+x+' '+y+')'} fill={['#3b62b9','#2b917f','#835ec4','#dc983c'][i%4]}><circle r="8" opacity=".09"/><circle r="3.2"/></g>)}
  </svg>
  <div className="ring" aria-hidden="true"><svg viewBox="0 0 400 400"><g transform="translate(200 200)">
  {[181,190,198].map((r,i)=><circle r={r} key={r} fill="none" stroke="currentColor" strokeOpacity={i===2?.22:.36} strokeDasharray={i===0?'1 3':undefined} strokeWidth=".8"/>)}
  <g className="spinning">{Array.from({length:150},(_,i)=><line key={i} transform={'rotate('+i*2.4+')'} x1="0" y1="-187" x2="0" y2={i%5===0?-176:-182} stroke={['#3357ad','#287e73','#7854b8','#c08337'][Math.floor(i/38)%4]} strokeWidth="1.7" strokeLinecap="round" opacity={i%5===0?.95:.56}/>)}<circle cy="-198" r="4" fill="#db923d"/></g></g></svg></div>
  {[-2,-1,0,1,2].map((p)=>{
   const id=list[(slide+list.length+p)%list.length]
   const idx=captions.findIndex(t=>t.id===id),t=captions[idx]
   return <a key={p} href={'./playground.html?dish='+id} className={'plate p'+(p+2)} aria-label={(en?'Explore ':'查看样例 · ')+(en?t.name:t.zh)}>
    <span className="photo"><img key={id} loading="eager" alt="" style={{objectPosition: id===3276?'60% center':'center'}} src={t.image}/></span>
    <span className="foodname">{t.name}<ArrowUpRight size={13} strokeWidth={1.8}/></span>
   </a>})}
  </div>
  <div className="atlas-foot">
    <div className="atlas-tags">{taskLabels(en).map((v,i)=><a key={v} href={'./playground.html?task='+i}><span><i style={{background:colors[i]}}/>{v}</span></a>)}</div>
    <div className="pager"><button aria-label={paused?'Play':'Pause'} onClick={()=>setPaused(!paused)}>{paused?<CirclePlay/>:<CirclePause/>}</button><span>{String(slide+1).padStart(2,'0')} / 08</span><button onClick={()=>setSlide((slide+1)%list.length)} aria-label={en?'Next dishes':'下一组菜品'}><ArrowRight size={19}/></button></div>
  </div>
 </div>
}
function App(){
 const [en,setEn]=useState(()=>pref('en')),[dark,setDark]=useState(()=>pref('dark'))
 const [task,setTask]=useState(()=>[1,2,3].includes(+route.get('task'))?+route.get('task'):0)
 const [captionIdx,setCaptionIdx]=useState(()=>Math.max(0,window.DEMO_DATA.captions.findIndex(d=>d.id===+route.get('dish')))),[dishIdx,setDishIdx]=useState(0)
 const [method,setMethod]=useState(methodIndex)
 const [resTask,setResTask]=useState(()=>[1,2,3].includes(+route.get('task'))?+route.get('task'):0)
 const t=(a,b)=>en?b:a
 const activeTask=page==='playground'?task:page==='methods'?method:page==='results'?resTask:-1
 const footerInfo=activeTask===0||activeTask===2
  ?{name:'Food500Cap',split:t('共 24,815 张 · 训练集 17,889 / 验证集 1,988 / 测试集 4,938（官方 8:2 划分，训练集 9:1 拆出验证集）','24,815 images · Train 17,889 / Val 1,988 / Test 4,938 (official 8:2 split; 9:1 train/val)')}
  :activeTask===1||activeTask===3
   ?{name:'Nutrition5k',split:t('共 3,258 张 · 训练集 2,338 / 验证集 414 / 测试集 506（官方测试集 506 张，训练集 85:15 拆出验证集）','3,258 dishes · Train 2,338 / Val 414 / Test 506 (official 506 test; 85:15 train/val)')}
   :{name:'Food500Cap  /  Nutrition5k',split:t('Food500Cap：17,889 / 1,988 / 4,938 · Nutrition5k：2,338 / 414 / 506','Food500Cap: 17,889 / 1,988 / 4,938 · Nutrition5k: 2,338 / 414 / 506')}
 useEffect(()=>{
   document.documentElement.lang=en?'en':'zh-CN'
   document.documentElement.dataset.theme=dark?'dark':'light'
   try {localStorage.setItem('plate-en',en?'1':'0');localStorage.setItem('plate-dark',dark?'1':'0')}catch{}
 },[en,dark])
 useEffect(()=>{
   const jump=()=>{
     if(page==='methods'){setMethod(methodIndex());if(location.hash!=='#trace'&&location.hash!=='#agent'&&location.hash!=='#geometry')window.scrollTo({top:0,behavior:'instant'})}
     if(page==='index'&&Object.hasOwn(legacy,location.hash.slice(1)))location.replace(legacy[location.hash.slice(1)])
   }
   window.addEventListener('hashchange',jump);return()=>window.removeEventListener('hashchange',jump)
 },[])
 return <>
  <Ink/>
  <Nav {...{en,setEn,dark,setDark}}/>
  <main>
   {page==='index'&&<section id="overview" className="hero">
    <Waves/>
    <div className="wrap">
     <div className="hero-copy">
      <h1>Beyond <em>the</em> Plate</h1>
      <p className="hero-sub">From Visual Perception to Nutritional Understanding</p>
      <p className="lead">{t('从任务一图像描述、任务二食材预测，到任务三强化学习与整盘营养极限挑战。','From food captioning and ingredient analysis to GRPO reinforcement learning and plate-level nutrition.')}</p>
      <div className="ctas">
       <a className="action" href="./playground.html">{t('探索样例','Explore demo')}<ArrowRight size={17}/></a>
       <a className="action secondary" href="./methods.html#trace"><Workflow size={17}/>{t('查看 Agent 轨迹','Agent traces')}</a>
      </div>
     </div>
     <Plates en={en}/>
    </div>
   </section>}
   {page==='playground'&&<section id="playground" className="wrap block" style={{'--accent':colors[task]}}>
    <div className="section-head"><h2>Play<em>ground</em></h2><span>{t('真实测试样本 · 离线预计算结果','Test samples · Precomputed predictions')}</span></div>
    <div className="tabs">{[ScanText,Leaf,Sparkles,ChartNoAxesColumn].map((I,i)=><button key={i} aria-pressed={task===i} onClick={()=>setTask(i)} style={{'--tab':colors[i]}}><I size={19}/><span>{taskLabels(en)[i]}</span></button>)}</div>
    <Playground {...{en,task,setTask,captionIdx,setCaptionIdx,dishIdx,setDishIdx}}/>
   </section>}
   {page==='methods'&&<Methods {...{en,method}} setMethod={i=>{setMethod(i);location.hash=methodIds[i]}}/>}
   {page==='results'&&<Results en={en} onTaskChange={setResTask}/>}
  </main>
  <footer className="wrap"><div><Logo/><p>{t('北京邮电大学 · 神经网络与深度学习课程设计','BUPT · Neural Networks & Deep Learning')}</p></div>
  <div className="credits"><span>{footerInfo.name}</span><p>{footerInfo.split}</p></div>
  <button onClick={()=>window.scrollTo(0,0)} className="top">{t('回到顶部','Back to top')}<ArrowUp size={16}/></button></footer>
 </>
}
createRoot(document.getElementById('root')).render(<App/>)
