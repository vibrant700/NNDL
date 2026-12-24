import React,{useState,createContext,useContext,useEffect,useRef,useId} from 'react'
import {MousePointerClick,Maximize2,X,Minus,Plus,RotateCcw} from 'lucide-react'
import './figures.css'

const Diagram=createContext(null)
const color=(tone,key='')=>'var(--fig-'+tone+key+')'
const palette=['panel','blue','teal','orange','purple','gray','red','navy']
const keyId=s=>s.replace(/[^a-zA-Z0-9_-]/g,'')

export function Hot({label,info,active=false,onSelect,children}){
 const {pick,selected}=useContext(Diagram)
 const id=useId()
 if(!info&&!onSelect)return <g>{children}</g>
 const isChosen=selected===id||active
 const activate=()=>{if(info)pick({label,info,id});onSelect?.()}
 return <g className={'fg-hot'+(isChosen?' chosen':'')} tabIndex="0" role="button" aria-label={label} aria-pressed={isChosen} onClick={activate} onKeyDown={e=>{
   if(e.key==='Enter'||e.key===' '){e.preventDefault();activate()}
 }}><title>{[label,typeof info==='string'?info:''].filter(Boolean).join(' · ')}</title>{children}</g>
}

function renderMath(node){
 if(typeof node!=='string'||(!node.includes('_{')&&!node.includes('^{')))return node
 const out=[], re=/([_^])\{([^}]+)\}/g
 let last=0, m, idx=0
 while((m=re.exec(node))){
  if(m.index>last)out.push(node.slice(last,m.index))
  const isSup=m[1]==='^'
  out.push(<tspan key={idx++} baselineShift={isSup?'34%':'-24%'} fontSize="74%">{m[2]}</tspan>)
  last=m.index+m[0].length
 }
 if(last<node.length)out.push(node.slice(last))
 return out
}

export function Txt({x,y,size=15,tone='gray',bold=false,anchor='middle',children,...props}){
 return <text x={x} y={y} textAnchor={anchor} dominantBaseline="central" fontWeight={bold?650:480} fontSize={size} fill={color(tone,'-ink')} {...props}>{renderMath(children)}</text>
}

export function Panel({x,y,w,h,title,badge,tone='panel',dashed=false}){
 return <g>
  <rect x={x} y={y} width={w} height={h} rx={12} fill={color(tone)} fillOpacity={tone==='panel'?'.72':'.18'} stroke={color(tone,'-line')} strokeOpacity={tone==='panel'?'.88':'.55'} strokeWidth="1.3" strokeDasharray={dashed?'6 4':undefined}/>
  {title&&<Txt x={x+15} y={y+22} anchor="start" bold size={15.5} tone={tone}>{title}</Txt>}
  {badge&&<Txt x={x+w-14} y={y+22} anchor="end" size={12} tone="gray">{badge}</Txt>}
 </g>
}

export function Box({x,y,w,h,title,sub,tone='blue',size=15.5,subSize=12.5,dashed=false,rx=7,active=false,info,onSelect,children}){
 const yc=y+h/2
 return <Hot label={title} info={info} active={active} onSelect={onSelect}>
  <rect x={x} y={y} width={w} height={h} rx={rx} fill={color(tone)} stroke={color(tone,'-line')} strokeWidth="1.45" strokeDasharray={dashed?'5 3':undefined}/>
  {title&&<Txt x={x+w/2} y={yc-(sub?subSize*.64:0)} bold tone={tone} size={size}>{title}</Txt>}
  {sub&&<Txt x={x+w/2} y={yc+size*.64} size={subSize} tone={tone}>{sub}</Txt>}
  {children}
 </Hot>
}

export function Trapezoid({x,y,w,h,inset=18,title,sub,tone='blue',size=15,subSize=12,info}){
 const pts=`${x},${y} ${x+w},${y+inset} ${x+w},${y+h-inset} ${x},${y+h}`
 const yc=y+h/2
 return <Hot label={title} info={info}>
  <polygon points={pts} fill={color(tone)} stroke={color(tone,'-line')} strokeWidth="1.5" strokeLinejoin="round"/>
  {title&&<Txt x={x+w/2} y={yc-(sub?subSize*.62:0)} bold tone={tone} size={size}>{title}</Txt>}
  {sub&&<Txt x={x+w/2} y={yc+size*.62} size={subSize} tone={tone}>{sub}</Txt>}
 </Hot>
}

