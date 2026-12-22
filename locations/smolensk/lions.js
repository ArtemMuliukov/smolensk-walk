import stag from 'location/stag'
import lion from 'location/lion'

// Bronze geometry is generated offline by tools/bronze.py. Keep transforms
// rigid: only the centre of each plinth samples the ground elevation.
export function lions(T,scene,kit,tex,data,obstacles){
  const {stag:[x,z],lions,tablet:[tx,tz]}=data.sculpture
  const {sin,cos,PI}=Math
  const sky={value:tex('day.jpg')},intensity={value:1}
  const bronze=new T.MeshStandardMaterial({vertexColors:true,metalness:.49,roughness:.42})
  bronze.onBeforeCompile=s=>{
    s.uniforms.parkSky=sky;s.uniforms.parkLight=intensity
    s.fragmentShader='uniform sampler2D parkSky; uniform float parkLight;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
      vec3 rd=inverseTransformDirection(reflect(normalize(vViewPosition)*-1.,normal),viewMatrix);
      vec2 uvPark=vec2(atan(rd.z,rd.x)*.15915494+.5,asin(clamp(rd.y,-1.,1.))*.31830989+.5);
      float rim=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.);
      vec3 skyColor=texture2D(parkSky,uvPark,5.).rgb;
      float branches=sin(rd.x*18.+rd.z*15.)*.12+sin(rd.z*27.-rd.x*21.)*.08;
      vec3 reflected=mix(vec3(.105,.077,.055),skyColor,smoothstep(.04,.64,rd.y+branches));
      outgoingLight+=reflected*parkLight*(.14+rim*.23); outgoingLight+=vec3(.023,.026,.031)*parkLight*pow(max(0.,dot(normal,normalize(vec3(-.6,.68,.45)))),2.);
      #include <opaque_fragment>`)
  }
  const parse=str=>Uint8Array.from(atob(str),ch=>ch.charCodeAt(0)).buffer
  function casting([vertices,indices],deer){
    const g=new T.BufferGeometry(),p=Float32Array.from(new Int16Array(parse(vertices)),x=>x/8000)
    const col=new Float32Array(p.length),base=new T.Color(deer?0x55514a:0x624f41)
    const green=new T.Color(0x415656),rubbed=new T.Color(0x94714a),c=new T.Color()
    for(let i=0;i<p.length;i+=3){
      const a=p[i],b=p[i+1],d=p[i+2]
      const noise=sin(a*39+d*15)*sin(b*28-a*5)+.39*sin(d*131+b*91)*cos(a*161)+.3*cos(b*259-d*167)
      const patina=.26+.23*sin(a*7+b*9)*sin(d*11+b*3)+.09*noise
      const gloss=deer?(d< -1.32&&b<2.39?.54:b>2.55?.19:0):(b<.095?.41:b>.51?.11:.015)
      c.copy(base).lerp(green,patina).lerp(rubbed,gloss).multiplyScalar(.98+.059*noise+.074*sin(b*14+a*3))
      c.toArray(col,i)
    }
    g.setAttribute('position',new T.BufferAttribute(p,3))
    g.setAttribute('color',new T.BufferAttribute(col,3))
    g.setIndex(new T.BufferAttribute(new Uint16Array(parse(indices)),1))
    g.computeVertexNormals()
    return g
  }
  const stone=new T.MeshStandardMaterial({map:tex('concrete_wall_004_Diffuse.jpg'),normalMap:tex('concrete_wall_004_nor_gl.jpg',false),normalScale:new T.Vector2(.29,.29),roughness:.88})
  const castBase=new T.MeshStandardMaterial({color:0x57534a,metalness:.24,roughness:.59})
  const cvAO=document.createElement('canvas');cvAO.width=cvAO.height=96
  const ao=cvAO.getContext('2d'),fade=ao.createRadialGradient(48,48,0,48,48,48)
  fade.addColorStop(0,'rgba(12,9,7,.82)');fade.addColorStop(.58,'rgba(14,11,8,.52)');fade.addColorStop(1,'rgba(14,12,10,0)')
  ao.fillStyle=fade;ao.fillRect(0,0,96,96)
  const occlusion=new T.MeshBasicMaterial({map:new T.CanvasTexture(cvAO),transparent:true,depthWrite:false})
  const granite=new T.MeshStandardMaterial({map:tex('concrete_pavement_Diffuse.jpg'),roughness:.84})
  const objects=[]
  function group(x,z,rot){
    const obj=new T.Group()
    obj.userData.rigid=true;obj.position.set(x,0,z);obj.rotation.y=-rot
    scene.add(obj);objects.push(obj)
    function add(g,u,y,v,mat){
      const m=new T.Mesh(g,mat);m.position.set(u,y,v);m.castShadow=m.receiveShadow=true;obj.add(m);return m
    }
    function block(u,y,v,w,t,d,mat=stone){
      const g=new T.BoxGeometry(w,t,d)
      const uv=g.attributes.uv
      for(let j=0;j<uv.count;j++){
        const side=j>>2
        uv.setXY(j,uv.getX(j)*(side<2?d:w)*.63+u,uv.getY(j)*(side===2||side===3?d:t)*.63+y)
      }
      return add(g,u,y,v,mat)
    }
    function shade(u,y,v,w,d){
      const m=add(new T.PlaneGeometry(w,d),u,y,v,occlusion)
      m.rotation.x=-PI/2;m.castShadow=false
    }
    return {add,block,shade}
  }
  const deer=group(x,z,0)
  deer.block(0,.058,0,.99,.156,2.565)
  deer.block(0,.149,0,.948,.034,2.53,granite)
  deer.block(0,.189,0,.788,.056,2.312,castBase)
  deer.add(casting(stag,true),0,.211,0,bronze)
  for(const s of [-1,1]){
    deer.shade(s*.178,.219,-.72+s*.02,.286,.413)
    deer.shade(s*.188,.219,.71-s*.143,.296,.448)
  }
  const info=group(tx,tz,0)
  info.block(0,.312,0,.83,.681,.199)
  info.block(0,.348,-.119,.637,.427,.054,castBase)
  const cv=document.createElement('canvas');cv.width=704;cv.height=432
  const ctx=cv.getContext('2d')
  ctx.fillStyle='#363733';ctx.fillRect(0,0,704,432);ctx.strokeStyle='#a89d7d';ctx.lineWidth=7;ctx.strokeRect(12,12,680,408)
  ctx.textAlign='center';ctx.fillStyle='#cec2a6'
  for(const [text,y,size] of [['С К У Л Ь П Т У Р А',93,34],['О Л Е Н Ь',188,76],['Рихард Фризе',283,54],['1 9 1 0',367,41]]){
    ctx.font='bold '+size+'px Georgia';ctx.fillText(text,352,y)
  }
  const map=new T.CanvasTexture(cv);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
  info.add(new T.PlaneGeometry(.609,.396),0,.348,-.147,new T.MeshLambertMaterial({map})).rotation.y=PI
  const mesh=casting(lion,false)
  for(const [X,Z,angle] of lions){
    const cat=group(X,Z,angle)
    const root=objects.at(-1)
    root.scale.set(.86,.95,.86)
    cat.block(0,.116,0,.914,.262,1.368,castBase)
    for(let row=0;row<2;row++)for(let k=0;k<4;k++)for(let j=0;j<3;j++)
      cat.block((j-1)*.317,.059+row*.131,(k-1.5)*.352,.309,.123,.344,stone)
    cat.block(0,.268,0,.965,.042,1.418,granite)
    cat.block(0,.293,0,.784,.025,1.307,granite)
    const m=cat.add(mesh,0,.301,0,bronze)
    m.scale.set(X>x?-.94:.94,.956,.91)
    cat.shade(0,.307,-.023,.715,1.32)
    for(const s of [-1,1]){
      cat.shade(s*.196,.308,-.463,.271,.328)
      cat.shade(s*.157,.308,.304,.262,.638)
    }
  }
  // Slatted garden benches on wrought iron supports beyond the court.
  for(const [X,Z,angle] of [[-156,-210.95,0],[-151.6,-210.95,0],[-146.7,-210.95,0],[-141.6,-216,-PI/2],[-159.56,-216,PI/2]]){
    const c=cos(angle),s=sin(angle),iron=0x25312d
    const B=(u,y,v,w,t,d,col,rx=0)=>kit.box(X+c*u-s*v,y,Z+s*u+c*v,w,t,d,col,angle,rx)
    for(let i=0;i<5;i++){
      B(0,.455,-.215+.108*i,2.59,.055,.098,0x355e45)
      B(0,.551+i*.087,.222+i*.018,2.59,.079,.049,0x406d4d,.19)
    }
    for(const k of [-1,1]){
      B(k*.978,.669,.26,.061,.581,.067,iron,.19)
      B(k*.978,.405,0,.067,.082,.56,iron)
      for(const v of [-.205,.204])B(k*.978,.217,v,.067,.453,.062,iron,-v)
    }
    for(const k of [-1,0,1])obstacles.push([X+k*c*.95,Z+k*s*.95,.362])
  }
  for(const b of data.buildings){
    if(b.id==='99014120'){b.style='plaster';b.color='#ffe2a2';b.h=12.4}
    if(b.id==='239326025'){b.style='plaster';b.color='#ffdf98';b.h=10.4}
    if(b.id==='239326024'){b.style='plaster';b.color='#ffecb9';b.h=13.7}
    if(b.id==='534785512'){b.style='plaster';b.color='#ffe4a0';b.h=12.4}
  }
  return (dusk,px,pz)=>{
    sky.value=tex(dusk?'dusk.jpg':'day.jpg');intensity.value=dusk?.56:1
    for(const obj of objects)obj.visible=Math.hypot(px-obj.position.x,pz-obj.position.z)<130
  }
}

