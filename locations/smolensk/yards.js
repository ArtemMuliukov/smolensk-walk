// Footprint edge indexes in district.json. Each edge starts at the listed vertex.
// Entrances are counted from the left in the renderer's outward-facing frame.
const courtyardEdges = {
  '78357454': {1: ['sand', 21, [3, 10, 17]]},                 // Gagarina Blvd 10
  '78357363': {5: ['ochre', 8, [2, 6]], 7: ['ochre', 0]},     // Tenishevoy 4A
  '78357367': {2: ['red', 14, [3, 10]]},                     // Tenishevoy 6
  '78357403': {5: ['ochre', 11, [2, 8]], 7: ['ochre', 3, [1]]}, // Tenishevoy 6A
  '78357438': {2: ['silicate', 20, [3, 9, 15]]},             // Tenishevoy 8
  '237393602': {3: ['silicate', 15, [3, 7, 11]]},             // Kozlova 3
  '237393614': {4: ['red', 0], 5: ['red', 9, [2, 6]]},        // Kozlova 5
  '237393618': {0: ['ochre', 7, [3]], 1: ['ochre', 0]},       // Konyonkova 6
  '237393604': {0: ['silicate', 6, [2]]},                    // Kozlova 3A
  '78357396': {1: ['sand', 4, [1]], 2: ['sand', 7, [2, 5]]},  // Gagarina Ave 6A
  '78357379': {2: ['red', 9, [2, 6]]},                       // Smirnova Lane 3/4
}

const finishes = {
  sand:     {wall: 0xcbb99d, plinth: 0x7f7d71, repair: 0xaea797, door: 0x474f48, pipe: 0x695f50, slab: 0x989287},
  ochre:    {wall: 0xc4a983, plinth: 0x7e6a58, repair: 0xb9a68c, door: 0x594e40, pipe: 0x716757, slab: 0x877f71},
  red:      {wall: 0xac7962, plinth: 0x76665f, repair: 0xa57d6a, door: 0x4b3b36, pipe: 0x63554a, slab: 0x8b7b70},
  silicate: {wall: 0xcec6b4, plinth: 0x87877e, repair: 0xb6b0a1, door: 0x526061, pipe: 0x6d6c61, slab: 0x939089},
}

const samePoint = (a,b) => Math.hypot(a[0]-b[0],a[1]-b[1]) < .02
const sameEdge = (p,q,a,b) => samePoint(p,a)&&samePoint(q,b) || samePoint(p,b)&&samePoint(q,a)

