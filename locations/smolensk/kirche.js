// Former Lutheran church, Lenina 12. Dimensions in metres, origin at the portal.
export function kirche(T,scene,data,tex,obstacles,kit,level){
  const b=data.buildings.find(o=>o.id==='99066480')
  if(!b)return
  b.custom='kirche';b.h=13.43
  const {sin,cos,hypot,atan2,PI}=Math
  const [[ax,az],[bx,bz]]=b.poly
  const a=atan2(bz-az,bx-ax),C=cos(a),S=sin(a),W=hypot(bx-ax,bz-az)/2,D=17.33
  const pos=(u,y,z)=>[(ax+bx)/2+C*u-S*z,y,(az+bz)/2+S*u+C*z]
  const white=0xfffaf0,shade=0xd4cabe,salmon=0xffc7ab,lead=0x5e6369,ink=0x231e1f
  const plaster=new T.MeshStandardMaterial({map:tex('worn_plaster_wall_Diffuse.jpg'),
    normalMap:tex('worn_plaster_wall_nor_gl.jpg',false),normalScale:new T.Vector2(.29,.29),
    color:salmon,roughness:.92,side:T.DoubleSide})
  plaster.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',
    'diffuseColor.rgb*=mix(vec3(.91),texture2D(map,vMapUv).rgb,.31);')}
  const stone=new T.MeshStandardMaterial({map:tex('concrete_wall_004_Diffuse.jpg'),side:T.DoubleSide})
  const roof=new T.MeshStandardMaterial({color:lead,side:T.DoubleSide,roughness:.69,metalness:.1,vertexColors:true})
  const glass=new T.MeshPhongMaterial({color:0x1e1a1b,side:T.DoubleSide,specular:0x998e84,shininess:53})
  glass.onBeforeCompile=s=>{
    s.uniforms.churchSky={value:tex('day.jpg')}
    s.fragmentShader='uniform sampler2D churchSky;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
      vec3 r=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
      vec2 uvSky=vec2(atan(r.z,r.x)*.15915494+.5,asin(clamp(r.y,-1.,1.))*.31830989+.5);
      float roofline=.14+.06*sin(r.x*17.+r.z*20.);
      vec3 refl=mix(vec3(.069,.045,.029),texture2D(churchSky,uvSky,3.).rgb,smoothstep(roofline,roofline+.015,r.y));
      outgoingLight+=refl*.28;
      #include <opaque_fragment>`)
  }
  const batches=new Map()
  function face(mat,p,w=1,h=1){
    if(!batches.has(mat))batches.set(mat,{v:[],uv:[]})
    const {v,uv}=batches.get(mat)
    for(const i of p.length===4?[0,1,2,0,2,3]:[0,1,2]){
      v.push(...p[i]);uv.push(i===1||i===2?w:0,i>1?h:0)
    }
  }
  function frame(x,z,t){
    const p=(u,y,v=0)=>pos(x+u*cos(t)+v*sin(t),y,z+u*sin(t)-v*cos(t))
    const box=(u,y,v,w,h,d,c,roll=0)=>kit.box(...p(u,y,v),w,h,d,c,a+t,0,roll)
    const line=(u,y,X,Y,v,r,d,c)=>box((u+X)/2,(y+Y)/2,v,hypot(X-u,Y-y)+.009,r,d,c,atan2(Y-y,X-u))
    const panel=(m,u,y,w,h,v=0,uv=4)=>face(m,[p(u-w/2,y,v),p(u+w/2,y,v),p(u+w/2,y+h,v),p(u-w/2,y+h,v)],w/uv,h/uv)
    function arch(u,y,r,v,th,depth,color,fill){
      for(let j=0;j<24;j++){
        const k=j*PI/24,l=(j+1)*PI/24
        const X=u+cos(k)*r,Y=y+sin(k)*r,U=u+cos(l)*r,V=y+sin(l)*r
        line(X,Y,U,V,v,th,depth,color)
        if(fill)face(fill,[p(u,y,v-depth/2),p(X,Y,v-depth/2),p(U,V,v-depth/2)])
      }
    }
    return {p,box,line,panel,arch}
  }
  const front=frame(0,0,0),rear=frame(0,D,PI)
  const {p,box,line,panel,arch}=front
  function gable(f,w,base,peak,n,v,depth,cap){
    const {p,box,line}=f
    const rise=peak-base,slope=rise/w,step=w/n
    for(const k of [-1,1]){
      for(let i=0;i<n;i++){
        const l=i*step,r=l+step,bottom=peak-(i+.55)*rise/n
        const h=peak-i*rise/n+.48-bottom
        box(k*(l+r)/2,bottom+h/2,v,step+.003,h,depth,white)
      }
      for(const [dy,r,d,c] of [[.45,.32,.09,white],[.634,.136,.139,shade],[.74,.146,.19,white],[.827,.057,.225,lead]]){
        line(0,peak+dy,k*w,base+dy,v+depth/2,r,d,c)
        const extra=w>3?.81:.39
        box(k*(w+extra/2),base+dy,v+depth/2,extra,r,d,c)
      }
    }
    box(0,peak+.778,v-.15,cap,1.05,depth+.75,white)
    for(let i=0;i<3;i++){
      const m=cap*(1-i*.27)
      for(const k of [-1,1])box(k*m*.449,peak+.85-i*.086,v+depth/2+.24,.052,.77-i*.18,.105,white)
      box(0,peak+1.23-i*.18,v+depth/2+.24,m,.065,.114,white)
    }
    box(0,peak+1.325,v-.15,cap+.124,.061,depth+.893,lead)
  }
  for(const f of [front,rear]){
    f.panel(plaster,0,-.21,2*W,8.35)
    face(plaster,[f.p(-W,8.14),f.p(W,8.14),f.p(0,12.71)],2.8,1.46)
    gable(f,4.742,7.53,12.06,12,.057,.161,1.1)
    for(const k of [-1,1]){
      const u=k*(W-.374)
      f.box(u,4.11,.04,.822,8.22,.252,white)
      for(const [y,w,h] of [[.138,1.02,.292],[.339,.946,.1],[7.38,.882,.076],[7.94,.97,.174],[8.143,1.06,.174]])
        f.box(u,y,.105,w,h,.29,y<.27?0x9b938a:white)
    }
    f.box(0,.085,.023,2*W,.37,.09,0x94897b)
  }
  const windowAt=(f,u,y,h,r)=>{
    const top=y+h
    f.panel(glass,u,y,2*r,h,.062,1)
    f.arch(u,top,r,.103,.08,.082,ink,glass)
    for(const [d,t,v,c] of [[.111,.182,.118,white],[.203,.05,.17,white],[.016,.041,.148,shade]]){
      f.arch(u,top,r+d,v,t,.116,c)
      for(const k of [-1,1])f.box(u+k*(r+d),y+h/2,v,t,h,.116,c)
    }
    for(const k of [-1,0,1])f.box(u+k*(r-.04),y+h/2,.116,.061,h,.062,ink)
    for(let j=0;j<=4;j++)f.box(u,y+h*j/4,.119,2*r,.084,.066,ink)
    f.box(u,y-.09,.147,2*r+.55,.154,.33,white)
    f.box(u,y+.005,.154,2*r+.533,.052,.366,lead)
  }
  for(const k of [-1,1]){
    const f=frame(k*W,D/2,k*PI/2)
    f.panel(plaster,0,-.175,D,8.531)
    f.box(0,.067,0,D,.36,.15,0x918479)
    for(let j=-2;j<=2;j++)windowAt(f,j*3.23,1.88,3.54,.668)
    for(const [y,h,d] of [[7.59,.115,.15],[7.86,.39,.2],[8.09,.085,.29],[8.2,.108,.41],[8.31,.119,.48]]){
      f.box(0,y,d/2,D+.26,h,d,white)
    }
    for(const s of [-1,1]){
      const u=s*(D/2-.49)
      f.box(u,4,0,.98,8,.296,white)
      kit.pole(...f.p(u-s*.35,4.084,.238),.159,7.55,.159,0x929293)
      for(let j=1;j<=6;j++)kit.pole(...f.p(u-s*.35,j*1.23,.238),.193,.046,.193,lead)
      kit.beam(f.p(u-s*.35,7.84,.238),f.p(u-s*.35,8.35,.581),.154,0x929293)
      kit.beam(f.p(u-s*.35,.35,.238),f.p(u-s*.35,.22,.52),.154,0x929293)
    }
    const r=W+.51
    face(roof,[pos(0,12.7,-.15),pos(k*r,8.392,-.15),pos(k*r,8.392,D+.15),pos(0,12.7,D+.15)])
    for(let j=0;j<=20;j++)kit.beam(pos(0,12.735,j*D/20),pos(k*r,8.42,j*D/20),.047,0x40464b)
    kit.beam(pos(k*r,8.349,0),pos(k*r,8.349,D),.144,0x606468)
  }
  // Low conical roof over the semicircular sanctuary.
  const R=4.64
  for(let i=0;i<28;i++){
    const q=(j,y,r=R)=>pos(cos(j*PI/28)*r,y,D+sin(j*PI/28)*r)
    face(plaster,[q(i,-.19),q(i+1,-.19),q(i+1,7.51),q(i,7.51)],.135,1.97)
    face(roof,[q(i,7.56,R+.29),q(i+1,7.56,R+.29),pos(0,9.78,D)])
    if(i%2===0)kit.beam(q(i,7.56,R+.29),pos(0,9.78,D),.041,lead)
    for(const [y,d] of [[7.26,.143],[7.465,.234]])kit.beam(q(i,y,R+d/2),q(i+1,y,R+d/2),d,white)
  }
  windowAt(frame(0,D+R,PI),0,3.04,2.14,.43)
  rear.arch(0,10.01,.625,.135,.11,.138,white)
  rear.box(0,10.01,.138,1.36,.1,.132,white)
  box(0,12.41,-5.19,.748,2.35,.788,0x8c4c39)
  for(let i=0;i<8;i++)box(0,12.81+.105*i,-5.19,.758,.013,.798,0x56352a)
  box(0,13.61,-5.19,.831,.106,.881,0x875544)
  const dormer=frame(-3.21,5.19,-PI/2)
  dormer.box(0,10.953,-.55,1.17,1.48,1.19,0x543b32)
  for(let i=0;i<8;i++)dormer.box(0,10.543+i*.125,.079,.812,.071,.085,ink)
  for(const k of [-1,1])dormer.line(0,12.29,.736*k,11.576,-.603,.079,1.837,lead)
  // Recessed timber door and fanlight, stepped portal and moulded arch.
  gable(front,1.849,4.89,6.51,7,.182,.379,.583)
  box(0,2.481,.078,1.77,3.742,.155,0x482d20)
  for(const k of [-1,1]){
    const u=k*2.091
    box(u,4.846,.198,.545,1.45,.452,white)
    kit.pole(...p(u,3.084,.297),.512,2.341,.512,white)
    box(u,1.314,.238,.544,1.385,.536,white)
    for(const [y,w,h] of [[.735,.735,.193],[.9,.684,.107],[1.954,.621,.097],[2.06,.565,.078],[3.937,.583,.086],[4.121,.644,.207],[4.281,.829,.127],[4.378,.969,.051]]){
      box(u,y,.251,w,h,w*.899,y>4.33?lead:white)
    }
    for(const [y,h] of [[1.292,.758],[2.534,1.278]]){
      box(k*.434,y,.159,.592,h,.051,0x2d1f1b)
      for(const s of [-1,1]){
        box(k*.434+s*.287,y,.191,.047,h+.027,.045,0x5c3c29)
        box(k*.434,y+s*h/2,.191,.592,.052,.045,0x5c3c29)
      }
    }
    for(const h of [1.046,3.11])box(k*.828,h,.194,.039,.266,.033,0xb19853)
  }
  arch(0,4.298,.834,.185,.126,.118,ink,glass)
  for(const t of [PI/4,PI/2,3*PI/4])line(0,4.298,.846*cos(t),4.298+.846*sin(t),.188,.06,.071,ink)
  box(0,4.298,.187,1.718,.074,.114,ink)
  for(let j=0;j<7;j++){
    const r=.925+.082*j,v=.087+j*.018+.023*(j%2)
    arch(0,4.298,r,v,.103,.165,white)
    for(const k of [-1,1])box(k*r,2.431,v,.103,3.734,.165,white)
  }
  for(let i=0;i<8;i++)line(.031+.053*sin(i*.486),1.72+i*.046,.031+.053*sin((i+1)*.486),1.766+i*.046,.267,.029,.052,0xb59654)
  // Original lettering reconstructed on canvas. Plane faces the street.
  function sign(x,y,w,h,v,bg,fg,labels,board=false){
    const cv=document.createElement('canvas');cv.width=768;cv.height=Math.round(768*h/w)
    const g=cv.getContext('2d'),H=cv.height
    g.fillStyle=bg;g.fillRect(0,0,768,H)
    g.strokeStyle=fg;g.lineWidth=5;g.strokeRect(11,11,746,H-22)
    g.fillStyle=fg;g.textAlign='center';g.textBaseline='middle'
    for(const [str,z,size] of labels){g.font='bold '+size+'px Arial';g.fillText(str,384,H*z,703)}
    if(board){
      for(let j=0;j<8;j++)for(let i=0;i<8;i++){
        g.fillStyle=(i+j)%2?'#383234':'#ddcebb';g.fillRect(96+72*i,32+72*j,72,72)
      }
      g.font='476px Georgia';g.fillStyle='#efe6d4';g.strokeStyle='#222'
      g.strokeText('♞',384,351);g.fillText('♞',384,351)
    }
    const map=new T.CanvasTexture(cv);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
    const m=new T.MeshLambertMaterial({map,side:T.DoubleSide})
    box(x,y,v-.036,w+.034,h+.034,.064,ink)
    face(m,[p(x+w/2,y-h/2,v),p(x-w/2,y-h/2,v),p(x-w/2,y+h/2,v),p(x+w/2,y+h/2,v)])
  }
  sign(0,3.847,1.438,.682,.211,'#672c22','#edd49c',[['ОТДЕЛЕНИЕ ШАХМАТ',.41,49],['ШКОЛА ОЛИМПИЙСКОГО РЕЗЕРВА №3',.665,29]])
  sign(3.47,4.037,.748,.478,.083,'#e1dbd0','#292521',[['ПАМЯТНИК АРХИТЕКТУРЫ',.17,44],['ЗДАНИЕ БЫВШЕЙ',.344,49],['КИРХИ',.51,67],['1860 г.',.672,51],['ОХРАНЯЕТСЯ ГОСУДАРСТВОМ',.859,39]])
  sign(5.15,3.425,.349,.185,.241,'#182842','#ffffff',[['12',.54,354]])
  sign(-3.37,3.501,.899,.973,.115,'#29282c','#fff4d7',[['СДЮСШОР №3',.812,69],['отделение шахмат',.927,49]],true)
  for(let i=0;i<4;i++)for(let j=-2;j<=2;j++){
    const t=i*PI/2
    const q=n=>{const r=.128-.006*n,u=j*.22+r*cos(.504*n),v=.583+r*sin(.504*n)
      return [-3.37+u*cos(t)-v*sin(t),3.501+u*sin(t)+v*cos(t)]}
    for(let n=0;n<16;n++)line(...q(n),...q(n+1),.115,.019,.027,ink)
  }
  // Landing, stone steps and retaining walls.
  for(let i=0;i<2;i++){
    const v=1.16+i*.405,h=.651-.158*i,w=i?4.21:5.54,d=i?.412:1.021
    const V=i?v:.526
    box(0,h/2-.051,V,w,h+.07,d,0x726963)
    box(0,h-.022,V,w+.046,.067,d+.06,0x968a82)
    panel(stone,0,h-.154,w,.114,V+d/2+.006,2)
    for(let u=-1.85;u<2;u+=.48)box(u,h+.013,V,.009,.006,d,lead)
  }
  // The secondary flight crosses the passage farther out on Lenina.
  const deck=new T.MeshStandardMaterial({map:tex('concrete_pavement_Diffuse.jpg'),side:T.DoubleSide,roughness:.82})
  const shrubs=new T.MeshLambertMaterial()
  for(const mat of [deck,shrubs]){
    mat.onBeforeCompile=shader=>{
      shader.uniforms.frost={get value(){return scene.userData.winter?1:0}}
      shader.fragmentShader='uniform float frost;\n'+shader.fragmentShader.replace('#include <color_fragment>',
        '#include <color_fragment>\n diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.72,.79,.87),frost*'+(mat===deck?'.45':'.74')+');')
    }
    mat.customProgramCacheKey=()=>mat===deck?'churchDeck':'churchShrubs'
  }
  const previous=data.walkHeight
  data.walkHeight=(x,z)=>{
    const u=C*(x-(ax+bx)/2)+S*(z-(az+bz)/2),v=S*(x-(ax+bx)/2)-C*(z-(az+bz)/2)
    if(Math.abs(u)>5.27||v<0||v>11.2)return previous?.(x,z)
    const apron=.32*Math.min(1,Math.max(0,(11.2-v)/.96),Math.max(0,(5.27-Math.abs(u))/.6))
    const step=Math.abs(u)<2.13?.337*Math.min(1,Math.max(0,(2.21-v)/1.14)):0
    return level(x,z)+apron+step
  }
  for(let i=0;i<12;i++){
    const v=i*.85
    face(deck,[p(-5.1,.318,v),p(5.1,.318,v),p(5.1,.318,v+.85),p(-5.1,.318,v+.85)],3.3,.275)
    for(const k of [-1,1])box(k*5.09,.119,v+.425,.17,.412,.851,0x89796d)
  }
  for(let i=0;i<2;i++){
    const y=.32-.16*i,v=10.4+i*.38
    box(0,y/2-.046,v,10.36,y+.085,.403,0x817871)
    box(0,y-.037,v,10.43,.07,.421,0xada39a)
    for(let j=-7;j<=7;j++)box(j*.662,y+.001,v,.01,.004,.392,0x463d38)
  }
  for(let j=0;j<=4;j++){
    const v=4.2+j*1.41
    kit.pole(...p(4.78,.811,v),.078,1.016,.078,ink)
    kit.ball(...p(4.78,1.349,v),.118,.128,.118,ink)
    if(j===4)break
    for(const h of [.481,1.18])box(4.78,h,v+.706,.04,.043,1.43,ink)
    for(let l=1;l<9;l++)box(4.78,.832,v+.157*l,.022,.7,.022,ink)
    for(let l=0;l<=2;l++){
      const [x,,z]=p(4.78,0,v+.47*l)
      obstacles.push([x,z,.1])
    }
  }
  for(let i=-4;i<=4;i++){const [x,,z]=p(i*.53,0,.205);obstacles.push([x,z,.233])}
  for(const k of [-1,1]){
    const u=k*3.94
    box(u,.351,2.411,3.042,.351,2.623,0x493b2c)
    for(let i=0;i<7;i++){
      box(u+(i-3)*.463,.34,3.724,.452,.654,.253,i%2?0x746357:0x836f60)
      box(u+(i-3)*.463,.695,3.724,.461,.057,.284,0x91867b)
    }
    for(let i=0;i<6;i++)for(const s of [-1,1])box(u+s*1.494,.329,1.236+i*.417,.21,.715,.411,0x857669)
    for(let i=0;i<4;i++)for(let j=0;j<3;j++){
      const [x,,z]=p(u+(i-1.5)*.81,0,1.532+j*.851)
      obstacles.push([x,z,.447])
    }
    for(let i=0;i<66;i++){
      const v=2.27+1.03*sin(i*4.82),x=u+1.263*cos(i*2.411),h=.41+.092*cos(i*7.68)
      kit.ball(...p(x,h+.311,v),.345,h*.815,.321,[0x485933,0x657044,0x38492d][i%3],0,0,0,shrubs)
    }
  }
  for(const [mat,{v,uv}] of batches){
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(v,3))
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    if(mat===roof)g.setAttribute('color',new T.Float32BufferAttribute(new Float32Array(v.length).fill(1),3))
    g.computeVertexNormals()
    const mesh=new T.Mesh(g,mat);mesh.castShadow=mesh.receiveShadow=true
    scene.add(mesh)
  }
}
