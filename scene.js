import {planets, sun} from './data.js'

const TAU = Math.PI * 2
const radians = degrees => degrees*Math.PI/180
const center = [0,0,0]
const clamp = (n,min,max) => Math.max(min,Math.min(max,n))
const add = (a,b) => a.map((v,i)=>v+b[i])
const sub = (a,b) => a.map((v,i)=>v-b[i])
const scale = (a,s) => a.map(v=>v*s)
const dot = (a,b) => a[0]*b[0]+a[1]*b[1]+a[2]*b[2]
const mix = (a,b,t) => a+(b-a)*t
const displayRadii = [.21,.36,.40,.29,1.12,.92,.53,.51]
const planetEccentricities = [.2056,.0068,.0167,.0934,.0489,.0565,.0457,.0113]
const planetInclinations = [7,3.39,0,1.85,1.3,2.49,.77,1.77]
const moonPhases = [2.34,-.48,3.52,.035,1.8,4.7,5.72]
export const moonTextures = ['Io','Europa','Ganymede','Callisto','Titan','Triton']
const moonColors = {Io:'#e5c18b',Europa:'#e0d5ba',Ganymede:'#bcb19d',Callisto:'#9b8f82',Titan:'#dda563',Triton:'#bbcfdb'}

export function ellipse(axis, e, inclination, phase, node = 0) {
  let anomaly = phase % TAU
  for (let i=0; i<5; i++) anomaly -= (anomaly-e*Math.sin(anomaly)-phase%TAU)/(1-e*Math.cos(anomaly))
  const x = axis*(Math.cos(anomaly)-e)
  const z = axis*Math.sqrt(1-e*e)*Math.sin(anomaly)
  const flatZ = z*Math.cos(inclination)
  return [x*Math.cos(node)-flatZ*Math.sin(node),-z*Math.sin(inclination),x*Math.sin(node)+flatZ*Math.cos(node)]
}

export const planetPosition = (planet, days, actual = false) => {
  if (planet === sun) return center
  const index = planets.indexOf(planet)
  return ellipse(actual ? planet.km*1e6 : planet.orbit, planetEccentricities[index], radians(planetInclinations[index]), planet.phase+TAU*days/planet.year,index*.64)
}

const vertex = `
attribute vec3 position;
attribute vec2 uv;
uniform vec3 body, target, right, up, back;
uniform float distance, radius, focal, aspect, tilt, lift;
uniform mediump float ring;
varying mediump vec3 normal;
varying mediump vec2 tex;
void main() {
  vec3 p = position;
  if (ring > .5) p.z *= ring;
  p.y *= lift;
  p.xy = mat2(cos(tilt),sin(tilt),-sin(tilt),cos(tilt))*p.xy;
  vec3 delta = body + p*radius - target;
  float z = distance-dot(delta,back);
  gl_Position = vec4(dot(delta,right)*focal/aspect,dot(delta,up)*focal,z*1.0002-.046,z);
  normal = vec3(dot(p,right),dot(p,up),dot(p,back));
  tex = uv;
}`
const fragment = `
precision mediump float;
uniform sampler2D surface;
uniform vec3 tint;
uniform float turn, ring, emission;
varying mediump vec3 normal;
varying mediump vec2 tex;
void main() {
  if (ring > .5) {
    float r = tex.x;
    float division = 1.0 - .86*exp(-pow((r-.77)*60.0,2.0));
    float ridges = .56+.14*sin(r*97.0)+.095*sin(r*212.0)+.06*sin(r*450.0);
    float fade = smoothstep(0.0,.09,r)*(1.0-smoothstep(.93,1.0,r));
    gl_FragColor = vec4(vec3(.78,.69,.56)*(.63+ridges*.38),ridges*division*fade);
    return;
  }
  vec3 n = normalize(normal);
  vec3 texel = texture2D(surface, vec2(fract(tex.x+turn),tex.y)).rgb*tint;
  float light = max(0.0,dot(n,normalize(vec3(-.53,.42,.74))));
  float limb = pow(1.0-max(0.0,n.z),2.4);
  vec3 rgb = texel*(.13+.94*pow(light,.82))+texel*limb*light*.31;
  gl_FragColor = vec4(mix(rgb, texel*(1.02+.19*n.z), emission),1.0);
}`

function geometry(gl, points, indices) {
  const vbo = gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER,vbo)
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(points),gl.STATIC_DRAW)
  const ibo = gl.createBuffer()
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ibo)
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(indices),gl.STATIC_DRAW)
  return {vbo,ibo,length:indices.length}
}

