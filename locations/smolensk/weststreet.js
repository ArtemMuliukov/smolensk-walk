// Shop names and building/stop locations: west.osm. Sign shapes and
// storefront colours approximate the businesses' visual identity.
export function weststreet(T,scene,data,tex,obstacles,kit,level){
  const {hypot,atan2,cos,sin,PI}=Math
  const iron=0x343b3c,wood=0xa17b50,light=0xe5e2d9
  const materials=new Map()
  function material(color){
    if(!materials.has(color))materials.set(color,new T.MeshStandardMaterial({color,roughness:.78}))
    return materials.get(color)
  }
  const cube=new T.BoxGeometry(),cylinder=new T.CylinderGeometry(.5,.5,1,24)
  const glass=new T.MeshStandardMaterial({color:0x9bacb0,transparent:true,opacity:.38,roughness:.18,side:T.DoubleSide,depthWrite:false})
  const visible=[]
  function place(x,z,a=0){
    const group=new T.Group()
    group.position.set(x,0,z);group.rotation.y=-a;group.userData.rigid=true
    scene.add(group);visible.push([group,x,z])
    function mesh(geo,u,y,v,w,h,d,m){
      const shape=new T.Mesh(geo,m?.isMaterial?m:material(m))
      shape.position.set(u,y,v);shape.scale.set(w,h,d)
      shape.castShadow=!shape.material.transparent;shape.receiveShadow=true;group.add(shape)
      return shape
    }
    return {group,box:(...a)=>mesh(cube,...a),round:(...a)=>mesh(cylinder,...a),
      stop(u,v,r){obstacles.push([x+u*cos(a)-v*sin(a),z+u*sin(a)+v*cos(a),r])}}
  }
  const lit=[]
  function letter(frame,u,y,v,w,h,title,background,foreground='#ffffff',night=true){
    const canvas=document.createElement('canvas')
    canvas.width=1024;canvas.height=256
    const g=canvas.getContext('2d')
    g.fillStyle=background;g.fillRect(0,0,1024,256)
    g.strokeStyle=foreground;g.globalAlpha=.4;g.lineWidth=4;g.strokeRect(8,8,1008,240);g.globalAlpha=1
    g.fillStyle=foreground;g.font='bold 144px Arial';g.textAlign='center';g.textBaseline='middle'
    g.fillText(title,512,134,954)
    const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
    const mat=new T.MeshStandardMaterial({map,roughness:.68,emissiveMap:map,emissive:0xffffff,emissiveIntensity:0})
    if(night)lit.push(mat)
    frame.box(u,y,v-.028,w,h,.10,iron)
    const sign=new T.Mesh(new T.PlaneGeometry(w,h),mat)
    sign.position.set(u,y,v+.03);frame.group.add(sign)
  }
  const byId=new Map(data.buildings.map(b=>[String(b.id),b]))
  function shop(id,x,z,faceX,faceZ,name,width,bg,fg,storefront=true,height=.55){
    const b=byId.get(String(id))
    if(!b)return
    const p=b.poly
    const winding=Math.sign(p.reduce((a,[x,z],i)=>{const [X,Z]=p[(i+1)%p.length];return a+x*Z-X*z},0))
    const edges=p.flatMap(([X,Z],i)=>{
      const [a,c]=p[(i+1)%p.length],L=hypot(a-X,c-Z)
      if(L<2.1)return []
      const dx=(a-X)/L,dz=(c-Z)/L,nx=dz*winding,nz=-dx*winding
      if(nx*faceX+nz*faceZ<.45)return []
      const w=Math.min(width,L-.22),u=Math.max(w/2+.1,Math.min(L-w/2-.1,(x-X)*dx+(z-Z)*dz))
      const sx=X+u*dx,sz=Z+u*dz
      return [{sx,sz,nx,nz,w,dist:hypot(sx-x,sz-z)}]
    }).sort((a,b)=>a.dist-b.dist)
    if(!edges.length)return
    const {sx,sz,nx,nz,w}=edges[0]
    const frame=place(sx,sz,atan2(-nx,nz))
    // The sign sits immediately over the shop window in the existing facade.
    const floor=(Number(b.h)||6)/Math.max(1,Number(b.levels)||1)
    const y=Math.min(floor-.31,2.77)
    const base=level(b.x??sx,b.z??sz)-level(sx,sz)
    const signY=Math.max(2.42,y+base)
    if(storefront){
      const bottom=.27,top=signY-height/2-.04
      if(top>1.8){
        frame.box(0,(bottom+top)/2,.125,w,top-bottom,.24,iron)
        const n=Math.max(2,Math.round(w/1.18)),bay=w/n
        for(let i=0;i<n;i++){
          const u=(i+.5-n/2)*bay
          frame.box(u,(bottom+top)/2,.257,bay-.065,top-bottom-.1,.029,0x354a53)
          frame.box(u,top-.24,.277,bay-.1,.10,.018,0xa9b8b8)
          if(i===n-1)frame.box(u+.25,1.08,.295,.035,.23,.035,0xd5d8d1)
          else frame.box(u,.72,.272,bay-.1,.55,.018,0x768784)
        }
      }
    }
    letter(frame,0,signY,.27,w,height,name,bg,fg)
  }
  // Bagrationa commercial junction and Nakhimova 11/14.
  for(const entry of [
    [78411814,-1668.84,-119,0,-1,'Папирус',5.3,'#334574','#ffffff'],
    [78411814,-1662.10,-119.5,0,-1,'Сад и огород',4.8,'#486f35','#ffffff'],
    [78411838,-1713.68,-95.51,-1,0,'ЭЛЬДОРАДО',10.2,'#d72b2b','#ffffff'],
    [78411838,-1713.93,-113.11,-1,0,'ДОМИНО',5.8,'#883329','#fff2bc'],
    [114714489,-1755.8,-55.87,1,0,'Моя аптека',4.1,'#247547','#ffffff'],
    [114714489,-1756.37,-70.34,1,0,'For you',3.3,'#efd9df','#58404a'],
    [114714489,-1756.61,-74.65,1,0,'Билайн',3.7,'#f5c82d','#28282a'],
    [1074494924,-1761,-163.2,0,1,'ПиццаФабрика',7.4,'#e4772d','#ffffff'],
    [1074494924,-1768,-163.2,0,1,'DNS',4.8,'#ef7925','#ffffff'],
    [78411878,-1798.22,-169.31,0,1,'5 ПЯТЁРОЧКА',11,'#e02e40','#ffffff'],
    [78411878,-1870.19,-165.89,0,1,'МАГНИТ',10,'#c62235','#ffffff'],
    [78411878,-1852.01,-163.83,0,1,'ВкусВилл',11,'#f2f3e7','#388749'],
    [238935485,-1782.49,-228.76,1,0,'ПОЧТА РОССИИ',6.9,'#254f91','#ffffff'],
    [238935485,-1779.33,-213.79,1,0,'OZON',4.4,'#0764ef','#ffffff'],
    [78411821,-1714,-191,0,1,'Стоматологическая поликлиника № 2',11.4,'#f1f0eb','#245b73',false],
    [98528113,-1609,-115,0,-1,'ШКОЛА № 8',9.4,'#3b586e','#ffffff',false],
  ])shop(...entry)

  function bench(f,u,v){
    for(let i=0;i<5;i++)f.box(u,.46,v+(i-2)*.10,1.75,.05,.089,wood)
    for(let i=0;i<4;i++)f.box(u,.59+i*.10,v-.24-i*.015,1.75,.083,.045,wood)
    for(const d of [-.68,.68]){
      f.box(u+d,.22,v,.06,.45,.47,iron)
      f.box(u+d,.64,v-.24,.055,.52,.06,iron)
      f.stop(u+d,v,.22)
    }
  }
  function lamp(f,u,v){
    f.round(u,1.94,v,.10,3.88,.10,iron)
    f.round(u,3.84,v,.30,.15,.30,iron)
    const bulb=new T.MeshStandardMaterial({color:0xfff0cc,emissive:0xffe6a1,emissiveIntensity:0})
    lit.push(bulb);f.round(u,3.90,v,.32,.12,.32,bulb)
    f.round(u,4.0,v,.37,.09,.37,iron);f.stop(u,v,.14)
  }
  function shelter(x,z,name,roof,angle){
    const f=place(x,z,angle)
    if(roof){
      for(const u of [-2.4,2.4])for(const v of [-.72,.72]){
        f.box(u,1.26,v,.09,2.52,.09,iron);f.stop(u,v,.12)
      }
      f.box(0,2.53,0,5.25,.12,1.9,0x65777b).rotation.x=.06
      for(const u of [-1.6,0,1.6]){
        f.box(u,1.47,-.72,1.52,1.75,.055,glass)
        f.box(u+.8,1.47,-.72,.05,1.75,.075,iron)
      }
      for(const u of [-2.4,2.4])f.box(u,1.47,0,.045,1.72,1.36,glass)
      bench(f,0,-.32)
      letter(f,0,2.33,.75,4.7,.28,name,'#305577','#ffffff',false)
    }else{
      f.round(0,1.34,0,.066,2.68,.066,iron);f.stop(0,0,.12)
      letter(f,0,2.32,0,.8,.58,'А','#245d9c','#ffffff',false)
    }
  }
  // Mapped platform nodes. The first is a stand-alone stop marker.
  shelter(-1689.44,-133.13,'Улица Багратиона',true,PI-.022)
  shelter(-1769.6,-98.6,'Улица Багратиона',false,0)
  shelter(-1739.1,-58,'Улица Багратиона',false,-PI/2)
  shelter(-1730.6,-99,'Улица Багратиона',false,PI/2)
  shelter(-832,-104,'Улица Дзержинского',false,PI+.42)
  shelter(-835,-124,'Улица Дзержинского',true,.42)
  shop(98350745,-727,-37,0,-1,'BELWEST',6.55,'#93202b','#ffffff')
  // Street-facing end walls. Reuse facade projection so the placards follow
  // both the slight rotation and the local gradient of the five-storey blocks.
  for(const [id,n,x,z,s] of [[78411880,4,-1514,-172,1],[78411857,3,-1432,-127,-1],
    [78411920,5,-1510,-126,-1],[238814831,6,-1557,-171,1],[78411892,7,-1553,-126,-1],
    [238814591,10,-1668,-168,1],[98528101,1,-1364,-113,-1]]){
    shop(id,x,z,0,s,'НАХИМОВА  '+n,1.68,'#214565','#fff9ec',false,.42)
  }
  // Parked cars. The transverse profiles describe sill, shoulder and roof.
  // Batch trim, glass and running gear into the same coloured mesh as the shell.
  const finish=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.43,metalness:.18})
  const tire=new T.CylinderGeometry(.5,.5,1,22).rotateZ(PI/2).toNonIndexed(),trim=cube.toNonIndexed()
  function sedan(x,z,a,paint,wagon){
    const points=[],colors=[],tint=new T.Color(),window=0x30414d,black=0x1b1c20,chrome=0xbbc0c3
    const add=(c,...p)=>{tint.set(c);for(const q of p){points.push(...q);colors.push(tint.r,tint.g,tint.b)}}
    function piece(c,u,y,v,w,h,d,geo=trim){
      const p=geo.attributes.position.array
      tint.set(c)
      for(let j=0;j<p.length;j+=3){
        points.push(u+w*p[j],y+h*p[j+1],v+d*p[j+2]);colors.push(tint.r,tint.g,tint.b)
      }
    }
    const profiles=[[-2.15,.74,.83,.86,.68],[-2.01,.85,.93,wagon?1.12:.945,.73],
      [-1.52,.88,.96,wagon?1.44:1.04,.7],[-.81,.88,.95,1.48,.67],[-.32,.89,.93,1.51,.67],
      [-.23,.89,.93,1.51,.67],[.42,.88,.89,1.46,.65],[1.13,.87,.85,.91,.74],
      [1.71,.89,.79,.815,.76],[2.09,.82,.695,.733,.72],[2.19,.74,.57,.60,.69]]
    const sections=profiles.map(([v,w,h,H,r])=>[[-w+.09,.22],[-w,.46],[-w,h],[-r,H-.036],[-r+.14,H],[r-.14,H],[r,H-.036],[w,h],[w,.46],[w-.09,.22]].map(([u,y])=>[u,y,v]))
    for(let i=1;i<sections.length;i++){
      const p=sections[i-1],q=sections[i]
      for(let j=0;j<10;j++){
        const k=(j+1)%10,glass=(j===2||j===6)&&i>=3&&i<=7&&i!==5||j>=3&&j<=5&&(i===7||i===(wagon?2:3))
        add(glass?window:j===9?black:paint,p[j],p[k],q[j],q[j],p[k],q[k])
      }
    }
    for(const p of [sections[0],sections.at(-1)])for(let k=1;k<9;k++)add(paint,p[0],p[k],p[k+1])
    for(const s of [-1,1]){
      for(const v of [-1.37,1.39]){
        piece(black,s*.83,.329,v,.19,.686,.686,tire)
        piece(chrome,s*.93,.329,v,.026,.478,.478,tire)
        piece(0x454947,s*.945,.329,v,.02,.372,.372,tire)
        for(let i=0;i<5;i++){
          const b=i*PI*.4
          piece(chrome,s*.96,.329+.104*cos(b),v+.104*sin(b),.025,.089,.089,tire)
        }
      }
      piece(paint,s*.94,.944,.79,.213,.127,.158)
      piece(black,s*.94,.944,.702,.185,.092,.03)
      piece(0xe4e1ce,s*.571,.587,2.185,.376,.123,.07)
      piece(0x9a1d1b,s*.57,.714,-2.154,.392,.161,.051)
      piece(black,s*.865,.239,0,.044,.058,1.98)
      for(const v of [-1.08,-.08])piece(chrome,s*.892,.819,v,.025,.031,.18)
      piece(0xd9d8cd,0,.461,s>0?2.226:-2.16,.5,.113,.025)
    }
    piece(black,0,.433,2.197,1.014,.266,.036)
    piece(chrome,0,.57,2.207,.97,.028,.025)
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(points,3))
    g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.computeVertexNormals()
    const f=place(x,z,a),m=new T.Mesh(g,finish)
    const sy=(u,v)=>level(x+u*cos(a)-v*sin(a),z+u*sin(a)+v*cos(a))
    m.rotation.x=Math.atan((sy(0,-1.38)-sy(0,1.38))/2.76)
    m.rotation.z=Math.atan((sy(.82,0)-sy(-.82,0))/1.64)
    m.castShadow=m.receiveShadow=true;f.group.add(m)
    for(const dv of [-1.38,0,1.38])f.stop(0,dv,.91)
  }
  for(const [i,c,a,w] of [[1,0x646e77,0,1],[4,0x892d29,PI,0],[9,0xcacac6,0,0],[10,0x263448,PI,1],[15,0x888781,.05,0]]){
    sedan(-1495+(i+.5)*2.7,-172.1-i*.05,a-.02,c,w)
  }
  sedan(-1488,-235,PI+.034,0xddd8cd,1)
  sedan(-1481,-235,-.05,0x494b51,0)
  sedan(-1678,-125,PI/2,0x354953,0)
  sedan(-1700,-128,-PI/2,0xc6c5c0,1)
  // 2nd Vyazemskaya, 4. Street-facing parking, iron railings and young pines
  // are visible in both 2017 and 2026. The courtyard equipment is illustrative.
  const {box,beam,pole,ball,part}=kit
  for(const [x,z,c,a,w] of [
    [-1510,-245,0xd7d8d1,1.42,0],[-1510.7,-248,0x353942,1.49,1],[-1511.5,-254,0xc6c7c7,1.51,0],
    [-1512,-257,0x8e3832,1.5,0],[-1512.4,-260,0x465573,1.49,1],[-1513,-285,0xe2e1d7,1.53,1],
    [-1513.2,-288,0x545e68,1.54,0],[-1513.5,-310,0x4d565b,1.55,0],[-1513.5,-313,0xb7b9b8,1.53,1],
    [-1513.5,-316.3,0xe4e3d8,1.55,1],[-1513.5,-322,0x614045,1.55,0],[-1513.5,-330,0x7d878e,1.48,0],
    [-1466,-266,0xbcc4cd,-1.56,0],[-1466,-276,0x4d5760,-1.61,1],[-1466,-280,0xe7e6df,-1.52,0],
    [-1523,-275,0x767965,.05,0],[-1524,-292,0x574440,3.18,0],[-1525,-306,0xcccec7,.03,1]
  ])sedan(x,z,a,c,w)
  function railing(x,z,X,Z,h){
    const n=Math.ceil(hypot(X-x,Z-z)/2.4),dx=(X-x)/n,dz=(Z-z)/n,a=atan2(dz,dx),w=hypot(dx,dz)
    for(let i=0;i<n;i++){
      const u=x+i*dx,v=z+i*dz
      box(u,h*.5,v,.081,h+.09,.081,iron,a)
      for(const y of [.14,h-.18,h-.04])box(u+dx/2,y,v+dz/2,w,.038,.045,iron,a)
      for(let j=1;j<=12;j++)box(u+dx*j/13,h*.5,v+dz*j/13,.026,h,.026,iron,a)
      for(let j=0;j<3;j++)obstacles.push([u+dx*j/3,v+dz*j/3,.1])
    }
  }
  railing(-1501,-260,-1505,-244,1.93)
  railing(-1505,-244,-1503,-236,1.93)
  railing(-1495,-241,-1474,-245,1.93)
  railing(-1474,-245,-1447,-249,1.93)
  // Usable openings for the driveway, east path and pedestrian entrance.
  railing(-1461,-285,-1461,-263,.78)
  railing(-1468,-305,-1468,-291,.78)
  railing(-1468,-305,-1465,-309,.78)
  // One cutout per species, branching silhouettes shared across the street.
  let foliageSeed=238814783
  const rnd=()=>((foliageSeed=Math.imul(foliageSeed,1664525)+1013904223>>>0)/4294967296)
  function sprays(conifer){
    const c=document.createElement('canvas'),g=c.getContext('2d')
    c.width=c.height=512
    function stick(x,y,X,Y,w,color){
      g.strokeStyle=color;g.lineWidth=w;g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.stroke()
    }
    function grow(x,y,a,l,depth){
      const X=x+sin(a)*l,Y=y-cos(a)*l
      stick(x,y,X,Y,1.9+depth*1.6,'#64513a')
      if(depth){
        for(let i=0;i<5;i++){
          const p=.36+.155*i
          grow(x+(X-x)*p,y+(Y-y)*p,a+(i===4?0:(i%2?1:-1)*(.52+rnd()*.49)),l*(.52+.19*rnd()),depth-1)
        }
      }else{
        const light=18+(480-Y)*.029+rnd()*9
        for(let i=0;i<(conifer?60:21);i++){
          const t=rnd(),b=a+(rnd()-.5)*2.65,k=(conifer?13:10)+rnd()*24
          const u=x+(X-x)*t,v=y+(Y-y)*t
          const color='hsl('+(conifer?83+rnd()*24:67+rnd()*27)+','+(31+rnd()*22)+'%,'+(light+rnd()*15-9)+'%)'
          if(conifer)stick(u,v,u+sin(b)*k,v-cos(b)*k,1.6+rnd()*2.2,color)
          else{
            g.fillStyle=color;g.beginPath();g.ellipse(u+k*sin(b),v-k*cos(b),5+rnd()*6,9+rnd()*7,b,0,2*PI);g.fill()
          }
        }
      }
    }
    grow(256,510,0,166,3)
    const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
    const mat=new T.MeshStandardMaterial({map,side:T.DoubleSide,roughness:.92,alphaTest:.32})
    const poses=[],obj=new T.Object3D(),up=new T.Vector3(0,1,0),dir=new T.Vector3()
    return {
      add(x,y,z,az,tilt,roll,len,w){
        obj.position.set(x,y,z)
        dir.set(cos(az)*cos(tilt),sin(tilt),sin(az)*cos(tilt))
        obj.quaternion.setFromUnitVectors(up,dir);obj.rotateY(roll)
        obj.scale.set(w,len,1);obj.updateMatrix();poses.push(obj.matrix.clone())
      },
      finish(){
        const geo=new T.PlaneGeometry(1,1).translate(0,.5,0)
        const mesh=new T.InstancedMesh(geo,mat,poses.length)
        poses.forEach((m,i)=>mesh.setMatrixAt(i,m))
        mesh.userData.absoluteHeight=true;mesh.receiveShadow=mesh.castShadow=true
        mesh.computeBoundingSphere();scene.add(mesh);visible.push([mesh,-1506,-300])
      }
    }
  }
  const needles=sprays(true),hedge=sprays(false)
  function pine(x,z,h){
    const base=level(x,z)
    part('taper',x,h*.47,z,.17,h*.94,.17,0x77583e)
    obstacles.push([x,z,.14])
    for(let i=0;i<51;i++){
      const f=i/51,a=i*2.399+x+rnd()*.4,d=h*(.13+rnd()*.11)*(1-f*.85),y=h*(.16+f*.79)
      const u=x+d*cos(a),v=z+d*sin(a),rise=(.03+.23*f)*h
      beam([x,y,z],[u,y+rise*.44,v],.027,0x664c34)
      for(let j=0;j<4;j++){
        const p=.4+j*.18
        needles.add(x+p*d*cos(a),base+y+rise*p*.44,z+p*d*sin(a),a+(j%2?1:-1)*rnd()*.8,.33+.7*rnd()+.3*f,rnd()*PI,.62+d*.51,.75+d*.45)
      }
    }
  }
  for(const p of [[-1505,-267,6],[-1506,-281,7],[-1506,-295,6.6],[-1506,-311,7.3],[-1506,-324,5.1],[-1505,-335,5.7]])pine(...p)
  for(let i=0;i<134;i++){
    const z=-266-i*.5,x=-1507+.22*sin(i)
    if([-275,-289,-303,-316,-332].some(q=>Math.abs(q-z)<1.9))continue
    for(let j=0;j<10;j++)hedge.add(x,level(x,z)-.06,z,j*2.4,.51+rnd(),rnd()*PI,.77+rnd()*.74,1.1)
  }
  // Shrubs along the brick blocks. Leave gaps at the paths and driveway.
  for(const [x,z,n] of [[-1530,-276,11],[-1530.5,-292,16],[-1531.6,-335,14],[-1532,-355,10],[-1532,-368,18]]){
    for(let i=0;i<n;i++){
      const u=x-.045*i,v=z-.64*i
      for(let j=0;j<8;j++)hedge.add(u,level(u,v)-.04,v,j*2.4,.51+rnd(),rnd()*PI,1+rnd()*.97,1.26)
    }
  }
  needles.finish();hedge.finish()
  for(let i=0;i<4;i++){
    const x=-1522.5-i*.45,z=-245-i*1.58
    box(x,.65,z,1,1.06,1.26,i===2?0xb99b33:0x575958,-.28)
    box(x,1.21,z,1.04,.11,1.31,0x404243,-.28)
    box(x+.49,.76,z-.15,.025,.18,.49,0xdbd1b3,-.28)
    obstacles.push([x,z,.59])
  }
  for(const [x,z] of [[-1502,-235],[-1503,-257],[-1505,-284],[-1506,-310],[-1507,-337]]){
    pole(x,3.58,z,.159,7.18,.159,0x959590)
    obstacles.push([x,z,.1])
  }
  for(const [x,z,X,Z] of [[-1502,-235,-1503,-257],[-1503,-257,-1505,-284],[-1505,-284,-1506,-310],[-1506,-310,-1507,-337]]){
    for(const dy of [0,.18])for(let i=0;i<7;i++){
      const point=t=>[x+t*(X-x),6.88+dy-.56*sin(PI*t),z+t*(Z-z)]
      beam(point(i/7),point((i+1)/7),.032,iron)
    }
  }
  const blue=0x345f89,red=0xac5234,sand=0xddaf50
  for(const x of [-1453,-1450])for(const z of [-297,-300]){
    pole(x,1.38,z,.127,2.77,.127,blue);obstacles.push([x,z,.15])
  }
  box(-1451.5,1.21,-298.5,3.2,.15,3.2,wood)
  for(const s of [-1,1]){
    box(-1451.5+s*.87,3.03,-298.5,2.15,.095,3.65,red,0,0,-s*.42)
    box(-1451.5+s*.56,.79,-295.26,.085,.29,3.85,sand,0,.337)
    for(let j=0;j<7;j++)pole(-1451.5+s*1.5,1.77,-299.8+j*.42,.056,1,.056,j%2?blue:sand)
  }
  box(-1451.5,.64,-295.26,1.12,.065,3.85,0xb7c0c3,0,.337)
  for(let j=0;j<5;j++)box(-1451.5,.19+j*.244,-301.14+j*.21,1.08,.099,.31,wood)
  for(const x of [-1455,-1451]){
    for(const dz of [-1,1])beam([x,0,-276+dz],[x,2.39,-276],.095,red)
    obstacles.push([x,-276,.32])
  }
  beam([-1455.2,2.39,-276],[-1450.8,2.39,-276],.12,blue)
  for(const x of [-1454,-1452]){
    for(const s of [-.32,.32])beam([x+s,.48,-276],[x+s,2.39,-276],.028,iron)
    box(x,.46,-276,.74,.08,.42,sand)
  }
  for(const [x,z] of [[-1462,-295],[-1462,-302],[-1455,-269]]){
    const seat=place(x,z,-PI/2);bench(seat,0,0)
    pole(x,.36,z+1.5,.43,.72,.43,iron)
    pole(x,.73,z+1.5,.38,.015,.38,0x1d201c)
  }
  // Nakhimovsky square, between Nos.6, 8 and 10 (renovated autumn 2026).
  // https://www.smoladmin.ru/press-centr/novosti/skver-nahimovskij-tramvajnoe-kolco-aleksandr-novikov-poruchil-navesti-poryadok-i-ustranit-zamechaniya-na-obektah/
  // Photograph of the installed monument, Oct 5, 2026:
  // https://www.smoladmin.ru/files/catalog/17481/gallery/image/ebjkckuzcfnyus3r-g7ce7lis_1791537213.jpg
  // Approximate heading towards the main approach from Nakhimova.
  const park=place(-1608,-210)
  for(const [x,z,h] of [[-1612,-224,15],[-1604,-223,14],[-1593,-215,17],
    [-1621,-215,15],[-1595,-205,13],[-1623,-205,16],[-1611,-192,12],
    [-1618,-226,15],[-1596,-220,13],[-1601,-226,13],[-1617,-202.9,14]]){
    data.sites.push([x,z,h,98100+data.sites.length])
    obstacles.push([x,z,h*.016])
  }
  const graniteCanvas=document.createElement('canvas')
  graniteCanvas.width=graniteCanvas.height=512
  const gg=graniteCanvas.getContext('2d')
  gg.fillStyle='#48403f';gg.fillRect(0,0,512,512)
  let stoneSeed=787
  function grain(){stoneSeed=(Math.imul(stoneSeed,1664525)+1013904223)>>>0;return stoneSeed/4294967296}
  for(let i=0;i<74000;i++){
    const r=grain(),v=Math.floor(49+grain()*46)
    gg.fillStyle=r<.72?'rgba('+ (v+12)+','+v+','+(v-4)+',.44)':'#221f1f66'
    gg.fillRect(grain()*512,grain()*512,.5+grain()*1.5,.5+grain()*1.8)
  }
  const graniteTexture=new T.CanvasTexture(graniteCanvas)
  graniteTexture.colorSpace=T.SRGBColorSpace;graniteTexture.anisotropy=4
  const granite=new T.MeshStandardMaterial({map:graniteTexture,roughness:.43,metalness:.09,bumpMap:graniteTexture,bumpScale:.0018})
  park.box(0,.072,0,1.52,.144,1.28,granite)
  park.box(0,.175,0,.93,.107,.82,granite)
  park.box(0,1.10,0,.64,1.75,.61,granite)
  park.box(0,1.986,0,.66,.022,.63,granite)
  // The actual gilt lettering is set directly into the polished stone.
  const inscription=document.createElement('canvas')
  inscription.width=512;inscription.height=640
  const pg=inscription.getContext('2d')
  pg.textAlign='center';pg.textBaseline='middle'
  const lines=[['Адмирал',64,111],['НАХИМОВ',70,205],['Павел',58,288],['Степанович',54,352],['1802–1855',40,421]]
  for(const [line,size,y] of lines){
    pg.font=size+'px Georgia';pg.fillStyle='#312923';pg.fillText(line,257,y+2,480)
    pg.fillStyle='#cbb88c';pg.fillText(line,256,y,480)
  }
  const inscriptionMap=new T.CanvasTexture(inscription);inscriptionMap.colorSpace=T.SRGBColorSpace;inscriptionMap.anisotropy=4
  const engraving=new T.Mesh(new T.PlaneGeometry(.51,.64),new T.MeshStandardMaterial({map:inscriptionMap,transparent:true,alphaTest:.16,roughness:.64,depthWrite:false}))
  engraving.position.set(0,1.49,.306);park.group.add(engraving)
  // Dark cast bronze with faint mottled patina. Cross-sections are joined into
  // smooth continuous surfaces for the coat, neck, facial anatomy and cap.
  const bronze=new T.MeshStandardMaterial({color:0xffffff,vertexColors:true,metalness:.62,roughness:.53})
  const darkBronze=new T.MeshStandardMaterial({color:0x393736,metalness:.6,roughness:.58})
  const reliefBronze=new T.MeshStandardMaterial({color:0x55514b,metalness:.62,roughness:.49})
  const bust=new T.Group();park.group.add(bust)
  function surface(positions,indices,shade=.98,parent=bust){
    const colors=[],color=new T.Color(0x45413c)
    for(let i=0;i<positions.length;i+=3){
      const [x,y,z]=positions.slice(i,i+3)
      const f=shade*(.94+.045*sin(x*137+y*47)+.035*sin(z*143-y*73)+.022*sin(x*383+z*227))
      colors.push(color.r*f,color.g*f,color.b*f)
    }
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(positions,3))
    g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.setIndex(indices);g.computeVertexNormals()
    const mesh=new T.Mesh(g,bronze);mesh.userData.absoluteHeight=true
    mesh.castShadow=mesh.receiveShadow=true;parent.add(mesh);return mesh
  }
  // Rings: shoulder half-width, height, chest and back depths, and centre.
  function loft(rings,reshape,shade=1,parent=bust){
    const pos=[],idx=[],N=96
    for(const [y,rx,front,back,cx=0,cz=0] of rings){
      for(let j=0;j<N;j++){
        const a=j*2*PI/N,s=sin(a),x=cx+rx*cos(a),z=cz+(s>0?front:back)*s
        pos.push(...(reshape?reshape(x,y,z,a):[x,y,z]))
      }
    }
    for(let i=0;i<rings.length-1;i++)for(let j=0;j<N;j++){
      const a=i*N+j,b=i*N+(j+1)%N
      idx.push(a,a+N,b,b,a+N,b+N)
    }
    for(let j=1;j<N-1;j++){
      idx.push(0,j,j+1)
      const a=(rings.length-1)*N;idx.push(a,a+j+1,a+j)
    }
    return surface(pos,idx,shade,parent)
  }
  // Torso, high double-breasted naval tunic, sloping trapezius, collar.
  loft([[1.986,.245,.144,.139],[2.012,.29,.166,.151],[2.065,.35,.177,.155],
    [2.14,.42,.18,.155],[2.195,.465,.156,.151],[2.247,.451,.143,.133],
    [2.29,.34,.125,.11],[2.32,.19,.102,.107],[2.335,.11,.086,.088]],
    (x,y,z,a)=>[x,y-.025*sin(a)**2*(Math.abs(x)/.46),z+.003*sin(x*67+y*8)*sin(a)**2])
  loft([[2.28,.119,.10,.10],[2.316,.133,.105,.108],[2.37,.128,.10,.10],[2.396,.109,.081,.087]],
    (x,y,z,a)=>[x,y+.018*Math.abs(cos(a)),z])
  loft([[2.34,.102,.09,.087],[2.39,.107,.09,.094],[2.44,.112,.10,.104]])
  function detail(geo,x,y,z,w,h,d,mat=reliefBronze,parent=bust){
    const m=new T.Mesh(geo,mat);m.position.set(x,y,z);m.scale.set(w,h,d)
    m.userData.absoluteHeight=true;m.castShadow=m.receiveShadow=true;parent.add(m);return m
  }
  const oval=new T.SphereGeometry(.5,18,12)
  function line(points,r,mat=reliefBronze,parent=bust){
    const curve=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)))
    const geo=new T.TubeGeometry(curve,Math.max(7,points.length*5),r,7,false)
    const mesh=new T.Mesh(geo,mat);mesh.userData.absoluteHeight=true
    parent.add(mesh);mesh.castShadow=true;return mesh
  }
  for(const s of [-1,1]){
    // Broad epaulettes with a rounded crown, braided seam and dense fringe.
    const u=s*.349
    loft([[2.185,.08,.105,.093,u,.005],[2.212,.124,.119,.097,u,.005],
      [2.255,.123,.119,.10,u,.005],[2.273,.105,.106,.085,u,.005],[2.29,.052,.072,.062,u-s*.025,.005]],
      (x,y,z)=>[x,y-.10*(Math.abs(x)-.27),z],1.11)
    for(let j=0;j<20;j++){
      const a=-.1+j*PI/19,x=u+.112*cos(a),z=.111*sin(a)+.008
      line([[x,2.253-.10*(Math.abs(x)-.27),z],[x*1.012,2.226-.10*(Math.abs(x)-.27),z+.008],[x,2.195-.10*(Math.abs(x)-.27),z+.003]],.0048)
    }
    line([[s*.14,2.312,.097],[s*.23,2.287,.125],[s*.31,2.267,.118],[s*.43,2.246,.065]],.007)
    line([[s*.093,2.378,.073],[s*.07,2.337,.103],[0,2.315,.104]],.005)
    for(let i=0;i<4;i++){
      const y=2.28-i*.069
      detail(oval,s*.062,y,.179,.025,.025,.012)
    }
  }
  // Naval decorations and the raised breast embroidery.
  line([[-.169,2.245,.164],[-.13,2.204,.187],[-.116,2.15,.184]],.006)
  for(let j=0;j<3;j++){
    const x=-.202+j*.043
    detail(cube,x,2.211,.177,.025,.041,.013)
    detail(oval,x,2.175,.183,.031,.033,.012)
  }
  const starX=.164,starY=2.13
  for(let j=0;j<8;j++){
    const a=j*PI/4
    line([[starX,starY,.183],[starX+.04*cos(a),starY+.04*sin(a),.183]],.0045)
  }
  detail(oval,starX,starY,.19,.026,.026,.012)
  // Head carries coherent contours, rather than disconnected facial parts.
  const head=new T.Group();head.rotation.y=-.12;bust.add(head)
  const gauss=(x,w)=>Math.exp(-x*x/(w*w))
  const faceRings=[[2.385,.055,.093,.062],[2.404,.075,.112,.072],
    [2.427,.090,.118,.089],[2.45,.111,.108,.107],[2.475,.129,.100,.122],
    [2.50,.139,.108,.137],[2.53,.145,.116,.141],[2.56,.145,.114,.141],
    [2.59,.138,.119,.143],[2.62,.137,.117,.141],[2.65,.128,.105,.13],
    [2.68,.112,.091,.119],[2.701,.075,.06,.091],[2.71,.012,.02,.03]]
  // Subdivide between anatomical levels to model nose bridge, cheekbones,
  // sunken eyes, brow ridge, nasolabial folds, upper lip and jaw.
  const refined=[]
  for(let i=0;i<faceRings.length-1;i++)for(let j=0;j<5;j++){
    refined.push(faceRings[i].map((v,k)=>v+(faceRings[i+1][k]-v)*j/5))
  }
  refined.push(faceRings.at(-1))
  loft(refined,(x,y,z,a)=>{
    if(sin(a)<.1)return [x,y,z]
    const t=Math.max(0,sin(a))**2
    const nose=.060*gauss(x,.030)*gauss(y-2.505,.040)+.029*gauss(x,.018)*gauss(y-2.552,.05)
    const cheek=.024*gauss(Math.abs(x)-.081,.031)*gauss(y-2.503,.026)
    const sockets=-.028*gauss(Math.abs(x)-.057,.032)*gauss(y-2.552,.017)
    const brow=.024*gauss(Math.abs(x)-.064,.051)*gauss(y-2.578,.012)
    const muzzle=.023*gauss(x,.067)*gauss(y-2.465,.028)
    const chin=.017*gauss(x,.053)*gauss(y-2.414,.020)
    return [x,y,z+t*(nose+cheek+sockets+brow+muzzle+chin)]
  },1.07,head)
  for(const s of [-1,1]){
    const ear=detail(oval,s*.143,2.51,-.008,.044,.086,.052,reliefBronze,head)
    ear.rotation.z=-s*.12
    line([[s*.147,2.54,.014],[s*.158,2.52,.02],[s*.153,2.493,.012]],.006,darkBronze,head)
    // Eyelids, arched brow, nostril and heavy drooping moustache.
    line([[s*.028,2.552,.124],[s*.052,2.558,.121],[s*.081,2.553,.110]],.0033,reliefBronze,head)
    line([[s*.030,2.55,.124],[s*.057,2.546,.122],[s*.081,2.553,.111]],.0024,darkBronze,head)
    line([[s*.025,2.574,.145],[s*.055,2.58,.145],[s*.091,2.571,.109]],.005,reliefBronze,head)
    detail(oval,s*.021,2.495,.151,.021,.014,.025,darkBronze,head)
    const moustache=detail(oval,s*.033,2.477,.135,.071,.025,.035,darkBronze,head)
    moustache.rotation.z=-s*.24
    for(let j=0;j<5;j++)line([[s*(.011+j*.006),2.483,.153],[s*(.026+j*.007),2.478,.151],[s*(.039+j*.005),2.467,.139]],.0019,reliefBronze,head)
    line([[s*.123,2.608,.046],[s*.14,2.565,.021],[s*.13,2.526,.054]],.010,darkBronze,head)
    for(let j=0;j<5;j++)line([[s*.122,2.603-j*.007,.052],[s*.133,2.581-j*.011,.044],[s*.127,2.565-j*.008,.061]],.003,reliefBronze,head)
  }
  line([[-.039,2.451,.127],[0,2.448,.142],[.039,2.451,.127]],.0037,darkBronze,head)
  // Soft naval cap: band, raised loose crown and the curved projecting visor.
  loft([[2.625,.147,.122,.143],[2.643,.159,.138,.155],[2.659,.167,.144,.164],
    [2.682,.183,.15,.169],[2.708,.184,.146,.166],[2.738,.163,.133,.148],
    [2.757,.107,.096,.117],[2.765,.024,.022,.027]],
    (x,y,z)=>[x,y-.075*x+.028*z,z-.01],.99,head)
  const capPos=[],capIndices=[]
  for(let i=0;i<4;i++)for(let j=0;j<=40;j++){
    const a=-PI/2+j*PI/40,r=i/3,x=(.136+r*.025)*sin(a)
    const z=.045+(.089+r*.107)*cos(a)
    capPos.push(x,2.638-.032*r*cos(a)-.075*x,z)
    if(i>0&&j>0){const u=i*41+j;capIndices.push(u-42,u-1,u,u-42,u,u-41)}
  }
  const visor=surface(capPos,capIndices,.85,head)
  visor.material=darkBronze;visor.material.side=T.DoubleSide
  line([[-.13,2.646,.091],[-.09,2.657,.132],[0,2.663,.144],[.09,2.65,.132],[.13,2.632,.091]],.005,reliefBronze,head)
  // Cut flowers laid on the top ledge, as in the municipal photograph.
  for(let i=0;i<8;i++){
    const t=i*.81,x=-1608+.077*cos(t),z=-210+.258+.024*sin(t)
    beam([-1608.22,2.01,-209.75],[x,2.04,z],.007,0x435734)
    for(let j=0;j<6;j++){
      const a=j*PI/3
      ball(x+.018*cos(a),2.055+.018*sin(a),z,.035,.034,.024,[0xad2957,0xd78ba9,0x812d52,0xc43841][i%4],a)
    }
  }
  park.stop(0,0,.88)
  for(const s of [-1,1]){
    for(const u of [-16,-8,8,16]){
      const g=place(-1608+u,-210+s*9,s<0?0:PI)
      // Pale stone cheeks with the anchor motif visible in the city photos;
      // warm timber seat and back, black round-headed park lighting.
      for(const d of [-.90,.90]){
        g.box(d,.29,0,.20,.58,.60,0xd4c396);g.stop(d,0,.32)
        const anchorX=d
        g.box(anchorX,.30,.306,.026,.20,.009,0x354b5b)
        g.box(anchorX,.36,.308,.112,.022,.008,0x354b5b)
        for(const t of [-1,1]){
          g.box(anchorX+t*.044,.225,.308,.09,.02,.009,0x354b5b).rotation.z=t*.65
          g.box(anchorX+t*.087,.257,.311,.027,.063,.01,0x354b5b).rotation.z=-t*.3
        }
      }
      for(let i=0;i<5;i++)g.box(0,.56,(i-2)*.108,1.68,.049,.10,wood)
      for(let i=0;i<4;i++)g.box(0,.69+i*.09,-.255-i*.012,1.68,.075,.042,wood)
      lamp(g,2,0)
    }
  }
  return (time,dusk,x,z)=>{
    for(const m of lit)m.emissiveIntensity=dusk?.65:0
    for(const [group,X,Z] of visible)group.visible=x==null||hypot(x-X,z-Z)<370
  }
}
