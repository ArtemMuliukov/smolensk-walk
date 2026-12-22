// The facade list follows the four edges of the OSM polygon.
const belochkaFacades=[
  {windows:[.11,.26,.41,.59,.74,.89],door:.41},
  {windows:[.22,.50,.78]},
  {windows:[.09,.23,.36,.52,.67,.80,.92],door:.36,main:true},
  {windows:[.23,.52,.80]}
]

function belochkaSign(T){
  const c=document.createElement('canvas'),g=c.getContext('2d')
  c.width=640;c.height=224
  g.fillStyle='#374d42';g.fillRect(0,0,c.width,c.height)
  g.strokeStyle='#e7d8ab';g.lineWidth=5;g.strokeRect(8,8,624,208)
  g.fillStyle='#d5a073'
  g.beginPath();g.moveTo(87,160);g.bezierCurveTo(23,151,23,61,72,48)
  g.bezierCurveTo(119,36,132,90,104,121);g.bezierCurveTo(81,104,68,124,87,160);g.fill()
  g.fillStyle='#e8be85'
  g.beginPath();g.moveTo(76,176);g.quadraticCurveTo(82,149,100,133);g.lineTo(114,104)
  g.lineTo(122,113);g.lineTo(133,103);g.lineTo(136,122);g.lineTo(153,139)
  g.lineTo(134,145);g.lineTo(137,157);g.lineTo(163,176);g.closePath();g.fill()
  g.fillStyle='#374d42';g.beginPath();g.arc(132,132,3,0,Math.PI*2);g.fill()
  g.fillStyle='#fff0cd';g.textAlign='center';g.textBaseline='middle'
  g.font='bold 43px Arial';g.fillText('Детский сад № 66',394,73,428)
  g.font='bold 74px Georgia';g.fillText('«Белочка»',394,150,428)
  const map=new T.CanvasTexture(c)
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
  return new T.MeshLambertMaterial({vertexColors:true,map})
}

function belochkaElevation(e,config,reverse,sign){
  const {L,h,box,face,point,panel,soil,foundation,sash,glass}=e
  const ivory=0xe6d7bd,shade=0x9a7e65,stone=0x776a5d,iron=0x494d4a
  const green=0x4a6154,doorGlass=0x52636c
  const along=t=>L*(reverse?1-t:t)
  const rail=(y,height,depth,color)=>box(L/2,y,depth*.23,L+.018,height,depth,color)
  const plinth=.68
  const n=Math.ceil(L/1.5)
  for(let i=0;i<n;i++){
    const a=L*i/n,b=L*(i+1)/n,ya=Math.min(plinth,soil(a,.035)-.34),yb=Math.min(plinth,soil(b,.035)-.34)
    if(ya===plinth&&yb===plinth)continue
    face(foundation,[point(a,ya,.035),point(b,yb,.035),point(b,plinth,.035),point(a,plinth,.035)],
      [a/3,ya/3,b/3,yb/3,b/3,plinth/3,a/3,plinth/3],stone)
  }
  rail(plinth,.105,.15,shade)
  rail(h-.24,.13,.24,shade)
  rail(h-.105,.18,.39,ivory)
  rail(h+.016,.080,.44,iron)

  function windowAt(u,bottom,width,height,index){
    const y=bottom+height/2
    box(u,y,.037,width+.12,height+.14,.094,shade,true)
    panel(sash,glass,index,u,bottom,.089,width,height)
    box(u,bottom-.063,.12,width+.27,.12,.25,ivory)
    box(u,bottom+height+.07,.084,width+.17,.13,.15,ivory,true)
    for(const side of [-1,1])box(u+side*(width/2+.033),y,.08,.066,height,.11,ivory,true)
  }
  for(const [i,t] of config.windows.entries()){
    const u=along(t),large=L>20&&i%3===0,w=large?1.90:L>20?1.45:1.55,index=(i%4)*4+(large?0:1+i%3)
    if(t!==config.door)windowAt(u,Math.max(1.13,soil(u,.12)+.43),w,1.70,index)
    windowAt(u,4.27,w,1.82,(index+8)%16)
  }
  if(config.main){
    // The shallow hipped roof rises by pitch times the distance to its eaves.
    for(const [t,inset] of [[.22,4.0],[.47,5.1],[.64,5.8],[.72,6.1]]){
      const u=along(t),y=h+.49*Math.min(u,L-u,inset,14-inset)
      box(u,y+.19,-inset,.34,.52,.36,shade)
      box(u,y+.47,-inset,.43,.075,.46,iron)
    }
  }
  if(config.door===undefined)return
  const u=along(config.door),w=config.main?1.72:1.23,sweep=w/2+.18
  const heights=v=>[-sweep,0,sweep].map(offset=>soil(u+offset,v))
  const y=Math.max(...heights(0),...heights(.52))+.16
  box(u,y+1.14,.074,w+.20,2.28,.17,ivory)
  box(u,y+1.08,.177,w,2.16,.045,green)
  box(u,y+1.63,.207,w-.19,.76,.024,doorGlass)
  if(config.main)box(u,y+1.084,.228,.045,2.18,.047,ivory)
  box(u+w*.23,y+.96,.246,.045,.18,.075,iron)
  const canopy=y+2.35,depth=config.main?1.03:.62
  box(u,canopy,depth*.46,w+.55,.145,depth,iron)
  if(config.main)panel(sign,{cols:1,rows:1},0,u,canopy+.13,.088,2.38,.83)

  function tread(near,far,top){
    const bottom=Math.min(...heights(near),...heights(far),top)-.13
    box(u,(top+bottom)/2,(near+far)/2,2*sweep,top-bottom,far-near,stone)
  }
  tread(-.025,.50,y)
  const toe=Math.min(...heights(.50),...heights(.79))
  if(y-toe>.16)tread(.499,.79,Math.max(y-.145,toe+.04))
}

export function belochka(T,scene,data,tex,obstacles,kit,level){
  const b=data.buildings.find(b=>String(b.id)==='78357361')
  if(!b||b.poly.length!==belochkaFacades.length)return
  const sign=belochkaSign(T)
  b.color='#cdb299'
  b.style='plaster'
  b.roof='hipped'
  b.roofTint=0x79716a
  b.elevation=e=>{
    const closest=a=>b.poly.findIndex(p=>Math.hypot(a[0]-p[0],a[1]-p[1])<.025)
    const i=closest(e.p),j=closest(e.q)
    if(i<0||j<0)return false
    const forward=j===(i+1)%b.poly.length
    belochkaElevation(e,belochkaFacades[forward?i:j],!forward,sign)
    return true
  }
}
