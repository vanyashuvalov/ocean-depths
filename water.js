// A single radius multiplier keeps the beam, shadow camera and haze aligned.
const beamWidth=1.5
// A full-screen water column. Perspective compresses the ripples into the horizon.
function water(gl){
 const program=gl.createProgram()
 function shader(kind,src){
  const s=gl.createShader(kind)
  gl.shaderSource(s,src);gl.compileShader(s)
  if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s))
  gl.attachShader(program,s)
 }
 shader(gl.VERTEX_SHADER,'attribute vec2 p;varying vec2 uv;void main(){uv=vec2(.5)+p*vec2(.5,-.5);gl_Position=vec4(p,1.,1.);}')
 shader(gl.FRAGMENT_SHADER,`
 precision highp float;
 varying vec2 uv;
 uniform float t,d,offset;
 float hash(vec2 p){
  vec3 q=fract(p.xyx*vec3(.1031,.103,.0973));
  q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);
 }
 float n(vec2 p){
  vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
 }
 ${waveLight}
 ${torchLight}
 ${waterMist}
 void main(){
  // The same drifting particles stay in place across the daylight cutoff.
  vec2 flow=uv*abs(torch.zw)+vec2(.017*t+offset*.35,d*.017);
  float density=.6*n(flow*3.4)+.28*n(flow*8.1-t*.024)+.12*n(flow*21.);
  vec3 mist=backscatter(uv,d,t,3.5)*(.67+.66*density);
  float grain=(hash(gl_FragCoord.xy)-.5)*.009;
  // At depth the only illumination comes from the moving lamp. Skip
  // all the expensive surface waves and daylight caustics in black water.
  if(d>=505.){
   gl_FragColor=vec4(mist+grain,1.);
   return;
  }
  float y=uv.y,x=uv.x-.36;
  float h=y;
  float a=(x+offset*.23-.17*y)/(y+.32);
  float r=n(vec2(a*8.,t*.09))*.55+n(vec2(a*34.,t*.12))*.31+n(vec2(a*110.,t*.11))*.14;
  float light=exp(-1.52*h-4.6*(x-.19*y)*(x-.19*y));
  float focus=exp(-11.*x*x-3.5*y-.08*d);
  vec3 col=mix(vec3(.008,.043,.15),vec3(.0,.85,.82),exp(-1.92*h-1.48*x*x));
  col+=vec3(.0,.22,.39)*light+vec3(.2,.07,.018)*focus;
  col+=vec3(.49,.65,.54)*light*(r-.44);
  col+=vec3(.41,.58,.38)*pow(max(0.,r-.36),1.5)*light;
  // Forward scattering in tilted, slowly shifting shafts of sunlight.
  float haze=n(vec2(a*16.+t*.064,y*2.35-t*.12));
  float shafts=pow(max(0.,r*.72+.28*haze),3.)*light*exp(-.017*d);
  col+=vec3(.42,.66,.54)*shafts;

  // The broad beams carry fine streaks from the same moving wave front.
  if(d<145.){
   float angle=rayAngle(uv,t,d),drift=waveDrift(t);
   float fan=sunFan(angle,drift);
   float strands=n(vec2(91.*angle+drift*32.,t*.19));
   float veil=(.37+.86*strands)*(.62+.66*haze);
   float falloff=exp(-y*.86-d*.023)*(1.-smoothstep(95.,145.,d));
   col*=1.-.32*falloff*(1.-fan);
   col+=vec3(.56,.91,.87)*falloff*pow(fan,1.35)*veil*(.64+.28*y);
  }
  float surf=y+d*.043;
  if(surf<.28){
   vec2 p=vec2((x+offset*.21)*7.,2.)/(.32-surf);
   float broad=n(p*.31+vec2(t*.11,t*.17));
   p+=vec2(broad*1.72,n(p*.37-t*.1)*1.4);
   float v=broad*.34+n(p+vec2(t*.24,0))*.32+n(p*2.7-t*.22)*.21+n(p*7.+t*.34)*.13;
   float w=(smoothstep(.51,.73,v)*.99+v*.5-.34)*(1.-smoothstep(.0,.26,surf));
   col+=vec3(.88,1.,1.)*w*(.94-abs(x));
   col+=vec3(1.,.93,.74)*exp(-100.*x*x-16.*surf)*(.55+v);
   col-=vec3(.025,.135,.14)*smoothstep(.32,.73,v)*(1.-smoothstep(.02,.22,surf));
  }
  float hazeLight=light*(.54+.75*haze);
  col=mix(col,vec3(.055,.45,.44)+vec3(.62,.57,.43)*hazeLight,
          (.085+.28*density)*exp(-.35*y));
  col+=vec3(.85,.91,.71)*exp(-82.*x*x-8.*y-.12*d)*(.35+.43*density);
  // Roll off the bright surface while retaining detail in the wave crests.
  col+=vec3(.15,.085,.08)*focus;
  vec3 excess=max(col-.79,vec3(0.));
  col=col-excess+.21*(1.-exp(-excess/.21));
  col*=1.-.38*smoothstep(.25,.78,length((uv-.5)*vec2(1.13,.91)));
  // Coastal particles scatter greener light than water beyond the shelf.
  col*=mix(vec3(.82,1.06,.84),vec3(1.),smoothstep(-1.,0.,offset));
  col*=mix(vec3(1.),vec3(.74,.91,1.12),smoothstep(0.,1.,offset));
  col*=daylight(d);
  gl_FragColor=vec4(col+mist+grain,1.);
 }`)
 gl.linkProgram(program);gl.useProgram(program)
 const buffer=gl.createBuffer()
 gl.bindBuffer(gl.ARRAY_BUFFER,buffer)
 gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW)
 const p=gl.getAttribLocation(program,'p')
 gl.enableVertexAttribArray(p);gl.vertexAttribPointer(p,2,gl.FLOAT,false,0,0)
 const time=gl.getUniformLocation(program,'t'),depth=gl.getUniformLocation(program,'d')
 const torch=gl.getUniformLocation(program,'torch')
 const offset=gl.getUniformLocation(program,'offset')
 return (t,d,spot,across)=>{
  gl.useProgram(program);gl.bindBuffer(gl.ARRAY_BUFFER,buffer)
  gl.vertexAttribPointer(p,2,gl.FLOAT,false,0,0)
  gl.uniform1f(offset,across);gl.uniform4fv(torch,spot)
  gl.uniform1f(time,t);gl.uniform1f(depth,d);gl.drawArrays(gl.TRIANGLES,0,3)
 }
}

