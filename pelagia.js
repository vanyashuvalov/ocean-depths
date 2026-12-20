// Family 12. Local units are total body length for swimmers and barrel
// salps, bell width for jellies, and body diameter for the sea gooseberry.
function buildPelagia(m,kind){
 const {sin,cos,PI,min,max,round,abs,pow,sqrt,floor}=Math,T=PI*2
 const index=['seaotter','dalls','elephant','white','sevengill','dogfish','horn','angel','electric','bigskate',
  'silky','atolla','salp','girdle','solmissus','gooseberry'].indexOf(kind)
 const ink='#0b1822',ivory='#f6ecd6'
 const tone=(c,b)=>'#'+c.map(a=>round(min(255,max(0,a*b))).toString(16).padStart(2,'0')).join('')
 const oval=(p,r,c,nu=10,nv=7)=>m.ball(p,r,c,index,nu,nv)
 const wire=(steps,curve,width,c,channel=index,sides=6)=>m.tube(steps,sides,curve,width,c,channel)
 // Cubic stations follow anatomical landmarks, with denser sampling around
 // the muzzle, peduncle and caudal notch than the trunk.
 function interpolate(rows,u){
  const t=min(rows.length-1.000001,u*(rows.length-1)),i=floor(t),k=t-i
  return rows[i].map((b,j)=>{
   const a=rows[max(0,i-1)][j],c=rows[i+1][j],d=rows[min(rows.length-1,i+2)][j]
   return b+.5*k*(c-a+k*(2*a-5*b+4*c-d+k*(3*b-3*c+d-a)))
  })
 }
 // A swept foil has independent leading and trailing edges. Ridge lines
 // are shared by the two faces, including at the tips of the flukes.
 function foil(base,tip,chord,sweep,thickness,shade){
  const vertical=abs(tip[1]-base[1])>abs(tip[2]-base[2])
  m.grid(17,12,(u,v)=>{
   const a=T*v,k=sin(PI*u),b=pow(max(0,1-u),.54)
   const x=base[0]*(1-u)+tip[0]*u+.5*chord*b*cos(a)+sweep*k*(.62-.38*cos(a))
   const y=base[1]*(1-u)+tip[1]*u,z=base[2]*(1-u)+tip[2]*u
   const h=thickness*b*sin(a)
   return [x,y+(vertical?0:h),z+(vertical?h:0)]
  },shade,index)
 }
 function eye(x,y,z,s,r,iris){
  oval([x,y,z],[r*1.24,r*1.04,.65*r],ink)
  oval([x,y,z+s*r*.34],[r*.92,r*.87,r*.48],iris)
  oval([x-r*.12,y,z+s*r*.64],[.59*r,.69*r,.27*r],'#030815')
  oval([x-.39*r,y-.35*r,z+s*.89*r],[r*.22,r*.18,r*.09],'#efffff',6,4)
 }
 if(index<=6){
  const otter=index===0,dall=index===1,seal=index===2,white=index===3,seven=index===4,dog=index===5,horn=index===6
  // x, lateral centreline y, half-height and half-width in thousandths.
  const rows=[
   [[-486,-47,2,6],[-462,-47,42,42],[-412,-61,71,73],[-354,-51,68,68],[-312,-18,60,56],[-218,-4,93,81],[-108,2,112,95],[45,4,102,88],[124,9,92,79],[202,14,51,47],[286,24,32,27],[396,27,19,20],[500,16,0,0]],
   [[-500,19,1,3],[-467,6,44,45],[-423,-1,79,66],[-367,0,98,92],[-262,2,121,105],[-134,3,128,111],[27,5,110,91],[204,12,70,53],[312,15,41,33],[387,13,26,22],[436,8,4,6]],
   [[-498,11,4,5],[-471,2,39,35],[-429,-13,65,63],[-385,-8,67,69],[-276,0,86,72],[-131,1,108,95],[39,6,119,98],[149,9,105,88],[235,7,80,63],[348,11,43,36],[388,12,7,10]],
   [[-500,6,1,2],[-459,1,28,31],[-403,-6,55,57],[-343,-8,81,74],[-255,-7,106,99],[-142,0,124,114],[14,2,116,108],[137,6,83,75],[238,8,44,41],[307,4,27,23],[362,-6,3,4]],
   [[-500,11,2,6],[-487,8,25,51],[-448,4,48,74],[-357,2,69,83],[-227,2,78,86],[-81,4,73,66],[53,4,61,54],[171,5,44,38],[273,5,26,24],[325,2,1,2]],
   [[-500,6,2,2],[-464,6,22,27],[-415,0,38,41],[-354,-1,54,57],[-242,3,69,62],[-105,2,72,63],[51,3,58,54],[210,5,37,37],[304,6,21,22],[370,-1,3,4]],
   [[-500,10,17,41],[-480,-2,53,64],[-430,-19,91,94],[-380,-15,101,99],[-312,-7,96,86],[-144,11,94,89],[-11,19,77,68],[142,24,49,49],[245,17,29,32],[311,7,5,5]]
  ][index]
  function point(u,a,shift=0){
   const [x,y,h,w]=interpolate(rows,u)
   return [x*.001,(y+(h+shift)*cos(a))*.001,(w+shift)*sin(a)*.001]
  }
  const back=[[98,65,46],[37,45,60],[141,123,112],[100,114,126],[151,138,108],[105,128,146],[170,132,86]][index]
  const belly=[221,224,211]
  const fur=(x,y,z)=>sin(x*207+cos(167*z))*sin(335*y+540*z)
  m.grid(64,32,(u,v)=>point(u,T*v),(u,v)=>{
   const [x,y,z]=point(u,T*v),k=cos(T*v)
   const patch=sin(x*111+sin(y*83))*cos(y*133+cos(x*112))
   if(otter)return tone(x<-.349?[202,170,128]:back,1+.12*fur(x,y,z)+.06*patch)
   if(seal)return tone(back,1+.06*fur(x,y,z)+.16*patch+.13*k)
   if(dall)return tone(x>-.18+.07*k&&x<.283-.19*k&&y>-.006+1.38*(x-.049)**2?belly:back,.92+.08*k)
   const flank=k>.37+.056*sin(104*x)+.06*cos(y*59)
   const spot=patch>(horn?.51:seven?.76:.82)&&abs(k)<.83
   if(spot&&(seven||horn))return '#433d35'
   if(dog&&spot&&k<0)return ivory
   return tone(flank?belly:back,.93+.08*k+.044*fur(x,y,z)+.05*patch)
  },index)
  const [e,a,r]=[[.126,1.94,.012],[.291,1.62,.008],[.192,1.74,.016],[.208,1.76,.009],[.192,1.74,.01],[.213,1.7,.012],[.237,2.14,.021]][index]
  for(const s of [-1,1]){
   const [x,y,z]=point(e,a*s,1)
   // A pale orbital ring separates dark mammal eyes from the cheek.
   if(otter||seal)oval([x,y,z],[.019,.016,.006],otter?'#dfc095':'#a99379')
   eye(x,y,z,s,r,otter||seal?'#855439':dog?'#86b897':'#575548')
   if(otter||seal){
    const f=otter?.96:.59,step=otter?-.053:.018
    oval([-.462,step+.013,s*.024*f],[.034,.026*f,.031*f],otter?'#f2dfba':'#b09884')
    for(let j=0;j<7;j++){
     const angle=j*.45-1.1
     wire(6,t=>[-.471+.044*t*t,step+f*(.006+.004*j+.045*t*sin(angle)),s*f*(.043+.094*t*cos(.63*angle))],t=>f*(.0011-.00094*t),ivory,index,4)
    }
    if(otter){
     // The pale guard hairs merge into the dark undercoat at the neck.
     for(let i=0;i<15;i++){
      const a=s*(.33+i*.172)
      wire(5,t=>point(.244-.038*sin(i*7)+.083*t,a+.042*t,2-.7*t),
       t=>.0027*(1.-t),'#b69a75',index,4)
     }
     oval([-.363,-.088,.062*s],[.021,.024,.013],'#85664d')
     oval([-.367,-.087,.071*s],[.012,.014,.006],'#4d3224')
     wire(10,t=>[-.251+.073*sin(t*2.75),.018+.102*t,s*(.068+.031*sin(t*PI)-.03*t)],t=>.033-.009*t,'#634331',index,10)
     oval([-.228,.12,s*.048],[.047,.026,.033],'#382828')
    }else foil([-.218,.051,.058*s],[-.037,.121,.15*s],.115,-.008,.019,'#836d5b')
    const x0=otter?.105:.323,size=otter?.216:.173
    for(let j=0;j<5;j++){
     const z0=.034+(otter?.018:.014)*j
     wire(9,t=>[x0+size*t*(.92+.075*sin(.8*j)),.024+(.042+.01*j)*sin(2.18*t),s*z0*(.66+.75*t)],t=>(otter?.034:.027)*(1-.54*t),otter?'#57362a':'#705d55',index,8)
    }
    continue
   }
   wire(20,t=>point(.055+t*(e+.047),s*(.22+1.01*sqrt(t)),1.6),t=>.0008+.0016*sin(t*PI),ink)
   if(dall){
    wire(8,t=>point(.26+.18*t,s*(2.45+.51*t),1),t=>.007*sin(PI*t),'#899ba5')
    foil([-.265,.079,s*.054],[-.134,.145,s*.149],.096,-.008,.011,'#1a2530')
    foil([.427,.012,0],[.49,.001,s*.193],.109,-.029,.012,(u,v)=>u>.73||cos(T*v)>.83?'#ebf0ea':'#212e40')
   }else{
    const gills=seven?7:5
    for(let j=0;j<gills;j++)wire(9,t=>point(e+.097+.018*j-.012*sin(PI*t),s*(.893+t*(white?1.12:.93)),1.3),t=>.0014+.0011*sin(t*PI),ink,index,4)
    if(horn){
     wire(10,t=>point(.124+.188*t,s*(2.25+.19*sin(PI*t)),1),t=>.018*sin(t*PI)+.002,'#926338')
     oval([-.495,.005,s*.027],[.01,.013,.012],'#69432c')
    }
    // A pale lateral line over the caudal peduncle catches overhead light.
    if(white||dog)wire(27,t=>point(.35+.5*t,s*(1.8-.16*t+.11*sin(t*7)),.5),t=>.0016*sin(t*PI),'#b7c1c0',index,4)
    const h=horn?.144:white?.225:dog?.135:.175
    foil([horn?-.265:-.236,white?.068:.045,.048*s],[-.058,h*.76,h*s],horn?.193:.129,white?.006:.021,.014,tone(back,.78))
    foil([.096,.042,s*.03],[.174,.077,s*.076],.092,.004,.009,tone(back,.84))
    if(white)foil([.268,.007,s*.01],[.36,.002,s*.034],.129,0,.005,'#727b82')
   }
  }
  if(dall)oval([-.262,-.119,0],[.018,.004,.009],ink)
  if(otter||seal){
   const y=otter?-.056:.016
   oval([-.485,y,0],[.015,.017,otter?.034:.021],otter?'#251d1a':'#695451')
   for(const s of [-1,1])oval([-.496,y-.001,s*.011],[.004,.005,.006],ink,7,5)
   wire(16,t=>[-.491+.025*(2*t-1)**2,y+.028+.004*cos(4*PI*t),.068*(t-.5)],.002,ink)
  }else{
   const x=seven?.128:horn?-.184:dog?-.142:-.041
   const y=seven?-.04:dog?-.049:horn?-.06:-.088
   foil([x,y,0],[x+(seven?.106:.077),dall?-.25:white?-.241:horn?-.193:seven?-.12:-.145,0],seven?.104:.135,.014,.014,dall?(u=>u>.55?'#f0f1e4':'#242a34'):tone(back,.8))
   if(!dall){
    const base=horn?.15:dog?.211:.259,top=horn?-.107:dog?-.094:-.07
    if(!seven)foil([base,-.024,0],[base+.065,top,0],white?.057:.089,.003,.008,tone(back,.86))
    if(!dog)foil([base,.029,0],[base+.041,.081,0],.064,.008,.008,tone(back,.85))
    if(dog||horn){
     for(const [a,b,h] of [[x,y,horn?-.161:-.117],[base,-.034,top+.01]])
      wire(9,t=>[a-.055+.071*t,b+(h-b)*t,0],t=>.007*(1-t),ivory)
    }
    // Different upper and lower caudal lobes distinguish the near-lunate
    // white shark tail from the long upper lobe of the sevengill.
    const root=white?.306:seven||horn?.254:.313
    foil([root,0,0],[.5,white?-.196:seven?-.074:horn?-.092:-.135,0],.093,white?-.034:-.013,.014,tone(back,.87))
    foil([root,.009,0],[white?.454:horn?.371:.4,white?.181:dog?.088:.062,0],.088,-.014,.012,tone(back,.81))
   }
  }
  return
 }
 if(index<10){
  const angel=index===7,skate=index===9
  // Half-planforms from nose to the aft edge of the pectoral discs.
  // The angel shark's separate pelvic wings leave a visible notch.
  const rows=angel?[[-.5,.038,.019],[-.46,.098,.049],[-.39,.107,.062],[-.33,.145,.059],[-.243,.262,.058],[-.158,.268,.055],[-.129,.218,.041],[-.117,.103,.034],[-.052,.16,.029],[.012,.152,.021],[.073,.071,.023]]:
   skate?[[-.5,.002,.009],[-.42,.082,.028],[-.335,.159,.043],[-.174,.381,.047],[-.128,.403,.039],[-.037,.249,.035],[.022,.145,.022],[.044,.04,.013]]:
   [[-.5,.01,.01],[-.483,.11,.031],[-.442,.181,.05],[-.36,.242,.063],[-.238,.272,.074],[-.108,.253,.073],[.021,.167,.06],[.068,.047,.034]]
  function wing(u,v){
   const [x,w,h]=interpolate(rows,u),a=v*T,z=w*sin(a)
   return [x,h*cos(a)*(.27+.73*Math.exp(-115*z*z))-.022*(z/.33)**2*sin(11*x),z]
  }
  const marble=(u,v)=>{
   const [x,y,z]=wing(u,v)
   const spot=sin(99*x+sin(230*z))*cos(185*z+sin(69*x))
   const drift=sin(42*z+sin(61*x))*cos(52*x)
   const stripe=sin(320*x+230*abs(z))
   if(cos(v*T)>.09)return '#dcd0ac'
   if(!angel&&!skate&&spot>.75)return '#27312d'
   return tone(angel?[172,146,105]:skate?[142,122,94]:[99,107,112],.98+spot*(angel?.32:.11)+drift*(angel?.32:.12)+stripe*.05)
  }
  m.grid(64,58,wing,marble,index)
  const tail=skate?.018:angel?.063:.049
  const shaft=t=>[.018+.482*t,.005+.018*t,0]
  wire(22,shaft,t=>tail*(1-.96*t),angel?'#af936c':skate?'#907659':'#5a6167',index,14)
  for(const s of [-1,1]){
   const x=angel?-.429:skate?-.364:-.396,r=angel?.01:.013
   oval([x,-.046,s*.041],[.03,.016,.019],'#7e705d')
   eye(x,-.059,s*.047,s,r,'#e1be70')
   oval([x+.043,-.052,s*.049],[.018,.006,.011],ink)
   if(skate){
    for(const [rad,y,c] of [[.039,-.021,'#574433'],[.034,-.024,'#d2a65d'],[.027,-.027,'#261f1e']])
     oval([-.193,y,s*.183],[rad,.004,rad*.92],c,18,7)
    foil([.029,.005,s*.034],[.118,.025,s*.076],.107,.013,.008,'#937b5f')
   }
   if(angel)wire(9,t=>[-.493-.007*sin(t*PI),.006+.016*t,.04*s+.024*s*t],t=>.004*(1-.96*t),'#bea579')
  }
  if(angel)wire(14,t=>[-.497+.013*(2*t-1)**2,.01+.005*sin(t*PI),.124*(t-.5)],.002,ink)
  const roots=skate?[.347,.398]:angel?[.213,.295]:[.123,.248]
  for(const x of roots){
   const h=skate?.039:angel?.079:.13
   foil([x,.014,0],[x+.62*h,-h,0],h*.92,.006,.009,'#725f4f')
  }
  if(!skate){
   foil([.409,.016,0],[.494,angel?-.05:-.077,0],.076,-.014,.009,'#776952')
   foil([.411,.02,0],[.469,angel?.12:.087,0],.081,.005,.009,'#716452')
  }
  return
 }
 const ring=(a,r,y)=>[cos(a)*r,y,sin(a)*r]
 const pearl='#b3f2ff'
 if(kind==='salp'){
  // The barrel has two siphons and a dark digestive nucleus. Oblique
  // muscle bands wrap the tunic, stopping short of the ventral opening.
  const point=(u,v,h=0)=>{
   const a=v*T,w=.055+.121*pow(max(0,sin(PI*u)),.62)+h
   return [u-.5,w*.88*cos(a)+.026*u*u,w*sin(a)]
  }
  m.grid(32,28,point,(u,v)=>tone([93,158,174],.94+.15*sin(T*v)+.09*cos(25*u)),index)
  for(let i=0;i<17;i++)wire(19,t=>point((i+.7)/18+.019*sin(t*T),.075+.85*t,.002),.0037,'#b0d9ce')
  for(const u of [0,1])wire(22,t=>point(u,t),.009,pearl)
  oval([.223,.086,0],[.124,.075,.151],'#b97c59')
  for(const s of [-1,1])wire(12,t=>[.238+.254*t,.077+.044*sin(2.7*t),s*(.091+.043*sin(5.1*t))],t=>.023*(1-t),'#bdddd8')
  return
 }
 if(kind==='girdle'){
  // A flattened ribbon, not a chain of disks. The wave propagates along
  // its length while the narrow ciliary edges catch the light.
  const edge=(u,s)=>{
   const x=u-.5,w=.031*pow(max(0,sin(PI*u)),.21)
   const a=sin(10*u)*1.06
   return [x,.051*sin(11*u)+w*cos(a)*s,.063*cos(10*u)+w*sin(a)*s]
  }
  m.grid(90,12,(u,v)=>{
   const p=edge(u,cos(T*v))
   p[2]+=.004*sin(T*v)
   return p
  },(u,v)=>tone([103,194,202],1+.18*sin(T*v)*sin(14*u)),index)
  for(const s of [-1,1])wire(106,t=>edge(t,s),.0018,t=>tone([120+82*sin(t*81),198+53*sin(t*44),209+39*cos(t*61)],1),21,5)
  oval(edge(.5,0),[.013,.018,.009],'#ea9c74')
  return
 }
 if(kind==='gooseberry'){
  oval([0,0,0],[.49,.562,.49],(u,v)=>tone([98,153,184],.99+.19*cos(u*T*8)),22,16)
  for(let j=0;j<8;j++)wire(19,t=>ring(j*T/8,.49*sin(PI*t),-.563*cos(PI*t)),.019,pearl,21.25,4)
  for(const s of [-1,1]){
   const path=t=>[s*(.357+.77*sin(t*2)+.35*t*sin(9*t)),.281+4.8*t,.55*sin(5*t+s)*t]
   wire(22,path,t=>.024-.016*t,'#cfebf8',index,4)
   for(let j=0;j<12;j++){
    const [x,y,z]=path(.05+.075*j)
    wire(3,t=>[x-s*.18*t,y+.25*t*t,z+.065*sin(t*4)],.008,'#80bfce',index,4)
   }
  }
  return
 }
 // Umbrella profiles, coronal ridges and direction of fishing tentacles
 // differ even when the animals are viewed in silhouette.
 const crown=kind==='atolla',silk=kind==='silky'
 const ribs=crown?22:silk?32:16
 const top=silk?-.61:crown?-.21:-.173
 function bell(u,v,extra=0){
  const a=u*T,q=v*PI*.5
  const height=top*cos(q)+.11*v*v+.025*cos(a*ribs)*v**6
  const r=.49*sin(q)+.011*sin(q)*cos(ribs*a)+extra
  return ring(a,r,height)
 }
 m.grid(ribs*4,16,bell,(u,v)=>{
  const c=crown?(v<.67?[219,43,38]:[139,36,39]):silk?[136,192,209]:[166,185,201]
  return tone(c,1+.13*cos(T*ribs*u)+.22*sin(v*19))
 },index)
 wire(ribs*3,t=>bell(t,1),.021,crown?'#ea473d':pearl,crown?20:index)
 if(crown){
  wire(70,t=>bell(t,.58,.008),.022,'#ff793c')
  wire(68,t=>bell(t,.71,.009),.016,'#afedfa',20)
  wire(46,t=>[.44+.74*t*sin(t*8),.098+4.83*t,.37*t*cos(t*12)],t=>.024-.019*t,'#ce5346')
 }
 oval([0,.084,0],[.203,silk?.24:.092,.202],crown?'#96272e':silk?'#f2b58d':'#f7d6a5',16,9)
 for(let i=0;i<ribs;i++){
  const a=T*i/ribs,sway=sin(4*i)
  if(i%(silk?4:2)===0)wire(15,t=>bell(i/ribs,t,.007),.009,crown?'#ff7339':pearl)
  wire(silk?17:12,t=>{
   const r=.49+(crown?.33:silk?.46:.272)*sin(t*(silk?4:2.7))+.075*t*sin(7*t+a)
   const y=.115+(crown?.57:silk?1.72:-.762)*t*(1+.28*sway)
   return ring(a+.14*t*sin(t*9+i),r,y)
  },t=>(silk?.014:.024)*(1-.91*t),crown?'#df5347':silk?'#caecff':'#e5c2b0',index,5)
 }
}

