import { horizon, tilt } from "./gravity"
import { segments } from "./wake"

export const vertex = `
attribute vec4 grain;
attribute vec4 target;
uniform float blend, phase, impulse;
uniform vec2 screenSize, origin;
uniform bool moving;
uniform vec4 strokes[${segments}];
uniform float forces[${segments}];
uniform float time, dpr, fit, orbitFit, center;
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
  float compact=1.-smoothstep(440.,760.,screenSize.x);
  float drift=.024*sin(6.28*x-time*.46)+.012*sin(10.*x+time*.52+grain.w*.67);
  p.y+=drift+.003*sin(time*.67+grain.x+z);
  p.y=.5+(p.y-.5)*fit;
  float gain=1.;

  if(blend>0. || phase>0.){
    float distanceFromTap=length(position.xy-origin);
    float front=distanceFromTap-1.75*blend;
    float spark=impulse*exp(-front*front*170.);
    gain+=spark*.65;
    p+=.1*spark*(origin-p);

    // Match diskHeight() in the canvas renderer. Let the particles orbit
    // faster near the core, keeping the silhouette and photon ring fixed.
    float r=target.y;
    float a=target.x+time*.059/pow(r,.83);
    float dx=r*cos(a), s=sin(a);
    float width=.116+.14*r;
    float lift=s<0.? .103-.105*r : 0.;
    float dy=s*(.227*r+lift*exp(-dx*dx/(width*width)))+target.z;
    vec2 orbit=rotatePoint(vec2(dx,dy),${tilt})*orbitFit*screenSize.y/screenSize;
    gain*=1.-.18*blend*dx/r;
    // Stagger the rotation by fold and distance. The outer streams take
    // the long arc while the inner grains lead the turn.
    float delay=clamp(.78-abs(x-.5)*2.45-distanceFromTap*.27+.09*z,-.78,.78);
    float m=blend+delay*blend*(1.-blend);
    float part=fract(phase);
    float turn=phase+delay*part*(1.-part);
    float axis=.79*mix(fit,orbitFit,m);
    vec2 local=mix(p-.5,-orbit,m);
    local.y/=axis;
    local=rotatePoint(local,PI*turn);
    local.y*=axis;
    local*=1.-1.06*part*(1.-part)*clamp(screenSize.x/screenSize.y-.7,0.,1.);
    p=.5+local;
    float tip=smoothstep(.365,.47,abs(x-.5));
    gain*=mix(1.,target.w,m)*(1.-tip*4.*part*(1.-part));
  }
  p.y+=center-.5;
  if(moving){
    vec2 pixel=p*screenSize;
    float width=clamp(screenSize.x*.033,23.,51.);
    vec2 offset=vec2(0.);
    float best=0.;
    // Part grains across the swept path, carrying a little momentum
    // downstream. Each grain has its own drag and lateral drift.
    for(int i=0;i<${segments};i++){
      if(forces[i]<.018) continue;
      vec4 stroke=strokes[i];
      vec2 v=stroke.zw-stroke.xy;
      vec2 a=pixel-stroke.xy;
      float len2=max(dot(v,v),1.);
      vec2 d=a-v*clamp(dot(a,v)/len2,0.,1.);
      float falloff=max(0.,1.-dot(d,d)/(width*width));
      float force=forces[i]*falloff*falloff;
      if(force>best){
        best=force;
        vec2 tangent=v*inversesqrt(len2);
        vec2 normal=vec2(-tangent.y,tangent.x);
        float seed=fract(grain.x*17.34+grain.z*5.7);
        float side=sign(dot(d,normal)+z*3.);
        offset=normal*side*(.2+.72*seed)+tangent*(.15+.28*z);
      }
    }
    float clearance=smoothstep(${horizon},.2,length((p-vec2(.5,center))*screenSize)/(screenSize.y*orbitFit));
    p+=offset*best*width*mix(1.,.38*clearance,blend)/screenSize;
  }
  gl_Position=vec4(p.x*2.-1.,1.-p.y*2.,z*.01,1.);
  gl_PointSize=max(1.,grain.z*dpr*(1.-.28*compact));
  vLight=grain.y*(.95+.09*z)*gain*(1.-compact*.18);
}`

export const fragment = `
varying float vLight;
void main(){
  float r=length(gl_PointCoord-.5)*2.;
  gl_FragColor=vec4(vec3(1.),vLight*(1.-smoothstep(.05,1.,r)));
}`
