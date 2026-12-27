// Screen-aligned orthographic camera: x/y are CSS pixels, positive z is
// towards the diver. The shared depth buffer resolves overlapping habitats.
function gpuProgram(gl,vs,fs,attributes=[]){
 const prog=gl.createProgram()
 for(const [type,code] of [[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){
  const shader=gl.createShader(type)
  gl.shaderSource(shader,code);gl.compileShader(shader)
  if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader))
  gl.attachShader(prog,shader)
 }
 attributes.forEach((name,i)=>gl.bindAttribLocation(prog,i,name))
 gl.linkProgram(prog)
 if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(prog))
 return prog
}
function solidRenderer(gl){
 const attributes=['position','normal','albedo','channel']
 const vertex=`
 precision highp float;
 attribute vec3 position,normal,albedo;
 attribute float channel;
 uniform vec3 center,scale;
 uniform vec4 rotation;
 uniform vec2 screen;
 uniform float key;
 ${lightSpace}
 uniform float family,time,pan,range;
 varying vec3 N,C,V;
 varying vec3 world;
 varying float material;
 varying float fog;
 ${armsMotion}
 ${pelagicMotion}
 ${reefMotion}
 ${swimmersMotion}
 ${driftMotion}
 ${bottomMotion}
 ${offshoreMotion}
 ${tideMotion}
 ${shoalsMotion}
 ${shelfMotion}
 ${pelagiaMotion}
 ${pursuitMotion}
 ${midnightMotion}
 ${seafloorMotion}
 uniform float reaction;
 mat2 camTurn(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
 void main(){
  vec3 p=position,n=normal,col=albedo;
  float phase=rotation.w;
  if(family<.5)moveArms(p,n,col,channel,time,phase);
  else if(family<1.5)movePelagic(p,n,col,channel,time,phase);
  else if(family<2.5)moveReef(p,n,col,channel,time,phase);
  else if(family==4.)moveSwimmers(p,n,col,channel,time,phase);
  else if(family==5.)moveDrift(p,n,col,channel,time,phase);
  else if(family==6.)moveBottom(p,n,col,channel,time,phase);
  else if(family==8.)moveOffshore(p,n,col,channel,time,phase);
  else if(family==9.)moveTide(p,n,col,channel,time,phase);
  else if(family==10.)moveShoals(p,n,col,channel,time,phase);
  else if(family==11.)moveShelf(p,n,col,channel,time,phase);
  else if(family==12.)movePelagia(p,n,col,channel,time,phase);
  else if(family==13.)moveMidnight(p,n,col,channel,time,phase);
  else if(family==14.)moveSeafloor(p,n,col,channel,time,phase);
  if(family==8.&&channel==1.&&reaction>0.)sweepThresher(p,n,reaction);
  if(family==6.&&channel>1.5&&channel<2.5&&reaction>0.){
   // Pivot only the pincers around the basal joint when the crabs meet.
   mat2 lift=camTurn(.54*reaction);
   p.yz=lift*(p.yz-vec2(-.22,.12))+vec2(-.22,.12);
   n.yz=lift*n.yz;
  }
  // Chromatophores change the skin tone without deforming the animal.
  if(family==0.&&channel>.5)col=mix(col,vec3(.19,.28,.31)+col*.32,reaction);
  p*=scale;n/=scale;
  mat2 yaw=camTurn(rotation.x),pitch=camTurn(rotation.y),roll=camTurn(rotation.z);
  p.xz=yaw*p.xz;n.xz=yaw*n.xz;
  p.yz=pitch*p.yz;n.yz=pitch*n.yz;
  p.xy=roll*p.xy;n.xy=roll*n.xy;
  p+=center;
  world=p/range;material=channel;
  V=position;N=normalize(n);C=col;
  fog=smoothstep(.024,.62,-p.z/range);
  if(family==2.&&channel<1.5)fog=max(fog,.91*smoothstep(.12,.27,-p.z/range));
  p.x+=p.z*pan;
  gl_Position=key< -1.5?shadowPosition(world,key):vec4((p.xy/screen*2.-1.)*vec2(1.,-1.),-p.z/range,1.);
 }`
 const program=gpuProgram(gl,vertex,`
 precision highp float;
 uniform float time,key,family,depth,range,pan,reaction;
 uniform vec2 screen;
 ${immersionLight}
 uniform vec4 contact[10];
 uniform sampler2D enamel;
 varying vec3 N,C,V;
 varying vec3 world;
 varying float material;
 varying float fog;
 float hash3(vec3 p){
  p=fract(p*.1031);p+=dot(p,p.zyx+33.33);return fract((p.x+p.y)*p.z);
 }
 void main(){
  vec3 n=normalize(N);if(n.z<0.)n=-n;
  vec3 l=localDirection(world,depth);
  float diffuse=max(0.,dot(n,l));
  float edge=pow(max(0.,1.-n.z),2.8);
  vec3 col=C;
  float rock=family==3.?1.:0.;
  float sun=exp(-depth*.025);
  if(family<.5&&material<.5){
   col=mix(col,col*vec3(.47,.92,1.28),.75);
   col+=vec3(.22,.69,.76)*pow(1.-n.z,3.)*.56;
  }
  if(family>1.5&&family<2.5&&material<2.5){
   col*=.62+.49*smoothstep(.0,.8,-V.y);
   col+=vec3(.15,.14,.026)*smoothstep(.4,.95,-V.y)*sun;
  }
  if(rock>.5){
   float vein=sin(19.*V.y+cos(10.*V.z)+2.*sin(V.x*8.));
   col*=.91+.11*hash3(floor(V*162.))+.037*vein;
   col+=vec3(.11,.145,.135)*smoothstep(.946,1.,hash3(floor(V*77.)))*diffuse;
   col*=1.-.35*smoothstep(-.33,.42,V.y);
   col=mix(col,vec3(.021,.082,.163),.43*smoothstep(-.32,.22,V.y));
   col+=vec3(.012,.068,.052)*sun*diffuse;
   // Only nearby surfaces behind an attached animal receive its soft shadow.
   float shade=0.;
   for(int i=0;i<10;i++){
    vec4 c=contact[i];
    if(c.w>0.){
     vec3 d=(world-c.xyz)/c.w;
     shade=max(shade,max(0.,1.-dot(d.xy,d.xy))*smoothstep(0.,.14,-d.z)*(1.-smoothstep(.6,2.,-d.z)));
    }
   }
   col*=1.-.32*shade;
   if(material>7.5)col*=.83+.17*sin(12.*V.x+V.z*3.);
  }
  // Transmitted light is strongest at thin tissue and leaf edges.
  if(family==2.&&material<2.5)col+=C*vec3(.38,.33,.1)*sun*max(0.,-dot(n,l));
  if((family==12.&&material>=10.)||(family==9.&&material>29.5)||(family==5.&&material<9.)||(family==1.&&material<5.))
   col+=vec3(.1,.21,.27)*edge*(.55+sun);
  vec2 uv=(world.xy+vec2(world.z*pan,0.))*range/screen;
  col=immersed(col,world,n,uv,depth,time,rock>.5?.06:family==4.?.93:.53);
  vec3 sea=mix(vec3(.0,.55,.625)*exp(-world.y*2.)+vec3(.0,.02,.117),vec3(.009,.049,.098),smoothstep(0.,305.,depth));
  col=mix(col,sea*daylight(depth)+backscatter(uv,depth,time,3.5),fog*.96);
  col+=sun*vec3(.012,.067,.076)*smoothstep(.035,.31,-world.z);
  // Photophores have their own emission even in the absence of a torch.
  if(family==8.&&material>12.5)col+=vec3(.23,.86,.94)*(.75+.2*sin(2.*time+17.*V.x));
  if(family==13.&&material==20.){
   float glow=.81+.19*sin(2.6*time+V.x*17.);
   col+=glow*vec3(.40,.96,1.);
  }
  if(family==12.&&material==20.&&reaction>0.){
   float arc=cos(atan(V.z,V.x)+reaction*19.);
   col+=vec3(.16,.85,1.)*sqrt(reaction)*smoothstep(.29,1.,arc);
  }
  if(family==9.&&material==30.){
   float pulse=pow(max(0.,cos(time*1.61-V.x*2.)),9.);
   col+=vec3(.16,.81,.78)*pulse*exp(-84.*abs(V.y-.28));
  }
  if(family==7.&&material>.5){
   vec2 label=vec2(V.x+.5,(V.y/.35+.5+material-1.)/3.);
   float ink=texture2D(enamel,label).a;
   // Keep the retroreflective inscription legible outside the main beam.
   col=mix(col,vec3(.76,.94,.89)*(.87+.13*cone(uv)),ink);
  }
  gl_FragColor=vec4(col,1.);
 }`,attributes)
 // Shared attribute locations let both programs use the same VAOs. The
 // depth/ID linker can discard normal transforms, colour and fog entirely.
 const auxiliary=gpuProgram(gl,vertex,`
 precision highp float;
 uniform float key;
 void main(){
  float z=gl_FragCoord.z*255.;
  gl_FragColor=key>=0.?vec4(key,0.,0.,1.):vec4(floor(z)/255.,fract(z),0.,1.);
 }`,attributes)
 const uniforms=[program,auxiliary].map(shader=>{
  const locations={}
  for(const k of ['reaction','torch','emitter','contact','center','scale','rotation','screen','family','time','pan','range','depth','key'])locations[k]=gl.getUniformLocation(shader,k)
  return locations
 })
 let un,sceneTime,lastStroke
 const attrs=['position','normal','albedo','channel'].map(k=>gl.getAttribLocation(program,k))
 // Rasterise the three inscriptions once. Texture unit zero belongs to shadows.
 const paint=document.createElement('canvas')
 paint.width=1024;paint.height=360*zoneStops.length
 const ctx=paint.getContext('2d')
 ctx.textAlign='center';ctx.fillStyle='white'
 for(const [i,[,id]] of zoneStops.entries()){
  const {name,range}=zones[id]
  ctx.font='600 91px system-ui'
  ctx.fillText(name,512,165+i*360,825)
  ctx.font='500 66px system-ui'
  ctx.fillText(range,512,264+i*360)
 }
 gl.useProgram(program)
 gl.uniform1i(gl.getUniformLocation(program,'enamel'),1)
 gl.uniform1i(gl.getUniformLocation(program,'torchMap'),2)
 gl.activeTexture(gl.TEXTURE1)
 gl.bindTexture(gl.TEXTURE_2D,gl.createTexture())
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,paint)
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR)
 for(const axis of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,axis,gl.CLAMP_TO_EDGE)
 gl.activeTexture(gl.TEXTURE0)
 const library=new Map(),prepared=new Map()
 // Start after the first scene has populated the library. Use the same
 // versioned sources as the page, including when hosted in a subdirectory.
 if(typeof Worker!=='undefined'&&location.protocol!=='file:')requestAnimationFrame(()=>requestAnimationFrame(prepareModels))
 function prepareModels(){
  const kinds=['anchovy','mackerel','stoneShelfL','stoneShelfR','octopus','coral','crab','mesoPlate','bathyPlate',...Object.keys(catalog)]
  const pending=[...new Set(kinds)].filter(k=>!library.has(k)&&!fishKinds.includes(k))
  const sources=Array.from(document.scripts,s=>s.src)
  const scripts=sources.filter(src=>/\/(atlas|slope|arms|pelagic|reef|diversity|swimmers|drift|bottom|offshore|tide|shoals|shelf|pelagia|midnight|seafloor)\.js(\?|$)/.test(src))
  try{
   const worker=new Worker(sources.find(src=>/\/mesh\.js(\?|$)/.test(src)))
   worker.onmessage=({data})=>{
    if(!library.has(data.kind))prepared.set(data.kind,data)
   }
   worker.onerror=()=>worker.terminate()
   worker.postMessage({scripts,kinds:pending,ppm,families:familyOf})
  }catch{
   // Sandboxed previews may forbid workers. mesh() can still build on demand.
  }
 }
 const vao=gl.getExtension('OES_vertex_array_object')
 function bindGeometry(m){
  gl.bindBuffer(gl.ARRAY_BUFFER,m.points);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,m.faces)
  attrs.forEach((a,i)=>{gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,i===3?1:3,gl.FLOAT,false,40,i*12)})
 }
 function mesh(kind){
  const compact=compactMesh(kind,ppm),cached=library.get(kind)
  if(cached?.compact===compact)return cached
  if(vao)vao.bindVertexArrayOES(null)
  if(cached){
   if(vao)vao.deleteVertexArrayOES(cached.layout)
   gl.deleteBuffer(cached.points);gl.deleteBuffer(cached.faces)
  }
  const ready=prepared.get(kind)
  const {vertices,indices}=ready?.compact===compact?ready:modelData(kind,compact)
  prepared.delete(kind)
  const upload=(target,data)=>{
   const b=gl.createBuffer();gl.bindBuffer(target,b);gl.bufferData(target,data,gl.STATIC_DRAW);return b
  }
  const family=kind.endsWith('Plate')?7:familyOf[kind]??(['ray','octopus'].includes(kind)?0:['nettle','comb','squid','siphon'].includes(kind)?1:catalog[kind]?2:3)
  const obj={compact,points:upload(gl.ARRAY_BUFFER,vertices),faces:upload(gl.ELEMENT_ARRAY_BUFFER,indices),count:indices.length,family}
  // Reuse immutable attribute layouts for the colour, shadow and picking passes.
  if(vao){
   obj.layout=vao.createVertexArrayOES()
   vao.bindVertexArrayOES(obj.layout);bindGeometry(obj);vao.bindVertexArrayOES(null)
  }
  library.set(kind,obj);return obj
 }
 return {
  begin(w,h,t,depth,pan,range,objects,spot,lamp,aux){
   sceneTime=t;lastStroke=0
   un=uniforms[aux?1:0]
   gl.useProgram(aux?auxiliary:program)
   if(!aux){
    const contacts=new Float32Array(40)
    let at=0
    for(const {kind,x,y,z,size} of objects){
     if(!['crab','redcrab','star','octopus','lace','coral','brooder','kingcrab','tanner','seaPig','longspine','bamboo'].includes(kind)||y<0||y>h)continue
     const r=size*(kind.endsWith('crab')?.86:kind==='octopus'?.29:kind==='star'?.6:.36)
     contacts.set([x/range,(y+.2*r)/range,z/range,r/range],at)
     if((at+=4)===contacts.length)break
    }
    gl.uniform4fv(un.contact,contacts);gl.uniform4fv(un.torch,spot);gl.uniform1f(un.depth,depth)
   }
   gl.uniform2f(un.screen,w,h);gl.uniform4fv(un.emitter,lamp)
   gl.uniform1f(un.time,t);gl.uniform1f(un.pan,pan);gl.uniform1f(un.range,range)
  },
  draw({kind,x,y,z,size,yaw=0,pitch=0,roll=0,seed=0,reaction=0,stroke=0},id){
   const m=mesh(kind)
   if(vao)vao.bindVertexArrayOES(m.layout)
   else bindGeometry(m)
   gl.uniform3f(un.center,x,y,z);gl.uniform3fv(un.scale,typeof size==='number'?[size,size,size]:size)
   gl.uniform4f(un.rotation,yaw,pitch,roll,seed)
   if(stroke||lastStroke)gl.uniform1f(un.time,sceneTime+stroke)
   lastStroke=stroke
   gl.uniform1f(un.reaction,reaction);gl.uniform1f(un.key,id);gl.uniform1f(un.family,m.family)
   gl.drawElements(gl.TRIANGLES,m.count,gl.UNSIGNED_SHORT,0)
  },
  end(){if(vao)vao.bindVertexArrayOES(null)}
 }
}
function plankton(gl){
 const program=gpuProgram(gl,`
 attribute vec4 point;
 uniform vec4 motion;
 uniform float depth,offset;
 uniform bool signals;
 ${torchLight}
 varying float intensity,blur;
 void main(){
  if(signals){
   gl_Position=vec4(point.xy,point.w,1.);
   gl_PointSize=motion.w*(10.+point.z*14.);
   blur=-1.;intensity=point.z;
   return;
  }
  float z=point.z;
  vec2 q=point.xy+vec2(.018*sin(motion.x*.28+point.y*45.)+motion.z*z-offset*(.53+.54*z),-motion.x*(.004+.009*z)+motion.y*(.57+.43*z));
  gl_Position=vec4(fract(q)*2.-1.,.65-z,1.);
  // Close particles have broad, faint discs. Small distant grains remain sharp.
  blur=smoothstep(.87,1.,z);
  gl_PointSize=(.85+2.4*z*z+9.*blur)*motion.w;
  intensity=(.07+.24*z)*(.78+.22*sin(1.35*motion.x+point.x*270.))*(1.-.78*blur);
  intensity*=daylight(depth).b+1.85*cone(vec2(fract(q.x),1.-fract(q.y)))*night(depth);
 }`,`
 precision mediump float;
 varying float intensity,blur;
 void main(){
  vec2 q=gl_PointCoord-.5;
  float r=length(q);
  if(blur<0.){
   float light=intensity*(.35*exp(-27.*r*r)+1.17*exp(-335.*r*r));
   gl_FragColor=vec4(vec3(.24,.89,1.)*light,0.);
   return;
  }
  float a=mix(exp(-15.*r*r),1.-smoothstep(.19,.5,r),blur)*intensity;
  gl_FragColor=vec4(vec3(.71,.97,1.)*a,a);
 }`)
 const buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf)
 gl.bufferData(gl.ARRAY_BUFFER,Float32Array.from({length:2850},()=>Math.random()),gl.STATIC_DRAW)
 const loc=gl.getAttribLocation(program,'point'),motion=gl.getUniformLocation(program,'motion')
 const torch=gl.getUniformLocation(program,'torch'),meters=gl.getUniformLocation(program,'depth')
 const offset=gl.getUniformLocation(program,'offset'),signals=gl.getUniformLocation(program,'signals')
 const dots=gl.createBuffer(),points=new Float32Array(4*96)
 return (time,travel,pan,ratio,spot,d,frame)=>{
  gl.useProgram(program)
  gl.uniform1f(offset,frame.across)
  gl.uniform1i(signals,0)
  gl.useProgram(program);gl.bindBuffer(gl.ARRAY_BUFFER,buf)
  gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,3,gl.FLOAT,false,0,0)
  gl.uniform4fv(torch,spot);gl.uniform1f(meters,d)
  gl.uniform4f(motion,time,travel,pan,ratio)
  gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA)
  gl.drawArrays(gl.POINTS,0,950)
  if(d>220){
   // A faint bloom keeps the smallest light organs visible at phone scale.
   let count=0
   for(const o of frame.visible){
    if(!['lantern','viper','seadevil','longdragon','gulper'].includes(o.kind)||count>=points.length)continue
    const lure=o.kind==='seadevil',tail=o.kind==='gulper'
    // Match the bends in moveMidnight before projecting a glow. A large
    // gulper can swing its tail well away from the resting tip position.
    let u=0,v=.072,z=0
    if(lure){
     const phase=o.seed+2.17*time+.55*sin(.87*time)
     u=-.564+.077*cos(phase);v=-.381+.102*sin(phase);z=.11*sin(.76*phase)
    }else if(tail){
     const phase=o.seed+2.85*time-11*.492
     u=.492;v=.21*.762**2*cos(phase);z=.28*.762**2*sin(phase)
    }
    const a=o.roll||0,b=o.yaw||0,dx=u*cos(b)-z*sin(b)
    const depth=o.z+o.size*(u*sin(b)+z*cos(b))
    points[count++]=2*(o.x+depth*pan+o.size*(dx*cos(a)-v*sin(a)))/frame.w-1
    points[count++]=1-2*(o.y+o.size*(dx*sin(a)+v*cos(a)))/frame.h
    points[count++]=(.87+.19*sin(time*1.31+o.seed))*(lure?.95:tail?.61:.43)
    points[count++]=-(depth+o.size*.05)/(1.6*max(frame.w,frame.h))
   }
   if(count){
    gl.bindBuffer(gl.ARRAY_BUFFER,dots)
    gl.bufferData(gl.ARRAY_BUFFER,points,gl.DYNAMIC_DRAW)
    gl.vertexAttribPointer(loc,4,gl.FLOAT,false,0,0)
    gl.uniform1i(signals,1)
    gl.depthMask(false)
    gl.drawArrays(gl.POINTS,0,count/4)
    gl.depthMask(true)
   }
  }
  gl.disable(gl.BLEND)
 }
}
// A point inside the school has fish on every side. This also covers
// the water between neighbours as they turn.
function insideSchool(group,x,y,pan){
 const angles=group.map(o=>Math.atan2(o.y-y,o.x+o.z*pan-x)).sort((a,b)=>a-b)
 if(angles.length<3||angles.at(-1)-angles[0]<Math.PI)return false
 return angles.every((a,i)=>!i||a-angles[i-1]<=Math.PI)
}
// Sample only visible surfaces around the pointer. The nearest silhouette
// wins across gaps, with extra reach for thin fronds and branching colonies.
const fineShapes=new Set(['seaPig','balloon','barreleye','bamboo','longdragon','firework','phantom','seadevil','whip','seapen','basket','gooseberry','girdle','squat','dollar','kelp','grass','lace','coral','plumose','siphon','nettle','egg','krill','lantern','nudibranch','purple'])
function nearbyId(pixels,w,h,cx,cy,kinds,previous,touch){
 let best=Infinity,id=0
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const candidate=pixels[4*(y*w+x)]
  if(!candidate)continue
  const d=(x-cx)**2+(y-cy)**2
  const radius=(fineShapes.has(kinds[candidate])?22:11)+(touch?7:0)
  // Hysteresis avoids flickering between two blades swaying in the current.
  const score=d*(candidate===previous?.6:1)
  if(d<=radius*radius&&score<best){best=score;id=candidate}
 }
 return id
}
// Conservative world bounds include swimming, swaying and all rotations.
// Camera culling must never remove an offscreen shadow caster from the light pass.
const radii={crab:1.35,redcrab:1.28,prawn:1.32,whip:1.35,seapen:1.3,glass:1.29,squat:1.12,solmissus:1.35,ray:1.07,
 salmon:.74,tuna:.74,barracuda:.74,leopard:.74,seal:.76,lion:.76,octopus:.75,epiPlate:1.65,mesoPlate:1.65,bathyPlate:1.65,
 bigred:1.55,firework:1.55,phantom:7,vampire:1.75,sevenarm:1.55,balloon:1.5,
 seaotter:.82,dalls:.77,elephant:.75,white:.75,sevengill:.75,dogfish:.75,horn:.8,bigskate:.82,angel:.8,electric:.78,atolla:5.5,gooseberry:5.5,silky:3,dolphin:.73,thresher:.73,sheephead:.75,wolfeel:.75,bluefish:.73,lantern:.73,viper:.73,crown:1.52,purple:2.8,nettle:4,egg:3,moon:2,comb:2,siphon:5,squid:3,grass:1.3,coral:1.2,lace:1.2,
 urchin:.65,plumose:1.3,anchovy:.75,mackerel:.75,krill:1.1,market:1.5}