function sphereMesh(gl) {
  const points = [], indices = [], lat = 48, lon = 80
  for(let row=0;row<=lat;row++) {
    const theta = Math.PI*row/lat
    for(let column=0;column<=lon;column++) {
      const phi = TAU*(column/lon-.5)
      points.push(Math.sin(theta)*Math.sin(phi),Math.cos(theta),Math.sin(theta)*Math.cos(phi),column/lon,row/lat)
      if(row<lat && column<lon) {
        const a = row*(lon+1)+column, b = a+lon+1
        indices.push(a,b,a+1,a+1,b,b+1)
      }
    }
  }
  return geometry(gl,points,indices)
}

function ringMesh(gl) {
  const points = [], indices = []
  for(let i=0;i<=128;i++) {
    const angle = TAU*i/128
    for(const u of [0,1]) {
      const r = mix(1.23,2.05,u)
      points.push(r*Math.cos(angle),0,r*Math.sin(angle),u,i/128)
    }
    if(i<128) {const a=i*2;indices.push(a,a+1,a+2,a+2,a+1,a+3)}
  }
  return geometry(gl,points,indices)
}

function setupGl(canvas) {
  const gl = canvas.getContext('webgl',{alpha:true,antialias:true,powerPreference:'low-power',premultipliedAlpha:false})
  if (!gl) return null
  function compile(type,source) {
    const shader = gl.createShader(type)
    gl.shaderSource(shader,source)
    gl.compileShader(shader)
    if (!gl.getShaderParameter(shader,gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader))
    return shader
  }
  const program = gl.createProgram()
  gl.attachShader(program,compile(gl.VERTEX_SHADER,vertex))
  gl.attachShader(program,compile(gl.FRAGMENT_SHADER,fragment))
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program,gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program))
  gl.useProgram(program)
  gl.enable(gl.DEPTH_TEST)
  const locations = Object.fromEntries('body target right up back distance radius focal aspect ring tilt lift surface tint turn emission'.split(' ').map(key=>[key,gl.getUniformLocation(program,key)]))
  const position = gl.getAttribLocation(program,'position'), uv = gl.getAttribLocation(program,'uv')
  gl.enableVertexAttribArray(position)
  gl.enableVertexAttribArray(uv)
  const sphere = sphereMesh(gl), rings = ringMesh(gl)
  const images = new Map()
  for(const name of [...planets.map(p=>p.name),'Sun','Moon',...moonTextures]) {
    const texture = gl.createTexture()
    gl.bindTexture(gl.TEXTURE_2D,texture)
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([174,166,153,255]))
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR)
    const image = new Image()
    image.onload = () => {
      gl.bindTexture(gl.TEXTURE_2D,texture)
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,image)
    }
    image.src = 'assets/'+name.toLowerCase()+'.jpg'
    images.set(name,texture)
  }
  return {
    draw(camera,bodies,view) {
      gl.viewport(0,0,canvas.width,canvas.height)
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)
      const uniform = (name,value) => Array.isArray(value) ? gl.uniform3fv(locations[name],value) : gl.uniform1f(locations[name],value)
      for(const name of ['target','right','up','back','distance']) uniform(name,camera[name])
      uniform('aspect',view.w/view.h)
      uniform('focal',camera.focal*2/view.h)
      function bind(mesh) {
        gl.bindBuffer(gl.ARRAY_BUFFER,mesh.vbo)
        gl.vertexAttribPointer(position,3,gl.FLOAT,false,20,0)
        gl.vertexAttribPointer(uv,2,gl.FLOAT,false,20,12)
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,mesh.ibo)
      }
      function draw(body,ring) {
        uniform('body',body.position)
        uniform('radius',body.radius)
        uniform('ring',ring ? 1 : 0)
        uniform('tilt',body.tilt ?? -.13)
        uniform('lift',body.lift ?? 1)
        uniform('turn',body.turn ?? 0)
        uniform('tint',body.tint ?? [1,1,1])
        uniform('emission',body.name==='Sun' ? 1 : 0)
        gl.bindTexture(gl.TEXTURE_2D,images.get(body.texture ?? body.name) ?? images.get('Moon'))
        gl.drawElements(gl.TRIANGLES,ring ? rings.length : sphere.length,gl.UNSIGNED_SHORT,0)
      }
      bind(sphere)
      for(const body of bodies) if(!body.moon?.artificial)draw(body,false)
      bind(rings)
      gl.enable(gl.BLEND)
      gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA)
      gl.depthMask(false)
      for(const body of bodies) if(body.name==='Saturn') draw(body,true)
      gl.depthMask(true)
      gl.disable(gl.BLEND)
    }
  }
}

