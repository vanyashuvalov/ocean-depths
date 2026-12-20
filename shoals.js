// One centred body length per mesh, with snout to the left. Stations are
// percentages of half-depth and half-width measured along the trunk.
// The caudal profile is separate so a fork or a fan still counts in length.
function buildShoals(m,kind){
 const {PI,sin,cos,abs,round,min,max,sqrt,floor,exp}=Math,turn=2*PI
 // Body form, depth, beam, snout pitch, tail height, tail indentation,
 // eye position, eye radius, back / side / belly / fin / iris pigments.
 const species={
  senorita:    [0,88,53,19, 86,6,-396,17,'bc5124 f49237 ffeac1 f6b467 e48734'],
  kelpperch:   [1,153,58,-23,126,57,-391,29,'655031 d99240 fff0a3 c77948 f9ba56'],
  stripedperch:[1,204,85,17,145,48,-384,33,'75412b d3894e fbd9a5 b76c44 f0b557'],
  blacksmith:  [1,176,70,7,154,88,-381,34,'242e58 6576b0 9baec5 394776 879ec6'],
  greenling:   [0,114,72,10,112,0,-390,24,'3a4146 74734d d0bea2 736943 dfaf50'],
  cabezon:     [2,135,138,2,96,-7,-366,34,'3f3c2b 96835d e6d6a4 76613a ce9040'],
  china:       [3,170,89,21,128,8,-361,32,'111924 212640 635739 333243 c8ac51'],
  tigerrock:   [3,180,95,23,122,14,-369,36,'943d29 f2b987 ffe3c7 b94e35 f1a65f'],
  vermilion:   [3,161,86,24,126,21,-363,36,'b23520 f95120 ffd7a8 df5532 f4a346'],
  canary:      [3,151,75,16,127,42,-369,37,'b2592c ede0bd ffe8db fd8b28 ffbc67'],
  yellowtail:  [3,139,76,13,124,49,-373,30,'464e40 968b60 f1e3c2 e2bd36 e7c565'],
  herring:     [4,100,49,-11,101,80,-398,23,'124752 9cd0dd fffdf8 4e737f b6c6d5'],
  jack:        [4,109,61,10,111,96,-375,27,'235056 9fc2b7 fbf6db baa855 e3dba0'],
  bonito:      [5,101,75,9,131,108,-376,18,'112f62 95b9d4 fdf8e4 4b6391 bfcbd4'],
  albacore:    [5,132,96,6,164,122,-364,22,'0f2147 6b94bd cde1ee 263966 bccfdd'],
  splitnose:   [3,186,84,35,132,22,-365,50,'ab3b36 ef8975 ffd7bf d77669 ffc393'],
  grenadier:   [6,109,85,-6,0,0,-372,45,'202335 485263 7c8286 2e3746 8899ad']
 }
 const [form,height,width,nose,span,fork,eye,radius,palette]=species[kind]
 const [back,side,belly,fin,iris]=palette.split(' ').map(hex=>[0,2,4].map(i=>parseInt(hex.slice(i,i+2),16)))
 const wrasse=kind==='senorita',perch=form===1,cab=form===2,rock=form===3,speed=form===5,rat=form===6
 const green=kind==='greenling',herring=kind==='herring',jack=kind==='jack',long=kind==='albacore'
 const deep=kind==='splitnose',blue=kind==='blacksmith',china=kind==='china',stripe=kind==='stripedperch'
 const lower=kind==='yellowtail',orange=kind==='canary'
 const slim=wrasse||herring||jack||blue||kind==='kelpperch'
 const scale=p=>p.map(n=>n*.001)
 const clamp=x=>min(1,max(0,x))
 const mix=(a,b,f)=>a.map((n,i)=>n+clamp(f)*(b[i]-n))
 const color=(a,k=1)=>'#'+a.map(n=>round(255*clamp(k*n/255)).toString(16).padStart(2,'0')).join('')
 const spot=x=>exp(-x*x)
 // The shape of the nape, jaw, midsection and caudal peduncle differs
 // among families. The grenadier's dorsal and anal fins continue to the tip.
 const forms=[
  [[-500,3,3],[-475,28,33],[-420,59,69],[-310,85,93],[-165,100,100],[-20,98,98],[165,77,70],[292,54,38],[337,49,27],[373,30,10],[390,0,0]],
  [[-500,5,3],[-472,22,24],[-407,53,55],[-323,79,80],[-173,100,99],[-39,98,100],[130,74,71],[267,38,36],[311,29,25],[350,20,14],[373,0,0]],
  [[-500,14,19],[-471,52,65],[-406,77,92],[-300,99,100],[-196,100,91],[-66,87,66],[111,60,42],[269,32,25],[337,30,15],[366,22,9],[399,0,0]],
  [[-500,7,10],[-470,28,32],[-415,51,59],[-341,78,79],[-198,99,100],[-53,97,97],[122,74,71],[272,35,34],[322,29,21],[360,21,13],[383,0,0]],
  [[-500,4,5],[-463,31,30],[-399,61,62],[-313,82,81],[-175,98,98],[-65,99,100],[130,75,66],[278,31,30],[332,17,14],[372,12,8],[393,0,0]],
  [[-500,3,3],[-453,32,30],[-380,65,63],[-277,88,87],[-141,100,100],[13,90,89],[164,59,58],[276,23,21],[334,11,12],[372,9,9],[397,0,0]],
  [[-500,4,5],[-465,48,36],[-403,76,75],[-319,99,97],[-229,100,100],[-83,75,77],[112,50,51],[241,33,34],[360,19,19],[446,8,9],[500,0,0]]
 ]
 const profile=forms[form]
 const N=slim?36:rock||green?64:speed?67:46,M=slim?20:rock||stripe?32:24
 function lerp(i,t,j){
  const a=profile[max(i-1,0)][j],b=profile[i][j],c=profile[i+1][j],d=profile[min(i+2,10)][j]
  return b+.5*t*(c-a+t*(2*a-5*b+4*c-d+t*(3*(b-c)+d-a)))
 }
 const rings=Array.from({length:N+1},(_,n)=>{
  const u=n/N*10,i=min(9,floor(u)),x=lerp(i,u-i,0)
  const y=nose*spot((x+500)/98)+(rock?-9:perch?-6:rat?11:0)*spot((x+135)/211)
  return [x,y,height*lerp(i,u-i,1)/100,width*lerp(i,u-i,2)/100]
 })
 function section(x){
  let i=1
  while(i<N&&rings[i][0]<x)i++
  return mix(rings[i-1],rings[i],(x-rings[i-1][0])/(rings[i][0]-rings[i-1][0]))
 }
 function surface(x,y){
  const [,cy,h,w]=section(x)
  return w*sqrt(max(0,1-((y-cy)/max(h,.01))**2))
 }
 // Pigment patterns are evaluated once on the mesh. School size has
 // no effect on texture memory or per-pixel branching.
 function skin(x,y,h){
  const noise=sin(x*.053+y*.055+.54*cos(.045*y))*cos(y*.047+sin(.07*x))
  const flake=sin(x*.121+y*.235)*sin(y*.092-x*.155)
  const silver=speed||form===4
  let c=mix(back,side,(h+(silver?.72:.94))*(silver?1.66:1.15))
  c=mix(c,belly,(h-(silver?.015:.32))*(silver?2.15:1.67))
  if(wrasse)c=mix(c,[22,24,30],6*spot((x-298)/44)*spot((y+8)/40))
  else if(blue&&x>42)c=mix(c,back,(flake-.32)*3.7)
  else if(stripe){
   const bars=sin(.051*x+.006*y)
   c=mix(c,[103,56,36],clamp(-1.35*h)*max(0,bars))
   if(x< -244)c=mix(c,[47,133,147],(noise-.26)*2.4)
  }else if(green){
   const blot=sin(.094*x+sin(.093*y))*cos(.085*y)
   c=mix(c,[43,45,40],(blot-.07)*2)
   c=mix(c,[91,185,219],(blot-.43)*4.5*clamp((100-x)*.022))
  }else if(cab){
   c=mix(c,[45,47,30],(.47*flake+noise)*1.83)
   c=mix(c,[214,195,141],(-noise-.51)*1.3)
  }else if(china){
   const path=-175*spot((x+247)/91)-14+4*sin(.043*x)
   c=mix(c,[255,207,46],max((noise+.36*flake-.52)*2.2,2.3*spot((y-path)/21)*clamp((x+259)*.04)))
  }else if(kind==='tigerrock'){
   const bar=cos(.0384*(x+345)+.39*sin(y*.046)+.0018*y)
   c=mix(c,[103,29,28],clamp((bar+.21)*2.65)*(.89+.16*noise))
  }else if(kind==='vermilion'){
   c=mix(c,[94,62,60],(noise+.22*flake-.39)*1.3)
  }else if(orange){
   const bars=sin(.086*(y-.68*x))
   c=mix(c,[252,112,21],x< -193?1.45*(bars+.37):noise+.51-.54*h)
  }else if(lower){
   c=mix(c,[53,53,35],(-h-.14)*(.79+.86*cos(.057*x)))
   c=mix(c,fin,clamp((x+380)/21)*clamp((-x-150)/32)*cos((y+30)*29/max(1,x+471)))
  }else if(deep)c=mix(c,[198,55,31],(-h-.12)*(.98+noise))
  else if(kind==='bonito'&&x> -285)c=mix(c,[15,34,61],clamp(-3.7*h)*(cos(.067*(x+1.09*y))+.14)*2.8)
  return color(c,1+.065*flake+.035*noise)
 }
 m.grid(N,M,(u,v)=>{
  const [x,y,h,w]=rings[round(u*N)]
  return scale([x,y+h*cos(turn*v),w*sin(turn*v)])
 },(u,v)=>{
  const [x,y,h]=rings[round(u*N)],a=cos(turn*v)
  return skin(x,y+h*a,a)
 },form)
 const dot=(p,r,c,k=8,n=5)=>m.ball(scale(p),scale(r),c,form,k,n)
 const line=(path,rad,c,n=9,s=4)=>m.tube(n,s,u=>scale(path(u)),u=>.001*rad(u),c,form)
 // Membranes have a closed cross-section. The root follows the trunk,
 // with height modulated between rays to produce a scalloped edge.
 function crest(x0,x1,dir,rise,sweep,teeth=0,n=13){
  m.grid(teeth?teeth*4:n,8,(u,v)=>{
   const x=x0+(x1-x0)*u,[,y,h]=section(x)
   const f=.5+.5*cos(turn*v)
   const amp=rise(u)*(teeth?1-.24*abs(sin(PI*teeth*u)):1)
   return scale([x+f*sweep,y+dir*(h*.76+f*(amp+.24*h)),sin(PI*u)*7*sin(turn*v)])
  },(u,v)=>{
   const ray=teeth?abs(sin(PI*teeth*u)):abs(sin(33*u))
   let pigment=china&&x0===-249&&u<.31?[254,200,40]:fin
   if(green&&dir<0)pigment=mix(fin,[18,25,24],spot((u-.87)*27)*spot(cos(turn*v)*1.6)*2)
   return color(pigment,1.26-.27*ray+.09*cos(turn*v))
  },form)
 }
 if(rat){
  crest(-287,-160,-1,u=>108*(1-u)**1.43,32)
  crest(-96,492,-1,u=>27*(1-u),7)
  crest(-205,492,1,u=>39*(1-u),7)
  line(u=>[-433+18*u,49+65*u,0],u=>3.5-2.9*u,'#887c73')
 }else{
  const fan=fork<34,waist=speed?315:form===4?305:272
  m.grid(slim?12:20,10,(u,v)=>{
   const f=u*2-1,t=abs(f),left=waist+(500-waist)*t**(fan?3.6:1.43)
   const right=500-fork*(1-t**(fan?1.8:1.34))
   return scale([min(500,left+(right-left)*(.5+.5*cos(turn*v))),span*f,(right-left)*.062*sin(turn*v)])
  },(u,v)=>{
   const margin=.5+.5*cos(turn*v),rays=cos(65*u)
   const c=green?mix(fin,[59,56,38],cos(u*38)+.3):cab?mix(fin,[45,36,21],sin(margin*11+u*16)):fin
   return color(c,.84+.11*rays+.23*margin)
  },form)
  if(rock||cab){
   crest(-249,23,-1,u=>27+57*sin(PI*u)**.71,rock?37:46,rock?13:9)
   crest(16,247,-1,u=>22+45*sin(PI*u),53)
   crest(53,206,1,u=>24+40*sin(PI*u),62)
  }else if(wrasse||green||perch){
   crest(-272,222,-1,u=>(wrasse?25:green?40:55)*(.58+.55*sin(PI*u)+.28*cos(9*u)),37,green?15:perch?10:0)
   crest(wrasse?4:-35,232,1,u=>(wrasse?27:green?36:48)*(.51+.68*sin(PI*u)),40)
  }else{
   crest(herring?-105:-247,herring?24:jack?-58:-22,-1,u=>(long?78:47)*(1-u)**1.31,38)
   if(!herring)crest(jack?-41:4,jack?256:126,-1,u=>(speed?59:41)*(1-u)**1.68,60)
   crest(herring?105:48,jack?267:herring?238:148,1,u=>(herring?31:48)*(1-u)**1.58,50)
   if(speed)for(let j=0;j<7;j++)for(const s of [-1,1]){
    const x=156+24*j
    crest(x,x+17,s,u=>16*(1-u),9,0,2)
   }
  }
 }
 // A thin line follows one row of scales. Sampling the same longitudinal
 // stations as the underlying body prevents the bands crossing at the tail.
 if(stripe)for(let j=0;j<15;j++)for(const s of [-1,1]){
  const first=12+floor(j*.28),last=N-7-floor(j*.22)
  m.grid(last-first,2,(u,v)=>{
   const [x,y,h,w]=rings[first+round((last-first)*u)]
   const f=-.32+.083*j+(v-.5)*.034*sin(u*PI)**.45
   return scale([x,y+h*f,s*(w*sqrt(1-f*f)+.45)])
  },(u,v)=>color([71,163,180],.82+.31*sin(v*PI)),form)
 }
 const gill=rock||cab?-215:rat?-271:herring?-320:-277
 const ey=(cab?-.45:rock?-.29:perch?-.22:rat?-.11:-.19)*height
 for(const s of [-1,1]){
  const z=surface(eye,ey),detail=slim?8:12
  function lens(dx,dy,dz,a,b,c,paint,k=detail){
   dot([eye+dx*radius,ey+dy*radius,s*(z+dz*radius)],[a*radius,b*radius,c*radius],paint,k,slim?5:7)
  }
  lens(0,0,0,1.14,1.11,.43,'#151b20')
  lens(0,0,.2,1,.98,.39,color(iris))
  lens(-.08,0,.37,.71,.69,.35,'#050d1a')
  lens(-.31,-.31,.66,.14,.118,.081,'#edfcff',6)
  line(u=>{
   const y=height*(u-.51)*1.12,x=gill-(u-.52)**2*height
   return [x,y,s*surface(x,y)]
  },u=>.6+sin(PI*u)*1.75,color(back,.69))
  const jaw=rock||cab?167:speed?129:rat?89:76
  line(u=>{
   const x=(rat?-467:-498)+jaw*u,y=rat?36+17*u:nose+u*(rock||cab?39:perch?27:11)-6*sin(PI*u)
   return [x,y,s*surface(x,y)]
  },u=>.75+sin(PI*u)*(rock||cab?3:1.8),color(mix(back,[13,19,22],.73)))
  // Only pectoral fins use the second channel range. Their leading edge
  // stays in the socket while the outer rays fan outward on the recovery.
  const base=gill+11,length=long?394:jack?281:rock?168:cab?215:wrasse?92:144
  const breadth=cab?86:rock?46:perch?32:long?21:25
  const reach=cab?128:rock?70:long?79:47,baseZ=surface(base,.19*height)
  m.grid(long?20:12,10,(u,v)=>{
   const chord=breadth*(.51+.78*sin(PI*u))*(1-u)**(long?.91:.45)
   const drop=long?-7:jack?-17:cab?31:rock?63:34
   return scale([base+length*u,height*.19+drop*u+chord*cos(turn*v),
    s*(baseZ*.75+reach*u**.6+chord*.22*sin(turn*v))])
  },(u,v)=>color(fin,1.09+.15*cos(24*cos(turn*v))-.23*u),10+form)
  if(cab||green||deep){
   // Branched cirri distinguish the scaleless cabezon. The splitnose
   // instead bears short rigid spines on its brow and a divided upper lip.
   const y0=ey-radius*.6,length=cab?65:deep?33:43
   for(let j=0;j<(cab?4:2);j++){
    const x0=eye+(j-1)*radius*.59
    line(u=>[x0+u*(j-1)*11+8*sin(4*u),y0-u*length*(.85+.15*cos(4*j)),s*z*.83],u=>8.5*(1-u)+.8,color(fin,1.16),6)
   }
   if(deep)dot([-487,nose-11,16*s],[11,13,10],color(side))
  }
  if(jack||orange){
   if(jack)dot([gill-14,-35,s*surface(gill-14,-35)],[14,12,4],'#132432')
   line(u=>{
    const x=-270+598*u,y=-(orange?47:29)*spot((x+148)/179)
    return [x,y,s*surface(x,y)]
   },u=>1.8+2*u,orange?'#ded9bf':'#d8dab5',24)
  }
 }
 if(!rat&&!cab){
  const x0=herring?-2:rock?-179:-222
  crest(x0,x0+61,1,u=>(rock?46:31)*(.53+.47*sin(PI*u)),69,0,5)
 }
}

