// Local measurements match atlas.js. Part IDs travel with the vertices, so
// neighbouring tissues can have different motions without a second mesh pass.
function buildPelagic(m,kind){
 const {sin,cos,PI,sqrt,pow}=Math,tau=2*PI
 const ring=(a,r,y)=>[r*cos(a),y,r*sin(a)]
 if(kind==='nettle'){
  // A scalloped margin joins the outer bell to the concave subumbrella.
  function hood(u,v){
   const a=tau*u,h=v*PI/2,r=sin(h)*(.477+.012*cos(a*24)*v**5)
   return ring(a,r,.094-.423*cos(h)+.023*cos(24*a)*v**5)
  }
  m.grid(120,20,hood,(u,v)=>{
   const stripe=cos(16*tau*u+.32*sin(v*5))
   return v<.16?'#ffde97':v>.95?'#ffce80':stripe>.78?'#e87535':stripe<-.55?'#ffc475':'#ffa957'
  },1)
  m.grid(120,6,(u,v)=>{
   const [x,y,z]=hood(u,1)
   return [x*(1-v),y*(1-v)-.105*sin(PI*v),z*(1-v)]
  },'#d65c32',1)
  for(let j=0;j<24;j++){
   const a=tau*(j+.5)/24,L=2.12+1.01*(.5+.5*cos(7.3*j))
   m.tube(42,5,v=>{
    const angle=a+.24*v*sin(v*15+j*5)
    const r=.461-.19*v+v*.076*sin(j+v*28)
    return ring(angle,r,.075+L*v)
   },v=>.009-.005*v,j%3?'#ffb27c':'#f17b50',2)
  }
  // Oral arms are ruffled folded sheets, separate from the fishing threads.
  for(let j=0;j<4;j++){
   m.grid(100,8,(u,v)=>{
    const a=j*PI/2+u*7+sin(u*21+j)*.5
    const r=.107+.046*sin(15*u+j)+(.21-.10*u)*(v-.5)
    const fold=.04*sin(112*u+3*v+j)*(.2+v)
    const [x,y,z]=ring(a,r,.016+u*(2.14+.18*j))
    return [x+fold*sin(a),y+fold*.53,z-fold*cos(a)]
   },(u,v)=>v>.78?'#ffebcc':v<.36?'#ffae87':'#ffceb0',3)
  }
 }
 if(kind==='comb'){
  // The two oral lobes form an indentation at the lower end of the animal.
  function hull(u,v,offset=0){
   const a=tau*u,b=PI*v
   const r=sin(b)*(.376-.058*cos(b)+.014*cos(8*a))+offset
   const notch=.204*pow(v,6)+.117*cos(a)**2*pow(v,4)*sin(b)
   return [cos(a)*r,-.498*cos(b)+notch-.432*v**10,sin(a)*r*.83]
  }
  m.grid(64,36,(u,v)=>hull(u,v),(u,v)=>{
   const fade=.5+.5*cos(PI*(v*2-.1))
   const hue=[179+63*fade,28+58*fade,61+46*fade]
   return '#'+hue.map(c=>Math.round(c).toString(16).padStart(2,'0')).join('')
  },10)
  for(let j=0;j<8;j++){
   m.grid(6,88,(u,v)=>hull(j/8+(u-.5)*.014,.038+.875*v,.006+.003*sin(u*PI)),'#f5a796',11)
  }
 }
 if(kind==='siphon'){
  m.tube(24,8,u=>[0,-.47+u*.93,0],u=>.011-.005*u,'#ffa68c',20)
  m.ball([0,-.475,0],[.023,.025,.023],'#ffcc93',20)
  for(let i=0;i<9;i++){
   const s=i%2?1:-1,b=-.436+.046*i
   // Neck and opening follow the same bell as it contracts.
   m.grid(20,14,(u,v)=>{
    const r=.051*sin(v*2.37)
    return [s*(.014+.057*v)+cos(tau*u)*r,b+.076*v-.65*r*cos(tau*u)*s,sin(tau*u)*r]
   },(u,v)=>v>.91?'#ffb484':v<.29?'#ff8965':'#ea3b33',21)
   m.ball([s*.046,b+.039,0],[.022,.037,.022],'#ac2528',21)
  }
  for(let j=0;j<16;j++){
   const a=j*2.4,y=-.003+j*.03
   m.ball(ring(a,.022,y),[.025,.034,.026],j%2?'#fe5944':'#c72221',22)
   m.ball(ring(a,.046,y+.013),[.016,.023,.016],'#ff9159',22)
   m.tube(32,5,u=>ring(a+.12*sin(18*u+j),.025+.18*u,
    y+.024*sin(u*9+j)+u*.027),u=>.0038-.002*u,'#f89076',22)
  }
 }
 if(kind==='squid'){
  // Positive Y points toward the head. The two fins wrap the tapered apex.
  for(const s of [-1,1]){
   m.grid(22,16,(u,v)=>{
    const a=u*tau,r=sin(PI*v)
    return [s*(.027+.19*v+.117*cos(a)*r),-.486+.45*v,.032*sin(a)*r-.044]
   },(u,v)=>v<.2?'#ffa282':'#d44e46',31)
  }
  m.grid(48,34,(u,v)=>{
   const r=.229*sqrt(v)*(1.66-.88*v)
   return ring(tau*u,r,-.5+v)
  },(u,v)=>v>.96?'#ff9267':v<.18?'#f67058':'#d52d32',30)
  // Photophores follow the mantle, rather than a flat overlay.
  for(let i=0;i<94;i++){
   const v=.178+.77*i/94,r=.229*sqrt(v)*(1.66-.88*v)
   m.ball(ring(i*2.4,r,-.5+v),[.012,.015,.012],'#ffc79c',30,6,4)
  }
  // The broad head narrows into the brachial crown. A separate socket
  // on each flank surrounds its lens, with no painted catchlight.
  m.grid(48,32,(u,v)=>{
   const a=u*tau,w=sin(PI*v)**.55
   return [.184*w*cos(a),.386+.366*v,.155*w*sin(a)]
  },(u,v)=>sin(131*v+7*cos(u*tau*6))>.82?'#cd4738':'#bb302b',30)
  for(const s of [-1,1]){
   // Once the animal is tilted, the tubular left eye points above
   // the horizon. Its smaller right counterpart searches below.
   const big=s<0,r=big?.102:.054
   const dx=big?-.74:.82,dy=big?-.43:.39,dz=sqrt(1-dx*dx-dy*dy)
   const h=sqrt(dx*dx+dy*dy)
   const cx=s*(big?.126:.15),cy=big?.573:.605,cz=big?.071:.051
   m.grid(48,40,(u,v)=>{
    const a=u*tau
    const q=Math.min(1,v/.68),back=Math.max(0,(v-.68)/.32)
    const w=q*(1-.4*back)
    const axial=(big?1.08:.92)-.23*q*q-.88*back
    const f=w*cos(a),g=w*sin(a)
    return [cx+r*(axial*dx-f*dy/h-g*dx*dz/h),
     cy+r*(axial*dy+f*dx/h-g*dy*dz/h),
     cz+r*(axial*dz+g*h)]
   },(u,v)=>{
    if(v>.64)return v>.74?'#ad2928':'#d14130'
    if(v>.56)return '#571e22'
    if(v>.46)return big?'#a78d42':'#755943'
    if(!big)return '#101726'
    // The left lens filters downwelling light with yellow pigment.
    const light=.5+.39*sin(tau*u)*v+.1*cos(25*v)
    return v<.32?'#404525':light<.47?'#757633':'#97963d'
   },30)
  }
  for(let j=0;j<10;j++){
   const a=tau*j/10,long=j===0||j===5
   const L=long?.725:.355+.123*sin(j*4)
   m.tube(27,8,u=>ring(a+.39*u*sin(u*6+j),.09+u*(.118+.064*sin(u*7+j)),.657+u*L),
    u=>.004+.035*(1-u)**2+(long?.024*pow(sin(PI*u**6),2):0),j%2?'#de4035':'#ef654d',32)
  }
 }
}

