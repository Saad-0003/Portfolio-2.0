export const vertex = `
attribute vec4 grain;
attribute vec4 target;
uniform float blend, travel;
uniform vec2 screenSize;
uniform vec2 mouse;
uniform vec2 velocity;
uniform float pull, time, dpr, fit;
varying float vLight;

void main(){
  vec2 p=position.xy;
  float x=p.x, z=position.z;
  float shift=grain.w*.52+z*.35;
  p.y+=.009*sin(13.*x+time*.56+shift)+.006*cos(21.*x-time*.39+z)+.0015*sin(time*.7+grain.x);
  p.x+=.0025*cos(time*.31+x*15.+z+shift);
  vec2 node=target.xy;
  node.y+=.003*sin(time*.73+node.x*14.);
  node.x+=.002*cos(time*.54+node.y*11.);
  p=mix(p,node,blend);
  float aspect=clamp(screenSize.y/screenSize.x,.52,1.25);
  p.y=.5+(p.y-.5)*mix(fit,1.,blend);
  if(aspect>1.) p.x=.5+(p.x-.5)*mix(1.,1.06,blend);
  vec2 delta=(mouse-p)*screenSize/screenSize.x;
  float local=exp(-dot(delta,delta)*95.)*pull;
  p+=(delta*.34+velocity*.07)*local*screenSize.x/screenSize;
  float arc=1.19-.25*pow(x-.5,2.);
  float carry=smoothstep(.04,.8,travel)*step(grain.w,1.);
  p.y=mix(p.y,arc+position.z*.032,carry);
  gl_Position=vec4(p.x*2.-1.,1.-p.y*2.,z*.01,1.);
  gl_PointSize=max(1.,grain.z*dpr);
  float gain=target.w;
  if(target.z>=0.){
    float impulse=exp(-pow(abs(target.z-fract(time*.21+floor(target.x*5.)*.21))*16.,2.));
    gain*=smoothstep(.4,.92,blend)*(1.+2.*local+1.3*impulse*smoothstep(.8,1.,blend));
  }
  vLight=(1.-travel*.82)*grain.y*(.95+.09*z+.24*local)*mix(1.,gain,blend);
}`

export const fragment = `
varying float vLight;
void main(){
  float r=length(gl_PointCoord-.5)*2.;
  gl_FragColor=vec4(vec3(1.),vLight*(1.-smoothstep(.05,1.,r)));
}`