export function Cube3D({x,y,size=74,depth=18,cells=4,tone='blue',label,sub,info}){
 const dx=depth, dy=-depth*.72
 const front=`M${x} ${y} H${x+size} V${y+size} H${x} Z`
 const top=`M${x} ${y} L${x+dx} ${y+dy} H${x+size+dx} L${x+size} ${y} Z`
 const side=`M${x+size} ${y} L${x+size+dx} ${y+dy} V${y+size+dy} L${x+size} ${y+size} Z`
 const step=size/cells
 return <Hot label={label||'Feature Grid'} info={info}>
  <rect x={x} y={y} width={size+dx} height={size} fill="transparent"/>
  <path d={top} fill={color(tone)} stroke={color(tone,'-line')} strokeWidth="1.35" strokeLinejoin="round"/>
  <path d={side} fill={color(tone,'-line')} fillOpacity=".35" stroke={color(tone,'-line')} strokeWidth="1.35" strokeLinejoin="round"/>
  <path d={front} fill={color(tone)} stroke={color(tone,'-line')} strokeWidth="1.45"/>
  {Array.from({length:cells-1},(_,i)=>{
   const p=(i+1)*step
   return <g key={i} stroke={color(tone,'-line')} strokeOpacity=".68" strokeWidth="1">
    <line x1={x+p} y1={y} x2={x+p} y2={y+size}/>
    <line x1={x} y1={y+p} x2={x+size} y2={y+p}/>
    <line x1={x+p} y1={y} x2={x+p+dx} y2={y+dy}/>
    <line x1={x+size} y1={y+p} x2={x+size+dx} y2={y+p+dy}/>
   </g>
  })}
  {label&&<Txt x={x+size/2+3} y={y+size+19} bold size={14} tone="gray">{label}</Txt>}
  {sub&&<Txt x={x+size/2+3} y={y+size+37} size={12.5} tone={tone}>{sub}</Txt>}
 </Hot>
}

export function OpNode({x,y,r=13,symbol='+',tone='gray',info}){
 return <Hot label={symbol} info={info}>
  <circle cx={x} cy={y} r={r} fill="var(--paper)" stroke={color(tone,'-line')} strokeWidth="1.5"/>
  <Txt x={x} y={y-.5} bold size={16} tone={tone}>{symbol}</Txt>
 </Hot>
}

export function Pill({x,y,w,h=26,text,tone='blue',bold=true,size=12.5}){
 return <g>
  <rect x={x} y={y} width={w} height={h} rx={h/2} fill={color(tone)} stroke={color(tone,'-line')} strokeWidth="1.2"/>
  <Txt x={x+w/2} y={y+h/2} bold={bold} size={size} tone={tone}>{text}</Txt>
 </g>
}

export function Tokens({x,y,w,h,n=6,labels,tone='blue'}){
 const gap=4, l=(w-gap*(n-1))/n
 return <g>{Array.from({length:n},(_,i)=>{
  const xi=x+(l+gap)*i
  return <g key={i}>
   <rect x={xi} y={y} width={l} height={h} rx="3.5" fill={color(tone)} fillOpacity={labels?.92:(.38+.5*i/n)} stroke={color(tone,'-line')} strokeWidth="1.25"/>
   {labels?.[i]&&<Txt x={xi+l/2} y={y+h/2} bold size={12.5} tone={tone}>{labels[i]}</Txt>}
  </g>
 })}</g>
}

export function Photo({x,y,w,h,src,label}){
 const id='photo'+keyId(useId())
 return <g>
  <clipPath id={id}><rect x={x} y={y} width={w} height={h} rx="7"/></clipPath>
  <image x={x} y={y} width={w} height={h} clipPath={'url(#'+id+')'} href={src} preserveAspectRatio="xMidYMid slice"/>
  <rect x={x} y={y} width={w} height={h} rx="7" fill="none" stroke="var(--fig-gray-line)" strokeWidth="1.3"/>
  {label&&<Txt x={x+w/2} y={y+h+18} bold size={14} tone="gray">{label}</Txt>}
 </g>
}

export function Line({d,tone='gray',dashed=false,arrow=true,width=1.8,...props}){
 const {uid}=useContext(Diagram)
 return <path d={d} fill="none" stroke={color(tone,'-line')} strokeWidth={width} strokeLinejoin="round" strokeLinecap="round" strokeDasharray={dashed?'6 5':undefined} markerEnd={arrow?'url(#'+uid+tone+')':undefined} {...props}/>
}