const pelagicMotion=`
void movePelagic(inout vec3 p,inout vec3 n,inout vec3 color,float part,float t,float seed){
 float a=t+3.71*seed;
 float y=p.y;
 float angle=0.;
 if(part<5.){
  float beat=2.5*a;
  float pulse=.5+.5*sin(beat+.34*sin(beat));
  float u=max(0.,y-.07);
  float w=4.*u-1.25*a;
  float squeeze=1.-.12*pulse*exp(-u*4.);
  p.xz*=squeeze;
  p.y+=min(y-.074,0.)*pulse*.15;
  n.xz/=squeeze;
  p.x+=u*(.114*sin(w)+.042*sin(10.*u-a));
  p.z+=u*.103*cos(w*.8);
  n.y-=n.x*(.114*sin(w)+u*(.456*cos(w)+.42*cos(10.*u-a)))-n.z*.33*u*sin(w*.8);
  angle=.045*sin(.52*a);
 }else if(part<15.){
  p.xz*=1.+.027*sin(2.*a+y*4.);
  if(part>10.5){
   // Interference colours travel along the cilia under external light.
   float wave=y*18.-3.*a+atan(p.z,p.x);
   vec3 hue=.62+.38*cos(wave+vec3(0.,2.094,4.189));
   color=mix(vec3(.45,.11,.22),hue,.68+.32*cos(132.*y-8.*a));
  }
  angle=.24*sin(.61*a);
 }else if(part<25.){
  float u=y+.5;
  if(part<21.5)p.xz*=1.+.093*sin(5.*a-y*18.);
  p.x+=.083*u*sin(6.*u-a*.9);
  n.y-=n.x*.498*u*cos(6.*u-a*.9);
  angle=.23*sin(a*.54);
 }else{
  if(part<30.5){
   p.xz*=1.+.031*sin(3.*a)*smoothstep(.5,.9,.94-y);
  }else if(part<31.5){
   p.z+=max(0.,abs(p.x)-.07)*.6*sin(4.*a+y*6.);
   n.x-=n.z*sign(p.x)*.6*sin(4.*a+y*6.);
  }else{
   float u=max(0.,y-.66);
   p.x+=u*.15*sin(8.*u-a*1.8);
   p.z+=u*.09*cos(11.*u-a*2.);
  }
  angle=.69+.16*sin(1.7*a);
 }
 mat2 turn=mat2(cos(angle),sin(angle),-sin(angle),cos(angle));
 p.xy=turn*p.xy;
 n.xy=turn*n.xy;
}
`
