// Smolensk: House of Soviets (OSM r1408050), theatre (w237393605), statue (n1136510396).
export function square(T,scene,data,tex,obstacles){
  const basic = new T.MeshStandardMaterial({roughness:.8})
  const plaster = new T.MeshStandardMaterial({map:tex('worn_plaster_wall_Diffuse.jpg'),roughness:.96})
  plaster.onBeforeCompile=s=>{
    s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',
      'diffuseColor.rgb *= mix(vec3(.63), texture2D(map,vMapUv).rgb, .33);')
  }
  const stone = new T.MeshStandardMaterial({map:tex('concrete_wall_004_Diffuse.jpg'),roughness:.94})
  const cube=new T.BoxGeometry(), round=new T.CylinderGeometry(.47,.5,1,16), ball=new T.SphereGeometry(.5,14,10)
  const white=0xfffaeb, cream=0xf6e6c1, yellow=0xf6db98, iron=0x454947, brown=0x784736
  const obj=new T.Object3D(), color=new T.Color()
  let group, batches
  function begin(x,z,yaw=0){
    group=new T.Group()
    group.position.set(x,0,z)
    group.rotation.y=yaw
    scene.add(group)
    batches=new Map()
  }
  function finish(){
    for(const [geo,materials] of batches)for(const [mat,items] of materials){
      const mesh=new T.InstancedMesh(geo,mat,items.length)
      items.forEach(([matrix,c],i)=>{mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,color.set(c))})
      mesh.castShadow=mesh.receiveShadow=true
      group.add(mesh)
    }
  }
  function piece(geo,x,y,z,w,h,d,c,mat=basic,rz=0,rx=0,ry=0){
    if(!batches.has(geo)) batches.set(geo,new Map())
    const m=batches.get(geo)
    if(!m.has(mat))m.set(mat,[])
    obj.position.set(x,y,z); obj.rotation.set(rx,ry,rz); obj.scale.set(w,h,d); obj.updateMatrix()
    m.get(mat).push([obj.matrix.clone(),c])
  }
  const box=(...args)=>piece(cube,...args)
  const oval=(...args)=>piece(ball,...args)
  function sign(str,y,z,width,height,ink){
    const c=document.createElement('canvas'); c.width=2048; c.height=128
    const ctx=c.getContext('2d')
    ctx.font='bold 92px Georgia, serif';ctx.textAlign='center';ctx.textBaseline='middle'
    ctx.scale(1980/ctx.measureText(str).width,1)
    ctx.fillStyle=ink
    ctx.fillText(str,ctx.measureText(str).width*1024/1980,70)
    const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace
    const mesh=new T.Mesh(new T.PlaneGeometry(width,height),new T.MeshStandardMaterial({map,transparent:true,depthWrite:false}))
    mesh.position.set(0,y,z); group.add(mesh)
  }
  function pillar(x,z,base,top,theatre){
    const h=top-base, c=theatre?0xd09078:white
    piece(theatre?cube:round,x,base+h/2,z,1.24,h,1.24,c,theatre?stone:basic)
    for(const [y,w,t] of [[base+.18,1.66,.36],[base+.42,1.45,.14],[top-1.28,1.36,.15],[top-.25,1.78,.23],[top-.08,1.92,.17]])
      piece(theatre?cube:round,x,y,z,w,t,w,y<base+1?c:white)
    for(let i=0;i<10;i++){
      const a=i*Math.PI/5
      oval(x+.59*Math.sin(a),top-.78,z+.59*Math.cos(a),.38,.95,.42,white,basic,0,.26,a)
    }
    for(const dx of [-.61,.61])oval(x+dx,top-.52,z+.59,.44,.44,.44,white)
  }
  function entry(x,z,y,w,h){
    box(x,y+h/2,z,w,h,.14,0x38261e)
    for(const a of [-1,1]){
      box(x+a*w*.244,y+h*.63,z+.09,w*.40,h*.56,.08,0x213136)
      box(x+a*w*.244,y+h*.16,z+.09,w*.40,h*.24,.08,brown)
      box(x+a*.1,y+1,z+.17,.045,.53,.06,0xb39351)
    }
    box(x,y+h+.13,z,w+.32,.26,.38,cream)
  }
  for(const b of data.buildings){
    if(!['government','theatre'].includes(b.custom))continue
    const th=b.custom==='theatre', H=th?14.4:23.6, poly=b.poly
    const area=poly.reduce((sum,[x,z],i)=>{const [u,v]=poly[(i+1)%poly.length];return sum+x*v-z*u},0)
    // Each facade uses +Z outward. Keep the porticos open below their entablatures.
    const corners=poly.map(([x,z])=>{
      if(!th && x>-328&&x<-300&&z>-379)z-=5.07
      if(th&&x>=-220.4&&x<=-201.4&&z>-315.5)z-=3.2
      return [x,z]
    })
    const shape=new T.Shape(corners.map(([x,z])=>new T.Vector2(x,-z)))
    const roof=new T.Mesh(new T.ShapeGeometry(shape),new T.MeshStandardMaterial({color:0x696b68,side:T.DoubleSide}))
    roof.rotation.x=-Math.PI/2;roof.position.y=H;roof.receiveShadow=true;scene.add(roof)
    begin(0,0)
    corners.forEach(([x,z],i)=>{
      const [u,v]=corners[(i+1)%corners.length], L=Math.hypot(u-x,v-z)
      if(L<.02)return
      const yaw=Math.atan2(z-v,u-x)+(area>0?Math.PI:0)
      const midX=(x+u)/2,midZ=(z+v)/2
      const front=th?midZ>-320&&midX>-221&&midX<-201:midZ>-385&&midX>-328&&midX<-300
      const wall=(a,y,f,w,h,d,c,m)=>piece(cube,midX+a*Math.cos(yaw)+f*Math.sin(yaw),y,midZ-a*Math.sin(yaw)+f*Math.cos(yaw),w,h,d,c,m,0,0,yaw)
      wall(0,H/2-.2,-.16,L+.1,H+.4,.32,th?0xeac09d:0xffe9ad,plaster)
      wall(0,.57,.01,L+.09,1.14,.42,th?0xa57764:0xb5a490,stone)
      for(const [y,d,h,c] of [[H-.1,1.24,.26,white],[H-.47,.93,.49,cream],[H-1,.57,.28,white],[H-2,.67,.23,white],[H-2.36,.52,.21,cream]])
        wall(0,y,0,L+d*.63,h,d,c)
      if(!th){
        for(const y of [8.78,9.12,9.74])wall(0,y,0,L+.45,.21,.76,white)
        for(let y=1.36;y<8.6;y+=.62)wall(0,y,.011,L,.032,.04,0xc0ad89)
      }
      if(L<2.8||front)return
      const n=Math.max(1,Math.round(L/(th?4.7:4.08)))
      for(let j=0;j<n;j++){
        const a=L*((j+.5)/n-.5)
        for(let k=0;k<(th?2:5);k++){

          const y=th?(k?8.8:3.26):2.55+k*3.97
          const h=th?(k?4.78:2.9):2.12,w=Math.min(th?2.16:1.75,L/n-.65)
          wall(a,y,.06,w+.31,h+.32,.14,th?0x996c58:white)
          wall(a,y,.147,w,h,.05,[0x374850,0x536069,0x283941,0x434d52][(j+3*k+i)%4])
          for(const s of [-1,1])wall(a+s*w/6,y,.19,.058,h,.05,th?iron:white)
          wall(a,y+h*.23,.19,w,.07,.07,th?iron:white)
          wall(a,y-h/2-.09,.21,w+.52,.16,.42,cream)
          if(k===4||k===1)wall(a,y+h/2+.24,.16,w+.56,.22,.35,white)
        }
        if(!th)wall(a-L/n*.5,15.46,.1,.54,11.22,.39,cream)
      }
    })
    finish()
  }

  begin(-314,-376,.058)
  for(let i=0;i<6;i++) {
    const x=(i-2.5)*4.56
    pillar(x,0,9.12,21.03,false)
    box(x,4.7,-2.16,1.52,8.48,5,white)
    for(let n=0;n<11;n++)box(x,1.01+n*.66,.36,1.56,.6,.18,cream)
    box(x,8.28,-2,2,.56,5.1,cream)
    if(i===5)continue
    const a=x+2.28
    for(const y of [10.49,14.46,18.43]){
      box(a,y,-4.66,2.1,2.45,.31,white)
      box(a,y,-4.47,1.79,2.11,.1,0x35424b)
      for(const s of [-1,1])box(a+s*.3,y,-4.39,.065,2.11,.07,white)
      box(a,y+.46,-4.39,1.8,.07,.07,white)
      box(a,y-1.16,-4.42,2.28,.19,.4,cream)
    }
    entry(a,-4.73,.69,2.38,3.55)
    box(a,6.41,-4.66,2.52,2.45,.12,0x35424b)
    for(let n=-1;n<=1;n++)box(a+n*.64,6.41,-4.56,.08,2.45,.1,white)
    for(const z of [-1.4,-3.3])box(a,7.83,z,.48,.35,.48,white)
  }
  for(let i=0;i<4;i++)box(0,.09+i*.18,-1.06-i*.28,26.8-i*.3,.18,8-i*.56,0xb6aca0)
  for(const [y,h,w,d] of [[8.81,.68,25.9,6.6],[9.24,.21,26.36,6.94],[21.21,.4,26.1,6.62],[22,1.22,25.84,6.37],[22.75,.38,26.5,6.9],[23.25,.62,27,7.4]])
    box(0,y,-2.02,w,h,d,y===22?yellow:white)
  const pediment=new T.Shape()
  pediment.moveTo(-13.5,23.5);pediment.lineTo(13.5,23.5);pediment.lineTo(0,27.56);pediment.closePath()
  const gable=new T.Mesh(new T.ExtrudeGeometry(pediment,{depth:7,bevelEnabled:false}),new T.MeshStandardMaterial({color:yellow}))
  gable.position.z=-5.74;gable.castShadow=true;group.add(gable)
  for(const s of [-1,1]){
    box(6.75*s,25.56,-1.87,14.45,.42,7.8,white,basic,-s*.292)
    for(let i=1;i<=21;i++)box(i*.58*s,27-i*.174,1.53,.27,.25,.48,white,basic,-s*.292)
    for(let i=0;i<9;i++)oval(s*(.55+.58*Math.sin(i*.32)),24.14+i*.2,1.51,.38,.54,.31,cream,basic,-s*.65)
  }
  oval(0,25.04,1.41,1.72,1.72,.38,white)
  oval(0,25.04,1.62,1.3,1.3,.17,0xc0ad83)
  box(0,29.3,-1,.088,4.9,.088,iron)
  ;[0xffffff,0x193e9e,0xbe2c28].forEach((c,i)=>box(1.13,31.43-i*.49,-1,2.25,.49,.06,c))
  for(let i=-21;i<=21;i++)box(i*.61,22.53,1.34,.27,.29,.43,white)
  for(let i=-42;i<=42;i++)box(i*.302,9.9,1.15,.048,1.22,.05,iron)
  box(0,10.48,1.15,25.6,.083,.086,iron)
  finish()

  begin(-210.97,-314.2,.056)
  for(let i=0;i<5;i++)box(0,.09+i*.18,-.34-i*.31,21-i*.26,.18,7.12-i*.62,0xbb9480)
  box(0,7.07,-3.13,19,14.14,.43,0xc08b70,stone)
  for(let i=0;i<6;i++){
    const x=(i-2.5)*3.49
    pillar(x,.03,.87,13.18,true)
    if(i===5)continue
    const a=x+1.745
    entry(a,-2.8,.89,2,2.93)
    box(a,8.53,-2.75,2.33,5.73,.24,brown)
    box(a,8.53,-2.59,1.96,5.36,.1,0x2e4347)
    for(const s of [-1,1])box(a+s*.33,8.53,-2.48,.06,5.36,.08,iron)
    box(a,10.24,-2.47,1.98,.09,.08,iron)
    oval(a,4.92,-2.49,.48,.48,.5,white)
  }
  for(const [y,w,h,d,c] of [[13.38,20,.47,5.2,white],[14.04,20.2,.91,5,cream],[14.69,21,.38,5.8,white],[16.27,19,2.8,5,0xf2d5ae],[17.71,19.5,.19,5.3,brown]])
    box(0,y,-1.32,w,h,d,c)
  for(let i=-16;i<=16;i++)box(i*.61,14.37,1.32,.27,.29,.47,white)
  sign('СМОЛЕНСКИЙ   ГОСУДАРСТВЕННЫЙ',16.81,1.21,12.2,.84,'#392c27')
  sign('ДРАМАТИЧЕСКИЙ   ТЕАТР',15.84,1.21,9.5,.84,'#392c27')
  // Cylindrical auditorium and rectangular stage house.
  piece(new T.CylinderGeometry(.5,.5,1,64),0,13.21,-41.24,45,3.1,45,0xe6be9e,plaster)
  piece(new T.CylinderGeometry(.5,.5,1,64),0,14.96,-41.24,45.8,.51,45.8,0x726260)
  box(0,16.3,-67.3,30,8.6,21,0xebc2a2,plaster)
  box(0,20.67,-67.3,30.6,.38,21.54,iron)
  finish()

  begin(-304.8,-318.3,.055)
  const granite=0xad8272
  for(let n=0;n<3;n++)box(0,.086+n*.171,0,9-n*.83,.172,6.6-n*.77,granite,stone)
  piece(new T.CylinderGeometry(1.48,1.99,1.26,7),0,1.1,0,1,1,.87,granite,stone,0,0,.27)
  piece(new T.CylinderGeometry(1.35,1.48,1.18,7),0,1.91,0,1,1,.84,granite,stone)
  finish()
  statue(T,scene,-304.8,2.50,-318.3,6.50,.055,'lenin')
}

