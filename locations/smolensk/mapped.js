const southCourt=[112.88,531.59,-.548,21,9.5]

// OSM gives the limits of the playground strip. The equipment occupies one
// part of it and leaves the rest available for grass and the existing trees.
function southPlayground(T,scene,obstacles){
  const [x,z,angle,width,depth]=southCourt
  const c=Math.cos(angle),s=Math.sin(angle)
  const point=(u,v)=>[x+u*c-v*s,z+u*s+v*c]
  const canvas=document.createElement('canvas')
  canvas.width=1024;canvas.height=512
  const g=canvas.getContext('2d')
  g.beginPath()
  g.roundRect(2,2,1020,508,[64,52,84,66])
  g.clip()
  g.fillStyle='#aa936e';g.fillRect(0,0,1024,512)
  for(const [u,v,rx,ry,color] of [
    [270,214,220,192,'#b5765b'],[746,233,200,163,'#7f8a6c'],
    [320,229,76,45,'#bc8c6e'],[681,233,35,66,'#9b9873'],
    [810,236,36,64,'#9b9873'],[91,431,103,54,'#b9a783']
  ]){
    g.beginPath();g.ellipse(u,v,rx,ry,0,0,Math.PI*2);g.fillStyle=color;g.fill()
  }
  let seed=6841
  const random=()=> (seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296
  for(let i=0;i<32000;i++){
    g.fillStyle=['#e3cf9939','#453e2c34','#2d2b292a','#f0ead22c'][i%4]
    g.fillRect(random()*1024,random()*512,1+random()*2,1+random()*2)
  }
  const map=new T.CanvasTexture(canvas)
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
  const floor=new T.Mesh(new T.PlaneGeometry(width,depth,42,19),
    new T.MeshLambertMaterial({map,alphaTest:.5,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2}))
  floor.position.set(x,.045,z)
  floor.rotation.set(-Math.PI/2,-angle,0,'YXZ')
  floor.receiveShadow=true;scene.add(floor)

  // Drape the surface by vertex. Keep the connected parts of
  // each structure at the same grade and bury its legs below the surface.
  const boxGeo=new T.BoxGeometry(),roundGeo=new T.CylinderGeometry(.5,.5,1,12)
  const materials=new Map()
  function material(color){
    if(!materials.has(color))materials.set(color,new T.MeshStandardMaterial({color,roughness:.8}))
    return materials.get(color)
  }
  function place(u,v,rotation=0){
    const group=new T.Group()
    const [X,Z]=point(u,v)
    group.position.set(X,0,Z);group.rotation.y=-angle+rotation;group.userData.rigid=true
    scene.add(group)
    function mesh(geo,x,y,z,w,h,d,color){
      const shape=new T.Mesh(geo,material(color))
      shape.position.set(x,y,z);shape.scale.set(w,h,d)
      shape.castShadow=true;shape.receiveShadow=true
      group.add(shape)
      return shape
    }
    const box=(...args)=>mesh(boxGeo,...args)
    const cap=(x,y,z,diameter,h,color)=>mesh(roundGeo,x,y,z,diameter,h,diameter,color)
    function bar(start,end,d,color){
      const a=new T.Vector3(...start),b=new T.Vector3(...end),delta=b.clone().sub(a)
      const mid=a.addScaledVector(delta,.5)
      cap(mid.x,mid.y,mid.z,d,delta.length(),color).quaternion.setFromUnitVectors(
        new T.Vector3(0,1,0),delta.normalize())
    }
    function stop(x,z,r){
      const p=new T.Vector3(x,0,z).applyAxisAngle(new T.Vector3(0,1,0),group.rotation.y)
      obstacles.push([X+p.x,Z+p.z,r])
    }
    return {box,cap,bar,stop}
  }
  const steel=0x9ca5a5,metal=0x333e3d,red=0xa84335,yellow=0xd6a940,green=0x47756d,wood=0x9e6d41

  // Two-slope roof, boarded platform, a ladder and a curved sheet slide.
  {
    const {box,cap,bar,stop}=place(-4.3,-.48)
    for(const u of [-.72,.72])for(const v of [-.66,.66]){
      box(u,1.25,v,.115,2.88,.115,green)
      cap(u,2.7,v,.14,.065,metal)
      stop(u,v,.105)
    }
    for(let i=0;i<9;i++)box(0,1.11,(i-4)*.154,1.53,.1,.144,wood)
    for(const v of [-.66,.66]){
      box(0,1.75,v,1.43,.102,.069,yellow)
      box(0,1.39,v,1.43,.079,.065,yellow)
      for(let i=-2;i<=2;i++)box(i*.244,1.57,v,.115,.39,.048,red)
    }
    for(const side of [-1,1]){
      const roof=box(0,2.82,.47*side,2.06,.07,1.08,red)
      roof.rotation.x=.45*side
      for(const u of [-.93,0,.93]){
        const rib=box(u,2.858,.47*side,.039,.037,1.07,0xbd5040)
        rib.rotation.x=.45*side
      }
      bar([-.77,1.94,.34*side],[-1.85,.04,.34*side],.063,green)
      stop(-1.78,.34*side,.09)
    }
    box(0,3.051,0,2.11,.07,.13,red)
    for(let i=0;i<6;i++)box(-1.68+.154*i,.17+.183*i,0,.18,.061,.67,yellow)
    const chute=[[.73,1.16],[.99,1.14],[1.27,1.02],[2.43,.28],[2.72,.15],[3.07,.13]]
    for(let i=1;i<chute.length;i++){
      const [a,y]=chute[i-1],[b,h]=chute[i]
      const slide=box((a+b)/2,(y+h)/2,0,Math.hypot(b-a,h-y)+.011,.036,.68,steel)
      slide.rotation.z=Math.atan2(h-y,b-a)
      for(const v of [-.35,.35])bar([a,y+.073,v],[b,h+.073,v],.056,red)
    }
    for(const v of [-.34,.34]){
      bar([.69,1.8,v],[1.02,1.34,v],.056,red)
      bar([2.62,-.13,v],[2.62,.17,v],.056,metal)
      stop(2.62,v,.1)
    }
  }

  // Twin swing with a belt seat and a supported toddler seat.
  {
    const {box,cap,bar,stop}=place(4.5,-.35)
    for(const u of [-2.27,2.27]){
      for(const side of [-1,1]){
        bar([u,-.19,1.11*side],[u,2.42,0],.089,green)
        cap(u,.017,1.035*side,.21,.036,0x959084)
        stop(u,1.035*side,.115)
      }
      bar([u,1,-.602],[u,1,.602],.057,green)
    }
    bar([-2.44,2.435,0],[2.44,2.435,0],.115,red)
    for(const u of [-1.03,1.03]){
      const toddler=u>0
      for(const d of [-.242,.242]){
        box(u+d,2.385,0,.086,.093,.119,metal)
        for(let i=0;i<23;i++){
          const y=2.31-i*.073
          const link=box(u+d,y,0,.029,.087,.026,steel)
          link.rotation.y=i%2*Math.PI/2
        }
      }
      box(u,.637,0,.57,.058,.34,toddler?yellow:metal)
      if(toddler){
        box(u,.838,-.145,.53,.355,.053,yellow)
        for(const v of [-.26,.26])box(u+v,.787,0,.047,.262,.315,yellow)
        bar([u-.25,.84,.151],[u+.25,.84,.151],.057,yellow)
        bar([u,.66,.151],[u,.84,.151],.045,metal)
      }
    }
  }

  // Low seesaw leaves a clear corridor towards the tower.
  {
    const {box,cap,bar,stop}=place(7.7,2.77,.16)
    cap(0,.27,0,.28,.8,green)
    box(0,.657,0,2.74,.102,.145,red)
    for(const u of [-1,1]){
      box(u*1.14,.734,0,.37,.075,.29,yellow)
      bar([u*.82,.69,-.177],[u*.82,.921,-.177],.04,metal)
      bar([u*.82,.921,-.177],[u*.82,.921,.177],.04,metal)
      bar([u*.82,.921,.177],[u*.82,.69,.177],.04,metal)
      cap(u*1.19,.224,0,.14,.48,0x434945)
      stop(u*1.19,0,.17)
    }
    stop(0,0,.16)
  }

  // Low sandbox with seats and an inset granular bed at the quiet end.
  {
    const {box,stop}=place(-7.55,2.42)
    box(0,.055,0,2.11,.11,1.6,0xc0ad82)
    for(const side of [-1,1]){
      box(0,.167,.80*side,2.27,.28,.103,green)
      box(1.09*side,.167,0,.1,.28,1.68,green)
      box(0,.343,.80*side,2.27,.074,.21,wood)
      for(const u of [-1,-.5,0,.5,1])stop(u,.8*side,.11)
      stop(side*1.08,0,.11)
    }
  }

  for(const u of [-1,2]){
    const {box,stop}=place(u,3.64,Math.PI)
    for(let i=0;i<4;i++)box(0,.458,.107*i-.161,1.72,.042,.092,wood)
    for(let i=0;i<3;i++)box(0,.648+i*.099,-.22-i*.02,1.72,.078,.038,wood)
    for(const a of [-.63,.63]){
      box(a,.202,0,.064,.63,.304,metal)
      box(a,.652,-.243,.046,.483,.052,metal).rotation.x=.19
      stop(a,0,.19)
    }
  }
  {
    const {box,cap,stop}=place(3.21,3.71)
    const grey=0x4e5650
    cap(0,.36,0,.356,.47,grey);cap(0,.609,0,.405,.045,metal)
    box(0,.644,-.128,.33,.083,.074,metal)
    box(0,.689,0,.34,.038,.286,metal)
    stop(0,0,.19)
  }
  return floor
}


export function clearCourts(data){
  const areas=[[84.89,-441.25,-.1266,45,19],[-250.42,381.74,1.851,51,23],[-335.32,-126.8,-.012,15.2,9],southCourt]
  data.sites=data.sites.filter(([X,Z])=>!areas.some(([x,z,a,w,d])=>
    Math.abs((X-x)*Math.cos(a)+(Z-z)*Math.sin(a))<=w/2+.85&&Math.abs((Z-z)*Math.cos(a)-(X-x)*Math.sin(a))<=d/2+.85))
}
// OSM anchors in the same east/south projection as tools/prepare.py.
// The live batch has its own streets.finish and height.drape.
import {micro} from 'location/micro'
export function mapped(T,scene,data,kit,obstacles,tex){
  const streetLight=micro(T,scene,data,kit,obstacles,tex)
  const {part,beam,ball,pole}=kit
  const {cos,sin,PI,hypot}=Math
  const iron=0x323837,black=0x1d2121,steel=0x949b98,white=0xe5e5dd,red=0xb84433
  function frame(x,z,a){
    const c=cos(a),s=sin(a)
    const pos=(u,y,v)=>[x+u*c-v*s,y,z+u*s+v*c]
    const box=(u,y,v,w,h,d,col,roll=0,tilt=0)=>part('box',...pos(u,y,v),w,h,d,col,a,tilt,roll)
    const post=(u,v,h,r,col)=>pole(...pos(u,h*.5,v),r,h,r,col)
    const stop=(u,v,r)=>{
      const [X,,Z]=pos(u,0,v)
      obstacles.push([X,Z,r])
    }
    return {box,pos,post,stop}
  }
  // Ornamental footway railings on Bolshaya Sovetskaya. Leave passage
  // at driveways, kerb breaks and by the narrow pavement of No.29.
  for(const [x,z,runs] of [
    [188.84,-266.71,[[5,5],[20,5],[36,5],[51,5],[66,4]]],
    [168.92,-191.5,[[3,5],[20,4],[33,5],[50,5],[67,5]]]
  ]){
    const {box,pos,stop}=frame(x,z,Math.atan2(75.21,-19.92))
    for(const [offset,n] of runs){
      const step=2.38
      for(let j=0;j<=n;j++){
        const u=offset+j*step
        box(u,.62,0,.068,1.22,.068,iron)
        box(u,.14,0,.129,.19,.129,iron)
        box(u,1.19,0,.105,.054,.105,black)
        ball(...pos(u,1.29,0),.087,.122,.087,iron)
        stop(u,0,.074)
        if(j===n)continue
        for(let i=1;i<4;i++)stop(u+i*step/4,0,.055)
        const m=u+step/2
        box(m,.177,0,step,.034,.035,iron)
        for(let i=-5;i<=5;i++){
          const h=1.198-.032*Math.abs(i)
          box(m+i*step/12,(h+.18)/2,0,.023,h-.18,.023,iron)
        }
        for(const s of [-1,1]){
          box(m+.59*s,1.1,0,1.21,.041,.046,black,-s*.162)
          let X=m+s*.241,Y=1.15
          for(let k=1;k<=12;k++){
            const t=k*.632,rx=.236-.016*k,ry=.307-.021*k
            const end=m+s*(.241+rx*sin(t)),V=.843+ry*cos(t)
            box((X+end)/2,(Y+V)/2,0,hypot(end-X,V-Y)+.011,.023,.024,iron,Math.atan2(V-Y,end-X))
            X=end;Y=V
          }
        }
      }
    }
  }
  // Lift-gate pivots stand to one side of the mapped driveway centre line.
  for(const [x,z,r,w=3.7] of [
    [275.17,458.91,-.553],[-200.86,532.78,2.134,2.29],[-276.76,-10.15,1.62],
    [-316.14,17.19,.38],[-300.06,258.27,2.545],[-152.5,253.54,-2.731],
    [-132.9,234.66,-2.525],[187.77,-369.28,.449],[168.14,-335.36,3.018]
  ]){
    const {box,stop,post}=frame(x,z,r+PI/2)
    const l=w*.46
    box(-l,.065,0,.62,.18,.58,0x93908a)
    box(-l,.62,0,.34,1.02,.37,red)
    box(-l,1.11,0,.38,.108,.41,iron)
    box(-l,.65,.19,.228,.4,.03,iron)
    box(-l,.715,.21,.165,.081,.02,steel)
    post(l,0,.92,.106,iron)
    box(l,.904,0,.196,.081,.125,red)
    stop(-l,0,.26);stop(l,0,.105)
    const tilt=x<0?.038:1.04
    const n=2*Math.ceil(l/.55),step=w*.926/n
    for(let i=0;i<n;i++){
      const u=(i+.5)*step
      box(-l+cos(tilt)*u,1+sin(tilt)*u,.252,step+.003,.11,.076,i%2?white:red,tilt)
      if(tilt<.1)stop(u-l,.25,.092)
    }
    box(-l,1,.227,.221,.245,.146,iron)
  }
  const glow=new T.MeshBasicMaterial({toneMapped:false})
  const installed=[]
  function signal(x,z,a,green){
    if(installed.some(([X,Z])=>hypot(X-x,Z-z)<3.3)||
      obstacles.some(([X,Z,q])=>hypot(X-x,Z-z)<q+.27))return
    installed.push([x,z])
    const {box,post,stop,pos}=frame(x,z,a)
    post(0,0,3.84,.111,steel)
    post(0,0,.54,.183,iron)
    stop(0,0,.12)
    for(const y of [2.78,3.62])box(0,y,.126,.083,.061,.32,iron)
    box(0,3.2,.286,.384,1.06,.22,black)
    for(let j=0;j<3;j++){
      const y=3.525-j*.328,lit=j===(green?2:0)
      const tint=lit?(green?0x2dff93:0xff3820):[0x4f2524,0x53432a,0x15382d][j]
      part('pole',...pos(0,y,.404),.272,.062,.272,iron,a,PI/2)
      part('ball',...pos(0,y,.434),.24,.24,.062,tint,a,0,0,lit?glow:undefined)
      box(0,y+.142,.466,.29,.027,.221,black,0,.096)
      for(const d of [-1,1])box(.143*d,y+.102,.46,.022,.094,.216,black)
    }
  }
  // Axis nodes do not denote the pole itself. Offset by carriageway width.
  for(const [x,z,a,w,dir,go] of [
    [199.36,-281.1,1.813,13,-1,1],[203.6,-294.69,1.822,13,1,1],
    [70.93,173.64,2.025,14,1,0],[101.3,242.58,.955,6.5,-1,1],
    [15.25,205.89,.389,6.82,1,0],[31.51,241.66,-.969,8.68,1,1],
    [-180.48,660.59,-1.154,8.68,1,1],[136.64,-52.5,1.834,13,-1,1],
    [145.73,-80.56,1.872,13,1,1],[127.85,-68.52,-3.136,13,-1,0],
    [-371.67,96.06,.42,11,1,1],[-371.67,96.06,.42,11,-1,1],
    [-129.02,451.29,2.159,8.68,1,1],[-116.93,459.66,-.976,8.68,1,1],
    [-198.28,639.88,2.575,3.72,1,0],[20.75,230.15,2.164,8.68,1,1]
  ]){
    const v=(w/2+.63)*dir
    signal(x-v*sin(a),z+v*cos(a),a+dir*PI/2,go)
  }
  const surfaces=[southPlayground(T,scene,obstacles)]
  // Subdivided so the markings stay with the height field on sloping terrain.
  function court(x,z,a,w,d,pitch){
    const c=cos(a),s=sin(a)

    const canvas=document.createElement('canvas')
    canvas.width=1024;canvas.height=512
    const g=canvas.getContext('2d')
    g.fillStyle=pitch?'#4c7057':'#aa6750';g.fillRect(0,0,1024,512)
    if(pitch){
      for(let i=0;i<10;i+=2){g.fillStyle='#19291424';g.fillRect(i*102.4,0,102.4,512)}
      g.strokeStyle='#e7e5cd';g.lineWidth=3.35
      g.strokeRect(24,22,976,468)
      g.beginPath();g.moveTo(512,22);g.lineTo(512,490);g.stroke()
      g.beginPath();g.arc(512,256,72,0,PI*2);g.stroke()
      for(let dir of [-1,1]){
        g.strokeRect(512+dir*488,126,-dir*121,260)
        g.strokeRect(512+dir*488,187,-dir*48,138)
      }
    }else{
      for(const [u,v,r,color] of [[250,256,180,'#457275'],[840,260,149,'#bd8b45']]){
        g.fillStyle=color;g.beginPath();g.arc(u,v,r,0,PI*2);g.fill()
      }
    }
    let seed=812
    const rand=()=> (seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296
    for(let i=0;i<40000;i++){
      g.fillStyle=i%2?'#ffffff1d':'#221d0a45'
      g.fillRect(rand()*1024,rand()*512,rand()*3+1,rand()*3+1)
    }
    const map=new T.CanvasTexture(canvas)
    map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
    const floor=new T.Mesh(new T.PlaneGeometry(w,d,Math.ceil(w),Math.ceil(d)),
      new T.MeshLambertMaterial({map,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2}))
    floor.position.set(x,.04,z)
    floor.rotation.set(-PI/2,-a,0,'YXZ')
    floor.receiveShadow=true;scene.add(floor);surfaces.push(floor)
    return frame(x,z,a)
  }
  for(const [x,z,a,w,d] of [[84.89,-441.25,-.1266,45,19],[-250.42,381.74,1.851,51,23]]){
    const {box,post,stop,pos}=court(x,z,a,w,d,true)
    const fence=0x285a4d,net=0x9b9e8d
    for(const dir of [-1,1]){
      const u=(w/2-.024*w)*dir
      for(const v of [-1.57,1.57]){
        post(u,v,2.1,.105,white)
        beam(pos(u,2.06,v),pos(u+.86*dir,.091,v),.064,white)
        stop(u,v,.096)
      }
      box(u,2.06,0,.104,.104,3.23,white)
      for(let j=0;j<=16;j++){
        const v=(j-8)*.194
        beam(pos(u,2.04,v),pos(u+dir*.86,.091,v),.016,net)
      }
      for(let j=0;j<10;j++)box(u+.086*dir*j,2.014-.195*j,0,.017,.017,3.12,net)
      for(let i=-4;i<=4;i++){
        const v=i*d/8
        post(dir*w/2,v,3.67,.092,fence)
        if(i<4)for(let k=0;k<4;k++)stop(dir*w/2,v+k*d/32,.13)
        if(i<4)for(const y of [.15,1.93,3.56])box(dir*w/2,y,v+d/16,.056,.073,d/8,fence)
      }
      for(let i=1;i<96;i++)box(dir*w/2,1.84,(i/96-.5)*d,.018,3.41,.017,fence)
      for(let i=0;i<8;i++)for(let j=0;j<12;j++)box(dir*w/2,.32+j*.279,(i-3.5)*d/8,.016,.016,d/8,fence)
    }
  }
  {
    const a=-.012
    const {pos,box,post,stop}=court(-335.32,-126.8,a,15.2,9,false)
    const blue=0x326795,yellow=0xe0a12d,wood=0xb58257
    const u=-3.74
    for(const l of [-1,1])for(const v of [-.8,.8]){
      post(u+.8*l,v,2.98,.123,wood);stop(u+.8*l,v,.104)
      ball(...pos(u+.8*l,3,v),.184,.19,.184,yellow)
    }
    part('cone',...pos(u,3.35,0),2.87,1.05,2.87,red,a)
    box(u,1.47,0,1.71,.19,1.71,blue)
    for(const sign of [-1,1]){
      box(u,2.31,.8*sign,1.68,.083,.073,yellow)
      for(let i=-3;i<=3;i++)post(u+i*.192,.8*sign,2.31,.046,blue)
      beam(pos(u+.78,1.57,sign*.453),pos(u+3.46,.24,sign*.453),.121,red)
      beam(pos(u-.84,1.51,sign*.389),pos(u-1.42,.01,sign*.389),.076,yellow)
    }
    box(u+2.12,.826,0,3.04,.081,.857,steel,-.46)
    for(let i=0;i<7;i++)box(u-1.35+.078*i,.2+i*.199,0,.166,.06,.82,blue)
    for(let i=-1.24;i<3.41;i+=.57)stop(u+i,0,.43)
    for(const l of [-1,1]){
      for(const v of [-1,1]){
        const X=3.83+l*2.02
        beam(pos(X,.02,v),pos(X,2.75,0),.128,blue)
        stop(X,v,.099)
      }
      const seat=3.83+l*.91
      for(const offset of [-.268,.268])beam(pos(seat+offset,2.71,0),pos(seat+offset,.54,0),.027,iron)
      box(seat,.506,0,.67,.092,.356,yellow)
      stop(seat,0,.315)
    }
    box(3.83,2.74,0,4.41,.15,.15,red)
  }
  return (time,dusk)=>{
    streetLight?.(time,dusk)
    for(const floor of surfaces)floor.visible=!scene.parent?.userData.winter
  }
}
