// Near-bottom swimmers face -x. Grounded animals rest at y=0. Each
// model uses one draw call, including the soft appendages and tube colony.
function buildTrench(m,kind){
 const {PI,sin,cos,sqrt,max,min}=Math,T=PI*2
 const tube=(path,r,c,id,k=10,s=6)=>m.tube(k,s,path,r,c,id)
 const pearl='#e6e2da',ice='#99b6cb'
 if(kind==='marianaFish'||kind==='hadalFish'){
  const young=kind==='hadalFish',h=young?.132:.116
  // The mantle of loose skin tapers into a narrow muscular tail. A
  // continuous dorsoventral fin fold extends around the very end.
  function section(x){
   const u=x+.5
   return h*sqrt(max(0,1-(2*u-1)**2))*(.084+2.16*(1-u)**(young?2.7:2))
  }
  const spine=x=>.016*sin(7*x)+.018+.026*sin(11*x+.5)*max(x,0)
  m.grid(44,28,(u,v)=>{
   const x=-.484*cos(PI*u)-.016,r=section(x),a=T*v
   return [x,spine(x)+r*cos(a),r*(.88-.55*u)*sin(a)]
  },(u,v)=>cos(v*T)>.19?'#eedbd6':u<.46?(young?'#c3cdd4':'#e6bcb1'):'#e9d5cb',0)
  for(const s of [-1,1]){
   m.grid(35,10,(u,v)=>{
    const a=T*v,x=-.184+.683*u,r=section(x),w=sin(PI*u)
    const outer=.042*w+.001+.019*sin(PI*u*u)
    return [x,spine(x)+s*(.69*r+(outer+.23*r)*(.5+.5*cos(a))),.004*sin(a)]
   },(u,v)=>cos(37*u*PI)>.3?'#e4c6ba':'#c5b9bf',0)
   const eye=[-.412,spine(-.412)-.031,s*section(-.412)*.74]
   const radius=young?.018:.012
   m.ball(eye,[radius*1.2,radius*1.16,radius*.7],'#968383',0)
   m.ball([eye[0],eye[1],eye[2]+s*radius*.37],[radius,radius,.58*radius],'#251c27',0)
   m.ball([eye[0]-.004,eye[1]-.003,eye[2]+s*radius*.91],[.003,.003,.002],pearl,0,7,4)
   tube(u=>{
    const x=-.491+.081*u
    return [x,.031+.012*sin(PI*u),s*section(x)*(.69+.055*u)]
   },.0032,'#986f6d',0)
   // A broad, almost circular pectoral with radial folds.
   m.grid(19,22,(u,v)=>{
    const a=T*v,b=sin(PI*u),x=-.302+.225*u+.044*b*cos(a)
    return [x,.049+b*.095*cos(a)+.073*u,s*(.081+.099*u+b*.012*sin(a))]
   },(u,v)=>cos(v*T*9)>.25?'#efd7c6':'#cfaca8',1)
  }
  return
 }
 if(kind==='alicella'||kind==='hirondellea'||kind==='princaxelia'){
  const large=kind==='alicella',pred=kind==='princaxelia'
  const shell=large?'#dfa475':pred?'#e1ccb5':'#d7b2ac'
  const edge=large?'#eba97f':pred?'#d0ada6':'#ede2d6'
  // A row of overlapping tergites follows a curved, laterally compressed
  // abdomen. Swimming paddles sit behind the seven pairs of walking legs.
  const curve=x=>x*x*(pred?.4:large?.67:.93)-.044
  for(let i=0;i<13;i++){
   const x=-.437+i*.068
   const r=(.052+(large?.089:pred?.055:.068)*sin((.12+.88*(i+1)/14)*PI))
   m.grid(10,14,(u,v)=>{
    const a=T*v,k=sin(u*PI)**.57
    const dx=(.063+(i===0?.011:0))*cos(PI*u)-.019*k*cos(a)
    return [x+dx,curve(x+dx)+k*r*cos(a),.64*k*r*sin(a)]
   },(u,v)=>u<.26?pearl:cos(v*T)<-.65?shell:edge,2)
  }
  for(const s of [-1,1]){
   for(let j=0;j<2;j++){
    tube(u=>[-.469-(j?.163:pred?.43:large?.27:.19)*u+.046*sin(PI*u),.072+u*(j?.166:.061)+.023*sin(5*u+j),s*(.028+.121*u)],
     u=>.01-.0085*u,edge,2,16)
    tube(u=>[.325+.164*u,curve(.34)+.066*u+.031*j*u,s*(.012+j*.033+.049*u)],u=>.021*(1-.95*u),edge,2)
   }
   for(let i=0;i<7;i++){
    const x=-.394+i*.069,dir=i<4?-1:1,d=i<2&&pred?.158:.107
    // A folded limb follows three segments and a curved distal claw.
    const knee=x-dir*(pred?.042:.073)
    const y=curve(x)+(large?.084:.057)
    tube(u=>{
     const first=min(1,2*u),last=max(0,2*u-1)
     return [x+(knee-x)*first+dir*d*last+dir*.029*last**4,
       y+.083*first+.096*last-.021*last**4,s*(.038+.061*first+.038*last)]
    },u=>(.018+.009*sin(PI*u*2))*(1-.83*u),shell,3,10)
    if(i<2)m.ball([knee+dir*d*.58,y+.138,s*.121],[.039,.022,.017],edge,3,9,6)
   }
   for(let i=0;i<3;i++){
    const x=.104+.062*i
    tube(u=>[x+.131*u,curve(x)+.049+.114*sin(u*1.86),s*(.038+.042*u)],
     u=>.009+.014*sin(PI*u),pearl,3)
   }
  }
  return
 }
 if(kind==='trenchAnemone'){
  const stalk=u=>[-.126*u*u,-.855*u,.029*sin(PI*u)]
  tube(stalk,u=>.016+.019*(1-u)**3,'#b8d6d3',4,22,14)
  m.ball([-.126,-.863,0],[.073,.046,.073],'#c8e4e3',4,22,13)
  for(let i=0;i<40;i++){
   const a=i*T/40,h=.067+.036*sin(6.2*i)+.019*cos(7*i)
   tube(u=>{
    const r=.054+.044*u+.032*sin(4*u+i)*u
    return [-.126+r*cos(a),-.875-h*u+.028*sin(a*7)*u,r*sin(a)]
   },u=>.0049-.0038*u,i%2?pearl:ice,4,12,5)
  }
  return
 }
 if(kind==='seepWorm'){
  // Scale one clump by its tallest tube. Each tube is about 1 mm wide.
  for(let i=0;i<38;i++){
   const a=i*2.39996,r=.44*sqrt(i/38),h=.71+.24*cos(i*13)
   const stem=u=>[r*cos(a)+.142*sin(2*u+i)*u,-h*u,r*sin(a)+.141*sin(i*2+u*3)*u]
   tube(stem,.0027,i%3?'#904f52':'#ab7775',4,10,4)
   if(i%3===0)for(let j=0;j<4;j++){
    const [x,y,z]=stem(1)
    tube(u=>[x+.033*cos(j*1.56)*u,y-.055*u,z+.033*sin(j*1.56)*u],u=>.0027-.0018*u,'#dd4e45',4,6,4)
   }
  }
  return
 }
 if(kind==='trenchCucumber'||kind==='elpidia'){
  const small=kind==='elpidia',r=small?.145:.116
  const flesh=small?'#e9b2a0':'#b2cbce'
  m.grid(31,22,(u,v)=>{
   const a=T*v,k=sin(PI*u)**.64
   return [-.494*cos(PI*u),-.19+r*cos(a)*k,(small?.163:.252)*k*sin(a)*(small?1:1+.065*sin(42*u))]
  },(u,v)=>sin(v*T*7+17*u)>.84?pearl:flesh,5)
  for(const s of [-1,1]){
   const feet=small?4:6
   for(let i=0;i<feet;i++){
    const x=-.34+.68*i/(feet-1)
    tube(u=>[x+.074*u*u,-.159+.131*u,s*(.094+(small?.115:.173)*sin(1.91*u))],u=>.04-.016*u,flesh,5)
   }
   for(let i=0;i<(small?3:2);i++){
    const x=-.324+i*.259
    tube(u=>[x-(small?.059:.147)*u*u,-.231-(small?.099:.157)*u+.03*i*u,s*(.097+.058*sin(3*u))],u=>.043-.039*u,small?pearl:ice,5)
   }
  }
  for(let i=0;i<10;i++){
   const a=i*T/10
   tube(u=>[-.401+.057*u*cos(a)-.046*u,-.131+.114*u,.104*sin(a)*u],u=>.016+.009*u,pearl,5,7)
  }
  return
 }
 if(kind==='trenchWorm'){
  // Segment constrictions and short bundles of pale bristles follow
  // the same travelling wave to keep the appendages attached.
  const arc=x=>.089*sin(6*x)
  m.grid(60,18,(u,v)=>{
   const x=-.5*cos(PI*u),a=T*v,r=.115*(.87+.13*cos(27*u*PI))*sqrt(sin(PI*u))
   return [x,-.103+r*.83*cos(a),arc(x)+r*sin(a)]
  },(u,v)=>u>.65?ice:'#ede3d4',6)
  for(const s of [-1,1])for(let i=0;i<14;i++){
   const x=-.43+.064*i,r=.088+.134*sin(i*2.47)**2
   for(let j=0;j<3;j++)tube(u=>[x+.081*u*u-.038*j*u,-.091+.083*u-.031*j*u,arc(x)+s*(.041+r*u)],u=>.013-.011*u,j?pearl:ice,6,6,4)
  }
  return
 }
 throw Error('Missing trench model '+kind)
}