// One indexed, vertex-tinted mesh per sculpture. Work in a common 1.84 m
// anatomical frame, then fit the complete silhouette to the requested height.
export function statue(T,scene,x,y,z,height,angle,variant){
  const seated=variant==='mikeshin'
  const stone=variant==='lenin', composer=variant==='glinka'||seated, civil=stone||composer||variant==='lopatin'
  const early=variant==='first', mid=variant==='second', late=variant==='third'
  const pos=[],rgb=[],idx=[],V=(...v)=>new T.Vector3(...v), pi=Math.PI
  const base=new T.Color(stone?0xad8071:seated?0x514b44:composer?0x53615b:0x65594b)
  const patina=new T.Color(stone?0x8c6255:0x36605b)
  let frame=new T.Matrix4()
  let torso=false
  function vertex(p,tone){
    p.applyMatrix4(frame)
    if(torso){p.z-=.26*(p.y-.93);p.y-=.34}
    const {x:a,y:b,z:c}=p
    const noise=Math.sin(a*37+b*41)*Math.sin(c*43-a*31)+.33*Math.sin(c*170+b*116)
    const tint=base.clone().lerp(patina,.13+.085*noise).multiplyScalar(tone*(1+.05*noise))
    pos.push(a,b,c);rgb.push(tint.r,tint.g,tint.b)
  }
  function shell(rows,n,fn,tone=1){
    const start=pos.length/3
    for(let i=0;i<rows;i++)for(let j=0;j<n;j++){
      const a=2*pi*j/n
      vertex(fn(i,a),tone)
      const u=start+i*n+j,v=start+i*n+(j+1)%n
      if(i)idx.push(u-n,v-n,u,u,v-n,v)
    }
    const last=start+(rows-1)*n
    for(let j=1;j<n-1;j++)idx.push(start,start+j+1,start+j,last,last+j,last+j+1)
  }
  function loft(rows,tone=1,n=20,deform){
    shell(rows.length,n,(i,a)=>{
      const [b,u,v,w,d]=rows[i],p=V(u+w*Math.sin(a),b,v+d*Math.cos(a))
      return deform?deform(p,i,a):p
    },tone)
  }
  function oval(u,b,v,w,h,d,tone=1,tilt=0,n=12){
    const m=Math.max(6,Math.floor(n*.61)),s=Math.sin(tilt),c=Math.cos(tilt)
    shell(m+1,n,(i,a)=>{
      const t=pi*(i/m-.5)*.995, dx=w*Math.cos(t)*Math.sin(a),dy=h*Math.sin(t)
      return V(u+dx*c-dy*s,b+dx*s+dy*c,v+d*Math.cos(t)*Math.cos(a))
    },tone)
  }
  // Sweep tapering profiles along the limbs, curls, seams, folds and fingers.
  function sweep(rows,tone=1,n=8){
    const path=rows.map(r=>V(...r)),axes=[]
    let side=V(0,0,1)
    for(let i=0;i<path.length;i++){
      const t=path[Math.min(i+1,path.length-1)].clone().sub(path[Math.max(0,i-1)]).normalize()
      if(Math.abs(t.dot(side))>.96)side=Math.abs(t.x)<.8?V(1,0,0):V(0,1,0)
      const u=t.clone().cross(side).normalize()
      side=u.clone().cross(t).normalize()
      axes.push([u,side])
    }
    shell(rows.length,n,(i,a)=>path[i].clone().addScaledVector(axes[i][0],Math.sin(a)*rows[i][3]).addScaledVector(axes[i][1],Math.cos(a)*(rows[i][4]||rows[i][3])),tone)
  }
  function panel(points,tone){
    const k=pos.length/3
    points.forEach(p=>vertex(V(...p),tone))
    for(let i=2;i<points.length;i++)idx.push(k,k+i-1,k+i)
  }
  const stance=early?.16:late?.137:composer?.098:.115
  for(const s of [-1,1]){
    if(seated){
      const a=s*.154,b=s===1?.36:.445,c=s===1?.278:.686
      sweep([[s*.094,.577,-.052,.125],[s*.128,.572,.124,.123],[a,.566,b-.105,.104],[a,.566,b-.042,.109],[a,.552,b,.101],[a,.515,b+.01,.095]],.97,22)
      loft([[.065,a,c,.06,.073],[.113,a,c,.076,.091],[.153,a,c,.082,.095],[.17,a,c,.071,.085],[.205,a,c+(b-c)*.16,.077,.089],[.34,a,(b+c)*.5,.083,.101],[.463,a,b+(c-b)*.14,.079,.095],[.498,a,b+.017,.087,.102],[.524,a,b,.099,.098],[.573,a,b,.093,.088]],.94,24,(p,i,t)=>{p.z+=.005*Math.sin(i+t*7);return p})
      loft([[.003,a,c+.066,.067,.151],[.023,a,c+.066,.067,.15],[.046,a,c+.07,.064,.148],[.063,a,c+.035,.064,.109],[.097,a,c,.06,.078],[.139,a,c,.055,.062]],.77)
      for(let j=0;j<4;j++)sweep([[s*(.12+j*.027),.64,.077,.007],[s*(.116+j*.026),.651,.208,.008],[a+s*(.024*j-.029),.659,b-.048,.003]],1.15)
      // Folded coat draped beside the seat.
      for(let j=0;j<6;j++)sweep([[s*.135,.606,-.16+j*.05,.039],[s*.263,.515,-.17+j*.05,.056],[s*(.3+.014*j),.40,-.19+j*.053,.047],[s*(.325+.016*j),.19+.062*Math.cos(j),-.22+j*.054,.063]],.78+.04*j,12)
      continue
    }
    const a=stance*s,b=s*(stone?.065:composer?-.039:.048)
    // Shoe, heel and layered sole.
    for(const sole of [true,false]){
      const f=sole?1.06:1
      loft((sole?[[0,.047,.061,.14],[.023,.047,.061,.14]]:[[.02,.047,.061,.14],[.049,.047,.061,.137],[.066,.028,.058,.116],[.097,-.005,.055,.077],[.14,0,.052,.061]])
        .map(([h,v,w,d])=>[h,a+.16*s*v,b+v,w*f,d*f]),sole?.64:.91)
    }
    loft([[.09,a,b,.059,.073],[.135,a,b,.068,.071],[.157,a,b+.006,.074,.081],[.174,a,b,.063,.071],[.201,a,b,.07,.08],[.31,a*.96,b-.013,.082,.084],[.406,a*.91,b,.077,.081],[.453,a*.88,b+.017,.082,.09],[.473,a*.88,b+.005,.076,.085],[.491,a*.87,b+.013,.086,.093],[.544,a*.86,b+.011,.08,.096],[.72,s*.099,b*.57,.102,.122],[.89,s*.087,0,.109,.133],[.969,s*.082,0,.094,.1]],.92,16,(p,i,t)=>{
      p.y+=Math.sin(t+.72*i)*.011
      p.z+=.004*Math.sin(6*t+i*.29)
      return p
    })
    if(!civil){
      loft([[.119,a,b,.069,.077],[.159,a,b,.075,.085],[.193,a,b,.067,.078],[.32,a*.96,b-.01,.089,.092],[.416,a*.91,b,.088,.096],[.424,a*.91,b,.094,.099],[.445,a*.91,b,.095,.102]],.78)
      sweep([[a,.12,b+.077,.003],[a*.96,.311,b+.083,.005],[a*.91,.441,b+.1,.004]],1.21)
    }
  }
  torso=seated
  const hem=seated?.802:stone?.493:composer?.582:early?.671:mid?.83:.79
  const width=stone?.309:composer?.255:early?.252:.227
  loft([[hem,0,-.015,width,.207],[hem+.024,0,-.015,width,.209],[.846,0,-.009,.225,.169],[.97,0,-.006,.215,.159],[1.045,0,0,.19,.143],[1.111,0,0,.188,.139],[1.212,-.004,0,.208,.148],[1.32,-.009,0,.239,.159],[1.411,-.01,-.011,.252,.14],[1.467,-.01,-.018,.216,.117],[1.51,0,-.009,.117,.101],[1.546,0,0,.084,.085]],1,48,(p,i,t)=>{
    const wave=Math.cos((early?20:11)*t+.51*p.y)+.4*Math.cos(17*t-1.6*p.y)
    const r=wave*(i<3?.011:.003)
    p.x+=Math.sin(t)*r;p.z+=Math.cos(t)*r
    if(i<3){
      const f=i<2?1:.32
      p.y+=f*(.013*wave+(stone?.084:.012)*Math.sin(t))
      if(stone){p.x+=f*.118*Math.max(0,Math.sin(t));p.z+=f*.06*Math.sin(t*2)}
    }
    return p
  })
  // Front opening, lapels and draped overcoat.
  if(civil){
    panel([[-.1,1.485,.089],[.1,1.485,.089],[0,1.218,.16]],1.34)
    for(const s of [-1,1]){
      const lapel=[[s*.096,1.519,.081],[s*.159,1.426,.121],[s*.099,1.398,.158],[s*.149,1.38,.141],[-s*.016,1.135,.152],[s*.059,1.421,.168]]
      panel([lapel[5],...lapel.slice(0,5)],1.13)
      sweep(lapel.slice(0,5).map(p=>[...p,.006]),1.26)
      sweep([[s*.182,1.018,.08,.003],[s*.186,.943,.098,.012],[s*.119,.91,.142,.009],[s*.081,.908,.146,.003]],1.18)
      for(let j=0;j<4;j++)sweep([[s*(.084+j*.032),1.032,.121-j*.014,.002],[s*(.101+j*.03),.822,.15-j*.019,.009],[s*(.121+j*.042),hem+.125,.174-j*.024,.004]],1.04)
    }
    sweep([[0,1.496,.136,.021],[0,1.45,.154,.028],[.004,1.405,.162,.014],[.003,1.279,.165,.027]],.73)
    if(composer)for(const s of [-1,1])oval(.038*s,1.468,.155,.044,.026,.016,.79,s*.3)
    sweep([[0,1.201,.151,.006],[.006,1.049,.147,.007],[.012,.857,.17,.008],[.041,hem+.018,.2,.01]],.68)
    if(stone)for(let i=0;i<5;i++){
      const a=i*.033
      sweep([[.122+a*.12,1.02,.104,.003],[.165+a*.53,.82,.127-a*.2,.016],[.216+a,.688,.18-a*.56,.024],[.27+a,.59+a*.62,.153-a*.43,.011]],1.06)
    }
  }else{
    loft([[1.032,0,0,.203,.151],[1.041,0,0,.209,.154],[1.102,0,0,.205,.152],[1.109,0,0,.199,.149]],.71)
    oval(0,1.07,.154,.051,.035,.012,1.32)
    loft([[1.455,0,0,.132,.11],[1.502,0,0,.117,.106],[1.554,0,.015,.111,.098]],.79)
    if(early){
      for(let j=0;j<7;j++)for(let i=0;i<23;i++){
        const a=(i+j*.5)*2*pi/23
        oval(.199*Math.sin(a),1.123+j*.034,(.147+j*.002)*Math.cos(a),.023,.021,.012,.83+(j%2)*.15,0,7)
      }
    }else{
      for(const s of [-1,1]){
        sweep([[s*.088,1.48,.094,.022],[s*.042,1.32,.161,.023],[-s*.064,1.119,.141,.02]],1.18)
        oval(s*.196,1.458,0,.091,.028,.114,1.23,s*-.17)
        if(mid)for(let i=0;i<10;i++)sweep([[s*(.204+i*.008),1.457,.093-i*.012,.006],[s*(.224+i*.008),1.372,.105-i*.012,.004]],1.12)
      }
      if(late)for(const s of [-1,1]){
        panel([[s*.069,1.324,.168],[s*.173,1.307,.125],[s*.168,1.207,.11],[s*.07,1.22,.147]],.88)
        sweep([[s*.069,1.314,.168,.006],[s*.12,1.281,.151,.009],[s*.173,1.3,.125,.006]],1.24)
      }
    }
  }
  for(const s of [-1,1])for(let i=0;i<(civil?4:6);i++)
    oval(s*(civil?.052:.074),civil?1.177-.079*i:1.398-.048*i,civil?.142:.149,.011,.011,.009,1.3,0,8)


  const raisedSide=late?1:-1
  for(const s of [-1,1]){
    const raised=!civil&&s===raisedSide
    const chest=civil?(stone?s===-1:s===1):!raised&&early
    const shoulder=V(s*.223,1.395,-.009)
    oval(...shoulder.toArray(),.085,.082,.093,.99,0,16)
    const elbow=raised?V(s*(mid?.399:.366),1.69,.06):chest?V(s*.303,1.138,.102):V(s*.309,1.132,stone?.006:.065)
    const wrist=raised?V(s*(early?.357:.463),1.956,.09):chest?V(s*.113,1.253,.229):V(s*(stone?.212:composer?.332:.276),stone?.956:.865,composer?.206:.149)
    if(seated){
      if(s>0){elbow.set(.316,1.176,.181);wrist.set(.435,1.17,.433)}
      else {elbow.set(-.303,1.13,-.048);wrist.set(-.327,.872,-.013)}
    }
    const upper=elbow.clone().sub(shoulder),lower=wrist.clone().sub(elbow)
    const row=(p,d,t,r)=>[...p.clone().addScaledVector(d,t).toArray(),r]
    sweep([row(shoulder,upper,-.19,.049),row(shoulder,upper,-.06,.08),row(shoulder,upper,.22,.091),row(shoulder,upper,.62,.082),row(shoulder,upper,.83,.078),row(shoulder,upper,.89,.086),row(shoulder,upper,1,.072)],1,16)
    oval(...elbow.toArray(),.074,.078,.073,.96)
    sweep([row(elbow,lower,0,.074),row(elbow,lower,.12,.08),row(elbow,lower,.21,.074),row(elbow,lower,.29,.078),row(elbow,lower,.75,.062),row(elbow,lower,.97,.061),row(elbow,lower,1,.054)],1,16)
    sweep([row(elbow,lower,.78,.064),row(elbow,lower,.83,.067),row(elbow,lower,.99,.064),row(elbow,lower,1,.061)],civil?.89:.74,16)
    const handAxis=raised?V(s*.09,1,.03):chest?V(-s,.72,-.06):V(-s*.23,-1,.16)
    if(seated)handAxis.set(s>0?.49:-.23,s>0?-.12:-1,s>0?.78:.19)
    frame.makeRotationFromQuaternion(new T.Quaternion().setFromUnitVectors(V(0,1,0),handAxis.normalize())).setPosition(wrist)
    loft([[-.028,0,0,.034,.029],[.014,0,0,.036,.027],[.063,0,0,.044,.026],[.087,0,.004,.042,.022],[.101,0,.009,.038,.019]],1.08,14)
    for(let i=0;i<4;i++){
      const a=(i-1.5)*.021,l=([.061,.078,.083,.073][i])
      sweep([[a,.078,.003,.012],[a,.097,.009,.012],[a,.091+l*.51,.023,.011],[a,.091+l*.56,.051,.009],[a,.088+l*.39,.062,.007]],1.13,8)
    }
    sweep([[-s*.026,.029,.008,.019],[-s*.039,.058,.023,.017],[-s*.034,.089,.045,.013],[-s*.011,.104,.055,.011]],1.18,10)
    if(raised){
      // A spray of laurel above the clenched hand.
      for(const f of [-1,1]){
        sweep([[0,.01,.036,.008],[.013*f,.148,.037,.006],[.054*f,.252,.04,.003]],.91)
        for(let i=0;i<5;i++){
          const a=f*(.019+i*.009),h=.14+.022*i
          oval(a,h,.037,.013,.037,.008,1.15,-f*.85,8)
          oval(a-f*.018,h+.012,.044,.011,.033,.007,.94,f*.48,8)
        }
      }
    }
    if(composer&&!chest&&!seated)sweep([[-.019,.091,.044,.005],[.354,.221,.042,.002]],1.3)
    frame.identity()
  }

  // Skull, jaw, bridge of the nose, cheekbones and recessed orbits.
  loft([[1.426,0,0,.088,.097],[1.536,0,.019,.083,.082],[1.637,0,.021,.077,.081]],.96)
  frame.makeRotationFromEuler(new T.Euler(composer?.112:stone?-.052:-.19,composer?-.28:stone?.22:late?.22:-.13,composer?-.09:.024,'YXZ')).setPosition(0,1.536,.027)
  if(seated)frame.makeRotationFromEuler(new T.Euler(.12,.49,-.06,'YXZ')).setPosition(0,1.536,.027)
  const jaw=early?1.12:composer?1.07:1
  loft([[.006,0,.056,.031,.038],[.016,0,.05,.052*jaw,.054],[.039,0,.028,.072*jaw,.077],[.072,0,.017,.084*jaw,.09],[.096,0,.009,.089*jaw,.1],[.118,0,.003,.094,.104],[.134,0,-.002,.094,.103],[.149,0,-.004,.095,.113],[.173,0,-.006,.096,.116],[.201,0,-.008,.094,.115],[.226,0,-.009,.09,.107],[.248,0,-.011,.078,.092],[.266,0,-.011,.061,.071],[.279,0,-.01,.035,.043],[.283,0,-.009,.013,.017]],1.08,40,(p,i,t)=>{
    if(Math.cos(t)>0&&i>=4&&i<9)p.z-=(i===6?.012:.004)*Math.exp(-((Math.abs(p.x)-.038)**2)/.00039)
    return p
  })
  loft([[.071,0,.112,.009,.009],[.085,0,.117,.017,.024],[.096,0,.12,.017,.026],[.116,0,.108,.012,.02],[.153,0,.099,.009,.014],[.167,0,.095,.013,.014]],1.15,14)
  for(const s of [-1,1]){
    oval(s*.017,.085,.118,.012,.01,.013,1.07)
    oval(s*.015,.081,.127,.006,.003,.005,.45,0,8)
    oval(s*.049,.101,.072,.032,.024,.021,1.06,-s*.4)
    oval(s*.039,.131,.089,.021,.007,.008,.72,-s*.06)
    oval(s*.037,.13,.096,.005,.005,.003,.4,0,8)
    sweep([[s*.015,.132,.102,.002],[s*.036,.139,.1,.004],[s*.051,.137,.094,.003],[s*.064,.131,.085,.002]],1.19)
    sweep([[s*.014,.146,.11,.004],[s*.037,.153,.102,.007],[s*.059,.15,.092,.006],[s*.077,.147,.072,.002]],.88)
    sweep([[s*.019,.088,.114,.002],[s*.033,.072,.105,.004],[s*.04,.047,.093,.001]],1.14)
    oval(s*.094,.11,-.004,.019,.035,.021,1.06,-s*.13)
    oval(s*.107,.114,.003,.008,.021,.012,.67)
    sweep([[s*.105,.095,.011,.003],[s*.107,.124,.016,.006],[s*.101,.14,.006,.005],[s*.098,.131,-.014,.003]],1.19)
  }
  oval(0,.026,.097,.035,.019,.013,1.09)
  oval(0,.048,.105,.029,.007,.007,1.08)
  sweep([[-.031,.055,.101,.001],[0,.054,.112,.0025],[.031,.055,.101,.001]],.49)
  if(!late)for(const s of [-1,1])for(let i=0;i<5;i++){
    const l=mid?.071:composer?.055:.043
    sweep([[s*.002,.07-i*.002,.111,.004],[s*.022,.069-i*.003,.114,.005],[s*l,.056-i*.002,.096,.004],[s*(l+.009),mid?.071:.044,.087,.001]],.64+i*.035,7)
  }
  if(stone||early||composer){
    const len=early?.081:composer?.06:.036
    for(let i=-6;i<=6;i++){
      const u=i*.006
      sweep([[u,.04,.101-Math.abs(u)*.21,.006],[u,.018,.105-Math.abs(u)*.15,.008],[u*.82,-len*.36,.101,.006],[u*.51,-len+Math.abs(u)*.45,.089,.002]],.7+.033*(i%3),7)
    }
  }
  if(stone||composer){
    for(let i=0;i<32;i++){
      const t=.97+i*(2*pi-1.94)/31
      const u=Math.sin(t),v=Math.cos(t)
      sweep([[.077*u,.214,.083*v-.008,.005],[.091*u,.182,.111*v-.011,.009],[.094*u,.152,.108*v-.019,.007],[.087*u,.093+.05*v,.106*v-.017,.003]],.79)
    }
    if(composer)for(let i=0;i<27;i++){
      const a=i/26*2*pi,u=Math.sin(a),v=Math.cos(a)
      sweep([[.051*u,.269+.011*u,.07*v,.021],[.083*u,.242+.013*u,.098*v,.027],[.102*u,.213+.016*u,.113*v,.024],[.098*u+.016,.188+.019*u,.11*v,.008]],.75+.035*(i%4),9)
      if(v<.6)for(let j=0;j<3;j++)
        sweep([[.096*u,.204-j*.043,.114*v-.01,.019],[.107*u+.013,.178-j*.043,.12*v-.02,.024],[.11*u,.155-j*.043,.122*v-.014,.019],[.086*u,.16-j*.043,.119*v,.011]],.74+.05*(j%2),8)
    }
  }else if(early){
    loft([[.174,0,0,.115,.129],[.19,0,0,.12,.138],[.209,0,0,.116,.135],[.253,0,0,.107,.116],[.299,0,0,.077,.083],[.341,0,0,.025,.026],[.362,0,0,.011,.012]],.85,24)
    for(let i=0;i<10;i++){
      const a=i*pi/5
      sweep([[.116*Math.sin(a),.197,.135*Math.cos(a),.005],[.108*Math.sin(a),.253,.116*Math.cos(a),.004],[.025*Math.sin(a),.34,.026*Math.cos(a),.002]],1.16)
    }
  }else if(mid){
    loft([[.173,0,0,.111,.125],[.189,0,0,.116,.13],[.373,0,-.022,.137,.143],[.39,0,-.023,.141,.15],[.4,0,-.023,.134,.145]],.78,24)
    oval(0,.174,.098,.117,.011,.089,.76)
    oval(0,.281,.12,.044,.061,.011,1.3)
    oval(-.094,.448,.025,.033,.093,.041,.86,-.18)
    for(let j=0;j<2;j++)sweep([[-.121,.341,.045,.005],[-.081,.236+j*.018,.114,.005],[0,.218+j*.016,.132,.005],[.081,.236+j*.018,.114,.005],[.121,.341,.045,.005]],1.25)
  }else{
    loft([[.136,0,-.011,.134,.155],[.152,0,-.011,.14,.159],[.182,0,-.014,.125,.146],[.23,0,-.017,.115,.129],[.27,0,-.017,.097,.109],[.303,0,-.015,.057,.061],[.31,0,-.015,.025,.026]],.9,32,(p,i,a)=>{
      p.y+=i<3?.028*Math.cos(a):0;return p
    })
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  geo.setIndex(idx);geo.computeVertexNormals();geo.computeBoundingBox()
  const mesh=new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,metalness:stone?.02:.52,roughness:stone?.95:.53,side:T.DoubleSide}))
  mesh.name='Smolensk / '+variant
  mesh.scale.setScalar(seated?height:height/geo.boundingBox.max.y)
  mesh.position.set(x,y,z);mesh.rotation.y=angle
  mesh.castShadow=mesh.receiveShadow=true
  scene.add(mesh)
  return mesh
}

