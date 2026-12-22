import {elevation} from 'elevation'

// OSM building, street edge in district.json, centre from the original first
// vertex (m), width, fascia and awning. Door positions and colours approximate.
const fronts=[
  // Дзержинского, 2А, 4
  ['78357399',2,21,6.6,'АФИНЫ','#493341'],
  ['99005841',2,6,5.1,'OZON','#165bea'],
  // 5, 6, 7, 9
  ['78357407',0,8,6.5,'CRAFTOMAN','#282626',true],
  ['78357407',0,16,6.8,'✚  ДИНАСТИЯ','#16795b'],
  ['99005831',8,5,7.6,'ГОРОД СОЛНЦА','#a04a17'],
  ['78357431',0,34,6.2,'МАРКО','#852d28'],
  ['78357369',6,4.7,5.7,'COFFEE LIKE','#242426',true],
  // 16, https://www.smoladmin.ru/o-smolenske/turizm/obekty-obschestvennogo-pitaniya/kafe/semejnoe-kafe-domino/
  ['237967459',3,6.9,9.6,'ПИЦЦА  •  ДОМИНО','#aa2924',true]
]

export function dzerShops(T,scene,data,tex,obstacles,kit,level){
  const canvas=document.createElement('canvas')
  canvas.width=1024
  canvas.height=128*fronts.length
  const g=canvas.getContext('2d')
  g.textAlign='center'
  g.textBaseline='middle'
  fronts.forEach(([,,,,title,color],i)=>{
    g.fillStyle=color
    g.fillRect(0,i*128,1024,128)
    g.fillStyle='#fffae8'
    g.font='bold 86px Arial'
    g.fillText(title,512,i*128+67,940)
  })
  const map=new T.CanvasTexture(canvas)
  map.colorSpace=T.SRGBColorSpace
  const signs=new T.MeshLambertMaterial({map,vertexColors:true})
  const grid={cols:1,rows:fronts.length}
  for(const b of data.buildings){
    const shops=fronts.filter(([id])=>id===b.id)
    if(!shops.length)continue
    const previous=b.elevation
    b.elevation=context=>{
      const {p,q,L,h,box,panel,soil,address}=context
      const start=b.poly[shops[0][1]],end=b.poly[(shops[0][1]+1)%b.poly.length]
      if(!(p===start&&q===end||p===end&&q===start))return previous?.(context)??false
      const {shop,strip,windowAt,base}=elevation(context)
      base(.46)
      strip(h-.17,.22,.29)
      strip(h-.41,.09,.18)
      const spans=[]
      let top=3.25
      for(const row of shops){
        const [,,offset,w,,color,awning]=row
        const u=p===start?offset:L-offset
        const ground=soil(u,.2),head=ground+2.42
        spans.push([u,w])
        top=Math.max(top,head+.83)
        const tint=parseInt(color.slice(1),16)
        const door=1.36,side=(w-door)/2
        shop(u,door,0,head,true)
        for(const s of [-1,1]){
          const x=u+s*(door+side)/2
          shop(x,side-.16,awning?0:1,head,false,0,soil(x)+.36)
          if(awning){
            const n=Math.ceil(side/.38)
            for(let i=0;i<n;i++){
              const a=x+side*((i+.5)/n-.5)
              const cloth=i%2?0xffedcd:tint
              box(a,head-.04,.43,side/n,.072,.85,cloth)
              box(a,head-.14,.83,side/n,.18,.065,cloth)
            }
          }
        }
        box(u,head+.39,.119,w,.68,.22,tint)
        panel(signs,grid,fronts.indexOf(row),u,head+.09,.234,Math.min(w-.14,6.15),.6)
      }
      strip(top+.06,.14,.245)
      const count=Math.floor(L/3.34)
      const floor=(h-top)/2
      for(let i=0;i<count;i++){
        const x=L*(i+.5)/count
        for(let j=0;j<2;j++)windowAt(x,top+(j+.21)*floor,1.51,floor*.52)
        if(spans.every(([u,w])=>Math.abs(x-u)>w/2+1.04)){
          const sill=soil(x)+.79
          if(top-sill>1.3)windowAt(x,sill,1.48,Math.min(1.76,top-sill-.35))
        }
      }
      address(.74,soil(.74)+2.53,.22)
      return true
    }
  }
}
