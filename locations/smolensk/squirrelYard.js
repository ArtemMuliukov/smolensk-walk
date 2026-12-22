// Enclosure of kindergarten 66, OSM 114577721, in district coordinates.
const boundary=[[64.49,371.45],[78.88,396.99],[133.39,364.31],[115.98,335.27],[87.29,331.41]]
const gate=[107.8,379.65],porch=[106.2,373.8]
const iron=0x57534c,green=0x687449,red=0xa04d37,wood=0xb18050,cream=0xe0caa1,roof=0x595c5d
const {hypot,cos,sin,atan2,ceil}=Math

export function squirrelYard(T,scene,data,tex,obstacles,kit,level){
  const {box,ball,pole,beam,part}=kit
  // Separate three generated boundary trees from the steel bars while
  // preserving the tree line and keeping the trunks inside the enclosure.
  for(const [x,z,X,Z] of [[77.82,395.17,78.58,394.74],[83.33,394.48,82.89,393.75],[104,333.86,104,334.71]]){
    const site=data.sites.find(([u,v,h])=>h>3&&hypot(u-x,v-z)<.15)
    if(!site)continue
    const collision=obstacles.find(([u,v,r])=>u===site[0]&&v===site[1]&&r===site[2]*.016)
    site[0]=X;site[1]=Z
    if(collision){collision[0]=X;collision[1]=Z}
  }
  function local(x,z,a){
    const c=cos(a),s=sin(a)
    const at=(u,y,v)=>[x+c*u-s*v,y,z+s*u+c*v]
    return {
      at,
      block:(u,y,v,w,h,d,color,rx=0)=>box(...at(u,y,v),w,h,d,color,a,rx),
      round:(u,y,v,w,h,d,color)=>pole(...at(u,y,v),w,h,d,color),
      stop:(u,v,r)=>{const [X,,Z]=at(u,0,v);obstacles.push([X,Z,r])}
    }
  }
  // The mapped boundary follows the long, oblique southern access lane.
  // Short rail bays follow the grade individually.
  for(let i=0;i<boundary.length;i++){
    const [x,z]=boundary[i],[X,Z]=boundary[(i+1)%boundary.length]
    const length=hypot(X-x,Z-z),a=atan2(Z-z,X-x)
    const {at,block,stop}=local(x,z,a)
    const door=(gate[0]-x)*cos(a)+(gate[1]-z)*sin(a)
    const runs=i===1 ? [[0,door-1.6],[door+1.6,length]] : [[0,length]]
    for(const [from,to] of runs){
      const count=ceil((to-from)/2.28),step=(to-from)/count
      for(let j=0;j<count;j++){
        const u=from+j*step,mid=u+step/2
        block(u,.785,0,.088,1.81,.088,iron)
        block(u,1.678,0,.103,.057,.103,green)
        for(const y of [.22,1.33])beam(at(u,y,0),at(u+step,y,0),.043,iron)
        for(let k=1;k<11;k++)block(u+k*step/11,.823,0,.028,1.51,.031,k%4===0?green:iron)
        for(let k=0;k<ceil(step/.36);k++)stop(u+k*step/ceil(step/.36),0,.1)
        block(mid,.056,0,step-.12,.13,.181,0x8d8980)
      }
    }
    if(i===1){
      for(const side of [-1,1]){
        const jamb=door+side*1.6
        block(jamb,.89,0,.16,2.1,.16,iron)
        block(jamb,1.94,0,.199,.073,.199,green)
        block(jamb,.16,0,.254,.33,.23,0xa39a8b)
        stop(jamb,0,.13)
        // Leaves are folded inside the yard so the approach remains open.
        const [gx,,gz]=at(jamb,0,0)
        const leaf=local(gx,gz,a-Math.PI/2)
        for(const y of [.26,1.4])leaf.block(.755,y,0,1.5,.051,.041,green)
        for(let j=0;j<9;j++)leaf.block(.052+j*.177,.85,0,.031,1.45,.035,iron)
        for(let j=0;j<5;j++)leaf.stop(j*.37,0,.103)
      }
    }
  }

  function shelter(x,z,a,w,d,tint){
    const {block,stop,at}=local(x,z,a)
    block(0,.1,0,w,.23,d,0xa9a199)
    block(0,2.46,0,w+.57,.105,d+.58,roof,-.17)
    for(let i=0;i<=Math.floor(w/.34);i++)
      block(i*.34-w/2,2.518,0,.026,.031,d+.6,0x737576,-.17)
    for(const side of [-1,1]){
      for(const v of [-1,1]){
        const u=side*(w/2-.16),t=v*(d/2-.18)
        block(u,1.16,t,.122,2.45,.122,cream)
        block(u,.141,t,.2,.29,.2,0x84796d)
        stop(u,t,.13)
      }
      block(side*(w/2-.117),.68,-d*.13,.09,1.05,d*.66,tint)
      block(side*(w/2-.107),1.19,-d*.13,.13,.062,d*.69,cream)
    }
    for(let i=0;i<ceil(w/.137);i++){
      const u=(i+.5)*w/ceil(w/.137)-w/2
      block(u,1.21,-d/2+.116,.128,2.13,.061,i%5===0?cream:tint)
      if(i%3===0)stop(u,-d/2+.116,.121)
    }
    for(const side of [-1,1])for(let i=0;i<ceil(d*.66/.37);i++)
      stop(side*(w/2-.117),-d*.44+i*.37,.12)
    block(0,.46,-d/2+.43,w-.42,.096,.32,wood)
    block(0,.25,-d/2+.43,w-.48,.22,.11,iron)
    beam(at(-w*.49,2.25,d*.44),at(w*.49,2.25,d*.44),.083,cream)
  }
  const playAngle=-.55
  shelter(96.8,340.8,playAngle,6.45,3.8,0x9d713b)
  shelter(115.8,345.65,.99,5.25,3.62,0x718283)

  // A low play train has room for children in the open carriage and cab.
  {
    const {at,block,stop}=local(102.4,348.55,playAngle)
    block(-.96,.29,0,1.83,.21,.92,wood)
    block(.98,.26,0,1.66,.19,.91,green)
    block(-.31,.882,0,.062,.938,.91,red)
    block(-.69,1.43,0,.9,.084,1.027,red)
    for(const side of [-1,1]){
      block(-.98,.844,.398*side,.066,1.2,.063,red)
      block(.99,.48,.384*side,1.5,.32,.067,green)
      block(.99,.67,.385*side,1.51,.077,.089,cream)
      for(const u of [-1.6,-.4,.46,1.53])
        part('pole',...at(u,.262,.504*side),.365,.08,.365,iron,playAngle,Math.PI/2)
    }
    part('pole',...at(-1.39,.6,0),.552,.85,.552,red,playAngle,0,Math.PI/2)
    pole(...at(-1.57,.96,0),.138,.32,.138,iron)
    ball(...at(-1.82,.6,0),.109,.158,.158,cream)
    block(.15,.239,0,.53,.069,.11,iron)
    for(let u=-1.64;u<1.6;u+=.42)stop(u,0,.35)
  }

  // Sandbox with solid bench ledges. Low flowers mark the entrance corners.
  {
    const {block,stop}=local(78.1,375.8,.98)
    block(0,.065,0,2.2,.15,1.8,0xb5a076)
    for(const side of [-1,1]){
      block(0,.178,.89*side,2.32,.292,.116,wood)
      block(1.11*side,.185,0,.12,.305,1.86,wood)
      block(1.11*side,.34,0,.26,.081,1.96,red)
      for(let j=-2;j<=2;j++)stop(j*.43,.89*side,.12)
      stop(1.11*side,0,.15)
    }
  }
  for(const [x,z,r] of [[113.5,374.15,1.05],[101.1,380.95,.88],[96.3,354.45,1.25]]){
    const {at,round}=local(x,z,0)
    round(0,.058,0,2*r,.15,2*r,0xa1927e)
    round(0,.139,0,1.83*r,.063,1.83*r,0x554633)
    for(let i=0;i<23;i++){
      const a=i*2.399963,span=r*.82*Math.sqrt((i+.5)/23),u=cos(a)*span,v=sin(a)*span
      const h=.14+.06*(i%4)
      pole(...at(u,.16+h/2,v),.025,h,.025,green)
      ball(...at(u,.16+h,v),.11,.073,.105,[0xba612e,0xd4a331,0xc0ad76][i%3])
    }
  }
  for(const [x,z,a] of [[90.4,351,playAngle],[117.4,365.65,1.02]]){
    const {block,stop}=local(x,z,a)
    for(let j=0;j<4;j++)block(0,.425,(j-1.5)*.094,1.55,.058,.081,wood)
    for(let j=0;j<3;j++)block(0,.65+j*.083,-.198,1.55,.064,.043,wood)
    for(const u of [-.57,.57]){
      block(u,.19,0,.07,.53,.31,iron)
      block(u,.595,-.201,.066,.542,.061,iron)
      stop(u,0,.175)
    }
  }
}

