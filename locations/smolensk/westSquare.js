import {elevation} from 'elevation'

// Square belvedere over Oktyabrskoy Revolyutsii 4, and the frame at the entrance to Klimenko garden.
export function westSquare(T,scene,data,tex,obstacles,level){
  const PI=Math.PI,{cos,sin}=Math
  const ivory=0xfffaeb,ochre=0xf5d58b,gilt=0xe6b455,dark=0x323136,red=0xc01724,stone=0xb3ada1
  const cube=new T.BoxGeometry(),cyl=new T.CylinderGeometry(1,1,1,32),orb=new T.SphereGeometry(1,14,9)
  const baseMat=new T.MeshStandardMaterial({roughness:.78}),metal=new T.MeshStandardMaterial({roughness:.38,metalness:.29})
  const template=new T.Object3D(),color=new T.Color(),groups=[]
  let root,batches
  function begin(x,z,rot){
    root=new T.Group();root.userData.rigid=true
    root.position.set(x,0,z);root.rotation.y=rot;scene.add(root)
    batches=new Map();groups.push(root)
  }
  function part(geo,x,y,z,w,h,d,c,mat=baseMat,rx=0,rz=0){
    if(!batches.has(geo))batches.set(geo,new Map())
    const m=batches.get(geo)
    if(!m.has(mat))m.set(mat,[])
    template.position.set(x,y,z);template.rotation.set(rx,0,rz)
    template.scale.set(w,h,d);template.updateMatrix();m.get(mat).push([template.matrix.clone(),c])
  }
  const box=(...a)=>part(cube,...a)
  function finish(){
    for(const [geo,ms] of batches)for(const [mat,rows] of ms){
      const o=new T.InstancedMesh(geo,mat,rows.length)
      rows.forEach(([m,c],i)=>{o.setMatrixAt(i,m);o.setColorAt(i,color.set(c))})
      o.receiveShadow=o.castShadow=true;root.add(o)
    }
  }
  function mesh(geo,mat,x,y,z,ry=0){
    const o=new T.Mesh(geo,mat);o.position.set(x,y,z);o.rotation.y=ry
    o.castShadow=o.receiveShadow=true;root.add(o);return o
  }
  function extrude(shape,d,mat,x,y,z,ry=0){
    return mesh(new T.ExtrudeGeometry(shape,{depth:d,bevelEnabled:false,curveSegments:18}),mat,x,y,z,ry)
  }
  for(const b of data.buildings){
    const corner=b.id==='237967362',east=b.id==='237967363',south=b.id==='237967416'
    if(!corner&&!east&&!south)continue
    Object.assign(b,{levels:corner?6:5,h:corner?22.85:18.8,roof:corner?'flat':'hipped',style:'plaster',color:'#ffe398',roofTint:0x575654})
    b.elevation=c=>{
      const {dx,dz,L,mid:m,h,base,strip,box,arch,windowAt:win,pilaster,soil,address,wall}=elevation(c)
      if(!corner&&!(east&&dz<-.95&&L>55||south&&dx>.97&&L>30))return false
      base(.63,0x897d6d)
      strip(4.09,.21,.23)
      for(let j=0;j<8;j++)strip(.79+j*.407,.037,.03,0xb2996a)
      const n=corner?2:east?15:9,a=corner?2.45:(L-1.6)/n
      const center=i=>m+(i-(n-1)/2)*a
      for(let j=0;j<n;j++){
        const x=center(j)
        const decorated=corner||j===Math.floor(n/2)
        const entry=!corner&&(j===2||j===n-3)
        if(entry){
          const y=soil(x)
          win(x,y+.153,1.71,2.77-y,2,0,ivory,57)
          box(x,y+.07,.396,2.329,.15,.827,stone)
        }else win(x,.94,1.574,2.105,1)
        for(let l=1;l<b.levels;l++){
          const y=4.94+3.46*(l-1), ornate=decorated&&(l===2||l===3)
          win(x,y,1.342,l===5?1.46:1.824,ornate?1:0)
          if(ornate){
            for(const k of [-1,1]){
              const q=x+k*1.022
              pilaster(q,y-.093,2.257,.346)
              strip(y+.897,.956,.259,0xe3dbc0,q,.242)
            }
            strip(y-.13,.208,.352,ivory,x,2.78)
            if(l===3){
              arch(x,y+2.061,1.076,.889,.143,ivory,.153,0xdbbc80)
              arch(x,y+2.061,.902,.736,.184,ivory,.061,0)
              for(let k=0;k<8;k++)box(x+.113*cos(k*PI/4),y+2.399+.113*sin(k*PI/4),.266,.106,.114,.087,ivory,true,k*PI/4)
            }else{
              for(const k of [-1,1])arch(x,y+2.518,.287,.287*k,.135,ivory,.086,0)
            }
          }
        }
      }
      if(!corner){
        for(let i=0;i<=n;i++)if(i<2||i>n-2||Math.abs(i-n/2)===1.5){
          pilaster(Math.min(L-.508,Math.max(.5,center(i)-a*.5)),4.27,13.826,.715)
        }
        for(let x=.17;x<L;x+=.43)box(x,h-.616,.193,.203,.271,.249,ivory,true)
        address(1.055,soil(1)+2.22,.182)
      }else{
        strip(21.33,.142,.206)
        for(let x=.414;x<L;x+=.744){
          strip(21.855,.695,.083,ivory,x,.633)
          strip(21.855,.546,.116,0xd7bd88,x,.503)
          box(x,21.855,.142,.237,.237,.097,ivory,true,PI/4)
        }
      }
      return true
    }
  }
  const tower=data.buildings.find(o=>o.id==='237967362')
  begin(tower.x,tower.z,.016)
  const goldWall=new T.MeshStandardMaterial({color:ochre,side:T.DoubleSide})
  const whiteWall=new T.MeshStandardMaterial({color:ivory,side:T.DoubleSide})
  function slab(y,w,t,c){box(0,y,0,w,t,w,c)}
  slab(22.787,9.755,.163,stone);slab(22.943,9.471,.178,ivory);slab(23.091,9.046,.137,ochre)
  // Open on all four sides. The free surfaces above the openings are actual arch spandrels.
  const spandrel=new T.Shape()
  spandrel.moveTo(-1.392,0);spandrel.lineTo(-1.11,0)
  spandrel.absarc(0,0,1.11,PI,0,true)
  spandrel.lineTo(1.392,0);spandrel.lineTo(1.392,1.36);spandrel.lineTo(-1.392,1.36);spandrel.closePath()
  const trim=new T.Shape()
  trim.absarc(0,0,1.245,0,PI,false);trim.absarc(0,0,1.103,PI,0,true);trim.closePath()
  slab(27.904,8.198,.113,0x907456)
  const shaft=new T.CylinderGeometry(.203,.257,3.575,16)
  for(let i=0;i<4;i++){
    const a=PI*i/2
    const point=(u,v)=>[cos(a)*u+sin(a)*v,-sin(a)*u+cos(a)*v]
    function beam(u,y,v,w,t,d,c){
      const [x,z]=point(u,v);box(x,y,z,i%2?d:w,t,i%2?w:d,c)
    }
    for(let j=-1;j<=1;j++){
      const u=j*2.78,[x,z]=point(u,3.869),[X,Z]=point(u,4.369)
      extrude(spandrel,.485,goldWall,x,26.67,z,a)
      extrude(trim,.081,whiteWall,X,26.67,Z,a)
      for(const k of [-1,1])beam(u+k*1.25,24.916,4.095,.302,3.574,.483,ochre)
      beam(u,23.996,4.053,2.48,.117,.274,ivory)
      for(let k=-4;k<=4;k++){
        const [px,pz]=point(u+k*.237,4.058)
        part(cyl,px,23.551,pz,.047,.802,.047,ivory)
        part(orb,px,23.59,pz,.095,.193,.095,ivory)
      }
    }
    for(let j=0;j<3;j++){
      const u=2.78*j-4.17,[x,z]=point(u,4.218)
      part(shaft,x,24.924,z,1,1,1,ivory)
      for(const [y,r,h] of [[23.248,.327,.258],[23.43,.284,.127],[26.389,.283,.115],[26.591,.357,.226]])part(cyl,x,y,z,r,h,r,ivory)
      const [tx,tz]=point(u,4.17)
      box(tx,29.027,tz,.442,.42,.442,ivory)
      part(orb,tx,29.392,tz,.225,.292,.225,ivory)
      part(cyl,tx,29.719,tz,.08,.314,.08,ivory)
    }
    for(let k=-9;k<=9;k++)beam(k*.452,27.965,4.485,.165,.257,.244,ivory)
  }
  for(const [y,w,h,c] of [[28.044,9.24,.174,ivory],[28.201,9.608,.134,stone],[28.389,9.334,.273,ivory],[28.585,9.965,.167,ivory],[28.752,9.883,.127,0x7d7770]])slab(y,w,h,c)
  finish()
  // Hero City arch. Centre line follows the east-west walk through Klimenko garden.
  const X=-400.5,Z=-281.41
  begin(X,Z,PI/2-.019)
  const enamel=new T.MeshStandardMaterial({color:0x9d1821,roughness:.36,metalness:.18})
  const edging=new T.MeshStandardMaterial({color:0xaaa79f,metalness:.21,roughness:.46})
  const brass=new T.MeshStandardMaterial({color:0xfdd078,metalness:.41,roughness:.31,side:T.DoubleSide})
  const plum=0x822031,slate=0x393435
  // The text on the original fine-print dedication is not legible in the available photographs.
  function plaque(x,y,w,h,rows){
    const c=document.createElement('canvas');c.width=640;c.height=512
    const g=c.getContext('2d');g.fillStyle='#322e2d';g.fillRect(0,0,640,512)
    g.lineWidth=6;g.strokeStyle='#83725a';g.strokeRect(12,12,616,488)
    g.fillStyle='#ddc38d';g.textAlign='center';g.textBaseline='middle'
    rows.forEach((s,i)=>{g.font='bold '+(i===0?59:45)+'px Georgia';g.fillText(s,320,(i+.5)*512/rows.length,571)})
    const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
    const mat=new T.MeshLambertMaterial({map})
    box(x,y,.278,w,h,.143,slate)
    mesh(new T.PlaneGeometry(w,h),mat,x,y,.356)
    for(const a of [-1,1])for(const b of [-1,1])part(orb,x+a*w*.452,y+b*h*.409,.362,.019,.019,.012,gilt,metal)
  }
  function disk(x,y,z,r,d,c){part(cyl,x,y,z,r,d,r,c,metal,PI/2)}
  function star(x,y,z,r,mat,roll=0){
    const ps=[],uv=[]
    for(let i=0;i<10;i++){
      const pt=j=>{const a=j*PI/5+roll,t=j%2===0?r:r*.449;return [sin(a)*t,cos(a)*t,j%2===0?.025:0]}
      ps.push(0,0,r*.286,...pt(i+1),...pt(i));uv.push(0,0,0,0,0,0)
    }
    const geo=new T.BufferGeometry()
    geo.setAttribute('position',new T.Float32BufferAttribute(ps,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    geo.computeVertexNormals();mesh(geo,mat,x,y,z)
  }
  function order(x,y){
    disk(x,y,.329,.698,.133,0xad8147)
    disk(x,y,.408,.596,.07,0xf8d587)
    disk(x,y,.461,.508,.059,0x596068)
    // Silhouette in profile and raised coat collar.
    function relief(path,c,d){
      const shape=new T.Shape(path.map(([u,v])=>new T.Vector2(u,v)))
      extrude(shape,.037,new T.MeshStandardMaterial({color:c,roughness:.52,metalness:.31}),x,y,d)
    }
    relief([[-.391,-.291],[-.263,-.181],[-.177,-.133],[-.127,.006],[.163,-.001],[.218,-.141],[.344,-.202],[.387,-.291],[.204,-.437],[-.083,-.472]],0xadb3ab,.506)
    relief([[-.104,-.132],[-.156,-.099],[-.259,-.117],[-.236,-.06],[-.251,-.036],[-.232,.013],[-.318,.038],[-.247,.142],[-.246,.239],[-.183,.322],[-.058,.363],[.081,.352],[.181,.277],[.217,.164],[.209,.067],[.146,-.052],[.168,-.135],[.053,-.24]],0xe4ddc9,.556)
    relief([[-.243,-.081],[-.139,-.055],[-.092,-.088],[-.058,-.15],[-.172,-.221],[-.24,-.187]],0xc8beaa,.614)
    relief([[-.052,.128],[.111,.227],[.194,.164],[.131,-.011],[.073,-.064],[.063,.06]],0xb3af9f,.603)
    disk(x-.163,y+.123,.62,.021,.025,0x615748)
    part(orb,x+.019,y+.047,.617,.041,.067,.027,0xe5d6be)
    for(const s of [-1,1]){
      for(let j=0;j<20;j++){
        const a=s*(.11+j*.139),r=.61
        part(orb,x+sin(a)*r,y-cos(a)*r,.509,.058,.113,.057,j%2?0xe8c983:0xc79641,metal,0,a+s*.417)
      }
    }
    star(x-.531,y+.348,.594,.157,enamel)
    box(x+.253,y+.55,.565,.682,.209,.081,red,metal,0,.172)
    const c=document.createElement('canvas');c.width=320;c.height=104
    const g=c.getContext('2d');g.fillStyle='#bf1325';g.fillRect(0,0,320,104)
    g.fillStyle='#f8cb67';g.textAlign='center';g.font='bold 72px Georgia';g.fillText('ЛЕНИН',160,78,306)
    const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace
    mesh(new T.PlaneGeometry(.646,.193),new T.MeshLambertMaterial({map}),x+.25,y+.55,.609).rotation.z=.172
  }
  function shield(r,h,z,mat){
    const s=new T.Shape()
    s.moveTo(-r,h);s.lineTo(r,h);s.lineTo(r,-.71*h);s.lineTo(0,-h);s.lineTo(-r,-.71*h);s.closePath()
    extrude(s,.17,mat,0,5.75,z)
  }
  const W=5.697
  box(0,5.714,0,13.68,.321,.482,0x9c9b95,metal)
  shield(1.121,1.552,-.097,edging)
  for(const s of [-1,1]){
    const x=s*W
    box(x,.08,0,2.629,.34,1.14,stone)
    box(x,.276,0,2.44,.138,.93,ivory)
    for(const k of [-1,1]){
      box(x+k*1.04,3.012,0,.237,5.682,.704,ivory)
      box(x+k*.982,3.012,.351,.069,5.682,.042,0xaaa497)
    }
    box(x,5.839,0,2.394,.188,.78,ivory)
    box(x,2.979,0,1.177,5.283,.315,plum)
    for(let j=-10;j<=10;j++)box(x+j*.052,2.977,.165,.029,5.274,.036,red)
    for(let k of [-1,1])box(x+k*.582,2.988,.179,.037,5.287,.039,gilt,metal)
    order(x,4.528)
    for(let j=-3;j<=3;j++)obstacles.push([X+.019*x,Z-x+j*.355,.368])
  }
  for(const s of [-1,1]){
    shield(1.121,1.552,s>0?.062:-.232,edging)
    shield(.948,1.371,s>0?.099:-.269,enamel)
    box(0,6.392,s*.317,1.084,.815,.156,gilt,metal)
    box(0,6.395,s*.413,1.02,.661,.074,red)
    box(0,5.947,s*.328,.147,.162,.09,gilt,metal)
    star(0,5.308,s*.46,.589,brass)
  }
  const R=W,Y=3.032
  star(R,Y,.328,.728,brass,PI)
  star(R,Y,.403,.689,enamel)
  disk(R,Y,.546,.349,.112,gilt)
  disk(R,Y,.621,.293,.051,ivory)
  disk(R,Y,.666,.218,.048,0xa7171a)
  for(let i=0;i<14;i++){
    const a=i*PI/7;disk(R+.253*sin(a),Y+.253*cos(a),.679,.016,.018,0xa88444)
  }
  star(R,Y,.702,.163,brass)
  plaque(-W,1.379,1.736,.687,['СМОЛЕНСКАЯ ОБЛАСТЬ','ОРДЕН ЛЕНИНА'])
  plaque(W,1.547,1.736,1.372,['СМОЛЕНСК','ГОРОД-ГЕРОЙ','ОРДЕН ЛЕНИНА','ОРДЕН ОТЕЧЕСТВЕННОЙ','ВОЙНЫ I СТЕПЕНИ'])
  finish()
  return (dusk,x,z)=>{
    const d=Math.hypot(x-X,z-Z)
    groups[0].visible=d<499;groups[1].visible=d<325
    brass.emissive.setHex(dusk?0x664414:0x241404)
  }
}
