// Smolensk, Pamfilova 1. OSM way 87246027. Local +Z faces the entrance.
// Elevations estimated from oblique views, https://smolgid.ru/map/kostel
export function church(T,scene,data,tex) {
  const b=data.buildings.find(o=>o.custom==='church')
  if(!b)return
  const ends=b.poly.filter(p=>p[1]<Math.min(...b.poly.map(q=>q[1]))+4).sort((a,b)=>a[0]-b[0])
  const [x0,z0]=ends[0],[x1,z1]=ends.at(-1), pi=Math.PI
  const root=new T.Group()
  root.name='Костёл Непорочного Зачатия'
  root.position.set((x0+x1)/2,0,(z0+z1)/2)
  root.rotation.y=pi-Math.atan2(z1-z0,x1-x0)
  root.scale.x=Math.hypot(x1-x0,z1-z0)/22
  scene.add(root)

  // Bake masonry with metric UVs. Reuse an instanced cube for the narrow mouldings.
  const brick=new T.MeshStandardMaterial({map:tex('red_brick_03_Diffuse.jpg'),
    normalMap:tex('red_brick_03_nor_gl.jpg',false),normalScale:new T.Vector2(.53,.53),
    vertexColors:true,roughness:.94})
  const solid=new T.MeshStandardMaterial({vertexColors:true,roughness:.78})
  const batch=()=>({position:[],normal:[],uv:[],color:[]})
  const walls=batch(),details=batch(),cubes=[],cube=new T.BoxGeometry()
  const red=0xffd5bd, shade=0xbd9484, terra=0x9b5140,edge=0xb46a50,
    umber=0x65372e,black=0x241e1e, slate=0x646e72,zinc=0x9ba5a4,
    stone=0x756963,glass=0x354048, iron=0x372f2b, pale=0xc3b9a2
  let frame=new T.Matrix4()
  function face(x,z,yaw=0) {frame=new T.Matrix4().makeRotationY(yaw).setPosition(x,0,z)}
  function bake(dst,g,c,x,y,z,rz=0,ry=0){
    const m=new T.Matrix4().makeRotationFromEuler(new T.Euler(0,ry,rz,'YXZ')).setPosition(x,y,z)
    g.applyMatrix4(m)
    const {position:p,normal:n,uv}=g.attributes
    if(dst===walls)for(let i=0;i<p.count;i++){
      const side=Math.abs(n.getX(i))>.7
      uv.setXY(i,(side?p.getZ(i):p.getX(i))/2.4,(Math.abs(n.getY(i))>.8?p.getZ(i):p.getY(i))/2.4)
    }
    g.applyMatrix4(frame)
    const color=new T.Color(c)
    for(let i=0;i<(g.index?.count??p.count);i++){
      const j=g.index?g.index.getX(i):i
      dst.position.push(p.getX(j),p.getY(j),p.getZ(j))
      dst.normal.push(n.getX(j),n.getY(j),n.getZ(j))
      dst.uv.push(uv.getX(j),uv.getY(j))
      dst.color.push(color.r,color.g,color.b)
    }
    g.dispose()
  }
  function wall(x,y,z,w,h,d,c=red){bake(walls,new T.BoxGeometry(w,h,d),c,x,y,z)}
  function box(x,y,z,w,h,d,c,a=0){
    const m=new T.Matrix4().makeRotationZ(a).scale(new T.Vector3(w,h,d)).setPosition(x,y,z)
    cubes.push([m.premultiply(frame),new T.Color(c)])
  }
  function line(x,y,u,v,z,w,d,c){
    box((x+u)/2,(y+v)/2,z,Math.hypot(u-x,v-y)+.025,w,d,c,Math.atan2(v-y,u-x))
  }
  function prism(points,z,depth,c,masonry=false){
    const s=new T.Shape(points.map(([x,y])=>new T.Vector2(x,y)))
    bake(masonry?walls:details,new T.ExtrudeGeometry(s,{depth,bevelEnabled:false}),c,0,0,z)
  }
  function spike(x,y,z,r,h,c,n=4){
    bake(details,new T.ConeGeometry(r,h,n),c,x,y+h/2,z,0,pi/n)
  }
  function cross(x,y,z,h){
    box(x,y+h/2,z,.085,h,.085,iron)
    box(x,y+.67*h,z,.61*h,.09,.09,iron)
    bake(details,new T.SphereGeometry(.14,8,6),0xac8655,x,y,z)
  }
  function round(x,y,z,r){
    bake(details,new T.CircleGeometry(r,36),glass,x,y,z)
    for(const [k,t,c] of [[1.13,.14,umber],[1,.09,edge],[.28,.045,pale]])
      bake(details,new T.TorusGeometry(k*r,t*r,5,r>1?36:20),c,x,y,z+.04)
    for(let i=0;i<8;i++){
      const a=i*pi/4
      line(x+.29*r*Math.cos(a),y+.29*r*Math.sin(a),x+r*Math.cos(a),y+r*Math.sin(a),z+.06,.055,.08,stone)
    }
  }
  function arch(x,y,z,w,h,c,thick=.14,bars=0){
    const shoulder=y+h-w*.72, arc=[]
    for(const s of [-1,1]) {
      const l=[]
      for(let i=0;i<=5;i++){
        const t=i/5
        l.push([x+s*w*.5*(1-t*t),shoulder+w*.72*t])
      }
      arc.push(...(s<0?l:l.reverse().slice(1)))
      box(x+s*w/2,(y+shoulder)/2,z+.05,thick,shoulder-y,.17,terra)
    }
    prism([[x-w/2,y],...arc,[x+w/2,y]],z,.034,c)
    for(let i=1;i<arc.length;i++)line(...arc[i-1],...arc[i],z+.06,thick,.18,edge)
    box(x,y,z+.065,w+.19,.12,.25,stone)
    if(bars){
      for(let i=1;i<=bars;i++){
        const t=i/(bars+1),top=shoulder+w*.72*Math.sqrt(1-Math.abs(2*t-1))
        box(x+w*(t-.5),(top+y)/2,z+.06,.06,top-y,.065,iron)
      }
      for(let j=y+.8;j<shoulder;j+=.91)box(x,j,z+.055,w,.045,.065,iron)
    }
  }
  function gable(x,y,z,r,h,d){
    prism([[x-r,y],[x,y+h],[x+r,y]],z-d,d,red,true)
    for(const s of [-1,1])line(x+s*r,y,x,y+h,z,.17,.35,slate)
  }
  const sides=[-1,1]
  function pin(x,y,z,r,h){
    box(x,y+.15,z,r*1.52,.3,r*1.52,terra)
    spike(x,y+.3,z,r,h,zinc)
    box(x,y+h+.46,z,.06,.42,.06,iron)
  }

  // Nave, lower aisles, transept and narrower sanctuary
  wall(0,7,-17.5,10,14.4,34)
  wall(0,5.55,-14,21,11.4,26)
  wall(0,6.95,-23.8,21.8,14.1,6.6)
  wall(0,6,-32.8,11.85,12.25,12.8)
  for(const [w,z,d] of [[21.2,-14,26.2],[22,-23.8,6.8],[12,-33,12.7]]){
    box(0,.5,z,w,1.08,d,stone)
    box(0,1.07,z,w+.14,.14,d+.1,pale)
  }
  gable(0,14.18,-.44,5,4.7,34.2)
  gable(0,12.12,-32.6,5.93,4,6.6)
  for(const s of sides){
    line(0,19,s*5.25,14.05,-17.55,.24,34.65,slate)
    line(0,16.3,s*6.14,12,-36,.21,6.85,slate)
    line(s*4.9,13.55,s*10.83,11.21,-13,.18,15.8,slate)
    face(s*10.9,-23.8,s*pi/2)
    gable(0,14,.01,3.3,4,11)
    for(const k of sides)line(k*3.53,13.92,0,18.16,-5.35,.2,11.4,slate)
    arch(0,2.4,.03,3.65,10.95,glass,.22,5)
    round(0,14.6,.05,.79)
    for(const k of sides){
      wall(k*3,7,.13,.61,14.1,.61)
      pin(k*3,14,.13,.5,1.82)
    }
    face(s*10.5,-13.1,s*pi/2)
    for(let i=-1;i<=1;i++){
      const x=i*4.94
      round(x,3.34,.04,.94)
      for(const k of sides)arch(x+k*.77,6.4,.035,1.35,3.95,glass,.13,2)
      for(let j=-4;j<=4;j++)box(x+j*.49,10.89,.12,.26,.26,.22,terra)
    }
    for(const y of [5.92,6.25,11.1])box(0,y,.07,15.2,.15,.31,y===5.92?slate:edge)
    for(let i=-1.5;i<=1.5;i++){
      const x=i*4.94
      wall(x,5.68,.09,.6,11.45,.68)
      wall(x,2.86,.42,.72,5.78,.41,shade)
      box(x,5.83,.41,.83,.14,.53,slate)
      pin(x,11.33,.12,.52,1.28)
    }
    face(s*5.925,-33.16,s*pi/2)
    for(const x of [-4,0,4])arch(x,2,.03,2,8.94,glass,.15,3)
    for(const x of [-5.7,-2,2,5.7])wall(x,6,.12,.47,12.12,.51)
    face(s*8.46,-27.1,pi)
    arch(0,2,.03,2.65,10.3,glass,.19,4)
    face(0,0)
  }
  face(0,-39.2,pi)
  for(const x of [-3.35,0,3.35])arch(x,2,.035,2.14,9.3,glass,.17,3)
  round(0,13,.04,.97)
  face(0,0)

  // Four elevations per belfry, twin recessed lancets, corner pinnacles
  for(const s of sides){
    const x=s*7.62,z=-3.3
    wall(x,8.92,z,6.45,18.04,6.6)
    wall(x,21.13,z,5.37,7,5.37)
    box(x,.52,z,6.78,1.09,6.94,stone)
    for(const [y,w,h,c] of [[1.1,6.98,.16,pale],[16.6,6.63,.18,umber],[16.95,6.85,.29,terra],[17.37,6.75,.25,edge],[17.85,6.88,.18,slate],[18.75,5.62,.21,terra]]){
      box(x,y,z,w,h,w+.14,c)
    }
    for(let i=0;i<4;i++){
      face(x,z,i*pi/2)
      if(i===0||i===2-s||i===2){
        const f=i%2?3.225:3.3
        for(const k of sides){
          wall(k*2.67,8.34,f+.07,.81,16.7,.67)
          wall(k*2.67,3.11,f+.45,.94,6.29,.49,shade)
          pin(k*2.67,6.24,f+.43,.69,1.82)
          arch(k*.93,9.8,f+.03,1.03,5.74,glass,.14,1)
          arch(k*.93,2.03,f+.03,.92,4.37,umber,.14)
          box(k*.93,3.81,f+.073,.64,3.35,.052,terra)
          for(let j=0;j<4;j++)box(k*(.26+j*.53),16.33,f+.11,.29,.45,.28,terra)
        }
        
      }
      pin(2.66,17.92,2.69,.75,2.77)
      gable(0,24.55,2.7,2.68,3.07,1.55)
      for(const k of sides){
        arch(k*.96,19.22,2.71,1.26,5.38,0xaba799,.17)
        arch(k*.96,17.99,2.72,.87,.96,umber,.1)
      }
      round(0,25.19,2.71,.46)
      wall(2.44,21.65,2.47,.65,6.28,.66)
      pin(2.44,24.74,2.47,.68,2.55)
    }
    face(0,0)
    spike(x,24.42,z,3.64,8.31,zinc,8)
    cross(x,32.66,z,1.48)
  }

  // Stepped central parapet, rose and recessed entrance
  wall(0,8.26,-.77,9.4,16.65,.89)
  for(let i=0;i<3;i++)wall(0,17.31+i*1.48,-.77,6.7-i*2.13,1.51,.91)
  gable(0,21,-.3,1.24,1.46,1)
  cross(0,22.42,-.75,1.46)
  round(0,19.03,-.27,.53)
  round(0,12,-.27,1.63)
  for(const s of sides){
    wall(s*3.91,8.42,-.22,.7,16.95,.72)
    wall(s*2.98,4.1,.06,.67,8.26,1.08)
    pin(s*2.98,8.2,.06,.72,2.9)
    line(0,9.78,s*3.12,6.04,.55,.23,.49,slate)
  }
  gable(0,6,.44,3.13,3.67,.88)
  wall(0,3,.04,5.66,6.04,.79)
  for(let i=0;i<4;i++)arch(0,.8,.46+i*.085,5.1-.49*i,7.37-.44*i,[umber,terra,umber,black][i],.21)
  for(const s of sides){
    box(s*.792,2.64,.8,1.56,3.58,.12,0x4c3025)
    for(let j=0;j<6;j++)box(s*(.16+.25*j),2.64,.87,.224,3.45,.035,j%2?0x644032:0x593929)
    for(const y of [1.32,3.84])box(s*.8,y,.916,1.45,.086,.06,iron)
    box(s*.17,2.43,.97,.048,.42,.094,0xad8750)
  }
  for(let i=0;i<6;i++)box(0,.075+i*.15,1.8-i*.16,5.9-i*.17,.15,2.48-i*.32,stone)
  for(const [d,mat] of [[walls,brick],[details,solid]]){
    const g=new T.BufferGeometry()
    for(const key in d)g.setAttribute(key,new T.Float32BufferAttribute(d[key],key==='uv'?2:3))
    const m=new T.Mesh(g,mat)
    m.castShadow=m.receiveShadow=true
    root.add(m)
  }
  const trim=new T.InstancedMesh(cube,solid,cubes.length)
  cubes.forEach(([m,c],i)=>{trim.setMatrixAt(i,m);trim.setColorAt(i,c)})
  trim.castShadow=trim.receiveShadow=true
  root.add(trim)
  return root
}


