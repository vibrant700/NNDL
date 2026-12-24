import React,{useEffect,useRef} from 'react'

// Real-time 2D Navier-Stokes Eulerian fluid simulation (WebGL2 with WebGL1 fallback)
// with vorticity confinement, tuned to pale cobalt/periwinkle wispy ink-smoke
// matching Vision's Last Exam / DeepSeek aesthetic on both light and dark pages.
export default function Ink(){
 const ref=useRef(null)
 useEffect(()=>{
  const canvas=ref.current
  const quiet=matchMedia('(prefers-reduced-motion: reduce)')
  if(!canvas||quiet.matches)return

  const params={alpha:true,depth:false,stencil:false,antialias:false,premultipliedAlpha:true,preserveDrawingBuffer:false}
  let gl=canvas.getContext('webgl2',params)
  const isWebGL2=!!gl
  if(!gl)gl=canvas.getContext('webgl',params)||canvas.getContext('experimental-webgl',params)
  if(!gl)return

  let halfFloatTexType, supportLinearFiltering
  if(isWebGL2){
   gl.getExtension('EXT_color_buffer_float')
   supportLinearFiltering=!!gl.getExtension('OES_texture_float_linear')
   halfFloatTexType=gl.HALF_FLOAT
  }else{
   const hf=gl.getExtension('OES_texture_half_float')
   supportLinearFiltering=!!gl.getExtension('OES_texture_half_float_linear')
   if(!hf)return
   halfFloatTexType=hf.HALF_FLOAT_OES
  }

  const supportFormat=(internalFormat,format,type)=>{
   const tex=gl.createTexture()
   gl.bindTexture(gl.TEXTURE_2D,tex)
   gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST)
   gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST)
   gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE)
   gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE)
   gl.texImage2D(gl.TEXTURE_2D,0,internalFormat,4,4,0,format,type,null)
   const fbo=gl.createFramebuffer()
   gl.bindFramebuffer(gl.FRAMEBUFFER,fbo)
   gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,tex,0)
   const ok=gl.checkFramebufferStatus(gl.FRAMEBUFFER)===gl.FRAMEBUFFER_COMPLETE
   gl.deleteFramebuffer(fbo);gl.deleteTexture(tex)
   return ok
  }
  const pickFormat=(iF,f,t)=>{
   if(supportFormat(iF,f,t))return {internalFormat:iF,format:f}
   if(isWebGL2&&iF===gl.R16F)return pickFormat(gl.RG16F,gl.RG,t)
   if(isWebGL2&&iF===gl.RG16F)return pickFormat(gl.RGBA16F,gl.RGBA,t)
   if(supportFormat(gl.RGBA,gl.RGBA,t))return {internalFormat:gl.RGBA,format:gl.RGBA}
   return null
  }
  const fmtRGBA=isWebGL2?pickFormat(gl.RGBA16F,gl.RGBA,halfFloatTexType):pickFormat(gl.RGBA,gl.RGBA,halfFloatTexType)
  const fmtRG=isWebGL2?pickFormat(gl.RG16F,gl.RG,halfFloatTexType):fmtRGBA
  const fmtR=isWebGL2?pickFormat(gl.R16F,gl.RED,halfFloatTexType):fmtRGBA
  if(!fmtRGBA||!fmtRG||!fmtR)return

  const compile=(type,src)=>{
   const s=gl.createShader(type)
   gl.shaderSource(s,src)
   gl.compileShader(s)
   if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(s))
   return s
  }
  const baseVS=compile(gl.VERTEX_SHADER,`
   precision highp float;
   attribute vec2 aPosition;
   varying vec2 vUv;
   varying vec2 vL;
   varying vec2 vR;
   varying vec2 vT;
   varying vec2 vB;
   uniform vec2 texelSize;
   void main(){
    vUv=aPosition*0.5+0.5;
    vL=vUv-vec2(texelSize.x,0.0);
    vR=vUv+vec2(texelSize.x,0.0);
    vT=vUv+vec2(0.0,texelSize.y);
    vB=vUv-vec2(0.0,texelSize.y);
    gl_Position=vec4(aPosition,0.0,1.0);
   }`)

  const makeProg=fragSrc=>{
   const p=gl.createProgram()
   gl.attachShader(p,baseVS)
   gl.attachShader(p,compile(gl.FRAGMENT_SHADER,fragSrc))
   gl.linkProgram(p)
   if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(p))
   const u={}, n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS)
   for(let i=0;i<n;i++){const name=gl.getActiveUniform(p,i).name;u[name]=gl.getUniformLocation(p,name)}
   return {p,u,bind(){gl.useProgram(p)}}
  }

  const clearProg=makeProg(`
   precision mediump float;
   varying vec2 vUv;
   uniform sampler2D uTexture;
   uniform float value;
   void main(){gl_FragColor=value*texture2D(uTexture,vUv);}`)

  const splatProg=makeProg(`
   precision highp float;
   varying vec2 vUv;
   uniform sampler2D uTarget;
   uniform float aspectRatio;
   uniform vec3 color;
   uniform vec2 point;
   uniform float radius;
   void main(){
    vec2 p=vUv-point;
    p.x*=aspectRatio;
    vec3 splat=exp(-dot(p,p)/radius)*color;
    vec3 base=texture2D(uTarget,vUv).xyz;
    gl_FragColor=vec4(base+splat,1.0);
   }`)

  const advectionProg=makeProg(`
   precision highp float;
   varying vec2 vUv;
   uniform sampler2D uVelocity;
   uniform sampler2D uSource;
   uniform vec2 texelSize;
   uniform vec2 dyeTexelSize;
   uniform float dt;
   uniform float dissipation;
   ${supportLinearFiltering?'':`
   vec4 bilerp(sampler2D sam,vec2 uv,vec2 tsize){
    vec2 st=uv/tsize-0.5;
    vec2 iuv=floor(st);
    vec2 fuv=fract(st);
    vec4 a=texture2D(sam,(iuv+vec2(0.5,0.5))*tsize);
    vec4 b=texture2D(sam,(iuv+vec2(1.5,0.5))*tsize);
    vec4 c=texture2D(sam,(iuv+vec2(0.5,1.5))*tsize);
    vec4 d=texture2D(sam,(iuv+vec2(1.5,1.5))*tsize);
    return mix(mix(a,b,fuv.x),mix(c,d,fuv.x),fuv.y);
   }`}
   void main(){
    vec2 coord=vUv-dt*texture2D(uVelocity,vUv).xy*texelSize;
    vec4 res=${supportLinearFiltering?'texture2D(uSource,coord)':'bilerp(uSource,coord,dyeTexelSize)'};
    float decay=1.0+dissipation*dt;
    gl_FragColor=res/decay;
   }`)

  const divergenceProg=makeProg(`
   precision mediump float;
   varying highp vec2 vUv;
   varying highp vec2 vL;
   varying highp vec2 vR;
   varying highp vec2 vT;
   varying highp vec2 vB;
   uniform sampler2D uVelocity;
   void main(){
    float L=texture2D(uVelocity,vL).x;
    float R=texture2D(uVelocity,vR).x;
    float T=texture2D(uVelocity,vT).y;
    float B=texture2D(uVelocity,vB).y;
    vec2 C=texture2D(uVelocity,vUv).xy;
    if(vL.x<0.0)L=-C.x;
    if(vR.x>1.0)R=-C.x;
    if(vT.y>1.0)T=-C.y;
    if(vB.y<0.0)B=-C.y;
    gl_FragColor=vec4(0.5*(R-L+T-B),0.0,0.0,1.0);
   }`)

  const curlProg=makeProg(`
   precision mediump float;
   varying highp vec2 vL;
   varying highp vec2 vR;
   varying highp vec2 vT;
   varying highp vec2 vB;
   uniform sampler2D uVelocity;
   void main(){
    float L=texture2D(uVelocity,vL).y;
    float R=texture2D(uVelocity,vR).y;
    float T=texture2D(uVelocity,vT).x;
    float B=texture2D(uVelocity,vB).x;
    gl_FragColor=vec4(0.5*(R-L-T+B),0.0,0.0,1.0);
   }`)

  const vorticityProg=makeProg(`
   precision highp float;
   varying vec2 vUv;
   varying vec2 vL;
   varying vec2 vR;
   varying vec2 vT;
   varying vec2 vB;
   uniform sampler2D uVelocity;
   uniform sampler2D uCurl;
   uniform float curl;
   uniform float dt;
   void main(){
    float L=texture2D(uCurl,vL).x;
    float R=texture2D(uCurl,vR).x;
    float T=texture2D(uCurl,vT).x;
    float B=texture2D(uCurl,vB).x;
    float C=texture2D(uCurl,vUv).x;
    vec2 force=0.5*vec2(abs(T)-abs(B),abs(R)-abs(L));
    force/=length(force)+0.0001;
    force*=curl*C;
    force.y*=-1.0;
    vec2 vel=texture2D(uVelocity,vUv).xy+force*dt;
    gl_FragColor=vec4(clamp(vel,-1000.0,1000.0),0.0,1.0);
   }`)

  const pressureProg=makeProg(`
   precision mediump float;
   varying highp vec2 vUv;
   varying highp vec2 vL;
   varying highp vec2 vR;
   varying highp vec2 vT;
   varying highp vec2 vB;
   uniform sampler2D uPressure;
   uniform sampler2D uDivergence;
   void main(){
    float L=texture2D(uPressure,vL).x;
    float R=texture2D(uPressure,vR).x;
    float T=texture2D(uPressure,vT).x;
    float B=texture2D(uPressure,vB).x;
    float div=texture2D(uDivergence,vUv).x;
    gl_FragColor=vec4((L+R+B+T-div)*0.25,0.0,0.0,1.0);
   }`)

  const gradSubProg=makeProg(`
   precision mediump float;
   varying highp vec2 vUv;
   varying highp vec2 vL;
   varying highp vec2 vR;
   varying highp vec2 vT;
   varying highp vec2 vB;
   uniform sampler2D uPressure;
   uniform sampler2D uVelocity;
   void main(){
    float L=texture2D(uPressure,vL).x;
    float R=texture2D(uPressure,vR).x;
    float T=texture2D(uPressure,vT).x;
    float B=texture2D(uPressure,vB).x;
    vec2 vel=texture2D(uVelocity,vUv).xy-vec2(R-L,T-B);
    gl_FragColor=vec4(vel,0.0,1.0);
   }`)

  // Maps advected scalar/tint channels into refined translucent cobalt-periwinkle wisps
  // with subtle lavender edge sheen on light paper and crisp luminous mist on dark navy.
  const displayProg=makeProg(`
   precision highp float;
   varying vec2 vUv;
   uniform sampler2D uTexture;
   uniform float uDark;
   void main(){
    vec3 d=max(texture2D(uTexture,vUv).rgb,0.0);
    float mag=length(d);
    if(mag<0.0025)discard;
    float soft=smoothstep(0.003,0.95,mag);
    float core=smoothstep(0.18,1.35,mag);
    float tint=clamp(d.b/(d.r+d.g+d.b+0.0001),0.0,1.0);
    vec3 lightEdge=vec3(0.75,0.82,0.97);
    vec3 lightMid=mix(vec3(0.55,0.68,0.93),vec3(0.66,0.70,0.94),tint);
    vec3 lightCore=vec3(0.42,0.56,0.86);
    vec3 cLight=mix(mix(lightEdge,lightMid,soft),lightCore,core*0.62);
    vec3 darkEdge=vec3(0.32,0.54,0.95);
    vec3 darkCore=mix(vec3(0.56,0.77,1.0),vec3(0.72,0.76,1.0),tint);
    vec3 cDark=mix(darkEdge,darkCore,soft);
    vec3 col=mix(cLight,cDark,uDark);
    float aLight=clamp(pow(soft,0.82)*0.48+core*0.18,0.0,0.62);
    float aDark=clamp(pow(soft,0.85)*0.34+core*0.16,0.0,0.48);
    float alpha=mix(aLight,aDark,uDark);
    gl_FragColor=vec4(col*alpha,alpha);
   }`)

  const vb=gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER,vb)
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,-1,1,1,1,1,-1]),gl.STATIC_DRAW)
  const ib=gl.createBuffer()
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib)
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array([0,1,2,0,2,3]),gl.STATIC_DRAW)
  gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0)
  gl.enableVertexAttribArray(0)

  const blit=(target,clear=false)=>{
   if(!target){
    gl.viewport(0,0,gl.drawingBufferWidth,gl.drawingBufferHeight)
    gl.bindFramebuffer(gl.FRAMEBUFFER,null)
   }else{
    gl.viewport(0,0,target.w,target.h)
    gl.bindFramebuffer(gl.FRAMEBUFFER,target.fbo)
   }
   if(clear){gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT)}
   gl.drawElements(gl.TRIANGLES,6,gl.UNSIGNED_SHORT,0)
  }

  const createFBO=(w,h,iF,f,type,param)=>{
   gl.activeTexture(gl.TEXTURE0)
   const tex=gl.createTexture()
   gl.bindTexture(gl.TEXTURE_2D,tex)
   gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,param)
   gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,param)
   gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE)
   gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE)
   gl.texImage2D(gl.TEXTURE_2D,0,iF,w,h,0,f,type,null)
   const fbo=gl.createFramebuffer()
   gl.bindFramebuffer(gl.FRAMEBUFFER,fbo)
   gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,tex,0)
   gl.viewport(0,0,w,h);gl.clear(gl.COLOR_BUFFER_BIT)
   return {tex,fbo,w,h,tx:1/w,ty:1/h,attach(id){gl.activeTexture(gl.TEXTURE0+id);gl.bindTexture(gl.TEXTURE_2D,tex);return id}}
  }
  const createDouble=(w,h,iF,f,type,param)=>{
   let a=createFBO(w,h,iF,f,type,param), b=createFBO(w,h,iF,f,type,param)
   return {w,h,tx:a.tx,ty:a.ty,get read(){return a},get write(){return b},swap(){const t=a;a=b;b=t}}
  }

  const resFor=base=>{
   const ar=innerWidth/Math.max(1,innerHeight)
   const min=Math.round(base), max=Math.round(base*(ar<1?1/ar:ar))
   return innerWidth>innerHeight?{w:max,h:min}:{w:min,h:max}
  }
  const filter=supportLinearFiltering?gl.LINEAR:gl.NEAREST
  let sim=resFor(128), dyeRes=resFor(512)
  let velocity=createDouble(sim.w,sim.h,fmtRG.internalFormat,fmtRG.format,halfFloatTexType,filter)
  let dye=createDouble(dyeRes.w,dyeRes.h,fmtRGBA.internalFormat,fmtRGBA.format,halfFloatTexType,filter)
  let divergence=createFBO(sim.w,sim.h,fmtR.internalFormat,fmtR.format,halfFloatTexType,gl.NEAREST)
  let curlFBO=createFBO(sim.w,sim.h,fmtR.internalFormat,fmtR.format,halfFloatTexType,gl.NEAREST)
  let pressure=createDouble(sim.w,sim.h,fmtR.internalFormat,fmtR.format,halfFloatTexType,gl.NEAREST)

  const resize=()=>{
   const dpr=Math.min(1.5,window.devicePixelRatio||1)
   canvas.width=Math.max(1,Math.floor(innerWidth*dpr))
   canvas.height=Math.max(1,Math.floor(innerHeight*dpr))
  }
  resize()

  let activeUntil=0, raf=0, lastTime=performance.now()
  let lastPtr=null
  const wake=(ms=4200)=>{
   activeUntil=Math.max(activeUntil,performance.now()+ms)
   if(!raf){lastTime=performance.now();raf=requestAnimationFrame(tick)}
  }

  const splat=(nx,ny,dx,dy,col,rad)=>{
   const ar=canvas.width/Math.max(1,canvas.height)
   const r=rad*(ar>1?ar:1)
   gl.disable(gl.BLEND)
   splatProg.bind()
   gl.uniform1i(splatProg.u.uTarget,velocity.read.attach(0))
   gl.uniform1f(splatProg.u.aspectRatio,ar)
   gl.uniform2f(splatProg.u.point,nx,ny)
   gl.uniform3f(splatProg.u.color,dx,dy,0)
   gl.uniform1f(splatProg.u.radius,r)
   blit(velocity.write)
   velocity.swap()

   gl.uniform1i(splatProg.u.uTarget,dye.read.attach(0))
   gl.uniform3f(splatProg.u.color,col[0],col[1],col[2])
   gl.uniform1f(splatProg.u.radius,r*1.15)
   blit(dye.write)
   dye.swap()
   wake(4500)
  }

  const isDark=()=>document.documentElement.dataset.theme==='dark'||document.body.dataset.page==='results'

  function step(dt){
   gl.disable(gl.BLEND)
   curlProg.bind()
   gl.uniform2f(curlProg.u.texelSize,velocity.tx,velocity.ty)
   gl.uniform1i(curlProg.u.uVelocity,velocity.read.attach(0))
   blit(curlFBO)

   vorticityProg.bind()
   gl.uniform2f(vorticityProg.u.texelSize,velocity.tx,velocity.ty)
   gl.uniform1i(vorticityProg.u.uVelocity,velocity.read.attach(0))
   gl.uniform1i(vorticityProg.u.uCurl,curlFBO.attach(1))
   gl.uniform1f(vorticityProg.u.curl,34.0)
   gl.uniform1f(vorticityProg.u.dt,dt)
   blit(velocity.write)
   velocity.swap()

   divergenceProg.bind()
   gl.uniform2f(divergenceProg.u.texelSize,velocity.tx,velocity.ty)
   gl.uniform1i(divergenceProg.u.uVelocity,velocity.read.attach(0))
   blit(divergence)

   clearProg.bind()
   gl.uniform1i(clearProg.u.uTexture,pressure.read.attach(0))
   gl.uniform1f(clearProg.u.value,0.8)
   blit(pressure.write)
   pressure.swap()

   pressureProg.bind()
   gl.uniform2f(pressureProg.u.texelSize,velocity.tx,velocity.ty)
   gl.uniform1i(pressureProg.u.uDivergence,divergence.attach(0))
   for(let i=0;i<16;i++){
    gl.uniform1i(pressureProg.u.uPressure,pressure.read.attach(1))
    blit(pressure.write)
    pressure.swap()
   }

   gradSubProg.bind()
   gl.uniform2f(gradSubProg.u.texelSize,velocity.tx,velocity.ty)
   gl.uniform1i(gradSubProg.u.uPressure,pressure.read.attach(0))
   gl.uniform1i(gradSubProg.u.uVelocity,velocity.read.attach(1))
   blit(velocity.write)
   velocity.swap()

   advectionProg.bind()
   gl.uniform2f(advectionProg.u.texelSize,velocity.tx,velocity.ty)
   gl.uniform2f(advectionProg.u.dyeTexelSize,velocity.tx,velocity.ty)
   const vId=velocity.read.attach(0)
   gl.uniform1i(advectionProg.u.uVelocity,vId)
   gl.uniform1i(advectionProg.u.uSource,vId)
   gl.uniform1f(advectionProg.u.dt,dt)
   gl.uniform1f(advectionProg.u.dissipation,0.58)
   blit(velocity.write)
   velocity.swap()

   gl.uniform2f(advectionProg.u.dyeTexelSize,dye.tx,dye.ty)
   gl.uniform1i(advectionProg.u.uVelocity,velocity.read.attach(0))
   gl.uniform1i(advectionProg.u.uSource,dye.read.attach(1))
   gl.uniform1f(advectionProg.u.dissipation,1.15)
   blit(dye.write)
   dye.swap()
  }

  function tick(now){
   const dt=Math.min((now-lastTime)/1000,0.0166)
   lastTime=now
   step(dt)
   gl.enable(gl.BLEND)
   gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA)
   displayProg.bind()
   gl.uniform1i(displayProg.u.uTexture,dye.read.attach(0))
   gl.uniform1f(displayProg.u.uDark,isDark()?1.0:0.0)
   blit(null,true)
   if(now<activeUntil){
    raf=requestAnimationFrame(tick)
   }else{
    gl.viewport(0,0,gl.drawingBufferWidth,gl.drawingBufferHeight)
    gl.bindFramebuffer(gl.FRAMEBUFFER,null)
    gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT)
    raf=0
   }
  }

  const pickDye=()=>{
   const k=Math.random()
   // Subtle variation between pale cobalt and airy periwinkle-lavender
   return [0.24+0.16*k,0.34+0.12*(1-k),0.62+0.26*k]
  }

  function onMove(e){
   if(e.pointerType==='touch')return
   const nx=e.clientX/Math.max(1,innerWidth)
   const ny=1-e.clientY/Math.max(1,innerHeight)
   const now=performance.now()
   if(!lastPtr||now-lastPtr.at>180){
    lastPtr={nx,ny,at:now}
    return
   }
   const dx=(nx-lastPtr.nx)*5800
   const dy=(ny-lastPtr.ny)*5800
   lastPtr={nx,ny,at:now}
   const spd=Math.hypot(dx,dy)
   if(spd<2)return
   const cap=Math.min(1,1400/Math.max(1400,spd))
   const col=pickDye()
   const gain=Math.min(0.62,0.16+spd/520)
   splat(nx,ny,dx*cap,dy*cap,[col[0]*gain,col[1]*gain,col[2]*gain],0.00145)
  }

  function onDown(e){
   if(e.button!==0)return
   const nx=e.clientX/Math.max(1,innerWidth)
   const ny=1-e.clientY/Math.max(1,innerHeight)
   const base=Math.random()*Math.PI*2
   for(let i=0;i<5;i++){
    const a=base+i*(Math.PI*2/5)+(Math.random()-0.5)*0.35
    const f=480+Math.random()*320
    const col=pickDye()
    splat(nx+Math.cos(a)*0.004,ny+Math.sin(a)*0.004,Math.cos(a)*f,Math.sin(a)*f,[col[0]*0.72,col[1]*0.72,col[2]*0.72],0.0021)
   }
  }

  // Gentle opening smoke curl on page entry so the fluid aesthetic is immediately alive
  const introTimer=setTimeout(()=>{
   const col=pickDye()
   splat(0.14,0.28,360,520,[col[0]*0.65,col[1]*0.65,col[2]*0.65],0.0026)
   splat(0.18,0.44,440,380,[col[0]*0.55,col[1]*0.55,col[2]*0.55],0.0022)
  },220)

  window.addEventListener('resize',resize)
  window.addEventListener('pointermove',onMove,{passive:true})
  window.addEventListener('pointerdown',onDown,{passive:true})
  return()=>{
   clearTimeout(introTimer)
   cancelAnimationFrame(raf)
   window.removeEventListener('resize',resize)
   window.removeEventListener('pointermove',onMove)
   window.removeEventListener('pointerdown',onDown)
  }
 },[])
 return <canvas ref={ref} aria-hidden="true" className="ink-trail"/>
}
