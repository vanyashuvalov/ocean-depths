// Interleaved position, smooth normal, albedo and animation channel.
// Surface callbacks are sampled only at load time, never during a frame.
function compactGrid(nu,nv){
 return [nu>=10?Math.max(8,Math.round(nu*.54)):nu,nv>=8?Math.max(6,Math.round(nv*.57)):nv]
}
function meshBuilder(compact=false){
 const colors=new Map()
 let vertices=new Float32Array(0),indices=new Uint16Array(0)
 let vertexCount=0,indexCount=0
 // Reserve a whole patch at a time. A packed buffer avoids the much larger
 // arrays of JS numbers that would coexist with both WebGL buffers at finish.
 function grow(buffer,needed,limit){
  if(needed<=buffer.length)return buffer
  const next=new buffer.constructor(Math.min(limit,Math.max(needed,buffer.length*2)))
  next.set(buffer)
  return next
 }
 function finish(){
  // Transfer only used bytes to the render thread, with no spare capacity.
  return {
   vertices:vertexCount*10===vertices.length?vertices:vertices.slice(0,vertexCount*10),
   indices:indexCount===indices.length?indices:indices.slice(0,indexCount)
  }
 }
 const {PI,sin,cos,hypot}=Math
 const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]]
 const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
 function unit(v,otherwise=[0,0,1]){
  const h=hypot(...v)
  return h>1e-13?v.map(x=>x/h):otherwise
 }
 function rgb(hex){
  let c=colors.get(hex)
  if(!c){
   const n=parseInt(hex.slice(1),16)
   c=[(n>>16)/255,((n>>8)&255)/255,(n&255)/255]
   colors.set(hex,c)
  }
  return c
 }
 function grid(nu,nv,fn,color,part=0,ballPoles=false){
  // Dense repeaters can be only a few pixels wide. Retain each limb,
  // scale and fin, sampling their curved surfaces at a coarser interval.
  if(compact){
   ;[nu,nv]=compactGrid(nu,nv)
   if(ballPoles){nu=Math.min(nu,8);nv=Math.min(nv,6)}
  }
  const base=vertexCount,stride=nv+1
  vertexCount+=(nu+1)*stride
  if(vertexCount>65535)throw Error('Mesh exceeds WebGL 1 index limit')
  vertices=grow(vertices,vertexCount*10,65535*10)
  indices=grow(indices,indexCount+6*nu*(ballPoles?nv-1:nv),65535*6)
  const pts=new Array((nu+1)*stride)
  for(let i=0;i<=nu;i++)for(let j=0;j<=nv;j++)pts[i*stride+j]=fn(i/nu,j/nv)
  const close=(a,b)=>{
   const p=pts[a],q=pts[b]
   return (p[0]-q[0])**2+(p[1]-q[1])**2+(p[2]-q[2])**2<1e-14
  }
  const solid=typeof color==='function'?null:rgb(color)
  for(let i=0;i<=nu;i++)for(let j=0;j<=nv;j++){
   const k=i*stride+j,l=base+k,u=i/nu,v=j/nv
   // Only boundary vertices can sample across a closed seam. Keep the
   // two tangents and normal in registers instead of allocating 4 vectors.
   const wrapU=(i===0||i===nu)&&close(j,nu*stride+j)
   const wrapV=(j===0||j===nv)&&close(k-j,k-j+nv)
   let a=pts[k+(i<nu?stride:wrapU?stride*(1-nu):0)],b=pts[k-(i?stride:wrapU?stride*(1-nu):0)]
   let ux=a[0]-b[0],uy=a[1]-b[1],uz=a[2]-b[2]
   a=pts[k+(j<nv?1:wrapV?1-nv:0)];b=pts[k-(j?1:wrapV?1-nv:0)]
   let vx=a[0]-b[0],vy=a[1]-b[1],vz=a[2]-b[2]
   // Poles converge to one point. Use the neighbouring ring's tangent.
   if(ux*ux+uy*uy+uz*uz<1e-20){
    const m=k+(j?-1:1)
    a=pts[m+(i<nu?stride:0)];b=pts[m-(i?stride:0)]
    ux=a[0]-b[0];uy=a[1]-b[1];uz=a[2]-b[2]
   }
   if(vx*vx+vy*vy+vz*vz<1e-20){
    const m=k+(i?-stride:stride)
    a=pts[m+(j<nv?1:0)];b=pts[m-(j?1:0)]
    vx=a[0]-b[0];vy=a[1]-b[1];vz=a[2]-b[2]
   }
   const nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx,h=hypot(nx,ny,nz)
   const p=pts[k],c=solid||rgb(color(u,v)),o=l*10
   vertices[o]=p[0];vertices[o+1]=p[1];vertices[o+2]=p[2]
   vertices[o+3]=h>1e-13?nx/h:0
   vertices[o+4]=h>1e-13?ny/h:0
   vertices[o+5]=h>1e-13?nz/h:1
   vertices[o+6]=c[0];vertices[o+7]=c[1];vertices[o+8]=c[2]
   vertices[o+9]=typeof part==='function'?part(u,v):part
   if(i<nu&&j<nv){
    // Ball poles collapse a row to a point. Omit only zero-area faces.
    if(!ballPoles||j>0){
     indices[indexCount++]=l;indices[indexCount++]=l+stride;indices[indexCount++]=l+1
    }
    if(!ballPoles||j<nv-1){
     indices[indexCount++]=l+1;indices[indexCount++]=l+stride;indices[indexCount++]=l+stride+1
    }
   }
  }
 }
 function ball([x,y,z],[a,b,h],color,part,nu=12,nv=8){
  if(compact&&nu<=8){nu=5;nv=3}
  grid(nu,nv,(u,v)=>[x+a*cos(u*2*PI)*sin(v*PI),y-b*cos(v*PI),z+h*sin(u*2*PI)*sin(v*PI)],color,part,true)
 }
 function tube(steps,sides,path,radius,color,part){
  if(compact){
   if(steps<10)steps=Math.max(1,Math.ceil(steps*.58))
   sides=Math.max(4,Math.ceil(sides*.68))
  }
  const spine=Array.from({length:steps+1},(_,i)=>path(i/steps))
  // Parallel transport keeps narrow stems and tentacles free of axial flips.
  let last
  const frames=spine.map((p,i)=>{
   const t=unit(sub(spine[Math.min(i+1,steps)],spine[Math.max(0,i-1)]))
   const a=unit(cross(t,last||(Math.abs(t[2])<.9?[0,0,1]:[0,1,0])))
   const b=cross(a,t);last=b
   return [a,b]
  })
  grid(steps,sides,(u,v)=>{
   const i=Math.round(u*steps),[a,b]=frames[i],r=typeof radius==='function'?radius(u):radius
   const p=spine[i],c=cos(v*2*PI),s=sin(v*2*PI)
   return [p[0]+r*(a[0]*c+b[0]*s),p[1]+r*(a[1]*c+b[1]*s),p[2]+r*(a[2]*c+b[2]*s)]
  },color,part)
 }
 return {grid,ball,tube,finish,compact}
}
// Choose the mesh once per viewport scale, never from frame rate. Otherwise
// details pop as the camera passes an animal or the device warms up.
const repeatedMeshes=new Set(['lace','kelp','grass','anemone','urchin','star','coral','plumose',
 'anchovy','mackerel','krill','market','bluefish','lantern','stone0','stone1','stone2','stone3',
 'octopus','barracuda','salmon','nettle','seal','lion','sunflower','ray','leopard','tuna','mola'])