const trenchMotion=`
void moveTrench(inout vec3 p,inout vec3 n,inout vec3 col,float channel,float time,float phase){
 float x=p.x,y=p.y,z=p.z;
 if(channel<1.5){
  float a=3.9*time+phase-8.4*x,u=max(0.,x+.167);
  p.z+=.256*u*u*sin(a);
  n.x-=.256*u*n.z*(2.*sin(a)-8.4*u*cos(a));
  if(channel==1.)p.y+=.061*sin(a+5.*x)*smoothstep(.078,.18,abs(z));
 }else if(channel<3.5){
  float a=phase+time*8.+18.*x;
  p.y+=.047*smoothstep(.21,.49,x)*sin(a*.61);
  p.z+=.093*smoothstep(.47,.72,-x)*sin(a*.53);
  if(channel==3.)p.x+=.04*sin(a)*smoothstep(.068,.21,y);
 }else if(channel==4.){
  p.x+=.046*y*y*sin(time*.71+phase+2.2*z);
  p.z+=.024*y*y*cos(time*.57+phase+1.8*x);
 }else if(channel==5.){
  float a=2.7*time+phase+13.*x+5.*z;
  float stepSize=1.-smoothstep(.02,.157,-y);
  p.x+=.041*stepSize*cos(a);
  p.y-=.022*stepSize*max(0.,sin(a));
  p.z+=.032*smoothstep(.25,.43,-y)*sin(a*.48);
 }else{
  float a=2.5*time+phase-9.*x;
  p.z+=.07*sin(a);
  n.x+=.63*n.z*cos(a);
  p.x+=.024*sin(a*2.)*smoothstep(.082,.2,abs(z));
 }
 n=normalize(n);
}`
