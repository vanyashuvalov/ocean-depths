// Sections [axis, centre, radius, thickness] are joined by cubic splines.
// Generate once; the vertex shader bends the entire animal, fins included.
const fishKinds=['shark','sardine','hake','lingcod','rockfish','sablefish','thornyhead']
function makeFish(small,kind=small?'sardine':'shark'){
 const thorn=kind==='thornyhead'
 const shark=kind==='shark',rock=kind==='rockfish'||thorn,ling=kind==='lingcod',hake=kind==='hake'
 // Eye centres sit on the lateral surface at each species' cheek depth.
 const [eyeX,eyeY,eyeZ,eyeR]={
  shark:[-3.64,-.07,.816,.139],sardine:[-3.81,-.05,.78,.198],
  thornyhead:[-3.59,-.626,.895,.384],rockfish:[-3.45,-.61,.857,.306],lingcod:[-3.44,-.59,.704,.193],
  hake:[-3.76,-.22,.57,.245],sablefish:[-3.93,-.19,.611,.208]
 }[kind]
 const vertices=[],indices=[]
 function sweep(knots,axis,material,side=1){
  const start=vertices.length/7,N=small?12:material===0?36:material===4?20:16,M=(knots.length-1)*(small?3:material===4?2:5)
  function surface(u,v){
   const f=Math.max(.00001,Math.min(.99999,u))*(knots.length-1),i=Math.floor(f),a=f-i
   let [x,y,r,h]=knots[i].map((b,j)=>{
    const p=knots[Math.max(0,i-1)][j],c=knots[i+1][j],q=knots[Math.min(i+2,knots.length-1)][j]
    return b+.5*a*(c-p+a*(2*p-5*b+4*c-q+a*(3*(b-c)+q-p)))
   })
   // Sardines have a short pectoral fin and one dorsal fin. The shark
   // has a slim trunk, an extended snout and a dorsal fin set farther back.
   if(small){
    if(material===3){x*=.47;y=-2.47+.43*(y+1.83);r*=.54}
    if(material===1&&x<0){x*=.69;y+=.64}
    if(material===2&&x!==0)r*=1.04
   }else if(shark){
    if(material===0&&x<-3.7){const taper=1+.29*(x+3.7);r*=taper;h*=taper}
    if(material===1&&x<0&&y<1.5)y+=1.17
   }
   const w=y+r*Math.cos(v),z=h*Math.sin(v)
   if(axis===1)return [w,x,z]
   if(axis===2)return [w,(small?.08:.19)+x*(small?.31:.45)+z,x*side]
   if(axis===3)return [x,y+r*Math.cos(v),side*(eyeZ+z)]
   if(axis===4)return [x,w,side*(eyeZ+(thorn?.31:.15)*(x+2.4)+z)]
   if(axis===5)return [x,w,side*(.769+.1*(x+3.9)+z)]
   return [x,w,z]
  }
  for(let i=0;i<=M;i++)for(let j=0;j<N;j++){
   const u=i/M,v=j*Math.PI*2/N,p=surface(u,v)
   const diff=(a,b)=>a.map((x,k)=>x-b[k])
   const [a,b,c]=diff(surface(u+.0002,v),surface(u-.0002,v))
   const [e,f,g]=diff(surface(u,v+.001),surface(u,v-.001))
   const n=[c*f-b*g,a*g-c*e,b*e-a*f]
   const length=Math.hypot(...n)||1
   vertices.push(...p,...n.map(x=>x/length),material)
   if(i<M){
    const l=start+i*N+j,r=start+i*N+(j+1)%N
    indices.push(l,r,l+N,r,r+N,l+N)
   }
  }
 }
 if(shark||small){
  sweep([[-5,.02,0,0],[-4.93,-.015,.21,.24],[-4.56,-.04,.49,.55],[-3.82,-.03,.79,.81],[-2.6,0,.96,.96],[-1.4,0,.92,.9],[.4,0,.65,.62],[2.3,0,.26,.24],[3.32,0,.17,.13],[3.7,0,0,0]],0,0)
  sweep([[-1.98,-.41,0,0],[-1.91,-.55,.16,.05],[-1.57,-.88,.36,.115],[-1.02,-1.06,.66,.2],[-.57,-1.04,1.09,.26],[-.36,-1,0,0]],1,1)
  if(small){
   // Sardines have symmetric lobes around a narrow fork.
   sweep([[-1.07,4.99,0,0],[-.93,4.78,.154,.05],[-.4,4.06,.29,.092],[0,3.69,.51,.13],[.4,4.06,.29,.092],[.93,4.78,.154,.05],[1.07,4.99,0,0]],1,2)
  }else sweep([[-2.05,5,0,0],[-1.93,4.87,.12,.04],[-1.1,4.17,.28,.095],[-.35,3.58,.36,.125],[0,3.46,.4,.16],[.47,3.87,.31,.11],[1.16,4.48,.13,.055],[1.29,4.59,0,0]],1,2)
  sweep([[.24,.94,0,0],[.52,1.1,.43,.12],[.88,1.65,.11,.05],[.92,1.75,0,0]],1,1)
  if(!small)sweep([[-.65,2.72,0,0],[-.54,2.58,.12,.055],[-.2,2.37,.35,.11],[0,2.34,0,0]],1,1)
 }else{
  // Strong jaw and elevated eyes on the lingcod, arched back on rockfish,
  // progressively slimmer peduncles on the cruising species.
  const trunks={
   lingcod:[[-5,.28,0,0],[-4.88,.18,.32,.44],[-4.35,-.01,.59,.71],[-3.43,-.066,.92,.94],[-2.35,.01,1.09,1],[-1,.04,1,.92],[1.48,.01,.69,.57],[3.54,0,.46,.28],[3.92,0,0,0]],
   thornyhead:[[-5,.29,0,0],[-4.83,.23,.39,.46],[-4.26,.044,.846,.86],[-3.59,-.025,1.15,1.058],[-2.55,-.077,1.29,1.17],[-1.18,-.051,1.247,1.04],[.73,0,.888,.7],[2.7,.04,.451,.336],[3.62,0,0,0]],
   rockfish:[[-5,.32,0,0],[-4.77,.26,.43,.39],[-4.14,0,1.01,.75],[-3.37,-.07,1.34,.976],[-1.92,-.12,1.69,1.12],[-.62,-.08,1.64,1.05],[1.43,.01,1.14,.722],[2.95,0,.53,.39],[3.65,0,0,0]],
   hake:[[-5,.12,0,0],[-4.86,.06,.197,.203],[-3.77,-.02,.66,.63],[-2.11,.024,.81,.708],[-.34,0,.762,.681],[2.39,0,.414,.295],[3.78,0,.223,.156],[4.02,0,0,0]],
   sablefish:[[-5,.09,0,0],[-4.8,.05,.33,.39],[-3.86,-.046,.67,.68],[-2.5,0,.88,.864],[-.82,0,1,.87],[.96,0,.87,.71],[2.57,0,.5,.4],[3.47,0,.31,.24],[3.8,0,0,0]]
  }
  sweep(trunks[kind],0,0)
  // Each point of the fin crest is a local membrane section. Alternating
  // heights describe exposed spines without faceting the supporting fin.
  function crest(points){
   sweep(points.map(([x,root,tip])=>[x,(tip+root)/2,Math.abs(tip-root)/2,.082]),0,1)
  }
  if(rock||ling){
   const spines=thorn?15:rock?13:19
   const ridge=[[-2.52,-.61,-.61]]
   for(let j=0;j<=spines*2;j++){
    const u=j/(2*spines),x=-2.4+(rock?3.2:3.5)*u
    const back=thorn?1.34-.42*u*u:rock?1.75-.41*u*u:1.025-.27*u*u
    ridge.push([x,-back+.31,-back-(.26+.46*Math.sin(Math.PI*u))*(j%2?1:.56)*(thorn?.47:rock?1:.54)])
   }
   ridge.push([1.35,-.45,-.45]);crest(ridge)
   crest([[.65,-.44,-.44],[1.5,-.4,thorn?-1.23:rock?-1.79:-1.15],[2.6,-.31,thorn?-.89:rock?-1.26:-1.01],[3.51,-.54,-.54]])
   crest([[.64,.33,.33],[1.6,.36,thorn?1.07:rock?1.64:1.02],[2.62,.3,thorn?.87:rock?1.13:.86],[3.27,.58,.58]])
  }else{
   crest([[-2.2,-.5,-.5],[-1.4,-.53,-1.42],[-.75,-.44,-1.12],[-.04,-.53,-.53]])
   for(const dir of [-1,1]){
    crest([[hake?-.45:.6,.45,.45],[1.03,.36,.99],[2.26,.26,.86],[3.16,.2,.59],[3.51,.38,.38]].map(([x,y,z])=>[x,y*dir,z*dir]))
   }
  }
  const tail=ling?[[0,3.4,1.56],[.42,3.48,1.41],[.75,4.38,.36],[.81,4.64,0]]:
   thorn?[[0,3.76,1.22],[.41,3.93,.99],[.79,4.39,.39],[.914,4.56,0]]:
   rock?[[0,3.38,1.24],[.43,3.78,.93],[1,4.44,.55],[1.2,4.83,0]]:
   [[0,3.84,.58],[.31,4,.57],[.77,4.53,.36],[.98,4.97,0]]
  const lobes=tail.map(([y,x,r])=>[y,x,r,.026+r*.108])
  sweep([...lobes.slice(1).reverse().map(([y,...rest])=>[-y,...rest]),...lobes],1,2)
 }
 for(const s of [1,-1]){
  if(shark||small)sweep([[.24,-1.83,0,0],[.63,-1.87,.65,.16],[1.26,-1.21,.47,.13],[2,-.29,.27,.083],[2.42,.4,.09,.04],[2.48,.51,0,0]],2,3,s)
  else{
   const wide=rock||ling
   if(thorn){
    // Paired ridges above the orbit and backward-pointing cheek spines.
    sweep([[-4.06,-.706,0,0],[-3.8,-.896,.145,.09],[-3.42,-1.016,.17,.135],[-3.12,-1.33,0,0]],5,1,s)
    for(let j=0;j<3;j++){
     const y=-.79+j*.39
     sweep([[-3.1,y,0,0],[-2.67,y-.035,.138,.24],[-2.33,y-.13,.079,.24],[-2.01,y-.28,0,0]],5,1,s)
    }
   }
   sweep([[-2.74,.16,0,0],[-2.3,.28,.198,.146],[-1.23,.49,thorn?.695:wide?.455:.18,.095],[-.63,.59,thorn?.604:wide?.364:.087,.057],[thorn?.24:-.29,thorn?.93:.64,0,0]],4,3,s)
   if(s===1)sweep([[-2.04,.35,0,0],[-1.38,wide?.96:.81,.29,.09],[-.52,thorn?1.46:rock?1.83:1.11,0,0]],0,1)
  }
  sweep(Array.from({length:13},(_,i)=>{
   const a=Math.PI*i/12
   return [eyeX-eyeR*Math.cos(a),eyeY,eyeR*Math.sin(a),eyeR*Math.sin(a)]
  }),3,4,s)
 }
 // Normalise the finished mesh, including the forked tail, to ten units
 // so the shared metre scale is independent of differences in fin shape.
 let low=Infinity,high=-Infinity
 for(let i=0;i<vertices.length;i+=7){
  low=Math.min(low,vertices[i]);high=Math.max(high,vertices[i])
 }
 for(let i=0;i<vertices.length;i+=7)vertices[i]=10*(vertices[i]-low)/(high-low)-5
 return {vertices:new Float32Array(vertices),indices:new Uint16Array(indices)}
}
function fishRenderer(gl){
 // Bind the same slots in both passes. With no instancing extension the
 // final three slots are constant attributes supplied for each draw.
 const attributes=['pos','normal','part','pose','swim','view']
 const vertex=`
 attribute vec3 pos,normal;
 attribute float part;
 attribute vec4 pose,swim,view;
 uniform vec2 screen;
 varying float key;
 ${lightSpace}
 varying vec3 motion;
 uniform float species;
 varying vec3 P,N,world;
 varying vec2 uv;
 varying float id;
 mat2 rotate(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
 void main(){
  P=pos;id=part;motion=swim.xyz;key=view.w;
  vec3 p=pos,n=normal;
  float u=max(0.,p.x+1.),a=pose.w-.78*p.x;
  float bend=species<.5?.027:species<2.5?.022:species==5.?.023:.011;
  float amp=.027+bend*u*u;
  p.z+=sin(a)*amp;
  n.x-=n.z*(2.*bend*u*sin(a)-.78*amp*cos(a));
  // The operculum pumps independently of the wave travelling down the tail.
  if(species>.5&&part<.5){
   float cheek=p.x+2.47+.49*p.y*p.y;
   p.z*=1.+.041*sin(pose.w*1.14)*exp(-cheek*cheek*7.);
  }
  if(part>2.5&&part<3.5){
   float stroke=sin(pose.w*.6-p.x*.48)*smoothstep(-2.52,-.18,p.x);
   p.y+=stroke*(species==1.?.039:.107);
   p.z*=1.+stroke*.088;
  }
  float yaw=swim.w+.043*sin(pose.w*.47);
  p.xz=rotate(yaw)*p.xz;n.xz=rotate(yaw)*n.xz;
  p.yz=rotate(.11*sin(pose.w*.54))*p.yz;
  n.yz=rotate(.11*sin(pose.w*.54))*n.yz;
  p.x*=motion.x;n.x*=motion.x;
  float slim=species<.5?.78:species<1.5?.87:1.;
  p.y*=slim;n.y/=slim;
  p.xy=rotate(motion.y)*p.xy;n.xy=rotate(motion.y)*n.xy;
  N=n;
  float z=view.x+p.z*pose.z*.1;
  vec2 q=pose.xy+p.xy*pose.z*.1+vec2(view.y*z,0.);
  world=vec3(pose.xy+p.xy*pose.z*.1,z)/view.z;uv=q/screen;
  gl_Position=key< -1.5?shadowPosition(world,key):vec4((q/screen*2.-1.)*vec2(1.,-1.),-z/view.z,1.);
 }`
 const program=gpuProgram(gl,vertex,`
 precision highp float;
 varying vec3 P,N,world;
 varying vec2 uv;
 varying float id;
 varying vec3 motion;
 uniform float species;
 uniform float time,depth;
 ${immersionLight}
 float grain(vec2 q){
  vec2 p=floor(q);
  vec2 f=fract(q);f=f*f*(3.-2.*f);
  vec4 k=dot(p,vec2(13.73,79.54))+vec4(0.,13.73,79.54,93.27);
  vec4 r=fract(sin(k)*9182.12);
  return mix(mix(r.x,r.y,f.x),mix(r.z,r.w,f.x),f.y);
 }
 void main(){
  vec3 n=normalize(N);if(n.z<0.)n=-n;
  bool small=motion.x<0.;
  vec3 light=localDirection(world,depth);
  float diffuse=max(0.,dot(light,n));
  vec3 color=mix(vec3(.10,.23,.49),vec3(.19,.62,.84),diffuse);
  if(small)color=mix(vec3(.096,.278,.403),vec3(.29,.638,.703),diffuse);
  if(id<.5){
   float belly=smoothstep(.14,.25,P.y+.036*cos(P.x*1.7)+.1*max(0.,P.x));
   color=mix(color,mix(vec3(.52,.72,.88),vec3(.99,1.,.97),n.z),belly);
   if(small){
    color=mix(color,vec3(.688,.792,.837),smoothstep(-.48,-.15,P.y)*.65);
    float cover=abs(P.x+2.71+.52*P.y*P.y);
    color*=1.-.35*(1.-smoothstep(.013,.085,cover))*(1.-smoothstep(.25,.67,abs(P.y)));
    float spots=length(vec2((fract(P.x*2.1)-.5)/2.1,P.y+.1));
    if(P.x>-2.7&&P.x<1.9)color*=.42+.58*smoothstep(.034,.068,spots);
   }else{
    float gill=abs(fract((P.x+.44*P.y*P.y)*6.)-.5);
    float mask=smoothstep(-3.15,-3.,P.x)*(1.-smoothstep(-2.41,-2.3,P.x));
    color*=1.-.46*mask*(1.-smoothstep(.02,.16,gill))*(1.-smoothstep(.08,.37,abs(P.y-.04)));
    float mouth=abs(P.y-.285+.09*(P.x+4.2));
    color=mix(color,vec3(.055,.13,.25),(1.-smoothstep(.009,.03,mouth))*(1.-smoothstep(.25,.36,abs(P.x+4.13))));
   }
  }else if(id<3.5){
   if(small)color=mix(vec3(.16,.39,.49),vec3(.72,.89,.86),diffuse);
   else color*=.8+.2*min(1.,abs(P.y));
  }
  bool deepRed=species>5.5;
  bool orange=abs(species-4.)<.5||deepRed;
  if(species>1.5){
   // Pigment follows undeformed skin coordinates, even during tight turns.
   float marks=grain(P.xy*3.4)+.51*grain(P.xy*9.);
   float shade=.94+.06*diffuse;
   vec3 back,side,belly;
   if(orange){
    back=deepRed?vec3(.62,.095,.13):vec3(.81,.22,.074);
    side=deepRed?vec3(1.,.33,.21):vec3(1.,.545,.145);
    belly=vec3(1.,.78,.5);
   }else if(species>4.5){
    back=vec3(.047,.105,.161);side=vec3(.245,.354,.427);belly=vec3(.64,.75,.81);
   }else if(species>2.5){
    back=vec3(.185,.23,.195);side=vec3(.59,.546,.335);belly=vec3(.93,.822,.625);
   }else{
    back=vec3(.191,.36,.395);side=vec3(.74,.845,.893);belly=vec3(.875,.958,1.);
   }
   float h=P.y/(orange?1.65:1.)+.072*sin(P.x*1.24);
   color=mix(back,side,smoothstep(-.91,.04,h));
   color=mix(color,belly,smoothstep(.01,.85,h));
   if(abs(species-3.)<.5){
    color*=.48+.64*smoothstep(.54,.89,marks+.27*h);
    color+=vec3(.27,.16,.065)*smoothstep(1.05,1.22,marks);
   }else if(orange){
    color*=.87+.19*marks;
    color+=vec3(.23,.16,.08)*smoothstep(1.02,1.19,marks);
   }else if(species<2.5&&P.y<-.17){
    color*=1.-.43*smoothstep(.8,.93,grain(P.xy*16.));
   }
   if(id<.5){
    float cheek=abs(P.x+2.48+.49*P.y*P.y);
    float line=abs(P.y+.15+.08*cos(1.1*P.x));
    color+=.112*(1.-smoothstep(.005,.04,line))*smoothstep(-2.58,-2.19,P.x);
    color*=1.-.43*(1.-smoothstep(.013,.085,cheek))*(1.-smoothstep(.38,1.08,abs(P.y)));
    float jaw=abs(P.y-.12-(P.x+5.)*(orange?.285:.188));
    color*=1.-.79*(1.-smoothstep(.01,.055,jaw))*(1.-smoothstep(-3.75,-3.56,P.x));
   }else{
    float ray=id>2.5?atan(P.y-.08,max(.02,P.x+2.7))*32.:id>1.5?atan(P.y,max(.02,P.x-3.15))*36.:P.x*25.+P.y*9.;
    color=mix(back,side,.45+.29*sin(ray));
    if(id>2.5)color=mix(color,side,.29);
   }
   color*=shade;
  }
  if(small)color=clamp(color*.905,vec3(0.),vec3(.84,.916,.932));
  if(id>3.5){
   vec3 iris=orange?vec3(1.,.73,.145):vec3(.43,.73,.785);
   float edge=1.-n.z;
   color=mix(vec3(.009,.026,.061),iris,smoothstep(.20,.285,edge))*(1.-.81*smoothstep(.53,.84,edge));
   if(species<.5)color*=.38;
   color+=vec3(.94,1.,1.)*pow(max(0.,dot(n,normalize(vec3(-.32,-.44,1)))),38.);
  }
  color=immersed(color,world,n,uv,depth,time,species<.5?.6:.96);
  gl_FragColor=vec4(color*motion.z,motion.z);
 }`,attributes)
 // Reuse the exact skin deformation for picking and shadows. No lighting
 // or normal transforms need to survive linking this second program.
 const auxiliary=gpuProgram(gl,vertex,`
 precision highp float;
 varying float key;
 ${depthPacking}
 void main(){
  gl_FragColor=key>=0.?vec4(key,0.,0.,1.):storeDepth();
 }`,attributes)
 const uniforms=[program,auxiliary].map(shader=>{
  const locations={}
  for(const k of ['screen','species','emitter','torch','time','depth'])locations[k]=gl.getUniformLocation(shader,k)
  return locations
 })
 gl.useProgram(program)
 gl.uniform1i(gl.getUniformLocation(program,'torchMap'),2)
 const instancing=gl.getExtension('ANGLE_instanced_arrays')
 const vao=gl.getExtension('OES_vertex_array_object')
 const stream=instancing&&gl.createBuffer()
 const data=new Float32Array(12*64)
 function bindGeometry(m){
  gl.bindBuffer(gl.ARRAY_BUFFER,m.v);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,m.i)
  for(let i=0;i<3;i++){
   gl.enableVertexAttribArray(i)
   gl.vertexAttribPointer(i,i===2?1:3,gl.FLOAT,false,28,i*12)
  }
  if(instancing)gl.bindBuffer(gl.ARRAY_BUFFER,stream)
  for(let i=3;i<6;i++){
   if(!instancing){gl.disableVertexAttribArray(i);continue}
   gl.enableVertexAttribArray(i)
   gl.vertexAttribPointer(i,4,gl.FLOAT,false,48,(i-3)*16)
   instancing.vertexAttribDivisorANGLE(i,1)
  }
 }
 const models=fishKinds.map((kind,index)=>{
  const data=makeFish(index===1,kind)
  function buffer(type,array){
   const b=gl.createBuffer();gl.bindBuffer(type,b);gl.bufferData(type,array,gl.STATIC_DRAW);return b
  }
  return {v:buffer(gl.ARRAY_BUFFER,data.vertices),i:buffer(gl.ELEMENT_ARRAY_BUFFER,data.indices),count:data.indices.length}
 })
 let un,active=-1,used=0
 function flush(){
  if(!used)return
  gl.bindBuffer(gl.ARRAY_BUFFER,stream)
  gl.bufferData(gl.ARRAY_BUFFER,data.subarray(0,used),gl.STREAM_DRAW)
  instancing.drawElementsInstancedANGLE(gl.TRIANGLES,models[active].count,gl.UNSIGNED_SHORT,0,used/12)
  used=0
 }
 gl.enable(gl.DEPTH_TEST)
 return {
  begin(w,h,t,d,spot,lamp,pass=false){
   un=uniforms[pass?1:0]
   gl.useProgram(pass?auxiliary:program)
   gl.uniform2f(un.screen,w,h);gl.uniform4fv(un.emitter,lamp)
   if(!pass){
    gl.uniform4fv(un.torch,spot);gl.uniform1f(un.time,t);gl.uniform1f(un.depth,d)
   }
  },
  draw(x,y,size,phase,small,angle,alpha,yaw,kind,z,pan,range,id){
   const index=kind?fishKinds.indexOf(kind):Number(small)
   const m=models[index]
   // Merge only adjacent instances to retain the front-to-back depth
   // order and exact tie breaking of the ID pass.
   if(index!==active){
    flush()
    active=index
    gl.uniform1f(un.species,index)
    if(vao&&m.vao)vao.bindVertexArrayOES(m.vao)
    else{
     if(vao)vao.bindVertexArrayOES(m.vao=vao.createVertexArrayOES())
     bindGeometry(m)
    }
   }
   if(!instancing){
    gl.vertexAttrib4f(3,x,y,size,phase)
    gl.vertexAttrib4f(4,small?-1:1,angle,alpha,yaw)
    gl.vertexAttrib4f(5,z,pan,range,id)
    gl.drawElements(gl.TRIANGLES,m.count,gl.UNSIGNED_SHORT,0)
    return
   }
   data[used++]=x;data[used++]=y;data[used++]=size;data[used++]=phase
   data[used++]=small?-1:1;data[used++]=angle;data[used++]=alpha;data[used++]=yaw
   data[used++]=z;data[used++]=pan;data[used++]=range;data[used++]=id
   if(used===data.length)flush()
  },
  end(){
   if(active<0)return
   flush()
   active=-1
   // Divisors are VAO state. Leave the shared default VAO non-instanced.
   if(vao)vao.bindVertexArrayOES(null)
   else if(instancing)for(let i=3;i<6;i++){
    instancing.vertexAttribDivisorANGLE(i,0)
    gl.disableVertexAttribArray(i)
   }
  }
 }
}
