// Winter layer for the Smolensk walk. Instantiate after terrain and before world.
export function christmas(T,scene,data,kit,obstacles,tex) {
  const level=kit.level||(()=>0),{cos,sin,PI}=Math,tau=2*PI
  let seed=11573
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  const pick=a=>a[Math.floor(rand()*a.length)]
  const root=new T.Group()
  root.name='Новый год';root.visible=false;scene.add(root)
  const winter={value:0},clock={value:0},night={value:0}
  const ground=scene.getObjectByName('cityGround')
  function patch(mat,key,edit) {
    const compile=mat.onBeforeCompile
    const cache=mat.customProgramCacheKey()
    mat.onBeforeCompile=function(shader,renderer) {
      compile.call(this,shader,renderer)
      shader.uniforms.december=winter
      shader.fragmentShader='uniform float december;\n'+edit(shader.fragmentShader)
    }
    mat.customProgramCacheKey=()=>cache+key
    mat.needsUpdate=true
  }
  if(ground)patch(ground.material,'winter-ground',source=>source
    .replace('diffuseColor.rgb=base;',`
      if(december>.5){
        float drift=macro*.27+n2(p*.82)*.32+n2(p*3.1)*.19+grain*.22;
        float cleared=max(path*.78,road);
        float blanket=smoothstep(.15,.55,drift-.44*cleared+.16*rim+.17*wear.r);
        float gritSnow=clamp(.17+grain*.24+.13*macro+dot(grit,vec3(.11)),.21,.69);
        vec3 ice=vec3(.78,.89,.99)*gritSnow;
        vec3 packedSnow=mix(base,ice*ao,mix(.7,.19,road));
        vec3 fresh=vec3(.79,.875,.985)*ao*(.68+.46*drift+.04*grain);
        base=mix(packedSnow,fresh,blanket);
        rough*=mix(.67,.16,blanket);
        pool*=.3*(1.-blanket);
      }
      diffuseColor.rgb=base;`)
    .replace('wet*sheen*ao','wet*sheen*ao*(1.-.77*december)'))
  const done=new Set()
  scene.traverse(o=>{
    const m=o.material
    if(!m||done.has(m))return
    if(o.name==='крона'||o.userData.dynamicPlants) {
      done.add(m)
      patch(m,'winter-forest',src=>src.replace('#include <color_fragment>',`
        #include <color_fragment>
        if(december>.5){
          float l=dot(diffuseColor.rgb,vec3(.28,.65,.07));
          diffuseColor.rgb=mix(vec3(.085,.079,.077),vec3(.72,.79,.87),smoothstep(.007,.115,l));
        }`))
    }else if(m.roughness===.69&&m.metalness===.1&&m.vertexColors) {
      done.add(m)
      patch(m,'winter-roof',src=>src.replace('#include <color_fragment>',`
        #include <color_fragment>
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.64,.72,.81),december*.84);`))
    }
  })
  function geo(positions){
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(positions,3))
    return g
  }
  const flakes=geo(Array.from({length:3*4800},rand))
  const observer={value:new T.Vector3()}
  const snowfall=new T.Points(flakes,new T.ShaderMaterial({
    transparent:true,depthWrite:false,
    uniforms:{time:clock,eye:observer,dusk:night},
    vertexShader:`
      uniform float time;
      uniform vec3 eye;
      varying float strength;
      void main(){
        float id=position.y*221.;
        vec3 p=position*vec3(36.,16.,36.);
        p.x+=.51*time+.46*sin(time*1.27+id);
        p.z+=.37*cos(time+id*2.);
        p.y-=time*(.88+.77*position.x);
        vec3 d=mod(p-eye+vec3(18.,4.,18.),vec3(36.,16.,36.))-vec3(18.,4.,18.);
        float r=length(d);
        gl_Position=projectionMatrix*viewMatrix*vec4(eye+d,1.);
        gl_PointSize=clamp((8.+22.*position.z)/max(r,.2),1.,20.);
        strength=(1.-smoothstep(11.,18.,r))*smoothstep(.3,1.4,r)*(.32+.51*position.z);
      }`,
    fragmentShader:`
      varying float strength;
      uniform float dusk;
      void main(){
        float a=1.-smoothstep(.08,.5,length(gl_PointCoord-.5));
        gl_FragColor=vec4(vec3(.92,.958,1.)*(1.-dusk*.185),strength*a);
      }`
  }))
  snowfall.frustumCulled=false;snowfall.renderOrder=8;root.add(snowfall)
  // Place the main tree to the west of the existing statue.
  const X=-327,Z=-308,Y=level(X,Z),barrier=[X,Z,4.52]
  obstacles.push(barrier)
  const tree=new T.Group()
  tree.position.set(X,Y,Z);root.add(tree)
  function paint(size,draw){
    const c=document.createElement('canvas');c.width=c.height=size
    draw(c.getContext('2d'))
    const texture=new T.CanvasTexture(c);texture.colorSpace=T.SRGBColorSpace
    return texture
  }
  const needles=paint(512,g=>{
    g.lineCap='round'
    function stroke(x,y,x1,y1,w,col){
      g.strokeStyle=col;g.lineWidth=w
      g.beginPath();g.moveTo(x,y);g.lineTo(x1,y1);g.stroke()
    }
    function twig(x,y,u,v){
      stroke(x,y,u,v,3,'#334432')
      const a=Math.atan2(v-y,u-x)
      for(let j=0;j<90;j++){
        const f=rand(),px=x+(u-x)*f,py=y+(v-y)*f
        const angle=a+(j%2?1:-1)*(.21+rand()*.91),r=(1-.41*f)*(11+17*rand())
        const tint=pick(['#224337','#29513f','#376347','#476c55','#66916a','#628473'])
        stroke(px,py,px+r*cos(angle),py+r*sin(angle),1+rand()*2.9,tint)
        if(rand()<.18)stroke(px,py-4,px+r*cos(angle),py-4+r*sin(angle),1+rand()*3,'#c7d7de')
      }
    }
    stroke(256,508,256,26,6,'#503f30')
    for(let i=0;i<33;i++){
      const y=505-i*14
      for(const s of [-1,1]){
        const u=s*(.25+.75*y/512)*(134+rand()*82),v=-Math.min(y-19,74+rand()*88)
        for(let j=1;j<=6;j++){
          const x=256+u*j/7,z=y+v*j/7
          twig(x,z,x+u*.21,z+Math.max(14-z,j%2?-48:12))
        }
        twig(256,y,256+u,y+v)
      }
    }
  })
  const pos=[],uv=[],faces=[],normals=[],tints=[]
  function radius(y){return 4.77*Math.pow(Math.max(.008,1-y/16.8),.83)}
  for(let tier=0;tier<26;tier++){
    const y=1.07+tier*.601
    const n=Math.floor(10+radius(y)*6)
    for(let i=0;i<n;i++){
      const a=tier*2.39+tau*(i+rand()*.37)/n
      const length=radius(y)*(.94+.135*rand())
      const lean=rand()*.34-.17
      for(let layer=0;layer<3;layer++){
        const roll=(layer-1)*1.13+lean
        const w=Math.min(1.02,length*.56)*(.78+rand()*.32)
        for(let j=0;j<3;j++)for(const side of [-1,1]){
          const t=j*.5,h=y+(1-t)*Math.min(1.37,length*.65)+.18*t*t*t
          const r=length*t,spread=w*side*cos(roll)
          const k=pos.length/3
          pos.push(cos(a)*r-sin(a)*spread,h+side*w*sin(roll),sin(a)*r+cos(a)*spread)
          normals.push(cos(a)*.8,.6,sin(a)*.8)
          uv.push(side*.5+.5,t)
          const f=.28+.94*t
          tints.push(f,f,f)
          if(side===1&&j)faces.push(k-3,k-1,k,k-3,k,k-2)
        }
      }
    }
  }
  const arbor=geo(pos)
  arbor.setIndex(faces)
  for(const [name,arr,size] of [['uv',uv,2],['normal',normals,3],['color',tints,3]])
    arbor.setAttribute(name,new T.Float32BufferAttribute(arr,size))
  const foliage=new T.Mesh(arbor,new T.MeshLambertMaterial({map:needles,alphaTest:.39,side:T.DoubleSide,vertexColors:true}))
  foliage.castShadow=foliage.receiveShadow=true;tree.add(foliage)
  const core=new T.Mesh(new T.ConeGeometry(4.09,15.4,32),new T.MeshLambertMaterial({color:0x193e2c}))
  core.position.y=8.74;core.castShadow=true;tree.add(core)
  for(const [r,h,y,color] of [[4.46,1.14,.47,0x842437],[4.49,.082,.18,0xedc074],[4.5,.1,.91,0xefd080],[4.56,.14,1.067,0xf2f5fc]]){
    const base=new T.Mesh(new T.CylinderGeometry(r,r,h,72),new T.MeshStandardMaterial({color}))
    base.position.y=y;base.receiveShadow=true;tree.add(base)
  }
  const balls=new T.InstancedMesh(new T.SphereGeometry(1,10,8),
    new T.MeshPhongMaterial({shininess:62,specular:0xffffff}),186)
  const temp=new T.Object3D(),color=new T.Color()
  const palette=[0xffca49,0x9fbfee,0xd90c23,0xe62633,0xedd9a6]
  for(let i=0;i<balls.count;i++){
    const y=1.41+14*(1-Math.sqrt(rand())),a=i*2.39996,r=radius(y)
    temp.position.set(r*cos(a),y,r*sin(a))
    temp.scale.setScalar(.112+.116*rand());temp.updateMatrix()
    balls.setMatrixAt(i,temp.matrix)
    balls.setColorAt(i,color.set(pick(palette)))
  }
  tree.add(balls)
  const bulbs=[],rgb=[],wire=[]
  const bulb=(x,y,z,tint)=>{bulbs.push(x,y,z);rgb.push(...color.set(tint).toArray())}
  const gold=0xffc167,ice=0x8edfff
  function strand(count,fn,tint){
    let prev
    for(let i=0;i<=count;i++){
      const p=fn(i/count)
      if(prev)wire.push(...prev,...p)
      bulb(...p,i%7?tint:0xfff1cc)
      prev=p
    }
  }
  for(const k of [-1,1])strand(910,t=>{
    const a=12*tau*t+k*1.57,y=1.26+t*14.77+.22*sin(6*a),r=radius(y)+.093
    return [X+cos(a)*r,Y+y,Z+sin(a)*r]
  },k===1?gold:ice)
  strand(135,t=>[X+4.506*cos(t*tau),Y+.593+.204*cos(18*t*tau),Z+4.506*sin(t*tau)],gold)
  for(const a of [-.26,PI*.5-.26]){
    const shape=new T.Shape()
    for(let i=0;i<10;i++){
      const r=i%2?.436:1.074,ang=i*PI/5
      const u=r*sin(ang),v=r*cos(ang)
      if(i)shape.lineTo(u,v);else shape.moveTo(u,v)
      bulb(X+u*cos(a),Y+17.33+v,Z-u*sin(a),gold)
    }
    shape.closePath()
    const star=new T.Mesh(new T.ExtrudeGeometry(shape,{depth:.105,bevelSegments:1,bevelThickness:.092,bevelSize:.034}),new T.MeshStandardMaterial({color:0xf9c049,emissive:0xff9218,emissiveIntensity:1.56}))
    star.position.y=17.33;star.rotation.y=a;tree.add(star)
  }
  // Strings of light and small suspended icicles along the pedestrian street.
  for(let i=0;i<13;i++){
    const u=i*21
    function at(v){
      const x=-74+cos(-.1424)*u-sin(-.1424)*v,z=-270+sin(-.1424)*u+cos(-.1424)*v
      return [x,level(x,z)+5.81+.97*(v/6.1)**2,z]
    }
    for(let j=0;j<37;j++){
      const [x,y,z]=at((j-18)*.33)
      strand(3+j%3,t=>[x,y-t*(.35+.64*randDisk(j)),z],i%2?ice:gold)
    }
  }
  function randDisk(j){return .5+.5*sin(j*9)}
  const ornament=paint(256,g=>{
    g.translate(128,128)
    g.lineCap='round';g.shadowBlur=9;g.shadowColor='#69bcff'
    for(let j=0;j<6;j++){
      g.rotate(PI/3)
      g.strokeStyle='#e7f8ff';g.lineWidth=6
      g.beginPath();g.moveTo(0,0);g.lineTo(0,-112)
      for(let k of [-1,1]){
        g.moveTo(0,-52);g.lineTo(k*32,-79)
        g.moveTo(0,-81);g.lineTo(k*18,-99)
        g.moveTo(0,-38);g.lineTo(k*23,-17)
      }
      g.stroke()
      g.fillStyle='#ffcb73';g.beginPath();g.arc(0,-112,7,0,tau);g.fill()
    }
  })
  const medallions=[]
  for(const [x,z] of data.lamps){
    const y=level(x,z)
    medallions.push(x,y+3.24,z)
    for(let j=0;j<21;j++){
      const a=j*1.37
      bulb(x+.117*cos(a),y+1.12+j*.077,z+.117*sin(a),gold)
    }
  }
  const snowStars=new T.Points(geo(medallions),new T.PointsMaterial({map:ornament,transparent:true,depthWrite:false,size:2.33}))
  root.add(snowStars)
  root.add(new T.LineSegments(geo(wire),new T.LineBasicMaterial({color:0x4c4940,transparent:true,opacity:.46})))
  const sparkle=geo(bulbs)
  sparkle.setAttribute('tint',new T.Float32BufferAttribute(rgb,3))
  const lights=new T.Points(sparkle,new T.ShaderMaterial({
    transparent:true,blending:T.AdditiveBlending,depthWrite:false,
    uniforms:{time:clock,dusk:night},
    vertexShader:`
      attribute vec3 tint;
      varying vec3 hue;
      uniform float time,dusk;
      void main(){
        vec4 mv=modelViewMatrix*vec4(position,1.);
        gl_Position=projectionMatrix*mv;
        float d=max(.3,-mv.z);
        gl_PointSize=clamp((132.+dusk*145.)/d,1.9,58.);
        float twinkle=.82+.18*sin(time*2.3+dot(position,vec3(3.41,7.23,1.39)));
        hue=sqrt(tint)*twinkle*(1.-smoothstep(68.,205.,d));
      }`,
    fragmentShader:`
      varying vec3 hue;
      void main(){
        float d=distance(gl_PointCoord,vec2(.5));
        float a=1.-smoothstep(.032,.132,d)+.64*pow(max(0.,1.-2.*d),3.);
        gl_FragColor=vec4(hue,a);
      }`
  }))
  lights.renderOrder=5;root.add(lights)
  function set(on) {
    root.visible=scene.userData.winter=!!on
    winter.value=+!!on
    barrier[0]=on?X:1e6
  }
  function update(x,z,time,dusk){
    if(!root.visible)return
    observer.value.set(x,level(x,z)+1.68,z)
    clock.value=time;night.value=+!!dusk
    tree.visible=(x-X)**2+(z-Z)**2<345**2
  }
  return {set,update}
}