function boundY(o){
 // Kelp is anchored at the holdfast, with blades extending upward a full height.
 return o.kind==='kelp'?o.y-.5*o.size[1]:o.y
}
function drawRadius(o){
 if(o.fish)return .72*o.size
 if(Array.isArray(o.size)){
  const r=Math.max(...o.size)
  if(o.kind==='kelp')return .75*r
  if(o.kind==='wall'||/^stone[0-3]$/.test(o.kind))return .8*r
  return r*(o.kind.startsWith('stoneShelf')?2:1.1)
 }
 return o.size*(radii[o.kind]||.96)
}
function overlaps(o,pan,left,top,right,bottom){
 const r=o.bound,x=o.x+pan*o.z,y=boundY(o)
 // A long section of cliff is often wholly outside the view while its
 // bounding sphere covers the screen. Project each axis of the rock box.
 if(o.kind==='wall'){
  const [w,h,z]=o.size,roll=o.roll||0,a=Math.abs(Math.cos(roll)),b=Math.abs(Math.sin(roll))
  const rx=.65*(a*w+b*h+Math.abs(pan)*z)+4,ry=.65*(a*h+b*w)+4
  return y+ry>=top&&y-ry<=bottom&&x+rx>=left&&x-rx<=right
 }
 // A sphere overestimates the width of a tall kelp stipe on phones.
 const rx=o.kind==='kelp'?.32*Math.max(o.size[0],o.size[2])+Math.abs(o.roll||0)*o.size[1]+4:r
 return y+r>=top&&y-r<=bottom&&x+rx>=left&&x-rx<=right
}
function castsSun(o,w,h,pan,range){
 // Project the sun ray into screen space. Keep casters above or left of
 // the viewport if their shadows can reach it, including a filter margin.
 const x=o.x+pan*o.z,y=boundY(o),r=o.bound+10,slope=.21-.48*pan
 // Match projectSun's vertical light-space axis and full map extent.
 const up=.48*(y-.25*range)+o.z
 return Math.abs(up)<=1.11*(range/1.89+r)&&y-r<=h&&x-r<=w&&x+slope*(h-y)+1.1*r>=0
}
// One depth-tested quad per release. Advect density inside the expanding
// volume instead of allocating hundreds of individually sorted particles.
function inkPlume(gl){
 const program=gpuProgram(gl,`
 attribute vec2 corner;
 uniform vec4 rect;
 uniform float depth;
 varying vec2 p;
 void main(){
  p=corner;
  gl_Position=vec4(rect.xy+corner*rect.zw,depth,1.);
 }`,`
 precision highp float;
 varying vec2 p;
 uniform vec2 life;
 float hash(vec2 u){
  vec3 v=fract(vec3(u.xyx)*vec3(.1031,.103,.0973));
  v+=dot(v,v.yzx+33.33);
  return fract((v.x+v.y)*v.z);
 }
 float noise(vec2 v){
  vec2 i=floor(v),s=fract(v);
  s=s*s*(3.-2.*s);
  return mix(mix(hash(i),hash(i+vec2(1,0)),s.x),
    mix(hash(i+vec2(0,1)),hash(i+1.),s.x),s.y);
 }
 void main(){
  float t=life.x;
  vec2 v=p*3.+life.y;
  v+=vec2(noise(v+t),noise(v-t))*1.35+vec2(.72,-.91)*t;
  float f=.56*noise(v)+.29*noise(v*2.6-t)+.15*noise(v*6.3+t);
  float r=length(p*vec2(.93,1.18));
  float cloud=smoothstep(.02,.46,.58-r+(f-.47)*.81);
  gl_FragColor=vec4(mix(vec3(.042,.084,.115),vec3(.003,.009,.024),cloud),
    cloud*(1.-smoothstep(.15,1.,t))*(.87+.13*f));
 }`,['corner'])
 const rect=gl.getUniformLocation(program,'rect'),depth=gl.getUniformLocation(program,'depth'),life=gl.getUniformLocation(program,'life')
 const buffer=gl.createBuffer()
 gl.bindBuffer(gl.ARRAY_BUFFER,buffer)
 gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW)
 return (o,w,h,pan,range)=>{
  gl.useProgram(program);gl.bindBuffer(gl.ARRAY_BUFFER,buffer)
  gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);gl.enableVertexAttribArray(0)
  gl.uniform4f(rect,2*(o.x+o.z*pan)/w-1,1-2*o.y/h,o.size/w,o.size/h)
  gl.uniform1f(depth,-o.z/range);gl.uniform2f(life,o.age,o.seed)
  gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA)
  gl.drawArrays(gl.TRIANGLE_STRIP,0,4)
  gl.disable(gl.BLEND)
 }
}
function oceanRenderer(canvas){
 const gl=canvas.getContext('webgl',{antialias:true,alpha:false})
 if(!gl)return null
 const background=water(gl),snow=plankton(gl)
 const solid=solidRenderer(gl),fish=fishRenderer(gl)
 const target=gl.createFramebuffer(),idTexture=gl.createTexture(),depthBuffer=gl.createRenderbuffer()
 // A separate RGBA target works in WebGL 1 without depth texture extensions.
 // Never sample the render attachment during the shadow or ID pass.
 const shadow=gl.createFramebuffer(),map=gl.createTexture(),zBuffer=gl.createRenderbuffer()
 gl.bindFramebuffer(gl.FRAMEBUFFER,shadow)
 const torchMap=gl.createTexture()
 for(const texture of [map,torchMap]){
  gl.bindTexture(gl.TEXTURE_2D,texture)
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1024,1024,0,gl.RGBA,gl.UNSIGNED_BYTE,null)
  for(const mode of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,mode,gl.NEAREST)
  for(const axis of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,axis,gl.CLAMP_TO_EDGE)
 }
 gl.bindRenderbuffer(gl.RENDERBUFFER,zBuffer)
 gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT16,1024,1024)
 gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,zBuffer)
 gl.bindFramebuffer(gl.FRAMEBUFFER,null)
 const white=gl.createTexture()
 gl.bindTexture(gl.TEXTURE_2D,white)
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([255,255,255,255]))
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST)
 let ink,current,lastPointer,fw=0,fh=0
 function render(frame,pick,shadowPass=false,rect=null){
  if(!pick&&!shadowPass){
   gl.bindFramebuffer(gl.FRAMEBUFFER,shadow)
   gl.disable(gl.DITHER)
   gl.clearColor(1,1,1,1)
   // Reuse the depth buffer. Only the transition needs both shadow cameras.
   for(const [pass,texture] of [[-2,map],[-3,torchMap]]){
    if(pass===-2?frame.depth>=100:frame.depth<=32||frame.spot[2]<0)continue
    gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,texture,0)
    render(frame,false,pass)
   }
   gl.clearColor(0,0,0,0)
   gl.enable(gl.DITHER)
   gl.bindFramebuffer(gl.FRAMEBUFFER,null)
  }
  gl.activeTexture(gl.TEXTURE2)
  gl.bindTexture(gl.TEXTURE_2D,pick||shadowPass?white:torchMap)
  gl.activeTexture(gl.TEXTURE0)
  gl.bindTexture(gl.TEXTURE_2D,pick||shadowPass?white:map)
  const {w,h,t,depth,pan,travel,objects}=frame,range=Math.max(w,h)*1.6
  const key=o=>shadowPass?shadowPass:pick?o.pickId/255:-1
  if(shadowPass)gl.viewport(0,0,1024,1024)
  else gl.viewport(0,0,pick?w:canvas.width,pick?h:canvas.height)
  gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
  gl.enable(gl.DEPTH_TEST)
  solid.begin(w,h,t,depth,pan,range,objects,frame.spot,frame.lamp,pick||shadowPass)
  let batch=shadowPass===-2?objects.filter(o=>castsSun(o,w,h,pan,range)):frame.visible
  if(rect)batch=batch.filter(o=>overlaps(o,pan,...rect))
  if(shadowPass===-3){
   // Torch rays diverge from the pointer. Only casters between the
   // emitter and the viewport can affect visible receivers.
   const [u,v]=frame.spot
   batch=objects.filter(o=>overlaps(o,pan,Math.min(0,u*w)-12,Math.min(0,v*h)-12,Math.max(w,u*w)+12,Math.max(h,v*h)+12))
   const [x,y,z]=frame.lamp
   batch=batch.filter(o=>{
    const delta=z*range-o.z,edge=.88*beamWidth*delta+Math.hypot(1.1,.88*beamWidth)*o.bound
    return delta+o.bound>0&&Math.abs(boundY(o)-y*range)<=edge&&Math.abs(o.x-x*range-pan*delta)<=edge
   })
  }
  for(const o of batch)if(!o.fish&&o.kind!=='ink')solid.draw(o,key(o))
  solid.end()
  fish.begin(w,h,t,depth,frame.spot,frame.lamp)
  for(const o of batch)if(o.fish)fish.draw(o.x,o.y,o.size,o.beat,o.kind==='sardine',o.angle,1,o.yaw,o.kind,o.z,pan,range,key(o))
  if(!pick&&!shadowPass){
   // Far-plane water only shades samples left uncovered by opaque geometry.
   gl.depthFunc(gl.LEQUAL);gl.depthMask(false)
   background(t,depth,frame.spot,frame.across)
   // Ink can obscure a fish behind it, but has no shadow or picking ID.
   for(const o of batch)if(o.kind==='ink'){
    ink??=inkPlume(gl)
    ink(o,w,h,pan,range)
   }
   gl.depthMask(true);gl.depthFunc(gl.LESS)
   snow(t,travel,pan,canvas.width/w,frame.spot,depth,frame)
  }
 }
 let hoverId=0,hoverKind,sampled=-1,outline=null
 const sample=new Uint8Array(59*59*4)
 let specimens=[],schools
 return {
  draw(frame){
   current=frame
   specimens=[null];schools=new Map()
   frame.visible=[]
   for(const o of frame.objects){
    o.bound=drawRadius(o)+3
    if(overlaps(o,frame.pan,0,0,frame.w,frame.h))frame.visible.push(o)
    if(o.schoolId){
     if(!schools.has(o.schoolId))schools.set(o.schoolId,[])
     const group=schools.get(o.schoolId)
     o.pickId=group[0]?.pickId??(specimens.push(o.kind)-1)
     group.push(o)
    }else o.pickId=(catalog[o.kind]||zones[o.kind])?specimens.push(o.kind)-1:0
   }
   // Near opaque surfaces reject hidden fragments before the costly light shader.
   frame.visible.sort((a,b)=>b.z-a.z)
   // Refresh the silhouette every frame, but only synchronise with the
   // GPU on pointer movement or when an animal swims under a still mouse.
   if(!frame.pointer){hoverId=frame.focus?.pickId||0;sampled=-1}
   else if(sampled<0||hoverKind!==specimens[hoverId]||frame.t-sampled>=(frame.pointer!==lastPointer?.031:.070)){
    hoverId=this.pick(...frame.pointer,true)
    sampled=frame.t
   }
   lastPointer=frame.pointer
   hoverKind=specimens[hoverId]
   let group,rect
   if(hoverKind){
    group=frame.visible.filter(o=>o.pickId===hoverId)
    // Pad both five-pixel filter passes. Only this region needs a fresh
    // ID mask, including occluders in front of the selected school.
    if(group.length){
     let left=frame.w,top=frame.h,right=0,bottom=0
     for(const o of group){
      const x=o.x+o.z*frame.pan,y=boundY(o),r=o.bound+16
      left=Math.min(left,x-r);right=Math.max(right,x+r)
      top=Math.min(top,y-r);bottom=Math.max(bottom,y+r)
     }
     rect=[Math.floor(left),Math.floor(top),Math.ceil(right),Math.ceil(bottom)]
     mask(rect)
    }
   }
   render(frame,false)
   if(!rect)return null
   if(!outline)outline=silhouette(gl)
   outline(idTexture,hoverId,frame.w,frame.h,rect)
   return group
  },
  deferPick(x,y,touch=true){
   // Retain the displayed frame for taps. Swipes discard this closure
   // without a synchronous GPU readback on the first touch.
   const frame=current,kinds=specimens,groups=schools
   return ()=>this.pick(x,y,false,touch,frame,kinds,groups)
  },
  pick(x,y,instance=false,touch=false,frame=current,kinds=specimens,groups=schools){
   if(!frame||x<0||y<0||x>=frame.w||y>=frame.h)return null
   const r=touch?29:22,px=Math.floor(x),py=frame.h-1-Math.floor(y)
   // A small ID buffer region suffices unless the outline needs the full silhouette.
   mask([px-r,frame.h-1-py-r,px+r+1,frame.h-py+r],frame)
   gl.bindFramebuffer(gl.FRAMEBUFFER,target)
   const x0=Math.max(0,px-r),y0=Math.max(0,py-r)
   const w=Math.min(fw,px+r+1)-x0,h=Math.min(fh,py+r+1)-y0
   gl.readPixels(x0,y0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,sample)
   gl.bindFramebuffer(gl.FRAMEBUFFER,null)
   // Direct hits precede group interiors, then the expanded silhouette.
   let id=sample[4*((py-y0)*w+px-x0)]
   if(!id)for(const group of groups.values()){
    if(group[0].kind!=='dolphin'&&insideSchool(group,x,y,frame.pan)){id=group[0].pickId;break}
   }
   if(!id)id=nearbyId(sample,w,h,px-x0,py-y0,kinds,hoverId,touch)
   return instance?id:kinds[id]
  }
 }
 function mask(rect=null,frame=current){
   const {w,h}=frame
   gl.bindFramebuffer(gl.FRAMEBUFFER,target)
   if(fw!==w||fh!==h){
    // RGBA4 cannot encode all visible individuals in one channel. Use a byte texture.
    gl.bindTexture(gl.TEXTURE_2D,idTexture)
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null)
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST)
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE)
    gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,idTexture,0)
    gl.bindRenderbuffer(gl.RENDERBUFFER,depthBuffer)
    gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT16,w,h)
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,depthBuffer)
    fw=w;fh=h
   }
   gl.disable(gl.DITHER)
   if(rect){
    gl.enable(gl.SCISSOR_TEST)
    gl.scissor(rect[0],h-rect[3],rect[2]-rect[0],rect[3]-rect[1])
   }
   render(frame,true,false,rect)
   if(rect)gl.disable(gl.SCISSOR_TEST)
   gl.enable(gl.DITHER)
   gl.bindFramebuffer(gl.FRAMEBUFFER,null)
 }
}
