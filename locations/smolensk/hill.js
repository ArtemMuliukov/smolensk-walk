// Dzerzhinskogo descent, Churilovka valley and dual carriageway.
// Placement from OSM. New static fittings share the street batches.
export function hill(T,scene,data,tex,obstacles,kit,level){
  const {box,beam,part,pole,ball}=kit,{cos,sin,PI,hypot}=Math
  const iron=0x46525a,steel=0x879197,cream=0xe6e1d5,signs=[]
  function panel(x,y,z,w,h,ang,text,bg,fg='#ffffff'){
    const c=document.createElement('canvas'),s=c.getContext('2d')
    c.width=640;c.height=Math.max(68,Math.round(c.width*h/w))
    s.fillStyle=bg;s.fillRect(0,0,c.width,c.height)
    s.strokeStyle=fg;s.lineWidth=4;s.strokeRect(6,6,c.width-12,c.height-12)
    s.fillStyle=fg;s.textAlign='center';s.textBaseline='middle'
    s.font='bold '+Math.floor(c.height*.64)+'px Arial';s.fillText(text,320,c.height*.534,596)
    const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
    const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshStandardMaterial({map,emissiveMap:map,emissive:0xffffff}))
    m.position.set(x,y,z);m.rotation.y=-ang;m.userData.absoluteHeight=true
    signs.push(m);scene.add(m)
  }
  function stop(x,z,r){obstacles.push([x,z,r])}
  function station(id,x,z,a,w,d,c,bg,title){
    const cabin=data.buildings.find(o=>o.id===id)
    const u=cos(a),v=sin(a),h=level(x,z)
    const at=(i,j)=>[x+i*u-j*v,z+i*v+j*u]
    function block(i,y,j,W,H,D,color){
      const [X,Z]=at(i,j)
      part('rigidBox',X,h+y-level(X,Z),Z,W,H,D,color,a)
    }
    block(0,5.08,0,w,.56,d,cream)
    block(0,5.37,0,w+.12,.27,d+.12,c)
    block(0,4.79,0,w+.12,.096,d+.12,iron)
    for(const s of [-1,1]){
      const [m,n]=at(0,s*(d/2+.03))
      panel(m,h+5.1,n,Math.min(w-1,5.46),.69,a+(s<0?PI:0),title,bg)
    }
    for(const i of [-w*.31,0,w*.31]){
      for(const j of [-d*.24,d*.24]){
        const [X,Z]=at(i,j)
        const height=h+4.83-level(X,Z)
        box(X,height/2-.07,Z,.31,height+.14,.31,steel,a);stop(X,Z,.25)
        box(X,.1,Z,2.77,.25,1.12,0x948f82,a)
        const [A,B]=at(i+.68,j)
        box(A,1.15,B,.79,1.96,.68,cream,a)
        box(A,.66,B,.84,.85,.7,c,a);stop(A,B,.52)
        box(A,1.67,B,.72,.44,.715,0x1a292b,a)
        box(A,2.18,B,.87,.13,.78,c,a)
        for(const s of [-1,1]){
          const [U,V]=at(i+.68+s*.43,j)
          pole(U,1.17,V,.053,1.55,.053,iron)
          box(U,1.56,V,.08,.28,.14,s>0?0x3e7353:0x9e3b2e,a)
        }
      }
    }
    if(!cabin)return
    const X=cabin.x,Z=cabin.z,Y=level(X,Z)
    const b=(i,y,j,W,H,D,col)=>{
      const m=X+i*u-j*v,n=Z+i*v+j*u
      part('rigidBox',m,Y+y-level(m,n),n,W,H,D,col,a)
    }
    b(0,1.37,0,8.6,4.03,5.6,cream);b(0,3.54,0,8.93,.36,5.91,c)
    for(const s of [-1,1]){
      b(0,1.72,s*2.83,7.44,1.92,.1,0x334a54)
      for(let j=-3;j<4;j++)b(j*1.12,1.72,s*2.907,.072,2,.07,steel)
      b(0,.29,s*2.87,8.56,.55,.09,iron)
    }
  }
  station('1101007824',-994.9,-182.8,-.616,26,16.9,0xf1ad20,'#373432','РОСНЕФТЬ')
  station('98350782',-1214.6,-79.2,-1.196,13.8,9.58,0xb63b30,'#a62720','НЕФТИКА')
  // Catenary supports on the median. Geometry of both rail tracks is in district.rails.
  const path=data.rails.find(p=>p.some(([x,z])=>x<-1480&&x>-1510&&z<-142&&z>-154))
  if(path){
    let next=9
    for(let i=1;i<path.length;i++){
      const [x,z]=path[i-1],[X,Z]=path[i],dist=hypot(X-x,Z-z)
      if(!dist)continue
      const u=(X-x)/dist,v=(Z-z)/dist
      for(;next<dist;next+=31){
        const m=x+next*u,n=z+next*v
        if(m< -1695||m> -982||n> -90)continue
        const s=u<0?-1:1,U=m+v*3.1*s,V=n-u*3.1*s
        pole(U,3.54,V,.173,7.13,.173,iron);pole(U,.61,V,.33,1.27,.33,steel);stop(U,V,.17)
        beam([U,6.12,V],[m-v*s*3.8,6.12,n+u*s*3.8],.084,iron)
        beam([U,7.02,V],[m,6.13,n],.046,steel)
        for(const a of [-1.52,1.52])pole(m+v*a,5.96,n-u*a,.085,.38,.085,0x514b44)
      }
      next-=dist
    }
  }
  for(const [x,z,label] of [[-904,-149,'ул. НАХИМОВА  →'],[-1112,-125,'ЧУРИЛОВКА'],[-1387,-171,'НАХИМОВА,  2'],[-1708,-165,'ул. БАГРАТИОНА']]){
    const a=-1.24
    for(const s of [-1,1]){
      const X=x+s*1.21*cos(a),Z=z+s*1.21*sin(a)
      pole(X,1.67,Z,.081,3.4,.081,steel);stop(X,Z,.075)
    }
    box(x,3.13,z,3.62,.73,.081,steel,a)
    panel(x-.053*sin(a),level(x,z)+3.13,z+.053*cos(a),3.58,.69,a,label,'#175079')
  }
  // Forecourt of No. 2. Openings in the line of bollards lead to the shops.
  for(let i=0;i<18;i++){
    const x=-1495+i*2.7,z=-169.8-i*.05
    if(i===6||i===7||i===12||i===13)continue
    box(x,.014,z-2.52,.092,.02,5.04,0xdedbc8)
    box(x+1.35,.072,z-4.88,1.56,.14,.18,0x97928a)
    for(const s of [-1,1])box(x+1.35+s*.48,.15,z-4.88,.18,.018,.18,0xf5c963)
    pole(x,.36,z-6.64,.125,.73,.125,iron)
    pole(x,.61,z-6.64,.13,.087,.13,cream);stop(x,z-6.64,.09)
  }
  for(const [x,z] of [[-1498,-171],[-1683,-129],[-1724,-112]]){
    pole(x,1.38,z,.073,2.77,.073,steel);stop(x,z,.09)
    box(x,2.51,z,.7,.7,.07,cream)
    panel(x,level(x,z)+2.51,z+.04,.65,.65,0,'P','#175699')
  }
  // Staggered mixed planting around the memorial and the sloped terrace.
  for(const [x,z,n,a] of [[-1628,-224,16,0],[-1603,-224,16,0],[-1628,-196,15,0],[-1601,-196,13,0],
      [-1497,-181,5,0],[-1468,-181,6,0],[-1454,-182,6,0],[-1564,-167,10,-.02],[-1524,-169,9,-.02],
      [-1413,-170,14,0],[-1259,-148,22,.39],[-1190,-123,15,-.1],[-798,-103,20,.417]]){
    for(let i=0;i<n;i++){
      const u=x+i*.79*cos(a),v=z+i*.79*sin(a),h=.57+.13*cos(i*4+x)
      ball(u,h*.53,v,1.06,h,.92,i%3===0?0x53612a:0x43532a,a)
      for(let j=0;j<3;j++)ball(u+.25*cos(i+j),h-.015,v+.23*sin(i*8+j),.125,.105,.12,
        [0xe8cacc,0xa4464c,0xe6b457,0xd6c7d7][(i+j)%4])
    }
  }
  // Apartment courtyard service entrance awnings, intercom and downpipes.
  for(const [x,z,s] of [[-1511.55,-190,1],[-1554.68,-189,1],[-1665,-186,1],[-1521.56,-108,-1],[-1563.1,-108,-1]]){
    for(const dz of [-9,9]){
      const u=x+dz*.021+s*.14,v=z+dz
      box(u,1.19,v,.32,2.38,1.72,0x494941)
      box(u+s*.175,1.15,v,.05,2.16,1.43,0x34423f)
      box(u+s*.22,1.31,v+.53,.085,.29,.12,steel)
      box(u+s*.71,2.53,v,1.92,.17,2.64,0x716d61,-.02,0,-s*.058)
      for(const k of [-1,1])beam([u,1.9,v+k],[u+s*1.13,2.41,v+k],.057,iron)
      box(u+s*.46,.092,v,1.28,.19,2.09,0x99978c)
      pole(u,7.77,v+1.81,.129,15.08,.129,steel)
    }
  }
  // Reflectors and kerb-side guardrails at the culverted stream.
  for(const [x,z,a,L] of [[-1137,-124,-.104,58],[-1134,-94,-.106,57]]){
    for(let j=0;j<L;j+=2.5){
      const X=x+(j-L/2)*cos(a),Z=z+(j-L/2)*sin(a)
      box(X,.42,Z,.11,.86,.12,iron,a)
      box(X+1.25*cos(a),.738,Z+1.25*sin(a),2.52,.24,.084,steel,a)
      box(X,.73,Z,.12,.134,.125,j%10?cream:0xc34a32,a)
    }
  }
  for(const p of data.churilovka)for(let i=1;i<p.length;i++){
    const [x,z]=p[i-1],[X,Z]=p[i],d=hypot(X-x,Z-z),a=Math.atan2(Z-z,X-x)
    if(d<.1)continue
    const n=Math.ceil(d/1.5)
    for(let j=0;j<n;j++){
      const t=(j+.5)/n,u=x+t*(X-x),v=z+t*(Z-z)
      box(u,.012,v,d/n+.18,.034,2.65,0x41574a,a)
      for(const s of [-1,1]){
        const U=u-s*sin(a)*1.36,V=v+s*cos(a)*1.36
        ball(U,.06,V,.71,.18,.36,0x666652,a)
        for(let l=0;l<3;l++)pole(U+l*.13,.19,V+.11*cos(l),.045,.43+.17*cos(j+l),.045,0x717338,a,l*.16)
      }
    }
  }
  return (time,dusk,x,z)=>{
    for(const m of signs){
      m.visible=hypot(x-m.position.x,z-m.position.z)<128
      m.material.emissiveIntensity=dusk?.56:.055
    }
  }
}
