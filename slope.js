// Closed, weathered rock volumes. The profile flattens at the top, giving
// rooted organisms a shelf instead of a point on a spherical boulder.
function buildStone(m,kind){
 const {sin,cos,PI,pow,abs,sign}=Math
 // The continuous face supports loose stones even at narrow aspect ratios.
 if(kind.startsWith('stoneShelf')){
  const side=kind.endsWith('R')?-1:1
  m.grid(64,48,(u,v)=>{
   const x=1.11*u-.08
   const ridge=.018*sin(27*x+v*4)+.012*cos(16*v-11*x)
   return [side*x*(1-.29*v*v+ridge),.36*x*x+.05+v+ridge,
    -.024+.165*sin(PI*pow(v,.68))-.24*v**5+ridge]
  },(u,v)=>v<.09?'#548284':v<.37?'#3f6273':'#253952',8)
  return
 }
 const variant=Number(kind.slice(5))||0
 const bank=kind==='bank',sand=kind==='sand'||bank,wall=kind==='wall'
 const shape=x=>sign(x)*pow(abs(x),sand?.81:wall?.68:.82)
 const palettes=[['#223147','#598184','#80a79a'],['#14293f','#436677','#729492'],
  ['#202c43','#465e70','#687f88'],['#202c47','#3d5967','#4d757d']]
 const colors=bank?['#254557','#557579','#b2ad81']:sand?['#3f5e66','#a7ac82','#ded6a6']:wall?['#071325','#173047','#284755']:palettes[variant]
 m.grid(wall?44:38,wall?30:23,(u,v)=>{
  const a=u*2*PI,b=v*PI
  const x=shape(sin(b)*cos(a)),y=shape(-cos(b)),z=shape(sin(b)*sin(a))
  // Sand pockets flatten out in the middle, with an irregular edge
  // buried in the surrounding rocks. Leave the holdfast plane unchanged.
  if(bank){
   const ripple=.07*cos(9*x+2*z)+.082*sin(5*x-4*z)
   return [.5*x*(1+ripple),.5*y+ripple*(.12+x*x)+.1*x*x,.5*z]
  }
  const r=sand?1:1+.144*sin(4*x+variant*7+2*z)*cos(4*y+3*x)+.068*sin(9*y+5*z+variant)*cos(8*x+z)
  return [.5*x*r,.5*(y*r+.08*x*sin(variant+1)),.5*z*r]
 },(u,v)=>colors[v<.23?2:v<.56?1:0],0)
}

const shelves=[[10,0,.34],[12,1,.26],[43,1,.43],[73,0,.5],[114,1,.46],[150,0,.29],
 [244,1,.32],[300,0,.52],[345,1,.42],[392,0,.4],[459,1,.54],[510,0,.51]]
