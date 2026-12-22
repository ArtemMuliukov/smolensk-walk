// OSM 114577749 in district coordinates. Model the shared garage wall only once.
const fence=[[186.81,520.76],[208.45,508.08],[222,531.2],[244.78,571.84],
 [241.96,576.02],[241.95,582.7],[239.38,584.01],[215.09,596.36],[156.28,538.12]]
const jade=0x315e57,teal=0x457a73,white=0xe6ddc9,red=0xb65a47,gold=0xe4ac4d,wood=0xb58456
const {cos,sin,atan2,hypot,PI}=Math

function garages(T,data){
  const g=data.buildings.find(b=>b.id==='114577734')
  if(!g)return
  Object.assign(g,{roof:'flat',style:'white_brick',roofTint:0x555656,h:3.26})
  const cv=document.createElement('canvas');cv.width=1024;cv.height=512
  const ctx=cv.getContext('2d')
  let seed=119
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  for(let i=0;i<4;i++){
    const x=i*256
    const wash=ctx.createLinearGradient(0,0,0,512)
    for(const [t,col] of [[0,'#a8a096'],[.11,'#e2e2df'],[.75,'#dfdfdf'],[1,'#87837e']])wash.addColorStop(t,col)
    ctx.fillStyle=wash;ctx.fillRect(x,0,256,512)
    for(let j=0;j<4600;j++){
      const u=x+random()*255,v=random()*512
      ctx.fillStyle=j%2?'#ffffff18':'#26211415'
      ctx.fillRect(u,v,.7+random()*2,1+random()*12)
    }
    for(let j=0;j<62;j++){
      const u=x+random()*250,v=j%3?507-random()**3*44:random()*30
      ctx.fillStyle='#77462a47';ctx.fillRect(u,v,random()*7,2+random()*28)
    }
    if(i!==3){
      ctx.fillStyle='#f9ebcecd';ctx.font='bold 20px Arial'
      ctx.fillText(['ГСК','А','Б'][i],x+30,70)
    }
  }
  const map=new T.CanvasTexture(cv);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
  const paint=new T.MeshStandardMaterial({map,vertexColors:true,metalness:.18,roughness:.72})
  g.elevation=c=>{
    const {box,soil,dz,L,point,face,foundation}=c
    box(L/2,3.18,.06,L+.1,.12,.19,0x676362)
    if(L<30||dz<0)return true
    const n=11,w=L/n
    for(let i=0;i<n;i++){
      const u=(i+.5)*w,base=soil(u)+.045,W=w-.29,H=2.28+.073*(i%3)
      const tint=[0x476665,0x6a6b63,0x703e32,0x686050,0x455662,0x597876,0x67463a][i%7]
      const foot=Math.min(soil(u-w/2),soil(u+w/2))-.25
      box(u,(base+foot)/2,.195,W,base-foot,.5,0x726f67)
      box(u,base+H/2,.055,W+.15,H+.15,.125,0x393834)
      for(const s of [-1,1]){
        const mid=u+s*W*.25
        box(mid,base+H/2,.127,W/2-.022,H,.044,tint)
        const left=mid-W*.25+.014,right=mid+W*.25-.014,j=(s>0?3:i%4)*.25
        face(paint,[point(left,base,.151),point(right,base,.151),point(right,base+H,.151),point(left,base+H,.151)],
          [j+.004,.01,j+.246,.01,j+.246,.99,j+.004,.99],tint)
        for(const y of [.27,H-.34])box(u+s*(W/2-.036),base+y,.17,.086,.2,.068,0x393936,true)
        for(let j=1;j<=4;j++)box(u+s*W*j/10,base+H/2,.16,.022,H-.035,.027,tint,true)
        for(let j=0;j<4;j++)box(u+s*.92,base+H-.33+j*.045,.165,.29,.02,.016,0x292d2b,true)
        if(i%3===0)box(u+s*.69,base+H/2,.178,.054,H,.04,0x383d3a,true)
      }
      box(u,base+1.12,.177,.34,.1,.049,0x363838,true)
      box(u+.08,base+1.03,.22,.07,.111,.06,0xada084,true)
      box(u,base+H+.14,.175,W+.28,.068,.47,0x646467)
      const apron=(x,d,y)=>point(x,soil(x,d)+y,d)
      face(foundation,[apron(u-W/2,.42,.074),apron(u+W/2,.42,.074),apron(u+W/2,1.15,.016),apron(u-W/2,1.15,.016)],
        [0,0,1,0,1,.29,0,.29],0xb0aaa2)
    }
    return true
  }
}

