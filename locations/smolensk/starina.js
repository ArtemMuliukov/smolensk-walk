// Museum on Tenishevoy, 7. Seven bays face the tramway. The low entrance
// wing projects beyond the rectangular part of the survey footprint.
export function starina(T,scene,data,tex,obstacles,kit,level){
  const b=data.buildings.find(o=>o.id==='1596077')
  if(!b)return
  b.custom='starina';b.h=12.4
  const {sin,cos,hypot,atan2,PI}=Math
  const [A,B,E,F]=b.poly
  const batch=new Map(),base=level(...F)+.09
  const brick=new T.MeshStandardMaterial({map:tex('red_brick_03_Diffuse.jpg'),normalMap:tex('red_brick_03_nor_gl.jpg',false),
    color:0xffcb99,roughness:.92,normalScale:new T.Vector2(.47,.47),side:T.DoubleSide})
  const roof=new T.MeshStandardMaterial({color:0xb25733,side:T.DoubleSide,roughness:.69,metalness:.1,vertexColors:true})
  const ivory=0xf5ebcf,lintel=0xc68a55,red=0x9a4f30,sand=0xdaa869,iron=0x412f23,lead=0x77412c
  const glass=new T.MeshPhongMaterial({color:0x514539,side:T.DoubleSide,shininess:41,specular:0x8e8d81})
  glass.onBeforeCompile=s=>{
    s.uniforms.starinaSky={value:tex('day.jpg')}
    s.fragmentShader='uniform sampler2D starinaSky;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
      vec3 r=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
      vec2 uvSky=vec2(atan(r.z,r.x)*.15915494+.5,asin(clamp(r.y,-1.,1.))*.31830989+.5);
      float roofline=.12+.03*sin(r.x*12.+r.z*15.);
      vec3 refl=mix(vec3(.086,.048,.036),texture2D(starinaSky,uvSky,3.).rgb,smoothstep(roofline,roofline+.01,r.y));
      outgoingLight+=refl*.47;
      #include <opaque_fragment>`)
  }
  function face(mat,p,w=1,h=1){
    if(!batch.has(mat))batch.set(mat,{v:[],uv:[]})
    const {v,uv}=batch.get(mat)
    for(const i of p.length===4?[0,1,2,0,2,3]:[0,1,2]){
      v.push(...p[i]);uv.push(i===1||i===2?w:0,i>1?h:0)
    }
  }
  const at=([x,z],y)=>[x,y+base-level(x,z),z]
  function frame([x,z],[X,Z]){
    const a=atan2(Z-z,X-x),c=cos(a),s=sin(a),L=hypot(X-x,Z-z)
    const pt=(u,v)=>[x+c*u-s*v,z+s*u+c*v]
    const p=(u,y,v)=>at(pt(u,v),y)
    const box=(u,y,v,w,h,d,color,roll=0)=>kit.part('rigidBox',...p(u,y,v),w,h,d,color,a,0,roll)
    const line=(u,y,X,Y,v,t,d,col)=>box((u+X)/2,(y+Y)/2,v,hypot(X-u,Y-y)+.005,t,d,col,atan2(Y-y,X-u))
    function wall(mat,u,y,v,w,h,tile=false){
      face(mat,[p(u-w/2,y,v),p(u+w/2,y,v),p(u+w/2,y+h,v),p(u-w/2,y+h,v)],tile?w/2.2:1,tile?h/2.2:1)
    }
    return {p,pt,box,line,wall,L}
  }
  const front=frame(F,E),{p,pt,box,line,wall,L}=front
  function pane(f,x,top,rich){
    const {line,box,wall,p}=f,y=top?6.78:2.24,h=top?2.45:1.877,r=.876,Y=y+h
    wall(glass,x,y,.048,2*r,h)
    for(const k of [-1,1]){
      box(x+k*r,y+h/2,.081,.082,h,.11,ivory)
      box(x+k*(r+.185),y+h/2,.113,.269,h,.267,lintel)
      for(let j=0;j<h/.117;j++)box(x+k*(r+.188),y+j*.117,.25,.27,.012,.014,red)
    }
    box(x,y-.071,.141,2*r+.596,.177,.29,lintel)
    box(x,y+.031,.109,2*r+.09,.07,.092,ivory)
    box(x,Y,.11,2*r,.076,.067,ivory)
    if(top){
      for(let j=0;j<20;j++){
        const t=j*PI/20,u=(j+1)*PI/20
        const segment=(R,v,w,d,c)=>line(x+R*cos(t),Y+R*sin(t),x+R*cos(u),Y+R*sin(u),v,w,d,c)
        face(glass,[p(x,Y,.048),p(x+r*cos(t),Y+r*sin(t),.048),p(x+r*cos(u),Y+r*sin(u),.048)])
        segment(r,.099,.098,.156,ivory)
        segment(r+.131,.081,.171,.172,red)
        segment(.689,.135,.034,.04,ivory)
      }
      box(x,y+(h+r)/2,.135,.077,h+r,.079,ivory)
      for(let k=1;k<3;k++)box(x,y+h*k/3,.152,2*r,.037,.048,ivory)
      for(const k of [-1,1]){
        line(x,Y+.334,x+k*.785,Y,.137,.04,.04,ivory)
        line(x+k*.32,Y+.204,x+.533*k,Y+.682,.137,.04,.04,ivory)
        for(const v of [0,.82])line(x+k*v,y,x+k*.418,y+.773,.153,.045,.045,ivory)
        if(!rich)continue
        for(let j=0;j<5;j++){
          const X=x+k*(1.058-j*.133),H=Y+.26+j*.165
          box(X,H,.179,.291,.49,.282,j%2?sand:lintel)
        }
        line(x+k*.653,Y+.89,x,Y+1.292,.188,.225,.261,lintel)
      }
    }else{
      box(x,Y+.109,.148,2*r+.61,.207,.28,lintel)
      for(let j=0;j<3;j++)box(x,Y+.241+j*.094,.099,1.81-j*.51,.097,.216,j===2?sand:lintel)
      for(let j=-4;j<=4;j++)box(x+j*.193,y+h/2,.152,.025,h,.027,0x8c8170)
      for(let j=1;j<=6;j++)box(x,y+j*h/7,.159,r*2,.021,.024,0x8c8170)
      if(rich)for(let k of [-1,1])for(let j=0;j<4;j++)line(x,y+.663+j*.203,x+k*(r-.11*j),y+1.169+j*.218,.174,.031,.03,0x89775b)
    }
  }
  const edges=[[F,E],[E,B],[B,A],[A,F]]
  const ridge=[pt(4.14,-8.05),pt(L-3.42,-8.05)]
  for(const [i,[P,Q]] of edges.entries()){
    const f=frame(P,Q),{L,box,line,p,wall}=f
    wall(brick,L/2,-.54,0,L,12.363,true)
    for(const [y,t,d,c] of [[.73,.086,.14,0x867b70],[5.49,.18,.211,red],[5.91,.123,.23,lintel],[6.077,.158,.315,red],[11.13,.185,.268,sand],[11.37,.218,.323,lintel],[11.574,.174,.412,red],[11.76,.144,.51,lead]])box(L/2,y,0,L+d,t,d,c)
    if(i===0){
      for(let j=0;j<7;j++){
        const x=(j+.5)*L/7
        pane(f,x,true,true);pane(f,x,false,true)
        for(let k=0;k<4;k++)box(x-L/14,11.021-k*.121,.126,.812-k*.193,.142,.263,lintel)
      }
      for(let j=0;j<35;j++){
        const x=(j+.5)*L/35
        for(let n=0;n<4;n++)box(x,5.327-n*.12,.083,.526-n*.115,.13,.166,red)
        for(const k of [-1,1])line(x,5.726,x+k*.26,5.534,.121,.113,.15,lintel)
      }
      for(let j=0;j<85;j++)box((j+.5)*L/85,5.879,.14,.088,.22,.141,red,.64)
    }else{
      const count=[0,4,7,4][i]
      for(let j=0;j<count;j++){
        if(i!==3||j!==0)pane(f,(j+.5)*L/count,true,false)
        if(i!==3)pane(f,(j+.5)*L/count,false,false)
      }
    }
    kit.pole(...p(.07,5.79,.21),.155,11.773,.155,0xa55333)
    for(let n=0;n<7;n++)kit.pole(...p(.07,.39+1.711*n,.21),.188,.058,.188,lead)
    const end=at(ridge[i<2?1:0],15.164)
    face(roof,[at(P,11.81),at(Q,11.81),end,...(i%2===0?[at(ridge[i===0?0:1],15.164)]:[])])
  }
  for(let i=0;i<38;i++)kit.beam(p(L*i/37,11.823,0),p(4.14+(L-7.56)*i/37,15.177,-8.05),.042,lead)
  for(const x of [5.06,14.18]){
    for(let j=0;j<4;j++)box(x,15.79+j*.114,-6.8,1.051,.105,1.106,j%2?red:lintel)
    for(let k of [-1,1])wall(brick,x,13.55,-6.8+k*.459,.916,2.411,true)
    box(x,14.83,-6.8,.89,2.41,.84,red)
  }
  box(L/2,12.786,-2.61,2.971,1.463,2.94,lead)
  for(let j=0;j<10;j++)box(L/2,12.132+j*.132,-1.099,2.707,.064,.091,red)
  for(const k of [-1,1])line(L/2,14.49,L/2+k*1.715,13.396,-2.728,.182,3.737,0xb85b34)
  box(L/2,13.182,-1.004,.145,2.17,.169,red)
  // The projecting, single-storey gallery and its tiled portal.
  const m=-2.445,w=4.89,d=15.92
  wall(brick,m,-.33,0,w,6.664,true)
  face(brick,[p(-w,6.334,0),p(0,6.334,0),p(m,8.429,0)],2.18,1.01)
  const side=frame(pt(-w,-d),pt(-w,0))
  side.wall(brick,d/2,-.43,0,d,6.79,true)
  frame(pt(0,-d),pt(-w,-d)).wall(brick,w/2,-.34,0,w,6.69,true)
  for(let j=0;j<4;j++){
    const x=(j+.5)*d/4
    side.wall(glass,x,1.73,.08,2.385,2.692)
    for(let i=-2;i<=2;i++)side.box(x+i*.58,3.069,.156,.085,2.70,.127,ivory)
    for(const y of [1.73,2.488,3.524,4.417])side.box(x,y,.147,2.445,.072,.089,ivory)
    for(const k of [-1,1])for(const y of [1.73,3.524])side.line(x,y,x+k*1.16,y+.73,.156,.073,.086,ivory)
    side.box(x,1.59,.138,2.63,.19,.276,lintel)
  }
  for(const k of [-1,1]){
    const u=m+k*2.568
    face(roof,[p(u,6.319,.2),p(u,6.319,-d),p(m,8.559,-d),p(m,8.559,.2)])
    for(let j=0;j<18;j++)kit.beam(p(u,6.337,-j*d/17),p(m,8.572,-j*d/17),.041,lead)
    for(let j=0;j<4;j++)line(m,8.523-j*.135,u,6.312-j*.135,.17,.128,.31-j*.035,[lead,red,lintel,red][j])
  }
  // Original drawing of the kiln-fired name panel, with paired flowering pots.
  function plaque(u,y,v,width,height,draw){
    const cv=document.createElement('canvas')
    cv.width=768;cv.height=Math.round(768*height/width)
    const g=cv.getContext('2d')
    draw(g,cv.height)
    const map=new T.CanvasTexture(cv);map.anisotropy=4;map.colorSpace=T.SRGBColorSpace
    wall(new T.MeshLambertMaterial({map,side:T.DoubleSide,alphaTest:.32}),u,y,v,width,height)
  }
  plaque(m,2.778,.102,3.156,3.69,(g,H)=>{
    g.beginPath();g.moveTo(384,4);g.bezierCurveTo(263,220,-178,362,157,H-11)
    g.quadraticCurveTo(384,H-143,611,H-11);g.bezierCurveTo(946,362,505,220,384,4)
    g.fillStyle='#d2a35c';g.fill();g.strokeStyle='#4b2917';g.lineWidth=24;g.stroke();g.clip()
    for(let j=0;j<16;j++)for(let k=0;k<14;k++){
      g.fillStyle=['#8136211d','#fffbd025','#39522819'][(k*j+3*j+k)%3];g.fillRect(k*57,j*57,56,56)
    }
    for(const s of [-1,1]){
      g.save();g.translate(384,0);g.scale(s,1)
      g.fillStyle='#784527';g.beginPath();g.moveTo(115,684);g.lineTo(229,684);g.lineTo(206,842);g.lineTo(146,842);g.fill()
      g.strokeStyle='#304d37';g.lineWidth=12;g.beginPath();g.moveTo(166,703);g.bezierCurveTo(318,528,388,280,0,165);g.stroke()
      for(let i=0;i<16;i++){
        const a=i*.141,x=269*sin(a)+31,y=172+29*i
        g.beginPath();g.ellipse(x,y,28,13,a+.49,0,2*PI)
        g.fillStyle=i%2?'#687a48':'#285244';g.fill();g.lineWidth=4;g.stroke()
      }
      g.restore()
    }
    g.textAlign='center';g.textBaseline='middle'
    for(const [str,y,size,max] of [['МУЗЕЙ',259,61,243],['Русская',387,133,481],['Старина',526,138,507],['1905',649,87,218]]){
      g.font='bold '+size+'px Georgia';g.lineWidth=14;g.strokeStyle='#392719';g.strokeText(str,384,y,max)
      g.fillStyle='#e3b457';g.fillText(str,384,y,max)
    }
  })
  for(const [u,y,W,H,title] of [[m-1.785,2.845,.441,.251,'7'],[m+1.751,2.728,.824,.557,'МУЗЕЙ']]){
    plaque(u,y,.154,W,H,(g,t)=>{
      g.fillStyle=title==='7'?'#24315a':'#eadbbe';g.fillRect(0,0,768,t)
      g.fillStyle=title==='7'?'white':'#542e1b';g.textAlign='center';g.font='bold '+(title==='7'?362:101)+'px Georgia'
      g.fillText(title,384,t*.55+60)
      if(title!=='7'){g.font='bold 62px Georgia';g.fillText('РУССКАЯ СТАРИНА',384,t*.88)}
    })
  }
  for(let j=-7;j<=7;j++)box(m+j*.14,1.235,.118,.139,2.583,.211,[0x753715,0x843d18,0x743010][(j+9)%3])
  for(let i=0;i<22;i++){
    const t=i*PI/22,U=m+1.15*cos(t),Y=2.458+.71*sin(t)
    const k=(i+1)*PI/22,V=m+1.15*cos(k),Z=2.458+.71*sin(k)
    line(U,Y,V,Z,.203,.248,.433,i%2?lintel:0xaa6745)
    box((U+V)/2,(Y+Z)/4+1.188,.109,Math.abs(V-U)+.007,(Y+Z)/2-2.37,.167,0x743618)
  }
  for(const k of [-1,1]){
    box(m+k*1.173,1.19,.175,.277,2.546,.382,lintel)
    for(let i=0;i<24;i++)box(m+k*1.174,i*.108,.372,.282,.012,.015,red)
    for(const y of [.35,1.263,2.14]){
      box(m+k*.568,y,.259,.798,.088,.062,iron)
      for(let j=1;j<=3;j++)box(m+k*(.099+j*.269),y,.264,.141,.136,.072,iron,.785)
    }
  }
  box(m,1.161,.23,.053,2.32,.031,iron)
  box(m,2.87,.349,.458,.101,.242,ivory)
  // Border of the planted area beside the entrance. Leave the pavement open.
  box(-6.62,.128,-6.225,3.374,.283,12.403,0x41412d)
  for(let i=0;i<12;i++)box(-8.345,.157,-.532-i*1.031,.221,.393,1.019,0x938271)
  box(-6.621,.159,.033,3.65,.399,.254,0x938271)
  const tree=pt(-6.53,-3.38)
  data.sites.push([...tree,11.2,17591]);obstacles.push([...tree,.323])
  for(let j=0;j<8;j++)for(const v of [-.04,-d])obstacles.push([...pt(-.291-j*.611,v),.302])
  for(let j=0;j<25;j++)obstacles.push([...pt(-w,-.32-j*.629),.308])
  for(const [mat,{v,uv}] of batch){
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    if(mat===roof)g.setAttribute('color',new T.Float32BufferAttribute(new Float32Array(v.length).fill(1),3))
    g.computeVertexNormals()
    const mesh=new T.Mesh(g,mat);mesh.castShadow=mesh.receiveShadow=true;scene.add(mesh)
  }
}
