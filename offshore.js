// Stations describe the upper and lower outlines and transverse radius in
// thousandths of total length. Preserve the caudal lobe in the shark's scale.
function buildOffshore(m,kind){
 const {sin,cos,PI,floor,round,min,max,sqrt,exp}=Math
 const tau=2*PI,id=['dolphin','thresher','bluefish','lantern','viper'].indexOf(kind)
 const dolphin=id===0,shark=id===1,rock=id===2,lamp=id===3,viper=id===4
 const profiles=[
  [[-500,22,28,1],[-496,16,34,14],[-477,12,39,30],[-463,6,44,36],[-453,-13,47,42],
   [-431,-37,52,49],[-389,-56,61,59],[-330,-66,71,66],[-265,-78,80,74],[-154,-85,86,79],
   [-40,-83,80,76],[47,-76,69,67],[145,-63,52,49],[241,-43,38,30],[336,-23,32,15],
   [393,-15,29,12],[423,-8,24,13],[446,1,17,8],[457,10,10,0]],
  [[-500,0,1,1],[-488,-12,9,16],[-461,-23,21,26],[-433,-32,31,31],[-397,-39,38,35],
   [-343,-43,41,38],[-274,-42,38,36],[-195,-36,32,29],[-116,-25,23,20],[-44,-15,15,13],
   [4,-13,12,9],[26,-11,5,5],[45,-9,-9,0]],
  [[-500,19,26,4],[-481,-15,59,27],[-436,-53,103,45],[-375,-99,128,67],[-300,-140,146,85],
   [-190,-170,159,95],[-80,-177,162,97],[42,-155,143,83],[166,-109,104,57],
   [256,-66,63,33],[324,-54,51,22],[370,-48,43,10],[389,-27,24,0]],
  [[-500,4,6,0],[-474,-47,58,30],[-417,-88,94,51],[-339,-103,111,63],[-220,-108,108,66],
   [-72,-96,91,54],[69,-74,68,40],[194,-47,41,28],[292,-27,26,19],[368,-20,19,10],[407,0,0,0]],
  [[-480,-35,-34,1],[-464,-47,-28,16],[-432,-62,-17,29],[-387,-68,5,34],[-346,-63,31,40],
   [-307,-59,57,43],[-239,-56,62,44],[-91,-49,48,38],[125,-37,33,29],[300,-23,22,19],
   [388,-13,13,10],[445,-9,9,6],[460,0,0,0]]
 ]
 const profile=profiles[id],density=[4,4,4,3,4][id]
 const scale=p=>p.map(n=>n*.001)
 const clamp01=x=>max(0,min(1,x))
 const tint=(a,b,t)=>a.map((c,i)=>c+(b[i]-c)*clamp01(t))
 const color=(a,k=1)=>'#'+a.map(v=>round(255*clamp01(k*v/255)).toString(16).padStart(2,'0')).join('')
 const bell=x=>exp(-x*x)
 function sample(points,u){
  const v=u*(points.length-1),i=min(points.length-2,floor(v)),t=v-i
  const a=points[max(0,i-1)],b=points[i],c=points[i+1],d=points[min(points.length-1,i+2)]
  return b.map((value,k)=>value+t*.5*((c[k]-a[k])+t*((2*a[k]-5*value+4*c[k]-d[k])+t*(3*(value-c[k])+d[k]-a[k]))))
 }
 const rows=Array.from({length:(profile.length-1)*density+1},(_,i)=>sample(profile,i/((profile.length-1)*density)))
 // Intersect the sampled flank, so seams and photophores remain attached
 // to the skin even along the steep slopes around the jaw and tail stock.
 function flank(x,y){
  let i=1
  while(i<rows.length-1&&rows[i][0]<x)i++
  const a=rows[i-1],b=rows[i]
  const [,top,bottom,w]=tint(a,b,(x-a[0])/(b[0]-a[0]))
  return w*sqrt(max(0,1-((2*y-bottom-top)/max(1,bottom-top))**2))
 }
 const black=[17,28,39],silver=[174,189,201],ivory=[242,242,230]
 function skin(x,y,h){
  if(dolphin){
   // The dark saddle separates two tapered flank fields. A second narrow
   // streak runs back from the forehead toward the dorsal fin.
   const forward=bell((x+219)*.0053),aft=bell((x-194)*.0062)
   let c=tint(black,silver,max(forward*bell((h+.03)*2.4),aft*bell((h+.32)*3.2))*2.16-.51)
   c=tint(c,[121,144,161],bell((h+.71+.11*sin(.009*x))*12)*bell((x+241)*.007)*1.25)
   c=tint(c,black,bell((y-(9+.17*(x+400)))*.125)*bell((x+371)*.008)*1.55)
   c=tint(c,ivory,(h-.44-.14*sin(.008*x)+.16*bell((x+310)*.008))*10)
   return color(tint(c,black,clamp01((x-260)*.006)*.66))
  }
  if(shark){
   let c=tint([33,57,89],[124,158,175],.87+.92*h)
   c=tint(c,ivory,8*(h-.16+.39*bell((x+341)*.018)-.18*bell((x+458)*.026)))
   return color(c)
  }
  const fleck=sin(.107*x+.158*y)*cos(.119*y-.2*x)
  if(rock){
   const speck=sin(.056*x+.006*y)*sin(.051*y+sin(x*.06))
   const bars=sin(x*.052+.068*y)
   const c=tint([28,47,78],[135,158,172],.79*(h+.6))
   return color(c,1+.16*fleck-.42*max(0,speck)*(1-h*.78)-.41*max(0,bars)*clamp01((-x-225)/128))
  }
  const c=tint([18,28,45],lamp?[105,132,152]:[111,156,171],1.23*(h+.78))
  return color(tint(c,[25,39,58],1.52*h),1+.12*fleck+.25*bell((h+.05)*8))
 }
 m.grid(rows.length-1,[48,32,28,18,24][id],(u,v)=>{
  const [x,top,bottom,r]=rows[round(u*(rows.length-1))]
  return scale([x,(bottom+top+(bottom-top)*cos(v*tau))*.5,r*sin(v*tau)])
 },(u,v)=>{
  const [x,top,bottom]=rows[round(u*(rows.length-1))],h=cos(tau*v)
  return skin(x,(bottom+top+(bottom-top)*h)*.5,h)
 },id)
 function dot(center,radii,c,channel=id,n=8,k=5){
  m.ball(scale(center),scale(radii),c,channel,n,k)
 }
 function line(path,r,c,n=12,sides=5){
  m.tube(n,sides,u=>scale(path(u)),u=>.001*r(u),c,id)
 }
 // Sweep a closed hydrofoil from root to tip. The two x contours can
 // curve independently, giving each fin a distinct trailing edge.
 function foil(points,paint,s=0,N=12,K=10){
  const sections=Array.from({length:N+1},(_,i)=>sample(points,i/N))
  m.grid(N,K,(u,v)=>{
   const [y,a,b,z=0,r]=sections[round(u*N)]
   const x=min(500,.5*(a+b+(b-a)*cos(tau*v))),p=(r??.072*(b-a))*sin(tau*v)
   return scale(s?[x,y+p,s*z]:[x,y,p])
  },(u,v)=>{
   const chord=.5+.5*cos(tau*v)
   return color(typeof paint==='function'?paint(u,chord):paint,.92+.11*chord+.04*sin(36*chord))
  },id)
 }
 const slate=[55,78,103],fin=[43,63,83]
 if(dolphin){
  foil([[-64,-116,101],[-82,-85,61],[-118,-62,25],[-164,-10,29],[-192,36,50],[-194,53,53]],
    (u,q)=>tint(black,silver,(q-.27+.12*sin(PI*u))*9),0,24,18)
  for(const s of [-1,1]){
   foil([[7,352,455,0,14],[10,383,470,44,13],[14,403,461,96,10],
    [21,436,469,136,6],[34,479,494,172,3],[37,500,500,177,0]],black,s,20,14)
   foil([[30,-307,-213,38,14],[55,-281,-194,78,12],[97,-235,-180,109,10],
    [129,-182,-155,133,6],[142,-139,-139,144,0]],(u,q)=>tint(black,silver,(q-.29)*2.4-.69*u),s,20,14)
  }
  dot([-344,-64,0],[5,2,12],'#111f29')
 }else if(shark){
  // Long upper lobe, distinct lower lobe and small second dorsal.
  foil([[10,-12,63],[-9,6,100],[-42,61,149],[-84,145,235],[-113,234,306],
   [-144,366,430],[-156,426,455],[-162,460,488],[-174,500,500]],(u,q)=>tint(slate,[122,156,176],q*.72),0,36)
  foil([[-5,3,54],[16,15,48],[46,46,56],[52,62,62]],slate)
  foil([[-30,-303,-172],[-46,-289,-196],[-74,-258,-211],[-107,-219,-217],[-109,-214,-214]],slate)
  foil([[-11,-65,-23],[-19,-56,-33],[-30,-41,-41]],slate,0,7)
  foil([[8,-53,-19],[24,-36,-36]],slate,0,6)
  for(const s of [-1,1]){
   foil([[5,-368,-300,21,7],[13,-359,-306,46,6],[30,-340,-307,92,5],
    [41,-307,-290,143,3],[43,-270,-270,163,0]],(u,q)=>tint(fin,silver,.57*q),s,17)
   foil([[19,-180,-108,9,6],[35,-158,-118,23,4],[45,-119,-119,39,0]],silver,s)
  }
 }else{
  if(rock){
   foil([[-97,500,500],[-80,413,500],[-58,356,488],[0,294,477],[58,356,487],[94,500,500]],slate,0,16,14)
   foil([[-47,-275,283],[-133,-224,241],[-168,-194,184],[-196,-149,118],[-209,-98,44],[-216,11,11]],slate)
   for(let i=0;i<12;i++){
    const x=-244+i*29,y=-138-37*sin(i*.24)
    line(u=>[x+38*u,y-66*u+16*u*u,0],u=>5*(1-u)+.75,'#4d7185',4)
   }
   foil([[-72,87,270],[-144,121,254],[-166,145,223],[-180,188,188]],slate)
   foil([[74,40,227],[140,115,220],[184,191,230],[192,219,219]],slate)
  }else if(lamp){
   foil([[-116,500,500],[-83,415,485],[-30,327,436],[0,316,407],[30,327,436],[83,415,485],[116,500,500]],fin)
   foil([[-53,-138,72],[-103,-93,13],[-164,-48,-42],[-171,-37,-37]],slate)
   foil([[-25,207,298],[-59,251,251]],slate,0,5)
   foil([[24,4,242],[69,59,140],[104,91,91]],slate)
  }else{
   foil([[-52,500,500],[-25,442,488],[0,404,464],[25,442,488],[52,500,500]],slate)
   foil([[-45,-292,-196],[-89,-305,-249],[-100,-278,-278]],fin)
   foil([[14,323,394],[43,391,391]],fin,0,5)
   line(u=>[-271-135*sin(PI*u*.56),-77-162*u+34*u*u,0],u=>3.2-2.36*u,'#60788c')
  }
  for(const s of [-1,1]){
   const x=rock?-211:lamp?-201:-295,z=flank(x,18)
   const w=rock?1:lamp?.63:.43
   foil([[23,x-6,x+57*w,z*.8,11*w],[41,x+15*w,x+129*w,z+11*w,9*w],
    [39+37*w,x+88*w,x+174*w,z+37*w,6*w],[45+47*w,x+146*w,x+146*w,z+40*w,0]],(u,q)=>tint(slate,silver,.47*q),s,10,8)
   if(!viper)foil([[rock?118:85,-196,-110,z*.41,10],[rock?203:146,-80,-80,z*.83,0]],fin,s,6,6)
  }
 }
 const [ex,ey,r]=[[-394,9,6],[-445,-6,7],[-387,-30,36],[-380,-22,62],[-402,-31,26]][id]
 for(const s of [-1,1]){
  const z=flank(ex,ey),detail=dolphin||rock||viper?12:9
  const iris=shark||rock?'#b6a57b':dolphin?'#625955':'#7d9dad'
  dot([ex,ey,z*s],[r*1.21,r*1.09,r*.39],'#111e28',id,detail,7)
  dot([ex,ey,(z+.19*r)*s],[r,r,.38*r],iris,id,detail,7)
  dot([ex-r*.07,ey,(z+.35*r)*s],[r*.77,r*.77,r*.32],'#03111b',id,detail,7)
  dot([ex-r*.34,ey-r*.32,(z+.62*r)*s],[r*.137,r*.127,.076*r],'#daeeee',id,7,4)
  if(!dolphin){
   const g=shark?-402:rock?-239:lamp?-255:-325
   for(let i=0;i<(shark?5:1);i++){
    line(u=>{
     const x=g+i*8-(shark?5:26)*(1-sin(PI*u))
     const y=(u-.46)*(shark?39:rock?172:lamp?122:64)
     return [x,y,s*(flank(x,y)+.5)]
    },u=>.4+(shark?1.1:2.3)*sin(PI*u),'#233443',10)
   }
  }
  if(!viper){
   const [a,b,start,tilt]=[[-499,-402,24,-9],[-474,-440,8,11],[-498,-369,23,35],[-495,-305,8,48]][id]
   line(u=>{
    const x=a+u*(b-a),y=start+u*tilt+(dolphin?4:-4)*sin(PI*u)
    return [x,y,s*flank(x,y)]
   },u=>.49+(dolphin||shark?1.25:3.4)*sin(PI*u),'#091621',15)
  }else{
   // The two lower front teeth extend past eye level. The smaller
   // interlocking teeth sit on opposite sides of the partly open jaws.
   const lower=u=>[-491+187*u,41+12*u+6*sin(PI*u)-30*u**6,s*(6+22*sin(u*PI*.71))]
   dot(lower(0),[9,9,10],'#586e83')
   line(lower,u=>9+8*u,'#586e83',14,8)
   for(let j=0;j<8;j++){
    const u=.06+.10*j,[x,y,w]=lower(u)
    const len=j?56-34*u:102
    line(v=>[x+v*(12+10*v),y-len*v,w+6*s*v],v=>(j?3.2:4.7)*(1-v)+.16,'#dfedeb',5,5)
    const a=-469+128*u,b=-37+51*u
    line(v=>[a+14*v,b+v*(54-30*u),s*(12+17*u+5*v)],v=>3.7*(1-v)+.16,'#bfdce0',4,5)
   }
  }
  if(viper||lamp){
   const n=viper?30:13
   for(let i=0;i<n;i++){
    const u=i/(n-1),x=-266+605*u
    const y=lamp?81-67*u-8*sin(i*.79):44-33*u+4*sin(PI*u)
    const size=lamp?7.5:3.2
    dot([x,y,s*flank(x,y)],[size,size*.87,size*.76],'#80dee8',id+10,6,4)
   }
  }
 }
}

