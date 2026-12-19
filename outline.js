// Use the depth-tested specimen IDs so the contour follows moving fins,
// leaves and the visible members of a school. Distances are in CSS pixels.
function silhouette(gl){
 const vertex=`
 attribute vec2 point;
 varying vec2 uv;
 void main(){uv=point*.5+.5;gl_Position=vec4(point,0.,1.);}`
 const header=`
 precision highp float;
 varying vec2 uv;
 uniform sampler2D source;
 uniform vec2 pixel;
 uniform float selected;`
 // First find the nearest selected pixel in each row. Storing just the
 // distance keeps the following vertical pass independent of species.
 const row=gpuProgram(gl,vertex,header+`
 void main(){
  float d=6.;
  for(int i=-5;i<=5;i++){
   float x=float(i);
   float id=texture2D(source,uv+vec2(pixel.x*x,0.)).r;
   if(abs(id-selected)<.0019)d=min(d,abs(x));
  }
  gl_FragColor=vec4(d/6.,0.,0.,1.);
 }`)
 const line=gpuProgram(gl,vertex,header+`
 void main(){
  float d2=36.;
  for(int i=-5;i<=5;i++){
   float y=float(i);
   float x=texture2D(source,uv+vec2(0.,pixel.y*y)).r*6.;
   d2=min(d2,x*x+y*y);
  }
  float distanceToEdge=sqrt(d2);
  float a=.89*(1.-smoothstep(.15,1.16,abs(distanceToEdge-3.65)));
  gl_FragColor=vec4(vec3(a),a);
 }`)
 const buffer=gl.createBuffer(),temp=gl.createFramebuffer(),horizontal=gl.createTexture()
 gl.bindBuffer(gl.ARRAY_BUFFER,buffer)
 gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW)
 gl.bindTexture(gl.TEXTURE_2D,horizontal)
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR)
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE)
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE)
 function pass(program){
  const point=gl.getAttribLocation(program,'point'),pixel=gl.getUniformLocation(program,'pixel')
  return (texture,w,h)=>{
   gl.useProgram(program)
   gl.uniform2f(pixel,1/w,1/h)
   gl.bindTexture(gl.TEXTURE_2D,texture)
   gl.bindBuffer(gl.ARRAY_BUFFER,buffer)
   gl.enableVertexAttribArray(point)
   gl.vertexAttribPointer(point,2,gl.FLOAT,false,0,0)
   gl.drawArrays(gl.TRIANGLES,0,3)
  }
 }
 const rows=pass(row),stroke=pass(line),selected=gl.getUniformLocation(row,'selected')
 let width,height
 return (ids,id,w,h,[left,top,right,bottom])=>{
  // Keep each filter kernel inside the pixels produced by its predecessor.
  // The ID and intermediate buffers use CSS pixels, the screen uses device pixels.
  function clip(pad,sx=1,sy=1){
   gl.scissor(Math.floor((left+pad)*sx),Math.floor((h-bottom+pad)*sy),
    Math.ceil((right-left-2*pad)*sx),Math.ceil((bottom-top-2*pad)*sy))
  }
  gl.enable(gl.SCISSOR_TEST)
  clip(6)
  gl.disable(gl.DEPTH_TEST)
  gl.bindFramebuffer(gl.FRAMEBUFFER,temp)
  if(w!==width||h!==height){
   width=w;height=h
   gl.bindTexture(gl.TEXTURE_2D,horizontal)
   gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null)
   gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,horizontal,0)
  }
  gl.viewport(0,0,w,h)
  gl.useProgram(row);gl.uniform1f(selected,id/255)
  rows(ids,w,h)
  gl.bindFramebuffer(gl.FRAMEBUFFER,null)
  gl.viewport(0,0,gl.drawingBufferWidth,gl.drawingBufferHeight)
  gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA)
  clip(12,gl.drawingBufferWidth/w,gl.drawingBufferHeight/h)
  stroke(horizontal,w,h)
  gl.disable(gl.SCISSOR_TEST)
  gl.disable(gl.BLEND)
 }
}
