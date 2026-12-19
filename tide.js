// Family 9. One local unit is the published specimen length, except for
// both jellies where the reference measurement is the bell diameter.
function buildTide(m,kind){
 const {PI,sin,cos,pow,min,max,sqrt,abs,round,floor}=Math,T=2*PI
 const tone=(c,k)=>'#'+c.map(v=>round(min(255,max(0,v*k))).toString(16).padStart(2,'0')).join('')
 const ring=(a,r,y)=>[r*cos(a),y,r*sin(a)]
 // Interpolate body cross sections without flattening the forehead.
 function profile(points,u){
  const x=min(points.length-1.0000001,u*(points.length-1)),i=floor(x),w=x-i
  return points[i].map((b,j)=>{
   const a=points[max(i-1,0)][j],c=points[i+1][j],d=points[min(i+2,points.length-1)][j]
   return .001*(b+.5*w*(c-a+w*(2*a-5*b+4*c-d+w*(3*b-3*c+d-a))))
  })
 }
 if(kind==='sheephead'||kind==='wolfeel'){
  const eel=kind==='wolfeel',id=eel?10:0
  // Snout, nuchal hump, operculum, trunk and caudal peduncle.
  const rows=eel?
   [[-500,-1,1,4],[-494,-8,33,31],[-470,-11,62,48],[-429,-9,73,57],[-386,-3,74,57],[-314,5,68,48],[-190,9,63,38],[-40,19,53,33],[150,30,42,26],[315,45,27,18],[440,58,13,8],[498,66,0,0]]:
   [[-496,39,1,3],[-485,35,30,35],[-458,13,57,50],[-421,-12,102,68],[-379,-18,126,81],[-311,-10,151,99],[-217,-7,165,106],[-127,-7,167,101],[-25,-7,158,92],[100,-1,129,66],[216,3,82,41],[289,4,56,30],[347,2,45,20],[373,2,0,0]]
  const body=u=>profile(rows,u)
  const spine=x=>eel?.061*sin(8.8*x+.5)+.009*sin(17*x):0
  const point=(u,a,offset=0)=>{
   const [x,y,h,w]=body(u)
   return [x,y+(h+offset)*cos(a),spine(x)+(w+offset)*sin(a)]
  }
  const black=[33,44,55],red=[232,92,78],grey=[149,153,151]
  m.grid(eel?112:76,36,(u,v)=>point(u,T*v),(u,v)=>{
   const [x,y]=point(u,T*v),b=cos(T*v)
   const mottling=sin(86*x+sin(y*128))*sin(131*y+cos(106*x))
   const k=1+.079*mottling+.16*b
   if(eel){
    const dot=sin(x*89+cos(y*67)+sin(x*69+y*29))+cos(149*y+sin(x*78))
    return tone(grey,k*(dot>1.15&&b<.74?.36:dot>.89?1.17:.93))
   }
   if(x<-.244&&y>.051-.17*(x+.499)+2.81*(x+.47)**2)return tone([239,236,222],k)
   return tone(x>-.218+.44*y*y&&x<.197-1.1*y*y?red:black,k)
  },id)
  // A long continuous dorsal fin on the wolf-eel. Both species have a
  // membrane with fine rays, thinning towards a scalloped distal edge.
  for(const s of [-1,1]){
   const start=eel?(s<0?.38:.56):(s<0?.423:.63),end=eel?.993:.831
   m.grid(eel?104:74,8,(u,v)=>{
    const [x,y,h]=body(start+(end-start)*u),wave=sin(T*v)
    const reach=pow(sin(PI*u),.4)*(eel?.03:.065+.033*u)*(.93+.07*cos(2*PI*u*(eel?42:23)))
    const f=.5+.5*cos(T*v),xx=x+f*reach*(eel?.27:.77)
    return [xx,y+s*(h*.85+f*(h*.15+reach)),spine(xx)+.005*wave*sin(u*PI)]
   },(u,v)=>tone(eel?[106,110,102]:black,1+.22*sin(119*u)+.34*cos(T*v)),id)
  }
  if(!eel)m.grid(22,24,(u,v)=>{
   const a=cos(T*v),q=sin(T*v)
   return [.293+.207*u-.034*u*a*a,a*(.039+.093*u),.004+q*(.019-.0188*u)]
  },(u,v)=>tone(black,.92+.14*cos(25*cos(T*v))+.45*u),id)
  for(const s of [-1,1]){
   const eye=point(eel?.259:.323,s*(eel?2.03:1.91)),r=eel?.011:.019
   for(const [z,size,col] of [[0,1.22,'#131b23'],[.27,1,eel?'#c0b175':'#e54228'],[.47,.62,'#030a15']]){
    m.ball([eye[0],eye[1],eye[2]+s*r*z],[r*size,r*size,.46*r*size],col,id,14,8)
   }
   const g=eel?.402:.443
   m.tube(15,6,u=>point(g-.054*(u-.45)**2,s*(.64+1.66*u),.001),u=>.0021*sin(PI*u)+.0004,'#1c1e29',id)
   m.tube(17,6,u=>point(u*(eel?.286:.196),s*(1.65-.47*sin(PI*u)),.0008),u=>.0037*sin(PI*u)+.0013,'#241625',id)
   for(let j=0;j<3;j++){
    const [x,y,z]=point(.03+.019*j,s*1.55)
    m.tube(4,6,u=>[x-.006*sin(PI*u),y+.014*u,z+s*.004*u],u=>.003*(1.07-u),'#eadfcc',id)
   }
   const [x,y,z]=point(g,1.34)
   m.grid(19,16,(u,v)=>{
    const b=cos(T*v),w=(eel?.044:.054)*(.48+.79*u)*pow(max(0,1-u**6),.54)
    const xx=x+(eel?.11:.174)*u-.03*b*u
    return [xx,y+w*b+(eel?.02:.045)*u,spine(xx)+s*(z-spine(x)+.052*u+.005*sin(v*T))]
   },(u,v)=>tone(eel?[124,124,114]:[60,48,48],1+.14*sin(21*cos(v*T))+.25*u),id+1)
  }
  return
 }
 if(kind==='nudibranch'){
  const center=u=>.028*sin(T*u)
  m.grid(36,20,(u,v)=>{
   const a=T*v,w=pow(sin(PI*u),.46)*(1.5-u)
   return [-.417+.917*u,.04-.038*w*(1+cos(a)),center(u)+.072*w*sin(a)]
  },(u,v)=>cos(T*v)>.93?'#ffac1c':cos(T*v)>.48?'#f3fdff':'#70d6fc',20)
  for(const s of [-1,1]){
   // Anterior sensory tentacles and a shorter, upright pair of rhinophores.
   for(const upright of [true,false]){
    m.tube(14,7,u=>[upright?-.281-.041*u:-.367-.133*u,.012-(upright?.201:.072)*u,center(.1)+s*((upright?.028:.048)+(upright?.044:.149)*u)],
     u=>.014*(1.08-u**2)*(upright?1+.13*cos(38*u):1),u=>u>.73?'#e9fcff':'#62cfff',20)
   }
   for(let j=0;j<8;j++)for(let i=0;i<4;i++){
    const a=.215+.081*j+.01*i,h=(.23-.013*j)*(1-.14*i),x=-.417+.917*a
    m.tube(9,6,u=>[x+h*u*(.48+.23*sin(i+2*j)),.005-h*u,center(a)+s*(.027+.009*i+h*u*(.09+.23*i))],
     u=>(.011+.013*sin(PI*u))*(1-u**9)*(1-.045*j),
     u=>u>.93?'#fff6ea':u>.69?'#ffb222':u>.28?'#df4a32':'#a74943',20)
   }
  }
  return
 }
 // A pronounced coronal furrow separates Periphylla's tall helmet from
 // its muscular ring. Chrysaora has a much flatter silvery bowl.
 const helmet=kind==='crown',id=helmet?30:40
 const arc=helmet?
  [[0,-569],[120,-515],[235,-372],[323,-204],[347,-65],[358,13],[330,36],[367,62],[451,98],[486,171],[486,249],[460,317],[440,281],[378,227],[210,197],[0,177]]:
  [[0,-388],[108,-376],[191,-348],[322,-295],[416,-214],[473,-116],[497,-18],[494,43],[463,91],[428,58],[350,22],[168,-10],[0,-21]]
 m.grid(128,helmet?39:32,(u,v)=>{
  const [radius,y]=profile(arc,v),a=u*T
  const lobes=cos(16*a),edge=pow(max(0,1-abs(v-.692)*5),.6)
  const r=radius*(1+.013*lobes*edge+.014*cos(4*a)+.005*sin(8*a+v*3))
  return ring(a,r,y+edge*lobes*(helmet?.049:.026)+.016*sin(5*a)*v)
 },(u,v)=>{
  const a=u*T,pattern=cos(16*a+.43*sin(v*7))
  const k=.96+.07*sin(a*4)+.066*pattern+.035*cos(24*a+18*v)
  if(helmet){
   const pigment=v<.34?[180,30,43]:v<.423?[94,21,53]:v<.69?[223,47,43]:[179,39,55]
   return tone(pigment,k*(1+.16*cos(16*a)*sin(PI*v)))
  }
  const stripe=v>.121&&pattern>.74-.64*v
  const band=abs(v-.15-.018*pattern)<.035
  return tone(v>.654&&v<.738?[100,51,136]:band||stripe?[136,58,157]:[232,224,247],k)
 },id)
 if(helmet){
  // Three tentacles between each pair of rhopalia, swept up in a
  // feeding pose. Their tapered ends respond later than their bases.
  for(let i=0;i<16;i++){
   if(i%4===0)continue
   const a=i*T/16,h=1.07+.16*cos(3*i),w=.29+.128*sin(i*7)
   m.tube(20,7,u=>ring(a+.066*sin(u*4+i),.438+w*pow(u,.64)+.046*sin(u*4),.212-u*h+.128*sin(PI*u)),
    u=>.001+.04*(1-u)**1.43,u=>tone([247,89,58],.76+.25*u),31)
  }
  for(let j=0;j<4;j++){
   const a=T*j/4
   m.tube(9,7,u=>ring(a+.26*u,.082+.046*sin(u*PI),.17+.24*u),u=>.059*(1-.91*u),'#b42335',30)
  }
 }else{
  // Four helical oral arms. Only the free ribbon edge gathers into
  // tight flounces, while the axis follows the slower trailing current.
  for(let j=0;j<4;j++){
   const a=T*j/4,h=1.42+.29*sin(11*j)
   m.grid(80,8,(u,v)=>{
    const s=2*v-1,b=a+u*13+.25*sin(7*u)
    const phase=u*63+j*3+.44*cos(12*u)
    const frill=s*s*sin(phase)
    const w=.136*(1-u**3)*(.8+.24*cos(phase))+.007
    const r=.122+.034*sin(a+7*u)+s*w
    const [x,y,z]=ring(b,r,-.025+u*h+.064*frill)
    return [x+.035*sin(phase)*s*s,y,z+.033*cos(phase)*s*s]
   },(u,v)=>tone(v<.16||v>.84?[255,212,220]:[247,153,175],.925+.093*sin(u*53+4*v)),41)
  }
  for(let j=0;j<8;j++){
   const a=T*j/8,h=1.89+.47*sin(3.71*j)
   m.tube(36,5,u=>ring(a+.38*u*sin(u*5+j),.45+.067*sin(11*u+j)*u-.143*u,.043+h*u),
    u=>.003+.009*(1-u)**2,j%2?'#a35299':'#d572ae',42)
  }
 }
}

