import React,{useEffect,useRef} from 'react'

// WebGL2 Navier-Stokes translucent ink-smoke ribbon layer:
// - Sweeps continuous CSS-pixel line segments (radius ~11px) so glides form slender silk tendrils
// - Decouples a high-res dye grid from a compact velocity/pressure grid for crisp filaments at low cost
// - Adds directional ridge shading on ink density for a soft 3D watercolor-smoke fold sheen
// - Automatically reduces intensity over diagrams/tables and halts rAF after 1.85s idle
export default function Ink(){
 const ref=useRef(null)
 useEffect(()=>{
  const canvas=ref.current
  const quiet=matchMedia('(prefers-reduced-motion: reduce)')
  if(!canvas||quiet.matches)return

  const cfg={radius:11,force:1,swirl:12,trail:.72,momentum:.9,intensity:.42,iterations:11,fadeAfter:1850}
  const palette=[[48,96,204],[44,136,174],[78,124,228],[68,92,196]]
  const pickHue=t=>{
   const i=Math.floor(t)%palette.length, n=palette[(i+1)%palette.length], f=t%1
   return palette[i].map((c,k)=>(c+(n[k]-c)*f)/255)
  }
  const isDark=()=>document.documentElement.dataset.theme==='dark'||document.body.dataset.page==='results'

  const gl=canvas.getContext('webgl2',{alpha:true,depth:false,stencil:false,antialias:false,premultipliedAlpha:true})
  if(!gl||!gl.getExtension('EXT_color_buffer_float'))return
  gl.getExtension('OES_texture_float_linear')

  const vsSrc=`#version 300 es
   out vec2 uv;
   void main(){
    uv=vec2(gl_VertexID==1?2.:0.,gl_VertexID==2?2.:0.);
    gl_Position=vec4(2.*uv-1.,0.,1.);
   }`

  const head=`#version 300 es
   precision highp float;
   precision highp sampler2D;
   in vec2 uv;
   out vec4 outCol;
   uniform sampler2D field,aux;
   uniform vec2 cell;
   uniform float dt;
   vec2 dx(){return vec2(cell.x,0.);}
   vec2 dy(){return vec2(0.,cell.y);}`

  const segHelper=`
   uniform vec2 start,finish,viewport;
   uniform float radius,seed;
   uniform int ev;
   vec2 segOff(){
    vec2 p=uv*viewport-start, d=finish-start;
    float t=clamp(dot(p,d)/max(dot(d,d),.01),0.,1.);
    return (p-d*t)/radius;
   }
   float crown(float a){
    return 1.+.24*sin(7.*a+seed)+.14*sin(11.*a-seed)+.1*cos(4.*a);
   }`

  const shaders={
   transport:segHelper+`
    uniform float force,damping;
    void main(){
     vec2 v=texture(field,uv).xy;
     v=texture(field,uv-v*cell*dt).xy*damping;
     if(ev==1){
      vec2 p=segOff(), d=finish-start;
      vec2 push=d/(cell*viewport)/max(dt,.012);
      push*=min(1.,250./max(length(push),.01));
      v+=exp(-.57*dot(p,p))*(push*force-.35*v);
     }else if(ev==2){
      vec2 p=segOff();
      float a=atan(p.y,p.x+.0001), r=length(p);
      vec2 n=p/max(r,.08);
      float imp=exp(-.38*r*r)*crown(a);
      v+=force*185.*imp*(n+.26*sin(5.*a+seed)*vec2(-n.y,n.x));
     }
     outCol=vec4(clamp(v,vec2(-380.),vec2(380.)),0.,1.);
    }`,
   curl:`
    void main(){
     float dv=texture(field,uv+dx()).y-texture(field,uv-dx()).y;
     float du=texture(field,uv+dy()).x-texture(field,uv-dy()).x;
     outCol=vec4(.5*(dv-du),0.,0.,1.);
    }`,
   confine:`
    uniform float swirl;
    void main(){
     vec2 g=vec2(abs(texture(aux,uv+dx()).x)-abs(texture(aux,uv-dx()).x),
                 abs(texture(aux,uv+dy()).x)-abs(texture(aux,uv-dy()).x));
     vec2 n=g/(length(g)+.001);
     vec2 v=texture(field,uv).xy+dt*swirl*texture(aux,uv).x*vec2(n.y,-n.x);
     outCol=vec4(v,0.,1.);
    }`,
   divergence:`
    void main(){
     vec2 v=texture(field,uv).xy;
     float l=uv.x<cell.x?-v.x:texture(field,uv-dx()).x;
     float r=uv.x>1.-cell.x?-v.x:texture(field,uv+dx()).x;
     float b=uv.y<cell.y?-v.y:texture(field,uv-dy()).y;
     float t=uv.y>1.-cell.y?-v.y:texture(field,uv+dy()).y;
     outCol=vec4(.5*(r-l+t-b),0.,0.,1.);
    }`,
   pressure:`
    void main(){
     float s=texture(field,uv-dx()).r+texture(field,uv+dx()).r
            +texture(field,uv-dy()).r+texture(field,uv+dy()).r;
     outCol=vec4(.25*(s-texture(aux,uv).r),0.,0.,1.);
    }`,
   project:`
    void main(){
     vec2 g=vec2(texture(aux,uv+dx()).r-texture(aux,uv-dx()).r,
                 texture(aux,uv+dy()).r-texture(aux,uv-dy()).r);
     outCol=vec4(texture(field,uv).xy-.5*g,0.,1.);
    }`,
   color:segHelper+`
    uniform vec3 tint,accent;
    uniform float strength,fade;
    void main(){
     vec2 v=texture(aux,uv).xy;
     vec4 ink=texture(field,uv-v*dt*cell)*fade;
     if(ev==1){
      vec2 p=segOff(), d=finish-start;
      float side=dot(p,vec2(-d.y,d.x))/max(length(d),.01);
      vec3 tone=mix(tint,accent,smoothstep(-1.3,1.3,side));
      ink+=vec4(tone,1.)*strength*exp(-dot(p,p));
     }else if(ev==2){
      vec2 p=segOff();
      float a=atan(p.y,p.x+.0001), r=length(p);
      float edge=crown(a);
      float ring=(r-1.42*edge)*2.2;
      float dust=(r-2.1*edge)*6.;
      float mist=.62*exp(-.55*r*r)+exp(-ring*ring)+.48*exp(-dust*dust)*smoothstep(.3,1.,sin(a*17.+seed));
      vec3 tone=mix(tint,accent,.5+.5*cos(3.*a+seed+r));
      ink+=vec4(tone,1.)*strength*mist;
     }
     outCol=ink*min(1.,3./max(ink.a,.001));
    }`,
   display:`
    uniform float dark,opacity;
    void main(){
     vec4 ink=texture(field,uv);
     vec3 rgb=ink.rgb/max(ink.a,.0001);
     vec2 px=1./vec2(textureSize(field,0));
     float light=texture(field,uv+px).a-texture(field,uv-px).a;
     float ridge=clamp(light*1.55,-.24,.31);
     rgb=mix(rgb,vec3(1.),dark*.16+max(ridge,0.));
     rgb*=1.+min(0.,ridge);
     float a=opacity*(1.-exp(-ink.a*1.65))*(.58+dark*.08);
     outCol=vec4(rgb*a,a);
    }`
  }

  const compile=(type,src)=>{
   const sh=gl.createShader(type)
   gl.shaderSource(sh,src);gl.compileShader(sh)
   if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(sh))
   return sh
  }
  const vs=compile(gl.VERTEX_SHADER,vsSrc)
  const progs={}
  try{
   for(const [k,body] of Object.entries(shaders)){
    const fs=compile(gl.FRAGMENT_SHADER,head+body)
    const p=gl.createProgram()
    gl.attachShader(p,vs);gl.attachShader(p,fs);gl.linkProgram(p)
    gl.deleteShader(fs)
    if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(p))
    const u={}, cnt=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS)
    gl.useProgram(p)
    for(let i=0;i<cnt;i++){const nm=gl.getActiveUniform(p,i).name;u[nm]=gl.getUniformLocation(p,nm)}
    gl.uniform1i(u.field,0)
    if(u.aux)gl.uniform1i(u.aux,1)
    progs[k]={p,u}
   }
  }catch{gl.deleteShader(vs);return}
  gl.deleteShader(vs)

  const bufs=[]
  const mkTarget=(w,h,fmt,lin=false)=>{
   const tex=gl.createTexture(), fbo=gl.createFramebuffer()
   gl.bindTexture(gl.TEXTURE_2D,tex)
   gl.texStorage2D(gl.TEXTURE_2D,1,fmt,w,h)
   gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE)
   gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE)
   gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,lin?gl.LINEAR:gl.NEAREST)
   gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,lin?gl.LINEAR:gl.NEAREST)
   gl.bindFramebuffer(gl.FRAMEBUFFER,fbo)
   gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,tex,0)
   if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw new Error('FBO')
   const obj={w,h,tex,fbo}
   bufs.push(obj)
   return obj
  }
  const mkPair=(w,h,fmt,lin=false)=>({
   read:mkTarget(w,h,fmt,lin), write:mkTarget(w,h,fmt,lin),
   swap(){const t=this.read;this.read=this.write;this.write=t}
  })

  let velocity,pressure,scalar,dye,width=0,height=0
  const clearAll=()=>{
   gl.bindFramebuffer(gl.FRAMEBUFFER,null)
   gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT)
   for(const b of bufs){gl.bindFramebuffer(gl.FRAMEBUFFER,b.fbo);gl.clear(gl.COLOR_BUFFER_BIT)}
  }
  const resize=()=>{
   width=canvas.clientWidth||innerWidth
   height=canvas.clientHeight||innerHeight
   if(!width||!height)return
   for(const b of bufs){gl.deleteFramebuffer(b.fbo);gl.deleteTexture(b.tex)}
   bufs.length=0
   const sc=Math.min(1,1152/Math.max(width,height),Math.sqrt(760000/(width*height)))
   canvas.width=Math.max(1,Math.round(width*sc))
   canvas.height=Math.max(1,Math.round(height*sc))
   const res=Math.min(.27,284/Math.max(width,height))
   const w=Math.max(2,Math.ceil(width*res)), h=Math.max(2,Math.ceil(height*res))
   try{
    velocity=mkPair(w,h,gl.RG16F,true)
    pressure=mkPair(w,h,gl.R16F)
    scalar=mkTarget(w,h,gl.R16F)
    dye=mkPair(canvas.width,canvas.height,gl.RGBA16F,true)
    clearAll()
   }catch{velocity=null}
  }
  resize()

  const draw=(name,out,f,a,fn)=>{
   const {p,u}=progs[name]
   gl.useProgram(p)
   gl.bindFramebuffer(gl.FRAMEBUFFER,out?out.fbo:null)
   gl.viewport(0,0,out?out.w:canvas.width,out?out.h:canvas.height)
   gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,f.tex)
   if(a){gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,a.tex)}
   if(u.cell)gl.uniform2f(u.cell,1/velocity.read.w,1/velocity.read.h)
   if(fn)fn(u)
   gl.drawArrays(gl.TRIANGLES,0,3)
  }

  let raf=0,lastFrame=0,lastInput=0,prev=null,pending=null,click=null,phase=0
  const stop=()=>{
   if(raf){cancelAnimationFrame(raf);raf=0}
   lastFrame=0;prev=null;pending=null;click=null
   if(velocity)clearAll()
  }

  const render=(dt,stroke,op)=>{
   if(!velocity||!width||!height)return
   const burst=!!stroke?.burst
   const inject=u=>{
    gl.uniform1f(u.dt,dt)
    gl.uniform1i(u.ev,stroke?(burst?2:1):0)
    if(!stroke)return
    gl.uniform2f(u.viewport,width,height)
    gl.uniform2f(u.start,stroke.from.x,height-stroke.from.y)
    gl.uniform2f(u.finish,stroke.to.x,height-stroke.to.y)
    gl.uniform1f(u.radius,cfg.radius*(width<650?.8:1)*(burst?1.25:1))
    gl.uniform1f(u.seed,stroke.phase*3)
   }
   draw('transport',velocity.write,velocity.read,null,u=>{
    inject(u);gl.uniform1f(u.force,cfg.force);gl.uniform1f(u.damping,Math.exp(-2.8*dt/cfg.momentum))
   });velocity.swap()
   draw('curl',scalar,velocity.read)
   draw('confine',velocity.write,velocity.read,scalar,u=>{
    gl.uniform1f(u.dt,dt);gl.uniform1f(u.swirl,cfg.swirl)
   });velocity.swap()
   draw('divergence',scalar,velocity.read)
   gl.bindFramebuffer(gl.FRAMEBUFFER,pressure.read.fbo);gl.clear(gl.COLOR_BUFFER_BIT)
   for(let i=0;i<cfg.iterations;i++){draw('pressure',pressure.write,pressure.read,scalar);pressure.swap()}
   draw('project',velocity.write,velocity.read,pressure.read);velocity.swap()
   draw('color',dye.write,dye.read,velocity.read,u=>{
    inject(u)
    gl.uniform1f(u.fade,Math.exp(-3.4*dt/cfg.trail))
    if(stroke){
     gl.uniform3fv(u.tint,pickHue(stroke.phase))
     gl.uniform3fv(u.accent,pickHue(stroke.phase+(burst?2.1:.85)))
     const dist=Math.hypot(stroke.to.x-stroke.from.x,stroke.to.y-stroke.from.y)
     const amt=burst?1.25:Math.min(.78,.10+dist*.022)
     gl.uniform1f(u.strength,cfg.intensity*amt*(stroke.subtle?.34:1))
    }
   });dye.swap()
   draw('display',null,dye.read,null,u=>{
    gl.uniform1f(u.dark,isDark()?1:0)
    gl.uniform1f(u.opacity,op)
   })
  }

  const tick=now=>{
   const idle=now-lastInput
   if(idle>=cfg.fadeAfter){stop();return}
   const el=lastFrame?now-lastFrame:16.67
   if(el>=15){
    lastFrame=now
    const st=click||pending
    if(click)click=null;else pending=null
    render(Math.min(.034,el/1000),st,Math.min(1,(cfg.fadeAfter-idle)/450))
   }
   raf=requestAnimationFrame(tick)
  }

  const feed=(pt,burst=false)=>{
   if(document.hidden||quiet.matches||!velocity||gl.isContextLost())return
   const now=performance.now()
   const to={x:pt.clientX,y:pt.clientY}
   const subtle=!!pt.target?.closest?.('.fg-plate,.res-chart,.res-matrix,.mx-net,table')
   const from=prev;prev=to
   if(!burst&&(!from||(to.x===from.x&&to.y===from.y)))return
   const len=burst?0:Math.hypot(to.x-from.x,to.y-from.y)
   phase+=burst?.85:Math.min(.7,len/390+(now-lastInput)*.00085)
   if(burst){click={burst:true,from:to,to,phase,subtle};pending=null}
   else{pending={from:pending?.from||from,to,phase,subtle}}
   lastInput=now
   if(!raf)raf=requestAnimationFrame(tick)
  }

  const onMove=e=>{if(e.isPrimary&&e.pointerType!=='touch')feed(e,false)}
  const onDown=e=>{if(e.isPrimary&&e.button===0)feed(e,true)}
  const onLeave=()=>{prev=null}
  const onResize=()=>{stop();resize()}
  const opt={passive:true,capture:true}
  window.addEventListener('pointermove',onMove,opt)
  window.addEventListener('pointerdown',onDown,opt)
  document.documentElement.addEventListener('pointerleave',onLeave)
  window.addEventListener('blur',stop)
  window.addEventListener('visibilitychange',stop)
  window.addEventListener('resize',onResize)
  return()=>{
   stop()
   window.removeEventListener('pointermove',onMove,opt)
   window.removeEventListener('pointerdown',onDown,opt)
   document.documentElement.removeEventListener('pointerleave',onLeave)
   window.removeEventListener('blur',stop)
   window.removeEventListener('visibilitychange',stop)
   window.removeEventListener('resize',onResize)
   for(const b of bufs){gl.deleteFramebuffer(b.fbo);gl.deleteTexture(b.tex)}
  }
 },[])
 return <canvas ref={ref} aria-hidden="true" className="ink-trail"/>
}
