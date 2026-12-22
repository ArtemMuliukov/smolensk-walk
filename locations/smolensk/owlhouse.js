// Edges are in the order of the OSM polygon, starting at its northwest corner.
// Window centres are expressed as fractions of their edge.
const owlElevations=[
  {windows:[.18,.39,.61,.82],vents:[[.44,3.8],[.45,8.9],[.74,9.3]]}, {windows:[.18,.40,.62,.84]},
  {windows:[.48]}, {windows:[.10,.23,.36,.50,.64,.77,.90],door:.50,main:true,
    vents:[[.35,5.3],[.54,1.8],[.65,7.8],[.72,7.8],[.77,3.1],[.85,5.1]]},
  {windows:[.52]}, {windows:[.16,.38,.62,.84]},
  {windows:[.17,.39,.61,.83],vents:[[.53,7.8],[.68,10.8]]}, {windows:[.17,.39,.61,.83]},
  {windows:[.46]}, {windows:[.11,.25,.39,.54,.69,.83],door:.54},
  {windows:[.53]}, {windows:[.17,.39,.61,.83]}
]

function owlPlaque(T){
  const canvas=document.createElement('canvas'),g=canvas.getContext('2d')
  canvas.width=768;canvas.height=224
  g.fillStyle='#efe5cf';g.fillRect(0,0,768,224)
  g.strokeStyle='#6d6354';g.lineWidth=7;g.strokeRect(7,7,754,210)
  g.fillStyle='#6a5540'
  g.beginPath();g.moveTo(45,50);g.lineTo(72,66);g.quadraticCurveTo(102,56,131,66)
  g.lineTo(157,50);g.lineTo(155,102);g.bezierCurveTo(172,178,132,185,101,186)
  g.bezierCurveTo(70,185,32,175,48,102);g.closePath();g.fill()
  for(const x of [78,124]){
    g.fillStyle='#efe5cf';g.beginPath();g.arc(x,106,20,0,2*Math.PI);g.fill()
    g.fillStyle='#544839';g.beginPath();g.arc(x,106,8,0,2*Math.PI);g.fill()
  }
  g.fillStyle='#c8914f';g.beginPath();g.moveTo(93,127);g.lineTo(109,127);g.lineTo(101,143);g.fill()
  g.fillStyle='#51473b';g.textAlign='center';g.textBaseline='middle'
  g.font='bold 61px Georgia';g.fillText('Детский сад № 48',455,77,555)
  g.font='bold 76px Georgia';g.fillText('«Совушка»',455,158,555)
  const map=new T.CanvasTexture(canvas)
  map.colorSpace=T.SRGBColorSpace
  map.anisotropy=4
  return new T.MeshLambertMaterial({vertexColors:true,map})
}

