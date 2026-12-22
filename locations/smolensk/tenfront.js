import {elevation} from 'elevation'

const signs=[
  ['Ляховские деликатесы','#82352a','#fff6e3','bold 92px Georgia'],
  ['РЕМОНТ ОБУВИ  •  КЛЮЧИ','#edbe38','#702624','bold 75px Arial'],
  ['ВАЙТЕЛ','#39526c','#fff6e3','bold 93px Georgia'],
  ['МАГНИТ','#b52b2e','#fff','900 106px Arial'],
  ['ГАЛАТЕЯ','#711d2d','#ffeccc','bold 77px Georgia','МЕДИКО-КОСМЕТОЛОГИЧЕСКИЙ ЦЕНТР'],
  ['СТОЛИЧКИ','#ebeee5','#343d30','bold 78px Arial','АПТЕКА']
]

function signAtlas(T){
  const canvas=document.createElement('canvas'),g=canvas.getContext('2d')
  canvas.width=1024;canvas.height=1024
  for(const [i,[name,bg,ink,font,sub]] of signs.entries()){
    const y=i*128
    g.fillStyle=bg;g.fillRect(0,y,1024,128)
    g.fillStyle=ink;g.textAlign='center';g.textBaseline='middle';g.font=font
    g.fillText(name,i===3?556:i===4?570:512,y+(sub?53:66),i===3||i===4?721:963)
    if(i===3){
      g.lineWidth=7;g.strokeStyle=ink;g.strokeRect(82,y+22,84,84)
      g.font='900 67px Arial';g.fillText('М',124,y+67)
    }
    if(i===4){
      g.lineWidth=4;g.strokeStyle=ink;g.strokeRect(93,y+16,107,96)
      g.beginPath();g.ellipse(145,y+37,8,11,.42,0,Math.PI*2);g.fill()
      g.beginPath();g.moveTo(143,y+49);g.quadraticCurveTo(157,y+48,152,y+65)
      g.quadraticCurveTo(149,y+77,164,y+82);g.lineTo(170,y+100)
      g.lineTo(129,y+100);g.quadraticCurveTo(116,y+91,129,y+74)
      g.quadraticCurveTo(136,y+64,143,y+49);g.fill()
      g.beginPath();g.moveTo(151,y+61);g.lineTo(173,y+55);g.lineTo(183,y+34);g.stroke()
    }
    if(sub){
      g.font='bold 22px Arial';g.fillText(sub,i===4?570:512,y+104,950)
    }
  }
  const map=new T.CanvasTexture(canvas)
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
  return new T.MeshLambertMaterial({map,emissiveMap:map,emissive:0x78716b})
}