function compactMesh(kind,pixelsPerMetre){
 return (repeatedMeshes.has(kind)||familyOf[kind]>=10)&&pixelsPerMetre<200
}
function modelData(kind,compact=false){
 const m=meshBuilder(compact)
 if(kind.endsWith('Plate'))buildPlate(m,kind)
 else if(kind==='microbe')buildCell(m)
 else if(kind==='silt')buildSilt(m)
 else if(kind==='architeuthis')buildGiantSquid(m)
 else if(familyOf[kind]===17)buildRelics(m,kind)
 else if(familyOf[kind]===16)buildTrench(m,kind)
 else if(familyOf[kind]===15)buildAbyss(m,kind)
 else if(familyOf[kind]===13)buildMidnight(m,kind)
 else if(familyOf[kind]===14)buildSeafloor(m,kind)
 else if(familyOf[kind]===10)buildShoals(m,kind)
 else if(familyOf[kind]===11)buildShelf(m,kind)
 else if(familyOf[kind]===12)buildPelagia(m,kind)
 else if(familyOf[kind]===8)buildOffshore(m,kind)
 else if(familyOf[kind]===9)buildTide(m,kind)
 else if(familyOf[kind]===4)buildSwimmers(m,kind)
 else if(familyOf[kind]===5)buildDrift(m,kind)
 else if(familyOf[kind]===6)buildBottom(m,kind)
 else if(['ray','octopus'].includes(kind))buildArms(m,kind)
 else if(['nettle','comb','squid','siphon'].includes(kind))buildPelagic(m,kind)
 else if(kind.startsWith('stone')||kind==='sand'||kind==='bank'||kind==='wall')buildStone(m,kind)
 else buildReef(m,kind)
 return m.finish()
}

