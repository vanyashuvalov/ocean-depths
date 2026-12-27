// Interleaved position, smooth normal, albedo and animation channel.
// Surface callbacks are sampled only at load time, never during a frame.
function compactGrid(nu,nv){
 return [nu>=10?Math.max(8,Math.round(nu*.54)):nu,nv>=8?Math.max(6,Math.round(nv*.57)):nv]
}
function meshBuilder(compact=false){
 const vertices=[],indices=[],colors=new Map()
 const {PI,sin,cos,hypot}=Math
 const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]]
 const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
 function unit(v,otherwise=[0,0,1]){
  const h=hypot(...v)
  return h>1e-13?v.map(x=>x/h):otherwise
 }
 function rgb(hex){
  if(!colors.has(hex)){
   const n=parseInt(hex.slice(1),16)
   colors.set(hex,[(n>>16)/255,((n>>8)&255)/255,(n&255)/255])
  }
  return colors.get(hex)
 }
 function grid(nu,nv,fn,color,part=0,ballPoles=false){
  // Dense repeaters can be only a few pixels wide. Retain each limb,
  // scale and fin, sampling their curved surfaces at a coarser interval.
  if(compact){
   ;[nu,nv]=compactGrid(nu,nv)
   if(ballPoles){nu=Math.min(nu,8);nv=Math.min(nv,6)}
  }
  const base=vertices.length/10,stride=nv+1
  if(base+(nu+1)*stride>65535)throw Error('Mesh exceeds WebGL 1 index limit')
  const pts=[]
  for(let i=0;i<=nu;i++)for(let j=0;j<=nv;j++)pts.push(fn(i/nu,j/nv))
  const close=(a,b)=>{
   const p=pts[a],q=pts[b]
   return (p[0]-q[0])**2+(p[1]-q[1])**2+(p[2]-q[2])**2<1e-14
  }
  for(let i=0;i<=nu;i++)for(let j=0;j<=nv;j++){
   const k=i*stride+j,l=base+k,u=i/nu,v=j/nv
   const wrapU=close(j,nu*stride+j),wrapV=close(k-j,k-j+nv)
   let du=sub(pts[k+(i<nu?stride:wrapU?stride*(1-nu):0)],pts[k-(i?stride:wrapU?stride*(1-nu):0)])
   let dv=sub(pts[k+(j<nv?1:wrapV?1-nv:0)],pts[k-(j?1:wrapV?1-nv:0)])
   // Poles converge to one point. Use the neighbouring ring's tangent.
   if(hypot(...du)<1e-10){
    const m=k+(j? -1:1);du=sub(pts[m+(i<nu?stride:0)],pts[m-(i?stride:0)])
   }
   if(hypot(...dv)<1e-10){
    const m=k+(i?-stride:stride);dv=sub(pts[m+(j<nv?1:0)],pts[m-(j?1:0)])
   }
   const shade=typeof color==='function'?color(u,v):color
   const p=pts[k],n=unit(cross(du,dv)),c=rgb(shade)
   vertices.push(p[0],p[1],p[2],n[0],n[1],n[2],c[0],c[1],c[2],typeof part==='function'?part(u,v):part)
   if(i<nu&&j<nv){
    // Ball poles collapse a row to a point. Omit only zero-area faces.
    if(!ballPoles||j>0)indices.push(l,l+stride,l+1)
    if(!ballPoles||j<nv-1)indices.push(l+1,l+stride,l+stride+1)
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
   return spine[i].map((x,k)=>x+r*(a[k]*cos(v*2*PI)+b[k]*sin(v*2*PI)))
  },color,part)
 }
 return {grid,ball,tube,finish:()=>({vertices:new Float32Array(vertices),indices:new Uint16Array(indices)})}
}
// Choose the mesh once per viewport scale, never from frame rate. Otherwise
// details pop as the camera passes an animal or the device warms up.
const repeatedMeshes=new Set(['lace','kelp','grass','anemone','urchin','star','coral','plumose',
 'anchovy','mackerel','krill','market','bluefish','lantern','stone0','stone1','stone2','stone3'])
function compactMesh(kind,pixelsPerMetre){
 return (repeatedMeshes.has(kind)||familyOf[kind]>=10)&&pixelsPerMetre<200
}
function modelData(kind,compact=false){
 const m=meshBuilder(compact)
 if(kind.endsWith('Plate'))buildPlate(m,kind)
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
  importScripts(...data.scripts)
  Object.assign(familyOf,data.families)
  for(const kind of data.kinds){
   const compact=compactMesh(kind,data.ppm)
   const {vertices,indices}=modelData(kind,compact)
   self.postMessage({kind,vertices,indices,compact},[vertices.buffer,indices.buffer])
  }
  self.close()
 }
}