function yardWall(c, spec, level, masonry) {
  const {b,L,h,box,point,panel,face,soil,roofing,plaster,foundation,sash,glass}=c
  const [finish,bays,entryBays=[]]=spec
  const {wall,plinth,repair,door,pipe,slab}=finishes[finish]
  const roof=0x5d5c56, iron=0x424440, frame=0xd4cdc0
  const floors=Math.max(1,Math.min(Math.floor(h/2.45),Math.round(b.levels)||Math.round(h/3.3)))
  const storey=h/floors
  function sheet(mat,u,v,d,start,end,scale,tint) {
    face(mat,[point(u,start[0],d),point(v,start[1],d),point(v,end[1],d),point(u,end[0],d)],
      [u/scale,start[0]/scale,v/scale,start[1]/scale,v/scale,end[1]/scale,u/scale,end[0]/scale],tint)
  }
  function utility(x,y,width,height,depth) {
    box(x,y,.06+depth/2,width,height,depth,iron,true)
    box(x,y,.075+depth,width-.08,height-.085,.027,0xaaa79a,true)
    for(let i=1;i<=5;i++)box(x,y+(i/6-.5)*height,.097+depth,width-.16,.026,.018,0x555650,true)
  }
  const elevationMat=finish==='red'||finish==='silicate'?masonry:plaster
  const sill=u=>Math.min(h-.42,soil(u)+.58)
  const margin=.045
  const span=bays?(L-1.38)/bays:0
  // Both panels follow the surveyed wall. The exposed concrete follows local grade.
  sheet(elevationMat,margin,L-margin,.025,[-.17,-.17],[h-.13,h-.13],elevationMat===plaster?4.7:2.9,wall)
  for(let n=0,N=Math.ceil(L/3);n<N;n++){
    const u=margin+(L-2*margin)*n/N,v=margin+(L-2*margin)*(n+1)/N
    const a=soil(u),z=soil(v)
    sheet(foundation,u,v,.052,[a-.32,z-.32],[sill(u),sill(v)],3,plinth)
  }
  box(L/2,h-.113,.052,L+.025,.154,.192,roof)
  for(const x of L>16?[.49,L-.49]:[.49]){
    const y=soil(x)+.28
    box(x,(h+y)/2,.155,.095,h-y,.1,pipe)
    box(x,y,.22,.11,.14,.245,pipe)
    for(let z=y+.61;z<h-.18;z+=2.9)box(x,z,.146,.15,.046,.16,iron,true)
  }
  // A shallow service run and junction box sit between storeys, clear of the entries.
  const lineY=storey+.08
  if(L>9){
    const wire=finish==='red'?0x756453:0x93806a
    let start=.8
    for(const j of entryBays){
      const u=.69+(j+.5)*span,clearance=Math.min(span*.46,1.27)
      const end=u-clearance
      box((start+end)/2,lineY,.108,end-start,.049,.054,wire)
      start=u+clearance
    }
    box((start+L-.8)/2,lineY,.108,L-.8-start,.049,.054,wire)
    const x=L-.93
    box(x,lineY-.28,.12,.2,.4,.113,pipe,true)
    box(x,lineY-.28,.187,.153,.351,.026,slab,true)
  }
  if(bays===0){
    const width=Math.min(2.85,L*.32),x=L*.63,y=Math.max(.15,soil(x)+.58)
    sheet(plaster,x-width/2,x+width/2,.077,[y,y],[y+1.6,y+1.6],4.7,repair)
    utility(x,y+1.01,.67,.53,.105)
    utility(L*.37,Math.min(h-1.2,storey*1.61),.38,.29,.089)
    box(x+.46,lineY-.52,.129,.054,1.08,.059,pipe,true)
    return
  }
  const ground=(u,v)=>{const [x,baseY,z]=point(u,0,v);return level(x,z)-baseY}
  for(let j=0;j<bays;j++){
    const u=.69+(j+.5)*span,entry=entryBays.includes(j)
    const width=Math.min(1.38,span*.52),half=width/2
    const landing=entry?Math.max(ground(u,.38),ground(u-half,.35),ground(u+half,.35))+.11:0
    const doorH=2.14,top=landing+doorH
    for(let n=entry?1:0;n<floors;n++){
      const stair=entry&&n>0
      const w=Math.min(span*.62,stair?.91:1.55)
      const y=Math.max(n*storey+(stair?.42:.86),stair&&n===1?top+.48:0)
      const t=Math.min(storey-(y-n*storey)-.24,stair?1.54:1.43)
      if(t<.35||y+t<soil(u)+.76)continue
      const color=stair?0xb3ada0:(j+n*3)%11===2?0xa29380:frame
      box(u,y+t/2,.049,w+.17,t+.16,.084,repair)
      box(u,y+t/2,.091,w+.088,t+.079,.042,color)
      panel(sash,glass,4*((j*7+n*3)%12)+(stair?3:1),u,y,.118,w,t)
      box(u,y-.072,.116,w+.24,.091,.245,slab)
      if(stair)box(u,y+t*.48,.133,w,.065,.037,color,true)
      if(n===0&&j%6===1){
        for(let k=-2;k<=2;k++)box(u+k*w*.17,y+t/2,.19,.028,t+.12,.033,iron,true)
        box(u,y+t*.32,.19,w+.045,.032,.031,iron,true)
      }
    }
    if(!entry)continue
    // Let a door cut out the base visibly even where the ground rises across the wall.
    box(u,landing+doorH/2,.066,width+.22,doorH+.11,.132,repair)
    box(u,landing+doorH/2,.143,width,doorH,.07,door)
    box(u,landing+.14,.186,width-.09,.21,.023,iron,true)
    box(u+half*.7,landing+1.03,.22,.037,.19,.076,0xa7a093,true)
    const intercom=u-half-.25
    box(intercom,landing+1.36,.129,.146,.248,.085,0x696b65,true)
    box(intercom,landing+1.399,.178,.099,.085,.019,iron,true)
    for(let k=0;k<3;k++)box(intercom,landing+1.322-k*.026,.184,.073,.012,.017,0xaaa89b,true)
    const canopyW=Math.min(span-.32,width+.94)
    box(u,top+.221,.48,canopyW,.143,.99,slab)
    box(u,top+.304,.49,canopyW+.07,.04,1.04,roof)
    box(u,top+.218,.984,canopyW+.06,.117,.045,roof)
    for(const direction of [-1,1]){
      box(u+direction*canopyW*.42,top+.083,.421,.063,.071,.862,iron,true)
      box(u+direction*canopyW*.42,top-.003,.103,.057,.24,.079,iron,true)
    }
    box(u,top+.093,.224,.251,.061,.16,0xd7c9a2,true)
    const frontGround=Math.min(ground(u,.65),ground(u-half,.65),ground(u+half,.65))
    const first=Math.max(.16,landing-frontGround)
    box(u,landing-first/2,.31,width+.47,first,.73,slab)
    if(first>.235){
      const bottom=Math.min(ground(u,.93),ground(u-half,.93),ground(u+half,.93))
      const step=Math.max(.1,landing-.14-bottom)
      box(u,landing-.14-step/2,.727,width+.56,step,.45,slab)
    }
  }
}

export function yards(T,scene,data,tex,obstacles,kit,level) {
  const brick=new T.MeshStandardMaterial({vertexColors:true,map:tex('red_brick_03_Diffuse.jpg'),
    normalMap:tex('red_brick_03_nor_gl.jpg',false),normalScale:new T.Vector2(.29,.29),roughness:.94})
  const silicate=new T.MeshStandardMaterial({vertexColors:true,map:tex('white_bricks_Diffuse.jpg'),
    normalMap:tex('white_bricks_nor_gl.jpg',false),normalScale:new T.Vector2(.27,.27),roughness:.94})
  for(const b of data.buildings){
    const edges=courtyardEdges[b.id]
    if(!edges||b.custom)continue
    const walls=Object.entries(edges).map(([i,spec])=>[b.poly[i],b.poly[(Number(i)+1)%b.poly.length],spec])
      .filter(([a,z])=>a&&z)
    const previous=b.elevation
    b.elevation=c=>{
      if(previous?.(c))return true
      if(b.shop&&sameEdge(c.p,c.q,b.shop[0],b.shop[1]))return false
      const match=walls.find(([a,z])=>sameEdge(c.p,c.q,a,z))
      if(!match)return false
      const spec=match[2]
      yardWall(c,spec,level,spec[0]==='silicate'?silicate:brick)
      return true
    }
  }
}
