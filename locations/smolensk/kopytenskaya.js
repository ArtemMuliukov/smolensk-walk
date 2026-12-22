// Kopytenskaya, OSM 98345068. Proportions estimated from the fortress museum's
// photographs. The old dog-leg passage is closed in the walk.
export function gateFace({i,L,arch,block,panel,point,face,brick,stone}){
  const gate=i===2||i===5
  const u=L*.51
  // The seven contour edges split two faces where the curtains meet the tower.
  // Nine embrasures per side. The jambs below the eaves are brick, not stone.
  const slots=[6,3,9,1,3,5,9][i]
  for(let n=0;n<slots;n++){
    const c=(n+.5)*L/slots, w=Math.min(.53,L/slots*.31)
    panel(brick,c-w/2,c+w/2,16.05,18.55,.04,.055)
    panel(brick,c-w/2,c+w/2,16.05,16.22,.065,.5)
    block(c-w/2-.055,17.29,.085,.11,2.38,.19,0xa36147)
    block(c+w/2+.055,17.29,.085,.11,2.38,.19,0x964f37)
  }
  for(const [y,height,depth] of [[14.34,.14,.12],[14.68,.22,.21],[15.07,.12,.16],[15.7,.3,.28],[18.53,.22,.36]])
    block(L/2,y,0,L+.03,height,depth*2,0xaa6347)
  if(L<6)return
  // Shallow circular openings in the belt under the battlements.
  const count=i===2||i===6?3:2
  for(let n=0;n<count;n++){
    const c=L*(n+1)/(count+1)
    const ring=(j,r,d,tint)=>point(c+r*Math.cos(j*Math.PI/6),13.5+r*Math.sin(j*Math.PI/6),d,tint)
    for(let j=0;j<12;j++){
      face(brick,[ring(0,0,.04,.08),ring(j,.235,.04,.15),ring(j+1,.235,.04,.15)])
      face(stone,[ring(j,.235,.04,.58),ring(j+1,.235,.04,.58),ring(j+1,.32,.13,.8),ring(j,.32,.13,.8)])
    }
  }
  // The pond elevation has three low vents and no doorway.
  const vents=i===6?[.24,.5,.76]:gate?[.14,.86]:[.22,.75]
  for(const f of vents){
    const c=L*f
    arch(c,8.03,9.12,.2,.24,.14,false,.085)
    panel(stone,c-.32,c+.32,7.88,8.02,.16,.74)
    if(i===6||i===0)panel(brick,c-.23,c+.23,.04,.68,.21,.08)
  }
  if(!gate)return
  arch(u,-.14,3.8,1.45,1.18,.34,true,.13)
  arch(u,5.75,6.6,.47,.46,.115,true,.43)
  // Two boarded leaves behind the stone arch, with a seam and iron straps.
  for(let j=0;j<18;j++){
    const offset=(j-8.5)*.156
    const top=3.79+1.16*Math.sqrt(1-((Math.abs(offset)+.078)/1.45)**2)
    block(u+offset,top/2-.62,.061,.148,top+1.24,.05,[0x533627,0x472e22,0x503225][j%3])
  }
  panel(stone,u-1.48,u+1.48,-.48,.13,.225,.84)
  for(const side of [-1,1]){
    for(const y of [.65,2.12,3.6])block(u+side*.78,y,.106,1.19,.095,.044,0x27231f)
    block(u+side*.15,1.48,.13,.09,.3,.085,0x615145)
    block(u+side*1.63,3.78,.18,.54,.25,.37,0xcdbb95)
  }
}

