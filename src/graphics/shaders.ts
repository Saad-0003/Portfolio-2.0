export const vertex = `
attribute vec4 grain;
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
  p.y=.5+(p.y-.5)*fit;
  vec2 delta=(mouse-p)*screenSize/screenSize.x;
  float local=exp(-dot(delta,delta)*95.)*pull;
  p+=(delta*.34+velocity*.07)*local*screenSize.x/screenSize;
  gl_Position=vec4(p.x*2.-1.,1.-p.y*2.,z*.01,1.);
  gl_PointSize=max(1.,grain.z*dpr);
  vLight=grain.y*(.95+.09*z+.24*local);
}`

export const fragment = `
varying float vLight;
void main(){
  float r=length(gl_PointCoord-.5)*2.;
  gl_FragColor=vec4(vec3(1.),vLight*(1.-smoothstep(.05,1.,r)));
}`