export function owlgarden(T,scene,data,kit,obstacles,level){
  garages(T,data)
  const {box,pole}=kit
  // The regional height raster has no samples beneath most of the canopy in
  // this block. Restore sparse groups along the visible tree lines.
  const canopy=[[172,538,11],[175,545,9],[182,538,12],[184,552,8.2],[179,541,7],
    [190,543,12.4],[193,537,9.3],[192,561,10.8],[189,564,7.3],[199,580,9.5],
    [205,582,8],[211,588,9],[214,591,7],[221,517,10],[225,527,8.7],
    [237,549,10.2],[242,554,11.6],[248,563,10],[244,567,8.3],[247,575,8.9],
    [202,517,2.4],[215,585,2.1],[181,538,2.5],[193,555,2.1],[234,587,2.4]]
  for(const [i,[x,z,h]] of canopy.entries()){
    if(data.sites.some(([a,b])=>(x-a)**2+(z-b)**2<3.6))continue
    data.sites.push([x,z,h,11256+i])
    if(h>3)obstacles.push([x,z,h*.016])
  }
  function line(a,b,start,end,gate=false){
    const ang=atan2(b[1]-a[1],b[0]-a[0]),C=cos(ang),S=sin(ang)
    const X=u=>a[0]+u*C,Z=u=>a[1]+u*S
    const n=Math.ceil((end-start)/2.52),step=(end-start)/n
    for(let i=0;i<=n;i++){
      const u=start+i*step,big=gate&&(i===0||i===n),x=X(u),z=Z(u)
      const wide=big?.23:.086
      box(x,.87,z,wide,big?2.16:1.9,wide,jade,ang)
      box(x,big?1.98:1.844,z,wide+.038,.061,wide+.038,0x637b70,ang)
      box(x,.073,z,wide+.094,.29,wide+.094,0x847f71,ang)
      if(i===n)break
      const m=u+step/2
      for(const y of [.26,1.45])box(X(m),y,Z(m),step+.008,.048,.054,jade,ang)
      const k=Math.max(2,Math.round(step/.155))
      for(let j=1;j<k;j++){
        const d=u+step*j/k,h=1.57+.092*sin(j/k*PI)
        box(X(d),h/2+.065,Z(d),.023,h-.11,.032,i%4?teal:jade,ang)
      }
      for(let j=0;j<=5;j++){
        const d=u+step*j/5
        obstacles.push([X(d),Z(d),.112])
      }
    }
  }
  for(let i=0;i<8;i++){
    const a=fence[i],b=fence[i+1],L=hypot(b[0]-a[0],b[1]-a[1])
    if(i===7){
      // A level walk-through opening facing the public lane.
      const m=L*.364
      line(a,b,0,m-1.6,true);line(a,b,m+1.6,L,true)
    }else line(a,b,0,L)
  }
  // Local coordinates parallel to the street and normal to the school wall.
  function frame(x,z,a){
    const C=cos(a),S=sin(a)
    const at=(u,v)=>[x+C*u-S*v,z+S*u+C*v]
    function block(u,y,v,w,h,d,col,turn=0){
      const [X,Z]=at(u,v);box(X,y,Z,w,h,d,col,a+turn)
    }
    function post(u,v,h,d,col){
      const [X,Z]=at(u,v);pole(X,h/2-.03,Z,d,h+.06,d,col)
    }
    const stop=(u,v,r)=>{const [X,Z]=at(u,v);obstacles.push([X,Z,r])}
    return {at,block,post,stop}
  }
  function veranda(x,z,a,colour){
    const {block,post,stop}=frame(x,z,a)
    for(const s of [-1,1])for(const v of [-1.6,1.6]){
      post(s*2.88,v,2.4,.109,jade);stop(s*2.88,v,.1)
      block(s*2.88,.12,v,.22,.31,.22,0x938775)
    }
    for(let j=0;j<12;j++){
      block(0,.15+j*.136,-1.58,5.75,.125,.061,j%3===0?colour:white)
      for(const s of [-1,1])block(s*2.89,.15+j*.136,-.42,.061,.125,2.27,j%3===0?colour:white)
    }
    for(let j=-5;j<=5;j++)stop(j*.54,-1.56,.14)
    for(const s of [-1,1])for(let j=0;j<5;j++)stop(s*2.86,-1.4+j*.48,.12)
    for(const s of [-1,1]){
      block(0,2.31,s*1.63,6.18,.17,.12,white)
      block(s*2.88,2.29,0,.12,.15,3.42,white)
    }
    block(0,2.444,0,6.42,.122,3.97,0x635852)
    for(let j=-8;j<=8;j++)block(j*.37,2.52,0,.047,.05,3.95,0x746966)
    for(let i=0;i<4;i++)block(0,.43,-1.19+i*.109,5.23,.061,.103,wood)
    for(let i=-2;i<=2;i++){block(i*1.22,.195,-1.03,.11,.44,.36,jade);stop(i*1.22,-1.03,.28)}
  }
  veranda(200.2,564.2,-2.09,0x5b8880)
  veranda(208.6,578.8,-2.09,0x9e5040)
  function sand(x,z){
    const {block,stop}=frame(x,z,-.52)
    block(0,.023,0,3.94,.085,3.07,0xc3a77c)
    for(const s of [-1,1]){
      block(s*2,.145,0,.094,.36,3.31,jade);block(0,.145,s*1.58,3.97,.36,.096,red)
      block(s*2,.348,0,.22,.064,3.4,gold);block(0,.348,s*1.58,3.84,.064,.208,wood)
      for(let k=-2;k<=2;k++){stop(k*.81,s*1.58,.22);stop(s*2,k*.69,.21)}
    }
  }
  sand(186.6,548.4)
  // Low wooden balance trail and a painted climbing ladder.
  for(let j=0;j<9;j++){
    const x=191+j*.77,z=528.8-j*.42,h=.21+.08*sin(j*.95)
    pole(x,h/2-.04,z,.34,h+.08,.34,wood)
    pole(x,h,z,.35,.045,.35,[gold,jade,red][j%3]);obstacles.push([x,z,.17])
  }
  const ladder=frame(196.5,554.2,-.51)
  for(const s of [-1,1]){
    ladder.post(s*1.12,0,1.64,.073,teal)
    ladder.stop(s*1.12,0,.16)
  }
  for(let j=1;j<=6;j++)ladder.block(0,.25*j,0,2.22,.045,.045,[red,jade,gold][j%3])
  for(let j=-1;j<=1;j++)ladder.stop(j*.56,0,.14)
  const gardens=[[193.2,551.6,1.7,.92],[211.2,558.6,2.02,2.02],[199.9,574.1,1.41,.84],[199.8,525.5,1.5,.87],
    [228.12,548.24,1.14,.72],[231.71,554.2,1.19,.77],[191.12,574.2,1.07,.6],[195,578.05,1.07,.6]]
  for(let j=0;j<36;j++){
    const a=2*PI*j/36
    box(211.2+2.03*cos(a),.059,558.6+2.03*sin(a),.351,.155,.125,0xb5af9c,a+PI/2)
  }
  return gardens
}