function retailFront(e,sign,level){
  const {box,strip,soil,point,face,realStores,line,windowAt}=e
  const red=0xb52b2e,wine=0x711d2d,cream=0xd5cfbe,charcoal=0x292f32
  function ground(u,v){
    if(!level)return soil(u)
    const [x,y,z]=point(u,0,v)
    return level(x,z)-y
  }
  function casing(x,bottom,w,top,frame,depth,door=false,finish=0){
    const height=top-bottom,center=(top+bottom)/2,v=depth+.018
    box(x,center,depth-.037,w+.16,height+.14,.101,frame)
    if(finish===2){
      windowAt(x,bottom,w,height,0,v-.01,frame,28)
    }else{
      const a=door?.426:.625,b=door?.574:.901
      const lower=door?.7585:.79775
      face(realStores,[[x-w/2,bottom],[x+w/2,bottom],[x+w/2,top],[x-w/2,top]].map(([u,y])=>point(u,y,v)),
        [a,lower,b,lower,b,.94125,a,.94125],0xdfddd1)
    }
    for(const s of [-1,1])box(x+s*w/2,center,v+.017,.069,height+.104,.068,frame)
    for(const y of [bottom,top,top-.43])box(x,y,v+.017,w+.06,.061,.071,frame)
    if(door){
      box(x,center,v+.042,.066,height,.077,frame)
      for(const s of [-1,1])box(x+s*.127,bottom+1.052,v+.101,.045,.276,.047,0xbbbbb2,true)
    }else if(w>1.3)box(x,center,v+.025,.046,height,.068,frame)
  }
  function landing(x,y,w,d,front,stone){
    // Sample the outer edge so the first riser meets the graded pavement.
    const pavement=Math.min(ground(x-w/2,front+d),ground(x+w/2,front+d))
    const count=Math.max(1,Math.min(5,Math.round((y-pavement)/.15)))
    for(let i=0;i<count;i++){
      const h=(y-pavement+.04)*(i+1)/count
      const stepDepth=d-.29*i
      if(h<=0||stepDepth<=.15)break
      box(x,pavement-.04+h/2,front+stepDepth/2,w,h,stepDepth,stone)
      strip(pavement+h-.039,.024,.035,0x897f73,x,w,front+stepDepth)
    }
  }
  function magnit(x){
    const floor=Math.max(soil(x),ground(x,.38),ground(x,1.69))+.21,top=floor+2.25
    const start=x-3.35,end=x+18.9,mid=(start+end)/2,width=end-start
    const fascia=Math.max(3.28,top+.51),stone=0xdedbd5
    box(mid,(floor+.13+fascia)/2,.115,width,fascia-floor+.72,.24,stone)
    for(let y=floor+.23;y<fascia-.28;y+=.53)strip(y,.019,.027,0xa9a7a3,mid,width,.233)
    for(let u=start+.66;u<end;u+=1.17)box(u,(floor+fascia)/2,.243,.016,fascia-floor,.022,0xa9a7a3,true)
    // The dark plinth follows the slope whereas the canopy stays level.
    for(let u=start;u<end;u+=2.2){
      const length=Math.min(2.2,end-u),center=u+length/2,y=soil(center)
      box(center,y+.042,.118,length,.49,.263,charcoal)
    }
    box(mid,fascia-.302,.38,width,.092,.742,0x88857f)
    box(mid,fascia,.415,width,.544,.824,red)
    for(let u=start+1.2;u<end;u+=1.89)box(u,fascia,.832,.017,.527,.008,0x8c2629,true)
    sign(x+7.5,fascia,5.58,.44,3,.837)
    box(x,top/2+floor/2,.27,2.52,top-floor+.14,.195,red)
    casing(x,floor,1.77,top,charcoal,.383,true)
    landing(x,floor,2.59,1.51,.18,0xa7a29a)
    for(const [offset,w,sill] of [[4.4,1.54,.87],[6.38,1.58,.87],[9.42,2.2,1.59],[13.93,2.06,1.19],[16.49,1.6,1.15]])
      casing(x+offset,floor+sill,w,top-.08,cream,.273)
    for(const u of [start+.23,x+10.92,end-.22]){
      box(u,(soil(u)+fascia)/2,.733,.072,fascia-soil(u),.079,0xcec8b9)
    }
  }
  function neighbor(x){
    const floor=Math.max(soil(x),ground(x,.25),ground(x,1.18))+.19,top=floor+2.29,w=9.28
    const frame=0x777e79
    box(x,(floor+top+.26)/2,.09,w,top-floor+.78,.215,0xa9a39a)
    box(x,top+.237,.25,w+.1,.197,.54,0x696b65)
    casing(x,floor,1.48,top,frame,.249,true)
    landing(x,floor,1.8,1.02,.16,0x9a958e)
    for(const [i,u] of [-3.23,-1.7,1.72,3.28].entries())
      casing(x+u,floor+(.42+i%2*.13),1.38,top,frame,.235,false,i===0?2:0)
    sign(x-2.44,top+.238,2.94,.385,5,.54)
  }
  function clinic(x){
    const floor=soil(x)+1.2,top=floor+2.02,band=top+.315
    const width=15.8,mid=x+5.25,stone=0xd4cab9,brown=0x53463c
    const lower=Math.min(soil(mid-width/2),soil(mid+width/2))-.25
    box(mid,(top+lower)/2,.072,width,top-lower,.18,stone)
    for(let y=lower+.27;y<top;y+=.44)strip(y,.019,.018,0xa69b8a,mid,width,.163)
    for(let start=mid-width/2;start<mid+width/2-.6;start+=1.25)
      box(start,(top+lower)/2,.166,.019,top-lower,.014,0xb9ae9d,true)
    box(mid,band,.204,width,.51,.423,wine)
    sign(x+4.25,band,4.35,.441,4,.424)
    for(const [u,w] of [[x+2.96,1.74],[x+5.72,1.36],[x+11.47,1.19]]){
      casing(u,floor+.49,w,top-.23,brown,.228,false,2)
    }
    box(x+8.66,floor+1.11,.202,1.95,1.17,.094,0x51453c)
    for(let i=0;i<8;i++)strip(floor+.595+i*.134,.019,.018,0x6d5f52,x+8.66,1.87,.251)
    for(const [u,y] of [[x+4.48,top-.5],[x+4.48,top-1.11],[x+7.18,top-.55]]){
      box(u,y,.32,.54,.39,.39,0xd7d3c8)
      box(u-.088,y,.522,.217,.227,.028,0x7d817c,true)
    }
    box(x,top-.004,.669,1.83,.133,1.343,brown)
    casing(x,floor,1.31,top-.09,charcoal,.255,true,2)
    // The metal flight runs along the wall from a small landing.
    const depth=1.36,run=3.16,outer=1.51,topX=x+1.05
    const bottomY=ground(topX+run,.82)+.087
    const rise=(floor-bottomY)/8
    box(x,floor-.06,.82,2.13,.124,depth,charcoal)
    for(let i=0;i<8;i++){
      box(topX+(i+.5)*run/8,floor-.046-rise*(i+1),.82,run/8+.031,.066,depth,charcoal)
    }
    for(const v of [.158,outer]){
      line(topX,floor+.82,topX+run,bottomY+.82,v,.043,.047,charcoal)
      line(topX,floor-.153,topX+run,bottomY-.08,v,.082,.059,charcoal)
    }
    for(let i=0;i<=8;i++)box(topX+i*run/8,floor+.381-i*rise,outer,.037,.82,.039,charcoal,true)
    box(x,floor+.827,outer,2.12,.044,.053,charcoal)
    for(const d of [-.99,-.51,0,.51,1.01])
      box(x+d,floor+.387,outer,.047,.849,.049,charcoal,true)
    const support=ground(x-1.01,.94)
    box(x-1.01,(floor+support)/2,.94,.085,floor-support,.094,charcoal)
  }
  return {magnit,neighbor,clinic}
}

