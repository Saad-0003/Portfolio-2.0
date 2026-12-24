export const vertex = `
attribute vec4 grain;
attribute vec4 target;
uniform float blend, phase, impulse, light;
uniform vec2 screenSize, mouse, origin, center;
uniform float pull, time, dpr, fit, orbitFit;
varying float vLight;

const float PI = 3.14159265;
// Positive angles turn clockwise before the clip-space Y flip.
vec2 rotatePoint(vec2 p, float angle) {
  float c=cos(angle), s=sin(angle);
  return vec2(c*p.x-s*p.y, s*p.x+c*p.y);
}
void main(){
  vec2 p=position.xy;
  float x=p.x, z=position.z;
  float shift=grain.w*.52+z*.35;
  p.y+=.009*sin(13.*x+time*.56+shift)+.006*cos(21.*x-time*.39+z)+.0015*sin(time*.7+grain.x);
  p.x+=.0025*cos(time*.31+x*15.+z+shift);
  p.y=.5+(p.y-.5)*fit;
  float gain=1.;

  // Scatter individual grains with independent bearings. No displacement
  // of an entire sheet, periodic ripple, cursor lens or hover highlight.
  if(pull>0.001 && blend<1.){
    vec2 delta=(p-mouse)*screenSize;
    float radius=clamp(screenSize.x*.061,45.,98.);
    float strength=max(0.,1.-dot(delta,delta)/(radius*radius));
    vec2 scatter=vec2(cos(grain.x), sin(grain.x));
    p+=(scatter*.24+delta/radius*.55)*radius*strength*strength*pull/screenSize;
  }

  if(blend>0. || phase>0.){
    float distanceFromTap=length(position.xy-origin);
    float front=distanceFromTap-1.75*blend;
    float spark=impulse*exp(-front*front*170.);
    gain+=spark*.65;
    p+=.1*spark*(origin-p);

    vec2 orbit=target.xy-vec2(.51,.5);
    if(target.z>0.){
      vec2 axes=vec2(.052,.046);
      orbit=rotatePoint(orbit/axes,time*target.z)*axes;
    } else {
      float stream=-target.z;
      float current=sin(stream*2.2-time*.82+z*.25);
      orbit=rotatePoint(orbit,.018*current);
      gain+=.17*blend*current;
    }
    orbit.y*=orbitFit;
    // Stagger the rotation by fold and distance. The outer streams take
    // the long arc while the inner grains lead the turn.
    float delay=clamp(.78-abs(x-.5)*2.45-distanceFromTap*.27+.09*z,-.78,.78);
    float m=blend+delay*blend*(1.-blend);
    float part=fract(phase);
    float turn=phase+delay*part*(1.-part);
    float axis=.58*mix(fit,orbitFit,m);
    vec2 local=mix(p-.5,-orbit,m);
    local.y/=axis;
    local=rotatePoint(local,PI*turn);
    local.y*=axis;
    float follow=1.-smoothstep(.13,.44,abs(orbit.x));
    p=.5+local+m*(center*follow+vec2(.01,0.));
    float tip=smoothstep(.365,.47,abs(x-.5));
    gain*=mix(1.,target.w,m)*(1.-tip*4.*part*(1.-part));
  }
  gl_Position=vec4(p.x*2.-1.,1.-p.y*2.,z*.01,1.);
  gl_PointSize=max(1.,grain.z*dpr);
  vLight=grain.y*(.95+.09*z)*gain*(1.+light*.18);
}`

export const fragment = `
uniform float light;
varying float vLight;
void main(){
  float r=length(gl_PointCoord-.5)*2.;
  vec3 graphite=mix(vec3(.045,.063,.102),vec3(.27,.31,.38),smoothstep(.18,.93,vLight));
  gl_FragColor=vec4(mix(vec3(1.),graphite,light),vLight*(1.-smoothstep(.05,1.,r)));
}`