// Packed gravel between the gate and the porch. Render with the ground so the
// existing wetness, evening illumination and seasonal coverage remain continuous.
export const owlPaving=`
  if(p.x>166. && p.x<240. && p.y>515. && p.y<592.){
    vec2 g=p-vec2(193.68,575.16);
    vec2 v=vec2(14.1,-9.6);
    float d=length(g-v*clamp(dot(g,v)/dot(v,v),-.42,1.));
    vec2 axis=vec2(.866,-.5);
    vec2 wing=vec2(dot(p-vec2(207.78,565.56),axis),dot(p-vec2(207.78,565.56),vec2(.5,.866)));
    d=min(d,length(wing-vec2(0.,clamp(wing.y,-28.,26.))));
    vec2 branch=p-vec2(203.,557.3);
    vec2 arm=vec2(-16.4,-8.9);
    d=min(d,length(branch-arm*clamp(dot(branch,arm)/dot(arm,arm),0.,1.)));
    d=min(d,abs(length(p-vec2(211.2,558.6))-3.2));
    d=min(d,length(wing-vec2(clamp(wing.x,0.,8.5),-4.25)));
    d=min(d,length(wing-vec2(22.8,clamp(wing.y,-49.,15.))));
    d=min(d,length(wing-vec2(clamp(wing.x,20.8,23.),-3.65)));
    float walk=1.-smoothstep(1.02,1.21,d+.13*(grain-.5));
    path=max(path,walk);
    pavement=mix(pavement,mix(grit,brick,.32)*.87,walk);
    vec2 yard=p-vec2(186.6,548.4);
    float play=1.-smoothstep(3.2,4.1,length(yard)+.25*grain);
    lawn=mix(lawn,mix(sludge,grit,.39),play*.82);
  }
`
