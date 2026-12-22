import {elevation} from 'elevation'

const academyId='98240635'
const apartmentId='98240619'
const dzerzhinskyId='78357442'
const limestone=0xded3ba
const iron=0x494b47

function gradeRange(soil,left,right,near,far){
  let low=Infinity,high=-Infinity
  const count=Math.ceil((right-left)/.24)
  for(let i=0;i<=count;i++){
    const u=left+(right-left)*i/count
    for(let j=0;j<=4;j++){
      const y=soil(u,near+(far-near)*j/4)
      low=Math.min(low,y)
      high=Math.max(high,y)
    }
  }
  return [low,high]
}

function plinth(c,tint,upper){
  const {L,soil,point,face,foundation}=c
  const count=Math.ceil(L/1.5)
  for(let i=0;i<count;i++){
    const a=L*i/count,b=L*(i+1)/count
    const [ground]=gradeRange(soil,a,b,0,.045)
    const low=ground-.45,ya=upper(soil(a)),yb=upper(soil(b))
    face(foundation,[point(a,low,.039),point(b,low,.039),point(b,yb,.039),point(a,ya,.039)],
      [a/3,low/3,b/3,low/3,b/3,yb/3,a/3,ya/3],tint)
    c.line(a,ya,b,yb,.045,.086,.083,tint)
  }
}

function entrance(c,u,w,depth,tint,landings){
  const {soil,box,panel,sash,glass}=c
  const half=w/2+.24
  const range=(a,b)=>gradeRange(soil,u-half,u+half,a,b)
  const high=range(0,depth)[1]
  const sill=high+.13
  const apron=range(depth-.12,depth)[1]
  const steps=Math.max(1,Math.ceil((sill-apron)/.155))
  const tread=depth/steps
  for(let i=0;i<steps;i++){
    const a=i*tread,b=(i+1)*tread
    const [low,g]=range(a,b)
    const top=Math.max(sill-(sill-apron)*i/steps,g+.035)
    const bottom=low-.19
    box(u,(top+bottom)/2,(a+b)/2,w+.48,top-bottom,tread+.005,0x928979)
    c.strip(top-.024,.046,.048,0xb6ab99,u,w+.49,b-.04)
    if(landings){
      const [x,y,z]=c.point(u,top,a)
      landings.push({x,y,z,dx:c.dx,dz:c.dz,half,tread})
    }
  }
  panel(sash,glass,58,u,sill,.077,w,2.31)
  for(const s of [-1,1])box(u+s*(w/2+.066),sill+1.15,.095,.15,2.38,.16,tint)
  c.strip(sill+2.35,.17,.24,tint,u,w+.28,.008)
  return sill
}

function academy(c,edge,sign){
  const {L,h,soil,box,strip,windowAt,mid}=c
  const main=edge===1,corner=edge===2
  const stone=0xa9a199,band=0xcfc3ac
  const n=main?20:corner?8:Math.max(1,Math.round(L/3.65))
  plinth(c,stone,ground=>Math.max(ground+.33,-.77))
  for(const [y,t,d,col] of [[h-.07,.14,.41,0x787c77],[h-.28,.2,.39,limestone],
    [h-.57,.31,.22,band],[h-.83,.11,.17,limestone],[3.52,.14,.23,limestone]]){
    strip(y,t,d,col)
  }
  if(L<2.8)return
  const span=(L-(main?3.3:1.55))/n
  const offset=(L-span*n)/2
  for(let i=0;i<n;i++){
    const u=offset+(i+.5)*span
    const w=Math.min(1.46,span*.52)
    const [low,high]=gradeRange(soil,u-w/2,u+w/2,0,.21)
    const door=main&&i===10
    if(door){
      const sill=entrance(c,u,Math.min(2.07,span*.68),1.08,limestone)
      const head=sill+2.69
      strip(head,.21,.65,limestone,u,span*.88)
      strip(head+.16,.12,.41,band,u,span*.92)
      sign(c,0,u,head+.35,Math.min(3.13,span*.91))
    }
    for(const y of [-3.24,.56,4.27,8.06,11.31]){
      if((door&&y<4)||high+.19>y)continue
      windowAt(u,y,w,y<0?1.26:y>10?1.92:2.17,y>3&&y<10?2:1,0,limestone,8+i%6*4)
    }
    // Rusticated ground storey and raised pilaster strips share the horizontal floor datum.
    if(main||corner){
      const pier=u-span*.47
      for(let y=-3.2;y<3.42;y+=.41){
        if(y>soil(pier)+.19)box(pier,y,.074,span*.27,.365,.129,band)
      }
      if(i%2===0&&i!==0)c.pilaster(pier,3.8,h-4.77,.27,false,.009,band)
    }
    if(low<-2.9&&high<-2.6&&!door)strip(-1.72,.1,.132,band,u,span*.81)
  }
  if(corner){
    const y=soil(mid)+2.05
    box(mid,y,.081,.66,.47,.093,0x766c61)
  }
  if(main)c.address(L-1.08,soil(L-1.08)+2.27,.20)
}

