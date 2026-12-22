import {elevation} from 'elevation'

const stone=0x9a8f84, pale=0xffeed1, iron=0x3e4140
const plans={
  99066476:{h:14.5,levels:4,color:'#c58b4f',roof:'flat',front:1,edges:{1:[9,'modern'],6:[1,'glass'],7:[1,'glass'],8:[1,'glass'],9:[1,'glass'],10:[1,'glass'],11:[1,'glass'],12:[1,'glass'],15:[5,'modern']}},
  99005826:{h:15.5,levels:4,color:'#dca278',front:10,edges:{10:[10,'shop'],0:[4,'shop'],4:[4,'shop'],5:[1,'pier'],6:[1,'pier'],7:[1,'pier'],8:[1,'pier'],9:[1,'pier']}},
  1600016:{h:15.4,levels:4,color:'#cf8e66',front:5,edges:{5:[11,'shop'],4:[17,'shop']}},
  78357405:{h:13.9,levels:3,color:'#c8daca',front:5,edges:{5:[13,'bank'],6:[9,'bankSide'],4:[5,'bankSide']}},
  78357387:{h:11.6,levels:3,color:'#e4c4a4',front:5,edges:{5:[15,'historic'],0:[4,'historic']}},
  78357371:{h:10.1,levels:3,color:'#ddbd96',front:0,edges:{0:[6,'historic'],7:[6,'historic']}},
  239326034:{h:14.15,levels:4,color:'#e5bc7b',roof:'flat',front:2,edges:{2:[8,'hotelWing'],1:[4,'hotelWing']}},
  239326029:{h:20.55,levels:6,color:'#e5bc7b',roof:'flat',front:2,edges:{2:[7,'hotelTower'],5:[5,'hotelWing'],9:[5,'hotelWing']}},
  239326031:{h:17.2,levels:5,color:'#e5bc7b',roof:'flat',front:5,edges:{5:[12,'hotel'],19:[7,'hotelWing'],2:[4,'hotelWing']}}
}