// The last two forms use different propulsion. Tunas keep a stiff forebody,
// while the long tapering grenadier tail carries a travelling lateral wave.
const shoalsMotion=`
void moveShoals(inout vec3 p,inout vec3 n,inout vec3 color,float part,float t,float seed){
 float f=mod(part,10.);
 float rate=f<.5?6.1:f<1.5?5.2:f<2.5?1.84:f<3.5?2.48:f<4.5?7.4:f<5.5?5.8:2.9;
 float u=max(0.,p.x+(f>5.5?.27:.12));
 float pulse=t*rate+seed;
 float frequency=f>5.5?10.:f>4.5?4.5:6.8;
 float a=pulse-frequency*p.x;
 float power=f>5.5?.245:f>3.5?.19:f>1.5?.113:.24;
 float amp=.002+power*u*u;
 if(part>9.5){
  float stroke=sin(pulse*.67-5.*p.x);
  float tip=smoothstep(.015,.156,abs(p.z));
  float spread=f>4.5?.056:f>1.5?.31:.17;
  p.z*=1.+tip*spread*stroke;
  p.y+=tip*.012*cos(pulse*.67);
 }
 p.z+=amp*sin(a);
 n.x-=n.z*(2.*power*u*sin(a)-frequency*amp*cos(a));
 n=normalize(n);
}`