function starfield(canvas,w,h) {
  const ctx=canvas.getContext('2d')
  let seed=8121
  const random=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296}
  ctx.clearRect(0,0,w,h)
  for(let i=0;i<38;i++){
    const t=random(), x=w*(.07+t*.87)+(random()-.5)*w*.26, y=h*(.86-t*.61)+(random()-.5)*h*.35
    const radius=(.07+random()*.16)*h
    const haze=ctx.createRadialGradient(x,y,0,x,y,radius)
    haze.addColorStop(0,'rgba(64,82,112,'+(.021+random()*.041)+')')
    haze.addColorStop(1,'rgba(29,36,68,0)')
    ctx.fillStyle=haze;ctx.fillRect(x-radius,y-radius,radius*2,radius*2)
  }
  for (let i=0;i<Math.round(w*h/340);i++) {
    const x=random()*w, y=random()*h, power=random(), warm=random()
    const radius=power>.994?1.65:power>.93?.83:.24+random()*.44
    ctx.fillStyle='rgba('+(warm>.86?'242,199,167':warm>.39?'184,207,229':'119,153,205')+','+(.13+Math.pow(power,3)*.64)+')'
    ctx.beginPath();ctx.arc(x,y,radius,0,TAU);ctx.fill()
    if (power>.994) {
      ctx.globalAlpha=.25
      ctx.fillRect(x-3.5,y-.35,7,.7);ctx.fillRect(x-.35,y-3.5,.7,7)
      ctx.globalAlpha=1
    }
  }
}

function rgb(hex) {
  return [1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255)
}

export class Scene {
  constructor(select, getMoons) {
    this.canvas = document.querySelector('#gl')
    this.sky = document.querySelector('#sky')
    this.overlay = document.querySelector('#overlay')
    this.viewport = document.querySelector('#viewport')
    this.stars = document.createElement('canvas')
    this.background = this.sky.getContext('2d')
    this.hud = this.overlay.getContext('2d')
    this.select = select
    this.getMoons = getMoons
    this.days = 0
    this.speed = 1
    this.running = !matchMedia('(prefers-reduced-motion: reduce)').matches
    this.reduced = !this.running
    this.labels = true
    this.trails = true
    this.selected = planets[4]
    this.yaw = .14
    this.pitch = .28
    this.zoom = 1
    this.points = []
    this.hits = []
    this.frame = this.frame.bind(this)
    try { this.renderer = setupGl(this.canvas) } catch (error) { console.error(error) }
    if (!this.renderer) document.querySelector('#render-error').hidden = false
    const rebuild = () => {
      try { this.renderer = setupGl(this.canvas) } catch (error) { console.error(error) }
      document.querySelector('#render-error').hidden = Boolean(this.renderer)
    }
    this.canvas.addEventListener('webglcontextlost',event=>{
      event.preventDefault()
      this.renderer=null
      document.querySelector('#render-error').hidden=false
    })
    this.canvas.addEventListener('webglcontextrestored',rebuild)
    new ResizeObserver(()=>this.resize()).observe(this.viewport)
    this.attachGestures()
    requestAnimationFrame(this.frame)
  }

  resize() {
    this.w=this.overlay.clientWidth
    this.h=this.overlay.clientHeight
    this.scale=Math.min(devicePixelRatio||1,1.7)
    for(const canvas of [this.sky,this.canvas,this.overlay]) {
      canvas.width=Math.round(this.w*this.scale)
      canvas.height=Math.round(this.h*this.scale)
    }
    this.stars.width=this.w
    this.stars.height=this.h
    if(this.w && this.h) starfield(this.stars,this.w,this.h)
  }

  focus(planet, moon = null) {
    if(this.selected===planet) {this.moon=moon;return}
    this.selected=planet
    this.moon=moon
    this.zoom=1
    this.yaw=planet?.name==='Saturn' ? -.30 : .14
    this.pitch=planet ? .28 : .72
  }

  reset() {
    this.zoom=1
    this.yaw=this.selected?.name==='Saturn' ? -.30 : .14
    this.pitch=this.selected ? .28 : .72
  }

