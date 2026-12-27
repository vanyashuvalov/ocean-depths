// The depth axis is a compressed tour. Within each viewing plane all lengths
// and swimming distances use metres, including the distance between neighbours.
const pxPerMetre=(w,h)=>Math.min(w*(w<680?.70:.45),h*.96)/catalog.shark[2]
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v))
// Follow a curved track in metres. Derive the head direction from the
// tangent, including forward motion in z during a turn across the view.
function cruise(t,pace,phase,span,rise){
 const a=t*pace+phase
 const pulse=2.37*a+.38*Math.sin(.71*a)
 const u=a+.135*Math.sin(pulse)+.19*Math.sin(.83*a)
 const v=1.68*u+phase,w=.73*u-2*phase
 const dx=-span*Math.sin(u),dz=span*.36*Math.cos(u)
 const dy=rise*(1.16*Math.cos(v)+.226*Math.cos(w))
 return {x:span*Math.cos(u),y:rise*(.69*Math.sin(v)+.31*Math.sin(w)),
  z:.36*span*Math.sin(u),yaw:Math.atan2(-dz,-dx),
  angle:Math.atan2(dy*dx,dx*dx+dz*dz),stroke:Math.sin(pulse)}
}
function patrol(clock,index,width){
 const p=cruise(clock,.39,index*2.23+1.21,Math.max(.35,width*.5-1.25),.24)
 return {...p,beat:clock*3.1+.78*p.stroke+index}
}
// Neighbours follow the same bend at different times. Stagger the rows
// in depth so a school can bank without forming a flat rectangular grid.
function formation(t,pace,phase,span,spacing,column,row,i){
 const {sin,cos}=Math
 // Bound the time lag by the distance between bodies. A fixed lag
 // lets the leader overtake the next fish on wide, fast circuits.
 const lag=Math.min(.23,.09*spacing/(span*pace))*(column+.53*row+.24*sin(i*4.6))
 const p=cruise(t-lag,pace,phase,span,.11+.14*spacing)
 const drift=t*.74+i*2.39
 p.x+=spacing*(column+.24*sin(3.8*row)+.048*cos(drift))
 p.y+=spacing*(row*(.51+.073*sin(t*.89+column))+.18*sin(column*.83+t*.65)+.085*sin(drift))
 p.z+=spacing*(.31*row+.17*sin(i*3.51+t*.42))
 return p
}
function school(){
 const group=Array.from({length:24},(_,i)=>({
  x:(i%6-2.5)*.27+.07*Math.sin(i*4.23)-.68,y:(Math.floor(i/6)-1.5)*.125+.044*Math.sin(i*7),
  member:i,thrust:0,vx:.18,vy:0,beat:i*2.4,yaw:0
 }))
 function swim(dt,time,width){
  const span=Math.max(.24,width*.5-1.06),a=.39*time-1.12+.14*Math.sin(time*.87)
  const cx=span*Math.sin(a),cy=.2*Math.sin(1.7*a)+.08*Math.sin(.49*time)
  for(const f of group){
   let ax=(cx-f.x)*.69,ay=(cy-f.y)*1.54,neighbours=0,sx=0,sy=0
   for(const other of group){
    if(f===other)continue
    const x=f.x-other.x,y=f.y-other.y,r2=x*x+4*y*y
    if(r2>=.57*.57)continue
    sx+=other.vx;sy+=other.vy;neighbours++
    // A fish needs more clearance nose to tail than above or below.
    if(r2<.30*.30){
     const r=Math.sqrt(r2)
     const force=(.30-r)*18/Math.max(r,.01)
     ax+=x*force;ay+=2*y*force
    }
   }
   if(neighbours){ax+=2*(sx/neighbours-f.vx);ay+=2*(sy/neighbours-f.vy)}
   ax+=2.1*f.thrust*Math.cos(f.yaw)
   ay+=.48*f.thrust*Math.sin(time*1.8+f.y)
   // The outside edge starts turning first, followed by the inner fish.
   ax+=.38*span*Math.cos(a+.23*(f.x-cx))+.058*Math.sin(f.beat*.46)
   ay+=.054*Math.sin(time*1.4+f.beat*.32)
   // Turn gradually at the edge of the observation area, including
   // after a startle or a resize. Never teleport a fish back into view.
   ax-=Math.sign(f.x)*Math.max(0,Math.abs(f.x)-width*.5+.36)*14
   f.ax=ax-1.21*f.vx;f.ay=ay-1.65*f.vy
  }
  // Integrate together so a turn propagates through the school without
  // giving the first fish in the array a head start.
  for(const f of group){
   f.vx=clamp(f.vx+dt*f.ax,-.88,.88);f.vy=clamp(f.vy+dt*f.ay,-.58,.58)
   f.x+=dt*f.vx;f.y+=dt*f.vy
   f.beat+=dt*(5+4*f.thrust+10*Math.hypot(f.vx,f.vy))
   const desired=Math.atan2(.048+.14*Math.abs(f.vy),f.vx)
   f.yaw+=clamp(desired-f.yaw,-dt*3.9,dt*3.9)
  }
 }
 return {group,swim}
}
