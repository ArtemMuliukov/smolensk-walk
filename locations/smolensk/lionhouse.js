import {elevation} from 'elevation'
import {stonecat} from 'location/stonecat'

// Kommunisticheskaya 5. All axes follow the facade as viewed from the street.
// The lion plinths, stairs and camera share this single local coordinate system.
export function lionHouse(T,scene,data,tex,obstacles,level){
  const b=data.buildings.find(o=>o.id==='99037997')
  if(!b)return
  const H=16.48, base=level(b.x,b.z),X=21.805,Z=-87.235
  const a=Math.atan2(-.47,19.19),C=Math.cos(a),S=Math.sin(a)
  const world=(u,v)=>[X+C*u-S*v,Z+S*u+C*v]
  const edge=4.75,landing=1.65,rise=1.44,wallX=1.77
  Object.assign(b,{h:H,levels:4,style:'plaster',roof:'flat',color:'#fff8eb',roofTint:0x575955})
  const ochre=0xe7b562,ash=0x706c6a,zinc=0x626568,cream=0xe4dfd6,iron=0x444548
  const cats=new T.Group()
  cats.position.set(X,base-level(X,Z),Z);cats.rotation.y=-a;cats.userData.rigid=true
  scene.add(cats)
  const lion=stonecat(T,tex)
  // Two small off-white dishes and their wall brackets on the rounded end.
  const dishMat=new T.MeshStandardMaterial({color:0xd9d8d1,roughness:.71,side:T.DoubleSide})
  const brackets=new T.MeshStandardMaterial({color:0x605e58,roughness:.74})
  const dishGeo=new T.LatheGeometry([new T.Vector2(.001,0),new T.Vector2(.084,.003),new T.Vector2(.172,.015),new T.Vector2(.257,.041),new T.Vector2(.303,.065),new T.Vector2(.308,.055)],32)
  const dishMount=new T.Group()
  dishMount.userData.rigid=true
  dishMount.position.set(53.76,base-level(53.76,-81.9),-81.9)
  scene.add(dishMount)
  for(const height of [3.89,10.81]){
    const bowl=new T.Mesh(dishGeo,dishMat)
    bowl.position.set(.366,height,.395)
    bowl.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),new T.Vector3(.82,.36,.33).normalize())
    dishMount.add(bowl)
    const arm=new T.Mesh(new T.BoxGeometry(.046,.05,.79),brackets)
    arm.position.set(.19,height-.145,.182);arm.rotation.y=.78
    dishMount.add(arm)
    const receiver=new T.Mesh(new T.BoxGeometry(.079,.067,.067),brackets)
    receiver.position.set(.563,height-.109,.508)
    dishMount.add(receiver)
  }
  for(let j=-2;j<=2;j++)obstacles.push([...world(j*.51,.32),.429])
  for(const s of [-1,1]){
    const statue=s===1?lion:lion.clone()
    statue.position.set(s*wallX,2.65,.948)
    statue.castShadow=statue.receiveShadow=true
    cats.add(statue)
    for(let i=0;i<10;i++){
      const v=.23+i*.49
      obstacles.push([...world(s*wallX,v),v<landing?.443:.333])
    }
  }
  data.walkHeight=(x,z)=>{
    const u=(x-X)*C+(z-Z)*S,v=(z-Z)*C-(x-X)*S
    if(Math.abs(u)>wallX||v<0||v>edge+.22)return
    const t=Math.max(0,Math.min(1,(edge+.22-v)/(edge+.22-landing)))
    return base+rise*t+(level(x,z)-base)*(1-t)
  }
  data.catsLOD=(x,z)=>{
    cats.visible=(x-X)**2+(z-Z)**2<88**2
    dishMount.visible=(x-54)**2+(z+82)**2<90**2
  }
  const marble=new T.MeshStandardMaterial({map:tex('concrete_wall_004_Diffuse.jpg'),vertexColors:true,
    normalMap:tex('concrete_wall_004_nor_gl.jpg',false),normalScale:new T.Vector2(.27,.27),side:T.DoubleSide,roughness:.88})
  marble.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',
      'diffuseColor.rgb *= mix(vec3(.705),texture2D(map,vMapUv).rgb,.36);')
  }
  function plate(lines,bg,ink,w=512,h=512){
    const cv=document.createElement('canvas');cv.width=w;cv.height=h
    const g=cv.getContext('2d')
    g.fillStyle=bg;g.fillRect(0,0,w,h)
    for(let i=0;i<12000;i++){
      g.fillStyle=i%2?'#ffffff10':'#3925190c'
      g.fillRect(i*143.755%w,i*348.217%h,1+i%3,1+i%5)
    }
    g.fillStyle=ink;g.textAlign='center';g.textBaseline='middle'
    lines.forEach((text,i)=>{
      g.font='bold '+Math.floor(h*.72/(lines.length+.37))+'px Georgia'
      g.fillText(text,w/2,h*(i+.73)/(lines.length+.46),w*.88)
    })
    for(const s of [.05,.95])for(const t of [.06,.94]){
      g.fillStyle='#645748';g.beginPath();g.arc(w*s,h*t,4,0,Math.PI*2);g.fill()
    }
    const map=new T.CanvasTexture(cv);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
    return new T.MeshLambertMaterial({map})
  }
  const heritage=plate(['◆','ПАМЯТНИК','РЕГИОНАЛЬНОГО ЗНАЧЕНИЯ','ДОМ ЖИЛОЙ','им. Героев Железного потока','1932 г.','Охраняется государством'],'#e2dbce','#735634')
  const writer=plate(['В ЭТОМ ДОМЕ В 1968–1974 ГОДАХ','ЖИЛ ПИСАТЕЛЬ','АНТОНОВ','НИКОЛАЙ ГЕОРГИЕВИЧ'],'#e5e2dc','#403b35',640,352)
  const number=plate(['КВ. 13–26     |     2'],'#e6e5db','#193e6b',512,108)
  const metal=new T.MeshStandardMaterial({map:tex('worn_plaster_wall_Diffuse.jpg'),vertexColors:true,
    normalMap:tex('worn_plaster_wall_nor_gl.jpg',false),normalScale:new T.Vector2(.087,.087),roughness:.63,metalness:.18})
  metal.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',
      'diffuseColor.rgb *= mix(vec3(.48),texture2D(map,vMapUv).rgb,.215);')
  }
  const souvenir=plate(['SUVENIRKA','СУВЕНИРНАЯ ПРОДУКЦИЯ'],'#ede7dd','#372d27',768,180)
  const glass=new T.MeshStandardMaterial({color:0x40525d,roughness:.24,metalness:.2})
  b.elevation=c=>{
    const {p,q,L,dx,dz,soil,point,box,face,strip,wall,panel,line,mid:m,sash}=elevation(c)
    const center=Math.abs(p[0]-12.21)<.01&&Math.abs(q[0]-31.4)<.01
    const tower=dx>.96&&p[1]>-79.5
    const curve=p[0]>50&&q[0]>50
    const front=dx>.96&&p[1]>-82&&L>3
    const side=p[0]>11&&p[0]<32&&Math.abs(dz)>.97&&p[1]>-88
    const wing=front&&!tower
    const sill=1.82
    const paint=(x,y,w,h,t,v=.07)=>panel(t,{cols:1,rows:1},0,x,y,v,w,h)
    const slab=(x,y,w,h,v,d,color)=>{box(x,y+h/2,v+d*.5,w,h,d,color);wall(x,y,w,h,v+d+.004,color,marble)}
    const quad=(ps,tint,rep=1)=>face(marble,ps.map(v=>point(...v)),[0,0,rep,0,rep,1,0,1],tint)
    function casement(x,y,w,h,idx,wide=false){
      box(x,y+h/2,.016,w+.134,h+.152,.045,0x645d56)
      panel(sash,c.glass,idx,x,y,.048,w,h)
      for(const s of [-1,1]){
        box(x+s*(w/2+.011),y+h/2,.068,.071,h+.083,.091,cream)
        box(x,y+h/2+s*h/2,.071,w+.08,.06,.092,s===1?0xaea494:cream)
      }
      if(wide)for(const d of [-1,1])box(x+d*w*.201,y+h*.5,.087,.044,h,.06,0xe5e6df,true)
      box(x,y-.048,.12,w+.173,.041,.242,0xb5b3ab)
      box(x,y-.093,.085,w+.09,.045,.147,0x696662,true)
    }
    function cellar(x,w,canopy=true){
      const y=soil(x)+.125,h=Math.min(1.16,1.52-y)
      if(h<.53)return
      casement(x,y,w,h,6)
      const n=Math.max(4,Math.round(w/.175))
      for(let j=0;j<=n;j++)line(x-w*.5+j*w/n,y,x+(j-n*.5)*w/n,y+h,.166,.024,.027,zinc,true)
      for(let j=1;j<=3;j++)strip(y+j*h/4,.026,.034,zinc,x,w,.139)
      if(canopy){
        const top=y+h+.241
        quad([[x-w*.6,top-.24,.56],[x+w*.6,top-.24,.56],[x+w*.6,top,.05],[x-w*.6,top,.05]],0x999590)
        strip(top-.24,.054,.064,zinc,x,w*1.23,.53)
        for(let i=0;i<=n;i++){
          const u=x+(i/n-.5)*w*1.2
          quad([[u-.017,top-.224,.56],[u+.017,top-.224,.56],[u+.017,top+.016,.05],[u-.017,top+.016,.05]],zinc)
        }
      }
    }
    function spout(x){
      const y=soil(x)+.25
      box(x,(H+y)/2,.144,.123,H-y,.124,0x878584)
      for(let j=y+.21;j<H;j+=2.38)box(x,j,.15,.166,.054,.165,iron,true)
      box(x,y,.23,.139,.151,.30,zinc)
    }
    function balcony(x,y,w,depth=1.16){
      box(x,y-.106,depth*.5,w,.211,depth,0xbeaa91)
      slab(x,y-.088,w,.939,depth-.121,.137,ochre)
      for(const s of [-1,1])box(x+s*(w*.5-.062),y+.37,depth*.5,.127,.94,depth,ochre)
      strip(y+.872,.06,.174,zinc,x,w+.075,depth-.143)
      for(let i=-1;i<2;i++)box(x+i*w*.33,y+.14,depth+.045,.113,.057,.127,0x665242,true)
    }
    wall(m,-1.15,L,sill+1.15,.011,0x888a90,marble)
    strip(sill,.06,.082,iron)
    strip(H-.142,.129,.182,0xcdc6b6)
    strip(H,.077,.229,zinc)
    for(const y of [H+.17,H+.45])strip(y,.03,.035,iron,m,L,-.177)
    const n=Math.ceil(L/1.82)
    for(let i=0;i<n;i++)box(i*L/n,H+.226,-.169,.033,.49,.032,zinc,true)

    if(center){
      const U=u=>m+u
      for(const s of [-1,1]){
        for(const [k,d] of [3.69,6.97].entries()){
          const x=U(s*d)
          for(let j=0;j<4;j++)casement(x,2.52+j*3.48,1.87,1.99,4*((j+k+(s===1?2:0))%6),true)
          if(s<0||k===1)cellar(x,1.69)
        }
        spout(U(s*8.94))
      }
      wall(m,1.42,4.94,14.92,.012,0xf5c17a)
      for(let j=1;j<=3;j++){
        const y=2.26+3.48*j
        casement(m,y,2.31,2.28,8,true)
        balcony(m,y-.17,4.89,1.42)
      }
      for(const s of [-1,1])box(m+s*2.293,3.54,.122,.347,4.21,.253,ochre)
      box(m,3.37,.132,2.82,3.97,.094,0x585352)
      for(let j=-1;j<=1;j++){
        box(m+j*.874,2.53,.201,.852,2.16,.075,j===0?0x46525c:0x404c57)
        const x=m+j*.874
        const offset=(j+1)*.233
        face(metal,[[x-.416,1.454],[x+.416,1.454],[x+.416,3.592],[x-.416,3.592]].map(([u,y])=>point(u,y,.24)),
          [offset,.03,offset+.233,.03,offset+.233,.68,offset,.68],j===0?0x798c9b:0x6a7b87)
        box(x,1.533,.252,.829,.111,.022,0x4c5560,true)
        for(const y of [1.71,2.669,3.396]){
          box(x+.399,y,.278,.043,.115,.049,0x242a2c,true)
          box(x+.399,y,.28,.05,.016,.051,0x797267,true)
        }
        for(const k of [-1,1])box(m+j*.875+k*.407,2.56,.248,.021,2.12,.025,iron,true)
      }
      box(m,4.421,.218,2.67,1.56,.06,0x304353)
      for(let i=-1;i<=1;i++)paint(m+i*.883,3.674,.827,1.487,glass,.257)
      for(let j=0;j<=3;j++)box(m+(j-1.5)*.881,4.435,.281,.069,1.64,.077,cream)
      for(let j=0;j<3;j++)strip(3.64+j*.793,.062,.083,cream,m,2.72,.24)
      paint(m-.884,3.385,.515,.117,number,.267)
      box(m-.61,2.85,.277,.222,.286,.059,0x22252a)
      for(let j=0;j<4;j++)for(let k=-1;k<=1;k++)box(m-.61+.046*k,2.774+.038*j,.31,.026,.023,.009,0xb7b8b2,true)
      box(m-.324,2.49,.304,.039,.334,.084,0xc0ad8e)
      box(m-.324,2.497,.26,.092,.454,.027,0x43403e,true)
      box(m-.614,2.936,.31,.162,.059,.009,0x37534f,true)
      box(m-.324,2.327,.299,.033,.052,.025,0x1e1f22,true)
      // Broad granite treads, a tiled landing and two sloping cheek walls.
      box(m,.62,landing/2,2*wallX,1.61,landing,0x998e84)
      for(let i=0;i<5;i++)for(let j=0;j<3;j++)box(m+(i-2)*.556,rise-.013,(j+.5)*landing/3,.549,.032,landing/3-.009,(i+j)%2?0xa9a098:0xc2b7a4,true)
      for(let i=0;i<9;i++){
        const v=landing+(edge-landing)*i/9,h=rise-i*.16
        box(m,h/2-.117,v+.171,2.98,h+.221,.354,0x978d84)
        quad([[m-1.49,h,v+.357],[m+1.49,h,v+.357],[m+1.49,h,v],[m-1.49,h,v]],0xd1c4b8,2)
        strip(h-.017,.045,.036,0xb7aa9e,m,2.97,v+.337)
      }
      for(const sign of [-1,1]){
        const u=U(sign*wallX),d=.308
        slab(u,-.28,.884,2.852,.0,1.705,0xa69d97)
        box(u,2.609,.889,.865,.082,1.557,0xb0a9a1)
        const v1=1.69,v2=4.47
        for(const side of [-d,d]){
          const x=u+side
          quad([[x,-.15,v1],[x,-.15,v2],[x,.824,v2],[x,2.329,v1]],0xaaa19b,1.6)
        }
        quad([[u-d,.824,v2],[u+d,.824,v2],[u+d,2.329,v1],[u-d,2.329,v1]],0xc5bcb4)
        slab(u,-.19,.686,1.203,4.358,.559,0x9b9792)
        box(u,1.026,4.639,.694,.052,.59,0xafa59b)
      }
      // Corrugated awning and the basement shop to the right of the entrance.
      const x=m+4.18
      box(x,1.21,.061,2.95,2.74,.083,0x50403a)
      panel(c.realStores,{cols:1,rows:4},0,x,.024,.113,2.85,2.32)
      for(let s of [-1,1]){
        box(x+s*1.546,1.11,1.61,.062,2.22,.061,0x543b32)
        obstacles.push([...world(4.18+s*1.546,1.61),.086])
      }
      const canopy=0x9a5341
      quad([[x-1.828,2.172,1.862],[x+1.828,2.172,1.862],[x+1.828,2.751,.03],[x-1.828,2.751,.03]],canopy)
      for(let j=0;j<26;j++){
        const u=x-1.816+j*.145
        quad([[u-.025,2.203,1.872],[u+.025,2.203,1.872],[u+.025,2.782,.028],[u-.025,2.782,.028]],0xb07059)
      }
      strip(2.16,.104,.116,0x663c33,x,3.68,1.809)
      return true
    }
    if(tower){
      wall(m,0,L,H+.747,.016,0xf7f2e7)
      strip(H+.76,.096,.292,zinc)
      box(m,1.03,.099,1.82,2.24,.148,0x41494b)
      box(m,2.19,.62,3.43,.144,1.26,0x666360)
      strip(2.241,.054,.072,0xa6a39d,m,3.52,1.228)
      box(m,9.382,.052,1.751,13.745,.074,0x363434)
      for(let i=0;i<4;i++){
        const y=2.69+i*3.37
        paint(m,y,1.592,3.14,glass,.105)
        for(let j=-1;j<=1;j++)box(m+j*.521,y+1.57,.14,.036,3.14,.06,0xafa79a)
        for(let j=0;j<=6;j++)strip(y+j*.523,.048,.052,0xcebead,m,1.605,.123)
      }
      for(const s of [-1,1])box(m+s*.844,9.36,.135,.089,13.792,.091,0xd3c6b3)
      if(p[0]<10)c.address(.636,2.84,.184)
      return true
    }
    if(curve){
      if(L>1.55&&![55.33,55.28].includes(p[0])){
        const w=Math.min(L-.264,1.418)
        for(let j=0;j<4;j++)casement(m,2.52+j*3.48,w,1.99,5+4*((j+1)%5))
        cellar(m,w)
      }
      return true
    }
    if(L<2.48)return true
    const count=Math.max(1,Math.round(L/(front?3.16:3.26)))
    for(let i=0;i<count;i++){
      const x=(i+.5)*L/count,w=Math.min(1.95,L/count-.738)
      for(let j=0;j<4;j++)casement(x,2.52+j*3.48,w,1.99,4*((i+2*j+Math.abs(Math.floor(p[0])))%7),w>1.65)
      if(front||side||i%2===0)cellar(x,w*.84,front||side)
    }
    if(wing&&p[0]>45){
      // One gently sweeping parapet per level, with continuous mitred caps.
      const path=new T.CatmullRomCurve3([[45.45,-81],[50.8,-81.02],[52.05,-81.05],[53.2,-81.46],[54.09,-82.15],[54.94,-83.56],[55.33,-85.13],[55.49,-87.17],[55.28,-89.38]].map(([x,z])=>new T.Vector3(x,0,z)))
      const rows=path.getSpacedPoints(53).map((pt,i)=>{
        const vec=path.getTangentAt(i/53)
        return (y,v)=>[pt.x-v*vec.z,base+y,pt.z+v*vec.x]
      })
      for(let j=1;j<=3;j++){
        const y=2.076+j*3.48
        const profile=[[-.16,-.19],[-.16,1.15],[.806,1.15],[.806,1.176],[.866,1.176],[.866,.98],[.81,.98],[.81,1],[.039,1],[.039,-.19]]
        for(let i=1;i<rows.length;i++)for(let k=1;k<profile.length;k++){
          const [h0,v0]=profile[k-1],[h1,v1]=profile[k]
          const A=rows[i-1],B=rows[i],u0=i*.097
          face(marble,[A(y+h0,v0),B(y+h0,v0),B(y+h1,v1),A(y+h1,v1)],
            [u0-.097,0,u0,0,u0,.5,u0-.097,.5],k===1?0xf8ebd7:k===2||k===8?0xffca79:k===9?0xa9a194:zinc)
        }
        for(const cut of [rows[0],rows.at(-1)])face(marble,
          [cut(y-.16,-.05),cut(y-.16,1.15),cut(y+.86,1.15),cut(y+.86,-.05)],[0,0,1,0,1,1,0,1],ochre)
      }
      c.address(1.08,2.235,.19)
    }else if(wing&&p[0]>0){
      for(let j=1;j<=3;j++)balcony(m,2.076+j*3.48,Math.min(L-.7,4.98))
      paint(m+1.693,2.04,.49,.665,heritage,.134)
      paint(m-1.599,2.095,.716,.443,writer,.13)
    }else if(wing&&p[0]<-9){
      paint(m-1.618,4.948,3.649,.733,souvenir,.156)
      c.address(L-.62,2.73,.131)
    }
    if(L>7.1)spout(L-.205)
    if(!front&&L>8)box(m,H+.398,-1.02,1.23,.86,.682,0xe6e3d8)
    return true
  }
}
