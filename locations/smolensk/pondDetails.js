// All four sites lie in lakes[0], downstream of the arched deck at z=-369.
export function pondDetails(T,scene,data,tex,obstacles,kit,level){
  const water=data.garden.levels[0]+.062
  const root=new T.Group()
  root.position.set(-690,water,-346)
  scene.add(root)
  const planks=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial({roughness:.83}),100)
  planks.count=0
  planks.userData.absoluteHeight=true
  planks.castShadow=planks.receiveShadow=true
  root.add(planks)
  const frame=new T.Object3D(),part=new T.Object3D(),matrix=new T.Matrix4()
  function board(x,y,z,w,h,d,color,roll=0){
    part.position.set(x,y,z)
    part.scale.set(w,h,d)
    part.rotation.z=roll
    part.updateMatrix()
    planks.setMatrixAt(planks.count,matrix.multiplyMatrices(frame.matrix,part.matrix))
    planks.setColorAt(planks.count++,new T.Color(color))
  }
  for(const [x,z,yaw] of [[-704,-359,2.52],[-682,-349,-2.62]]){
    frame.position.set(x+690,0,z+346)
    frame.rotation.y=yaw
    frame.updateMatrix()
    board(0,.026,0,1.9,.18,1.9,0x523e32)
    for(let i=-5;i<=5;i++)
      board(i*.18,.155,0,.174,.08,1.98,i%2?0xa5774d:0x90623e)
    board(0,.56,0,1.13,.73,1.18,0x70412a)
    for(let i=0;i<6;i++)
      board(0,.255+i*.12,0,1.19,.111,1.22,i%2?0xac7041:0x986039)
    for(let i=0;i<4;i++)
      board(0,.96+i*.08,0,1.13-i*.29,.08,1.2,0xa36b42)
    board(0,.47,.618,.43,.55,.02,0x211c19)
    board(0,.76,.645,.55,.07,.07,0xe2bf89)
    for(const s of [-1,1]){
      board(s*.243,.46,.645,.058,.54,.07,0xd3aa72)
      board(s*.361,1.099,0,.85,.073,1.54,0xe6ddc8,-s*.51)
      board(s*.361,1.049,.738,.85,.071,.072,0xb79866,-s*.51)
    }
    board(0,1.31,0,.095,.07,1.58,0xf5ebd6)
  }

  // Two radial fans. Each thread follows a parabolic arc, opening into mist.
  const jets=[],samples=48
  for(const [x,z] of [[-694,-354],[-680,-328]]){
    for(let i=0;i<40;i++){
      const a=i*Math.PI/20,r=i%2?2.64:1.68
      jets.push([x+690,z+346,r*Math.cos(a),r*Math.sin(a),i%2?.83:1.32])
    }
  }
  const geo=new T.BufferGeometry()
  const pos=new T.Float32BufferAttribute(new Float32Array(jets.length*samples*3),3)
  geo.setAttribute('position',pos)
  const spray=new T.Points(geo,new T.PointsMaterial({
    size:.149,color:0xf2fbff,transparent:true,opacity:.87,depthWrite:false
  }))
  spray.frustumCulled=false
  spray.userData.absoluteHeight=true
  root.add(spray)
  // The unrailed west bank. Distance along the coping and out into the pond.
  const [[ax,az],[bx,bz]]=data.garden.quay.slice(4,6)
  const angle=Math.atan2(bz-az,bx-ax),c=Math.cos(angle),s=Math.sin(angle)
  const flock=[[11,0,1],[11.93,0,0],[9,1.65,0],[10.35,2.4,1],[12,1.35,0]]
  const ducks=new T.InstancedMesh(new T.SphereGeometry(1,12,8),new T.MeshStandardMaterial({roughness:.72}),flock.length*24)
  ducks.userData.absoluteHeight=true
  ducks.castShadow=ducks.receiveShadow=true
  ducks.boundingSphere=new T.Sphere(new T.Vector3(ax+690+11*c,0,az+346+11*s),8)
  root.add(ducks)
  const head=new T.Object3D(),pivot=new T.Matrix4()
  function mallards(time){
    ducks.count=0
    function oval(base,color,x,y,z,w,h,d,tilt=0){
      part.position.set(x,y,z);part.scale.set(w,h,d);part.rotation.z=tilt
      part.updateMatrix()
      ducks.setMatrixAt(ducks.count,matrix.multiplyMatrices(base,part.matrix))
      if(!ducks.instanceColor||!ducks.userData.painted)ducks.setColorAt(ducks.count,new T.Color(color))
      ducks.count++
    }
    for(const [along,out,male] of flock){
      const t=time*.255+along*.32
      const u=along+(out?1.52*Math.sin(t):0),v=out?out+.38*Math.cos(t):-.09
      frame.position.set(ax+690+c*u+s*v,out?.066+.009*Math.sin(time*2.5+along):-10.815-water+.177,az+346+s*u-c*v)
      frame.rotation.y=-angle+(out?Math.atan2(-.38*Math.sin(t),1.52*Math.cos(t)):male?1.25:2.55)
      frame.updateMatrix()
      const body=frame.matrix,plumage=male?0xb7b2a7:0x987044,cap=male?0x104735:0xb78a52
      oval(body,plumage,0,0,0,.235,.12,.126)
      oval(body,male?0x6a3726:0xab804f,.128,.03,0,.115,.115,.113)
      oval(body,0x423829,-.218,.06,0,.112,.032,.069,-.29)
      oval(body,cap,.151,.137,0,.062,.088,.062)
      if(male)oval(body,0xf5ebda,.15,.117,0,.065,.016,.065)
      head.position.set(.16,.18,0)
      head.rotation.set(0,.35*Math.sin(time*1.14+along*4),-.69*Math.pow(Math.max(0,Math.sin(time*.76+along*3)),10))
      head.updateMatrix();pivot.multiplyMatrices(body,head.matrix)
      oval(pivot,cap,.02,.023,0,.085,.081,.077)
      oval(pivot,male?0xe7b637:0xbc7635,.135,.002,0,.077,.019,.036,-.1)
      for(const side of [-1,1]){
        oval(body,male?0x797366:0x674832,-.052,.033,side*.091,.178,.072,.045,-.18)
        oval(body,0xcac0a6,-.098,.023,side*.129,.073,.022,.006,-.21)
        oval(body,0x304879,-.098,.023,side*.132,.062,.014,.006,-.21)
        if(!male)oval(pivot,0x50321e,.008,.038,side*.07,.062,.012,.008)
        oval(pivot,0x14100b,.054,.04,side*.068,.011,.011,.011)
        if(!out){
          oval(body,0xc26320,-.009,-.126,side*.054,.012,.051,.012)
          oval(body,0xd97520,.024,-.166,side*.054,.054,.011,.032)
        }
      }
    }
    ducks.userData.painted=true
    ducks.instanceMatrix.needsUpdate=true
  }
  function update(time,dusk,x,z){
    root.visible=Math.hypot(x+690,z+346)<150
    spray.visible=root.visible&&!scene.userData.winter
    ducks.visible=spray.visible&&Math.hypot(x-ax-11*c,z-az-11*s)<55
    if(ducks.visible)mallards(time)
    if(!spray.visible)return
    let k=0
    for(const [u,v,dx,dz,h] of jets){
      const phase=time/Math.sqrt(8*h/9.81)
      for(let j=0;j<samples;j++){
        const t=(phase+j/samples)%1,spread=.115*t*t
        pos.setXYZ(k,u+dx*t+spread*Math.sin(k*37),.033+4*h*t*(1-t),v+dz*t+spread*Math.cos(k*17))
        k++
      }
    }
    pos.needsUpdate=true
  }
  update(0,false,-690,-346)
  return update
}
