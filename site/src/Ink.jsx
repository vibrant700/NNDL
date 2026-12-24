import React,{useEffect,useRef} from 'react'

// DeepSeek-inspired translucent cobalt/periwinkle ink-smoke wisps on click & hero pointer sweep.
// Automatically halts requestAnimationFrame when all wisps fade out.
export default function Ink({home}){
 const ref=useRef(null)
 useEffect(()=>{
  const canvas=ref.current, ctx=canvas.getContext('2d'), quiet=matchMedia('(prefers-reduced-motion: reduce)')
  if(!ctx)return
  let puffs=[],ribbons=[],frame=0,last=null,scale=1
  const resize=()=>{
   scale=Math.min(1.5,window.devicePixelRatio||1)
   canvas.width=Math.floor(innerWidth*scale)
   canvas.height=Math.floor(innerHeight*scale)
   ctx.setTransform(scale,0,0,scale,0,0)
  }
  const isDark=()=>document.documentElement.dataset.theme==='dark'||document.body.dataset.page==='results'

  function render(now){
   ctx.clearRect(0,0,innerWidth,innerHeight)
   const dark=isDark()
   ctx.globalCompositeOperation=dark?'screen':'source-over'

   puffs=puffs.filter(s=>now-s.start<s.life)
   for(const s of puffs){
    const t=Math.max(0,(now-s.start)/s.life)
    const ease=1-(1-t)**3
    const fade=((1-t)**1.85)*(t<.12?t/.12:1)
    const curl=Math.sin(t*3.6+s.seed)*s.curl
    const x=s.x+s.dx*ease+Math.cos(s.angle+1.57)*curl
    const y=s.y+s.dy*ease+Math.sin(s.angle+1.57)*curl-34*t*s.lift
    const r=s.r*(.38+1.18*ease)
    ctx.save()
    ctx.translate(x,y)
    ctx.rotate(s.angle+t*s.twist)
    ctx.scale(1.35,.52+.32*t)
    const g=ctx.createRadialGradient(0,0,0,0,0,r)
    const c=dark?(s.tone?'130,182,255':'94,156,255'):(s.tone?'58,102,219':'98,148,236')
    const peak=dark?.13:.105
    g.addColorStop(0,'rgba('+c+','+(peak*fade)+')')
    g.addColorStop(.52,'rgba('+c+','+(peak*.72*fade)+')')
    g.addColorStop(1,'rgba('+c+',0)')
    ctx.fillStyle=g
    ctx.fillRect(-r,-r,2*r,2*r)
    ctx.restore()
   }

   ribbons=ribbons.filter(w=>now-w.start<w.life)
   for(const w of ribbons){
    const t=Math.max(0,(now-w.start)/w.life)
    const fade=((1-t)**1.75)*(t<.1?t/.1:1)
    const grow=.25+.75*(1-(1-t)**2.6)
    const x1=w.x+Math.cos(w.a)*w.r0*grow
    const y1=w.y+Math.sin(w.a)*w.r0*grow-10*t
    const x2=w.x+Math.cos(w.a+w.bend*.5)*w.len*.55*grow
    const y2=w.y+Math.sin(w.a+w.bend*.5)*w.len*.55*grow-24*t
    const x3=w.x+Math.cos(w.a+w.bend)*w.len*grow
    const y3=w.y+Math.sin(w.a+w.bend)*w.len*grow-42*t
    const c=dark?(w.tone?'142,195,255':'100,162,255'):(w.tone?'62,108,224':'112,158,238')
    ctx.save()
    ctx.beginPath()
    ctx.moveTo(x1,y1)
    ctx.quadraticCurveTo(x2,y2,x3,y3)
    ctx.strokeStyle='rgba('+c+','+((dark?.22:.17)*fade)+')'
    ctx.lineWidth=w.width*(1-.45*t)
    ctx.lineCap='round'
    ctx.stroke()
    ctx.restore()
   }

   frame=(puffs.length||ribbons.length)?requestAnimationFrame(render):0
  }

  const ensure=()=>{if(!frame)frame=requestAnimationFrame(render)}
  const addPuff=(x,y,angle,r,dist,twist,life,curl=10,lift=1)=>{
   puffs.push({x,y,angle,r,dx:dist*Math.cos(angle),dy:dist*Math.sin(angle),twist,curl,lift,seed:Math.random()*6.28,start:performance.now(),life,tone:Math.random()>.42})
   if(puffs.length>150)puffs.shift()
   ensure()
  }
  const addRibbon=(x,y,a,len,bend,width,life,r0=4)=>{
   ribbons.push({x,y,a,len,bend,width,r0,start:performance.now(),life,tone:Math.random()>.45})
   if(ribbons.length>64)ribbons.shift()
   ensure()
  }

  function move(e){
   if(!home||quiet.matches||e.pointerType!=='mouse'||e.clientY<68)return
   const {clientX:x,clientY:y}=e, at=performance.now(), p=last
   if(p&&at-p.at<16)return
   last={x,y,at}
   if(!p||at-p.at>140)return
   const dx=x-p.x,dy=y-p.y,v=Math.hypot(dx,dy)
   if(v<2||v>160)return
   const base=Math.atan2(dy,dx)
   const steps=Math.min(4,Math.ceil(v/10))
   for(let i=0;i<steps;i++){
    const q=i/steps, k=Math.sin(at/160+q*.5)
    addPuff(x-dx*q,y-dy*q,base+1.15*k,20+Math.min(v*.55,22),16+v*.35,k*2.4,960,12*k,.85)
   }
   if(v>14&&Math.random()>.35){
    addRibbon(x,y,base+Math.PI+(Math.random()-.5)*.9,28+Math.min(v*.7,42),(Math.random()-.5)*1.2,6+Math.random()*5,780,2)
   }
  }

  function press(e){
   if(quiet.matches||e.button!==0)return
   const {clientX:x,clientY:y}=e
   const phase=Math.random()*Math.PI*2
   // Organic curling smoke plumes rather than a rigid uniform circle
   for(let i=0;i<16;i++){
    const lobe=Math.sin(3*(phase+i*.39))
    const a=phase+i*(Math.PI*2/16)+(Math.random()-.5)*.24
    const dist=24+20*Math.max(0,lobe)+16*Math.random()
    addPuff(x,y,a,16+Math.random()*16,dist,(Math.random()-.5)*3.2,820+Math.random()*340,14*(Math.random()-.5),1.15)
   }
   for(let i=0;i<7;i++){
    const a=phase+i*(Math.PI*2/7)+(Math.random()-.5)*.35
    const bend=(i%2?1:-1)*(.55+Math.random()*.65)
    addRibbon(x,y,a,36+Math.random()*34,bend,5+Math.random()*6,760+Math.random()*280,3)
   }
  }

  resize()
  window.addEventListener('resize',resize)
  window.addEventListener('pointermove',move,{passive:true})
  window.addEventListener('pointerdown',press,{passive:true})
  return()=>{
   cancelAnimationFrame(frame)
   window.removeEventListener('resize',resize)
   window.removeEventListener('pointermove',move)
   window.removeEventListener('pointerdown',press)
  }
 },[home])
 return <canvas ref={ref} aria-hidden="true" className="ink-trail"/>
}