  attachGestures() {
    const points = new Map()
    let moved=false, start, pinch
    const coords = event=>[event.clientX,event.clientY]
    const gap=()=>{const [a,b]=points.values();return Math.hypot(a[0]-b[0],a[1]-b[1])}
    const hit = (x,y)=>this.hits.find(p=>Math.hypot(p.x-x,p.y-y)<p.r)
    this.overlay.addEventListener('pointerdown',event=>{
      if(event.button!==0)return
      points.set(event.pointerId,coords(event))
      this.overlay.setPointerCapture(event.pointerId)
      if (points.size===1) {start=coords(event);moved=false}
      if (points.size===2) {pinch=gap();moved=true}
    })
    this.overlay.addEventListener('pointermove',event=>{
      if(!points.has(event.pointerId)) {
        const rect=this.overlay.getBoundingClientRect()
        this.overlay.classList.toggle('pointing',Boolean(hit(event.clientX-rect.left,event.clientY-rect.top)))
        return
      }
      const last=points.get(event.pointerId), current=coords(event)
      points.set(event.pointerId,current)
      if(points.size===2) {
        const next=gap()
        if(pinch>0)this.zoom=clamp(this.zoom*next/pinch,.48,2.4)
        pinch=next
      } else if(points.size===1) {
        if(Math.hypot(current[0]-start[0],current[1]-start[1])>5)moved=true
        if(!moved)return
        this.overlay.classList.add('dragging')
        this.yaw-=(current[0]-last[0])*.008
        this.pitch=clamp(this.pitch+(current[1]-last[1])*.007,-1.35,1.35)
      }
    })
    const release = event=>{
      if(!points.has(event.pointerId))return
      if(!moved && points.size===1 && event.type==='pointerup') {
        const rect=this.overlay.getBoundingClientRect()
        const target=hit(event.clientX-rect.left,event.clientY-rect.top)
        if(target)this.select(target.planet,target.moon)
      }
      points.delete(event.pointerId)
      if(points.size===1)start=[...points.values()][0]
      this.overlay.classList.remove('dragging')
    }
    this.overlay.addEventListener('pointerup',release)
    this.overlay.addEventListener('pointercancel',release)
    this.overlay.addEventListener('lostpointercapture',release)
    this.overlay.addEventListener('wheel',event=>{
      event.preventDefault()
      const sensitivity=event.deltaMode===1?.032:.002
      this.zoom=clamp(this.zoom*Math.exp(-event.deltaY*sensitivity),.48,2.4)
    },{passive:false})
  }

  cameraFor(target,radius,dt) {
    const focal=this.h*.82
    const focusSize=Math.min(this.h*.244,this.w*.248)
    const chosen=this.moon ? this.moon : null
    let distance=this.selected ? radius*focal/focusSize : Math.max(33,25*focal/(this.w*.44))
    if(chosen && this.selected)distance*=1.13
    distance/=this.zoom
    const blend=this.reduced ? 1 : 1-Math.exp(-dt*7)
    const old=this.camera
    const angle=mix(old?.yaw ?? this.yaw,this.yaw,blend)
    const pitch=mix(old?.pitch ?? this.pitch,this.pitch,blend)
    const sin=Math.sin(angle),cos=Math.cos(angle),sp=Math.sin(pitch),cp=Math.cos(pitch)
    return {focal,yaw:angle,pitch,
      target:target.map((value,i)=>mix(old?.target[i]??value,value,blend)),
      distance:mix(old?.distance??distance,distance,blend),
      right:[cos,0,-sin],up:[-sin*sp,cp,-cos*sp],back:[sin*cp,sp,cos*cp]}
  }

  project(p) {
    const c=this.camera, delta=sub(p,c.target)
    const z=c.distance-dot(delta,c.back)
    if(z<.03)return null
    return {x:this.w/2+dot(delta,c.right)*c.focal/z,y:this.h/2-dot(delta,c.up)*c.focal/z,z,scale:c.focal/z}
  }

  track(ctx,position,color,width) {
    ctx.beginPath()
    let drawing=false
    for(let i=0;i<=110;i++) {
      const p=this.project(position(TAU*i/110))
      if(!p) {drawing=false;continue}
      if(drawing)ctx.lineTo(p.x,p.y)
      else {ctx.moveTo(p.x,p.y);drawing=true}
    }
    ctx.strokeStyle=color
    ctx.lineWidth=width
    ctx.stroke()
  }

