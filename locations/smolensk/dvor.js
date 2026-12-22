// Faceted park pavilion, OSM 98240608. Local +Z points east towards the promenade.
export function dvor(T,scene,data,tex,obstacles,level){
  const b=data.buildings.find(o=>o.id==='98240608')
  if(!b)return ()=>{}
  b.custom='dvor';b.h=9.6;b.levels=1
  const X=-300.73,Z=-150.2,root=new T.Group()
  root.userData.rigid=true;root.position.set(X,0,Z);root.rotation.y=Math.PI/2;scene.add(root)
  const {sin,cos,PI,hypot,atan2}=Math,TAU=PI*2
  const cream=0xf0cd91,ivory=0xfff0d7,walnut=0x51251d,wood=0x98482c,gold=0xffbf32,red=0xc51f18,iron=0x282320
  const cube=new T.BoxGeometry(),sphere=new T.SphereGeometry(1,14,10),tube=new T.CylinderGeometry(1,1,1,12),cone=new T.CylinderGeometry(.13,1,1,10)
  const batches=new Map(),tmp=new T.Object3D(),color=new T.Color(),up=new T.Vector3(0,1,0)
  function put(g,c){
    tmp.updateMatrix()
    if(!batches.has(g))batches.set(g,[])
    batches.get(g).push([tmp.matrix.clone(),c])
  }
  function part(g,x,y,z,w,h,d,c,a=0,r=0){
    tmp.position.set(x,y,z);tmp.rotation.set(0,a,r,'YXZ');tmp.scale.set(w,h,d);put(g,c)
  }
  const box=(...a)=>part(cube,...a),ball=(...a)=>part(sphere,...a)
  function rod(a,b,r,c,geo=tube){
    const v=new T.Vector3(...b).sub(new T.Vector3(...a))
    tmp.position.set(...a).addScaledVector(v,.5)
    tmp.scale.set(r,v.length(),r);tmp.quaternion.setFromUnitVectors(up,v.normalize());put(geo,c)
  }
  function mesh(geo,mat){
    const obj=new T.Mesh(geo,mat);obj.receiveShadow=true;obj.castShadow=true;root.add(obj);return obj
  }
  function skin(w,h,draw,emit=0){
    const cv=document.createElement('canvas');cv.width=w;cv.height=h
    draw(cv.getContext('2d'),w,h)
    const map=new T.CanvasTexture(cv);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
    return new T.MeshStandardMaterial({map,side:T.DoubleSide,roughness:.48,emissiveMap:map,emissive:0xffffff,emissiveIntensity:emit})
  }
  function flower(g,x,y,r,ink,heart){
    g.save();g.translate(x,y)
    for(let i=0;i<8;i++){g.rotate(PI/4);g.fillStyle=ink;g.beginPath();g.ellipse(0,-r*.51,r*.218,r*.485,0,0,TAU);g.fill()}
    g.fillStyle=heart;g.beginPath();g.arc(0,0,r*.26,0,TAU);g.fill();g.restore()
  }
  function plane(x,y,z,w,h,mat,r=0){
    const obj=mesh(new T.PlaneGeometry(w,h),mat);obj.position.set(x,y,z);obj.rotation.z=r;obj.castShadow=false
  }
  const ground=(x,z)=>level(X+z,Z-x)-level(X,Z)
  function stop(x,z,r){obstacles.push([X+z,Z-x,r])}
  // The actual footprint is concave. The shallow eaves and glass hip have separate ridges.
  const path=b.poly.map(([x,z])=>[Z-z,x-X])
  // Keep the timber sill level and support it with masonry that follows the slope.
  const skirtPos=[],skirtUV=[],skirtTriangles=[]
  function normal([x,z],[u,v]){
    const length=hypot(u-x,v-z)
    return [(v-z)/length,(x-u)/length]
  }
  const skirtPath=path.map(([x,z],i)=>{
    const a=normal(path[(i+path.length-1)%path.length],path[i])
    const b=normal(path[i],path[(i+1)%path.length])
    const joint=.236/(1+a[0]*b[0]+a[1]*b[1])
    return [x+joint*(a[0]+b[0]),z+joint*(a[1]+b[1])]
  })
  let skirtRun=0
  skirtPath.forEach(([x,z],i)=>{
    const [u,v]=skirtPath[(i+1)%skirtPath.length]
    const len=hypot(u-x,v-z),segments=Math.ceil(len/1.45)
    const start=skirtPos.length/3,top=-.216
    for(let j=0;j<=segments;j++){
      const t=j/segments,U=x+(u-x)*t,V=z+(v-z)*t
      const bottom=Math.min(top-.07,ground(U,V)-.34)
      skirtPos.push(U,top,V,U,bottom,V)
      skirtUV.push((skirtRun+len*t)/2.8,top/2.8,(skirtRun+len*t)/2.8,bottom/2.8)
      if(j){
        const k=start+(j-1)*2
        skirtTriangles.push(k,k+2,k+3,k,k+3,k+1)
      }
    }
    skirtRun+=len
  })
  const skirt=new T.BufferGeometry()
  skirt.setAttribute('position',new T.Float32BufferAttribute(skirtPos,3))
  skirt.setAttribute('uv',new T.Float32BufferAttribute(skirtUV,2))
  skirt.setIndex(skirtTriangles);skirt.computeVertexNormals()
  mesh(skirt,new T.MeshStandardMaterial({map:tex('concrete_wall_004_Diffuse.jpg'),color:0x807064,roughness:.96}))
  const glazing=new T.MeshStandardMaterial({color:0x958d8f,roughness:.26,metalness:.09,side:T.DoubleSide})
  const eaves=new T.MeshStandardMaterial({color:0x65514b,roughness:.67,side:T.DoubleSide})
  const panes=new T.MeshPhongMaterial({map:tex('commercial.png'),color:0xd9a87a,shininess:62,side:T.DoubleSide})
  function quad(ps,material,uv=[0,0,1,0,1,1,0,1]){
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(ps.flat(),3));g.setIndex([0,1,2,0,2,3])
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.computeVertexNormals();mesh(g,material)
  }
  for(let i=0;i<path.length;i++){
    const [x,z]=path[i],[u,v]=path[(i+1)%path.length],w=hypot(u-x,v-z),a=-atan2(v-z,u-x)
    const at=(s,h,o=0)=>[x+(u-x)*s/w+(v-z)*o/w,h,z+(v-z)*s/w-(u-x)*o/w]
    const bar=(s,h,d,l,t,r,col)=>box(...at(s,h,d),l,t,r,col,a)
    bar(w/2,.095,0,w,.685,.49,0x563a30)
    bar(w/2,.53,0,w,.34,.44,cream)
    bar(w/2,3.54,.21,w+.13,.53,.94,ivory)
    bar(w/2,3.845,.28,w+.22,.094,1.02,0x563a32)
    const n=i===8?3:Math.max(1,Math.round(w/3.62)),span=w/n
    for(let j=0;j<=n;j++){
      const s=j*span
      if(j<n){
        quad([at(s,.67),at(s+span,.67),at(s+span,3.42),at(s,3.42)],panes,[.087,.796,.38,.796,.38,.944,.087,.944])
        for(let l=1;l<4;l++)bar(s+l*span/4,2,.079,.065,2.77,.122,walnut)
        for(const y of [.71,1.54,2.65,3.29])bar(s+span/2,y,.083,span,.089,.133,walnut)
      }
      bar(s,1.86,0,.68,3.03,.62,cream)
      bar(s,.24,0,.77,.48,.71,walnut)
      for(let k=0;k<12;k++)bar(s,.62+k*.227,.319,.674,.012,.014,0xc29768)
      for(const y of [1.029,1.95,2.86])bar(s,y,0,.71,.084,.66,wood)
    }
    const ridge=(d,t)=>{const [U,,V]=at(d,0,.68);return [U*(1-t),3.88+1.24*t,V*(1-t)-11.8*t]}
    quad([ridge(0,0),ridge(w,0),ridge(w,1),ridge(0,1)],eaves)
    for(let s=0;s<w;s+=.54)rod(ridge(s,0),ridge(s,1),.027,0x3e322e)
  }
  const tip=[0,9.43,-10.04]
  for(let i=0;i<8;i++){
    const pos=(k,t)=>[7.68*cos(k*PI/4+PI/8)*(1-t),4.278+5.152*t,-10.04+7.68*sin(k*PI/4+PI/8)*(1-t)]
    quad([pos(i,0),pos(i+1,0),tip,tip],glazing)
    rod(pos(i,0),tip,.095,0x524344)
    for(let t=.18;t<1;t+=.19)rod(pos(i,t),pos(i+1,t),.036,0x503839)
    rod(pos(i,0).map((v,j)=>(v+pos(i+1,0)[j])/2),tip,.032,0x523939)
  }
  rod(tip,[0,10.05,-10.04],.074,walnut);ball(0,9.68,-10.04,.131,.189,.131,gold)
  // Recessed door and painted timber porch.
  const banner=skin(1024,180,(g,w,h)=>{
    g.fillStyle='#b61e12';g.fillRect(0,0,w,h);g.textAlign='center'
    g.shadowColor='#531b0b';g.shadowBlur=6;g.shadowOffsetY=6;g.fillStyle='#ffda65';g.font='bold 124px Georgia';g.fillText('Русский Двор',512,126,950)
  },.23)
  const border=skin(1024,112,(g,w,h)=>{
    g.fillStyle='#eeaa24';g.fillRect(0,0,w,h)
    for(let j=0;j<20;j++)flower(g,25+j*51,56,j%2?24:40,j%2?'#026449':'#d63722',j%2?'#fff040':'#ffe392')
  },.11)
  box(0,.098,.94,5.61,.207,2.33,0x8c8076)
  box(0,1.68,.24,2.18,3.17,.392,walnut)
  quad([[-.9,.52,.618],[.9,.52,.618],[.9,2.47,.618],[-.9,2.47,.618]],panes,[.427,.764,.573,.764,.573,.943,.427,.943])
  for(const x of [-.898,0,.898])box(x,1.501,.638,.082,2.05,.074,walnut)
  for(const y of [.531,1.999,2.464])box(0,y,.633,1.91,.083,.061,walnut)
  for(const s of [-1,1]){
    box(s*.512,1.38,.492,.91,2.261,.09,0x241e1a)
    for(let j=0;j<3;j++)box(s*(.19+j*.318),1.48,.562,.25,1.921,.067,0x594e3c)
    rod([s*.158,1.13,.746],[s*.158,1.69,.746],.033,gold)
    box(s*1.347,1.96,.81,.397,3.64,.494,wood)
    for(const y of [.36,3.48])box(s*1.347,y,.81,.475,.27,.54,walnut)
    for(let j=0;j<10;j++)box(s*1.347,.76+j*.259,1.064,.108,.142,.04,0x327451,0,PI/4)
    stop(s*1.347,.81,.255)
  }
  for(let j=0;j<24;j++){
    const pt=k=>[1.13*cos(k*PI/24),2.521+.886*sin(k*PI/24),.846]
    rod(pt(j),pt(j+1),.115,walnut)
    if(j%4===0)rod([0,2.521,.741],pt(j),.028,iron)
  }
  box(0,3.751,1.026,4.933,.711,.452,red)
  plane(0,3.767,1.273,4.19,.67,banner)
  for(let i=0;i<15;i++)box(0,4.085+i*.067,1.014,4.76-i*.303,.071,.42,red)
  for(const k of [-1,1]){
    const r=-k*.397
    box(1.47*k,4.443,.81,3.28,.468,1.67,red,0,r)
    plane(1.47*k,4.443,1.659,3.18,.343,border,r)
    ball(2.94*k,3.831,1.664,.254,.253,.077,gold)
    ball(2.94*k,3.831,1.727,.168,.172,.062,red)
  }
  for(const s of [-1,1]){
    const x=s*2.559,z=.758,tint=s>0?0xc02816:0xe79518
    const paint=skin(512,512,(g,w,h)=>{
      g.fillStyle=s>0?'#ab1917':'#ed9322';g.fillRect(0,0,w,h)
      for(let j=0;j<6;j++){
        g.fillStyle=j%2?'#ffcb36':'#338351';g.fillRect(0,j*81,w,9)
        for(let i=0;i<10;i++)flower(g,i*51+25,j*81+43,26,j%2?'#fff5cd':'#ed3a33','#ffcd38')
      }
    })
    const profile=[[0,.015],[.42,.02],[.45,.111],[.368,.209],[.345,.33],[.4,.48],[.428,.68],[.367,.878],[.223,1.08],[0,1.12]]
    const doll=mesh(new T.LatheGeometry(profile.map(p=>new T.Vector2(...p)),32),paint)
    doll.position.set(x,.21,z)
    ball(x,1.501,z,.346,.396,.346,tint)
    ball(x,1.535,z+.234,.25,.263,.14,0xffd29e)
    for(const k of [-1,1]){
      ball(x+k*.096,1.569,z+.368,.028,.034,.014,iron)
      ball(x+k*.139,1.476,z+.348,.052,.045,.019,0xf16a4e)
      ball(x+k*.28,1.066,z+.209,.136,.208,.122,tint,0,-k*.68)
      ball(x+k*.146,.945,z+.354,.091,.083,.086,cream)
    }
    ball(x,1.433,z+.37,.053,.021,.011,red)
    for(let i=-2;i<=2;i++)ball(x+i*.069,1.736-i*i*.011,z+.299,.068,.064,.043,0x84421b)
    for(const y of [.24,.398,.636,1.291])part(tube,x,y,z,y<1?.424:.254,.039,y<1?.424:.254,gold)
    stop(x,z,.426)
    // Wooden flower carts, spoked wheels and trailing stems.
    const u=s*4.32,v=1.748,Y=ground(u,v)
    for(let j=0;j<4;j++)box(u,Y+.51+j*.112,v,1.01+j*.058,.105,.844,0xb05d27)
    for(const k of [-1,1]){
      const zz=v+.454*k
      const rim=i=>[u+.423*cos(i*PI/12),Y+.423+.423*sin(i*PI/12),zz]
      for(let i=0;i<24;i++){
        rod(rim(i),rim(i+1),.039,0x86441e)
        if(i%2===0)rod([u,Y+.423,zz],rim(i),.019,0xcc8638)
      }
      ball(u,Y+.423,zz,.096,.096,.094,walnut)
      rod([u,Y+.615,v+k*.317],[u+s*1.154,Y+.943,v+k*.33],.042,wood)
    }
    stop(u,v,.654)
    for(let i=0;i<43;i++){
      const a=i*2.4,r=Math.sqrt(i/43),xx=u+.69*r*cos(a),zz=v+.517*r*sin(a),yy=Y+1.261-r*r*.438
      ball(xx,yy,zz,.143,.089,.129,i%2?0x366428:0x639231)
      const col=[0xffaa17,0xe83930,0xed3a5f,0xfff0ce][i%4]
      for(let j=0;j<5;j++)ball(xx+.063*sin(j*TAU/5),yy+.082,zz+.062*cos(j*TAU/5),.052,.049,.048,col)
      ball(xx,yy+.131,zz,.032,.029,.035,gold)
    }
  }
  // Loft cross sections along the spine. Each hide gets a different hand-drawn pattern.
  function cow(cx,cz,angle,kind){
    const C=cos(angle),S=sin(angle),h=ground(cx,cz)
    const pos=(u,y,v)=>[cx+C*u+S*v,h+y,cz-S*u+C*v]
    const hide=[0xefe2be,0x278675,0xeaa02d][kind],boot=[0xba7127,0x287a6b,0xf4b328][kind]
    const oval=(u,y,v,a,b,c,k,r=0)=>ball(...pos(u,y,v),a,b,c,k,angle,r)
    const stroke=(p,q,r,k,geo)=>rod(pos(...p),pos(...q),r,k,geo)
    const enamel=skin(1024,512,(g,w,t)=>{
      g.fillStyle=['#fff2ca','#187969','#f8c64b'][kind];g.fillRect(0,0,w,t)
      for(let i=0;i<2;i++){
        g.save();g.translate(0,128+i*256)
        if(i)g.scale(1,-1)
        if(kind===2){
          for(let j=0;j<9;j++){
            g.save();g.translate(j*135,0);g.rotate(PI/4)
            g.fillStyle=j%2?'#f39ab0':'#b42d24';g.fillRect(-75,-75,150,150)
            g.fillStyle='#ffdd73';g.fillRect(-68,-68,136,136);g.restore()
          }
        }
        for(let j=0;j<17;j++){
          const x=j*65,y=53*sin(j*1.41)
          g.fillStyle=kind===1?'#91b446':'#527837'
          for(let l=0;l<3;l++){g.beginPath();g.ellipse(x+l*12,y+23,23,5,l-1,0,TAU);g.fill()}
          flower(g,x,y,18+13*(j%3),kind===1?'#fff4ca':j%2?'#d82e4b':'#e79826','#ffce46')
        }
        if(kind===0){
          for(let j=0;j<3;j++){
            const x=330+j*156
            g.fillStyle='#c7772c';g.fillRect(x-44,-21,91,78);g.fillStyle='#9d2424'
            g.beginPath();g.moveTo(x-54,-21);g.lineTo(x,-61);g.lineTo(x+54,-21);g.fill()
            g.fillStyle='#72bddd';g.fillRect(x-21,0,42,38)
          }
        }
        g.restore()
      }
    })
    const sections=[[-.949,1.029,.026,.057],[-.901,1.04,.21,.259],[-.75,1.012,.344,.388],[-.56,1.009,.366,.408],[-.25,.982,.39,.43],[.06,.977,.388,.435],[.32,.998,.349,.405],[.519,1.054,.307,.376],[.67,1.097,.261,.306],[.879,1.243,.199,.242],[1.003,1.322,.129,.15]]
    const verts=[],uv=[],idx=[]
    sections.forEach(([u,y,d,r],i)=>{
      for(let j=0;j<=32;j++){
        const a=j*TAU/32
        verts.push(...pos(u,y+r*cos(a),d*sin(a)));uv.push((u+.95)/1.96,1-j/32)
        const n=i*33+j
        if(j&&i)idx.push(n-34,n-1,n,n-34,n,n-33)
      }
    })
    const geo=new T.BufferGeometry()
    geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    geo.setIndex(idx);geo.computeVertexNormals();mesh(geo,enamel)
    for(const k of [-1,1]){
      for(const hind of [false,true]){
        const x=hind?-.641:.47,z=k*.198,step=hind?.09*k:-.075*k
        const joint=[x+step+(hind?-.105:.035),.392,z]
        oval(x,.786,z,hind?.219:.145,hind?.366:.295,.14,hide,hind?-.25:0)
        stroke([x,.702,z],joint,.103,hide)
        oval(...joint,.098,.113,.089,boot)
        stroke(joint,[x+step,.102,z],.069,boot)
        oval(x+step+.023,.074,z,.114,.075,.09,0x553328)
        oval(joint[0],.385,z,.104,.022,.097,red)
      }
    }
    oval(-.486,.593,0,.203,.124,.198,0xedaa77)
    oval(1.047,1.379,0,.265,.26,.218,hide,-.31)
    oval(1.215,1.298,0,.244,.162,.154,0xffdfb1,-.421)
    oval(1.381,1.201,0,.122,.103,.155,0xc58263)
    for(const k of [-1,1]){
      oval(1.462,1.224,k*.072,.028,.026,.03,iron)
      oval(1.132,1.435,k*.19,.053,.061,.032,ivory)
      oval(1.154,1.443,k*.211,.028,.034,.022,iron)
      oval(.947,1.458,k*.237,.136,.069,.126,hide,.26)
      oval(.976,1.462,k*.313,.082,.041,.067,0xd78f7c)
      stroke([.992,1.548,.118*k],[.961,1.639,.247*k],.053,cream)
      stroke([.961,1.639,.247*k],[.995,1.789,.281*k],.046,gold,cone)
      for(let j=0;j<7;j++)oval(.765,.992+j*.076,k*(.253-.016*Math.abs(j-3)),.043,.044,.042,j%2?gold:red)
    }
    oval(.771,.909,0,.084,.093,.076,gold)
    stroke([-.826,1.303,0],[-.992,1.037,.053],.042,boot)
    stroke([-.992,1.037,.053],[-1.064,.422,.191],.034,boot)
    oval(-1.059,.341,.201,.068,.139,.058,wood)
    for(const offset of [-.698,0,.689,1.097]){
      const [x,,z]=pos(offset,0,0);stop(x,z,.357)
    }
  }
  cow(-.96,6.511,.086,0)
  cow(7.368,2.244,PI-.377,1)
  cow(-7.281,2.77,.432,2)
  const mat=new T.MeshStandardMaterial({roughness:.648})
  for(const [geo,list] of batches){
    const obj=new T.InstancedMesh(geo,mat,list.length)
    list.forEach(([m,c],i)=>{obj.setMatrixAt(i,m);obj.setColorAt(i,color.set(c))})
    obj.castShadow=true;obj.receiveShadow=true;root.add(obj)
  }
  return (dusk,x,z)=>{
    root.visible=hypot(x-X,z-Z)<358
    banner.emissiveIntensity=dusk?.87:.23;border.emissiveIntensity=dusk?.64:.11
  }
}
