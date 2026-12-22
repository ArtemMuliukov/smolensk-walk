export function gardenLandmarks(T,scene,data,tex,obstacles,kit,level){
  const {sin,cos,PI,hypot,atan2}=Math
  const iron=0x293d39,bronze=0x39423b,limestone=0xcebea1,oak=0x805133
  data.paving+=`
    if(p.x< -620. && p.x> -701. && p.y< -30. && p.y> -108.){
      vec2 fd=p-vec2(-677.55,-92.36);
      vec2 f=vec2(dot(fd,vec2(.902,.432)),dot(fd,vec2(-.432,.902)));
      vec2 dd=p-vec2(-638.05,-50.06);
      vec2 d=vec2(dot(dd,vec2(.909,.419)),dot(dd,vec2(-.419,.909)));
      float border=min(max(abs(d.x)-6.5,abs(d.y-1.6)-1.9),max(abs(d.x)-1.74,abs(d.y-6.)-6.));
      border=min(border,length(vec2(f.x*.72,f.y-4.))-11.);
      border=min(border,max(abs(f.x)-2.55,abs(f.y-13.)-10.));
      float m=1.-smoothstep(-.04,.04,border);
      path=max(path,m);
      pavement=mix(pavement,brick*mix(.85,1.21,smoothstep(-.59,-.53,border)),m);
    }
  `
  // Fixed elevations even on the steep side of the mound.
  const part=(kind,x,y,z,...args)=>kit.part(kind,x,y-level(x,z),z,...args)
  const box=(...a)=>part('rigidBox',...a),post=(...a)=>part('pole',...a)
  function beam(p,q,w,c){
    const [x,y,z]=p,[X,Y,Z]=q,dx=X-x,dy=Y-y,dz=Z-z
    post((x+X)/2,(y+Y)/2,(z+Z)/2,w,hypot(dx,dy,dz),w,c,atan2(dz,dx),0,-atan2(hypot(dx,dz),dy))
  }
  const X=-734.37,Z=-262.14,Y=level(X,Z)+.15,A=.895
  const ring=(i,r,h)=>[X+r*cos(A+(i-.5)*PI/4),Y+h,Z+r*sin(A+(i-.5)*PI/4)]
  // A stone retaining wall supports the lake-facing edge of the lookout.
  part('disc',X,Y-1.72,Z,6.05,3.41,6.05,0x766956)
  for(let row=0;row<10;row++)for(let j=0;j<24;j++){
    const a=PI*(j+row*.5)/12,u=X+3.046*cos(a),v=Z+3.046*sin(a)
    const h=Y-.223-row*.325
    if(h+.28<level(u,v))continue
    box(u,h,v,.788,.312,.138,[0x948575,0xa49481,0xa29484,0x978977][(j+row*3)%4],a+PI/2)
  }
  part('disc',X,Y-.03,Z,6.28,.13,6.28,limestone)
  for(let i=0;i<8;i++){
    const [x,,z]=ring(i,2.77,0)
    obstacles.push([x,z,.15])
    post(x,Y+1.53,z,.135,3.04,.135,iron)
    for(const h of [.14,.98,2.63,2.95])post(x,Y+h,z,.24,.14,.24,0xb3935e)
    beam(ring(i,3.37,3),ring(i+1,3.37,3),.15,iron)
    beam(ring(i,3.37,3),[X,Y+4.52,Z],.1,iron)
    for(const k of [-1,1])beam(ring(i,2.77,2.29),ring(i+k*.37,2.61,3),.08,iron)
    if(i===0)continue
    for(const h of [.14,.98])beam(ring(i,2.77,h),ring(i+1,2.77,h),.085,iron)
    for(let j=1;j<10;j++)post(...ring(i+j/10,2.59,.55),.038,.86,.038,iron)
    const [a,,b]=ring(i+.5,2.3,.5)
    obstacles.push([a,b,.36])
    for(let k=0;k<3;k++)box(...ring(i+.5,2.17+k*.14,.5),1.75,.075,.126,oak,A+i*PI/4+PI/2)
  }
  part('cone',X,Y+3.72,Z,6.9,1.52,6.9,0x31534a)
  post(X,Y+4.67,Z,.1,.56,.1,iron)
  part('ball',X,Y+4.99,Z,.28,.34,.28,0xca9d57)
  // Timber gazebo. The first bay opens southeast, toward +X and +Z.
  {
    const x=-793,z=-290,y=level(x,z),r=2.25,cream=0xefdcb4,brown=0x513529
    const corner=(i,h,d=r)=>[x+d*cos(PI/8+i*PI/4),y+h,z+d*sin(PI/8+i*PI/4)]
    const roof=new T.Mesh(new T.ConeGeometry(2.55,.78,8),new T.MeshStandardMaterial({color:brown}))
    roof.userData.absoluteHeight=true
    roof.rotation.y=PI/8
    roof.position.set(x,y+3.09,z)
    roof.castShadow=roof.receiveShadow=true
    scene.add(roof)
    for(let i=0;i<8;i++){
      const [u,,v]=corner(i,0),bottom=level(u,v)-.1,angle=(i+1)*PI/4
      box(u,(bottom+y+2.7)/2,v,.16,y+2.7-bottom,.16,cream,angle)
      obstacles.push([u,v,.13])
      beam(corner(i,2.65,2.55),[x,y+3.43,z],.135,oak)
      beam(corner(i,2.65,2.55),corner(i+1,2.65,2.55),.14,brown)
      const mid=h=>corner(i+.5,h,r*cos(PI/8))
      const rail=h=>box(...mid(h),2*r*sin(PI/8),.12,.15,cream,angle+PI/2)
      rail(2.58)
      if(i===0)continue
      rail(.23)
      rail(1.02)
      beam(corner(i,.23),corner(i+1,1.02),.085,cream)
      beam(corner(i,1.02),corner(i+1,.23),.085,cream)
      const [mx,,mz]=mid(0)
      obstacles.push([mx,mz,.35])
    }
  }
  const path=(t,u,h)=>{const x=X+t*cos(A)-u*sin(A),z=Z+t*sin(A)+u*cos(A);return [x,level(x,z)+h,z]}
  for(let j=0;j<36;j++){
    const t=3.25+j*.334
    box(...path(t,0,-.074),.351,.255,1.85,j%3?0xb5a58e:0x9d8e78,A)
    for(const s of [-1,1]){
      if(j%3===0)post(...path(t,s,.43),.055,1.01,.055,iron)
      beam(path(t,s,.93),path(t+.334,s,.93),.074,iron)
    }
  }
  // Two angular basins, OSM 109654847 and 109654863.
  const fx=-677.55,fz=-92.36,base=level(fx,fz)
  const pools=[[[-675.78,-89.74],[-666.46,-85.07],[-667.46,-83.04],[-672.18,-85.38],[-674.43,-85.02],[-675.87,-82.05],[-678.84,-83.35]],[[-681.29,-91.48],[-678.36,-90.1],[-681.09,-84.33],[-691.16,-89.08],[-688.74,-94.22],[-685.32,-92.6],[-686.73,-89.61],[-683,-87.85]]]
  const water=new T.MeshStandardMaterial({color:0x51858b,roughness:.18})
  const jets=[]
  for(const p of pools){
    const shape=new T.Shape(p.map(([x,z])=>new T.Vector2(x-fx,fz-z)))
    const m=new T.Mesh(new T.ShapeGeometry(shape).rotateX(-PI/2),water)
    m.position.set(fx,base+.43,fz);m.userData.absoluteHeight=true;scene.add(m)
    p.forEach(([x,z],i)=>{
      const [u,v]=p[(i+1)%p.length],L=hypot(u-x,v-z),a=atan2(v-z,u-x)
      const n=Math.ceil(L/.86)
      for(let j=0;j<n;j++){
        const t=(j+.5)/n,X=x+(u-x)*t,Z=z+(v-z)*t
        box(X,base+.04,Z,L/n+.01,.94,.33,0x837466,a)
        box(X,base+.53,Z,L/n-.012,.116,.44,limestone,a)
        obstacles.push([X,Z,.26])
      }
    })
  }
  const jetsGeo=new T.BufferGeometry()
  for(const [x,z] of [[-674.9,-87.4],[-672.5,-86.91],[-670.2,-85.66],[-668.24,-84.84],[-680.98,-88.26],[-682.74,-86.78],[-685.4,-88.01],[-688.86,-90.77]]){
    post(x,base+.44,z,.18,.12,.18,0x49544b)
    for(let i=0;i<6;i++)for(let j=0;j<18;j++){
      const u=j/18,a=i*PI/3
      jets.push(x-fx+u*.58*cos(a),4*u*(1-u)*(i===0?1.32:.76),z-fz+u*.58*sin(a))
    }
  }
  jetsGeo.setAttribute('position',new T.Float32BufferAttribute(jets,3))
  const spray=new T.Points(jetsGeo,new T.PointsMaterial({color:0xe1faff,size:.068,transparent:true,opacity:.8,depthWrite:false}))
  spray.position.set(fx,base+.46,fz);spray.userData.absoluteHeight=true;scene.add(spray)
  // Pushkin, OSM 1254696575. South-facing shoulders and a turned profile.
  for(const s of [-1,1]){
    const u=12.4*s,v=8.5,x=fx+u*.902-v*.432,z=fz+u*.432+v*.902
    for(let i=0;i<5;i++){
      kit.box(x,.46,z+(i-2)*.103,1.92,.048,.095,oak)
      kit.box(x,.66+i*.085,z-.26,1.92,.076,.064,oak)
    }
    for(const k of [-1,1]){
      kit.pole(x+k*.75,.245,z,.092,.49,.092,iron)
      kit.pole(x+k*.75,.753,z-.26,.065,.69,.065,iron)
      obstacles.push([x+k*.65,z,.39])
    }
    obstacles.push([x,z,.36])
  }
  const a=.446
  const bust=(type,u,h,v,w,t,d,c=bronze,rot=a,rx=0)=>part(type,fx+u*cos(a)-v*sin(a),base+h,fz+u*sin(a)+v*cos(a),w,t,d,c,rot,rx)
  for(const [h,w,t] of [[.12,2.24,.34],[.39,1.82,.21],[1.16,1.37,1.38],[1.91,1.47,.15]])bust('rigidBox',0,h,0,w,t,w*.85,0x856c5e)
  obstacles.push([fx,fz,1])
  bust('ball',0,2.3,0,1.47,.77,.78)
  bust('taper',0,2.5,0,.98,.79,.69)
  bust('ball',.04,3.09,.07,.55,.74,.57,bronze,a+.46,.17)
  bust('ball',-.084,3.07,.338,.095,.16,.13)
  for(let i=0;i<28;i++){
    const u=i*2.399,r=.31*Math.sqrt((i+.5)/28)
    bust('ball',.05+r*cos(u),3.48-.24*(r/.31)**2+.03*sin(i),-.02+r*sin(u),.165,.18,.18,0x263531)
  }
  for(const s of [-1,1]){
    bust('ball',s*.264,3.11,-.02,.155,.38,.31,0x263531)
    bust('ball',s*.3,2.62,.26,.23,.68,.13,0x4d574b,a+s*.38,.41)
  }
  return (time,dusk,x,z)=>{
    const frozen=!!scene.userData.winter
    spray.visible=!frozen&&hypot(x-fx,z-fz)<135
    if(spray.visible)spray.scale.y=1+.095*sin(time*4)
    if(water.userData.ice!==frozen){water.userData.ice=frozen;water.color.setHex(frozen?0xc0d3de:0x51858b)}
  }
}