  bodies() {
    return [sun,...planets].map((planet,index)=>{
      const radius=index===0?1.19:displayRadii[index-1]
      const tilt={Earth:-.20,Mars:-.22,Saturn:-.25,Uranus:-1.5,Neptune:-.22}[planet.name]
      const rotation = ((this.days/planet.rotation)%1+1)%1
      return {planet,name:planet.name,position:planetPosition(planet,this.days),radius,turn:rotation+(planet.name==='Jupiter'?-.185:planet===sun?0:.035),tilt,lift:planet.name==='Saturn'?.91:planet.name==='Jupiter'?.94:1}
    })
  }

  moons(body) {
    const modes=this.getMoons(body.planet)
    const listed=modes.filter(moon=>moon.featured)
    if (this.moon?.km && !listed.some(moon=>moon.name===this.moon.name)) listed.push(this.moon)
    return listed.map((moon,index)=>{
      const far=Math.max(...listed.map(item=>item.km))
      const near=Math.min(...listed.map(item=>item.km))
      const fraction=far===near ? .48 : Math.log(moon.km/near)/Math.log(far/near)
      const narrow=this.w<520
      const displayAxis=(narrow?1.37:1.65)+(narrow?.70:1.16)*fraction+(body.name==='Saturn'?.65:0)
      const axis=body.radius*(moon.name==='S/2009 S1'?1.71:moon.artificial?1.25:displayAxis)
      const initial=narrow&&moon.name==='Callisto'?-.40:moonPhases[index%moonPhases.length]
      const phase=initial+TAU*this.days/moon.period*(moon.inclination>90?-1:1)
      const inclination=radians(Math.min(moon.inclination,180-moon.inclination))+.14
      const positionAt=phase=>add(body.position,ellipse(axis,moon.eccentricity,inclination,phase,-.37+index*.06))
      const color=moonColors[moon.name]
      const radius=body.radius*(moon.artificial?.07:body.name==='Mars'?.051:moon.name==='Moon'?.124:(moon.diameter||2600)/50000+.022)
      const texture=moonTextures.includes(moon.name)?moon.name:'Moon'
      const tint=color&&['Callisto','Europa','Titan'].includes(moon.name)?rgb(color).map(v=>.44+v*.67):undefined
      return {planet:body.planet,name:moon.name,moon,position:positionAt(phase),positionAt,phase,radius,texture,tint,turn:index*.134+(this.days/moon.period)%1}
    })
  }

  renderPaths(bodies,moons) {
    const ctx=this.background
    ctx.setTransform(this.scale,0,0,this.scale,0,0)
    ctx.clearRect(0,0,this.w,this.h)
    ctx.drawImage(this.stars,0,0)
    const solar=this.project(bodies[0].position)
    if(solar && solar.x>-120 && solar.x<this.w+120 && solar.y>-120 && solar.y<this.h+120){
      const glow=clamp(solar.scale*bodies[0].radius*2.65,5,260)
      const gradient=ctx.createRadialGradient(solar.x,solar.y,0,solar.x,solar.y,glow)
      gradient.addColorStop(0,'rgba(255,157,59,.55)')
      gradient.addColorStop(.4,'rgba(255,134,41,.16)')
      gradient.addColorStop(1,'rgba(255,115,27,0)')
      ctx.fillStyle=gradient
      ctx.fillRect(solar.x-glow,solar.y-glow,glow*2,glow*2)
    }
    if(!this.trails)return
    if(!this.selected) {
      planets.forEach((planet,index)=>{
        const path=phase=>ellipse(planet.orbit,planetEccentricities[index],radians(planetInclinations[index]),phase,index*.64)
        this.track(ctx,path,'rgba(119,158,187,.30)',.75)
      })
    }
    for(const body of moons) {
      this.track(ctx,body.positionAt,body.moon===this.moon?'rgba(147,235,208,.55)':'rgba(128,171,205,.32)',.75)
      ctx.strokeStyle=body.moon===this.moon?'rgba(147,235,208,.76)':'rgba(143,189,220,.45)'
      ctx.beginPath()
      let started=false
      for(let i=0;i<=24;i++){
        const p=this.project(body.positionAt(body.phase-i*.025*(body.moon.inclination>90?-1:1)))
        if(!p)continue
        if(started)ctx.lineTo(p.x,p.y)
        else {ctx.moveTo(p.x,p.y);started=true}
      }
      ctx.stroke()
    }
  }