function Drawing({en,title,children,height,zoom,onInspect,selected}){
 const uid='tip'+keyId(useId())
 return <Diagram.Provider value={{uid,pick:onInspect,selected}}>
  <div className="fg-scroll" tabIndex="0" aria-label={en?'Architecture diagram':'架构图'} style={{'--scale':zoom}}>
   <svg className="fg-canvas" width="1200" height={height} viewBox={'0 0 1200 '+height} role="group" aria-label={title}>
    <defs>{palette.map(t=><marker id={uid+t} key={t} orient="auto-start-reverse" refX="8.5" refY="5" viewBox="0 0 10 10" markerHeight="9.5" markerWidth="9.5" markerUnits="userSpaceOnUse">
     <path d="M0 0.5L9.5 5L0 9.5L2.1 5Z" fill={color(t,'-line')}/>
    </marker>)}</defs>
    {children}
   </svg>
  </div>
 </Diagram.Provider>
}

export function Figure({en,title,subtitle,modes=[],mode,onMode,height,legend=[],intro,delta,children}){
 const dialog=useRef(null), [full,setFull]=useState(false), [zoom,setZoom]=useState(1)
 const [note,setNote]=useState(null)
 const t=(cn,eng)=>en?eng:cn
 useEffect(()=>{setNote(null)},[mode,en])
 useEffect(()=>{
  if(!full)return
  const d=dialog.current
  d.showModal()
  document.body.classList.add('fg-open')
  return()=>{document.body.classList.remove('fg-open');d.close()}
 },[full])
 const caption=<div className="fg-explain" aria-live="polite">
    <MousePointerClick size={18}/>
    <div>{note?<><strong>{note.label}</strong> {note.info}</>:<><strong>{t('读图指南','Guide')}</strong> {intro}</>}</div>
    {note&&<button className="fg-icon" title={t('返回说明','Reset note')} aria-label={t('返回说明','Reset note')} onClick={()=>setNote(null)}><RotateCcw size={16}/></button>}
 </div>
 const legendRow=<div className="fg-labels">{legend.map(([tone,text])=><span key={text}><i style={{background:color(tone),borderColor:color(tone,'-line')}}/>{text}</span>)}</div>
 const plot=<Drawing {...{en,title,height,children,zoom}} onInspect={setNote} selected={note?.id}/>
 const controls=modes.length>1&&<div className="fg-choices" role="group" aria-label={t('切换实验路线','Switch model')}>
  {modes.map((name,i)=><button key={i} aria-pressed={i===mode} onClick={()=>onMode(i)}>{name}</button>)}
 </div>
 const button=(txt,Icon,fn,disabled)=><button className="fg-icon" title={txt} aria-label={txt} onClick={fn} disabled={disabled}><Icon size={17}/></button>
 const art=<>
  <div className="fg-header">
   <div><h3>{title}</h3>{subtitle&&<p>{subtitle}</p>}</div>
   <div className="fg-options">
    {full&&<>{button(t('缩小','Zoom out'),Minus,()=>setZoom(z=>z-.25),zoom<=.75)}
      <button className="fg-percent" onClick={()=>setZoom(1)}>{Math.round(zoom*100)}%</button>
      {button(t('放大','Zoom in'),Plus,()=>setZoom(z=>z+.25),zoom>=2.5)}</>}
    {full?button(t('关闭大图','Close diagram'),X,()=>setFull(false)):button(t('放大架构图','Expand diagram'),Maximize2,()=>{setNote(null);setZoom(1);setFull(true)})}
   </div>
  </div>
  <div className="fg-controls">{controls}{legendRow}</div>
  {delta&&<div className="fg-delta"><b>{t('对比要点','Key Δ')}</b><span>{delta}</span></div>}
  {plot}
  <div className="fg-hint">{t('左右滑动看全图，点选模块查看说明','Swipe to explore and tap a module')}</div>
  {caption}
 </>
 return <figure className="fg-plate">
  {full?<div style={{aspectRatio:'1200 / '+(height+195)}}/>:art}
  {full&&<dialog className="fg-dialog" ref={dialog} aria-label={title} onCancel={()=>setFull(false)} onClose={()=>{setZoom(1);setNote(null);setFull(false)}}>{art}</dialog>}
 </figure>
}
