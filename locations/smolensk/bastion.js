// Park of the Pioneers. Earthwork follows the actual terrain grid via bastionHeight.
export function bastion(T,scene,data,tex,obstacles,kit,level){
  const {min,max,cos,sin,PI,hypot,atan2}=Math
  const flights=[
    [279.03,177.03,288.55,184.38,22],[288.55,184.38,294.2,186.77,11],
    [333.96,164.14,329.64,173.04,16],[329.64,173.04,323.25,180.13,16],
    [307.01,186.08,309.68,194.39,20]
  ]
  const clamp=t=>max(0,min(1,t))
  const [cx,cz,w,h]=data.extent,sx=2,sz=2
  // Match the triangles of ground.js even on the refined two-metre strips.
  function terrain(x,z){
    const a=cx-w*.5+sx*Math.floor((x-cx+w*.5)/sx)
    const b=cz-h*.5+sz*Math.floor((z-cz+h*.5)/sz)
    const u=(x-a)/sx,v=(z-b)/sz
    const l=level(a,b+sz),r=level(a+sx,b)
    return u+v<=1?level(a,b)*(1-u-v)+r*u+l*v:level(a+sx,b+sz)*(u+v-1)+l*(1-u)+r*(1-v)
  }
  const decks=[]
  for(const [x,z,X,Z,n] of flights){
    const L=hypot(X-x,Z-z),dx=(X-x)/L,dz=(Z-z)/L,angle=atan2(dz,dx),span=L/n
    const at=(s,v)=>[x+dx*s-dz*v,z+dz*s+dx*v]
    const profile=[]
    const Y=level(x,z),H=level(X,Z)
    for(let i=0;i<n;i++){
      const s=(i+.5)*span
      let y=Y+(H-Y)*(i+1)/n+.051
      for(const k of [-1,0,1])y=max(y,terrain(...at(s+.43*span,k*1.1))+.025)
      profile.push(y)
    }
    for(let i=1;i<n;i++)profile[i]=max(profile[i],profile[i-1]+.05)
    for(let i=n-2;i>=0;i--)profile[i]=max(profile[i],profile[i+1]-.22)
    const slab=(s,v,y,d,H,W,col)=>{
      const [u,q]=at(s,v)
      kit.part('rigidBox',u,y-H*.5-level(u,q),q,d,H,W,col,angle)
    }
    for(let i=0;i<n;i++){
      const s=(i+.5)*span,y=profile[i],tint=[0xafa599,0xb7ad9f,0xaeaca6,0xb0a79d][i%4]
      slab(s,0,y-.06,span+.016,.77,2.24,0x837c72)
      for(const j of [-1,1]){
        slab(s,j*.557,y,span-.006,.091,1.108,tint)
        slab(s,j*1.19,y+.105,span+.003,.86,.161,0x908679)
        slab(s,j*1.19,y+.143,span,.052,.175,0xb1a697)
      }
      slab(s-span*.448,0,y-.014,.043,.039,2.245,0xcac1b2)
    }
    decks.push({x,z,dx,dz,L,span,profile,n})
  }
  function ramp(x,z,clear=false){
    for(const f of decks){
      const X=x-f.x,Z=z-f.z,s=f.dx*X+f.dz*Z,d=Math.abs(f.dx*Z-f.dz*X)
      if(s<-.72||s>f.L+.72||d>(clear?1.57:1.55))continue
      if(clear)return true
      const t=clamp((s/f.span-.5)/(f.n-1))*(f.n-1),i=Math.floor(t)
      const y=f.profile[i]+(f.profile[min(i+1,f.n-1)]-f.profile[i])*(t-i)
      const base=terrain(x,z)
      return base+(y-base)*clamp((1.55-d)/.43)*clamp((s+.72)/.72)*clamp((f.L+.72-s)/.72)
    }
  }
  const prev=data.walkHeight
  data.walkHeight=(x,z)=>{
    if(x>=272&&x<340&&z>159&&z<236)return ramp(x,z)??terrain(x,z)
    return prev?.(x,z)
  }
  // Remove only crowns inferred on stone steps and the small open viewing terrace.
  data.sites=data.sites.filter(([x,z])=>{
    if(x<272||x>340||z<159||z>236||!ramp(x,z,true)&&hypot(x-314.2,z-199.3)>5.03)return true
    const i=obstacles.findIndex(o=>o[0]===x&&o[1]===z)
    if(i>=0)obstacles.splice(i,1)
    return false
  })
  data.paving=(data.paving||'')+`
    if(p.x>260. && p.x<342. && p.y>149. && p.y<238.){
      vec2 f=p-vec2(280.16,166.89);
      float apron=1.-smoothstep(8.95,9.19,length(f));
      float platform=1.-smoothstep(4.09,4.52,length((p-vec2(314.2,199.3))*vec2(.73,1.)));
      path=max(path,max(apron,platform));
      pavement=mix(pavement,brick*vec3(.92,.8,.71),apron);
      pavement=mix(pavement,grit*.73,platform);
      float tuft=smoothstep(.22,.86,macro+.18*grain);
      lawn=mix(lawn,lawn*vec3(.86,1.28,.65),.74*tuft);
    }`
  // Fountain node 1295683326, diameter from water outline 114369900.
  const fx=280.16,fz=166.89,r=4.07,root=new T.Group()
  root.position.set(fx,0,fz);root.userData.rigid=true;scene.add(root)
  const stone=new T.MeshStandardMaterial({map:tex('concrete_wall_004_Diffuse.jpg'),roughness:.91,color:0xdfcec3})
  const stoneDark=new T.MeshStandardMaterial({roughness:.74,color:0x614f47})
  const water=new T.MeshStandardMaterial({color:0x38818b,roughness:.156,metalness:.216,emissive:0x124b57})
  function mesh(geo,material,y){
    const m=new T.Mesh(geo,material);m.position.y=y;m.receiveShadow=true;m.castShadow=material!==water
    root.add(m);return m
  }
  function cylinder(radius,y,height,mat){
    return mesh(new T.CylinderGeometry(radius,radius,height,96),mat,y)
  }
  cylinder(r+.19,-.026,.49,stone)
  cylinder(r+.084,.28,.19,stoneDark)
  cylinder(r+.125,.411,.109,stone)
  cylinder(r-.236,.47,.031,water)
  const fascia=new T.InstancedMesh(new T.BoxGeometry(),stone,56),tmp=new T.Object3D()
  for(let i=0;i<56;i++){
    const a=2*PI*i/56
    tmp.position.set((r-.032)*cos(a),.51,(r-.032)*sin(a))
    tmp.scale.set(.39,.141,.437);tmp.rotation.set(0,-a,0);tmp.updateMatrix()
    fascia.setMatrixAt(i,tmp.matrix)
  }
  root.add(fascia);obstacles.push([fx,fz,r+.128])
  cylinder(.699,.526,.218,stoneDark)
  cylinder(.566,.649,.092,stone)
  const points=[],spray=[]
  for(let i=0;i<28;i++){
    const a=2*PI*i/28,H=i%2?.95:1.335
    const pt=t=>[(.51+2.67*t)*cos(a),.197*(1-t)+H*4*t*(1-t),(.51+2.67*t)*sin(a)]
    for(let j=0;j<24;j++)points.push(...pt(j/24),...pt((j+1)/24))
    for(let j=0;j<17;j++){
      const r=3.12+.17*sin(j*77+i),ang=a+.047*sin(j*14)
      spray.push(r*cos(ang),.126+.105*cos(j*57+i),r*sin(ang))
    }
  }
  for(let i=0;i<21;i++){
    const a=i*2.39
    for(let j=0;j<18;j++){
      const pt=t=>[t*.82*cos(a),.24+4*t*(1-t)*(1.95+.34*cos(i*6)),t*.82*sin(a)]
      points.push(...pt(j/18),...pt((j+1)/18))
    }
  }
  const geo=ar=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(ar,3));return g}
  const jets=new T.LineSegments(geo(points),new T.LineBasicMaterial({color:0xe4f7fc,transparent:true,opacity:.75}))
  const mist=new T.Points(geo(spray),new T.PointsMaterial({color:0xc2e3eb,size:.058,transparent:true,opacity:.6,depthWrite:false}))
  jets.position.y=mist.position.y=.481;root.add(jets,mist)
  // The plaque is a reconstruction, not a transcription of the protected site sign.
  const px=286.44,pz=176.65,A=-2.83
  const marker=new T.Group();marker.position.set(px,0,pz);marker.rotation.y=A
  marker.userData.rigid=true;scene.add(marker);obstacles.push([px,pz,.596])
  for(const [y,W,H,D] of [[.095,1.27,.402,.726],[.344,1.143,.144,.579],[1.032,1.001,1.235,.421],[1.68,1.053,.09,.476]]){
    const q=new T.Mesh(new T.BoxGeometry(W,H,D),stoneDark);q.position.y=y;q.castShadow=q.receiveShadow=true;marker.add(q)
  }
  const cv=document.createElement('canvas');cv.width=512;cv.height=600
  const c=cv.getContext('2d')
  c.fillStyle='#322e27';c.fillRect(0,0,512,600)
  c.strokeStyle='#c2ac80';c.lineWidth=5;c.strokeRect(14,14,484,572)
  c.textAlign='center';c.fillStyle='#f8dfaf'
  c.font='bold 54px Georgia';c.fillText('ШЕИНОВ',256,102);c.fillText('БАСТИОН',256,165)
  c.font='32px Georgia';c.fillText('Земляной вал',256,244);c.fillText('на месте утраченной',256,291);c.fillText('Грановитой башни',256,338)
  c.beginPath();c.moveTo(132,398);c.lineTo(380,398);c.stroke()
  c.font='bold 39px Georgia';c.fillText('XVII век',256,486)
  const map=new T.CanvasTexture(cv);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
  const plaque=new T.Mesh(new T.PlaneGeometry(.835,.98),new T.MeshStandardMaterial({map,roughness:.62}))
  plaque.position.set(0,1.037,.214);marker.add(plaque)
  return (time,dusk,x,z)=>{
    const d=hypot(x-fx,z-fz),winter=!!scene.userData.winter
    root.visible=d<230;marker.visible=d<130
    jets.visible=mist.visible=!winter&&d<125
    jets.scale.y=.94+.09*sin(time*1.92);mist.position.y=.493+.024*sin(time*4)
    if(water.userData.winter!==winter){
      water.userData.winter=winter;water.color.setHex(winter?0xc1ccce:0x448894)
      water.roughness=winter?.838:.156
    }
    water.emissiveIntensity=winter?0:dusk?.64:.1
  }
}