export function gateRoof(T,scene,kit,b,level,h){
  const {sin,cos,atan2}=Math
  const [a,c]=b.poly.slice(2,4),angle=atan2(c[1]-a[1],c[0]-a[0])
  const base=level(b.x,b.z)+h
  // Construct all roof faces in world space. A sloping bank must not warp the ridge.
  const positions=[],colors=[]
  function local(x,y,z){
    return [b.x+x*cos(angle)-z*sin(angle),base+y,b.z+x*sin(angle)+z*cos(angle)]
  }
  function quad(a,b,c,d,shade){
    const color=new T.Color(0x88715a).multiplyScalar(shade)
    for(const v of [a,b,c,a,c,d]){
      positions.push(...v)
      colors.push(color.r,color.g,color.b)
    }
  }
  function hip(low,high,wide,narrow,boards){
    for(let side=0;side<4;side++){
      const p=(u,y,r)=>local(...[[u,y,r],[-r,y,u],[-u,y,-r],[r,y,-u]][side])
      for(let j=0;j<boards;j++){
        const f=j/boards,g=(j+1)/boards
        const x=2*wide*(f-.5),X=2*wide*(g-.5)
        const tint=.87+.1*sin(17*j+side)+.035*cos(7*j)
        for(const [l,r,shade] of [[x,x+.018,.46],[x+.018,X,tint]]){
          const inset=wide-narrow
          // Trim upright planks at the hips instead of fanning them towards the apex.
          const top=v=>p(v,low+(high-low)*Math.min(1,(wide-Math.abs(v))/inset),Math.max(narrow,Math.abs(v)))
          quad(p(l,low,wide),p(r,low,wide),top(r),top(l),shade)
        }
      }
      quad(p(-wide,low,wide),p(wide,low,wide),p(wide,low-.14,wide),p(-wide,low-.14,wide),.42)
      quad(p(-wide,low-.14,wide),p(wide,low-.14,wide),local(0,low-.14,0),local(0,low-.14,0),.34)
    }
  }
  hip(-.12,3.92,8.48,6.01,80)
  hip(3.88,7.9,6.12,3.71,58)
  hip(7.86,11.44,3.83,1.61,36)
  hip(12.47,15.77,2.13,.08,20)
  const geometry=new T.BufferGeometry()
  geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  geometry.computeVertexNormals()
  const roof=new T.Mesh(geometry,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.96}))
  roof.userData.absoluteHeight=true
  roof.castShadow=roof.receiveShadow=true
  scene.add(roof)
  function timber(x,y,z,w,H,d,color){
    const [X,Y,Z]=local(x,y,z)
    kit.part('rigidBox',X,Y-level(X,Z),Z,w,H,d,color,angle)
  }
  timber(0,11.87,0,2.94,1.25,2.94,0x241d19)
  for(const x of [-1.52,0,1.52])for(const z of [-1.52,0,1.52])
    if(x||z)timber(x,11.89,z,.14,1.16,.14,0x614532)
  kit.pole(b.x,h+16.19,b.z,.078,1.53,.078,0x302d28)
  timber(.16,16.65,0,1.35,.055,.06,0x302d28)
  timber(.68,16.79,0,.49,.3,.06,0x554435)
  kit.ball(b.x,h+15.79,b.z,.32,.33,.32,0xc39446)
}

// Sloped timber cover of the wall running from the gate towards Bubleika.
// The city side has two bends; interpolate the opposing straight edge.
export function wallCover(T,scene,b,level,h){
  const [end,opposite,from,...rest]=b.poly
  // Edge 1 runs towards the gate, so start at vertex 2 on the moat side.
  const to=opposite
  const inside=[...rest,end]
  const length=Math.hypot(to[0]-from[0],to[1]-from[1])
  const profile=inside.map(([x,z],i)=>{
    const t=i===0?0:i===inside.length-1?1:Math.hypot(x-inside[0][0],z-inside[0][1])/length
    const u=from[0]+t*(to[0]-from[0]),v=from[1]+t*(to[1]-from[1])
    const width=Math.hypot(x-u,z-v),dx=(x-u)/width,dz=(z-v)/width
    const y=h+1.09+Math.max(level(x,z),level(from[0],from[1])*(1-t)+level(to[0],to[1])*t)
    return [[u-.43*dx,y,v-.43*dz],[(x+u)/2,y+1.58,(z+v)/2],[x+.43*dx,y,z+.43*dz]]
  })
  const pos=[],rgb=[]
  for(let i=1;i<profile.length;i++)for(let side=0;side<=2;side+=2){
    const row=(k,t)=>profile[i-1][k].map((v,n)=>v+(profile[i][k][n]-v)*t)
    const n=Math.ceil(Math.hypot(inside[i][0]-inside[i-1][0],inside[i][1]-inside[i-1][1])/.28)
    for(let j=0;j<n;j++){
      const a=row(side,j/n),c=row(1,(j+1)/n),b=row(side,(j+1)/n),d=row(1,j/n)
      const tone=new T.Color(0x75614e).multiplyScalar(.89+.13*Math.cos(j*11))
      for(const p of [a,b,c,a,c,d]){pos.push(...p);rgb.push(tone.r,tone.g,tone.b)}
      const edge=p=>[p[0],p[1]-.17,p[2]]
      for(const p of [a,b,edge(b),a,edge(b),edge(a)]){pos.push(...p);rgb.push(.045,.03,.021)}
    }
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  geo.computeVertexNormals()
  const roof=new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.98}))
  roof.userData.absoluteHeight=true
  roof.castShadow=roof.receiveShadow=true
  scene.add(roof)
}
