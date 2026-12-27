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
 // Eight slots fit WebGL 1. The same vertex program uses constant
 // attributes for individual animals and per-instance arrays for groups.
 const attributes=['position','normal','albedo','channel','origin','extent','rotation','response']
 const vertex=`
 precision highp float;
 attribute vec3 position,normal,albedo;
 attribute float channel;
 attribute vec4 origin,extent,rotation;
 attribute float response;
 varying vec3 params;
 uniform vec2 screen;
 ${lightSpace}
 uniform float family,pan,range;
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
 ${abyssMotion}
 ${trenchMotion}
 ${relicsMotion}
 ${giantMotion}
 mat2 camTurn(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
 void main(){
  vec3 p=position,n=normal,col=albedo,center=origin.xyz,scale=extent.xyz;
  float reaction=response,time=extent.w,key=origin.w;
  params=vec3(key,time,reaction);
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
  else if(family==15.)moveAbyss(p,n,col,channel,time,phase);
  else if(family==16.)moveTrench(p,n,col,channel,time,phase);
  else if(family==17.)moveRelics(p,n,col,channel,time,phase);
  else if(family==18.)moveGiant(p,channel,time,phase);
  else if(family==19.&&channel>.5){
   float w=max(0.,p.x-.49);
   p.y+=.067*w*sin(4.*time+phase-12.*w);
   p.z+=.06*w*cos(4.*time+phase-12.*w);
  }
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
 uniform float family,depth,range,pan;
 varying vec3 params;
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
  float time=params.y,reaction=params.z;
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
   if(material>8.5)col*=1.-.78*smoothstep(.055,.79,V.y);
  }
  // Transmitted light is strongest at thin tissue and leaf edges.
  if(family==2.&&material<2.5)col+=C*vec3(.38,.33,.1)*sun*max(0.,-dot(n,l));
  if((family==12.&&material>=10.)||(family==9.&&material>29.5)||(family==5.&&material<9.)||(family==1.&&material<5.))
   col+=vec3(.1,.21,.27)*edge*(.55+sun);
  vec2 uv=(world.xy+vec2(world.z*pan,0.))*range/screen;
  col=immersed(col,world,n,uv,depth,time,rock>.5?.06:family==4.?.93:.53);
  if(fog>0.){
   vec3 sea=mix(vec3(.0,.55,.625)*exp(-world.y*2.)+vec3(.0,.02,.117),vec3(.009,.049,.098),smoothstep(0.,305.,depth));
   col=mix(col,sea*daylight(depth)+backscatter(uv,depth,time,3.5),fog*.96);
  }
  col+=sun*vec3(.012,.067,.076)*smoothstep(.035,.31,-world.z);
  // Photophores have their own emission even in the absence of a torch.
  if(family==8.&&material>12.5)col+=vec3(.23,.86,.94)*(.75+.2*sin(2.*time+17.*V.x));
  if(family==15.&&material==6.&&V.x< -1.48)col+=vec3(.34,.83,.72);
  if(family==19.)col=mix(col,C*(.41+.58*edge),.6);
  if(family==17.&&material==20.)col+=vec3(.91,1.,.87);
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
   float index=floor(material-.5);
   vec2 tile=vec2(mod(index,2.),floor(index*.5));
   vec2 label=(vec2(V.x+.5,V.y/.35+.5)+tile)/vec2(2.,${Math.ceil(zoneStops.length/2)}.);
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
 varying vec3 params;
 ${depthPacking}
 void main(){
  gl_FragColor=params.x>=0.?vec4(params.x,0.,0.,1.):storeDepth();
 }`,attributes)
 const uniforms=[program,auxiliary].map(shader=>{
  const locations={}
  for(const k of ['torch','emitter','contact','screen','family','pan','range','depth'])locations[k]=gl.getUniformLocation(shader,k)
  return locations
 })
 let un,sceneTime
 const attrs=['position','normal','albedo','channel'].map(k=>gl.getAttribLocation(program,k))
 // Rasterise the inscriptions once. Texture unit zero belongs to shadows.
 const paint=document.createElement('canvas')
 // Tile the enamel below 2048px on either axis on older WebGL phones.
 paint.width=2048;paint.height=360*Math.ceil(zoneStops.length/2)
 const ctx=paint.getContext('2d')
 ctx.textAlign='center';ctx.fillStyle='white'
 for(const [i,[,id]] of zoneStops.entries()){
  const {name,range}=zones[id]
  ctx.font='600 91px system-ui'
  const x=512+i%2*1024,y=Math.floor(i/2)*360
  ctx.fillText(name,x,y+165,825)
  ctx.font='500 66px system-ui'
  ctx.fillText(range,x,y+264,825)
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
 // Build a window of upcoming meshes off-thread. A map jump warms its
 // destination immediately. Late results never replace an uploaded mesh
 // or a different density selected by a screen rotation.
 const pending=new Map()
 let worker,idle,near=Infinity,compactView,failed=false
 function stopWorker(){
  worker?.terminate();worker=null
  clearTimeout(idle);pending.clear()
 }
 function prepare(m){
  if(failed||typeof Worker==='undefined'||location.protocol==='file:')return
  const at=convert(m,0),compact=compactMesh('kelp',ppm)
  if(Math.abs(at-near)<.65&&compactView===compact)return
  near=at;compactView=compact
  const kinds=[]
  for(const kind of nearbyModels(m)){
   const low=compactMesh(kind,ppm)
   if(library.get(kind)?.compact===low||prepared.get(kind)?.compact===low||pending.get(kind)===low)continue
   pending.set(kind,low);kinds.push(kind)
  }
  if(!kinds.length)return
  clearTimeout(idle)
  try{
   if(!worker){
    const sources=Array.from(document.scripts,s=>s.src)
    const scripts=sources.filter(src=>/\/(atlas|slope|arms|pelagic|reef|diversity|swimmers|drift|bottom|offshore|tide|shoals|shelf|pelagia|midnight|seafloor|abyss|trench|relics|abyssal-models)\.js(\?|$)/.test(src))
    worker=new Worker(sources.find(src=>/\/mesh\.js(\?|$)/.test(src)))
    worker.onmessage=({data})=>{
     const {kind,compact}=data
     if(pending.get(kind)!==compact)return
     pending.delete(kind)
     if(compactMesh(kind,ppm)===compact&&library.get(kind)?.compact!==compact)prepared.set(kind,data)
     if(!pending.size)idle=setTimeout(stopWorker,4000)
    }
    worker.onerror=()=>{failed=true;stopWorker()}
    worker.postMessage({scripts,families:familyOf})
   }
   worker.postMessage({kinds,ppm})
  }catch{
   // File previews and sandboxed browsers can always build on first use.
   failed=true;stopWorker()
  }
 }
 const vao=gl.getExtension('OES_vertex_array_object')
 const instancing=vao&&gl.getExtension('ANGLE_instanced_arrays')
 const batches=[],contacts=new Float32Array(40)
 const casters=new Set(['smoker','trieste','whaleFall','lander','tripod','trenchCucumber','sailPig','elpidia','lizard','crab','redcrab','star','octopus','lace','coral','brooder','kingcrab','tanner','seaPig','longspine','bamboo'])
 // Only the instanced VAO enables divisors. It cannot change the state
 // used by fish, the water, or an individual specimen on the next pass.
 function instanceLayout(m){
  m.group=vao.createVertexArrayOES()
  vao.bindVertexArrayOES(m.group)
  bindGeometry(m)
  m.stream=gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER,m.stream)
  for(let a=4;a<8;a++){
   gl.enableVertexAttribArray(a)
   gl.vertexAttribPointer(a,a===7?1:4,gl.FLOAT,false,52,(a-4)*16)
   instancing.vertexAttribDivisorANGLE(a,1)
  }
 }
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
   if(cached.group){
    vao.deleteVertexArrayOES(cached.group)
    gl.deleteBuffer(cached.stream)
   }
   gl.deleteBuffer(cached.points);gl.deleteBuffer(cached.faces)
  }
  const ready=prepared.get(kind)
  const {vertices,indices}=ready?.compact===compact?ready:modelData(kind,compact)
  prepared.delete(kind)
  const upload=(target,data)=>{
   const b=gl.createBuffer();gl.bindBuffer(target,b);gl.bufferData(target,data,gl.STATIC_DRAW);return b
  }
  const family=kind.endsWith('Plate')?7:familyOf[kind]??(['ray','octopus'].includes(kind)?0:['nettle','comb','squid','siphon'].includes(kind)?1:catalog[kind]?2:3)
  const obj={compact,points:upload(gl.ARRAY_BUFFER,vertices),faces:upload(gl.ELEMENT_ARRAY_BUFFER,indices),count:indices.length,family,poses:new Float32Array(13),used:0}
  // Reuse immutable attribute layouts for the colour, shadow and picking passes.
  if(vao){
   obj.layout=vao.createVertexArrayOES()
   vao.bindVertexArrayOES(obj.layout);bindGeometry(obj);vao.bindVertexArrayOES(null)
  }
  library.set(kind,obj);return obj
 }
 return {
  prepare,
  begin(w,h,t,depth,pan,range,objects,spot,lamp,aux){
   sceneTime=t
   un=uniforms[aux?1:0]
   gl.useProgram(aux?auxiliary:program)
   if(!aux){
    contacts.fill(0)
    let at=0
    for(const {kind,x,y,z,size} of objects){
     if(y<0||y>h||!casters.has(kind))continue
     const r=size*(kind.endsWith('crab')?.86:kind==='octopus'?.29:kind==='star'?.6:.36)
     contacts.set([x/range,(y+.2*r)/range,z/range,r/range],at)
     if((at+=4)===contacts.length)break
    }
    gl.uniform4fv(un.contact,contacts);gl.uniform4fv(un.torch,spot);gl.uniform1f(un.depth,depth)
   }
   gl.uniform2f(un.screen,w,h);gl.uniform4fv(un.emitter,lamp)
   gl.uniform1f(un.pan,pan);gl.uniform1f(un.range,range)
  },
  draw({kind,x,y,z,size,yaw=0,pitch=0,roll=0,seed=0,reaction=0,stroke=0},id){
   const m=mesh(kind)
   // Opaque instances share a mesh and shader family. Carry the pick
   // key, individual response and stroke time through every camera pass.
   if(!m.used)batches.push(m)
   if(m.used===m.poses.length){
    const grown=new Float32Array(m.used*2)
    grown.set(m.poses);m.poses=grown
   }
   const a=m.poses,i=m.used
   a[i]=x;a[i+1]=y;a[i+2]=z;a[i+3]=id
   if(typeof size==='number')a[i+4]=a[i+5]=a[i+6]=size
   else {a[i+4]=size[0];a[i+5]=size[1];a[i+6]=size[2]}
   a[i+7]=sceneTime+stroke
   a[i+8]=yaw;a[i+9]=pitch;a[i+10]=roll;a[i+11]=seed;a[i+12]=reaction
   m.used+=13
  },
  end(){
   for(const m of batches){
    gl.uniform1f(un.family,m.family)
    const a=m.poses
    if(instancing&&m.used>13){
     if(!m.group)instanceLayout(m)
     else {vao.bindVertexArrayOES(m.group);gl.bindBuffer(gl.ARRAY_BUFFER,m.stream)}
     gl.bufferData(gl.ARRAY_BUFFER,a,gl.STREAM_DRAW)
     instancing.drawElementsInstancedANGLE(gl.TRIANGLES,m.count,gl.UNSIGNED_SHORT,0,m.used/13)
    }else{
     if(vao)vao.bindVertexArrayOES(m.layout)
     else bindGeometry(m)
     for(let i=0;i<m.used;i+=13){
      gl.vertexAttrib4f(4,a[i],a[i+1],a[i+2],a[i+3])
      gl.vertexAttrib4f(5,a[i+4],a[i+5],a[i+6],a[i+7])
      gl.vertexAttrib4f(6,a[i+8],a[i+9],a[i+10],a[i+11])
      gl.vertexAttrib1f(7,a[i+12])
      gl.drawElements(gl.TRIANGLES,m.count,gl.UNSIGNED_SHORT,0)
     }
    }
    m.used=0
   }
   batches.length=0
   if(vao)vao.bindVertexArrayOES(null)
  }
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
const fineShapes=new Set(['trenchWorm','hirondellea','hadalFish','elpidia','tripod','princaxelia','harp','seepWorm','bigfin','whiplash','architeuthis','whaleFall','seaPig','balloon','barreleye','bamboo','longdragon','firework','phantom','seadevil','whip','seapen','basket','gooseberry','girdle','squat','dollar','kelp','grass','lace','coral','plumose','siphon','nettle','egg','krill','lantern','nudibranch','purple'])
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
const radii={microbe:1.65,smoker:1.24,lander:1.24,whiplash:1.91,tripod:1.25,harp:1.22,abyssPlate:1.65,hadalPlate:1.65,bottomPlate:1.65,crab:1.35,redcrab:1.28,prawn:1.32,whip:1.35,seapen:1.3,glass:1.29,squat:1.12,solmissus:1.35,ray:1.07,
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
// Local centres and half extents include the full stroke of the vertex
// shaders. A tall stipe, for example, never fills its bounding sphere.
// Keep the original conservative radius for unmeasured species.
const envelopes={
 silt:[0,.47,-.1,.56,.82,.64],trieste:[0,-.24,0,.52,.25,.14],
 lander:[0,-.5,0,.46,.53,.37],whaleFall:[0,-.09,0,.52,.11,.23],
 smoker:[0,-.45,0,.53,.61,.4],architeuthis:[0,0,0,.54,.21,.16],
 kelp:[0,-.49,0,.22,.52,.19],lace:[.05,-.47,.03,.7,.52,.17],
 coral:[.075,-.5,0,.63,.54,.14],grass:[0,-.5,0,.63,.54,.61],
 plumose:[0,-.48,0,.48,.58,.49],octopus:[0,0,0,.55,.25,.29],
 barracuda:[0,0,0,.51,.14,.2],mackerel:[0,0,0,.51,.16,.21],
 anchovy:[0,0,0,.51,.13,.2],tuna:[0,0,0,.51,.23,.27],
 siphon:[0,0,0,.48,.6,.28],nettle:[0,1.42,0,1.2,1.9,.86],
 wall:[0,0,0,.59,.6,.59],bank:[0,.07,0,.6,.72,.51],
 stoneShelfL:[.48,.74,0,.59,.75,.33],stoneShelfR:[-.48,.74,0,.59,.75,.33]
}
const boulderBox=[0,0,0,.62,.64,.62]
function projectBounds(o,pan){
 const b=envelopes[o.kind]||(o.kind.startsWith('stone')&&boulderBox)
 if(!b)return
 const [x,y,z,dx,dy,dz]=b
 const [sx,sy,sz]=Array.isArray(o.size)?o.size:[o.size,o.size,o.size]
 const a=o.yaw||0,p=o.pitch||0,r=o.roll||0
 const c=Math.cos(a),s=Math.sin(a),cp=Math.cos(p),sp=Math.sin(p),cr=Math.cos(r),sr=Math.sin(r)
 // Rotate in shader order, then shear by camera pan. Absolute matrix
 // coefficients enclose all eight corners without building those vectors.
 const zx=s*cp*sx,zy=sp*sy,zz=c*cp*sz
 const xx=(c*cr+s*sp*sr)*sx+pan*zx,xy=-cp*sr*sy+pan*zy,xz=(-s*cr+c*sp*sr)*sz+pan*zz
 const yx=(c*sr-s*sp*cr)*sx,yy=cp*cr*sy,yz=(-s*sr-c*sp*cr)*sz
 const span=(i,j,k)=>Math.abs(i)*dx+Math.abs(j)*dy+Math.abs(k)*dz+4
 o.box={x:o.x+o.z*pan+xx*x+xy*y+xz*z,y:o.y+yx*x+yy*y+yz*z,z:o.z+zx*x+zy*y+zz*z,
  rx:span(xx,xy,xz),ry:span(yx,yy,yz),rz:span(zx,zy,zz)}
}
function overlaps(o,pan,left,top,right,bottom){
 if(o.box){
  const {x,y,rx,ry}=o.box
  return y+ry>=top&&y-ry<=bottom&&x+rx>=left&&x-rx<=right
 }
 const r=o.bound,x=o.x+pan*o.z,y=boundY(o)
 return y+r>=top&&y-r<=bottom&&x+r>=left&&x-r<=right
}
function castsSun(o,w,h,pan,range){
 // Offscreen casters above or left of the camera can still shade the
 // view. Clip their projected rays, including the shadow filter margin.
 const b=o.box,x=b?b.x:o.x+pan*o.z,y=b?b.y:boundY(o),z=b?b.z:o.z
 const rx=(b?b.rx:o.bound)+10,ry=(b?b.ry:o.bound)+10,rz=b?b.rz:o.bound
 const slope=.21-.48*pan,up=.48*(y-.25*range)+z
 return Math.abs(up)<=1.11*range/1.89+(b ? .48*ry+rz : 1.11*ry)&&y-ry<=h&&x-rx<=w&&
  x+rx+slope*(h-y+ry)>=0&&x-rx+slope*Math.max(0,-y-ry)<=w
}
function castsTorch(o,pan,w,h,lamp,range){
 // In camera space the shadow frustum expands linearly from the lamp.
 // Neither an offscreen silhouette nor a mesh behind the light can shade
 // the view. The corner furthest from the lamp sets the largest extent.
 const b=o.box,x=b?b.x:o.x+pan*o.z,y=b?b.y:boundY(o)
 const rx=b?b.rx:o.bound,ry=b?b.ry:o.bound
 if(x+rx< -12||y+ry< -12||x-rx>w+12||y-ry>h+12)return false
 const front=lamp[2]*range,delta=front-(b?b.z:o.z),rz=b?b.rz:o.bound
 if(delta+rz<front*.11||delta-rz>front*6)return false
 const slope=beamWidth/1.14
 if(!b){
  // Project a sphere onto each frustum plane, accounting for camera shear.
  const reach=delta*slope+6
  return Math.abs(y-lamp[1]*range)<=reach+ry*Math.sqrt(1+slope*slope)&&
   Math.abs(x-(lamp[0]*range+pan*front))<=reach+rx*Math.sqrt(1+(Math.abs(pan)+slope)**2)
 }
 const edge=(delta+rz)*slope+6
 return Math.abs(y-lamp[1]*range)<=edge+ry&&Math.abs(x-(lamp[0]*range+pan*front))<=edge+rx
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
  // The mineral plume shares the small, depth-tested ink quad. Flow
  // expands upward from the rim and dissipates into the surrounding water.
  if(life.y<0.){
   float t=life.x,h=.5+.5*p.y;
   vec2 uv=vec2(p.x*4.,h*7.-t*1.23);
   float w=noise(uv*.63)+.45*noise(uv*2.7)+.18*noise(uv*6.);
   float dx=p.x-.21*h*sin(h*5.-t*.45)-.35*h*(w-.77);
   float edge=(.04+h*(.53+.21*w));
   float weight=(1.-smoothstep(edge*.28,edge,abs(dx)))*(1.-smoothstep(.32,1.,h));
   gl_FragColor=vec4(mix(vec3(.12,.17,.2),vec3(.008,.009,.016),clamp(w,0.,1.))*-life.y,weight*.97);
   return;
  }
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
  let batch=frame.visible
  if(shadowPass===-2)batch=objects.filter(o=>castsSun(o,w,h,pan,range))
  else if(shadowPass===-3)batch=objects.filter(o=>castsTorch(o,pan,w,h,frame.lamp,range))
  else if(rect)batch=batch.filter(o=>overlaps(o,pan,...rect))
  for(const o of batch)if(!o.fish&&o.kind!=='ink')solid.draw(o,key(o))
  solid.end()
  fish.begin(w,h,t,depth,frame.spot,frame.lamp,pick||shadowPass)
  for(const o of batch)if(o.fish)fish.draw(o.x,o.y,o.size,o.beat,o.kind==='sardine',o.angle,1,o.yaw,o.kind,o.z,pan,range,key(o))
  fish.end()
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
   if(!microscope)snow(t,travel,pan,canvas.width/w,frame.spot,depth,frame)
  }
 }
 let hoverId=0,hoverKind,sampled=-1,outline=null
 const sample=new Uint8Array(59*59*4)
 let specimens=[],schools
 return {
  prepare:solid.prepare,
  draw(frame){
   current=frame
   specimens=[null];schools=new Map()
   frame.visible=[]
   for(const o of frame.objects){
    o.bound=drawRadius(o)+3
    projectBounds(o,frame.pan)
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
   solid.prepare(routeNote?.[1]??frame.depth)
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
   const rect=[px-r,frame.h-1-py-r,px+r+1,frame.h-py+r]
   function schoolAtPointer(){
    for(const group of groups.values()){
     if(group[0].kind!=='dolphin'&&insideSchool(group,x,y,frame.pan))return group[0].pickId
    }
    return 0
   }
   // Skip the synchronous GPU read in open water. Gaps inside a school
   // remain selectable even when no single fish touches the sample.
   if(!frame.visible.some(o=>o.pickId&&overlaps(o,frame.pan,...rect))){
    const id=schoolAtPointer()
    return instance?id:kinds[id]
   }
   mask(rect,frame)
   gl.bindFramebuffer(gl.FRAMEBUFFER,target)
   const x0=Math.max(0,px-r),y0=Math.max(0,py-r)
   const w=Math.min(fw,px+r+1)-x0,h=Math.min(fh,py+r+1)-y0
   gl.readPixels(x0,y0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,sample)
   gl.bindFramebuffer(gl.FRAMEBUFFER,null)
   // Direct hits precede group interiors, then the expanded silhouette.
   let id=sample[4*((py-y0)*w+px-x0)]
   if(!id)id=schoolAtPointer()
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