const pelagiaMotion=`
void movePelagia(inout vec3 p,inout vec3 n,inout vec3 color,float part,float t,float seed){
 float x=p.x,y=p.y;
 if(part<6.5){
  // The propulsive surface moves vertically in porpoises and sea otters,
  // laterally in sharks and in the paired hind flippers of true seals.
  bool vertical=part<1.5;
  float f=part<.5?4.25:part<1.5?5.1:part<2.5?3.42:part<3.5?2.8:part<4.5?2.19:part<5.5?4.1:1.78;
  float a=t*f+seed-6.4*x;
  float u=max(0.,x+.154);
  float k=part>5.5?.041:part<.5?.115:.265;
  float wave=k*u*u*sin(a);
  float grad=k*u*(2.*sin(a)-6.4*u*cos(a));
  if(vertical){
   p.y+=wave;
   n.x-=grad*n.y;
   if(part>.5){
    // Flukes pitch as one surface during each power stroke.
    float turn=.25*sin(f*t+seed)*smoothstep(.29,.45,x);
    mat2 bank=mat2(cos(turn),sin(turn),-sin(turn),cos(turn));
    p.yz=bank*p.yz;
    n.yz=bank*n.yz;
   }
  }else{
   p.z+=wave;
   n.x-=grad*n.z;
  }
  if(part<.5){
   // Forepaws fold in towards the chest on the recovery stroke.
   p.y+=.014*sin(t*3.4+seed+x)*smoothstep(.064,.122,y);
   p.z*=1.+.18*cos(t*4.25+seed)*smoothstep(.08,.28,x);
  }else if(part>5.5){
   p.z*=1.+.04*sin(t*2.4+seed)*(1.-smoothstep(-.27,-.16,x));
  }
 }else if(part<9.5){
  float fin=smoothstep(.064,.32,abs(p.z));
  float tail=smoothstep(.125,.51,x);
  float f=t*2.23+seed-7.3*x;
  p.z+=.042*tail*sin(f);
  p.y+=fin*(part<7.5?.013:.046)*sin(f)-.007*cos(f)*(1.-smoothstep(0.,.12,abs(p.z)));
  n.x-=.22*fin*cos(f);
 }else if(part==12.){
  // Muscle rings constrict sequentially from oral to atrial siphon.
  float pulse=1.-.14*pow(max(0.,sin(t*3.24+seed-2.9*x)),3.);
  p.yz*=pulse;
  p.x/=sqrt(pulse);
 }else if(part==13.||part==21.){
  float f=2.6*t+seed-10.*x;
  p.y+=.051*sin(f);
  p.z+=.044*cos(f);
  n.x+=.51*n.y*cos(f)-.44*n.z*sin(f);
  if(part==21.)color*=.85+.45*cos(vec3(0.,2.,4.)+vec3(37.*x-6.*t+seed));
 }else if(part==15.||part>21.1){
  float f=t*1.73+seed-2.2*y;
  p.x+=.12*max(0.,y-.51)*sin(f);
  if(part>21.1)color*=.8+.48*cos(vec3(0.,2.,4.)+vec3(18.*y-8.*t+seed));
 }else{
  // Solmissus holds its tentacles ahead of the bell. The other jellies
  // trail theirs behind, with the long Atolla filament lagging the pulse.
  float f=(part<10.5?4.15:part==14.?2.5:1.7)*t+seed;
  float pulse=pow(max(0.,sin(f-.87*y)),2.);
  float k=part<10.5?.21:.108;
  p.xz*=1.-pulse*k;
  p.y+=pulse*.069*(y-.42);
  p.x+=.097*max(0.,y-.13)*sin(f*.47-1.63*y);
  p.z+=.13*max(0.,y-.13)*cos(f*.37-y);
 }
 n=normalize(n);
}`