  renderLabels(bodies) {
    const ctx=this.hud
    ctx.setTransform(this.scale,0,0,this.scale,0,0)
    ctx.clearRect(0,0,this.w,this.h)
    const projected=bodies.map(body=>({body,p:this.project(body.position)})).filter(item=>item.p).sort((a,b)=>a.p.z-b.p.z)
    const occupied=[]
    this.hits=[]
    for(const {body,p} of projected) {
      const r=p.scale*body.radius
      if(p.x+r<0||p.x-r>this.w||p.y+r<0||p.y-r>this.h)continue
      const occluded=projected.some(item=>item.p.z<p.z&&Math.hypot(item.p.x-p.x,item.p.y-p.y)<item.body.radius*item.p.scale-r*.35)
      if(occluded)continue
      this.hits.push({...p,r:Math.max(12,r),planet:body.planet,moon:body.moon})
      if(body.moon?.artificial) {
        ctx.save()
        ctx.translate(p.x,p.y)
        ctx.rotate(-.22)
        ctx.fillStyle='#95e7ef'
        ctx.fillRect(-2,-2,4,4)
        ctx.fillStyle='#5a94b9'
        ctx.fillRect(-9,-3,6,6)
        ctx.fillRect(3,-3,6,6)
        ctx.restore()
      }
      if(!this.labels)continue
      const primary=Boolean(this.selected===body.planet&&!body.moon)
      if(this.selected&&!body.moon&&!primary)continue
      ctx.font=primary?'700 12px ui-monospace,monospace':'500 10px ui-monospace,monospace'
      const label=primary?body.name.toUpperCase():body.name
      const width=ctx.measureText(label).width+15
      const lower=this.h-69, height=primary?23:19
      const x=clamp(p.x-width/2,5,this.w-width-5)
      const beneath=p.y+r+8
      let y=beneath+height<lower ? beneath : Math.max(34,p.y-r-height-7)
      if(y<33||y+height>lower)continue
      if(occupied.some(o=>x<o.x+o.w+3&&x+width+3>o.x&&y<o.y+o.h+3&&y+height+3>o.y)) {
        y=p.y-r-height-6
        if(y<32||occupied.some(o=>x<o.x+o.w+3&&x+width+3>o.x&&y<o.y+o.h+3&&y+height+3>o.y))continue
      }
      occupied.push({x,y,w:width,h:height})
      ctx.beginPath()
      ctx.roundRect(x,y,width,height,4)
      ctx.fillStyle=primary?'rgba(15,29,37,.95)':'rgba(8,17,29,.81)'
      ctx.strokeStyle=primary?'rgba(116,189,172,.66)':'rgba(130,162,189,.34)'
      ctx.fill();ctx.stroke()
      ctx.fillStyle=primary?'#a3e9d6':'#d3dee9'
      ctx.textAlign='center';ctx.textBaseline='middle'
      ctx.fillText(label,x+width/2,y+height/2+.5)
      this.hits.push({x:x+width/2,y:y+height/2,r:width*.52,planet:body.planet,moon:body.moon})
    }
  }

  frame(now) {
    const dt=Math.min(.05,(now-(this.last??now))/1000)
    this.last=now
    if(this.running)this.days+=dt*this.speed*.04
    if(this.w && this.h) {
      const bodies=this.bodies()
      const selected=bodies.find(body=>body.planet===this.selected)
      const moons=selected?this.moons(selected):[]
      const chosen=moons.find(body=>body.moon.name===this.moon?.name)
      const target=chosen?add(selected.position,scale(sub(chosen.position,selected.position),.43)):selected?.position??center
      this.camera=this.cameraFor(target,selected?.radius??1,dt)
      const visible=selected ? [selected,...(selected.planet===sun?[]:[bodies[0],...moons])] : bodies
      this.renderPaths(visible,moons)
      if(this.renderer)this.renderer.draw(this.camera,visible,this)
      else this.renderFallback(visible)
      this.renderLabels(visible)
    }
    requestAnimationFrame(this.frame)
  }

  renderFallback(bodies) {
    this.fallbackImages ??= new Map()
    const ctx=this.background
    const projected=bodies.map(body=>({body,p:this.project(body.position)})).filter(item=>item.p).sort((a,b)=>b.p.z-a.p.z)
    for(const {body,p} of projected) {
      const r=p.scale*body.radius
      if(body.moon?.artificial)continue
      const name=(body.texture??body.name).toLowerCase()
      if(!this.fallbackImages.has(name)){
        const image=new Image()
        image.src='assets/'+name+'-chip.webp'
        this.fallbackImages.set(name,image)
      }
      const image=this.fallbackImages.get(name)
      const size=r*(name==='saturn'?3.6:2)
      if(image.complete&&image.naturalWidth)ctx.drawImage(image,p.x-size/2,p.y-size/2,size,size)
    }
  }
}
