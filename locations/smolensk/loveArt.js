export function loveArt(T,scene,kit,obstacles,level){
  const {sin,cos,PI}=Math, a=1.19, c=cos(a), s=sin(a)
  const iron=0x302e2e, black=0x202126, brass=0xb88b47, steel=0xaaa79f
  let X=-676.9,Z=-362
  const world=([u,h,v])=>[X+c*u-s*v,h-10.83,Z+s*u+c*v]
  function part(type,p,w,h,d,color,rx=0,rz=0){
    const [x,y,z]=world(p)
    kit.part(type,x,y-level(x,z),z,w,h,d,color,a,rx,rz)
  }
  function rods(width,color,...points){
    for(let i=1;i<points.length;i++){
      const p=world(points[i-1]),q=world(points[i])
      // Drape samples each instance at its centre, including inclined rods.
      const dy=level((p[0]+q[0])/2,(p[2]+q[2])/2)
      p[1]-=dy;q[1]-=dy
      kit.beam(p,q,width,color)
    }
  }
  function lock(x,y,z,i){
    const paint=[0xc82f32,brass,0xa31f2a,steel,0xe34942,0xeab650,0x972332][i%7]
    const w=.074+.009*(i%4)
    rods(.011,steel,[x-.02,y-.046,z],[x,y+.012,z],[x+.02,y-.046,z])
    part('cone',[x,y-.068,z],w,w*.72,.041,paint,PI)
    for(const k of [-1,1])part('ball',[x+k*w*.21,y-.041,z],w*.57,w*.54,.043,paint)
  }
  obstacles.push([X,Z,.38])
  part('pole',[0,.035,0],.77,.08,.77,iron)
  part('taper',[0,.16,0],.32,.22,.32,black)
  for(let i=0;i<11;i++){
    const t=i*2.4,r=.46+.115*(i%5),h=1.46+.085*((i*7)%11)
    const p=(f,y,b=0)=>[r*f*cos(t)-b*sin(t),y,r*f*sin(t)+b*cos(t)]
    rods(.044,iron,p(.45,.065),p(.1,.26),p(.08,.69,.043),p(.25,h*.69),p(.73,h-.24),p(1,h))
    for(const k of [-1,1]){
      const stem=p(.73,h-.24),tip=p(.91,h-.05,k*.29)
      rods(.024,black,stem,p(.82,h-.11,k*.15),tip,p(.86,h+.026,k*.24))
      lock(...tip,i*5+(k+1)/2)
      lock(...p(.82,h-.11,k*.15),i*5+(k+3)/2+1)
    }
    lock(...p(1,h),i*5+4)
  }
  for(const y of [.32,.66])part('pole',[0,y,0],.23,.046,.23,black)

  X=-674.7;Z=-356.5
  for(const u of [-.54,0,.54]){
    const [x,,z]=world([u,0,0])
    obstacles.push([x,z,.34])
  }
  for(let j=0;j<9;j++){
    const z=j*.055-.22
    rods(.033,iron,[-.84,.46,z],[.84,.46,z])
  }
  for(const k of [-1,1]){
    const u=.72*k
    rods(.055,black,[u,.005,.24],[u,.43,.19],[u,.43,-.2],[u,.005,-.25])
    rods(.036,iron,[u,.44,-.18],[u,.68,-.18],[u,.69,.14],[u,.62,.22],[u,.55,.16])
    // Seated figures lean towards one another.
    const y=k<0?1.52:1.41
    for(const side of [-1,1]){
      const leg=k*.34+side*.083
      rods(.048,iron,[leg,.5,-.06],[leg,.49,.33],[leg-.065*k,.076,.4])
      part('ball',[leg-.065*k,.057,.46],.095,.105,.23,black)
    }
    rods(.072,black,[k*.34,.47,-.07],[k*.38,.84,-.12],[k*.25,y-.23,0])
    rods(.038,iron,[k*.325,1,-.06],[k*.56,.8,.02],[k*.63,.715,.15])
    rods(.038,iron,[k*.325,1,-.06],[k*.2,.87,.13],[0,1.02,.24])
    const x=k*.19
    part('taper',[x,y,0],.316,.346,.316,0xffdb94,PI,k*.16)
    for(const b of [-1,1])for(const d of [-1,1])
      rods(.018,black,[x+b*.071+k*.027,y-.17,d*.071],[x+b*.112-k*.027,y+.17,d*.112])
    part('pole',[x+.027*k,y-.18,0],.248,.053,.248,black,0,k*.16)
    part('cone',[x-.035*k,y+.23,0],.386,.154,.386,black,0,k*.16)
    part('ball',[x-.05*k,y+.313,0],.055,.065,.055,brass)
  }
  rods(.029,iron,[.08,.94,.24],[.08,.88,.24],[0,.88,.24],[0,1.02,.24],[0,2.38,0])
  part('ball',[0,1.02,.24],.108,.088,.09,iron)
  part('taper',[0,2.16,0],2.08,.25,2.08,black)
  part('cone',[0,2.35,0],1.34,.14,1.34,black)
  for(let i=0;i<12;i++){
    const t=i*PI/6
    rods(.017,0x48474a,[0,2.427,0],[.67*cos(t),2.29,.67*sin(t)],[1.055*cos(t),2.02,1.055*sin(t)])
  }
  part('pole',[0,2.46,0],.039,.13,.039,iron)
}
