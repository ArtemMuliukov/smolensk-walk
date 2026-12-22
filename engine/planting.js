// Instanced flowerbeds reused from the original district.
export function planting(T,scene,positions,level){
  const {sin,cos,PI,abs}=Math, tau=2*PI
  let seed=427
  const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  const range=(l,h)=>l+rnd()*(h-l)
  const pick=a=>a[Math.floor(rnd()*a.length)]
  const V=T.Vector3, tmp=new T.Object3D(), color=new T.Color()
  const soil=0x49382a
  const cube=new T.BoxGeometry()
  const kits=[]
  // Combine all parts of one reusable plant or border before instancing it.
  function model(build) {
    const pos=[],rgb=[],idx=[]
    function vert(x,y,z,paint,shade=1) {
      pos.push(x,y,z)
      color.set(paint).multiplyScalar(shade)
      rgb.push(color.r,color.g,color.b)
      return pos.length/3-1
    }
    function box(x,y,z,w,h,d,paint,yaw=0,roll=0) {
      tmp.position.set(x,y,z);tmp.rotation.set(0,yaw,roll,'YXZ')
      tmp.scale.set(w,h,d);tmp.updateMatrix()
      const start=pos.length/3
      for(let i=0;i<24;i++) {
        const p=new V().fromBufferAttribute(cube.attributes.position,i).applyMatrix4(tmp.matrix)
        vert(p.x,p.y,p.z,paint,Math.min(1,.32+Math.max(0,p.y)*4))
      }
      for(const i of cube.index.array)idx.push(i+start)
    }
    build(vert,idx,box)
    const geo=new T.BufferGeometry()
    geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
    geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
    geo.setIndex(idx);geo.computeVertexNormals()
    const kit={geo,items:[]}
    kits.push(kit)
    return kit
  }
  // Bent stems, folded leaves, a separate whorl of cupped petals and a domed disc.
  function plant(paint,heart,petals,height,width,lift) {
    return model((vertex,index)=>{
      const lean=range(.033,.098), drape=range(-.06,.06)
      function stem(t){return new V(lean*t*t,height*t,drape*t)}
      const v=(p,paint,f)=>vertex(p.x,p.y,p.z,paint,f)
      const green=0x799040
      for(let j=0;j<=2;j++){
        const o=stem(j/2)
        for(let i=0;i<3;i++){
          const a=i*tau/3,r=.0053-j*.001
          const k=vertex(o.x+r*cos(a),o.y,o.z+r*sin(a),green,.28+j*.21)
          if(j){
            const q=k+(i===2?-2:1)
            index.push(k,k-3,q,q,k-3,q-3)
          }
        }
      }
      for(let i=0;i<10;i++){
        const t=.015+.068*i,o=stem(t),a=i*2.4+rnd()*.23
        const l=(1-.64*t)*range(.13,.21)
        const tint=pick([0x57722c,0x829e40,0x657a31,0x687d40])
        const glow=range(.67,1.11)
        function leaf(u,y,w,f) {
          return vertex(o.x+l*(u*cos(a)-w*sin(a)),o.y+y*l,o.z+l*(u*sin(a)+w*cos(a)),tint,glow*f)
        }
        const b=leaf(0,0,0,.24),left=leaf(.47,.35,.17,.73)
        const mid=leaf(.49,.414,0,.96),right=leaf(.47,.34,-.16,.5)
        const tip=leaf(1,.23+rnd()*.5,0,1.13)
        index.push(b,left,mid,b,mid,right,left,tip,mid,right,mid,tip)
      }
      const top=stem(1)
      const tilt=new T.Quaternion().setFromEuler(new T.Euler(range(-.37,.37),0,-range(.21,.56)))
      function bud(angle,r,y,c,f){
        return v(new V(cos(angle)*r,y,sin(angle)*r).multiplyScalar(width).applyQuaternion(tilt).add(top),c,f)
      }
      const crown=bud(0,0,.18,heart,1.35)
      for(let i=0;i<petals;i++){
        const a=tau*i/petals,d=tau/petals,glow=range(.79,1.22)
        const h=lift+range(-.09,.11),len=range(.84,1.1)
        const b=bud(a,.117,.05,paint,.47),l=bud(a+d*.56,.73,h*.74,paint,.82*glow)
        const mid=bud(a,.61,h*.57-.084,paint,glow)
        const r=bud(a-d*.56,.73,h*.74,paint,.76*glow)
        const u=bud(a+d*.29,len,h,paint,glow),w=bud(a-d*.29,len-.02,h,paint,1.13*glow)
        index.push(b,l,mid,mid,r,b,l,u,mid,u,w,mid,mid,w,r)
        const q=bud(a,.257,.081,heart,range(.57,.98)),p=bud(a+d,.257,.081,heart,.87)
        index.push(crown,p,q)
      }
    })
  }
  const daisies=plant(0xfff8ea,0xe89c16,14,.414,.051,-.12)
  const cosmos=plant(0xf37597,0xe9a41a,8,.492,.057,.287)
  const rudbeckia=plant(0xffba24,0x613720,12,.532,.067,-.38)
  const red=plant(0xee4537,0x442425,7,.363,.061,.478)
  const lilac=plant(0xb498da,0xf1bc52,10,.297,.043,.15)
  const groups=[[daisies,rudbeckia],[cosmos,lilac,daisies],[red,daisies],[lilac,red,rudbeckia],[cosmos,daisies]]
  const beds=[]
  for(const [x,z,r,s] of positions){
    const bed={x,z};beds.push(bed)
    const n=Math.floor(r*s*49)
    for(let i=0;i<n;i++){
      const a=i*2.39996,t=Math.sqrt(i/n)
      const kind=t>.79?daisies:t>.47?red:i%2?cosmos:rudbeckia
      tmp.position.set(x+cos(a)*r*t,.025,z+sin(a)*s*t)
      tmp.position.y+=level(tmp.position.x,tmp.position.z)
      tmp.rotation.set(0,a,0)
      tmp.scale.setScalar(range(.78,1.28))
      tmp.updateMatrix()
      const light=range(.69,1.1)
      kind.items.push({bed,m:tmp.matrix.clone(),tint:new T.Color(light,light,light)})
    }
  }
  const mat=new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true})
  const batches=[]
  for(const {geo,items} of kits){
    if(!items.length)continue
    const mesh=new T.InstancedMesh(geo,mat,items.length)
    mesh.userData.dynamicPlants=true
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
    mesh.name='Палисадники';mesh.frustumCulled=false
    mesh.castShadow=mesh.receiveShadow=true
    scene.add(mesh);batches.push({mesh,items})
  }
  let px=Infinity,pz=Infinity
  function update(x,z){
    if((px-x)**2+(pz-z)**2<9)return
    px=x;pz=z
    for(const bed of beds)bed.near=(bed.x-x)**2+(bed.z-z)**2<72**2
    for(const {mesh,items} of batches){
      let count=0
      for(const {bed,m,tint} of items)if(bed.near){
        mesh.setMatrixAt(count,m);mesh.setColorAt(count++,tint)
      }
      mesh.visible=count>0;mesh.count=count
      if(count){
        mesh.instanceMatrix.needsUpdate=true
        mesh.instanceColor.needsUpdate=true
      }
    }
  }
  update(0,0)
  update.beds=beds
  return update
}
