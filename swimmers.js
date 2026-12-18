// Longitudinal profiles use thousandths of total length. Each station
// describes x, vertical offset, half-height and half-width of the trunk.
function buildSwimmers(m,kind){
 const {sin,cos,PI,abs,sqrt,max,min,round,exp}=Math
 const tau=PI*2
 const forms={
  anchovy:[[-500,2,0,0],[-472,0,22,19],[-392,0,55,47],[-280,7,69,51],[-85,7,71,49],[140,0,49,34],[325,0,18,13],[380,0,0,0]],
  mackerel:[[-500,3,0,0],[-460,-2,34,31],[-355,-3,69,57],[-184,0,96,71],[-25,0,95,76],[193,0,51,40],[357,0,14,11],[403,0,0,0]],
  salmon:[[-500,12,0,0],[-450,4,43,43],[-363,-4,76,57],[-184,-7,114,72],[-15,-8,117,74],[173,-4,82,52],[331,0,37,23],[397,0,0,0]],
  leopard:[[-500,4,0,0],[-474,0,19,33],[-399,-3,43,55],[-285,-1,61,67],[-110,0,63,60],[88,0,43,39],[252,-3,22,20],[335,-22,0,0]],
  tuna:[[-500,7,0,0],[-441,-4,52,49],[-302,-9,103,93],[-143,-6,133,109],[18,0,122,98],[206,0,60,43],[355,0,16,18],[414,0,0,0]],
  mola:[[-500,-13,0,0],[-488,-16,42,37],[-476,-34,92,58],[-425,-41,157,82],[-279,-43,256,111],[-70,-21,305,120],[189,-13,280,91],[344,4,216,54],[410,0,144,28],[438,0,0,0]],
  barracuda:[[-500,20,0,0],[-494,18,5,8],[-466,12,16,14],[-405,1,31,26],[-367,-4,40,37],[-253,0,57,42],[-47,0,59,46],[151,0,46,36],[334,0,21,16],[394,0,0,0]]
 }
 const id=Object.keys(forms).indexOf(kind),profile=forms[kind]
 const [anchovy,mackerel,salmon,leopard,tuna,mola,barracuda]=Object.keys(forms).map(k=>kind===k)
 const [back,flank,fin]=[
  [[24,94,124],[185,235,239],'#729fa8'],
  [[21,91,101],[168,221,219],'#638799'],
  [[43,76,87],[201,216,229],'#566772'],
  [[115,112,100],[182,178,157],'#8d8b82'],
  [[13,33,74],[103,148,179],'#345a80'],
  [[65,79,92],[160,174,174],'#778594'],
  [[44,86,92],[195,214,210],'#948e67']
 ][id]
 const scale=p=>p.map(v=>v*.001)
 const hex=arr=>'#'+arr.map(n=>round(max(0,min(255,n))).toString(16).padStart(2,'0')).join('')
 const blend=(a,b,u)=>a.map((n,i)=>n+(b[i]-n)*min(1,max(0,u)))
 function curve(knots,u){
  const f=min(knots.length-1.00000001,u*(knots.length-1)),i=Math.floor(f),a=f-i
  return knots[i].map((b,j)=>{
   const p=knots[max(0,i-1)][j],c=knots[i+1][j],q=knots[min(i+2,knots.length-1)][j]
   return b+.5*a*(c-p+a*(2*p-5*b+4*c-q+a*(3*(b-c)+q-p)))
  })
 }
 // Evaluate the skin surface at an anatomical landmark to fit eyes,
 // seams and paired fins to the actual girth of this particular fish.
 function station(x){
  let lo=0,hi=1
  for(let i=0;i<15;i++){
   const mid=(lo+hi)/2
   if(curve(profile,mid)[0]<x)lo=mid
   else hi=mid
  }
  return curve(profile,lo)
 }
 function side(x,y){
  const [,cy,h,w]=station(x)
  return w*sqrt(max(0,1-((y-cy)/max(.001,h))**2))
 }
 function shade(u,v){
  const [x,cy,h]=curve(profile,u),a=cos(v*tau),y=h*a+cy
  const glimmer=sin(x*.163+sin(y*.28))*sin(.139*y+x*.097)
  let color=blend(back,flank,(a+.81)*1.44)
  color=blend(color,[237,239,226],(a-.05)*1.39)
  let k=1+.035*glimmer
  if(leopard){
   const saddle=sin(x*.061+cos(y*.08)*.39)+sin(.131*x)*.18
   if(x>-393&&a<-.11)k*=1-.74*min(1,max(0,(saddle-.62-a*.81)*3.8))
   const spot=sin(x*.147+sin(y*.132))*cos(y*.157+sin(x*.05))
   if(a<.51&&spot>.51)k*=.29
  }
  if(mackerel&&a<-.09&&x>-323){
   const stripe=sin(.118*x+.25*y+1.4*sin(y*.108+x*.033))
   k*=stripe>.35?.37:1.07
  }
  if(salmon&&a<-.12&&x>-331&&sin(.185*x+.517*y)*cos(.289*y-.075*x)>.74)k*=.22
  if(anchovy&&abs(a)<.22)k*=a<-.12?.51:1.24
  if(mola){
   k*=.97+.09*sin(x*.039+y*.009)*cos(y*.045)+.08*glimmer
   if(y<140&&sin(.123*x+.05*y)*sin(.1*y+.009*x)>.88)k+=.28
  }
  if(tuna&&a>.14&&a<.77)k+=.064*sin(x*.096)
  if(barracuda&&abs(a+.06)<.12)color=blend(color,[164,161,97],.58)
  return hex(color.map(n=>n*k))
 }
 m.grid(anchovy?58:leopard||mackerel?176:124,anchovy?24:48,(u,v)=>{
  const [x,y,h,w]=curve(profile,u)
  return scale([x,y+h*cos(v*tau),w*sin(v*tau)])
 },shade,id)
 // Fin contours consist of chords normal to the dorsal axis. Different
 // leading and trailing slopes make the silhouettes species-specific.
 function blade(knots,color=fin){
  m.grid(knots.length*5,14,(u,v)=>{
   const [y,left,right]=curve(knots,u)
   return scale([min(500,(left+right+(right-left)*cos(v*tau))/2),y,(right-left)*.063*sin(v*tau)])
  },(u,v)=>hex([1,3,5].map(i=>parseInt(color.slice(i,i+2),16)*(.91+.115*cos(v*tau)+.078*sin(37*cos(tau*v))))),id)
 }
 function crest(x,spread,root,height,sweep,color){
  blade([[root*.63,x-spread*.5,x+spread*.5],[root,x-spread*.46,x+spread*.31],[root+height*.6,x+sweep*.56-spread*.19,x+sweep*.56+spread*.024],[root+height,x+sweep,x+sweep]],color)
 }
 if(mola){
  blade([[-180,12,342],[-300,55,282],[-521,168,267],[-641,252,312],[-660,292,292]])
  blade([[170,39,365],[299,106,301],[521,192,296],[607,302,347],[622,325,325]])
  blade([[-239,301,301],[-173,273,444],[-94,297,471],[-47,328,486],[0,350,501],[49,335,483],[94,316,475],[191,288,434],[238,311,311]])
 }else if(leopard){
  blade([[-125,500,500],[-97,445,481],[-60,378,438],[-26,308,372],[0,254,351],[43,333,372],[68,385,385]])
  blade([[-30,-188,-1],[-68,-148,-35],[-117,-97,-57],[-144,-51,-51]])
  crest(161,94,-27,-47,37)
  crest(190,69,26,31,36)
  crest(39,104,39,38,51)
 }else{
  const tail=[93,111,119,0,167,0,99][id],fork=salmon?461:tuna?398:424
  blade([[-tail,500,500],[-tail*.8,tuna?457:438,491],[-tail*.36,374,fork+19],[-tail*.12,331,fork+5],[0,312,fork],[tail*.12,331,fork+5],[tail*.36,374,fork+19],[tail*.8,tuna?457:438,491],[tail,500,500]])
  if(anchovy||salmon){
   crest(-42,127,anchovy?-58:-104,anchovy?-55:-81,26)
   if(salmon)crest(253,52,-47,-29,21)
  }else{
   crest(barracuda?-87:-134,tuna?235:122,tuna?-115:barracuda?-48:-80,tuna?-92:-64,tuna?-23:17)
   crest(barracuda?197:88,107,tuna?-84:barracuda?-31:-56,tuna?-93:-48,48)
  }
  crest(anchovy?183:barracuda?195:138,112,tuna?65:salmon?62:31,tuna?102:52,56)
  if(tuna||mackerel)for(let i=0;i<(tuna?8:5);i++){
   const x=175+i*(tuna?24:34)
   for(const sign of [-1,1])crest(x,26,station(x)[2]*.85*sign,sign*(tuna?23:16),17,tuna?'#f6c34a':'#a0af85')
  }
 }
 // Pelvic fins lie well behind the throat in the salmon and anchovy.
 if(!mola&&!leopard){
  const x=anchovy||salmon?-24:barracuda?-101:-212
  crest(x,65,station(x)[2]*.88,anchovy?27:42,64)
 }
 const [eye,ey,r,gill]=[
  [-406,-9,21,-325],[-404,-12,18,-311],[-405,-14,14,-301],[-418,-6,10,-357],
  [-382,-13,19,-263],[-402,-81,36,-226],[-376,-11,14,-295]
 ][id]
 for(const s of [-1,1]){
  const z=side(eye,ey)
  function iris(dx,dy,dz,rx,ry,rz,color){
   m.ball(scale([eye+dx,ey+dy,(z+dz)*s]),scale([rx,ry,rz]),color,id,16,10)
  }
  iris(0,0,0,r*1.2,r*1.14,r*.41,'#15283b')
  iris(0,0,.17*r,r,r,r*.39,leopard?'#998d58':'#a0b9bc')
  iris(-r*.09,0,r*.38,r*.68,r*.68,r*.29,'#031323')
  iris(-r*.34,-r*.33,r*.58,r*.16,r*.145,r*.085,'#ffffff')
  const cuts=leopard?5:1
  for(let i=0;i<cuts;i++){
   const x0=gill+i*10,h=station(x0)[2]
   m.tube(14,6,u=>{
    const y=(u-.44)*h*(leopard?.78:mola?.36:1.22),x=x0-h*(u-.47)**2
    return scale([x,y,s*(side(x,y)+1)])
   },u=>.0005+.002*sin(PI*u),'#24363c',id)
  }
  m.tube(14,6,u=>{
   const x=(leopard?-463:-492)+u*(anchovy?123:mola?21:leopard?55:barracuda?142:92)
   const y=station(x)[1]+(leopard?18:3)+u*(mola?0:barracuda?22:13)-4*sin(PI*u)
   return scale([x,y,s*side(x,y)])
  },u=>.001+.0025*sin(PI*u),'#172733',id)
  // Swept leading edge and concave trailing edge, with a narrow
  // attachment buried beneath the operculum even at full extension.
  const base=gill+(leopard?45:12)
  const span=[103,121,131,155,202,148,98][id]
  const h=station(base)[2],w=station(base)[3]
  const lift=[27,28,41,68,3,46,22][id]
  m.grid(25,18,(u,v)=>{
   const chord=(mola?45:leopard?26:tuna?22:16)*(1-u)**.79*(1+.3*sin(u*PI))
   const x=base+span*u
   const y=h*.22+lift*u+(tuna?-14:8)*sin(PI*u)+chord*cos(v*tau)
   const z=w*.76+(leopard?105:mola?69:tuna?62:46)*u**.69+.29*chord*sin(v*tau)
   return scale([x,y,s*z])
  },(u,v)=>hex(blend(back,flank,.34+.16*cos(tau*v)+.07*cos(29*cos(tau*v)))),id+10)
 }
}