const tideMotion=`
void moveTide(inout vec3 p,inout vec3 n,inout vec3 color,float part,float t,float seed){
 if(part<19.5){
  bool eel=part>9.5;
  float q=max(0.,p.x+(eel?.38:.09));
  float freq=eel?10.2:6.8;
  float beat=t*(eel?1.29:5.1)+seed-freq*q;
  float amp=eel?.046:.26;
  p.z+=amp*q*q*sin(beat);
  n.x-=amp*q*n.z*(2.*sin(beat)-freq*q*cos(beat));
  if(part==1.||part==11.){
   float reach=clamp((p.x+(eel?.385:.22))*(eel?8.:5.),0.,1.);
   p.z+=sign(p.z)*reach*.022*sin(t*3.1+seed);
   p.y+=reach*.009*cos(t*3.1+seed);
  }
 }else if(part<29.5){
  // The sole stays on its substrate. Cerata bend more at their tips.
  float flex=max(0.,-p.y);
  p.z+=flex*.159*sin(1.78*t+seed+p.x*12.);
  p.x+=flex*.084*cos(1.34*t+seed+p.z*8.);
 }else{
  bool helmet=part<39.5;
  float beat=(helmet?1.86:2.74)*t+seed;
  float pulse=sin(beat-.44*cos(beat));
  float rim=smoothstep(-.39,.11,p.y);
  float squeeze=1.-(helmet?.084:.126)*rim*pulse;
  if(part==31.)squeeze=1.-.084*pulse;
  p.xz*=squeeze;
  n.xz/=squeeze;
  p.y+=pulse*(.075*rim-.034);
  if(part==31.){
   float k=max(0.,.16-p.y);
   p.xz*=1.+.091*k*sin(beat-3.45*k);
  }else if(part>40.5){
   float k=max(0.,p.y-.085);
   float wave=3.*k-1.3*t+seed;
   p.x+=.108*k*sin(wave);
   p.z+=.079*k*cos(wave-.32);
   n.y-=.108*n.x*(sin(wave)+3.*k*cos(wave));
  }
 }
 n=normalize(n);
}
`
