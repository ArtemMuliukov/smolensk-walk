import {elevation} from 'elevation'

// Two former schools. The south-west faces share a bearing, but the
// drawing school stands much farther back, behind the Mikeshin memorial.
export function tenstart(T,scene,data,tex,obstacles,kit,level){
  const chalk=0xf5f2e8,honey=0xefd6a8,tin=0x49494c,stone=0x98867d,glass=0x34404a
  const {sin,cos,PI}=Math
  function notice(lines,bg,ink,poster=false){
    const cv=document.createElement('canvas')
    cv.width=512;cv.height=poster?846:448
    const g=cv.getContext('2d')
    g.fillStyle=bg;g.fillRect(0,0,512,cv.height)
    g.strokeStyle=ink;g.lineWidth=5;g.strokeRect(10,10,492,cv.height-20)
    if(poster){
      for(let j=0;j<20;j++){
        g.fillStyle=j%3===0?'#dca456':j%3===1?'#fff5cd':'#557c87'
        const x=256+128*cos(j*PI/10),y=338+128*sin(j*PI/10)
        g.beginPath();g.ellipse(x,y,85,21,j*PI/10,0,2*PI);g.fill()
      }
      g.beginPath();g.arc(256,338,70,0,2*PI);g.fillStyle='#ffcb53';g.fill()
    }
    g.fillStyle=ink;g.textAlign='center';g.textBaseline='middle'
    lines.forEach((s,i)=>{
      g.font=(i?'':'bold ')+(poster?62:i?48:53)+'px Georgia'
      g.fillText(s,256,poster?(i===0?62:550+i*83):(i+.5)*448/lines.length,455)
    })
    const map=new T.CanvasTexture(cv);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
    return new T.MeshLambertMaterial({map})
  }
  for(const b of data.buildings){
    if(!['1596061','1596067'].includes(b.id))continue
    const house=b.id==='1596061',H=house?7.34:6.96
    Object.assign(b,{levels:2,h:H,style:house?'white_brick':'plaster',roof:'hipped',
      roofTint:house?0x535655:0x793f37,color:house?'#ffe6b4':'#ffe0d2',individual:true})
    b.elevation=c=>{
      const {dx,dz,L,box,strip,wall,mid:m,arch,windowAt:win,line,panel,soil,point}=elevation(c)
      const front=dz>.8,right=dx>.8
      function sign(x,y,w,h,lines,bg,ink,poster=false){
        box(x,y,.129,w+.054,h+.054,.12,0x58514b)
        const depth=house?.269:.196
        panel(notice(lines,bg,ink,poster),{cols:1,rows:1},0,x,y-h/2,depth,w,h)
      }
      function pipe(x){
        const h=soil(x)+.09
        box(x,(H+h)/2,.29,.097,H-h,.107,0x4c3a34)
        for(let y=h+.6;y<H;y+=1.76)box(x,y,.29,.132,.065,.132,0x6a5450,true)
        box(x,h+.07,.364,.105,.106,.24,0x59463c)
      }
      function entrance(x,y,w){
        panel(c.sash,c.glass,57,x,y,.089,w,2.28)
        for(const s of [-1,1])box(x+s*(w/2+.065),y+1.15,.095,.13,2.4,.202,chalk)
        strip(y+2.35,.14,.204,chalk,x,w+.39)
        box(x+w*.33,y+1.02,.16,.036,.424,.134,0xceb48c,true)
      }
      if(house){
        wall(m,-.6,L,1.04,.015,0x9b7364,c.foundation)
        for(const [y,t,d,col] of [[3.01,.108,.18,honey],[3.14,.111,.252,chalk],[3.223,.049,.299,stone],
          [H-.16,.122,.256,honey],[H-.067,.092,.331,tin]])strip(y,t,d,col)
        const n=Math.floor(L/.427)
        for(let i=0;i<n;i++){
          const x=(i+.5)*L/n
          box(x,H-.275,.102,.21,.139,.252,honey,true)
          box(x,H-.391,.071,.165,.097,.178,chalk,true)
        }
        if(!front){
          if(!right){
            const count=dz<-.8?8:4
            for(let i=0;i<count;i++){
              const x=L*(i+.5)/count
              win(x,4.264,1.06,1.79,1,0,chalk,8+i%4*4)
              if(i===2)entrance(x,soil(x)+.128,1.33)
              else win(x,.684,1.06,1.674,1,0,chalk,4+i%4*4)
            }
          }
          return true
        }
        // Nine bays, a taller opening at centre and two blind corner surrounds.
        for(const f of [.079,.171,.261,.349,.5,.651,.739,.829,.921]){
          const x=L*f,center=f===.5,w=center?1.18:.934
          win(x,.616,.928,1.546,1,0,chalk,4+Math.floor(f*65)%4*4)
          const y=center?3.77:4.327,h=center?1.977:1.518
          win(x,y,w,h,1,0,chalk,center?8:12+Math.floor(f*46)%4*4)
          arch(x,y+h+.073,w/2+.109,.131,.079,honey,.104,glass)
          for(let j=-4;j<=4;j++)box(x+j*.148,y+h+.29-j*j*.008,.093,.132,.17,.146,honey,true,.068*j)
        }
        for(const s of [-1,1]){
          for(const d of [2.01,m-3.49,m-.348]){
            const x=m+d*s
            box(x,5.169,.101,.546,3.98,.222,chalk)
            box(x,1.52,.109,.696,3.21,.233,0xfee8c9)
            for(let i=0;i<3;i++)strip(6.78+.121*i,.112,.085*i+.15,honey,x,.59+i*.119,.145)
          }
          box(m+s*1.572,1.31,.153,.351,2.708,.342,chalk)
          pipe(m+2.337*s)
        }
        strip(2.612,.184,.324,chalk,m,3.66)
        for(const f of [.079,.5,.921]){
          const x=L*f,center=f===.5,w=center?3.93:3.202,y=H+(center?1.18:.541)
          box(x,H+.469,.039,w,1.04,.372,honey)
          for(const s of [-1,1]){
            const u=x+s*(w/2-.236)
            box(u,H+.491,.138,.513,1.087,.483,honey)
            strip(H+1.026,.098,.576,tin,u,.61,-.177)
            for(let k=0;k<6;k++){
              const a=.622-k*.106
              box(u,H+1.093+k*.055,.105,a,.063,a,tin)
            }
          }
          if(center){
            box(x,H+.56,.253,.738,1.212,.091,glass)
            for(const s of [-1,1])box(x+s*.494,H+.567,.302,.216,1.31,.218,chalk)
          }
          for(let j=0;j<3;j++){
            const radius=.392+j*.198
            arch(x,y,radius,radius,.293-j*.042,j===1?honey:chalk,.209,j===0?glass:0)
            if(!center)arch(x,y,radius,-radius,.293-j*.042,j===1?honey:chalk,.209,j===0?glass:0)
          }
          if(center)box(x,H+.469,.338,.039,.975,.061,tin)
        }
        c.address(1.984,2.53,.174)
        sign(7.43,2.258,.796,.583,['УЛИЦА НАЗВАНА В ЧЕСТЬ','КНЯГИНИ','М. К. ТЕНИШЕВОЙ','1864 – 1928'],'#ded8c4','#493d32')
        sign(L-3.498,2.263,.536,.767,['ПАМЯТНИК','ДОМ ЖИЛОЙ','XIX – XX вв.'],'#e7e4dc','#514939')
        // Short diagonal pole with a folded tricolour.
        const cloth=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
        const pt=(i,j)=>point(m+.911+i*.102,5.99-j*.205-i*.045,1.662+.123*sin(.9*i))
        for(let i=0;i<8;i++)for(let j=0;j<3;j++)
          c.face(cloth,[pt(i,j),pt(i+1,j),pt(i+1,j+1),pt(i,j+1)],[0,1,1,1,1,0,0,0],[0xffffff,0x294e92,0xb32c32][j])
        for(let i=0;i<28;i++)box(m+.911,5.18+i*.033,.185+i*.057,.039,.061,.061,tin,true)
        return true
      }
      // The former drawing school has continuous high north-light glazing.
      wall(m,-.56,L,.973,.024,0x938986,c.foundation)
      for(const [y,d] of [[5.181,.185],[5.304,.247],[5.439,.297],[H-.119,.228]])strip(y,.123,d,chalk)
      strip(H-.029,.086,.36,tin)
      const n=front||dz<-.8?14:12,w=L/n
      for(let j=0;j<n;j++){
        const x=(j+.5)*w
        panel(c.sash,c.glass,j%2?12:16,x,5.459,.094,w-.065,1.273)
        box(x-w/2,6.097,.132,.091,1.335,.133,chalk)
      }
      pipe(.203)
      for(let i=-2;i<=2;i++){
        const x=m+L*i*.189
        if(front&&i===0)continue
        win(x,.666,1.03,1.776,1,0,chalk,i%2===0?8:12)
      }
      if(front){
        const y=soil(m)+.165
        entrance(m,y,1.62)
        box(m,y-.119,.509,2.15,.235,1.039,stone)
        c.address(.837,2.804,.195)
        sign(m+1.417,y+1.798,.757,.53,['МБУК','ЦЕНТР КУЛЬТУРЫ','СМОЛЕНСК'],'#b78d58','#402c20')
        for(const s of [-1,1]){
          const x=m+s*1.095
          line(x,y+2.33,x,y+2.74,.35,.064,.697,tin)
          for(let j=0;j<9;j++){
            const t=j/8
            box(m+s*1.218*t,y+3.031-.483*t*t,.63,.184,.082,1.261,0x482c25,false,-s*t*.673)
          }
          for(const i of [1,2])sign(m+s*L*i*.189,3.848,1.44,2.184,
            i===1?['ЦЕНТР КУЛЬТУРЫ','ВЫСТАВКИ','СМОЛЕНСК']:['АФИША','КОНЦЕРТЫ','ВСТРЕЧИ'],
            (s===1)===(i===1)?'#204b7c':'#963e40','#fff3d4',true)
        }
      }else if(right){
        // Steel stair and upper service door visible from the Mikeshin square.
        const x=3.47
        entrance(x,3.031,1.004)
        box(x+.21,2.989,.685,2.26,.105,1.405,stone)
        for(let i=0;i<=10;i++)box(x-.916+i*.221,3.502,1.333,.027,1.024,.027,tin)
        strip(4.014,.042,.044,tin,x+.21,2.26,1.318)
        const start=x+1.311,end=x+3.167,last=soil(end)+.18
        for(const v of [.574,1.266]){
          for(let h of [0,.986])line(start,3.024+h,end,last+h,v,.049,.056,tin)
          for(let k=0;k<4;k++)box(start+(end-start)*k/3,3.512+(last-3.024)*k/3,v,.044,.998,.049,tin)
        }
        for(let k=0;k<15;k++){
          const t=k/14
          box(start+(end-start)*t,3.024+(last-3.024)*t,.92,.191,.047,.737,stone)
        }
        for(let u=x-.849;u<end+.16;u+=.553){
          const [X,,Z]=point(u,0,.972)
          obstacles.push([X,Z,.424])
        }
      }
      return true
    }
  }
}
