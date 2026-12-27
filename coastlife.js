// Phase boundaries are in simulation seconds. Ease only the starts and
// stops so limbs and anything being carried stay attached between phases.
function easePhase(t,a,b){
 const k=clamp((t-a)/(b-a),0,1)
 return k*k*(3-2*k)
}
function octopusDen(t){
 const s=t%24,reach=easePhase(s,1,8)-easePhase(s,15,19)
 const exposed=reach*(1-.85*exp(-.67*max(0,t-camouflage))*easePhase(t-camouflage,0,.8))
 const x=.29*W,y=Y(73)
 objects.push({kind:'stone3',x:x-.47*ppm,y:y-.09*ppm,z:-.53*ppm,size:[1.1*ppm,.86*ppm,.73*ppm],roll:-.35})
 objects.push({kind:'stone2',x:x-.4*ppm,y:y+.07*ppm,z:.015*ppm,size:[.87*ppm,.49*ppm,.43*ppm],roll:.13})
 objects.push({kind:'octopus',x:x+ppm*(.37*exposed-.1+.016*sin(t)),
  y:y-ppm*(.135+.068*exposed+.011*cos(t)),z:ppm*(.41*exposed-.24),
  yaw:-.34*exposed+.1*sin(t*.61),size:ppm*catalog.octopus[2]*.72,seed:1,
  cryptic:.88*(1-exposed)+.06*sin(.65*t)**2})
}
function ridgeResidents(depth,t,w,size){
 const margin=min(.18*w,1.12*size),run=w-2*margin
 if(depth===12)return [[w*.5+crabWalk(t,depth)*run*.5,.12*sin(t*.8+depth),0]]
 // Both crabs walk on the same measured ridge. They defend a minimum
 // carapace clearance even on portrait screens, where the ridge is short.
 const cycle=Math.floor(t/22),s=t-cycle*22,dir=cycle%2?1:-1
 const gap=min(run,2.17*size),dispute=easePhase(s,7.2,9)-easePhase(s,11.8,13.2)
 const result=[]
 for(const side of [-1,1]){
  const winner=side===dir
  const approach=easePhase(s,winner?.3:1.2,8.6)-easePhase(s,winner?15:11.8,winner?21.9:18)
  const close=approach*(.5+(winner?.095:-.095)*easePhase(s,1,8))
  const x=margin+(side<0?0:run)-side*(run-gap)*close
  result.push([x,-side*(.07+.89*dispute)+.08*sin(t*.87+side),dispute*(.83+.17*sin(4*t+side))])
 }
 return result
}
function otterForage(t,end,surface){
 const s=t%25,side=.42,bed=surface(side),size=catalog.seaotter[2]*ppm
 const down=easePhase(s,1.6,7.6),up=easePhase(s,9.4,16.5),dive=down-up
 const turn=easePhase(s,7.6,9.4),lift=easePhase(s,15.2,17.4)
 const yaw=PI*(1-turn+easePhase(s,20,24))+.11*sin(.75*t)
 const pitch=PI*(1-easePhase(s,0,2.8)+lift)
 const roll=.99*(easePhase(s,1,3)-easePhase(s,6.4,7.8))+
   1.07*(easePhase(s,8.7,10.8)-easePhase(s,14.3,16.7))+.044*cos(1.8*t)
 const z=ppm*(.37+.04*sin(.72*t))
 const x=end*(.26+.23*turn-.23*easePhase(s,17,25))*(1-dive)+
   dive*(side*end+size*.228*cos(yaw))+.07*ppm*sin(.81*t)*(1-dive)
 const y=(Y(0)+ppm*(.152+.025*sin(1.74*t)))*(1-dive)+(bed-.176*size)*dive
 animal('seaotter',x,y,yaw,roll,2,z/ppm)
 objects.at(-1).pitch=pitch
 // Apply the same rotation order as the vertex shader to lock prey to
 // the forepaws through the ascent and the roll onto the back.
 if(s>20&&s<23)return
 const held=easePhase(s,7.4,8.1),u=-.228*cos(yaw),v=-.228*sin(yaw)
 const b=.15*cos(pitch)-v*sin(pitch)
 objects.push({kind:'urchin',size:ppm*catalog.urchin[2],seed:1,
  x:side*end*(1-held)+held*(x+size*(u*cos(roll)-b*sin(roll))),
  y:(bed-.02*ppm)*(1-held)+held*(y+size*(u*sin(roll)+b*cos(roll))),
  z:z+held*size*(.15*sin(pitch)+v*cos(pitch))})
}
