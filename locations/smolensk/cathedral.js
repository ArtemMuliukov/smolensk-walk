// Cathedral hill beyond the playable area. Local axes follow the OSM footprint.
// World positions use the same equirectangular projection as tools/terrain.py.
export function cathedral(T,scene,data,tex,obstacles,kit,level){
  const {sin,cos,PI,hypot}=Math, TAU=2*PI
  const X=278.5,Z=-975.2,Y=222-data.height.reference
  const mainAngle=.661
  const root=new T.Group()
  root.name='Соборная гора'
  root.position.set(X,Y-level(X,Z),Z)
  root.userData.rigid=true
  scene.add(root)
  const white=0xfffaea,turq=0x65b7b3,deep=0x388582,slate=0x657785,
    window=0x28363d,lead=0x47535d,shine=0xaac1c9,gold=0xfebd39
  const haze={value:.191}, glow={value:0}
  const stone=new T.MeshLambertMaterial()
  // The downtown fog reaches 99% at 450 m. Keep a separate, airier horizon
  // layer on the real bearings without shifting the camera or the street.
  stone.onBeforeCompile=shader=>{
    shader.uniforms.remoteAir=haze
    shader.uniforms.floodlights=glow
    shader.fragmentShader='uniform float remoteAir; uniform float floodlights;\n'+shader.fragmentShader
      .replace('#include <opaque_fragment>', 'outgoingLight += floodlights * diffuseColor.rgb * vec3(1.,.72,.38);\n#include <opaque_fragment>')
      .replace('#include <fog_fragment>',T.ShaderChunk.fog_fragment.replaceAll('vFogDepth','(vFogDepth * remoteAir)'))
  }
  stone.customProgramCacheKey=()=> 'cathedral-air-v1'
  const terrainMat=stone.clone()
  terrainMat.onBeforeCompile=stone.onBeforeCompile
  terrainMat.customProgramCacheKey=stone.customProgramCacheKey
  const batches=new Map(),tmp=new T.Object3D(),color=new T.Color()
  const block=new T.BoxGeometry(),round=new T.CylinderGeometry(1,1,1,16),sphere=new T.SphereGeometry(1,14,9)
  const lathe=(pts,n=20)=>new T.LatheGeometry(pts.map(([r,y])=>new T.Vector2(r,y)),n)
  const vault=lathe([[1,0],[1,.1],[.975,.29],[.884,.502],[.647,.757],[.4,.899],[.24,.963],[0,1]])
  const bulb=lathe([[.39,0],[.73,.11],[.96,.29],[1,.47],[.855,.61],[.565,.745],[.24,.853],[.075,.94],[0,1]])
  const disk=new T.CylinderGeometry(1,1,1,24).rotateX(PI/2)
  const heap=new T.SphereGeometry(1,10,7)
  const ring=new T.TorusGeometry(1,.129,6,24)
  function put(g,x,y,z,w,h,d,col,a=0,roll=0){
    tmp.position.set(x,y,z);tmp.scale.set(w,h,d);tmp.rotation.set(0,a,roll,'YXZ');tmp.updateMatrix()
    if(!batches.has(g))batches.set(g,[])
    batches.get(g).push([tmp.matrix.clone(),col])
  }
  const box=(...args)=>put(block,...args)
  const tube=(x,y,z,r,h,c)=>put(round,x,y,z,r,h,r,c)
  // Rotated working frames for the main cubic body and the offset belfry.
  function frame(cx,cz,a){
    const c=cos(a),s=sin(a)
    const p=(u,v)=>[cx+c*u+s*v,cz-s*u+c*v]
    return {p,B:(u,y,v,w,t,d,col,r=0)=>{const [x,z]=p(u,v);box(x,y,z,w,t,d,col,a,r)}}
  }
  function crown(x,y,z,s){
    tube(x,y+.28*s,z,1.66*s,.61*s,white)
    tube(x,y+1.55*s,z,1.39*s,2.1*s,deep)
    for(let i=0;i<8;i++){
      const a=i*PI/4
      box(x+1.39*s*sin(a),y+1.7*s,z+1.39*s*cos(a),.28*s,2.18*s,.24*s,white,a)
    }
    tube(x,y+2.67*s,z,1.64*s,.41*s,white)
    put(bulb,x,y+2.8*s,z,2.16*s,4.12*s,2.16*s,gold)
    put(sphere,x,y+6.78*s,z,.617*s,.614*s,.617*s,gold)
    box(x,y+9.34*s,z,.417*s,5.51*s,.395*s,gold)
    box(x,y+10.22*s,z,3.52*s,.422*s,.395*s,gold,mainAngle)
    box(x,y+11.37*s,z,1.94*s,.327*s,.33*s,gold,mainAngle)
    box(x,y+8.37*s,z,2.48*s,.365*s,.42*s,gold,mainAngle,.32)
  }
  function drum(x,y,z,r,h){
    tube(x,y+h/2,z,r,h,turq)
    const trim=(v,k,t,c)=>tube(x,y+v,z,r*k,t,c)
    trim(.29,1.12,.8,white);trim(2.06,1.055,.43,white)
    trim(h-.78,1.05,.44,white);trim(h-.19,1.114,.69,white)
    for(let i=0;i<12;i++){
      const a=i*PI/6
      const panel=(g,b,w,t,d,c)=>put(g,x+r*sin(a),y+b,z+r*cos(a),w,t,d,c,a)
      const width=r*.335
      panel(block,.56*h,width,.53*h,.32,white)
      panel(disk,h*.825,width/2,width/2,.346,white)
      panel(block,.56*h,width*.63,.475*h,.42,window)
      panel(disk,h*.795,width*.315,width*.315,.484,window)
    }
    put(vault,x,y+h,z,r*1.126,r*1.247,r*1.126,slate)
    for(let j=0;j<12;j++){
      const a=j*PI/6
      const point=(k)=>[x+r*1.116*cos(k)*sin(a),y+h+r*1.21*sin(k),z+r*1.116*cos(k)*cos(a)]
      for(let k=0;k<4;k++){
        const a0=(k+.5)*.352, [u,t,v]=point(a0)
        tmp.position.set(u,t,v);tmp.scale.set(.108,r*.467,.108)
        tmp.rotation.set(-a0,a,0,'YXZ');tmp.updateMatrix()
        batches.get(block).push([tmp.matrix.clone(),j%3===0?shine:lead])
      }
    }
    crown(x,y+h+r*1.19,z,r*.187)
  }
  const hall=frame(0,0,mainAngle),B=hall.B
  B(0,16.2,0,42.4,32.4,37.64,turq)
  for(const [y,t,e,c] of [[.32,1.8,.7,0xb5b6ae],[3.1,.64,.47,white],[29.1,.56,.52,white],[30.72,1.28,1.02,white],[31.64,.72,1.57,white],[32.25,.42,1.81,lead]]){
    B(0,y,0,42.4+e*2,t,37.64+2*e,c)
  }
  for(const sign of [-1,1]){
    for(const axial of [false,true]){
      const a=mainAngle+(axial?PI/2:0)+(sign<0?PI:0)
      const span=axial?37.64:42.4,normal=axial?21.2:18.82
      const bays=axial?3:4
      const {p,B}=frame(0,0,a)
      for(let j=0;j<=bays;j++){
        const x=(j/bays-.5)*span
        B(x,16,normal,1.72,30,1.38,white)
        B(x,29.3,normal+.54,2.49,1.54,1.44,white)
        B(x,3.41,normal+.5,2.48,2.49,1.56,white)
        B(x,31.12,normal+.97,2.81,1.02,1.5,white)
      }
      function oculus(x,y,r){
        const [u,v]=p(x,normal+.65)
        put(disk,u,y,v,r,r,.402,window,a)
        put(ring,u,y,v,r*1.044,r*1.044,3.87,white,a)
        for(const k of [-1,0,1])B(x+k*r*.45,y,normal+.913,.186,1.74*r,.207,shine)
        B(x,y,normal+.958,r*1.87,.224,.254,shine)
      }
      for(let j=0;j<bays;j++){
        const x=((j+.5)/bays-.5)*span
        oculus(x,26.01,3.37)
        if(axial){oculus(x,10.43,3.18);continue}
        B(x,12.41,normal+.31,4.38,9.78,.531,white)
        B(x,12.41,normal+.664,3.41,8.33,.16,window)
        const [u,v]=p(x,normal+.447)
        put(disk,u,16.97,v,2.19,2.19,.485,white,a)
        put(disk,u,16.71,v,1.76,1.81,.725,window,a)
        B(x,13.01,normal+.902,.319,9.92,.201,white)
        for(const h of [11.11,14.32,16.39])B(x,h,normal+.904,3.52,.243,.211,white)
        B(x,7.44,normal+.47,5.42,.854,1.03,white)
        B(x,19.71,normal+.32,.94,1.32,.82,white)
      }
    }
  }
  // Polygonal eastern altar and a broad silver roof.
  for(const v of [-10.54,0,10.54]){
    const [x,z]=hall.p(20.78,v)
    tube(x,14.51,z,5.93,29.08,turq)
    tube(x,29.32,z,6.11,.913,white)
    put(vault,x,29.71,z,6.16,4.5,6.16,slate)
  }
  const hip=new T.CylinderGeometry(.012,1,1,4).rotateY(PI/4)
  put(hip,0,35.224,0,32.78,6.273,29.79,slate,mainAngle)
  for(const u of [-12.12,12.12])for(const v of [-11.47,11.47]){
    const [x,z]=hall.p(u,v)
    drum(x,33.38,z,4.76,9.11)
  }
  drum(0,36.16,0,6.32,11.36)
  // Three tiers of the separate bell tower, west of the main body.
  const bx=238.44-X,bz=-968.09-Z
  const belfry=frame(bx,bz,-.592).B
  belfry(0,6.52,0,13.4,14.4,13.4,turq)
  for(const [base,w] of [[13.38,12.41],[22.87,11.3]]){
    for(const k of [-1,1])for(const l of [-1,1]){
      const x=k*(w/2-1.42),z=l*(w/2-1.42)
      belfry(x,base+4.48,z,3.2,9.52,3.2,turq)
      for(const s of [-1,1]){
        belfry(x+s*.98,base+4.49,z+l*1.63,.69,9.07,.72,white)
        belfry(x+k*1.63,base+4.49,z+s*.98,.72,9.07,.69,white)
      }
    }
    belfry(0,base,0,w+1,.78,w+1,white)
    belfry(0,base+8.66,0,w+1,1.66,w+1,white)
    belfry(0,base+9.57,0,w+1.62,.45,w+1.62,white)
    put(vault,bx,base+2.01,bz,1.94,3.92,1.94,0x453731)
    tube(bx,base+6.46,bz,.33,3.08,0x453731)
  }
  put(vault,bx,32.01,bz,6.36,5.48,6.36,slate)
  crown(bx,37.26,bz,1.043)
  // Southern courtyard and the small church silhouetted against the drum.
  const ax=303-X,az=-929-Z
  const court=frame(ax,az,mainAngle).B
  court(0,4.5,0,52.4,10.61,14.21,0xf2c67b)
  court(0,9.87,0,53.42,.62,14.99,white)
  for(let i=0;i<18;i++)court(-24+i*2.83,6.67,7.23,1.34,2.44,.45,window)
  put(hip,ax,12.41,az,38.44,5.26,11.37,slate,mainAngle)
  tube(ax,17.4,az,4.4,7.29,white)
  tube(ax,19.41,az,4.19,3.56,turq)
  put(vault,ax,21,az,4.92,5.16,4.92,0x434d5b)
  crown(ax,26.01,az,.73)
  // Southern lip meets the edge of the baked terrain at z = -839.
  // Broad steps sampled from the adjacent GEDTM30 crop, at 18 m by 31 m.
  const heights=[
    [205,210,216,220,219,219,220,218,212,202,199],
    [205,211,216,220,219,219,220,220,218,213,202],
    [208,213,219,220,219,219,220,219,217,210,203],
    [208,212,218,220,222,222,223,224,223,218,211],
    [206,209,212,215,220,223,227,227,230,224,218],
    [206,208,212,216,218,221,224,226,226,224,221],
    [205,207,209,212,215,218,225,223,222,220,218],
    [201,202,203,206,210,210,211,212,216,216,216],
    [194,195,198,199,200,201,203,204,207,208,209]
  ]
  const base=(i,j)=>{
    const x=165+i*17.84,z=-835-j*30.925
    const radius=hypot((x-X)/62,(z-Z)/46)
    const w=T.MathUtils.smoothstep(radius,.83,1.4)
    const y=j===0?level(x,z)-Y-.15:(heights[j][i]-222)*w
    return [x-X,y,z-Z]
  }
  const geo=new T.BufferGeometry(),pts=[],idx=[]
  for(let j=0;j<heights.length;j++)for(let i=0;i<11;i++){
    pts.push(...base(i,j))
    const n=j*11+i
    if(i&&j)idx.push(n-12,n-11,n,n-12,n,n-1)
  }
  geo.setAttribute('position',new T.Float32BufferAttribute(pts,3));geo.setIndex(idx);geo.computeVertexNormals()
  terrainMat.side=T.DoubleSide
  root.add(new T.Mesh(geo,terrainMat))
  let seed=942
  const rnd=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
  for(let j=1;j<=6;j++)for(const i of [1,2,3,8,9]){
    const [x,y,z]=base(i,j)
    if(hypot(x,z)<59)continue
    for(let n=0;n<6;n++){
      const r=4+3*rnd()
      put(heap,x+rnd()*14-7,y+1.65,z+rnd()*18-9,r,r*1.28,r,rnd()<.5?0x54684e:0x465747)
    }
  }
  for(const [g,list] of batches){
    const obj=new T.InstancedMesh(g,stone,list.length)
    list.forEach(([m,c],i)=>{obj.setMatrixAt(i,m);obj.setColorAt(i,color.set(c))})
    root.add(obj)
  }
  return (time,dusk,x,z)=>{
    const dist=hypot(X-x,Z-z)
    root.visible=dist<1090
    if(!root.visible)return
    haze.value=.183+T.MathUtils.smoothstep(dist,740,1090)*.24
    glow.value=dusk?.514:0
    terrainMat.color.set(scene.userData.winter?0xc0c6d3:0x656849)
  }
}