function apartment(c,edge){
  const {L,h,soil,box,strip,windowAt}=c
  const gable=edge===0||edge===2
  const stairSide=edge===1
  plinth(c,0x817c71,ground=>Math.max(-.55,ground+.4))
  strip(h-.085,.16,.245,0x74746b)
  strip(h-.26,.17,.157,0xd0c8b7)
  const n=gable?3:12
  for(let i=0;i<n;i++){
    const u=L*(i+.5)/n
    const stairs=stairSide&&(i===3||i===8)
    const w=stairs?.72:1.26
    const [,high]=gradeRange(soil,u-w/2,u+w/2,0,.27)
    if(stairs){
      const y=entrance(c,u,1.03,.82,iron)
      strip(y+2.53,.145,.75,0x8c8a80,u,1.68)
    }
    for(let f=0;f<5;f++){
      const y=1.28+f*2.83+(stairs?.85:0)
      if((stairs&&f===0)||y<high+.24)continue
      windowAt(u,y,w,stairs?1.21:1.48,0,0,0xb8b3a5,16+i%7*4)
      if(!gable&&!stairs&&f>0&&i%3===1){
        box(u,y-.27,.43,1.55,.14,.91,0x9b978a)
        box(u,y+.19,.84,1.55,.76,.045,0x787970)
        for(const s of [-1,1])box(u+s*.765,y+.19,.44,.037,.76,.8,0x787970)
      }
    }
    if(!stairs&&high<-.8)windowAt(u,high+.20,.64,.41,0,.023,0xa39b88,20)
  }
  if(edge===2)c.address(L-1.15,soil(L-1.15)+1.85,.126)
}

function dzerzhinsky(c,edge,sign,landings){
  const {L,h,soil,dx,box,strip,panel,sash,glass,windowAt}=c
  const front=edge===11
  const trim=0xe6d6bc
  const top=2.86
  plinth(c,0x86796c,ground=>Math.max(ground+.28,-.38))
  strip(top+.40,.19,.208,trim)
  strip(top+.61,.075,.143,0xbfae96)
  for(const [dy,t,d] of [[.06,.14,.29],[.25,.25,.25],[.5,.1,.152]])strip(h-dy,t,d,trim)

  const west=u=>dx>0?u:L-u
  const shops=front?[
    {x:west(11),row:1,col:0x36554c,width:6.25},
    {x:west(19.2),row:2,col:0xa73331,width:6.2}
  ]:[]
  for(const shop of shops){
    const {x,row,col,width}=shop
    const door=x+(row===1?.93:-.96)*Math.sign(dx)
    const sill=entrance(c,door,1.19,.66,col,landings)
    const header=sill+2.53
    box(x,header+.22,.125,width,.53,.108,col)
    sign(c,row,x,header-.007,width-.20)
    for(const z of [-1,1]){
      const u=x+z*(width/2-.91)
      const y=Math.max(sill+.31,soil(u,.16)+.44)
      panel(sash,glass,row===1?52:50,u,y,.075,1.64,Math.max(.8,header-y-.14))
      c.strip(y-.055,.11,.14,col,u,1.76,.04)
      for(const s of [-1,1])box(u+s*.84,(y+header)/2,.095,.075,header-y,.096,col)
    }
  }

  const n=Math.max(2,Math.round((L-.75)/3.2))
  for(let i=0;i<n;i++){
    const u=.4+(i+.5)*(L-.8)/n
    const ground=soil(u,.14)
    if(!shops.some(({x,width})=>Math.abs(x-u)<width/2+.63)){
      const sill=Math.max(.31,ground+.61)
      const windowHeight=top-sill-.38
      if(windowHeight>.72)windowAt(u,sill,1.42,windowHeight,1,.005,trim,19+i%3*4)
    }
    for(let f=0;f<4;f++){
      const y=4.01+f*2.88
      windowAt(u,y,1.42,1.78,f===0?2:1,0,trim,8+i%6*4)
      if(front&&i%4===1&&f>0&&f<3)c.balcony(u,y-.04,1.54,0,iron)
    }
  }
  if(front)c.address(west(1.38),soil(west(1.38))+2.2,.16)
}

