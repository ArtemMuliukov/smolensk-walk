import lion from 'location/lion'

// Two crossing paths occupy the same map position. Track the incoming path
// while moving through the crossing; direct map jumps default to the underpass.
export function royal(T,scene,data,tex,obstacles,kit,level){
  const {sin,cos,hypot,PI,abs,max,min}=Math
  const X=0,Z=0,Y=-11.35,top=-4.95,iron=0x263230,stone=0xb3a99a
  // Local x runs under the bridge, local z follows the upper walkway.
  const A=Math.atan2(7.7,-2.54),cx=-788.08,cz=-435.22
  let angle=A,ox=cx,oz=cz
  const toWorld=(x,z)=>[ox+cos(angle)*x-sin(angle)*z,oz+sin(angle)*x+cos(angle)*z]
  const solid=(x,z,r)=>obstacles.push([...toWorld(x,z),r])
  const fountainJets=[]
  const mats=[],parts=[]
  const material=(asset,tone,k)=>{
    const mat=new T.MeshStandardMaterial({color:tone,side:T.DoubleSide,roughness:.89,vertexColors:true})
    if(asset){mat.map=tex(asset+'_Diffuse.jpg');mat.normalMap=tex(asset+'_nor_gl.jpg',false);mat.normalScale.set(.66,.66)}
    mats.push(mat)
    const b={pos:[],uv:[],rgb:[],k};parts.push(b);return b
  }
  const brick=material('red_brick_03',0xffe6d3,3.8),lime=material('concrete_wall_004',0xffecd4,2.38)
  const marl=material('concrete_wall_004',0xa48d76,2.62),shade=material('red_brick_03',0x604f43,3.25)
  const color=new T.Color()
  function quad(b,a,c,d,e,tone=0xffffff){
    color.setHex(tone)
    const l=hypot(...a.map((v,i)=>c[i]-v))/b.k,w=hypot(...a.map((v,i)=>e[i]-v))/b.k
    for(const [p,u,v] of [[a,0,0],[c,l,0],[d,l,w],[a,0,0],[d,l,w],[e,0,w]]){
      const [wx,wz]=toWorld(p[0],p[2]);b.pos.push(wx,p[1],wz);b.uv.push(u,v)
      const scale=1-.19*max(0,1-(p[1]+11.39)*1.24)
      b.rgb.push(color.r*scale,color.g*scale,color.b*scale)
    }
  }
  function block(b,x,y,z,w,h,d,c){
    const p=(a,t,r)=>[x+a*w/2,y+t*h/2,z+r*d/2]
    for(const s of [-1,1]){
      quad(b,p(-s,-1,s),p(s,-1,s),p(s,1,s),p(-s,1,s),c)
      quad(b,p(s,-1,s),p(s,-1,-s),p(s,1,-s),p(s,1,s),c)
      quad(b,p(-1,s,s),p(1,s,s),p(1,s,-s),p(-1,s,-s),c)
    }
  }
  // Kit elements drape automatically. The arch and its railings use a fixed datum.
  function rigid(t,x,y,z,w,h,d,c,a=0,rx=0,rz=0){
    const [wx,wz]=toWorld(x,z)
    kit.part(t,wx,y-level(wx,wz),wz,w,h,d,c,a+angle,rx,rz)
  }
  function beam(p,q,w,c){
    const [x,y,z]=p,[u,v,r]=q,dx=u-x,dy=v-y,dz=r-z
    rigid('pole',x+dx/2,y+dy/2,z+dz/2,w,hypot(dx,dy,dz),w,c,Math.atan2(dz,dx),0,-Math.atan2(hypot(dx,dz),dy))
  }
  function fence(x,y,z,X,Y,Z,n){
    const p=(t,h)=>[x+(X-x)*t,y+(Y-y)*t+h,z+(Z-z)*t]
    for(const h of [.14,.87,1.04])beam(p(0,h),p(1,h),h===1.04?.065:.037,iron)
    for(let i=0;i<=n;i++){
      const t=i/n
      beam(p(t,0),p(t,1.12),.077,iron)
      rigid('ball',...p(t,1.16),.125,.125,.125,0x927650)
      if(i===n)break
      for(const s of [-1,1]){
        for(const [j,h] of [[0,.23],[1,.74]]){
          beam(p(t+.5/n,h),p(t+(.5+s*.38)/n,.49),.033,iron)
        }
      }
      beam(p(t+.5/n,.14),p(t+.5/n,.86),.032,iron)
    }
  }
  for(const s of [-1,1]){
    const z=Z+s*6.6
    block(brick,X,Y+3.01,z,4.52,6.18,4.36)
    for(const q of [-1,1]){
      block(brick,X+q*2.35,Y+2.94,Z+s*5.22,.54,6.03,1.61)
      for(let j=0;j<6;j++){
        const w=1.53,h=5.82-j*.72,x=X+q*(3.25+w*j)
        block(brick,x,Y+h/2-.16,Z+s*(6.36+j*.12),w+.025,h,.81)
        block(marl,x,Y+h-.13,Z+s*(6.36+j*.12),w+.073,.18,1)
        for(let l=0;l<2;l++)solid(x+(l-.5)*.8,Z+s*(6.36+j*.12),.45)
      }
      block(lime,X+q*2.36,Y+5.23,Z+s*5.21,.74,.15,1.82)
      block(brick,X+q*2.1,top+.53,Z+s*5.27,.68,1.1,.68)
      block(lime,X+q*2.1,top+1.12,Z+s*5.27,.83,.15,.83)
    }
    block(lime,X,Y+.235,Z+s*4.45,4.93,.7,.39)
    fence(X+2*s,top,Z-5.22,X+2*s,top,Z+5.22,10)
    for(const q of [-1,1])fence(X+2*s,top,Z+q*5.52,X+2*s,top,Z+q*9,3)
  }
  const arch=t=>Y+4.77+.91*(1-t*t)
  for(let i=0;i<32;i++){
    const a=i/16-1,b=(i+1)/16-1
    const pt=(s,t,h=0)=>[X+s*2.34,arch(t)+h,Z+4.52*t]
    quad(marl,pt(-1,a),pt(-1,b),pt(1,b),pt(1,a))
    for(const s of [-1,1]){
      const crown=t=>[X+2.34*s,top-.12,Z+4.52*t]
      quad(marl,pt(s,a),pt(s,b),crown(b),crown(a))
      quad(lime,pt(s*1.013,a),pt(s*1.013,b),pt(s*1.013,b,.22),pt(s*1.013,a,.22),i%3?0xe0d5c8:0xc9beaf)
    }
  }
  block(lime,X,top-.1,Z,4.76,.2,18.3)
  ox=oz=angle=0
  for(let i=0;i<32;i++){
    const x=-751.75+i*.5,y=-10.85+(i+1)*5.9/32
    block(marl,x,y-.227,-344,.5,.455,3.46,i%3?0xe0dcd1:0xd9cfbf)
    block(lime,x-.218,y-.048,-344,.078,.096,3.48)
  }
  for(const s of [-1,1]){
    fence(-752,-10.85,-344+s*1.71,-736,top,-344+s*1.71,12)
    for(let i=0;i<26;i++)solid(-751.7+i*.61,-344+s*1.71,.155)
  }
  // Two grottoes on opposite sides of the route from the pond.
  const grotto=side=>{
    ox=-734.65;oz=-366+side*data.garden.grottoOffset;angle=side*PI/2
    const x=0,z=0,y=-10.99
    for(let j=0;j<19;j++){
      const a=j*PI/19,b=(j+1)*PI/19
      const pt=(t,r,u)=>[x+u,y+.43+sin(t)*r,z+cos(t)*r]
      for(const [r,R,u,m] of [[2.74,2.98,-.04,marl],[3,3.7,-.24,lime]]){
        const f=j===9?.19:0
        quad(m,pt(a,r,u-f),pt(b-.004,r,u-f),pt(b-.004,R+f,u-f),pt(a,R+f,u-f),j%3?0xfffdf8:0xe9e5e0)
        quad(m,pt(a,R+f,u-f),pt(b,R+f,u-f),pt(b,R+f,3.45),pt(a,R+f,3.45))
        quad(m,pt(a,r,u-f),pt(a,r,1),pt(b,r,1),pt(b,r,u-f))
        quad(m,pt(a,r,u-f),pt(a,R+f,u-f),pt(a,R+f,.6),pt(a,r,.6))
      }
      quad(shade,pt(a,2.74,.11),pt(b,2.74,.11),pt(b,2.74,1.72),pt(a,2.74,1.72))
      quad(shade,pt(a,2.74,1.7),pt(b,2.74,1.7),pt(b,.001,1.7),pt(a,.001,1.7))
    }
    block(marl,x+1,y+.22,z,2.73,.63,7.36)
    block(shade,x+2.55,y+1.57,z,1.58,3.55,5.45)
    for(const k of [-1,1])block(marl,x+.94,y+.18,z+k*3.23,2.42,.51,1.05)
    for(let j=-5;j<=5;j++)solid(x+.08,z+j*.65,.47)
    block(lime,x+1.1,y+4.19,z,1.99,.41,1.74)
    const parse=(v,C)=>new C(Uint8Array.from(atob(v),q=>q.charCodeAt(0)).buffer)
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.BufferAttribute(Float32Array.from(parse(lion[0],Int16Array),n=>n/8000),3))
    g.setIndex(new T.BufferAttribute(parse(lion[1],Uint16Array),1))
    g.computeVertexNormals();g.computeBoundingBox()
    const cat=new T.Mesh(g,new T.MeshStandardMaterial({color:0xe9e3d3,roughness:.89}))
    cat.userData.absoluteHeight=true;cat.scale.setScalar(1.67);cat.rotation.y=PI/2-angle
    const [lx,lz]=toWorld(1.06,0)
    cat.position.set(lx,y+4.39-g.boundingBox.min.y*1.67,lz)
    cat.castShadow=cat.receiveShadow=true;scene.add(cat)
    const bowl=(u,v,r,h,c)=>rigid('disc',x+u,y+v,z,r,h,r,c)
    bowl(-2.39,.035,3.54,.53,0xc0baac);bowl(-2.39,.31,3.18,.037,0x33594e)
    for(const [v,r,h] of [[.62,.65,1.04],[1.04,1.32,.19],[1.18,1.72,.13],[1.31,1.86,.14],[1.57,.31,.41],[1.79,.67,.085]])
      bowl(-.34,v,r,h,stone)
    solid(x-2.39,z,1.77)
    for(let i=-2;i<=2;i++)for(let j=0;j<35;j++){
      const t=j/35,[a,b]=toWorld(-.46-2.09*t,i*.29*t)
      fountainJets.push(a,y+1.84-1.52*t*t+.48*t*(1-t),b)
    }
  }
  grotto(-1);grotto(1)
  ox=oz=angle=0
  const sprayGeo=new T.BufferGeometry()
  sprayGeo.setAttribute('position',new T.Float32BufferAttribute(fountainJets,3))
  const spray=new T.Points(sprayGeo,new T.PointsMaterial({color:0xc2ecff,size:.066,opacity:.8,transparent:true,depthWrite:false}))
  spray.userData.absoluteHeight=true;scene.add(spray)
  data.paving+=`
    if(p.x < -660. && p.y < -330.){
      vec2 b=p-vec2(-788.08,-435.22);
      vec2 localB=vec2(dot(b,vec2(-.3133,.9496)),dot(b,vec2(-.9496,-.3133)));
      float under=max(abs(localB.x)-15.,abs(localB.y)-2.4);
      float grotto=max(abs(p.x+734.65)-9.8,abs(p.y+366.)-15.98);
      float bank=(1.-smoothstep(14.,21.,abs(p.x+734.65)))*(1.-smoothstep(25.,34.,abs(p.y+366.)));
      float grassB=bank*smoothstep(-10.93,-10.65,wp.y);
      path*=1.-grassB;road*=1.-grassB;
      grotto=max(grotto,wp.y+10.88);
      float maskB=1.-smoothstep(-.05,.05,min(under,grotto));
      path=max(path,maskB);pavement=mix(pavement,brick*.9,maskB);
    }
  `

  for(let i=0;i<parts.length;i++){
    const b=parts[i],g=new T.BufferGeometry()
    for(const [key,src,n] of [['position',b.pos,3],['uv',b.uv,2],['color',b.rgb,3]])g.setAttribute(key,new T.Float32BufferAttribute(src,n))
    g.computeVertexNormals()
    const mesh=new T.Mesh(g,mats[i]);mesh.userData.absoluteHeight=true;mesh.receiveShadow=mesh.castShadow=true
    scene.add(mesh)
  }
  let upper=false
  const prev=data.walkHeight
  const clamp=(n,m)=>min(m,max(-m,n))
  const onSteps=(x,z)=>abs(z+344)<1.76&&x>=-752&&x<=-736
  const crossing={
    reset(x,z){upper=abs(x-X)<2.06&&abs(z-Z)>6.6},
    adjust(x,z,u,v){
      if(abs(u-X)>18||abs(v-Z)>20){upper=false;return [u,v]}
      const d=abs(v-Z),across=abs(u-X)
      if(d>9.2)upper=across<2.1
      if(upper&&d<=9.2)return [X+clamp(u-X,1.66),v]
      if(d<9.2&&across<2.97){
        if(abs(z-Z)<4.35)return [u,Z+clamp(v-Z,3.83)]
        if(d>6.6)return [X+Math.sign(x-X)*2.98,v]
        return [x,z]
      }
      return [u,v]
    }
  }
  const local=(x,z)=>[(x-cx)*cos(A)+(z-cz)*sin(A),(z-cz)*cos(A)-(x-cx)*sin(A)]
  data.crossing={
    reset(x,z){crossing.reset(...local(x,z))},
    adjust(x,z,u,v){
      const [a,b]=crossing.adjust(...local(x,z),...local(u,v))
      return [cx+a*cos(A)-b*sin(A),cz+a*sin(A)+b*cos(A)]
    }
  }
  data.walkHeight=(x,z)=>{
    const [a,b]=local(x,z)
    if(upper&&abs(a)<2.11&&abs(b)<9.26)return top
    if(onSteps(x,z))return -10.85+5.9*(x+752)/16+.086*sin(PI*(x+752)/16)
    return prev?.(x,z)??level(x,z)
  }
  return (time,dusk,x,z)=>{
    spray.visible=!scene.userData.winter&&hypot(x+734.65,z+366)<125
    if(spray.visible)spray.position.y=.024*sin(time*6)
  }
}