// The background and lit surfaces share a moving aperture at the waterline.
const waveLight=`
float shaft(float angle,float axis,float width){
 float u=(angle-axis)/width;
 return exp(-u*u);
}
float rayAngle(vec2 uv,float t,float d){
 return (uv.x-.36-.016*sin(.29*t))/(.27+uv.y+.003*d);
}
float waveDrift(float t){return .031*sin(.35*t+.6)+.017*sin(.61*t);}
float sunFan(float a,float drift){
 return .58*shaft(a,-.21+drift,.060)+.91*shaft(a,.058-.6*drift,.093)
       +.52*shaft(a,.235+.5*drift,.032)+.76*shaft(a,.418+drift,.066)
       +.31*shaft(a,.61-.34*drift,.14);
}`

// Screen distances are measured in units of the shorter viewport side.
// The narrow core and the wider spill share an axis across all passes.
const torchLight=`
uniform vec4 torch;
// Model the 1% light level at 40 m. Exposure compresses the irradiance
// range for a display, without lifting the torch or reflective lettering.
vec3 daylight(float d){
 if(d>=1000.)return vec3(0.);
 float irradiance=exp(-.11512925*d);
 return pow(irradiance,.16)*exp(-vec3(.024,.005,0.)*d);
}
float night(float d){return smoothstep(32.,100.,d);}
// The sign of the aspect ratio carries the torch switch across programs.
float cone(vec2 uv){
 if(torch.z<0.)return 0.;
 float r=length((uv-torch.xy)*torch.zw)/${beamWidth};
 return .59*exp(-26.*r*r)+.48*(1.-smoothstep(.17,.295,r))+.095*exp(-6.*r*r);
}
`

