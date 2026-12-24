import React,{useEffect,useRef} from 'react'

// Translucent cobalt/periwinkle ink-smoke wisps on pointer glide (all pages, no click needed)
// plus a richer organic plume bloom on click. Halts rAF cleanly once all wisps fade out.
export default function Ink(){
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
    const fade=((1-t)**1.8)*(t<.12?t/.12:1)
    const curl=Math.sin(t*3.8+s.seed)*s.curl
    const x=s.x+s.dx*ease+Math.cos(s.angle+1.57)*curl
    const y=s.y+s.dy*ease+Math.sin(s.angle+1.57)*curl-36*t*s.lift
    const r=s.r*(.42+1.22*ease)
    ctx.save()
    ctx.translate(x,y)
    ctx.rotate(s.angle+t*s.twist)
    ctx.scale(1.42,.5+.34*t)
    const g=ctx.createRadialGradient(0,0,0,0,0,r)
    const c=dark?(s.tone?'130,185,255':'92,158,255'):(s.tone?'58,106,224':'102,154,242')
    const peak=(dark?.15:.125)*s.alpha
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
    const fade=((1-t)**1.7)*(t<.1?t/.1:1)
    const grow=.22+.78*(1-(1-t)**2.5)
    const x1=w.x+Math.cos(w.a)*w.r0*grow
    const y1=w.y+Math.sin(w.a)*w.r0*grow-10*t
    const x2=w.x+Math.cos(w.a+w.bend*.5)*w.len*.55*grow
    const y2=w.y+Math.sin(w.a+w.bend*.5)*w.len*.55*grow-26*t
    const x3=w.x+Math.cos(w.a+w.bend)*w.len*grow
    const y3=w.y+Math.sin(w.a+w.bend)*w.len*grow-44*t
    const c=dark?(w.tone?'146,198,255':'102,166,255'):(w.tone?'62,110,228':'114,162,244')
    ctx.save()
    ctx.beginPath()
    ctx.moveTo(x1,y1)
    ctx.quadraticCurveTo(x2,y2,x3,y3)
    ctx.strokeStyle='rgba('+c+','+((dark?.24:.185)*w.alpha*fade)+')'
    ctx.lineWidth=w.width*(1-.46*t)
    ctx.lineCap='round'
    ctx.stroke()
    ctx.restore()
   }

   frame=(puffs.length||ribbons.length)?requestAnimationFrame(render):0
  }

  const ensure=()=>{if(!frame)frame=requestAnimationFrame(render)}
  const addPuff=(x,y,angle,r,dist,twist,life,curl=10,lift=1,alpha=1)=>{
   puffs.push({x,y,angle,r,dx:dist*Math.cos(angle),dy:dist*Math.sin(angle),twist,curl,lift,alpha,seed:Math.random()*6.28,start:performance.now(),life,tone:Math.random()>.42})
   if(puffs.length>180)puffs.shift()
   ensure()
  }
  const addRibbon=(x,y,a,len,bend,width,life,r0=4,alpha=1)=>{
   ribbons.push({x,y,a,len,bend,width,r0,alpha,start:performance.now(),life,tone:Math.random()>.45})
   if(ribbons.length>84)ribbons.shift()
   ensure()
  }

  function move(e){
   if(quiet.matches||e.pointerType==='touch')return
   const {clientX:x,clientY:y}=e, at=performance.now(), p=last
   if(p&&at-p.at<14)return
   last={x,y,at}
   if(!p||at-p.at>180){
    addPuff(x,y,-Math.PI/2+(Math.random()-.5)*.9,22,14,(Math.random()-.5)*1.8,920,10,.9,.85)
    return
   }
   const dx=x-p.x,dy=y-p.y,v=Math.hypot(dx,dy)
   if(v<1.2||v>200)return
   const base=Math.atan2(dy,dx)
   const steps=Math.min(5,Math.ceil(v/9))
   for(let i=0;i<steps;i++){
    const q=i/steps, k=Math.sin(at/150+q*.65)
    addPuff(x-dx*q,y-dy*q,base+1.1*k,18+Math.min(v*.55,24),15+v*.36,k*2.3,1040,13*k,.95,.92)
   }
   if(v>5&&Math.random()>.28){
    addRibbon(x,y,base+Math.PI+(Math.random()-.5)*1.05,28+Math.min(v*.8,48),(Math.random()-.5)*1.3,5+Math.random()*5.5,880,2,.92)
   }
  }

  function press(e){
   if(quiet.matches||e.button!==0)return
   const {clientX:x,clientY:y}=e
   const phase=Math.random()*Math.PI*2
   for(let i=0;i<18;i++){
    const lobe=Math.sin(3*(phase+i*.35))
    const a=phase+i*(Math.PI*2/18)+(Math.random()-.5)*.24
    const dist=26+22*Math.max(0,lobe)+16*Math.random()
    addPuff(x,y,a,17+Math.random()*16,dist,(Math.random()-.5)*3.2,880+Math.random()*360,15*(Math.random()-.5),1.15,1.08)
   }
   for(let i=0;i<8;i++){
    const a=phase+i*(Math.PI*2/8)+(Math.random()-.5)*.35
    const bend=(i%2?1:-1)*(.55+Math.random()*.68)
    addRibbon(x,y,a,38+Math.random()*36,bend,5.5+Math.random()*6,820+Math.random()*280,3,1.08)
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
 },[])
 return <canvas ref={ref} aria-hidden="true" className="ink-trail"/>
}
