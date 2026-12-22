// Blonye. Coordinates in local metres before the engine's height.drape pass.
export function details(T,scene,data,kit,obstacles,tex){
  const {part,box,pole,ball,beam}=kit
  const {cos,sin,PI}=Math,gx=-158,gz=-163
  const iron=0x262b29,brass=0xb88e46,patina=0x514b34
  const stone=new T.MeshStandardMaterial({map:tex('concrete_wall_004_Diffuse.jpg'),roughness:.72})
  const yaw=-.151
  const plane=(a,u,y,v)=>[gx+cos(a)*u-sin(a)*v,y,gz+sin(a)*u+cos(a)*v]
  // Keep navigation and the map's "nearest free ground" outside the low railing.
  const centerBlock=obstacles.find(q=>q[0]===gx&&q[1]===gz)
  if(centerBlock)centerBlock[2]=4.39
  else obstacles.push([gx,gz,4.39])
  for(let i=0;i<4;i++){
    const [x,,z]=plane(yaw+i*PI/2,2.88,0,2.88)
    obstacles.push([x,z,1.52])
  }
  // Two steps and dressed granite plinth. Keep the existing statue base at 3.27.
  for(const [w,y,h,t] of [[4.29,.115,.23,0x535151],[3.78,.317,.18,0x474444],
    [2.77,.495,.18,0x96928a],[2.5,.671,.18,0x817e79],[2.28,.813,.105,0x5e5e5b],
    [2.1,1.875,2.025,0x99938c],[2.2,2.921,.085,0x777471],[2.39,3.015,.105,0x928e87],
    [2.5,3.115,.1,0xaca59c],[1.87,3.217,.106,0x52514d]])
    part('box',gx,y,gz,w,h,w,t,yaw,0,0,stone)
  // Bronze lettering and laurel leaves. Only the silhouettes of the type
  // use a texture. All the leaves and ribbons cast their own shadows.
  const inscriptions=[
    ['РУСЛАНЪ','И ЛЮДМИЛА','КАМАРИНСКАЯ'],
    ['М. И. ГЛИНКА','1804 — 1857','НОВОСПАССКОЕ'],
    ['ИВАНЪ СУСАНИНЪ','КНЯЗЬ ХОЛМСКІЙ','ИСПАНСКІЯ УВЕРТЮРЫ'],
    ['ГЛИНКѢ','РОССІЯ','1885']
  ]
  for(let side=0;side<4;side++){
    const a=yaw+side*PI/2,p=(u,y,v)=>plane(a,u,y,1.05+v)
    const canvas=document.createElement('canvas')
    canvas.width=canvas.height=512
    const g=canvas.getContext('2d')
    g.textAlign='center';g.textBaseline='middle'
    inscriptions[side].forEach((line,i)=>{
      g.font='bold '+(side===3?[76,67,61][i]:[47,40,34][i])+'px Georgia'
      for(const [dy,col] of [[5,'#302b25'],[0,'#5d5036'],[-2,'#90764b']]){
        g.fillStyle=col;g.fillText(line,256,256+(i-1)*(side===3?89:68)+dy,443)
      }
    })
    const map=new T.CanvasTexture(canvas)
    map.anisotropy=4;map.colorSpace=T.SRGBColorSpace
    const plaque=new T.Mesh(new T.PlaneGeometry(1.13,1.13),new T.MeshStandardMaterial({map,alphaTest:.39,roughness:.64}))
    plaque.position.set(...p(0,1.9,.012));plaque.rotation.y=-a;plaque.receiveShadow=true;scene.add(plaque)
    for(let i=0;i<42;i++){
      const b=2*PI*i/42,X=.704*cos(b),Y=1.89+.746*sin(b)
      const tilt=(b+PI/2)*(cos(b)>0?1:1)
      for(const s of [-1,1]){
        const r=s*.049,u=X+cos(b)*r,y=Y+sin(b)*r
        ball(...p(u,y,.053),.207,.085,.072,(i+s)%3?patina:0x736039,a,0,tilt+s*.47*(cos(b)>0?1:-1))
      }
      if(i%3===0)ball(...p(X,Y,.095),.064,.065,.053,0x927039)
    }
    for(const s of [-1,1]){
      box(...p(s*.085,1.091,.083),.084,.205,.048,patina,a,0,s*.49)
      ball(...p(s*.094,1.158,.121),.181,.097,.068,0x736039,a,0,s*.34)
    }
  }
  // Flower border inside the monument. Geometry is draped once by the engine.
  const blooms=[],colors=[]
  function petals(x,y,z,r,h,color,turn){
    const col=new T.Color(color)
    for(let j=0;j<5;j++){
      const b=turn+j*PI*.4
      blooms.push(x,y+h,z,x+r*cos(b),y,z+r*sin(b),x+r*cos(b+PI*.4),y,z+r*sin(b+PI*.4))
      for(const k of [1,.61,.8])colors.push(col.r*k,col.g*k,col.b*k)
    }
  }
  for(let side=0;side<4;side++){
    const a=yaw+side*PI/2
    box(...plane(a,0,.063,3.2),6.36,.137,1.59,0x463428,a)
    for(const v of [2.41,4.02])box(...plane(a,0,.098,v),6.39,.19,.075,0x6e665d,a)
    for(let i=0;i<8;i++)for(let j=0;j<36;j++){
      const b=side*971+i*131+j*33.22
      const [x,,z]=plane(a,(j-17.5)*.177+.036*sin(b),0,2.51+.192*i+.037*cos(b))
      const y=.244+.043*sin(b+.4)
      petals(x,.133,z,.172,y-.069,0x4c762f,b)
      for(let k=0;k<3;k++){
        const t=b+k*2.094
        petals(x+cos(t)*.057,y,z+sin(t)*.057,.069,.077,i===0||i===7?0xffeadb:k===1?0xc22c30:0xee4742,t)
      }
    }
  }
  const flowerMesh=new T.BufferGeometry()
  flowerMesh.setAttribute('position',new T.Float32BufferAttribute(blooms,3))
  flowerMesh.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  flowerMesh.computeVertexNormals()
  const flowers=new T.Mesh(flowerMesh,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}))
  flowers.receiveShadow=true;scene.add(flowers)
  // Wrought-iron staves. Each section holds its own ornamental score.
  const phrases=[[2,4,5,4,7,5,2],[5,4,2,4,3,6,5],[2,5,6,5,4,3,2],[6,7,5,3,1,3,4]]
  for(let side=0;side<4;side++){
    const a=yaw+side*PI/2,r=4.37,p=(u,y,v=0)=>plane(a,u,y,r+v)
    const bar=(u,y,v,w,h,d,c)=>box(...p(u,y,v),w,h,d,c,a)
    bar(0,.081,0,2*r,.162,.302,0x88847b)
    bar(0,.177,0,2*r,.04,.32,0xaea7a0)
    for(let i=0;i<6;i++){
      const step=2*r/6,x=i*step-r
      const center=x+step*.5
      for(const [y,w,h,c] of [[.28,.142,.16,iron],[.38,.115,.06,brass],[.696,.075,.65,iron],
        [1.035,.13,.06,iron],[1.116,.118,.10,brass]])pole(...p(x,y),w,h,w,c)
      ball(...p(x,1.212),.091,.139,.091,iron)
      for(let j=0;j<5;j++)bar(center,.461+j*.105,0,step,.019,.027,iron)
      for(const y of [.29,1.0])bar(center,y,0,step,.028,.034,iron)
      const line=phrases[(i+side)%phrases.length]
      for(let j=0;j<line.length;j++){
        const u=x+.19+j*.18,v=.461+.0525*line[j],k=line[j]>4?-1:1
        ball(...p(u,v,.025),.113,.079,.049,brass,a,0,.32)
        bar(u+.046*k,v+k*.113,.025,.014,.235,.023,brass)
        if(j===0||j===4)beam(p(u+.046*k,v+.22*k,.025),p(u+.118*k,v+.158*k,.025),.022,brass)
      }
      for(const dx of [-.43,0,.43])obstacles.push([p(center+dx,.1)[0],p(center+dx,.1)[2],.2])
    }
  }
  // Blonye fountain. The engine already supplies jets, rails, water and basin.
  const fx=-246,fz=-162
  for(let i=0;i<72;i++){
    const a=(i+.5)*PI/36,c=cos(a),s=sin(a)
    const q=(r,y)=>[fx+c*r,y,fz+s*r]
    // The top of the original water plane is at y=.615.
    part('box',...q(8.88,.606),.768,.116,.46,i%3===1?0xb7aba1:0xada39c,a+PI/2,0,0,stone)
    part('box',...q(9.017,.362),.782,.35,.093,i%2?0x847970:0x786f69,a+PI/2,0,0,stone)
  }
  for(const [r,n] of [[8,56],[4.4,42],[1.35,24]]){
    for(let i=0;i<n;i++){
      const t=2*PI*i/n,x=fx+r*cos(t),z=fz+r*sin(t)
      pole(x,.633,z,.166,.047,.166,0x515859)
      pole(x,.673,z,.082,.062,.082,0xadb5b6)
    }
  }
  return ()=>{flowers.visible=!scene.parent?.userData.winter}
}