export function uphill(T,scene,data,tex,obstacles,kit,level){
  const landings=[]
  let signage
  function sign(c,row,u,y,width){
    if(!signage){
      const canvas=document.createElement('canvas')
      canvas.width=512;canvas.height=288
      const g=canvas.getContext('2d')
      g.textAlign='center';g.textBaseline='middle'
      const labels=[['СМОЛЕНСКАЯ ГСХА','#efe2c5','#453e39',34],['ИСТОРИИ','#36554c','#fff0d6',53],
        ['КРАСНОЕ&БЕЛОЕ','#a73331','#fff6f1',48]]
      labels.forEach(([text,bg,fg,size],i)=>{
        g.fillStyle=bg;g.fillRect(0,i*96,512,96)
        g.fillStyle=fg;g.font=`bold ${size}px Arial`
        g.fillText(text,256,i*96+48,475)
      })
      const map=new T.CanvasTexture(canvas)
      map.colorSpace=T.SRGBColorSpace
      signage=new T.MeshLambertMaterial({map,vertexColors:true})
    }
    c.panel(signage,{cols:1,rows:3},row,u,y,row===0?.14:.185,width,.38)
  }
  for(const b of data.buildings){
    const institutional=b.id===academyId
    const shops=b.id===dzerzhinskyId
    if(!institutional&&!shops&&b.id!==apartmentId)continue
    const previous=b.elevation
    const poly=b.poly
    Object.assign(b,institutional?{h:14.29,levels:4,color:'#ebc5b7',style:'plaster',roof:'flat',roofTint:0x747a76}:
      shops?{h:16.05,levels:5,color:'#cfb18e',style:'plaster',roof:'flat',roofTint:0x6a6964}:
      {h:15.72,levels:5,color:'#cec4ac',style:'silicate brick',roof:'flat',roofTint:0x666a64})
    b.elevation=context=>{
      const {p,q}=context
      const edge=poly.findIndex((a,i)=>{
        const z=poly[(i+1)%poly.length]
        return (a===p&&z===q)||(a===q&&z===p)
      })
      if(edge<0)return previous?.(context)??false
      const c=elevation(context)
      if(institutional)academy(c,edge,sign)
      else if(shops)dzerzhinsky(c,edge,sign,landings)
      else apartment(c,edge)
      return true
    }
  }
  const previous=data.walkHeight
  data.walkHeight=(x,z)=>{
    for(const step of landings){
      const dx=x-step.x,dz=z-step.z
      const u=dx*step.dx+dz*step.dz,v=dz*step.dx-dx*step.dz
      if(Math.abs(u)<=step.half&&v>=0&&v<step.tread)return Math.max(level(x,z),step.y)
    }
    return previous?.(x,z)
  }
}