function owlFront(e,layout,reverse,plaque){
  const {box,face,foundation,L,h,panel,point,soil,sash,glass}=e
  const masonry=0xc9bb9e,light=0xe0d4bc,stone=0x8a8172,concrete=0x9a9488
  const frame=0xedece3,doorGlass=0x59666c,shadow=0x544d42,metal=0x586464
  const along=t=>(reverse?1-t:t)*L
  const strip=(y,thick,depth,col)=>box(L/2,y,depth*.23,L+.018,thick,depth,col)

  const plinth=.65
  for(let i=0,n=Math.ceil(L/1.5);i<n;i++){
    const a=L*i/n,b=L*(i+1)/n,ya=Math.min(plinth,soil(a,.035)-.34),yb=Math.min(plinth,soil(b,.035)-.34)
    if(ya===plinth&&yb===plinth)continue
    face(foundation,[point(a,ya,.035),point(b,yb,.035),point(b,plinth,.035),point(a,plinth,.035)],
      [a/3,ya/3,b/3,yb/3,b/3,plinth/3,a/3,plinth/3],stone)
  }
  strip(plinth,.095,.15,concrete)
  strip(h-.15,.23,.37,masonry)
  strip(h+.01,.12,.43,light)
  strip(h*.51,.11,.14,light)

  for(const [t,inset] of layout.vents||[]){
    box(along(t),h+.21,-inset,.34,.43,.32,concrete)
    box(along(t),h+.45,-inset,.43,.085,.38,metal)
  }

  function windowAt(u,bottom,width,height,triple){
    const centre=bottom+height/2
    box(u,centre,.034,width+.15,height+.16,.084,shadow,true)
    const variant=Math.floor(u*1.7+bottom*2)%4
    panel(sash,glass,variant*4+(triple?0:1+variant%3),u,bottom,.10,width,height)
    for(const side of [-1,1]){
      box(u+side*width/2,centre,.106,.064,height+.06,.05,frame)
      box(u,centre+side*height/2,.106,width,.062,.05,frame)
    }
    for(const split of triple?[-1/6,1/6]:[0])box(u+split*width,centre,.111,.048,height,.048,frame)
    box(u,centre+height*.235,.109,width,.052,.052,frame)
    box(u,bottom-.044,.122,width+.22,.094,.27,light,true)
  }
  for(const t of layout.windows){
    const u=along(t),width=L<7?1.38:L>22?1.94:1.75
    if(t!==layout.door)windowAt(u,Math.max(1.13,soil(u,.12)+.40),width,1.58,L>7)
    windowAt(u,4.23,width,1.62,L>7)
  }

  if(layout.door===undefined)return
  const u=along(layout.door),width=layout.main?1.85:1.42
  const grade=(v,sweep,fn)=>fn(...[-1,0,1].map(s=>soil(u+s*sweep,v)))
  const sill=Math.max(grade(.0,width/2,Math.max),grade(.46,width/2,Math.max))+.12
  box(u,sill+1.12,.071,width+.18,2.24,.15,shadow)
  box(u,sill+1.07,.151,width,2.12,.04,metal)
  box(u,sill+1.61,.177,width-.24,.77,.022,doorGlass)
  for(const s of [-1,1]){
    panel(sash,glass,17,u+s*(width-.24)*.25,sill+1.23,.192,(width-.29)/2,.755)
    for(const y of [.24,.97])box(u+s*.243*width,sill+y,.187,.39*width,.055,.033,frame)
    for(const dx of [.048,.439])box(u+s*dx*width,sill+.61,.187,.04,.77,.035,frame)
  }
  box(u,sill+1.06,.186,.06,2.12,.035,frame)
  for(const side of [-1,1])box(u+side*.12,sill+.98,.22,.031,.18,.06,light,true)

  const landingWidth=width+.40
  function step(near,far,top){
    const bottom=Math.min(grade(near,landingWidth/2,Math.min),grade(far,landingWidth/2,Math.min),top)-.12
    box(u,(top+bottom)/2,(near+far)/2,landingWidth,top-bottom,far-near,concrete)
  }
  step(-.035,.45,sill)
  const toe=Math.min(grade(.45,landingWidth/2,Math.min),grade(.75,landingWidth/2,Math.min))
  if(sill-toe>.155)step(.449,.75,Math.max(toe+.045,sill-.145))

  const canopy=sill+2.37,depth=layout.main?1.12:.72
  box(u,canopy,depth*.46,width+.62,.15,depth,metal)
  for(const side of [-1,1])box(u+side*(width*.47),canopy-.15,.19,.075,.19,.39,metal,true)
  if(layout.main)panel(plaque,{cols:1,rows:1},0,u,canopy+.16,.11,2.34,.68)
}

export function owlhouse(T,scene,data,tex,obstacles,kit,level){
  const b=data.buildings.find(b=>String(b.id)==='88865739')
  if(!b||b.poly.length!==owlElevations.length)return
  const plaque=owlPlaque(T)
  b.color='#d6c5a6'
  b.style='plaster'
  b.roof='flat'
  b.roofTint=0x747476
  b.elevation=e=>{
    const matches=(a,p)=>Math.hypot(a[0]-p[0],a[1]-p[1])<.025
    const i=b.poly.findIndex(p=>matches(e.p,p)),j=b.poly.findIndex(p=>matches(e.q,p))
    if(i<0||j<0)return false
    const forward=j===(i+1)%b.poly.length
    owlFront(e,owlElevations[forward?i:j],!forward,plaque)
    return true
  }
}
