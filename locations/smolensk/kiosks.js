// Three adjacent shop=kiosk rings. Local +v faces the square, parallel
// to the corresponding edge of the curved path in front of the buildings.
export function kiosks(T,scene,data,tex,obstacles,kit,level){
  const {cos,sin,PI,hypot}=Math
  const iron=0x32383a,aluminium=0xacaead,ivory=0xd6d0be
  const panes=new T.MeshStandardMaterial({color:0x84a4ac,roughness:.19,transparent:true,opacity:.135,depthWrite:false})
  const counters=['fronts.png','commercial.png'].map(file=>{
    const map=tex(file)
    return new T.MeshLambertMaterial({map,emissiveMap:map,emissive:0x6a5946})
  })
  function paint(w,h,draw){
    const cv=document.createElement('canvas');cv.width=w;cv.height=h
    const g=cv.getContext('2d')
    g.textAlign='center';g.textBaseline='middle'
    draw(g)
    const map=new T.CanvasTexture(cv)
    map.anisotropy=8;map.colorSpace=T.SRGBColorSpace
    return new T.MeshLambertMaterial({map,emissiveMap:map,emissive:0x8e8982})
  }
  function frame(x,z,a){
    const c=cos(a),s=sin(a),h=level(x,z)
    const p=(u,v)=>[x+u*c-v*s,z+u*s+v*c]
    const group=new T.Group();group.position.set(x,0,z);group.rotation.y=-a
    group.userData.rigid=true;scene.add(group)
    function box(u,y,v,w,t,d,color,tilt=0,mat){
      const [X,Z]=p(u,v)
      kit.part('rigidBox',X,h+y-level(X,Z),Z,w,t,d,color,a,tilt,0,mat)
    }
    function panel(u,y,v,w,t,mat,uv,angle=0){
      const g=new T.PlaneGeometry(w,t)
      if(uv){
        const [l,b,r,top]=uv
        g.setAttribute('uv',new T.Float32BufferAttribute([l,top,r,top,l,b,r,b],2))
      }
      const m=new T.Mesh(g,mat)
      m.rotation.y=angle;m.position.set(u,y,v)
      m.receiveShadow=true;group.add(m)
    }
    return {box,panel,p}
  }
  const papers=paint(768,512,g=>{
    const colors=['#1b577d','#9f271e','#3d5b38','#212731','#bd8a38','#642f38']
    g.fillStyle='#192425';g.fillRect(0,0,768,512)
    for(let i=0;i<6;i++)for(let j=0;j<3;j++){
      const col=colors[(i+2*j)%6]
      const x=i*128+3,y=j*170+5
      g.fillStyle=['#e2ddc7','#dbd4c8','#c0c5bf'][(i+j)%3];g.fillRect(x,y,121,160)
      g.fillStyle=col;g.fillRect(x+4,y+4,113,26)
      g.fillStyle='#fff4df';g.font='bold 14px Georgia'
      g.fillText(['СМОЛЕНСК','АФИША','СПОРТ','ГОРОД','НЕДЕЛЯ','САД'][(i+3*j)%6],x+60,y+18)
      for(let k=0;k<15;k++)for(let m=0;m<3;m++){
        g.fillStyle='#5e5651';g.fillRect(x+7+m*37,y+37+k*8,23+((k+m)*5)%11,3)
      }
      g.fillStyle=col;g.fillRect(x+6+36*(i%2),y+35,71,58)
      g.fillStyle='#a49378';g.fillRect(x+11+36*(i%2),y+60,61,29)
      g.fillStyle='#d2c49b';g.fillRect(x+23+36*(i%2),y+47,17,42)
    }
  })
  const themes=[
    ['114369930','ПРЕССА',0x2d515b,'#234859'],
    ['114369916','ВЫПЕЧКА',0x764535,'#793e2a'],
    ['114369937','КОФЕ',0x3e4642,'#303f3c']
  ]
  for(const [i,[id,title,tint,bg]] of themes.entries()){
    const b=data.buildings.find(o=>o.id===id)
    if(!b||b.custom)continue
    const [l,r]=b.poly.slice().sort((a,b)=>a[1]-b[1]).slice(0,2).sort((a,b)=>a[0]-b[0])
    const a=PI+Math.atan2(r[1]-l[1],r[0]-l[0])
    const w=hypot(r[1]-l[1],r[0]-l[0])-.05,d=3.73,F=d/2
    const {box,panel}=frame(b.x,b.z,a)
    b.custom='kiosk';b.h=3.13
    const trim=i===0?0xc0cbc7:i===1?0xe6cd96:0xd9d3bb
    box(0,.01,0,w,.46,d,0x535354)
    box(0,1.56,-.11,w,2.7,d-.23,tint)
    box(0,1.44,F-.147,w-.08,2.45,.086,iron)
    box(0,.475,F-.026,w,.59,.071,tint)
    box(0,2.95,.109,w+.13,.174,d+.59,iron,.021)
    box(0,3.04,.105,w+.146,.061,d+.62,0x979b95,.021)
    for(let j=0;j<17;j++)box((j/16-.5)*(w-.07),3.082,.1,.036,.034,d+.6,0x818385,.021)
    box(0,2.714,F+.349,w+.105,.508,.098,tint)
    box(0,2.439,F+.35,w+.111,.055,.103,trim)
    box(0,2.982,F+.35,w+.112,.069,.11,aluminium)
    const fascia=paint(1024,94,g=>{
      g.fillStyle=bg;g.fillRect(0,0,1024,94)
      g.fillStyle='#f9edcf';g.font='bold 68px Georgia';g.fillText(title.split('').join(' '),512,51,838)
      for(const pos of [37,863])g.fillRect(pos,46,124,3)
    })
    panel(0,2.709,F+.403,w-.055,.462,fascia)
    for(const s of [-1,1]){
      box(s*(w/2-.078),1.53,F-.021,.153,2.71,.161,trim)
      box(s*(w/2-.082),1.51,-F+.044,.112,2.71,.113,aluminium)
      box(s*(w/2-.055),2.735,F+.178,.082,.48,.56,tint)
      const u=s*(w/4+.208),pw=w/2-.735
      const alt=s<0?.17:.64
      const uv=i===0?undefined:i===1?[alt,.799,alt+.206,.936]:[alt,.031,alt+.206,.185]
      panel(u,1.594,F-.096,pw,1.61,i===0?papers:counters[i-1],uv)
      box(u,1.59,F+.018,pw,1.56,.024,0xffffff,0,panes)
      box(u,1.592,F+.041,.055,1.62,.056,trim)
      box(u,2.074,F+.042,pw,.062,.059,trim)
      for(const h of [.755,2.415])box(u,h,F+.02,pw+.1,.098,.144,trim)
      for(const h of [.286,.67])box(u,h,F+.02,pw,.027,.039,0xa39a88)
      for(let k=0;k<14;k++)box(u+(k/13-.5)*pw,.469,F+.013,.018,.34,.029,iron)
      for(let k=0;k<11;k++)box(s*(w/2+.011),1.457,-1.7+.323*k,.025,2.52,.04,aluminium)
    }
    // Recessed service hatch, shelf, overhead roller housing and handle.
    for(const s of [-1,1])box(s*.534,1.59,F+.024,.106,1.74,.178,trim)
    panel(0,1.678,F-.089,.99,1.44,counters[1],[.438,.069,.56,.183])
    box(0,1.505,F+.034,.94,.845,.026,0xffffff,0,panes)
    box(.335,1.385,F+.084,.038,.267,.083,aluminium)
    box(0,.978,F+.144,1.28,.069,.482,aluminium)
    box(0,1.972,F+.051,1.02,.08,.096,trim)
    box(0,2.348,F+.079,1.09,.172,.163,aluminium)
    box(0,.834,F+.014,1.1,.234,.112,tint)
    box(0,1.269,-F-.012,1.01,2.12,.059,iron)
    box(0,1.268,-F-.049,.914,2.028,.051,tint)
    box(.319,1.155,-F-.101,.166,.039,.096,aluminium)
    for(let j=0;j<6;j++)box(-1.3,1.948+.066*j,-F-.03,.89,.032,.063,aluminium,.17)
    // The west end is visible from the tram platforms.
    if(i===0){
      box(w/2+.045,1.529,0,.082,1.775,2.58,trim)
      panel(w/2+.093,1.529,0,2.42,1.61,papers,undefined,PI/2)
      box(w/2+.104,1.53,0,.041,1.68,.041,tint)
    }
  }
  // Tourist terminal beside the path leading from the monument to the tram.
  const screen=paint(480,808,g=>{
    g.fillStyle='#f1e8d0';g.fillRect(0,0,480,808)
    g.fillStyle='#203f50';g.fillRect(0,0,480,152)
    g.fillStyle='#fff';g.font='bold 52px Georgia';g.fillText('СМОЛЕНСК',240,63)
    g.font='24px Arial';g.fillText('ТУРИСТИЧЕСКАЯ КАРТА',240,117)
    const path=(p,col,width)=>{
      g.beginPath();for(const [x,z] of p)g.lineTo(239+(x+32)*.49,389+(z+90)*.46)
      g.strokeStyle=col;g.lineWidth=width;g.stroke()
    }
    g.save();g.beginPath();g.rect(0,152,480,448);g.clip()
    for(const [,w,p] of data.roads)path(p,w>5?'#b9aa95':'#d7c8b3',Math.max(1,w*.43))
    for(const [,w,p] of data.roads)if(w>5)path(p,'#fffdf3',w*.26)
    for(const [x,z] of [[128,196],[-310,-330],[-240,-161],[181,338]]){
      g.beginPath();g.arc(239+(x+32)*.49,389+(z+90)*.46,10,0,2*PI)
      g.fillStyle='#ae4535';g.fill()
    }
    g.restore()
    for(const [i,name] of ['МАРШРУТЫ','АФИША'].entries()){
      g.fillStyle=i?'#ac4f38':'#25534f';g.fillRect(18,613+93*i,444,78)
      g.fillStyle='white';g.font='bold 29px Arial';g.fillText(name,240,654+93*i)
    }
  })
  const term=frame(114.24,238.57,1.04)
  term.box(0,.105,0,1.01,.237,.684,iron)
  term.box(0,1.235,0,.89,2.19,.262,0x253339)
  term.box(0,1.422,.144,.802,1.314,.034,0x161b1a)
  term.box(0,2.344,.021,.946,.072,.414,iron)
  term.box(0,.469,.145,.488,.102,.069,iron)
  term.panel(0,1.422,.173,.72,1.211,screen)
  for(const u of [-.314,0,.314])obstacles.push([...term.p(u,0),.18])
  // Tactile paving tagged at OSM node 5170740723. Keep clear of the kerb.
  const stop=data.stops.find(([,x,z])=>hypot(x-118.84,z-289.15)<.6)
  if(stop){
    const [,x,z,a]=stop,c=cos(a),s=sin(a)
    for(let i=-5;i<=5;i++){
      const X=x+i*.39*c-4.82*s,Z=z+i*.39*s+4.82*c
      kit.box(X,.014,Z,.381,.021,.404,0xb9954a,a)
      for(let j=-2;j<=2;j++)kit.box(X+.071*j*c,.029,Z+.071*j*s,.03,.016,.354,0xe1b957,a)
    }
  }
}
