// OSM 4691099011, overview.jpg and the city opening photo of 18 May 2026.
// x follows the quay to the east, +z points inland. Dimensions are estimates.
export function parkBoats(T,scene,data,tex,obstacles,kit,level){
  const [[ax,az],[bx,bz]]=data.garden.lakes[0].slice(1,3)
  const X=-770.5,Z=az+(X-ax)*(bz-az)/(bx-ax),Y=data.garden.levels[0]+.062
  const angle=Math.atan2(az-bz,bx-ax),c=Math.cos(angle),s=Math.sin(angle)
  const root=new T.Group()
  root.position.set(X,Y,Z);root.rotation.y=angle;scene.add(root)
  const material=new T.MeshStandardMaterial({vertexColors:true,roughness:.65})
  const cube=new T.BoxGeometry(),oval=new T.SphereGeometry(1,12,8),rod=new T.CylinderGeometry(1,1,1,8)
  const V=(...a)=>new T.Vector3(...a),up=V(0,1,0)
  const steel=0xa7b0b0,dark=0x323838,white=0xf5f2e9
  // Bake each rigid assembly once. All three moored boats share a single geometry.
  function assembly(draw){
    const p=[],rgb=[],indices=[],v=V(),m=new T.Matrix4(),color=new T.Color()
    function add(shape,position,size,tint,q=new T.Quaternion()){
      m.compose(position,q,size);color.setHex(tint)
      const attr=shape.attributes.position,start=p.length/3
      for(let i=0;i<attr.count;i++){
        v.fromBufferAttribute(attr,i).applyMatrix4(m)
        p.push(v.x,v.y,v.z);rgb.push(color.r,color.g,color.b)
      }
      for(const i of shape.index.array)indices.push(start+i)
    }
    function box(x,y,z,w,h,d,tint,pitch=0){
      add(cube,V(x,y,z),V(w,h,d),tint,new T.Quaternion().setFromEuler(new T.Euler(pitch,0,0)))
    }
    function bar(a,b,r,tint=steel){
      const A=V(...a),B=V(...b),dir=B.clone().sub(A)
      add(rod,A.lerp(B,.5),V(r,dir.length(),r),tint,new T.Quaternion().setFromUnitVectors(up,dir.normalize()))
    }
    draw(box,bar,add)
    const geo=new T.BufferGeometry()
    geo.setAttribute('position',new T.Float32BufferAttribute(p,3))
    geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
    geo.setIndex(indices);geo.computeVertexNormals()
    return geo
  }
  function mount(geo,x,z){
    const mesh=new T.Mesh(geo,material)
    mesh.position.set(x,0,z);mesh.receiveShadow=mesh.castShadow=true
    mesh.userData.absoluteHeight=true;root.add(mesh)
    return mesh
  }
  const pier=assembly((box,bar)=>{
    const boards=[0x865c48,0x775342,0x815b4a,0x8c6655,0x795442]
    function deck(x,z,w,d){
      box(x,.133,z,w,.29,d,0x49332b)
      const n=Math.round(w/.16)
      for(let i=0;i<n;i++)box(x-w/2+w*(i+.5)/n,.296,z,w/n-.008,.056,d,boards[(i*3+Math.floor(i/7))%5])
    }
    deck(0,.28,13,2.4)
    for(const side of [-1,1]){
      deck(side*4.85,-2.62,3.3,3.4)
      for(const x of [side*3.35,side*6.32])for(const z of [-4.1,-1.14]){
        bar([x,-.4,z],[x,.43,z],.085,dark)
        bar([x-.14,.44,z],[x+.14,.44,z],.035)
      }
      // Leave the middle of the railing open for boarding.
      for(let j=0;j<=4;j++){
        const x=side*(1.24+j*1.25)
        bar([x,.32,1.3],[x,1.32,1.3],.035)
        obstacles.push([X+c*x+s*1.3,Z-s*x+c*1.3,.16])
      }
      for(const h of [.59,.93,1.32])bar([side*1.24,h,1.3],[side*6.24,h,1.3],h===1.32?.042:.018)
    }
    for(let i=0;i<11;i++)box(0,.279-i*.036,1.56+i*.157,2.25,.075,.155,boards[i%5],.225)
  })
  mount(pier,0,0)
  // Estimated rental hut on the landward side, between the ramp and the trees.
  const u0=3.48,v0=5.8,hx=X+c*u0+s*v0,hz=Z-s*u0+c*v0
  const hut=mount(assembly((box,bar)=>{
    const trim=0xf5dfb2,wood=0xb07043,green=0x235558,glass=0x426575
    box(0,-.24,0,3.55,.72,2.55,0x62584f)
    box(0,1.42,0,3.6,2.64,2.6,wood)
    for(let i=0;i<15;i++)box(0,.23+i*.17,0,3.63,.153,2.63,i%3?0xc88954:0xce935c)
    for(const side of [-1,1]){
      for(const end of [-1,1])box(side*1.77,1.43,end*1.27,.14,2.7,.14,trim)
      box(side*1.827,1.61,0,.05,1.14,1.53,trim)
      for(const z of [-.35,.35])box(side*1.86,1.61,z,.03,.99,.63,glass)
      bar([side*1.71,2.15,1.32],[side*1.71,2.76,1.93],.046,green)
    }
    box(0,2.77,.23,4.12,.15,3.65,trim)
    box(0,2.94,.23,4.18,.16,3.7,green,-.052)
    for(let i=-6;i<=6;i++)box(i*.32,3.03,.23,.025,.04,3.7,0x397172,-.052)
    // Glazed door and sliding ticket window facing the park path.
    box(1.05,1.18,1.34,1.13,2.23,.09,trim)
    box(1.05,1.15,1.4,.98,2.15,.06,green)
    box(1.05,1.55,1.44,.78,1.05,.03,glass)
    bar([.69,.92,1.49],[.69,1.17,1.49],.026)
    box(-.63,1.6,1.34,1.9,1.36,.1,trim)
    for(const x of [-1.06,-.2])box(x,1.6,1.41,.81,1.19,.05,glass)
    box(-.63,.97,1.48,2,.095,.46,green)
    box(-.63,1.18,1.45,.65,.38,.04,dark)
    box(0,2.49,1.39,3.36,.39,.11,green)
  }),u0,v0)
  hut.position.y=level(hx,hz)-Y
  const canvas=document.createElement('canvas')
  canvas.width=1024;canvas.height=112
  const ctx=canvas.getContext('2d')
  ctx.fillStyle='#19484a';ctx.fillRect(0,0,1024,112)
  ctx.fillStyle='#fff0ce';ctx.font='bold 80px Arial';ctx.textAlign='center'
  ctx.fillText('ПРОКАТ ЛОДОК  •  КАССА',512,84,986)
  const map=new T.CanvasTexture(canvas)
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
  const sign=new T.Mesh(new T.PlaneGeometry(3.32,.36),new T.MeshBasicMaterial({map}))
  sign.position.set(0,2.49,1.45);sign.userData.absoluteHeight=true;hut.add(sign)
  for(const u of [-1.35,-.45,.45,1.35])for(const v of [-.85,0,.85])
    obstacles.push([hx+c*u+s*v,hz-s*u+c*v,.53])
  const prev=data.walkHeight
  data.walkHeight=(x,z)=>{
    const u=Math.abs((x-X)*c-(z-Z)*s),v=(x-X)*s+(z-Z)*c
    const base=prev?.(x,z)??level(x,z)
    if(v>=-.2&&v<=1.48&&u<6.5)return Math.max(base,Y+.324)
    if(v>1.48&&v<3.22&&u<1.13)return Math.max(base,Y+.324-(v-1.48)*.229)
    return base
  }
  const boat=assembly((box,bar,add)=>{
    for(const side of [-1,1]){
      const x=side*.60
      add(oval,V(x,.073,0),V(.29,.32,1.69),white)
      add(oval,V(x,.174,0),V(.298,.051,1.64),0x466678)
      box(x,.303,0,.47,.105,2.54,white)
      const a=side*.38
      box(a,.52,.36,.698,.12,.58,0xb0b4b1)
      box(a,.932,.724,.69,.79,.135,0x949e9f,.24)
      box(a,1.227,.798,.67,.155,.15,0xcac9be,.24)
      for(const b of [-1,1]){
        bar([a+.136*b,.32,-.36],[a+.136*b,.49,-.53],.018)
        box(a+.136*b,.493,-.53,.168,.044,.094,dark)
      }
      const t=side*.72
      bar([t,.38,.92],[t,1.73,-.36],.016)
      bar([t,.38,.92],[t,1.73,1.03],.016)
      bar([t,.38,-.16],[t,1.73,-.36],.012)
      bar([t,.4,-1.14],[t,.64,-1.14],.016)
      bar([t,.64,-1.14],[t,.64,.31],.016)
      bar([t,.64,.31],[t,.36,.31],.016)
    }
    box(0,.253,0,1.36,.096,2.52,white)
    box(0,.372,.43,1.41,.2,.65,white)
    box(0,1.75,.335,1.6,.049,1.49,0xe2e1d7)
    for(const z of [-.379,1.05])bar([-.8,1.72,z],[.8,1.72,z],.027,dark)
    bar([0,.27,-.32],[0,.7,-.15],.027,dark)
    bar([-.16,.7,-.15],[.16,.7,-.15],.023,dark)
    for(const y of [.36,.66])bar([-.72,y,-1.14],[.72,y,-1.14],.019)
    for(let i=-3;i<=3;i++)bar([i*.18,.36,-1.14],[i*.18,.66,-1.14],.009)
  })
  const boats=[-2.04,0,2.04].map(x=>mount(boat,x,-2.78))
  return function update(time,dusk,x,z){
    root.visible=Math.hypot(x-X,z-Z)<175
    if(!root.visible)return
    for(const [i,b] of boats.entries()){
      b.visible=!scene.userData.winter
      b.position.y=.016*Math.sin(time*1.53+i)
      b.rotation.set(.013*Math.sin(time+i),.023*Math.sin(time*.54+i),.022*Math.cos(time*1.2+i))
    }
  }
}