const swimmersMotion=`
void moveSwimmers(inout vec3 p,inout vec3 n,inout vec3 color,float part,float t,float seed){
 float species=mod(part,10.);
 float beat=seed+t*(species<.5?10.2:species<1.5?7.3:species<2.5?5.1:species<3.5?3.1:4.8);
 if(abs(species-5.)<.5){
  // Mola propels itself with opposing dorsal and anal fin sweeps.
  float finReach=max(abs(p.y)-.218,0.);
  float pulse=sin(t*2.38+seed);
  p.z+=sign(p.y)*finReach*pulse*.46;
  p.y-=sign(p.y)*finReach*pulse*pulse*.09;
  n.y-=step(.218,abs(p.y))*pulse*.46*n.z;
 }else{
  float a=beat-p.x*6.2;
  float u=max(0.,p.x+.105);
  float bend=abs(species-3.)<.5?.34:abs(species-4.)<.5?.154:.224;
  float amp=.004+bend*u*u;
  p.z+=amp*sin(a);
  n.x-=n.z*(2.*bend*u*sin(a)-6.2*amp*cos(a));
 }
 if(part>9.5){
  float paddle=sin(t*3.6+seed-3.*p.x);
  float extension=smoothstep(.044,.136,abs(p.z));
  p.z*=1.+paddle*.092*extension;
  p.y+=.007*paddle*extension;
 }
 n=normalize(n);
}`