// Sample the same rotated foreground rocks as the renderer. Cache heights
// relative to the shelf so scrolling cannot move the feet off the surface.
const ridges=new Map()
function crabRidge(depth,w,h,size,stones){
 const key=[w,h,size].join('/')
 if(ridges.get(depth)?.key===key)return ridges.get(depth).height
 const profile=new Float32Array(Math.ceil(w)+1).fill(Infinity)
 for(const {kind,x,y,size:[sx,sy,sz],yaw,roll} of stones){
  const {sin,cos}=Math
  buildStone({grid(n,m,point){
   if(compactMesh(kind,size/catalog[depth===12?'redcrab':'crab'][2])){
    ;[n,m]=compactGrid(n,m)
   }
   for(let i=0;i<=n;i++)for(let j=0;j<=m;j++){
    const [a,b,c]=point(i/n,j/m),dx=a*sx*cos(yaw)-c*sz*sin(yaw)
    const k=Math.round(x+dx*cos(roll)-b*sy*sin(roll))
    if(k>=0&&k<profile.length)profile[k]=Math.min(profile[k],y+dx*sin(roll)+b*sy*cos(roll))
   }
  }},kind)
 }
 // Bridge cracks narrower than the leg span, then average over both feet.
 const ground=profile.map((_,i)=>{
  let best=Infinity
  for(let j=Math.max(0,i-Math.ceil(size));j<=Math.min(profile.length-1,i+size);j++)
   best=Math.min(best,profile[j]+(i-j)**2/size)
  return best
 })
 const height=x=>{
  const u=Math.max(0,Math.min(ground.length-1,x)),i=Math.floor(u)
  return ground[i]+(ground[Math.ceil(u)]-ground[i])*(u-i)
 }
 ridges.set(depth,{key,height})
 return height
}
function crabWalk(t,depth){
 const phase=(t/(depth===12?10:15)+depth*.073)%2
 const u=Math.min(1,Math.max(0,(1-Math.abs(phase-1)-.06)/.88))
 return 2*u-1-.07*Math.sin(4*Math.PI*u)
}
function coast(W,H,ppm,Y,place,t=0){
 const {sin,cos,min,max}=Math
 const rnd=i=>{const n=sin(i*557.85+12)*765.453;return n-Math.floor(n)}
 const distance=max(W,H)
 // A second wall recedes into the haze beyond the near ledges.
 for(let i=0;i<20;i++){
  const y=.73*Y(0)+H*(1.09+.43*i)
  if(y<-H||y>H*2)continue
  place({kind:'wall',x:i%2?W:0,y,z:-distance*(.89+.12*rnd(i)),
    size:[W*(.31+.36*rnd(2*i)),H*(.84+rnd(i)),W*.35],roll:(i%2?1:-1)*min(.26,.14*W/H),seed:i})
 }
 for(const [depth,right,reach] of shelves){
  const y=Y(depth),w=W*reach,h=min(H*.48,w*.79)
  if(y>H+1.45*ppm||y<-1.3*H)continue
  const X=u=>right?W-u*w:u*w
  const top=u=>y+min(w,H)*(.27*u*u+.03*sin(8*u+depth))
  const z=-.65*ppm
  const roll=right?-.18:.18
  place({kind:'wall',x:X(.19),y:y+h*1.26,z:z-w*.48,size:[w*1.53,h*2.41,w*.82],roll})
  place({kind:right?'stoneShelfR':'stoneShelfL',x:X(0),y,z,size:[w,h,w]})
  place({kind:'stone3',x:X(.44),y:y+h*.66,z:z-w*.1,size:[w*1.21,h*1.01,w*.64],roll})
  for(let j=0;j<3;j++){
   for(let i=0;i<6;i++){
    const u=(i+.2)*.173-j*.135
    const width=w*(.27+rnd(depth+i+j*7)*.34),height=width*(.34+.41*rnd(i+depth+23+j))
    place({kind:'stone'+((i+j+depth)%4),x:X(u),y:top(u)+height*.37+j*.32*h,
     z:z-.057*w-j*.07*w-rnd(i+depth)*w*.07,size:[width,height,width*.47],yaw:(rnd(i+3)-.5)*.63,roll:roll+.42*sin(8*i+j+depth)})
   }
  }
  // Smaller stones bridge the sand and rock seams. Their tops carry the
  // lowest anemones and the outstretched arms on the octopus ledge.
  const stones=[]
  for(let j=0;j<2;j++)for(let i=0;i<12;i++){
   const u=i*.086+rnd(i+depth)*.042-.14*j,a=w*(.156+.14*rnd(i+depth*3+j))
   const rock={kind:'stone'+(i%4),x:X(u),y:top(u)+h*(.25+.16*rnd(i+depth*9)+.22*j),
    z:z+w*(.073-.03*j),size:[a,a*(.72+.38*rnd(i+depth)),a*.82],roll:.46*cos(i+depth),yaw:i}
   place(rock)
   if(!j&&(depth===12||depth===114))stones.push({...rock,x:rock.x-X(1),y:rock.y-y})
  }
  if(stones.length){
   const kind=depth===12?'redcrab':'crab',size=ppm*catalog[kind][2]
   const ground=crabRidge(depth,w,h,size,stones)
   const dx=w*.5+crabWalk(t,depth)*(w*.5-Math.min(.18*w,1.12*size))
   const foot=.72*size,left=ground(dx-foot),rightFoot=ground(dx+foot)
   const tilt=Math.atan2(rightFoot-left,2*foot)
   place({kind,x:X(1)+dx,y:y+(left+rightFoot+2*ground(dx))*.25+.045*size,
    z:z+.205*w,size,seed:dx/size,roll:max(-.52,min(.52,tilt)),yaw:.12*sin(t*.8+depth)})
  }
  if(depth<100){
   // The pink hydrocoral is restricted to the cold, shallow rocky shelf.
   const fans=right?[.08,.17,.23,.54,.76,.81]:[.13,.34,.38,.47,.85]
   for(const [i,u] of fans.entries()){
    const s=ppm*(.16+.12*rnd(i+depth))
    const base=top(u)+(.20+.12*sin(i*17))*h
    place({kind:'stone1',x:X(u),y:base+s*.3,z:z+w*.153,size:[s*1.72,s*.91,s*.91],roll:.14*sin(i)})
    place({kind:'lace',x:X(u),y:base,z:z+w*.155+s*.36,size:s,yaw:.38*cos(i),roll:.41*sin(i*9),seed:i+depth})
   }
   for(const [i,u] of (right?[.31,.65]:[.19,.62,.72]).entries()){
    const s=ppm*.19
    const base=top(u)+h*(.32+.068*sin(i*6+depth))
    place({kind:'stone2',x:X(u),y:base+s*.22,z:z+w*.163,size:[s*2.15,s*1.52,s*1.37],roll:roll*1.5})
    place({kind:'star',x:X(u)+s*.14*sin(t*.095+i),y:base+s*.05*cos(t*.12+depth),z:z+w*.163+s*.65,size:s,yaw:.39*sin(i),pitch:.38,roll:i*2.51,seed:depth+i})
   }
  }
  // Rest benthic animals on individual projecting ledges, clear of the wall.
  const residents={10:[['abalone',.43]],43:[['cucumber',.29],['sunflower',.76]],
   73:[['plumose',.2]],150:[['plumose',.57]],244:[['prawn',.53]],
   300:[['prawn',.25]],345:[['plumose',.64]],392:[['prawn',.63]]}
  for(const [kind,u] of residents[depth]||[]){
   const size=ppm*catalog[kind][2],x=X(u),base=top(u)+h*.25,front=z+.23*w
   const radius=kind==='prawn'?1.28:.87
   const offset=kind==='prawn'?.46*Math.tanh(3*sin(.52*t+depth)):
    kind==='plumose'?0:kind==='sunflower'?.085*sin(t*.15):.21*sin(t*.11+depth)
   // The support stays fixed. Only the occupant follows the curved lip.
   place({kind:'stone1',x,y:base+.21*size,z:front-.27*size,size:[radius*2*size,.52*size,.84*size]})
   place({kind,x:x+offset*size,y:base+size*(.061*offset*offset-.041),z:front+(kind==='sunflower'?.31:.11)*size,
    size,seed:depth,yaw:.12*sin(depth)})
  }
  onLedge(0,depth,t,w,X,u=>top(u)+h*.19,z+.24*w)
  if(depth===73){
   place({kind:'stone1',x:W*.29,y:y+.25*ppm,z:-.54*ppm,size:[1.88*ppm,.58*ppm,.81*ppm],roll:.055})
  }
  if(depth<=12){
   // Several rows of kelp give depth to the edges of the open channel.
   for(let i=0;i<9;i++){
    const u=rnd(i*9+depth)*1.18,ht=H*(.32+.42*rnd(i+depth))*(right?1:.78)
    const span=min(ht,ppm*3.1)
    place({kind:'kelp',x:X(u),y:y+.19*H,z:-distance*(.31+.23*rnd(i+4)),
     size:[span,ht,span],seed:i*6.32+depth,yaw:i,roll:.21*sin(i*13)})
   }
   if(right){
    // The vertical axis of the kelp follows the compressed depth route.
    for(let i=0;i<9;i++){
     const u=.045+.104*i,b=top(u),height=H*(.46+.57*rnd(i+8))
     const span=min(height,ppm*3.47)
     place({kind:'kelp',x:X(u),y:b+.025*h,z:z+ppm*(.29*sin(i*4)-.22),
      size:[span,height,span],seed:i*3.7,yaw:i*2.4,roll:-.087+.16*sin(i+1)})
    }
   }else{
    for(let i=0;i<4;i++){
     const ht=H*(.27+.09*i)
     place({kind:'kelp',x:X(.045*i),y:y+.084*H,z:z-.19*ppm,
      size:[min(ht,ppm*2.39),ht,ht*.61],seed:i*3,yaw:1.39*i,roll:.19*sin(i*1.73)})
    }
    place({kind:'sand',x:X(.31),y:y+.077*h,z:z+.015*w,size:[w*.94,h*.205,w*.43],roll:.137})
    for(let i=0;i<20;i++){
     const u=.02+.626*rnd(i+27)
     place({kind:'grass',x:X(u),y:y-.006*h+.135*w*(u-.3)+w*.19*(u-.3)**2,z:z+(.045+.091*rnd(i))*w,
      size:ppm*(.21+.08*rnd(6+i)),yaw:i*2.42,seed:i*3})
    }
   }
   for(let i=0;i<8;i++){
    const u=.052+.112*i+.081*rnd(i+depth),kind=i%3?'urchin':'anemone'
    const r=ppm*(kind==='urchin'?.111:.17),a=top(u)+h*(.08+.075*sin(i*9))
    const front=z+(right?.124:.214)*w
    // Each attached animal sits on the upper lip of its own outcrop.
    place({kind:'stone'+i%4,x:X(u),y:a+.033*w,z:front-.043*w,
     size:[.23*w,.117*w,.173*w],roll:.24*sin(i*5)})
    place({kind,x:X(u),y:a-.14*r,z:front+.044*w,
     size:r,seed:i+depth,yaw:.44*sin(i),roll:.28*cos(i)})
   }
  }else if([114,150,244,300,392,459].includes(depth)){
   for(let j=0;j<3;j++){
    const u=.16+.24*j
    place({kind:'coral',x:X(u),y:top(u)+.06*h,z:z+.084*w,
     size:ppm*[.49,.94,.39][j],yaw:.73*sin(j+depth),seed:depth+j,roll:.21*cos(j*8+depth)})
   }
  }
 }
}
