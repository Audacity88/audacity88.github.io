const head = `#version 300 es
precision highp float;
`;
const noise = `
// Value noise: hash the eight lattice corners around a point, then blend them.
float corner(ivec3 c){uvec3 u=uvec3(c+4096);uint h=u.x+u.y*8191u+u.z*131071u;h^=h>>11;h*=2654435769u;h^=h>>15;h*=1540483477u;h^=h>>13;return float(h>>8)/16777216.;}
float noise(vec3 p){ivec3 c=ivec3(floor(p));vec3 f=smoothstep(0.,1.,fract(p));float sum=0.;
  for(int i=0;i<8;i++){ivec3 o=ivec3(i&1,(i>>1)&1,i>>2);vec3 w=mix(1.-f,f,vec3(o));sum+=corner(c+o)*w.x*w.y*w.z;}
  return sum;}
float fbm(vec3 p){return noise(p)*.55+noise(p*2.1+3.)*.28+noise(p*4.3+7.)*.17;}
`;
const bayer = `
// Ordered-dither threshold: interleave the low bits of x^y and y, most significant first.
float ordered(vec2 p,int bits){ivec2 c=ivec2(p);int v=0;
  for(int i=0;i<bits;i++){int x=(c.x>>i)&1,y=(c.y>>i)&1;v=(v<<2)|((x^y)<<1)|y;}
  return (float(v)+.5)/float(1<<(2*bits));}
float bayer(vec2 p){return ordered(p,3);}
`;

export const meshVert = `${head}
layout(location=0) in vec3 aPos; layout(location=1) in vec3 aNor; layout(location=2) in vec3 aCol; layout(location=3) in vec3 aMat;
uniform mat4 uVP,uM; out vec3 vW,vN,vC,vO; flat out vec3 vMat;
void main(){vec4 w=uM*vec4(aPos,1.);vW=w.xyz;vN=mat3(uM)*aNor;vC=aCol;vO=aPos;vMat=aMat;gl_Position=uVP*w;}`;

// Alpha carries the bloom mask, so ordinary RGBA8 targets are enough.
export const meshFrag = `${head}${noise}
in vec3 vW,vN,vC,vO; flat in vec3 vMat; out vec4 o;
uniform vec3 uCam,uLight,uLightCol,uFillDir,uFillCol,uAmb,uRim,uPulseCol; uniform float uTime,uFill,uPulse,uFall,uBoost;
void main(){
  vec3 V=normalize(uCam-vW),N=normalize(vN); if(dot(N,V)<0.)N=-N;
  vec3 toL=uLight-vW; float d=length(toL); vec3 L=toL/d;
  float at=1./(1.+uFall*d*d);
  vec3 c=vC; float glow=vMat.x; int k=int(vMat.y+.5);
  if(k==2){float g=noise(floor(vO*13.)*.71);c*=.84+.3*g;c*=.92+.16*noise(vO*3.1);}
  if(k==1){float w=noise(floor(vO*9.)*.8+vec3(0,uTime*.45,0));c*=.86+.22*w;c+=smoothstep(.83,.95,w)*vec3(.24,.34,.36);}
  if(k==3){float lit=step(vMat.z,uFill);c=mix(vec3(.17,.15,.26),c,lit);glow*=lit;}
  if(k==4){glow*=.35+.65*step(.5,fract(uTime*.45+vMat.z));}
  if(k==6){
    float n=fbm(floor(vO*20.)/20.*1.15+vec3(uTime*.05)),m=noise(floor(vO*26.)/26.*4.+uTime*.12);
    c=mix(vec3(.60,.92,.05),vec3(.98,1.,.42),smoothstep(.34,.62,n));
    c=mix(c,vec3(1.,.72,.24),smoothstep(.60,.73,n)*.85);c+=(m-.5)*.14;
    float f=1.-max(dot(N,V),0.);c=mix(c,vec3(.93,1.,.55),f*f*.75);o=vec4(c,.62);return;}
  float dif=max(dot(N,L)*.82+.18,0.); vec3 H=normalize(L+V);
  vec3 light=uAmb+uLightCol*dif*at+uFillCol*max(dot(N,uFillDir)*.6+.4,0.);
  vec3 col=c*light;
  if(k==1)col+=uLightCol*pow(max(dot(N,H),0.),24.)*.35*at;
  col+=uRim*pow(1.-max(dot(N,V),0.),2.6);
  if(uPulse>=0.){float y=acos(clamp(normalize(vO).y,-1.,1.))/3.14159;
    float b=smoothstep(.055,0.,abs(y-uPulse))+smoothstep(.20,0.,uPulse-y)*step(y,uPulse)*.22;
    col+=uPulseCol*b*.85;glow=max(glow,b*.4);}
  col=mix(col,c,clamp(glow,0.,1.));
  o=vec4(col*uBoost,clamp(glow,0.,1.));
}`;

export const pointVert = `${head}
layout(location=0) in vec4 aP; layout(location=1) in vec4 aC;
uniform mat4 uVP; uniform vec3 uOff; uniform float uTime,uDpr,uH,uWorld,uSpin; out vec4 vC;
void main(){vec3 p=aP.xyz;
  if(uSpin!=0.){float r=length(p.xz),a=uTime*uSpin/sqrt(max(r,1.));float s=sin(a),c=cos(a);p.xz=mat2(c,s,-s,c)*p.xz;}
  gl_Position=uVP*vec4(p+uOff,1.);
  float tw=.72+.28*sin(uTime*1.7+aC.w*40.);
  float s=uWorld>0.?clamp(aP.w*uH/gl_Position.w,1.*uDpr,5.*uDpr):aP.w*uDpr;
  gl_PointSize=floor(s+.5);vC=vec4(aC.rgb*tw,1.);}`;
