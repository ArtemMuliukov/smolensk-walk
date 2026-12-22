// Approximate footprints from work/park-reference/overview.jpg. Static summer installations.
// Keep the rides horizontal. The shared street batches add level() at each instance in drape().
export function parkRides(T,scene,data,tex,obstacles,kit,level){
  const {sin,cos,hypot,atan2,PI}=Math,tau=2*PI
  const cream=0xffedc4,red=0xc93b2e,blue=0x317ba6,steel=0x596668,ink=0x272a30,gold=0xf2b833
  const enamel=[red,blue,gold,0x409681,0xd97540,0x925c93]
  let X,Z,H
  function pad(x,z,w,d){
    X=x;Z=z;H=-Infinity
    for(let i=-w;i<=w;i+=2)for(let j=-d;j<=d;j+=2)H=Math.max(H,level(x+i,z+j))
    H+=.14
  }
  function put(type,x,y,z,...args){
    kit.part(type,X+x,H+y-level(X+x,Z+z),Z+z,...args)
  }
  const box=(...a)=>put('rigidBox',...a),post=(...a)=>put('pole',...a)
  function bar(x,y,z,u,v,w,r,c){
    const dx=u-x,dy=v-y,dz=w-z
    post((x+u)/2,(y+v)/2,(z+w)/2,r,hypot(dx,dy,dz),r,c,atan2(dz,dx),0,-atan2(hypot(dx,dz),dy))
  }
  function label(title,w,y,z){
    const canvas=document.createElement('canvas')
    canvas.width=1024;canvas.height=144
    const ctx=canvas.getContext('2d')
    ctx.fillStyle='#9c2c26';ctx.fillRect(0,0,1024,144)
    ctx.strokeStyle='#ffcb59';ctx.lineWidth=7;ctx.strokeRect(7,7,1010,130)
    ctx.fillStyle='#fff0c1';ctx.font='900 102px Arial';ctx.textAlign='center'
    ctx.fillText(title,512,109,960)
    const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace
    const mesh=new T.Mesh(new T.PlaneGeometry(w,w*144/1024),new T.MeshStandardMaterial({map}))
    mesh.position.set(X,H+y,Z+z);mesh.rotation.y=PI;mesh.userData.absoluteHeight=true
    scene.add(mesh)
  }
  // Shaded seating along the approaches to the rides. Trees are rendered by forest().
  for(const [x,z,h,seed] of [[-617,-215,17,81032],[-625,-225,19,81037],[-600,-243,15,81043],[-573,-212,16,81049]]){
    if(!data.sites.some(([u,v])=>hypot(x-u,z-v)<3)){
      data.sites.push([x,z,h,seed]);obstacles.push([x,z,h*.016])
    }
  }
  for(const [x,z,a] of [[-580,-231,0],[-622,-241,.12],[-612,-222,.55],[-601,-191,-.75]]){
    const plank=(u,y,v,w,h,d,c,tilt=0)=>kit.box(x+u*cos(a)-v*sin(a),y,z+u*sin(a)+v*cos(a),w,h,d,c,a,tilt)
    for(let i=0;i<5;i++)plank(0,.465,i*.102-.21,1.96,.048,.088,0x91512b)
    for(let i=0;i<4;i++)plank(0,.61+i*.103,-.24-i*.022,1.96,.085,.044,0x91512b,-.19)
    for(const u of [-.78,.78]){
      for(const v of [-.17,.17])plank(u,.21,v,.062,.43,.075,ink)
      plank(u,.41,0,.076,.064,.56,ink);plank(u,.665,-.295,.06,.6,.05,ink,-.19)
      plank(u,.54,.17,.047,.24,.046,ink);plank(u,.668,-.02,.067,.04,.48,ink)
    }
    for(const u of [-.62,0,.62])obstacles.push([x+u*cos(a),z+u*sin(a),.35])
  }
  // Arched steel shed, ribbed metal roof and rubber perimeter of the bumper-car floor.
  pad(-587,-172,8,12)
  box(0,-.7,0,15,1.4,22,0x777475)
  box(0,.01,0,14.4,.04,21.5,0x4c555c)
  for(const s of [-1,1]){
    box(7*s,.27,0,.4,.52,22,ink)
    box(0,.27,10.65*s,14,.52,.45,ink)
    box(7*s,.58,0,.46,.12,22,gold)
    box(0,.58,10.65*s,14,.12,.48,gold)
    box(7*s,3.98,0,.28,.66,22.3,blue)
    for(let j=-10;j<=10;j+=4){
      post(7*s,2,j,.19,4,.19,blue)
      bar(7*s,2.7,j,5.2*s,4.2,j,.11,blue)
    }
  }
  for(let i=-7;i<7;i++){
    const roof=x=>5.9-.032*x*x
    box(i+.5,(roof(i)+roof(i+1))/2,0,1.12,.15,22.48,0xb7c5ca,0,0,atan2(roof(i+1)-roof(i),1))
    for(const z of [-11.2,11.2])bar(i,roof(i),z,i+1,roof(i+1),z,.23,blue)
    bar(i,3.95,-11.2,i,roof(i),-11.2,.06,blue)
  }
  box(0,4,-11.2,14,.28,.24,blue)
  label('А В Т О Д Р О М',8.7,4.65,-11.36)
  for(let i=-5;i<=5;i+=2)bar(i,3.9,-11,i,3.9,11,.026,steel)
  for(let i=-5;i<=5;i+=2.5)for(let j=-9;j<=9;j+=3)obstacles.push([X+i,Z+j,2.04])
  for(let i=0;i<8;i++){
    const x=i%2?3:-3,z=-7+4.4*Math.floor(i/2)+sin(i),a=i*2.39,c=enamel[i%6]
    const b=(dx,y,w,h,d,col)=>box(x+dx*cos(a),y,z+dx*sin(a),w,h,d,col,a)
    put('disc',x,.26,z,2.44,.36,1.54,ink,a)
    put('ball',x,.55,z,2.16,.71,1.34,c,a)
    b(-.38,.88,.62,.22,1,ink);b(-.63,1.06,.14,.56,1,ink)
    b(.82,.72,.28,.16,.89,cream)
    post(x-.81*cos(a),2.3,z-.81*sin(a),.04,3.19,.04,steel)
  }
  // Children's oval railway with two canopied trailers.
  pad(-647,-218,10,6)
  put('disc',0,-.56,0,20,1.12,12,0xae9b81)
  for(let i=-4;i<=4;i++)obstacles.push([X+i*1.6,Z,5.3-.18*i*i])
  for(let i=0;i<48;i++){
    const a=tau*i/48,b=a+tau/48
    for(const r of [-.42,.42])bar((8+r)*cos(a),.14,(4+r)*sin(a),(8+r)*cos(b),.14,(4+r)*sin(b),.074,steel)
    box(8*cos(a),.06,4*sin(a),1.43,.1,.17,0x674832,a)
    if(i%2===0)post(9.84*cos(a),.5,5.87*sin(a),.08,1,.08,red)
    bar(9.84*cos(a),.95,5.87*sin(a),9.84*cos(b),.95,5.87*sin(b),.066,cream)
  }
  for(let i=-1;i<=1;i++){
    const x=3.1*i,z=i? -3.69:-4,c=enamel[i+1]
    box(x,.62,z,2.97,.27,1.32,c)
    for(const s of [-1,1])for(const k of [-1,1]){
      post(x+s*.88,.37,z+.52*k,.56,.14,.56,ink,0,PI/2)
      post(x+s*.88,.37,z+.61*k,.32,.06,.32,gold,0,PI/2)
      post(x+s*1.26,1.45,z+.56*k,.08,1.75,.08,cream)
    }
    box(x,2.37,z,2.97,.19,1.69,c)
    if(i===1){
      post(x+.49,1.12,z,.94,1.82,.94,red,0,0,PI/2)
      post(x+.98,1.75,z,.38,.76,.38,ink)
      post(x+.98,2.09,z,.53,.12,.53,gold)
      box(x-.8,1.14,z,1.04,.91,1.27,blue)
    }else{
      for(const s of [-1,1]){
        box(x+s*.64,.91,z,.6,.35,1.19,c)
        box(x+s*.96,1.1,z,.1,.78,1.19,c)
        box(x,1.24,z+s*.64,2.6,.12,.08,gold)
      }
    }
  }
  // Children's pendulum. Approximate site, blue frame and yellow seat guards.
  pad(-597,-203,5,3)
  box(0,-.17,0,10.8,.4,6.8,0x82858a)
  for(const k of [-1,1]){
    for(const j of [-1,1]){
      bar(4.4*j,0,2.4*k,0,6.85,1.55*k,.23,blue)
      bar(3.41*j,.98,1.06*k,0,6.61,1.54*k,.105,steel)
    }
    bar(-4.4,.15,2.4*k,4.4,.15,2.4*k,.22,blue)
    put('ball',0,6.76,1.55*k,.62,.62,.62,gold)
  }
  bar(0,6.75,-1.7,0,6.75,1.7,.32,blue)
  for(let i=-4;i<=4;i++){
    const u=i*.81,y=.64+.054*i*i
    box(u,y,0,.84,.27,2.32,blue,0,0,i*.13)
    for(const k of [-1,1]){
      box(u,y+.38,k*.96,.74,.58,.13,gold)
      box(u,y+.21,k*.46,.68,.18,.79,red)
      box(u+k*.32,y+.51,k*.46,.12,.65,.79,blue)
    }
    obstacles.push([X+u,Z,1.25])
  }
  for(const k of [-1,1])for(let i=-10;i<=10;i++){
    box(i*.5,.53,k*3,.29,1.03,.095,enamel[(i+10)%4])
    box(k*5,.53,i*.29,.095,1.03,.18,enamel[(i+10)%4])
    if(!(i%2))obstacles.push([X+i*.5,Z+k*3,.33])
    if(!(i%3))obstacles.push([X+k*5,Z+i*.29,.32])
  }
  // Three smaller round rides with individual silhouettes and painted safety rails.
  for(const [x,z,r,kind] of [[-797,-218,4.35,0],[-626,-253,4,0],[-591,-224,4.6,1],[-626,-200,5.6,2]]){
    pad(x,z,r,r);obstacles.push([x,z,r])
    put('disc',0,-.49,0,2*r,1.1,2*r,0x766e65)
    put('disc',0,.17,0,1.85*r,.31,1.85*r,kind===1?blue:red)
    post(0,1.62,0,.84,3.13,.84,cream)
    put('ball',0,3.29,0,1.16,1.16,1.16,gold)
    for(let j=0;j<24;j++){
      const a=j*tau/24,b=a+tau/24,u=cos(a),v=sin(a)
      post(r*u,.64,r*v,.058,1.23,.058,cream)
      for(const y of [.53,1.21])bar(r*u,y,r*v,r*cos(b),y,r*sin(b),.063,blue)
      if(j%3)continue
      const c=enamel[(j/3+kind)%6],p=r*.69*u,q=r*.69*v
      if(kind===0){
        put('taper',p,.94,q,1.42,.94,1.42,c,a,PI)
        post(p,1.42,q,1.46,.1,1.46,cream)
        post(p,1.48,q,1.24,.06,1.24,ink)
      }else if(kind===1){
        bar(0,2.94,0,p,2.94,q,.12,red)
        for(const s of [-1,1])bar(p+s*.38*u,2.94,q+s*.38*v,p+s*.38*u,.87,q+s*.38*v,.034,steel)
        box(p,.84,q,.85,.16,.58,c,a);box(p+.26*v,1.12,q-.26*u,.85,.6,.09,c,a)
      }else{
        const y=1.38+.44*sin(3*a)
        bar(0,1,0,p,y-.21,q,.18,cream)
        put('ball',p,y,q,.92,.78,2.14,c,a)
        box(p,y,q,2.08,.12,.54,cream,a)
        put('ball',p,y+.37,q,.67,.4,.85,0x344a60,a)
        box(p+.84*v,y+.29,q-.84*u,.11,.68,.39,c,a)
      }
    }
    if(kind===1)put('cone',0,3.68,0,r*1.65,1.51,r*1.65,red)
  }
}
