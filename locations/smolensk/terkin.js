// Tvardovsky and Terkin, Smolensk. OSM node 1302132844.
// Coordinates in the figure model use the top surface of the bronze base as zero.
export function terkin(T,scene,data,tex,obstacles,kit,level){
  const X=25.45,Z=91.6,C=.97237,S=.23345
  const root=new T.Group()
  root.position.set(X,0,Z);root.rotation.y=Math.atan2(C,S);root.userData.rigid=true
  root.name='Твардовский и Тёркин'
  scene.add(root)
  const {sin,cos,hypot,PI}=Math,tau=PI*2
  const unit=new T.BoxGeometry(),oval=new T.SphereGeometry(1,14,10),low=new T.SphereGeometry(1,7,5)
  const V=(...a)=>new T.Vector3(...a),axes=V(0,1,0)
  const bronze=0x594a41,worn=0x8e7158,shade=0x392f2a,pale=0x705f51,dark=0x282322,iron=0x363332
  const groups=new Map(),tmp=new T.Object3D(),frames=[]
  let frame=new T.Matrix4()
  function begin(x,y,z,a=0,r=0,p=0,s=1){
    frames.push(frame)
    const m=new T.Matrix4().makeRotationFromEuler(new T.Euler(p,a,r,'YXZ'))
    m.scale(V(s,s,s));m.setPosition(x,y,z);frame=frame.clone().multiply(m)
  }
  function end(){frame=frames.pop()}
  const skylight={value:1}
  function patina(color){
    const material=new T.MeshStandardMaterial({color,roughness:.43,metalness:.36,side:T.DoubleSide})
    material.onBeforeCompile=shader=>{
      shader.uniforms.patinaSky=skylight
      shader.fragmentShader='uniform float patinaSky;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
        vec3 reflection=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
        float sky=smoothstep(-.25,.78,reflection.y);
        float rim=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.);
        outgoingLight+=patinaSky*(vec3(.043,.052,.065)*(sky*.94+rim*.55)+diffuseColor.rgb*.226);
        #include <opaque_fragment>`)
    }
    return material
  }
  const cast=patina(0xffffff)
  const stone=new T.MeshStandardMaterial({emissive:0x301b14,map:tex('concrete_wall_004_Diffuse.jpg'),normalMap:tex('concrete_wall_004_nor_gl.jpg',false),normalScale:new T.Vector2(.27,.27),roughness:.73})
  const pavement=new T.MeshLambertMaterial({map:tex('concrete_pavement_Diffuse.jpg')})
  const painted=new T.MeshLambertMaterial()
  let detail=false
  function push(g,c,m=cast){
    const key=g.id+'-'+m.id+'-'+detail
    if(!groups.has(key))groups.set(key,{g,m,detail,items:[]})
    tmp.updateMatrix();groups.get(key).items.push([new T.Matrix4().multiplyMatrices(frame,tmp.matrix),c])
  }
  function part(g,x,y,z,w,h,d,c,a=0,r=0,p=0,m){
    tmp.position.set(x,y,z);tmp.scale.set(w,h,d);tmp.rotation.set(p,a,r,'YXZ')
    push(g,c,m)
  }
  const box=(...a)=>part(unit,...a),ball=(...a)=>part(oval,...a)
  const rock=(x,y,z,w,h,d,c)=>box(x,y,z,w,h,d,c,0,0,0,stone)
  function beam(A,B,r,c,q=r){
    const a=V(...A),v=V(...B).sub(a)
    tmp.position.copy(a).addScaledVector(v,.5)
    tmp.scale.set(r,v.length()/2+r*.45,q);tmp.quaternion.setFromUnitVectors(axes,v.normalize());push(oval,c)
  }
  function line(ps,r,c){
    for(let i=1;i<ps.length;i++)beam(ps[i-1],ps[i],r,c)
  }
  // Loft sections [height,width radius,depth radius,z bias,x bias] with sculpted ridges.
  function loft(rows,c,form,n=24){
    const pos=[],idx=[]
    for(let j=0;j<rows.length;j++){
      const [y,w,d,z=0,x=0]=rows[j]
      for(let i=0;i<n;i++){
        const a=tau*i/n,t=sin(a),v=cos(a)
        let p=[x+w*t,y,z+d*v]
        if(form)p=form(...p,t,v,a,j)
        pos.push(...p)
        if(j>0){
          const k=j*n+i,l=j*n+(i+1)%n
          idx.push(k-n,l-n,k,k,l-n,l)
        }
      }
    }
    const last=pos.length/3-n
    for(let i=2;i<n;i++)idx.push(0,i,i-1,last,last+i-1,last+i)
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals()
    const o=new T.Mesh(g,patina(c))
    o.applyMatrix4(frame);o.castShadow=o.receiveShadow=true;root.add(o)
  }
  // Three nosed steps, warm granite terrace and the recessed lower course.
  for(let i=0;i<3;i++){
    const far=3.76-.446*i
    rock(0,.068+i*.151,(far-3.23)/2,14.67-i*.33,.16,far+3.23,0xcf9e86)
    rock(0,.144+i*.151,far-.049,14.69-i*.33,.028,.132,0xe5bfa7)
  }
  box(0,.448,-.179,13.92,.025,5.93,0xd4b9ad,0,0,0,pavement)
  rock(0,.517,0,3.98,.125,1.874,0xcfa087)
  rock(0,.651,0,3.592,.206,1.665,0x925f51)
  rock(0,1.003,0,3.86,.572,1.823,0xbe8371)
  rock(0,1.319,0,3.507,.077,1.615,0xd8ad96)
  box(0,1.392,0,3.172,.088,1.487,bronze)
  const cv=document.createElement('canvas');cv.width=1536;cv.height=256
  const g=cv.getContext('2d')
  g.font='bold 78px Georgia';g.fillStyle='#ffdd8f';g.shadowColor='#492213';g.shadowOffsetX=4;g.shadowOffsetY=6;g.shadowBlur=4
  for(const [w,y] of [[['АЛЕКСАНДР','ТВАРДОВСКИЙ'],106],[['ВАСИЛИЙ','ТЁРКИН'],202]]){
    g.textAlign='right';g.fillText(w[0],735,y)
    g.textAlign='left';g.fillText(w[1],799,y)
  }
  g.fillRect(765,31,5,183)
  const label=new T.CanvasTexture(cv);label.colorSpace=T.SRGBColorSpace;label.anisotropy=8
  const text=new T.Mesh(new T.PlaneGeometry(2.94,.497),new T.MeshLambertMaterial({map:label,transparent:true,alphaTest:.1}))
  text.position.set(0,1.016,.917);root.add(text)
  const local=(u,v)=>[X+S*u+C*v,Z-C*u+S*v]
  for(let x=-1.69;x<1.78;x+=.42)for(const z of [-.69,0,.69])obstacles.push([...local(x,z),.35])
  const previous=data.walkHeight,base=level(X,Z)
  data.walkHeight=(x,z)=>{
    const u=Math.abs(S*(x-X)-C*(z-Z)),v=C*(x-X)+S*(z-Z)
    if(u>7.44||v< -3.34||v>3.91)return previous?.(x,z)
    const climb=Math.min(1,(3.91-v)/1.07,(7.44-u)/.64,(v+3.34)/.48)
    return level(x,z)+(base+.461-level(x,z))*climb
  }
  // Paired spring flowerbeds set back from the centre of the passage.
  for(const k of [-1,1]){
    const u=4.59*k,v=7.255
    const [x,z]=local(u,v),h=level(x,z)-base
    rock(u,h+.026,v,2.52,.109,3.61,0xe2d6c6)
    box(u,h+.081,v,2.37,.043,3.46,0x50342b,0,0,0,painted)
    for(let i=0;i<63;i++){
      const x=u+(i%7-3)*.318+.048*cos(i*24),z=v+(Math.floor(i/7)-4)*.374+.077*sin(16*i),y=h+.459+.065*sin(i*2.52)
      box(x,(h+.08+y)/2,z,.018,y-h-.08,.018,0x486925,0,0,0,painted)
      for(const s of [-1,1])part(low,x+.064*s,h+.204,z,.042,.168,.03,0x607632,0,-s*.55,0,painted)
      part(low,x,y,z,.063,.091,.064,i%8?0xc52823:0xef5127,0,0,0,painted)
    }
  }
  // Raised sculptures, seated height about 1.85 m above the metal plinth.
  begin(0,1.434,-.196,0,0,0,1.294)
  begin(0,.245,-.033,0,PI/2)
  loft([[-1.056,.222,.236],[-1.02,.246,.246],[-.65,.242,.264],[-.05,.236,.253],[.447,.252,.24],[1.046,.23,.26]],shade,
    (x,y,z,t,v,a,j)=>[x+.012*sin(16*a+j),y,z+.015*cos(13*a+j)],48)
  end()
  for(let i=0;i<15;i++){
    const y=.238+.211*cos(i*.222),z=-.023+.248*sin(i*.222)
    line([[-1.03,y,z],[-.38,y+.018*sin(i),z+.009],[.15,y-.017,z],[.68,y,z+.013],[1.03,y-.017,z]],.014,i%3?bronze:dark)
  }
  function cloth(a,b,r,rows,c){
    const v=V(...b).sub(V(...a)),length=v.length()
    frames.push(frame)
    const m=new T.Matrix4().makeRotationFromQuaternion(new T.Quaternion().setFromUnitVectors(axes,v.normalize()))
    m.setPosition(...a);frame=frame.clone().multiply(m)
    loft(rows.map(([h,w])=>[h*length,w*r,w*r*.94]),c,(x,y,z,t,v,a,j)=>{
      const fold=.004*sin(6*a+j*.61)+.003*cos(a*8-j*.76)
      return [x+t*fold,y+.006*sin(2*a+j),z+v*fold]
    },16)
    end()
  }
  function boot(a,knee,heading,tilt=0){
    const [x,y,z]=a
    cloth(a,knee,.1,[[-.09,.61],[.06,.78],[.11,.84],[.16,.71],[.22,.846],[.48,.945],[.65,.986],[.695,1.08],[.739,1.08]],shade)
    cloth(a,knee,.117,[[.732,.83],[.775,1.096],[.818,.94],[.873,1.12],[1.073,1.097],[1.181,.82],[1.21,.66]],bronze)
    begin(x,y,z,heading,tilt,0)
    ball(0,-.038,.064,.086,.084,.162,shade,0,0,.227)
    ball(0,-.075,.174,.086,.053,.105,pale)
    ball(0,-.103,.098,.091,.026,.188,dark)
    box(0,-.109,-.026,.141,.04,.098,shade)
    end()
  }
  function face(x,y,z,a,angle,poet){
    begin(x,y,z,a,angle,poet?.079:-.174)
    const skin=0x746355
    loft([[-.166,.036,.048,.077],[-.154,.071,.089,.036],[-.124,.092,.116,.018],[-.073,.108,.122,.013],[-.035,.119,.131,.004],[0,.124,.128],[.03,.121,.133],[.081,.122,.128],[.117,.106,.114],[.142,.08,.096],[.153,.047,.061]],skin,
      (x,y,z,t,v,a,j)=>[x,y,z+(v>.45?(j===5?-.014:j===4?.009:0)*sin(2.3*t)**2:0)],36)
    ball(0,-.128,.104,.051,.035,.038,skin)
    beam([0,.035,.128],[0,-.05,.163],.017,skin,.019)
    ball(0,-.051,.154,.023,.019,.026,pale)
    for(const s of [-1,1]){
      ball(.018*s,-.056,.143,.016,.012,.017,skin)
      ball(.013*s,-.066,.154,.008,.004,.006,dark)
      ball(.12*s,-.024,-.004,.022,.041,.03,skin)
      ball(.127*s,-.021,.01,.015,.025,.014,shade)
      line([[.018*s,.024,.131],[.052*s,.032,.124],[.089*s,.024,.095]],.013,bronze)
      ball(.051*s,.006,.117,.034,.013,.012,shade)
      ball(.051*s,.004,.123,.023,.008,.009,skin)
      ball(.049*s,.005,.131,.008,.008,.003,dark)
      line([[.026*s,-.003,.128],[.057*s,-.007,.122],[.078*s,.002,.111]],.004,pale)
      line([[.029*s,-.055,.137],[.048*s,-.076,.125],[.055*s,-.107,.11]],.0033,bronze)
    }
    const mouth=poet?-.097:-.082
    line([[-.043,mouth,.124],[0,-.09,.145],[.043,mouth,.124]],.006,dark)
    ball(0,-.101,.136,.036,.008,.011,skin)
    if(poet){
      ball(0,.099,-.031,.137,.085,.135,bronze)
      for(const s of [-1,1])ball(.103*s,.072,-.037,.031,.067,.117,bronze)
      for(let i=0;i<11;i++){
        const u=(i-5)*.021
        line([[u,.091+.02*sin(i*.4),.088],[u+.023,.151-.03*Math.abs(u)*8,.074],[u*.82+.015,.17-.029*(u/.11)**2,.007],[u*.71,.131,-.109]],.018,i%3?bronze:shade)
      }
    }else{
      begin(0,.093,-.012,-.037,.167)
      loft([[-.035,.131,.144],[.003,.142,.159],[.057,.128,.139],[.098,.077,.124],[.123,.013,.08]],bronze)
      for(const s of [-1,1])line([[0,.054,.145],[.114*s,.022,.084],[.131*s,.03,-.011],[.103*s,.026,-.111]],.012,pale)
      for(let i=0;i<5;i++){
        const a=i*tau/5
        beam([0,.045,.147],[.031*sin(a),.045+.031*cos(a),.15],.007,worn)
      }
      end()
    }
    end()
  }
  function tunic(x,yaw,poet){
    begin(x,0,0,yaw,0,poet?.097:-.07)
    const col=poet?0x554940:0x685748
    loft([[.442,.25,.219],[.518,.269,.216],[.587,.229,.191],[.641,.22,.174],[.694,.195,.162],[.722,.206,.161],[.778,.21,.157],[.842,.218,.173],[.94,.253,.18],[1.04,.268,.163],[1.091,.258,.139],[1.127,.18,.11],[1.153,.103,.096]],col,
      (x,y,z,t,v,a,j)=>[x+.008*sin(a*8+j),y+.013*sin(3*a+j),z+.009*sin(9*a+j*.61)])
    loft([[.667,.207,.172],[.722,.217,.177]],shade)
    box(0,.698,.186,.081,.05,.024,pale)
    loft([[1.09,.106,.091],[1.166,.089,.092],[1.232,.08,.092]],bronze)
    loft([[1.107,.11,.108],[1.17,.102,.107]],pale)
    for(let i=0;i<5;i++)ball(0,1.121-i*.089,i?.18:.104,.013,.013,.01,worn)
    for(const k of [-1,1]){
      box(.197*k,1.097,0,.163,.032,.102,pale,0,-.116*k)
      box(.133*k,.926,.16,.119,.096,.018,col,.18*k)
      box(.133*k,.967,.173,.123,.039,.017,pale,.18*k)
      ball(.123*k,.947,.186,.009,.009,.01,worn)
      line([[k*.207,.779,.069],[k*.159,.791,.137],[k*.074,.758,.17]],.012,pale)
    }
    if(!poet)line([[.19,1.114,.088],[.116,.972,.193],[-.045,.808,.192],[-.212,.655,.14]],.028,shade)
    end()
  }
  function sleeve(a,b,c,r=.102){
    cloth(a,b,r,[[-.21,.52],[-.127,.916],[.026,1.097],[.26,1.123],[.56,.946],[.7,1.012],[.782,.91],[.86,1.039],[1.09,.884],[1.154,.58]],bronze)
    cloth(b,c,r,[[-.12,.69],[.01,1.037],[.09,1.057],[.16,.95],[.198,1.054],[.609,.89],[.72,.939],[.78,.811],[.81,.748],[.84,.821],[.96,.81],[1.01,.611]],bronze)
  }
  // Writer leaning towards Terkin, field coat draped from the shoulders.
  begin(-.594,0,-.049,.317)
  loft([[.011,.373,.202,-.11],[.107,.347,.191,-.102],[.325,.292,.191,-.103],[.583,.349,.203,-.073],[.87,.327,.16,-.061],[1.073,.364,.127,.039],[1.123,.321,.129,.072],[1.17,.148,.106,.082]],shade,
      (x,y,z,t,v,a,j)=>[x+.016*sin(14*a+.265*j),y,z+.021*sin(a*12+.36*j)])
  for(const k of [-1,1]){
    line([[k*.062,1.153,.156],[k*.25,1.101,.185],[k*.244,.955,.186],[k*.237,.821,.253],[k*.318,.681,.335]],.055,bronze)
    line([[k*.32,1.106,.094],[k*.36,.906,.116],[k*.362,.563,.095],[k*.331,.217,.11],[k*.402,.057,.14]],.046,bronze)
    line([[k*.255,1.088,.151],[k*.33,.696,.118],[k*.378,.291,.135]],.016,pale)
    box(k*.167,1.073,.256,.118,.181,.036,bronze,k*.03,-k*.436,-.117)
    begin(k*.314,0,.142)
    loft([[.008,.119,.312,.144],[.086,.092,.259,.095],[.49,.082,.226,.028],[.76,.091,.171,.061],[.948,.098,.198,.064],[1.09,.098,.126,.05],[1.117,.067,.068,.062]],bronze,(x,y,z,t,v,a,j)=>[x+.017*sin(a*7+j*.19),y,z+.018*cos(7*a+j*.4)],22)
    end()
  }
  end()
  tunic(-.594,.317,true)
  const kn1=[-.697,.574,.494],kn2=[-.174,.603,.343]
  beam([-.741,.542,.06],kn1,.142,bronze,.14);beam([-.453,.531,.023],kn2,.157,bronze,.132)
  ball(...kn1,.122,.115,.118,bronze);ball(...kn2,.111,.111,.11,bronze)
  boot([-.719,.136,.467],kn1,-.11);boot([-.329,.136,.292],kn2,.767)
  beam([-.75,.971,.154],[-.789,.736,.245],.08,bronze)
  sleeve([-.77,.954,.148],[-.754,.744,.246],[-.456,.697,.483])
  ball(-.401,.663,.496,.085,.054,.054,pale,.1,-.453)
  for(let i=0;i<4;i++){
    const x=-.444+.03*i
    line([[x,.658,.527],[x+.014,.601,.542],[x+.014,.552+i*.003,.532]],.015,pale)
  }
  beam([-.393,.695,.48],[-.327,.645,.485],.023,pale)
  box(-.399,.682,.369,.434,.027,.194,shade,.178,.116)
  box(-.396,.699,.371,.41,.018,.179,pale,.178,.116)
  begin(-.239,.254,.513,-.116,.37)
  box(0,0,0,.206,.32,.073,shade)
  box(0,.109,.043,.218,.087,.015,bronze)
  for(const k of [-1,1])ball(k*.079,.091,.054,.009,.009,.007,pale)
  end()
  line([[-.411,.602,.512],[-.363,.428,.52],[-.302,.393,.532]],.018,bronze)
  face(-.523,1.295,.184,.692,-.063,true)
  // Soldier seated with crossed legs, right palm open, left hand resting on the accordion.
  tunic(.548,-.339,false)
  const support=[.663,.556,.393],cross=[.564,.697,.489]
  beam([.699,.536,-.088],support,.133,bronze);ball(...support,.122,.125,.129,bronze)
  boot([.646,.134,.334],support,.204)
  beam([.392,.548,.011],cross,.149,pale,.14);ball(...cross,.113,.112,.116,bronze)
  boot([.283,.266,.52],cross,-1.05,-.27)
  for(const k of [0,.068,.107])line([[.388,.667+k*.32,.316+k],[.492,.702+k*.48,.402+k],[.584,.708,.495+k]],.009,bronze)
  // Offset, pleated bellows, fretwork, paired bass buttons.
  begin(.759,.885,.277,-.52,-.213,-.12)
  box(0,0,0,.448,.401,.198,shade)
  for(let i=0;i<18;i++){
    const u=(i-8.5)*.021
    box(u,0,0,.011,.428,.226,i%2?bronze:pale)
    box(u,.207,.103,.014,.025,.025,worn)
  }
  for(const k of [-1,1]){
    box(.241*k,0,0,.124,.437,.243,bronze)
    box(.241*k,0,.129,.112,.424,.014,shade)
    for(const l of [-1,1])box(.24*k+.05*l,0,.139,.009,.432,.014,worn)
    for(let i=0;i<8;i++){
      const y=-.176+i*.05
      for(const j of [0,1])ball(.317*k,y+j*.014,.024+j*.058,.012,.014,.013,pale)
      line([[.201*k,y,.146],[.237*k,y+.025,.149],[.278*k,y,.145]],.008,pale)
      ball(.242*k,y-.003,.148,.01,.01,.012,worn)
    }
  }
  end()
  sleeve([.802,1.056,.08],[1.024,.994,.29],[.689,1.056,.495])
  ball(.617,1.054,.497,.089,.059,.059,pale)
  for(let i=0;i<4;i++){
    const y=1.09-i*.025
    line([[.627,y,.527],[.572,y-.001,.562],[.531,y-.04,.54]],.015,pale)
  }
  beam([.648,1.094,.496],[.572,1.103,.454],.023,pale)
  sleeve([.316,1.038,-.007],[.139,.823,.109],[-.124,.858,.301])
  ball(-.169,.852,.316,.083,.034,.054,pale,.25,.17)
  for(let i=0;i<4;i++){
    const z=.278+i*.024
    line([[-.189,.843,z],[-.253,.862,z+.013],[-.301+.009*i,.89,z+.02]],.013,pale)
  }
  beam([-.132,.878,.328],[-.201,.937,.343],.021,pale)
  face(.484,1.31,-.017,-.729,.082,false)
  end()
  // Flowers left on the metal slab.
  for(let i=0;i<3;i++){
    beam([-.83,1.467,.678],[.126,1.47,.617-i*.047],.009,0x405432)
    for(let k=0;k<6;k++)part(low,.113+.03*cos(k),1.487,.632-.062*i+.024*sin(k),.035,.029,.034,0xac2218,0,0,0,painted)
  }
  for(const {g,m,items} of groups.values()){
    const inst=new T.InstancedMesh(g,m,items.length)
    const col=new T.Color()
    items.forEach(([matrix,c],i)=>{inst.setMatrixAt(i,matrix);inst.setColorAt(i,col.set(c))})
    inst.castShadow=inst.receiveShadow=true;root.add(inst)
  }
  return (time,dusk,x,z)=>{root.visible=hypot(X-x,Z-z)<162;skylight.value=dusk?.36:1}
}