// Rounded enamel sign with a metal lip, four fasteners and a suspended bridle.
function buildPlate(m,kind){
 const {cos,sin,PI}=Math
 // Each quadrant ends in a straight run to the next corner.
 function edge(u,r,z){
  const k=Math.min(3,Math.floor(4*u)),v=u*4-k
  const angle=(k+Math.min(1,v*2))*PI/2
  const x=k===0||k===3?.464:-.464,y=k<2?.138:-.138
  const f=1-2*Math.max(0,2*v-1)
  return [x*(k%2?1:f)+r*cos(angle),y*(k%2?f:1)+r*sin(angle),z]
 }
 m.grid(64,1,(u,v)=>edge(u,.035,-.029+.041*v),'#46616a')
 m.grid(64,4,(u,v)=>edge(u,.035-.009*v,.012+.007*sin(v*PI/2)),'#9daea7')
 m.grid(64,1,(u,v)=>edge(u,.026,.019).map((x,i)=>i===2?x:x*v),'#153234',zoneStops.findIndex(([,id])=>kind===id)+1)
 for(const side of [-1,1]){
  for(const end of [-1,1])m.ball([side*.443,end*.112,.019],[.014,.014,.009],'#b3ada0',0)
  m.tube(10,8,u=>[side*.33*(1-u),-.15-u*.19,0],.005,'#769198',0)
 }
 m.ball([0,-.35,0],[.029,.029,.029],'#c8b98b',0)
 if(kind==='epiPlate')m.tube(2,8,u=>[0,-.35-u,0],.006,'#65858d',0)
 else m.ball([0,-.426,0],[.089,.057,.059],'#b8632c',0)
}

// Generate upcoming species off the animation thread. Transfer ownership
// of typed arrays so each model needs only one copy before GPU upload.
if(typeof WorkerGlobalScope!=='undefined'&&self instanceof WorkerGlobalScope){
 self.onmessage=({data})=>{
  // The main thread can request another depth while this worker is warm.
  // Messages on one worker are ordered, so model code is loaded only once.
  if(data.scripts){
   importScripts(...data.scripts)
   Object.assign(familyOf,data.families)
   return
  }
  for(const kind of data.kinds){
   const compact=compactMesh(kind,data.ppm)
   const {vertices,indices}=modelData(kind,compact)
   self.postMessage({kind,vertices,indices,compact},[vertices.buffer,indices.buffer])
  }
 }
}