// Coordinates in the ground shader are the same east/south axes as the yard.
export const squirrelPaving=`
  if(p.x>75. && p.x<125. && p.y>338. && p.y<385.){
    vec2 g=p-vec2(${gate[0]},${gate[1]});
    vec2 v=vec2(${(porch[0]-gate[0]).toFixed(2)},${(porch[1]-gate[1]).toFixed(2)});
    float d=length(g-v*clamp(dot(g,v)/dot(v,v),-.52,.81));
    vec2 q=p-vec2(99.2,380.9);
    vec2 w=vec2(13.45,-8.56);
    d=min(d,length(q-w*clamp(dot(q,w)/dot(w,w),0.,1.)));
    vec2 fore=p-vec2(102.36,379.16);
    vec2 apron=vec2(dot(fore,vec2(.855,-.518)),dot(fore,vec2(.518,.855)));
    float terracing=min(11.65-abs(apron.x),2.27-abs(apron.y));
    float walk=max(1.-smoothstep(.89,1.1,d+.08*(grain-.5)),smoothstep(-.1,.16,terracing));
    path=max(path,walk);
    pavement=mix(pavement,mix(grit,brick,.21)*.87,walk);
    vec2 train=p-vec2(102.4,348.55);
    float playsand=1.-smoothstep(2.6,3.35,length(train)+.22*grain);
    lawn=mix(lawn,mix(sludge,grit,.59),playsand*.84);
  }
`
