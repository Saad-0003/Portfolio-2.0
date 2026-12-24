import { segments } from "./wake"

export const vertex = `
attribute vec4 grain;
attribute vec4 target;
uniform float blend, phase, impulse, light;
uniform vec2 screenSize, origin;
uniform bool moving;
uniform vec4 strokes[${segments}];
uniform float forces[${segments}];
uniform float time, dpr, fit, orbitFit;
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
  float shift=grain.w*.52+z*.35;
  p.y+=.009*sin(13.*x+time*.56+shift)+.006*cos(21.*x-time*.39+z)+.0015*sin(time*.7+grain.x);
  p.x+=.0025*cos(time*.31+x*15.+z+shift);
  p.y=.5+(p.y-.5)*fit;
  float gain=1.;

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
    // A narrow accretion band with a brighter approaching side. The
    // outer filaments feed into the same elliptical opening.
    vec2 disk=orbit/vec2(.052,.046);
    float radius=length(disk);
    float band=exp(-abs(radius-1.13)*7.);
    float facing=clamp(.48-.4*disk.x+.22*disk.y,.07,1.);
    gain+=blend*band*(.45+1.8*facing);
    // Curl the inner streams around the eye on narrow displays. Rotate in
    // elliptical coordinates to preserve the opening and feather the tails.
    if(compact>0.){
      float curl=compact*(.68-.96*smoothstep(1.1,8.5,radius));
      orbit=rotatePoint(disk,curl)*vec2(.052,.046);
      gain*=1.-compact*blend*smoothstep(7.8,9.5,radius);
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
    p=.5+local+vec2(.01*m,0.);
    float tip=smoothstep(.365,.47,abs(x-.5));
    gain*=mix(1.,target.w,m)*(1.-tip*4.*part*(1.-part));
  }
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
    float clearance=smoothstep(1.02,1.6,length((p-vec2(.51,.5))/vec2(.052,.046*orbitFit)));
    p+=offset*best*width*mix(1.,.38*clearance,blend)/screenSize;
  }
  gl_Position=vec4(p.x*2.-1.,1.-p.y*2.,z*.01,1.);
  gl_PointSize=max(1.,grain.z*dpr*(1.-.09*compact));
  vLight=grain.y*(.95+.09*z)*gain*(1.-light*.07)*(1.+compact*(.33+.2*blend));
}`

export const fragment = `
uniform float light;
varying float vLight;
void main(){
  float r=length(gl_PointCoord-.5)*2.;
  vec3 graphite=vec3(mix(.12,.28,smoothstep(.16,.95,vLight)));
  gl_FragColor=vec4(mix(vec3(1.),graphite,light),vLight*(1.-smoothstep(.05,1.,r)));
}`
