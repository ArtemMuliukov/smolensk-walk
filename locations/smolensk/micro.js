import {landscape} from 'height'
import {signed} from 'geometry'

// Modelled from the street views of Kommunisticheskaya 5. All street
// furniture heights are above local ground before height.drape().
export function micro(T,scene,data,kit,obstacles,tex){
  const {box,part,pole,beam}=kit
  const {PI,sin,cos,hypot}=Math
  const metal=0x747c7e,iron=0x414646
  const lit=new T.MeshStandardMaterial({emissive:0xffe6bc})
  const level=landscape(data)
  const poles=[[-17.91,-74.54],[9.1,-74.91],[56.98,-75.22],[91.1,-75.56],[125.84,-75.64]]
  for(const [x,z] of poles){
    obstacles.push([x,z,.17])
    part('taper',x,4.42,z,.278,8.84,.278,0xb0aba0)
    pole(x,.42,z,.294,.84,.294,0x646563)
    for(const y of [2.68,6.83,7.44,7.81,8.6])pole(x,y,z,.287-.007*y,.055,.287-.007*y,iron)
    box(x,7.44,z-.12,.092,.086,1.04,metal)
    for(const dz of [-.54,-.22,.14,.32]){
      pole(x,7.535,z+dz,.065,.187,.065,iron)
      for(const y of [7.56,7.61])pole(x,y,z+dz,.104,.029,.104,0x565047)
    }
    beam([x,7.79,z],[x,8.62,z+.86],.06,metal)
    beam([x,8.62,z-.08],[x,8.62,z+1.79],.076,metal)
    part('ball',x,8.61,z+1.95,.36,.158,.81,metal)
    part('ball',x,8.56,z+1.95,.33,.109,.74,0xe0e1d5,0,0,0,lit)
    box(x,2.38,z+.077,.163,.311,.139,iron)
    box(x,2.38,z+.15,.132,.264,.017,metal)
  }
  // Keep the wire catenaries independent of the slope under each span.
  const lines=[]
  for(let i=1;i<poles.length;i++){
    const [x,z]=poles[i-1],[X,Z]=poles[i],h=level(x,z),H=level(X,Z)
    for(const off of [-.54,-.22,.14,.32]){
      const sag=(X-x)*(.019+.005*off)
      for(let j=0;j<20;j++)for(const t of [j/20,(j+1)/20]){
        const u=x+(X-x)*t,v=z+(Z-z)*t+off
        lines.push(u,7.626+h+(H-h)*t-4*t*(1-t)*sag-level(u,v),v)
      }
    }
  }
  const cable=new T.BufferGeometry()
  cable.setAttribute('position',new T.Float32BufferAttribute(lines,3))
  scene.add(new T.LineSegments(cable,new T.LineBasicMaterial({color:0x2d3030,transparent:true,opacity:.77})))

  function canvas(w,h){
    const c=document.createElement('canvas');c.width=w;c.height=h
    return c.getContext('2d')
  }
  function texture(g){
    const t=new T.CanvasTexture(g.canvas)
    t.colorSpace=T.SRGBColorSpace;t.anisotropy=8
    return t
  }
  function circle(g,x,y,r,color){
    g.beginPath();g.arc(x,y,r,0,PI*2);g.fillStyle=color;g.fill()
  }
  // Westbound traffic approaches the sign from +X. The arrow remains clear
  // of the pole, with galvanised housings visible from the reverse side.
  {
    const x=53.23,z=-75.13
    obstacles.push([x,z,.073])
    pole(x,1.54,z,.073,3.08,.073,metal)
    pole(x,.095,z,.159,.19,.159,iron)
    for(const y of [1.71,2.27,2.72,3.03])box(x,y,z,.104,.052,.247,iron)
    part('disc',x+.054,2.86,z,.722,.047,.722,metal,0,0,PI/2)
    box(x+.061,2.307,z,.043,.338,.669,metal)
    box(x+.061,1.791,z,.043,.668,.336,metal)
    const g=canvas(480,1200)
    circle(g,240,240,239,'#fff');circle(g,240,240,228,'#c02b2d')
    circle(g,240,240,178,'#114995')
    g.save();g.translate(240,240);g.rotate(PI/4);g.fillStyle='#c02b2d'
    g.fillRect(-214,-21,428,42);g.fillRect(-21,-214,42,428);g.restore()
    for(const [u,v,w,h] of [[20,496,440,220],[130,728,220,440]]){
      for(let j=0;j<3;j++){
        g.fillStyle=j===1?'#15191d':'#f0f3f1'
        g.beginPath();g.roundRect(u+j*5,v+j*5,w-j*10,h-j*10,14-j*3);g.fill()
      }
    }
    g.fillStyle='#14191d'
    g.fillRect(221,757,38,271)
    function shape(points){
      g.beginPath();for(const [a,b] of points)g.lineTo(a,b);g.closePath();g.fill()
    }
    shape([[170,1007],[310,1007],[240,1140]])
    shape([[188,639],[296,639],[298,575],[358,575],[391,615],[412,622],[412,664],[188,664]])
    g.fillStyle='#e8f1f3';shape([[311,589],[349,589],[370,615],[311,615]])
    g.fillStyle='#14191d'
    for(const [a,b] of [[238,663],[366,663]]){
      circle(g,a,b,24,'#171a1b');circle(g,a,b,10,'#eef2ee')
    }
    shape([[277,641],[288,634],[219,534],[166,534],[166,546],[211,546]])
    g.fillRect(168,541,5,50)
    g.save();g.translate(70,631);g.rotate(-.30)
    shape([[0,27],[0,9],[17,6],[42,-20],[91,-20],[117,3],[140,10],[140,27]])
    for(const u of [25,112])circle(g,u,28,16,'#15191d')
    g.restore()
    const face=new T.PlaneGeometry(.72,1.8)
    const plate=new T.Mesh(face,new T.MeshStandardMaterial({map:texture(g),alphaTest:.5,roughness:.45}))
    plate.position.set(x+.086,2.32,z);plate.rotation.y=PI/2
    plate.receiveShadow=true;scene.add(plate)
  }
  // Shared cast-iron atlas. Only a single pair of triangles per cover,
  // positioned against the actual triangulated ground rather than a billboard.
  const g=canvas(1024,512)
  let seed=910232
  const rand=()=> (seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296
  for(let i=0;i<60;i++){
    const a=PI*i/30
    circle(g,256+190*cos(a),256+190*sin(a),23+rand()*22,'#241c1933')
  }
  for(const [r,c] of [[205,'#292321'],[196,'#63544b'],[187,'#887361'],[181,'#191817'],[171,'#564c46']])circle(g,256,256,r,c)
  g.save();g.translate(256,256)
  for(let j=0;j<36;j++){
    g.rotate(PI/18);g.fillStyle='#2e2925';g.fillRect(-5,62,11,101)
    g.fillStyle='#897869';g.fillRect(-4,60,8,101)
    if(j%6===0)circle(g,0,132,9,'#292622')
  }
  g.restore()
  for(let r=56;r<179;r+=27){
    g.beginPath();g.arc(256,256,r,0,2*PI)
    g.strokeStyle='#282623';g.lineWidth=9;g.stroke()
    g.strokeStyle='#7b7264';g.lineWidth=5;g.stroke()
  }
  g.fillStyle='#948578';g.font='bold 64px Georgia';g.fillText('К',228,279)
  for(let j=0;j<4;j++){
    g.fillStyle=['#342e2a99','#221f1c','#6b635b','#453c36'][j]
    g.fillRect(529+8*j,81+8*j,478-16*j,350-16*j)
  }
  for(let i=0;i<13;i++)for(let j=0;j<2;j++){
    const u=569+i*32,v=110+151*j
    g.fillStyle='#998c7c';g.fillRect(u,v,23,138)
    g.fillStyle='#1b1b19';g.fillRect(u,v,21,133)
  }
  g.globalCompositeOperation='source-atop'
  for(let i=0;i<20000;i++){
    g.fillStyle=rand()<.52?'#1d120f51':'#d2c3ad31'
    g.fillRect(rand()*1024,rand()*512,1+rand()*6,1+rand()*4)
  }
  const [cx,cz,w,h]=data.extent,dx=w/Math.ceil(w/4),dz=h/Math.ceil(h/4)
  function ground(x,z){
    const u=(x-cx+w/2)/dx,v=(z-cz+h/2)/dz
    const a=u%1,b=v%1,X=x-a*dx,Z=z-b*dz
    return a+b<=1 ? (1-a-b)*level(X,Z)+a*level(X+dx,Z)+b*level(X,Z+dz)
      :(a+b-1)*level(X+dx,Z+dz)+(1-a)*level(X,Z+dz)+(1-b)*level(X+dx,Z)
  }
  const pos=[],uv=[],idx=[],used=[]
  function nearest(paths,x,z){
    let best=1e6
    for(const path of paths)for(let i=1;i<path.length;i++){
      const [a,b]=path[i-1],s=path[i][0]-a,t=path[i][1]-b
      const k=Math.max(0,Math.min(1,((x-a)*s+(z-b)*t)/(s*s+t*t||1)))
      best=Math.min(best,(x-a-k*s)**2+(z-b-k*t)**2)
    }
    return Math.sqrt(best)
  }
  function patch(x,z,r,d,rot,grate){
    if(signed(data.bounds,x,z)<1||nearest(data.crossings,x,z)<2.7||nearest(data.rails,x,z)<1.53||
        used.some(([a,b])=>(x-a)**2+(z-b)**2<6.25))return
    if(grate&&Math.abs(nearest(data.curbs,x,z)-.48)>.115)return
    used.push([x,z])
    const n=pos.length/3
    for(const [i,j] of [[-1,-1],[-1,1],[1,1],[1,-1]]){
      const a=x+.5*(i*r*cos(rot)-j*d*sin(rot)),b=z+.5*(i*r*sin(rot)+j*d*cos(rot))
      pos.push(a,.009+ground(a,b)-level(a,b),b)
      uv.push((grate?.75:.25)+i*.248,.5-j*.496)
    }
    idx.push(n,n+1,n+2,n,n+2,n+3)
  }
  for(const [name,width,path,type] of data.roads){
    if(!name||width<5.4||type==='service')continue
    for(let i=1;i<path.length;i++){
      const [x,z]=path[i-1],u=path[i][0]-x,v=path[i][1]-z,len=hypot(u,v)
      if(len<18)continue
      const angle=Math.atan2(v,u),s=sin(angle),c=cos(angle)
      for(const side of [-1,1]){
        const off=side*(width*.5-.48)
        for(let l=6+rand()*11;l<len-5;l+=32+rand()*8)patch(x+c*l-s*off,z+s*l+c*off,.82,.59,angle,true)
      }
      const off=(rand()<.5?1:-1)*width*.203
      for(let l=9+rand()*19;l<len-6;l+=48+rand()*15)patch(x+c*l-s*off,z+s*l+c*off,.98,.98,rand()*6,false)
    }
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  geo.setIndex(idx);geo.computeVertexNormals()
  const ironwork=new T.Mesh(geo,new T.MeshStandardMaterial({map:texture(g),alphaTest:.49,roughness:.68,metalness:.18,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1}))
  ironwork.receiveShadow=true;scene.add(ironwork)
  return (time,dusk)=>{lit.emissiveIntensity=dusk?2.45:.035}
}