// Integrate the visible section of the widening cone. A nearby surface
// cuts off the column earlier than a distant wall or open water does.
const waterMist=`
vec3 backscatter(vec2 uv,float meters,float t,float limit){
 if(torch.z<0.||meters<=32.||limit<=0.)return vec3(0.);
 vec2 q=(uv-torch.xy)*torch.zw/${beamWidth};
 float r2=dot(q,q);
 float end=min(limit,3.5),sum=0.;
 for(int i=0;i<6;i++){
  float z=(float(i)+.5)*end/6.;
  float angle=r2/(.012+.053*z*z);
  sum+=exp(-angle-.86*z)/(1.+z*z);
 }
 float drift=.96+.055*sin(uv.y*23.+t*.41+sin(uv.x*15.-t*.27)*2.);
 return vec3(.083,.265,.342)*night(meters)*sum*(end/6.)*drift;
}`

// Sun rays are parallel. The torch casts diverging rays from its own
// position, so its shadow camera must keep the perspective divide.
const lightSpace=`
uniform vec4 emitter;
vec3 sunDirection(){return normalize(vec3(-.21,-1.,.48));}
vec3 projectSun(vec3 p){
 vec3 axis=sunDirection();
 vec3 up=normalize(vec3(0.,axis.z,-axis.y));
 vec3 side=cross(up,axis);
 p-=vec3(.29,.25,0.);
 return vec3(dot(p,side)*1.94,dot(p,up)*1.89,-dot(p,axis));
}
vec4 projectTorch(vec3 p){
 vec3 q=p-emitter.xyz;
 float z=-q.z,front=emitter.z*.11,back=emitter.z*6.;
 vec2 xy=q.xy+vec2(emitter.w*q.z,0.);
 return vec4(xy*(1.14/${beamWidth}),((back+front)*z-2.*back*front)/(back-front),z);
}
vec4 shadowPosition(vec3 p,float pass){
 return pass< -2.5?projectTorch(p):vec4(projectSun(p),1.);
}`
const depthPacking=`
vec4 storeDepth(){
 float z=gl_FragCoord.z*255.;
 return vec4(floor(z)/255.,fract(z),0.,1.);
}
`
const immersionLight=`
${waveLight}
${torchLight}
${waterMist}
${lightSpace}
uniform sampler2D shadowMap,torchMap;
vec3 localDirection(vec3 p,float depth){
 return normalize(mix(sunDirection(),normalize(emitter.xyz-p),night(depth)));
}
${depthPacking}
float visibility(sampler2D image,vec3 ndc,float nl,float scale){
 vec3 q=ndc*.5+.5;
 if(any(lessThan(q.xy,vec2(0.)))||any(greaterThan(q.xy,vec2(1.))))return 1.;
 // Bias grazing surfaces to keep the receiver from shadowing itself.
 float bias=(.00049+.0018*(1.-nl))*scale;
 float sum=0.;
 for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){
  vec2 offset=vec2(float(x),float(y))*.72/1024.;
  vec2 z=texture2D(image,q.xy+offset).rg;
  sum+=smoothstep(-.00038*scale,.00018*scale,z.x+z.y/255.+bias-q.z);
 }
 return sum/9.;
}
float ripple(vec3 p,float t){
 // Project the refracted wave fronts parallel to the light, including
 // on vertical surfaces and the backs of animals crossing the beams.
 vec2 q=projectSun(p).xy*37.;
 vec2 b=q+vec2(.83*cos(q.y*1.27+t),.72*sin(q.x*.86-t*.71));
 vec2 c=b+.55*sin(b.yx*1.61+t*.62);
 float f=sin(c.x+t*.57)+sin(c.y-t*.75)+.56*cos(dot(b,vec2(.65,-.82))+.38*t);
 return exp(-3.9*abs(f))+.34*exp(-1.2*abs(f));
}
vec3 immersed(vec3 rgb,vec3 p,vec3 n,vec2 uv,float meters,float t,float gloss){
 vec3 L=sunDirection();
 float nl=max(0.,dot(n,L));
 float sky=clamp(.5-.5*n.y,0.,1.);
 float path=meters+max(0.,-p.z)*55.;
 vec3 exposure=daylight(path);
 vec3 transmission=exposure*exposure;
 float deep=night(meters);
 float lit=1.,beam=0.,caustic=0.;
 if(meters<100.){
  lit=visibility(shadowMap,projectSun(p),nl,1.);
  beam=sunFan(rayAngle(uv,t,meters),waveDrift(t));
  caustic=ripple(p,t)*exp(-path*.044);
 }
 // Work in linear light. Scattered skylight reaches shadows, while direct
 // sunlight, specular reflections and caustics are blocked together.
 vec3 pigment=rgb*rgb;
 vec3 ambient=mix(vec3(.047,.108,.20),vec3(.25,.45,.57),sky);
 ambient*=transmission*(.57+.43*lit);
 vec3 sun=transmission*lit*(.89+beam*3.1+caustic*4.1)*(1.-deep);
 vec3 radiance=pigment*(ambient+sun*nl*vec3(1.1,1.,.87));
 // Angle, falloff, shadow and half-vector are evaluated per surface point.
 vec3 delta=emitter.xyz-p;
 float distance2=max(dot(delta,delta),.000001);
 vec3 lampDir=delta*inversesqrt(distance2);
 // Scale the tangent of the cone angle, leaving the physical direction
 // and the inverse-square distance unchanged for specular reflections.
 vec3 axis=normalize(vec3(-emitter.w,0.,1.));
 float parallel=dot(lampDir,axis);
 float cosine=parallel*inversesqrt(parallel*parallel+(1.-parallel*parallel)/${beamWidth*beamWidth});
 float direct=0.;
 if(torch.z>0.&&deep>0.&&cosine>.78){
  vec4 clip=projectTorch(p);
  float reach=emitter.z*inversesqrt(distance2);
  float attenuation=1.12*reach*reach/(1.+.12*reach*reach);
  float core=pow(cosine,12.);
  float aperture=smoothstep(.78,.91,cosine)*(.24+.76*core);
  float power=deep*aperture*attenuation;
  float facing=max(0.,dot(n,lampDir));
  float visible=clip.z< -clip.w?1.:visibility(torchMap,clip.xyz/clip.w,facing,.27*reach);
  direct=power*visible*facing;
  vec3 tint=mix(vec3(.42,.81,1.),vec3(1.,.96,.83),core);
  tint*=exp(-vec3(.69,.23,.10)*max(0.,1./reach-.84));
  radiance+=pigment*tint*(.045*power+2.15*direct);
  float shine=max(0.,dot(n,normalize(lampDir+vec3(0.,0.,1.))));
  radiance+=tint*direct*(.052*pow(shine,11.)+gloss*.32*pow(shine,69.));
 }
 float rim=pow(clamp(1.-n.z,0.,1.),3.);
 float nh=max(0.,dot(n,normalize(L+vec3(0.,0.,1.))));
 float a2=mix(.24,.019,gloss),k=nh*nh*(a2-1.)+1.;
 float spec=a2/(3.14159*k*k);
 radiance+=sun*nl*spec*(.009+.045*gloss);
 radiance+=vec3(.19,.78,.95)*rim*(.018+.18*gloss)*sky*(.12*transmission.b+sun.g+.77*direct);

 // Colour and contrast fade with the length of water in front of a mesh.
 float column=max(0.,1.-p.z/emitter.z);
 float mist=1.-exp(-.16*column*column);
 vec3 waterColor=daylight(meters)*vec3(.065,.53,.56)*exp(-uv.y*.95);
 vec3 col=mix(sqrt(max(vec3(0.),radiance)),waterColor,mist);
 col+=backscatter(uv,meters,t,column);
 vec3 excess=max(col-.78,vec3(0.));
 return col-excess+.22*(1.-exp(-excess/.22));
}`
