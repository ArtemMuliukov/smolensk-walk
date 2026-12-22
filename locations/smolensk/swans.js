export function swans(T,scene,data,tex,obstacles,kit,level){
  const {sin,cos,hypot,atan2,PI}=Math
  const water=data.garden.levels[0]+.062
  const centerX=-700,centerZ=-386,rx=6.6,rz=8.7,speed=.048
  const plumage=new T.MeshStandardMaterial({vertexColors:true,roughness:.71})
  const neckMaterial=new T.MeshStandardMaterial({color:0xf6f3eb,roughness:.73})
  const rippleMaterial=new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,side:T.DoubleSide})
  const sphere=new T.SphereGeometry(1,16,10),smallSphere=new T.SphereGeometry(1,10,7)
  const matrix=new T.Matrix4(),normalMatrix=new T.Matrix3(),point=new T.Vector3()
  const rotation=new T.Quaternion(),offset=new T.Vector3(),scale=new T.Vector3(),angles=new T.Euler()
  const color=new T.Color()

  // Bake the folded wings and facial markings into the same meshes as their parent shapes.
  function sculpt(shapes,low=false){
    const positions=[],normals=[],colors=[],indices=[]
    for(const [x,y,z,w,h,d,tint,pitch=0,yaw=0,roll=0] of shapes){
      offset.set(x,y,z);scale.set(w,h,d);rotation.setFromEuler(angles.set(pitch,yaw,roll))
      matrix.compose(offset,rotation,scale);normalMatrix.getNormalMatrix(matrix)
      color.setHex(tint)
      const {attributes:{position,normal},index}=low?smallSphere:sphere
      const base=positions.length/3
      for(let i=0;i<position.count;i++){
        point.fromBufferAttribute(position,i).applyMatrix4(matrix)
        positions.push(point.x,point.y,point.z)
        point.fromBufferAttribute(normal,i).applyNormalMatrix(normalMatrix)
        normals.push(point.x,point.y,point.z);colors.push(color.r,color.g,color.b)
      }
      for(let i=0;i<index.count;i++)indices.push(base+index.getX(i))
    }
    const geometry=new T.BufferGeometry()
    geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3))
    geometry.setAttribute('normal',new T.Float32BufferAttribute(normals,3))
    geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3))
    geometry.setIndex(indices)
    return geometry
  }
  const baseBody=[
    [0,.151,-.049,.309,.222,.565,0xeeeae0,.14],
    [0,.158,.24,.255,.206,.321,0xf5f2e9,-.15],
    [0,.198,-.494,.166,.087,.286,0xe9e5db,.24]
  ]
  for(const s of [-1,1])baseBody.push([s*.187,.243,-.123,.14,.123,.427,0xfffcf3,-.13,-s*.13,s*.29])
  const feathers=[]
  for(const s of [-1,1]){
    for(let i=0;i<6;i++){
      feathers.push([s*(.237-i*.017),.274+i*.013,-.27-i*.025,.061,.036,.298-i*.012,0xf5f3ea-i*0x010100,-.102,-s*.234,s*.35])
    }
    for(let i=0;i<4;i++)feathers.push([s*(.273-i*.025),.257+i*.035,-.054-i*.004,.055,.033,.229,0xfaf7ed,-.13,-s*.18,s*.45])
  }
  const bodyGeometry=sculpt([...baseBody,...feathers]),farBodyGeometry=sculpt(baseBody,true)
  const face=[
    [0,.027,.039,.079,.077,.131,0xf9f6ec,.12],
    [0,.004,.132,.065,.044,.067,0x272321,.15],
    [0,-.015,.203,.053,.024,.094,0xd66a31,.12],
    [0,-.031,.207,.042,.011,.088,0x9f4b29,.075],
    [0,-.027,.276,.035,.017,.024,0x352821,.12],
    [0,.037,.141,.04,.031,.048,0x201e1b,.2]
  ]
  const markings=[]
  for(const s of [-1,1]){
    markings.push([s*.060,.036,.096,.014,.028,.052,0x302a26,.15,-s*.18])
    markings.push([s*.073,.054,.072,.012,.013,.012,0x130f0d])
    markings.push([s*.081,.059,.078,.004,.004,.004,0xc1bba8])
    markings.push([s*.046,-.002,.214,.007,.004,.013,0x814121,0,s*.14])
  }
  const headGeometry=sculpt([...face,...markings]),farHeadGeometry=sculpt(face.slice(0,3),true)
  const neckCurve=new T.CatmullRomCurve3([
    [0,.175,.327],[0,.336,.414],[0,.506,.426],[0,.685,.34],
    [0,.865,.293],[0,1.005,.34],[0,1.044,.43],[0,1.016,.498]
  ].map(p=>new T.Vector3(...p)))
  const root=new T.Group();scene.add(root)

  function mesh(parent,geometry,material){
    const model=new T.Mesh(geometry,material)
    model.userData.absoluteHeight=true;parent.add(model)
    return model
  }

  function neck(parent,rings,sides){
    const guide=neckCurve.getPoints(rings),centers=guide.map(()=>new T.Vector3())
    const geometry=new T.BufferGeometry(),indices=[]
    const positions=new T.BufferAttribute(new Float32Array((rings+1)*sides*3),3).setUsage(T.DynamicDrawUsage)
    const radial=Array.from({length:sides},(_,i)=>[cos(2*PI*i/sides),sin(2*PI*i/sides)])
    for(let i=0;i<rings;i++)for(let j=0;j<sides;j++){
      const a=i*sides+j,b=a+sides,c=i*sides+(j+1)%sides
      indices.push(a,b,c,c,b,c+sides)
    }
    geometry.setAttribute('position',positions);geometry.setIndex(indices)
    geometry.boundingSphere=new T.Sphere(new T.Vector3(0,.6,.4),.84)
    const model=mesh(parent,geometry,neckMaterial)
    const tangent=new T.Vector3(),right=new T.Vector3(),across=new T.Vector3(),side=new T.Vector3(1,0,0)
    const radii=guide.map((_,i)=>.045+.092*Math.exp(-4.8*i/rings)+.015*(i/rings)**8)
    return {model,update(turn,nod,head){
      for(let i=0;i<=rings;i++){
        const t=i/rings,weight=t*t,p=guide[i],length=p.z-.28
        const sweep=turn*weight
        centers[i].set(sin(sweep)*(length+.26*weight),p.y+nod*weight,p.z+weight*(.67*-nod-.14*(1-cos(sweep))))
      }
      for(let i=0;i<=rings;i++){
        const p=centers[i],radius=radii[i]
        tangent.subVectors(centers[Math.min(i+1,rings)],centers[Math.max(i-1,0)]).normalize()
        right.crossVectors(side,tangent).normalize()
        across.crossVectors(tangent,right)
        for(let j=0;j<sides;j++){
          const [c,s]=radial[j]
          positions.setXYZ(i*sides+j,p.x+c*radius*across.x,p.y+radius*(c*across.y+s*right.y),p.z+radius*(c*across.z+s*right.z))
        }
      }
      positions.needsUpdate=true;geometry.computeVertexNormals()
      head.position.copy(centers[rings]);head.rotation.set(.16-nod*2,turn*.89,.13*turn)
    }}
  }

  function wake(parent){
    const segments=16,branches=7,total=(segments+1)*branches*3
    const positions=new T.BufferAttribute(new Float32Array(total*3),3).setUsage(T.DynamicDrawUsage)
    const colors=new T.BufferAttribute(new Float32Array(total*4),4).setUsage(T.DynamicDrawUsage)
    const geometry=new T.BufferGeometry(),indices=[]
    for(let k=0;k<branches;k++)for(let i=0;i<segments;i++)for(let j=0;j<2;j++){
      const a=(k*(segments+1)+i)*3+j
      indices.push(a,a+1,a+3,a+1,a+4,a+3)
    }
    geometry.setIndex(indices);geometry.setAttribute('position',positions);geometry.setAttribute('color',colors)
    geometry.boundingSphere=new T.Sphere(new T.Vector3(),6)
    const model=mesh(parent,geometry,rippleMaterial)
    function ripple(k,i,x,z,nx,nz,width,alpha){
      for(let j=0;j<3;j++){
        const a=(k*(segments+1)+i)*3+j,d=(j-1)*width
        positions.setXYZ(a,x+nx*d,.012+k*.0005,z+nz*d)
        colors.setXYZW(a,.70,.83,.80,j===1?alpha:0)
      }
    }
    return {model,update(a,t,dusk,x,z){
      const dim=dusk?.58:1,dx=-rx*sin(a),dz=rz*cos(a),heading=atan2(dx,dz)
      for(let i=0;i<=segments;i++){
        const u=i/segments,fade=sin(PI*u)**.65
        // The divergent lines follow the actual path behind the bird.
        for(let k=0;k<4;k++){
          const past=a-speed*(.6+u*7.1),vx=-rx*sin(past),vz=rz*cos(past),v=hypot(vx,vz)
          const edge=(.25+u*.88+(k>>1)*(.13+.33*u))*(k%2?1:-1)
          const alpha=dim*fade*(k<2?.36:.2)*(.86+.14*cos(t*2.9-u*13+k))
          ripple(k,i,centerX+rx*cos(past)-x+vz/v*edge,centerZ+rz*sin(past)-z-vx/v*edge,vz/v,-vx/v,.027+u*.027,alpha)
        }
        // A faint bow wave and two receding stern waves between the divergent lines.
        for(let k=4;k<branches;k++){
          const age=((t*.74+(k-5)*.51)%1+1)%1,theta=(u-.5)*PI*.93
          const bow=k===4,side=sin(theta)*(bow?.65:.33+age*.53)
          const back=cos(theta)*(bow?.65:-.22)-age*(bow?0:1.04)-(bow?0:.44)
          ripple(k,i,cos(heading)*side+sin(heading)*back,-sin(heading)*side+cos(heading)*back,
            sin(heading+theta),cos(heading+theta),.033,dim*fade*(bow?.23:.26*sin(PI*age)))
        }
      }
      positions.needsUpdate=colors.needsUpdate=true
    }}
  }

  const birds=Array.from({length:2},()=>{
    const track=new T.Group(),bird=new T.Group(),head=new T.Group()
    root.add(track);track.add(bird);bird.add(head)
    const body=mesh(bird,bodyGeometry,plumage),face=mesh(head,headGeometry,plumage)
    return {track,bird,head,body,face,near:neck(bird,22,12),far:neck(bird,11,7),ripple:wake(track),lastFarTick:-1}
  })

  function update(time,dusk,x,z){
    root.visible=!scene.userData.winter&&hypot(x-centerX,z-centerZ)<96
    if(!root.visible)return
    for(const [i,swan] of birds.entries()){
      const a=time*speed+1.24+i*.63,bx=centerX+rx*cos(a),bz=centerZ+rz*sin(a)
      const close=hypot(x-bx,z-bz)<48,tick=Math.floor(time*8)
      swan.track.position.set(bx,water,bz)
      swan.bird.position.y=.008*sin(time*1.94+i*2.1)
      swan.bird.rotation.set(.023*sin(time*1.27+i*1.4),atan2(-rx*sin(a),rz*cos(a)),.028*sin(time*1.5+i*2.1),'YXZ')
      swan.body.geometry=close?bodyGeometry:farBodyGeometry
      swan.face.geometry=close?headGeometry:farHeadGeometry
      swan.near.model.visible=swan.ripple.model.visible=close;swan.far.model.visible=!close
      if(close||swan.lastFarTick!==tick){
        const phase=time*(i?.69:.52)+2.4*i
        const turn=.32*sin(phase)+.17*sin(phase*.51+1.6)
        const nod=.018*sin(phase*1.45)+.11*Math.max(0,sin(phase*.47-.8))**5
        const activeNeck=close?swan.near:swan.far
        activeNeck.update(turn,-nod,swan.head)
        if(!close)swan.lastFarTick=tick
      }
      if(close)swan.ripple.update(a,time+i*.31,dusk,bx,bz)
    }
  }
  update(0,false,centerX,centerZ)
  return update
}
