// 2nd Vyazemskaya, Nos. 3 and 5. Footprints from OSM. Street elevations
// informed by the 2017 and 2026 panoramas. Rear entrances are estimates.
export function vyazBlocks(T,scene,data,tex,obstacles,kit,level){
  const {sin,cos,hypot,atan2,PI}=Math
  let seed=238814730
  const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  const pick=a=>a[Math.floor(rnd()*a.length)]
  const plane=new T.PlaneGeometry(1,1),cube=new T.BoxGeometry()
  const plain=new T.MeshStandardMaterial({roughness:.83})
  const glass=new T.MeshStandardMaterial({roughness:.29,metalness:.24})
  const night=new T.MeshStandardMaterial({color:0xffe6c1,emissive:0xffc882,emissiveIntensity:0})
  const concrete=0xa7a093,iron=0x494e4e,cream=0xe6e1d3
  const groups=[]
  function texture(w,h,draw){
    const c=document.createElement('canvas');c.width=w;c.height=h
    draw(c.getContext('2d'),w,h)
    const image=new T.CanvasTexture(c);image.colorSpace=T.SRGBColorSpace;image.anisotropy=4
    return new T.MeshStandardMaterial({map:image,roughness:.92})
  }
  for(const [id,count] of [['238814730',2],['238814807',3]]){
    const b=data.buildings.find(o=>String(o.id)===id)
    if(!b)continue
    b.custom='vyazBrick'
    const [south,west,north,east]=b.poly
    const L=hypot(north[0]-east[0],north[1]-east[1]),D=hypot(north[0]-west[0],north[1]-west[1])
    const a=atan2(north[1]-east[1],north[0]-east[0])
    const at=(u,v)=>[b.x+u*cos(a)-v*sin(a),b.z+u*sin(a)+v*cos(a)]
    const ground=(u,v)=>level(...at(u,v))
    const heights=b.poly.map(p=>level(...p))
    const y0=Math.max(...heights)+.62,below=y0-Math.min(...heights)+1.2
    const F=2.86,H=F*5+.42,group=new T.Group()
    group.position.set(b.x,y0,b.z);group.rotation.y=-a;group.userData.absoluteHeight=true
    scene.add(group);groups.push([group,b])
    const batches=new Map()
    function add(mesh){
      mesh.userData.absoluteHeight=true;mesh.receiveShadow=true;mesh.castShadow=true;group.add(mesh)
    }
    function box(x,y,z,w,h,d,c,mat=plain){
      if(!batches.has(mat))batches.set(mat,[])
      batches.get(mat).push([x,y,z,w,h,d,c])
    }
    function face(x,y,z,w,h,ang,m){
      const o=new T.Mesh(plane,m);o.scale.set(w,h,1);o.position.set(x,y,z);o.rotation.y=ang;add(o)
    }
    // Continuous staggered brickwork with pale bonding bands at floor levels.
    function masonry(width){
      const rows=180,cols=Math.round(width/.263)
      return texture(cols*16,rows*6,(g,W,h)=>{
        g.fillStyle='#b9ad99';g.fillRect(0,0,W,h)
        for(let row=0;row<rows;row++){
          const pale=row<3||row>144||(row+3)%35<2||(row+10)%35===0
          for(let col=-1;col<cols;col++){
            const light=rnd()*12
            g.fillStyle=pale?'hsl(35,15%,'+(55+light)+'%)':'hsl('+(10+rnd()*11)+','+(29+rnd()*16)+'%,'+(35+light)+'%)'
            g.fillRect(col*16+(row%2)*8,row*6,15,5.25)
          }
        }
        for(let j=0;j<W*.48;j++){
          g.fillStyle=rnd()>.5?'#23160b0d':'#fffbe510'
          g.fillRect(rnd()*W,rnd()*h,2+rnd()*8,2+rnd()*44)
        }
        const shade=g.createLinearGradient(0,0,0,h)
        shade.addColorStop(0,'#1c150c65');shade.addColorStop(.045,'#25160e00')
        shade.addColorStop(.94,'#25160e00');shade.addColorStop(1,'#1d191237')
        g.fillStyle=shade;g.fillRect(0,0,W,h)
      })
    }
    const long=masonry(L),end=masonry(D)
    box(0,-below/2,0,L+.08,below,D+.08,0x89857a)
    box(0,H/2,0,L-.06,H,D-.06,0x975e4e)
    box(0,H+.05,0,L+.46,.17,D+.46,0x595953)
    box(0,H-.16,0,L+.27,.14,D+.27,concrete)
    const sign=texture(512,152,(g,w,h)=>{
      g.fillStyle='#224870';g.fillRect(0,0,w,h);g.strokeStyle='#e2e7ec';g.lineWidth=5;g.strokeRect(6,6,w-12,h-12)
      g.fillStyle='white';g.font='bold 45px Arial';g.fillText('2-я ВЯЗЕМСКАЯ',20,75,357)
      g.font='27px Arial';g.fillText('УЛИЦА',132,118)
      g.fillRect(389,13,3,126);g.font='bold 99px Arial';g.fillText(b.num,419,112)
    })
    for(const s of [-1,1]){
      face(0,H/2,s*D/2,L,H,s===1?0:PI,long)
      face(s*L/2,H/2,0,D,H,s*PI/2,end)
      face(s*(L/2+.03),2.33,3.8,1.58,.47,s*PI/2,sign)
      const block=(u,y,v,w,h,d,c,m)=>box(u,y,s*(D/2+v),w,h,d,c,m)
      block(0,.01,.062,L,.14,.12,0x754a39)
      block(0,1.85,.106,L,.052,.054,0xab8b53)
      block(0,H+.49,-.23,L,.045,.045,iron)
      for(let u=-L/2;u<L/2;u+=2.1)block(u,H+.29,-.23,.035,.43,.035,iron)
      for(let j=0;j<count;j++){
        const span=L/count,mid=-L/2+span*(j+.5)
        const pipe=mid+span*.43
        block(pipe,H/2,.165,.11,H+.34,.12,0x868988)
        for(let k=0;k<6;k++)block(pipe,.27+k*2.7,.165,.15,.06,.17,iron)
        block(pipe,.11,.31,.12,.12,.36,0x767c7b)
        box(mid,H+.65,s*1.72,1.34,1.21,.68,0x986857)
        box(mid,H+1.29,s*1.72,1.57,.14,.84,0x79766d)
        for(let i=0;i<6;i++){
          const u=mid+(i-2.5)*span/6
          const local=ground(u,s*(D/2+.15))-y0
          if(i%2===0&&local<-.75){
            block(u,-.41,.054,.89,.34,.06,0x383731)
            for(let k=-2;k<=2;k++)block(u+k*.145,-.41,.094,.02,.36,.025,iron)
          }
          for(let f=0;f<5;f++){
            const hasBalcony=s>0&&f>0&&(i===0||i===4)
            const y=f*F+1.56,ww=i%3===0?1.84:1.42
            const trim=pick([cream,cream,0xe2dfd2,0x92755f,0xc0baac])
            const lit=rnd()<.086
            block(u,y,.018,ww+.2,1.62,.06,0x675f56)
            block(u,y,.064,ww+.06,1.52,.052,trim)
            block(u,y,.099,ww-.07,1.4,.034,pick([0x56626a,0x45535e,0x6a7377,0x495767]),lit?night:glass)
            block(u-.23,y,.131,.054,1.43,.045,trim)
            if(ww>1.6)block(u+.35,y,.132,.047,1.43,.045,trim)
            if(rnd()<.34)block(u,y+.368,.131,ww,.044,.036,trim)
            block(u,y-.8,.129,ww+.28,.069,.29,concrete)
            if(!f&&rnd()<.63){
              for(let k=-4;k<=4;k++)block(u+k*ww/10,y,.213,.019,1.53,.022,iron)
              for(const dy of [-.54,.48])block(u,y+dy,.216,ww+.12,.028,.027,iron)
            }
            if(!hasBalcony)continue
            const deck=f*F,closed=rnd()<.46
            const paint=pick([0x9ca5a3,0x778c9c,0x799498,0xdee0d8,0x997166])
            block(u,deck,.55,2.77,.16,1.18,concrete)
            block(u,deck+.55,1.103,2.66,.94,.062,paint)
            block(u,deck+1.08,1.12,2.75,.053,.08,iron)
            for(const t of [-1,1])block(u+t*1.31,deck+.57,.55,.067,1,1.13,paint)
            for(let k=-7;k<=7;k++)block(u+k*.171,deck+.56,1.143,.016,.92,.014,0x565956)
            if(closed){
              const frame=rnd()<.67?cream:0x73574a
              block(u,deck+1.92,1.09,2.68,1.73,.085,frame)
              for(let k=-1;k<=1;k++)block(u+k*.856,deck+1.92,1.148,.797,1.57,.038,0x65727c,glass)
              for(const t of [-1,1])block(u+t*1.31,deck+1.92,.55,.061,1.68,1.06,0x76868e,glass)
              block(u,deck+2.8,.57,2.83,.083,1.22,0x696b69)
            }else if(rnd()<.6){
              block(u,deck+1.19,1.02,1.12,.23,.21,0x83573c)
              for(let k=0;k<9;k++)block(u-.47+k*.116,deck+1.32+rnd()*.1,1.02,.12,.15,.18,k%3?0x536439:0xb33e42)
            }
          }
        }
        if(s<0){
          const y=ground(mid,-D/2-.85)-y0
          block(mid,y+1.29,.17,2.34,2.58,.4,0x959084)
          block(mid,y+1.2,.39,1.57,2.32,.081,0x3a4943)
          block(mid-.33,y+1.2,.44,.038,2.22,.033,iron)
          block(mid+.64,y+1.28,.47,.093,.37,.11,0x9ea0a0)
          block(mid,y+2.62,.84,2.75,.17,1.86,concrete)
          block(mid,y+.049,.73,2.41,.15,1.49,0x8e8982)
          block(mid,y+2.44,.45,.47,.093,.13,cream)
        }
      }
    }
    face(-L*.15,2.36,D/2+.18,1.65,.49,0,sign)
    for(const [material,items] of batches){
      const mesh=new T.InstancedMesh(cube,material,items.length),o=new T.Object3D(),color=new T.Color()
      items.forEach(([x,y,z,w,h,d,c],i)=>{
        o.position.set(x,y,z);o.scale.set(w,h,d);o.updateMatrix()
        mesh.setMatrixAt(i,o.matrix);mesh.setColorAt(i,color.set(c))
      })
      mesh.computeBoundingSphere();add(mesh)
    }
  }
  return (time,dusk,x,z)=>{
    night.emissiveIntensity=dusk?.81:0
    for(const [group,b] of groups)group.visible=x==null||hypot(x-b.x,z-b.z)<540
  }
}