// Tenishevoy 6, 8 and 10. Measure along the outside edge towards the viewer's right.
export function tenfront(T,data,scene,tex,obstacles,kit,level){
  const atlas=signAtlas(T),tiles={cols:1,rows:8}
  for(const b of data.buildings){
    if(!['78357367','78357438','88865703'].includes(b.id))continue
    const six=b.num==='6',eight=b.num==='8',ten=b.num==='10'
    Object.assign(b,{individual:true,h:six?14.38:16.42,levels:six?4:5,roof:six?'hipped':'flat',
      style:six||eight?'plaster':'white_brick',color:six?'#aa4f3d':eight?'#acc6b6':'#e4d6c1',roofTint:0x68544d})
    b.elevation=c=>{
      const e=elevation(c)
      const {p,L,dx,dz,soil,h,box,strip,base,windowAt:win,shop,balcony,panel,iron,address}=e
      const long=L>30,street=dz<-.8,clinic=ten&&long&&dz<-.4
      if(!street&&!clinic&&!(six&&L>10&&dx<-.78)&&!(ten&&long))return false
      base(.46,0x603f36)
      const sign=(x,y,w,t,i,v=.34)=>{
        if(i<3)box(x,y,v-.1,w+.09,t+.058,.18,0x433833)
        panel(atlas,tiles,i,x,y-t/2,v,w,t)
      }
      const project=(x,z)=>(x-p[0])*dx+(z-p[1])*dz
      const shopX=eight&&street?project(257.9,531.7):0
      const clinicX=clinic?project(275,583.8)-4.25:0
      const n=long?six?15:eight?24:12:3,step=(L-1)/n,at=i=>.5+(i+.5)*step
      const floor=six?3.21:2.99,H=six?4.13:3.71
      strip(H,.148,.213,six?0x822f21:0xbab5a4)
      if(six){
        strip(h-.827,.122,.221,0xdfc9af)
        for(const y of [h+.14,h+.66])strip(y,.044,.045,iron)
        for(let j=.1;j<L;j+=1.72)box(j,h+.36,.052,.04,.77,.038,iron,true)
      }
      for(let i=0;i<n;i++){
        const x=at(i)
        const balconyBay=long&&(six?[1,3,5,7,9,11,13].includes(i):i%6===1||i%6===4)
        const stair=ten&&long&&i%6===2
        for(let j=0;j<b.levels-1;j++){
          const y=H+j*floor,has=balconyBay&&(j>0||!six&&i%2===1)
          const enclosed=has&&(six?[3,5,9,11].includes(i):(i*3+j)%5<3)
          const color=stair?0x615d51:ten&&i%3===0?0x356681:0xe5e0d6
          const w=stair?1.32:has?2.04:six?1.69:1.482
          win(x,y+(has?.19:.777),w,has?2.359:1.724,0,0,color,stair?11:4*((j*7+i)%12)+(has?0:1))
          if(stair)for(let k=0;k<6;k++)strip(y+.82+k*.269,.062,.105,0x4c4941,x,1.34)
          if(enclosed){
            const width=six?2.76:2.44
            box(x,y+.701,.589,width,.965,1.19,i%3?0xbfb8ac:0x65594d)
            box(x,y+2.807,.608,width+.097,.142,1.23,0x82766b)
            win(x,y+1.191,width-.102,1.557,0,1.173,0x675f56,4*((i+j)%12))
            for(const k of [-1,1])box(x+k*width*.489,y+1.87,.59,.092,1.84,1.2,0x57534c)
          }else if(has)balcony(x,y+.18,six?2.67:2.31)
          if(!has&&!stair&&(i*7+j)%17===1){
            box(x+.59,y+.524,.23,.69,.416,.454,0xdedacc,true)
            for(let k=0;k<6;k++)box(x+.455,y+.4+k*.047,.461,.32,.022,.021,0x77716b,true)
          }
        }
        const detailed=eight&&street&&x>shopX-14.5&&x<shopX+19.65||
          clinic&&x>clinicX-3.5&&x<clinicX+13.9
        if(six&&street){
          const door=[2,6,9,12,14].includes(i)
          const y=soil(x),foot=Math.max(.31,y+.4)
          shop(x,door?1.72:step*.745,3,H-1.024,door,0,foot)
          if(door){
            box(x,H-.785,.75,2.38,.115,1.5,0x50403a)
            box(x,y+.063,.406,2.12,.155,.787,0x938679)
          }
        }else if(!detailed)win(x,.94,1.57,1.88,0)
      }
      if(six&&street){
        sign(at(13),3.657,step*2.83,.765,0)
        sign(at(9),3.623,step*2.69,.646,1)
        sign(at(5.9),3.565,5.7,.656,2)
        for(let i=0;i<2;i++)box(at(7.5),3.13+i*.129,.731,step*7,.136,1.43,i?0x635d52:0x474436)
        for(let i=0;i<2;i++)strip(.684+i*.31,.049,.048,0x76736b,at(12.52),step*2.39,1.71)
        for(let j=0;j<7;j++)box(at(11.325+j*.398),.453,1.74,.048,1.062,.048,0x716964)
      }
      if(eight&&street){
        const front=retailFront(e,sign,level)
        front.magnit(shopX)
        front.neighbor(shopX-8.98)
      }
      if(clinic)retailFront(e,sign,level).clinic(clinicX)
      for(const x of [.295,L-.295])box(x,h*.48,.176,.105,h*.953,.129,0x706963)
      if(street||clinic)address(.872,soil(.872)+2.35,.326)
      return true
    }
  }
}