export function avenueSouth(T,scene,data,tex,obstacles,kit,level){
  const landings=[]
  const flights=[]
  for(const [,width,points,type] of data.paths??[]){
    if(type!=='steps'||points.length!==2)continue
    const [[x,z],[X,Z]]=points
    if(x<104||x>112||z<110||z>129||Z<126||Z>141)continue
    const length=Math.hypot(X-x,Z-z),dx=(X-x)/length,dz=(Z-z)/length
    const start=level(x,z),end=level(X,Z)
    const count=Math.max(2,Math.ceil(Math.abs(end-start)/.155)),depth=length/count
    const heights=[]
    for(let i=0;i<count;i++){
      const u=(i+.5)*depth,a=x+dx*u,b=z+dz*u
      const lo=level(a-dx*depth/2,b-dz*depth/2),hi=level(a+dx*depth/2,b+dz*depth/2)
      const top=Math.max(lo,hi)+.045
      const thickness=top-Math.min(lo,hi)+.19
      kit.part('rigidBox',a,top-level(a,b)-thickness/2,b,depth+.003,thickness,width,0x948e84,Math.atan2(dz,dx))
      heights.push(top)
    }
    flights.push({x,z,dx,dz,width,length,depth,heights})
  }
  let walkHeightInstalled=false
  let signs
  function sign(c,i,u,y,w,h){
    if(!signs){
      const cv=document.createElement('canvas')
      cv.width=512;cv.height=512
      const g=cv.getContext('2d')
      g.textAlign='center';g.textBaseline='middle'
      const labels=['ХЛЕБНАЯ МАНУФАКТУРА','ПЕРВЫЙ ТОРГОВЫЙ ДОМ','1952','АРБИТРАЖНЫЙ СУД','CHILLI']
      labels.forEach((text,j)=>{
        g.fillStyle=['#a85332','#69402e','#b17454','#6c5744','#922f24'][j]
        g.fillRect(0,j*64,512,64)
        g.fillStyle='#ffedcd'
        g.font=`bold ${j===2?50:34}px ${j===2?'Georgia':'Arial'}`
        g.fillText(text,256,j*64+32,484)
      })
      const map=new T.CanvasTexture(cv)
      map.colorSpace=T.SRGBColorSpace
      signs=new T.MeshLambertMaterial({map,emissiveMap:map,emissive:0x282624,vertexColors:true})
    }
    c.box(u,y+h/2,.132,w+.08,h+.07,.11,0x704835)
    c.panel(signs,{cols:1,rows:8},i,u,y,.19,w,h)
  }
  function entrance(c,u,w,rise=.34,depth=.88,v=0,tint=iron){
    const {box,strip,soil,panel,sash,glass}=c
    const samples=[soil(u)]
    for(const k of [-1,0,1]){
      const [x,y,z]=c.point(u+k*(w+.47)/2,0,v+depth)
      samples.push(level(x,z)-y)
    }
    const bottom=Math.max(...samples)
    const y=bottom+rise
    const n=Math.max(1,Math.ceil(rise/.18)),tread=depth/n
    panel(sash,glass,58,u,y,v+.075,w,2.38)
    for(const k of [-1,1])box(u+k*(w/2+.065),y+1.19,v+.097,.14,2.52,.155,tint)
    strip(y+2.42,.13,.215,tint,u,w+.24,v)
    for(let i=0;i<n;i++){
      const top=y-i*rise/n
      const stepDepth=Math.max(.31,top-Math.min(...samples)+.19)
      box(u,top-stepDepth/2,v+(i+.5)*tread,w+.47,stepDepth,tread+.008,stone)
      strip(top-.02,.04,.06,0xb7aa9a,u,w+.47,v+(i+1)*tread-.041)
    }
    if(!walkHeightInstalled){
      const previous=data.walkHeight
      data.walkHeight=(x,z)=>{
        for(const [X,Y,Z,dx,dz,half,d,h] of landings){
          const a=(x-X)*dx+(z-Z)*dz, b=(z-Z)*dx-(x-X)*dz
          if(Math.abs(a)<=half&&b>=0&&b<=d)return Math.max(level(x,z),Y-h*b/d)
        }
        for(const f of flights){
          const a=(x-f.x)*f.dx+(z-f.z)*f.dz,b=(z-f.z)*f.dx-(x-f.x)*f.dz
          if(a>=0&&a<f.length&&Math.abs(b)<=f.width/2)return Math.max(level(x,z),f.heights[Math.floor(a/f.depth)])
        }
        return previous?.(x,z)
      }
      walkHeightInstalled=true
    }
    const [X,Y,Z]=c.point(u,y,v)
    landings.push([X,Y,Z,c.dx,c.dz,(w+.47)/2,depth,rise])
    return y
  }

  for(const b of data.buildings){
    const plan=plans[b.id]
    if(!plan)continue
    const {h,levels,color,roof,front,edges}=plan
    const poly=b.poly
    const edgeKey=(p,q)=>poly.findIndex((a,i)=>a===q&&poly[(i+1)%poly.length]===p||a===p&&poly[(i+1)%poly.length]===q)
    Object.assign(b,{h,levels,color,style:'plaster',roofTint:0x626461})
    if(roof)b.roof=roof
    if(!b.shop||b.id==='239326031')b.shop=[poly[(front+1)%poly.length],poly[front],0]
    const banks=b.id==='78357405', hotel=b.num==='30/11'
    b.elevation=context=>{
      const key=edgeKey(context.p,context.q)
      const spec=edges[key]
      if(!spec)return false
      const c=elevation(context)
      const {L,mid,box,strip,wall,roofing,soil,point,face,foundation,windowAt:win,pilaster:pil,arch,balcony,base,shop}=c
      const [n,kind]=spec
      const bay=L/n
      const row=fn=>{for(let i=0;i<n;i++)fn((i+.5)*bay,i)}
      const facade=hotel?0xe5bc7b:banks?0xc0d1bf:0xe3b98e
      const plinth=banks?0x7d8479:0x8c8074
      const cornice=hotel?0xffe6bc:pale
      const main=key===front
      const width=Math.min(1.48,bay*.59)

      const panels=Math.ceil(L/4)
      for(let j=0;j<panels;j++){
        const a=j*L/panels,z=(j+1)*L/panels,low=Math.min(soil(a),soil((a+z)/2),soil(z))-.43
        const top=Math.max(.19,soil(a)+.21,soil(z)+.21)
        face(foundation,[point(a,low,.039),point(z,low,.039),point(z,top,.039),point(a,top,.039)],
          [a/3,low/3,z/3,low/3,z/3,top/3,a/3,top/3],plinth)
      }

      if(kind==='glass'||kind==='pier'){
        wall(mid,-.72,L,.9,.025,plinth)
        for(let i=0;i<levels;i++){
          const y=.42+i*(h-.55)/levels
          if(kind==='glass'){
            wall(mid,y,L-.035,(h-.66)/levels,.028,0x354b57,roofing)
            c.panel(c.sash,c.glass,16,mid,y+.08,.042,L-.08,(h-1.11)/levels)
            strip(y+.02,.11,.08,0xa89876)
            box(.04,y+(h-.66)/levels/2,.055,.076,(h-.66)/levels,.105,0x6c6556)
          }else if(L>1.17){
            win(mid,y+.42,L*.49,1.92,1,0,pale,17)
          }
        }
        strip(h-.19,.18,.17,cornice)
        return true
      }

      base(kind==='modern'?.27:.64,plinth)
      if(kind==='modern'){
        wall(mid,-.23,L,3.98,.026,0xc79962)
        for(const y of [3.77,7.23,10.64,h-.56])strip(y,.16,.17,0xead6b0)
        row((u,i)=>{
          for(const y of [4.23,7.66,11.06])win(u,y,bay*.68,2.34,0,.03,0xc9ac83,17+i%3*4)
          if(i===2&&main)entrance(c,u,1.55,.27,.68)
          else shop(u,bay*.82,0,3.36,false,.025,Math.max(.35,soil(u)+.24))
        })
      }else if(banks){
        wall(mid,-.38,L,4.2,.025,0xd7d8c6)
        for(let i=1;i<8;i++)strip(i*.46,.038,.06,0x9ea591)
        for(const y of [4.03,4.28,h-.73])strip(y,.19,.28,cornice)
        row((u,i)=>{
          if(main&&i===Math.floor(n/2)){
            const y=entrance(c,u,2.15,.66,1.52,0,0x494740)
            arch(u,y+2.47,1.11,.58,.11,cornice,.17)
            strip(y+3.18,.22,.52,cornice,u,2.83)
          }else win(u,Math.max(.63,soil(u)+.68),width,2.21,1,.04,cornice,17)
          win(u,5.25,width,2.36,1,.047,cornice,6)
          win(u,9.21,width,2.29,1,.047,cornice,6)
          if(main&&i>1&&i<n-1)pil(u-bay*.5,4.35,h-5.15,.48,false,.085,cornice)
        })
      }else if(hotel){
        const tower=kind==='hotelTower',portico=kind==='hotel'
        strip(3.88,.22,.32,cornice)
        strip(h-.65,.24,.25,cornice)
        wall(mid,-.43,L,4.19,.027,0xe3d0aa)
        row((u,i)=>{
          const central=i>=n*.25&&i<n*.75
          if((tower||portico)&&i===Math.floor(n/2)){
            const y=entrance(c,u,2.55,tower?.56:.4,tower?1.23:.86)
            arch(u,y+2.44,1.28,.72,.10,cornice,.19)
          }else if(portico&&i===n-3){
            const y=entrance(c,u,1.58,.27,.68)
            sign(c,4,u,y+2.55,2.51,.49)
          }else if(portico||tower)win(u,Math.max(.47,soil(u)+.55),width,2.01,3,.04,cornice,18)
          else win(u,Math.max(.51,soil(u)+.53),width,2.22,1,.04,cornice,18)
          for(let floor=1;floor<levels;floor++){
            const y=4.64+(floor-1)*(h-4.83)/(levels-1)
            win(u,y,width,floor===1?2.19:2.08,floor===1&&portico?3:1,.03,cornice,6+i%3*4)
          }
          if((portico||tower)&&central){
            const x=u-bay*.49, y=4.23, tall=h-y-(tower?4.7:1.04)
            box(x,y+tall/2,.29,.45,tall,.45,cornice)
            for(let k=0;k<4;k++)box(x+(k-1.5)*.084,y+tall/2,.548,.032,tall-.4,.044,0xf6e6c6,true)
            for(const a of [y+.12,y+tall-.23,y+tall-.08])strip(a,.15,.68,cornice,x,.69)
          }
        })
        if(portico||tower){
          const w=L*.56, y=tower?h-4.66:h-1.08
          strip(y,.29,.58,cornice,mid,w)
          strip(y+.31,.21,.53,cornice,mid,w)
          strip(y+.54,.31,.43,0xeacb96,mid,w)
        }
        if(tower)sign(c,3,mid,3.55,5.06,.53)
      }else{
        const stores=kind==='shop'
        const trading=b.id==='1600016'
        const top=stores?4.26:3.58
        wall(mid,-.38,L,top+.32,.021,stores?0xc3a395:0xd9c2a8)
        strip(top,.21,.22,cornice)
        if(stores)for(let y=.83;y<top;y+=.49)strip(y,.048,.075,0xa98877)
        if(trading){
          for(let y=4.72;y<11.15;y+=.56)strip(y,.034,.057,0xb77b5d)
          strip(11.25,.17,.22,cornice)
        }
        row((u,i)=>{
          if((!trading||main)&&(i===Math.floor(n/2)||(stores&&n>8&&i===n-3))){
            entrance(c,u,Math.min(1.76,bay*.62),stores?.32:.27,stores?.9:.7)
          }else if(stores&&(!trading||main))shop(u,bay*.73,1,3.38,false,.07,Math.min(1.3,Math.max(.53,soil(u)+.43)))
          else win(u,Math.max(.56,soil(u)+.56),width,1.99,1,.027,cornice,17)
          if(trading&&!main&&soil(u)<-1.42)win(u,soil(u)+.4,width*.86,Math.min(1.4,-soil(u)-.56),1,.059,0xbba18d,17)
          for(let floor=1;floor<levels;floor++){
            const y=top+.57+(floor-1)*(h-top-.68)/(levels-1)
            win(u,y,width,stores?2.11:2.05,floor===1?2:1,0,cornice,8+i%4*4)
            if(stores&&!trading&&floor===1&&n>=7&&[1,n-2].includes(i))balcony(u,y-.037,bay*.69,.04,iron)
            if(trading&&floor<3&&i%4===0)for(const k of [-1,1])box(u+k*(width/2+.24),y+1.06,.109,.13,2.1,.13,0xa96d4d,true)
          }
          if(!stores&&(i===0||i===n-1))pil(u+(i===0?-1:1)*bay*.33,.7,h-1.01,.36,false,.035,cornice)
        })
        if(main&&stores)sign(c,trading?1:0,mid,3.56,6.45,.52)
        if(main&&trading)sign(c,2,1.18,9.33,1.16,.68)
        if(!stores)strip(h-1.02,.16,.24,facade)
      }
      if(main&&L>8)context.address(L-.78,Math.min(topOfPlinth(kind),soil(L-.78)+2.82),.19)
      return true
    }
  }
}

function topOfPlinth(kind){
  return kind==='historic'?2.96:3.6
}
