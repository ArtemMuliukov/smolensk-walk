export function streets(T,scene,data,tex,obstacles){
  const {sin,cos,hypot,atan2,PI}=Math
  const obj=new T.Object3D(),rgb=new T.Color(),groups=new Map(),cells=[]
  const bulb=new T.MeshStandardMaterial({emissive:0xffaa53})
  const plain=new T.MeshStandardMaterial({roughness:.78})
  const geo={box:new T.BoxGeometry(),ball:new T.SphereGeometry(.5,12,8),pole:new T.CylinderGeometry(.5,.5,1,10),
    cone:new T.ConeGeometry(.5,1,12),taper:new T.CylinderGeometry(.32,.5,1,10),disc:new T.CylinderGeometry(.5,.5,1,72)}
  geo.rigidBox=geo.box
  function part(type,x,y,z,w,h,d,color,angle=0,rx=0,rz=0,mat=plain){
    const i=Math.floor(x/120),j=Math.floor(z/120),key=[i,j,type,mat.id].join()
    if(!groups.has(key))groups.set(key,{items:[],type,mat,x:i*120+60,z:j*120+60})
    obj.position.set(x,y,z);obj.scale.set(w,h,d);obj.rotation.set(rx,-angle,rz,'YXZ');obj.updateMatrix()
    groups.get(key).items.push([obj.matrix.clone(),color])
  }
  const box=(...a)=>part('box',...a),ball=(...a)=>part('ball',...a),pole=(...a)=>part('pole',...a)
  function beam(p,q,r,color){
    const [x,y,z]=p,[X,Y,Z]=q,dx=X-x,dy=Y-y,dz=Z-z
    part('pole',(x+X)/2,(y+Y)/2,(z+Z)/2,r,hypot(dx,dy,dz),r,color,atan2(dz,dx),0,-atan2(hypot(dx,dz),dy))
  }
  const ink=0x303436,wood=0x91512b,brass=0xb08b52
  for(const [x,z] of data.lamps){
    obstacles.push([x,z,.135])
    pole(x,2.1,z,.098,4.2,.098,ink)
    part('taper',x,.46,z,.25,.92,.25,ink)
    for(const [h,r] of [[.1,.29],[.96,.21],[3.77,.17],[4.12,.38],[4.71,.56]])pole(x,h,z,r,.082,r,ink)
    for(const h of [1.01,3.8,4.09])pole(x,h,z,.162,.042,.162,brass)
    part('taper',x,4.41,z,.45,.53,.45,0xffefd6,0,Math.PI,0,bulb)
    for(const dx of [-.135,.135])for(const dz of [-.135,.135])
      beam([x+dx*.7,4.12,z+dz*.7],[x+dx*1.1,4.7,z+dz*1.1],.026,ink)
    part('cone',x,4.86,z,.59,.28,.59,ink);ball(x,5,z,.1,.13,.1,brass)
  }
  for(const [x,z,a] of data.benches){
    function plank(u,y,v,w,h,d,c,tilt=0){box(x+u*cos(a)-v*sin(a),y,z+u*sin(a)+v*cos(a),w,h,d,c,a,tilt)}
    for(let i=0;i<5;i++)plank(0,.465,i*.102-.21,1.96,.048,.088,wood)
    for(let i=0;i<4;i++)plank(0,.61+i*.103,-.24-i*.022,1.96,.085,.044,wood,-.19)
    for(const u of [-.78,.78]){
      for(const v of [-.17,.17])plank(u,.21,v,.062,.43,.075,ink)
      plank(u,.41,0,.076,.064,.56,ink);plank(u,.665,-.295,.06,.6,.05,ink,-.19)
      plank(u,.54,.17,.047,.24,.046,ink);plank(u,.668,-.02,.067,.04,.48,ink)
    }
    for(const u of [-.62,0,.62])obstacles.push([x+u*cos(a),z+u*sin(a),.35])
  }
  function segments(p,fn){
    for(let i=1;i<p.length;i++){
      const [x,z]=p[i-1],[X,Z]=p[i],d=hypot(X-x,Z-z)
      if(d>.15)fn((x+X)/2,(z+Z)/2,d,atan2(Z-z,X-x))
    }
  }
  for(const p of data.rails)segments(p,(x,z,d,a)=>{
    for(const s of [-.76,.76]){
      box(x-s*sin(a),.014,z+s*cos(a),d+.04,.03,.16,0x353330,a)
      box(x-s*sin(a),.031,z+s*cos(a),d+.04,.018,.062,0xa2a3a0,a)
    }
    const count=Math.ceil(d/4)
    for(let i=0;i<count;i++){
      const u=(i+.5)*d/count-d/2
      box(x+u*cos(a),5.75,z+u*sin(a),d/count+.08,.029,.029,ink,a)
    }
  })
  for(const p of data.crossings)segments(p,(x,z,d,a)=>{
    for(let u=-d/2+.52;u<d/2-.15;u+=1.02)box(x+u*cos(a),.011,z+u*sin(a),.46,.014,3.35,0xdedacc,a)
  })
  for(const p of data.curbs)segments(p,(x,z,d,a)=>{
    const n=Math.max(1,Math.round(d/1.26)),step=d/n
    for(let i=0;i<n;i++){
      const u=(i+.5)*step-d/2
      box(x+u*cos(a),.058,z+u*sin(a),step-.019,.125,.18,[0x948e84,0xa69e90,0xa29d94,0x9c9488][i%4],a)
    }
  })
  for(const [,w,p,kind] of data.roads)if(w>7.5&&kind!=='service')segments(p,(x,z,d,a)=>{
    for(let u=-d/2+3.1;u<d/2-2;u+=7.8)box(x+u*cos(a),.006,z+u*sin(a),2.82,.009,.115,0xd6d2be,a)
  })
  return {kit:{part,box,ball,pole,beam},poles:data.lamps,light(dusk){bulb.emissiveIntensity=dusk?2.45:.03},
    finish(){
      for(const {items,type,mat,x,z} of groups.values()){
        const mesh=new T.InstancedMesh(geo[type],mat,items.length)
        items.forEach(([m,c],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,rgb.set(c))})
        mesh.userData.fitSlope=type==='box'
        mesh.castShadow=mesh.receiveShadow=true;scene.add(mesh);cells.push({mesh,x,z})
      }
      groups.clear()
    },
    update(x,z){for(const c of cells)c.mesh.visible=hypot(x-c.x,z-c.z)<325}
  }
}