const offshoreMotion=`
void moveOffshore(inout vec3 p,inout vec3 n,inout vec3 color,float part,float t,float seed){
 float k=mod(part,10.);
 float x=p.x;
 if(k<.5){
  // Cetaceans propel themselves with a vertical beat of the flukes.
  float f=t*3.6+seed;
  float u=max(0.,x+.17),phase=f-5.3*x;
  float wave=sin(phase),amp=.29*u*u;
  p.y+=amp*wave+.009*sin(f+1.)*x;
  n.x-=n.y*(.58*u*wave-5.3*amp*cos(phase)+.009*sin(f+1.));
  p.x-=.031*u*wave*wave;
  float bank=.15*sin(.56*f)*smoothstep(.16,.43,x);
  mat2 turn=mat2(cos(bank),sin(bank),-sin(bank),cos(bank));
  p.yz=turn*p.yz;
  n.yz=turn*n.yz;
 }else{
  // Propagate the lateral wave along the shark's entire caudal lobe.
  float u=max(0.,x+(k<1.5?.37:.15));
  float rate=k<1.5?3.1:k<2.5?4.6:k<3.5?9.2:2.8;
  float phase=t*rate+seed-x*(k>3.5?9.:6.);
  float bend=k<1.5?.24:k<2.5?.125:.21;
  float amp=.003+bend*u*u;
  p.z+=amp*sin(phase);
  n.x-=n.z*(2.*bend*u*sin(phase)-(k>3.5?9.:6.)*amp*cos(phase));
 }
 n=normalize(n);
}`