export const pointFrag = `${head} in vec4 vC; out vec4 o; void main(){o=vec4(vC.rgb,0.);}`;

export const ribbonVert = `${head}
layout(location=0) in vec3 aA; layout(location=1) in vec3 aB; layout(location=2) in vec2 aST;
uniform mat4 uVP; uniform vec2 uRes; uniform float uWidth; out float vT;
void main(){vec4 a=uVP*vec4(aA,1.),b=uVP*vec4(aB,1.);
  vec2 d=(b.xy/max(b.w,.01)-a.xy/max(a.w,.01))*uRes;d=length(d)>0.?normalize(d):vec2(1,0);
  a.xy+=vec2(-d.y,d.x)*aST.x*uWidth/uRes*a.w;vT=aST.y;gl_Position=a;}`;
export const ribbonFrag = `${head} in float vT; out vec4 o; uniform vec4 uCol; uniform float uTime,uDash;
void main(){float a=uCol.a; if(uDash>0.){float f=fract(vT*uDash-uTime*.8);a*=.22+.78*smoothstep(.62,.95,f);} o=vec4(uCol.rgb*a,0.);}`;

export const spriteVert = `${head}
uniform mat4 uVP; uniform vec3 uPos,uX,uY; out vec2 vU;
void main(){vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;vU=q;gl_Position=uVP*vec4(uPos+uX*q.x+uY*q.y,1.);}`;
export const spriteFrag = `${head} in vec2 vU; out vec4 o; uniform vec4 uCol; uniform float uInner;
void main(){float r=length(vU);if(r>1.)discard;
  float x=clamp((r-uInner)/(1.-uInner),0.,1.);float a=pow(1.-x,2.6)*uCol.a;o=vec4(uCol.rgb*a,0.);}`;

export const fullVert = `${head} out vec2 vU; void main(){vec2 q=vec2((gl_VertexID<<1)&2,gl_VertexID&2);vU=q;gl_Position=vec4(q*2.-1.,0.,1.);}`;

// Drawn at a low resolution and enlarged without filtering, which gives the pixel-art clouds.
export const skyFrag = `${head}${noise}${bayer} in vec2 vU; out vec4 o; uniform mat4 uInv; uniform vec2 uF,uShift; uniform float uTime;
void main(){vec2 n=(vU*2.-1.-uShift)/uF;vec3 d=normalize(mat3(uInv)*vec3(n,-1.));
  float a=fbm(d*2.6+vec3(4.,1.,9.)),b=fbm(d*3.4+vec3(11.,5.,2.)),band=exp(-pow(d.y*2.1+.25*sin(d.x*3.),2.));
  float t=bayer(gl_FragCoord.xy)-.5;
  float x=smoothstep(.50,.80,a)*(.45+band*.8);float y=smoothstep(.55,.82,b)*band;
  x=floor(x*5.+t*1.0+.5)/5.;y=floor(y*4.+t*1.0+.5)/4.;
  vec3 c=vec3(.0196,.0196,.0314)+vec3(.030,.035,.235)*max(x,0.)+vec3(.16,.03,.17)*max(y,0.);o=vec4(c,0.);}`;
export const copyFrag = `${head} in vec2 vU; out vec4 o; uniform sampler2D uTex; void main(){o=vec4(texture(uTex,vU).rgb,0.);}`;
export const brightFrag = `${head} in vec2 vU; out vec4 o; uniform sampler2D uTex; void main(){vec4 c=texture(uTex,vU);o=vec4(c.rgb*c.a,1.);}`;
export const blurFrag = `${head} in vec2 vU; out vec4 o; uniform sampler2D uTex; uniform vec2 uStep;
void main(){vec3 c=texture(uTex,vU).rgb*.227;
  c+=(texture(uTex,vU+uStep*1.385).rgb+texture(uTex,vU-uStep*1.385).rgb)*.316;
  c+=(texture(uTex,vU+uStep*3.231).rgb+texture(uTex,vU-uStep*3.231).rgb)*.0703;o=vec4(c,1.);}`;
export const postFrag = `${head}${bayer} in vec2 vU; out vec4 o; uniform sampler2D uTex,uGlow; uniform float uCell,uFade; uniform vec2 uRes;
void main(){vec2 cell=floor(gl_FragCoord.xy/uCell);float t=bayer(cell);
  vec2 cu=(cell+.5)*uCell/uRes;vec3 c=texture(uTex,vU).rgb;vec3 g=texture(uGlow,cu).rgb;
  g=floor(g*11.+t)/11.;c+=g*(1.-c*.55);
  c=floor(c*40.+bayer(floor(gl_FragCoord.xy/max(1.,uCell*.5))))/40.;
  vec2 v=vU*2.-1.;c*=1.-.20*dot(v*v,vec2(.8,1.));
  if(uFade>0.&&bayer(floor(gl_FragCoord.xy/(uCell*3.)))<uFade)c=vec3(0.);
  o=vec4(c,1.);}`;
