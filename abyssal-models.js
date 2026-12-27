// A lateral view of Architeuthis. Mantle, arms and the two long feeding
// tentacles share one metre scale. Their clubs are carried by thinner stalks.
function buildGiantSquid(m){
 const {sin,cos,PI,pow}=Math
 const skin=(u,v)=>sin(v*53+u*28)*sin(31*u-v*91)>.5?'#cc825e':cos(2*PI*v)>.05?'#963c31':'#bd614a'
 const profile=u=>.043*pow(sin(PI*u),.51)*(.53+.72*u)
 m.grid(47,36,(u,v)=>[-.5+.26*u,-profile(u)*cos(2*PI*v),profile(u)*sin(2*PI*v)],skin,1)
 for(const s of [-1,1]){
  m.grid(24,10,(u,v)=>[-.5+.091*u,s*(.069-.03*u)*sin(u*PI)**.7*cos(v*PI*2),.005*sin(PI*u)*sin(v*PI*2)],'#a84639',2)
  m.ball([-.207,0,.029*s],[.022,.020,.013],'#dfab77',1,18,12)
  m.ball([-.206,0,.033*s],[.018,.018,.012],'#273242',1,22,16)
  m.ball([-.204,0,.039*s],[.013,.014,.009],'#101324',1)
  m.ball([-.211,-.006,.047*s],[.004,.004,.002],'#c3e0e2',1)
 }
 m.ball([-.22,0,0],[.048,.034,.034],'#c05c3e',1,24,18)
 m.tube(10,10,u=>[-.225-.05*u,.028+.013*u,0],u=>.012-.006*u,'#d99783',1)
 for(let i=0;i<8;i++){
  const a=i*PI*.25+.2
  m.tube(32,10,u=>[-.195+(.185+.012*sin(2*a))*u,
   (.022+.051*u+.017*sin(7*u+a)*u)*sin(a),(.021+.045*u)*cos(a)],
    u=>.011*(1-u)**.7+.0005,(u,v)=>v<.23?'#e8ad8d':'#a64537',3+i)
 }
 for(const s of [-1,1]){
  const path=u=>[-.187+.682*u,s*(.013+.136*u-.102*u*u+.026*sin(6.2*u)*u),s*(.012+u*.03)]
  m.tube(58,10,path,u=>.0038+.002*(1-u)+.008*sin(PI*max01((u-.87)/.13)),s===1?'#d48368':'#c46b4b',s===1?11:12)
  for(let i=0;i<14;i++){
   const p=path(.885+i*.0076)
   p[1]-=.008*s;p[2]+=.006
   m.ball(p,[.002,.002,.002],'#f5dfb0',s===1?11:12,6,4)
  }
 }
 function max01(n){return Math.max(0,Math.min(1,n))}
}
const giantMotion=`
void moveGiant(inout vec3 p,float part,float t,float phase){
 float u=smoothstep(-.2,.52,p.x);
 if(part==2.)p.z+=p.y*.38*sin(3.3*t+p.x*34.);
 if(part>=3.){
  float bend=sin(t*1.42-10.*p.x+part*.77+phase);
  p.y+=.045*bend*smoothstep(-.18,.13,p.x)+u*.021*sin(t*.7);
  p.z+=.057*u*cos(t-11.*p.x+phase);
 }
}`
// Sediment aprons slope back from an exposed rim. The top at the centre
// is the origin, so the lander's feet agree with the shadow and the bed.
function buildSilt(m){
 const {sin,cos,abs}=Math
 m.grid(69,31,(u,v)=>{
  const x=u-.5
  const ripple=.008*sin(67*x+23*v)*sin(27*x-v*7)+.004*cos(127*x-19*v)
  const rise=.085*sin(x*14+v*2)+.05*sin(38*x+v*7)
  const border=(2*abs(x))**6
  return [x*(1-.1*v**3+.035*border*sin(11*v)), .22*(v-.5)+.79*v**6+rise*(x*x+v**3)+.21*x*x+ripple+.086*border, v-.5-.21*border*(1-v)]
 },(u,v)=>v<.21?'#6d6d70':v<.55?'#afa68c':v<.79?'#968975':'#41465a',9)
}
// One schematic cell at the intermediate dimensions measured for MT110.
// The field uses micrometres, isolated from the metre-scale water column.
function buildCell(m){
 const {sin,cos,PI}=Math
 m.grid(50,22,(u,v)=>{
  const a=PI*2*v,x=u-.5,r=.085*Math.sqrt(Math.max(0,1-(Math.max(0,Math.abs(x)-.415)/.085)**2))
  return [x,.17*x*x+r*cos(a),r*sin(a)]
 },(u,v)=>cos(u*43+sin(v*17))>.65?'#a4c9bc':'#b5d3bc',0)
 for(const side of [1,-1]){
  m.tube(58,6,u=>[.49+u*.92,.04+side*u*.18+.069*sin(18*u)*Math.min(1,6*u),.07*sin(18*u+1.2)*u],.005,'#93c6ba',1)
 }
}
