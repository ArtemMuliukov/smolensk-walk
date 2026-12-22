import {elevation} from 'elevation'
// Street profiles are separate from the ground footprints, metres left to right.
const profiles={
  13528214:['20',13.92,'#ffdea4'],239325982:['22',13.48,'#a24e3d'],
  239325995:['24',13.1,'#ffca85'],239326018:['29А',12.23,'#fff0d6'],
  239326017:['29/1',13.24,'#ffd08d'],1600024:['35',13.8,'#ffbf90'],
  444577124:['37',12.8,'#ffba88']
}
export function avenue(T,data){
  const marks=new Map()
  function board(text,ink,paper){
    const id=[text,ink,paper].join()
    if(marks.has(id))return marks.get(id)
    const cv=document.createElement('canvas');cv.width=1024;cv.height=160
    const g=cv.getContext('2d')
    g.fillStyle=paper;g.fillRect(0,0,1024,160)
    g.lineWidth=3;g.strokeStyle=ink;g.strokeRect(13,10,998,140)
    g.fillStyle=ink;g.textAlign='center';g.textBaseline='middle'
    g.font='bold 101px '+(text==='ecco'?'Arial':'Georgia')
    g.fillText(text,512,84,940)
    const map=new T.CanvasTexture(cv);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
    const mat=new T.MeshLambertMaterial({map,emissiveMap:map,emissive:0x848078})
    marks.set(id,mat);return mat
  }
  for(const b of data.buildings){
    const plan=profiles[b.id]
    if(!plan||!b.shop)continue
    const [id,H,color]=plan
    Object.assign(b,{h:H,style:'plaster',levels:3,color,roofTint:0x57595c})
    b.elevation=c=>{
      const {p,q,L,dx,dz,soil,point,box,face,roofing}=c
      const same=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])<.06
      const front=same(p,b.shop[0])&&same(q,b.shop[1])
      const end=id==='29/1'&&dx>.93&&L>26
      const join=id==='35'&&dz>.93&&p[0]<182&&q[0]>175&&L<10
      if(!front&&!end&&!join)return false
      const {strip,wall,line,arch,windowAt:win,pilaster:pil,ivory:I,mid:m,iron,gray,base,gable,balcony}=elevation(c)
      const red=0x9b4936,cream=0xffe6bc
      const row=(n,l,r,fn)=>{for(let i=0;i<n;i++)fn(l+(i+.5)*(r-l)/n,i,(r-l)/n)}
      function sign(x,y,w,text,ink='#ffe6b5',paper='#452922',v=.38,h=.67){
        box(x,y,v-.076,w+.1,h+.08,.14,0x443938)
        c.panel(board(text,ink,paper),{cols:1,rows:1},0,x,y-h/2,v,w,h)
      }
      function store(x,w,top,door=false,tint=iron,variant=0,v=0){
        const y=door?soil(x)+.16:Math.max(.5,soil(x)+.35)
        const seed=Math.floor(x*17+L),right=seed%2===0
        const shoes=id==='29/1'||id==='29А', display=shoes||id==='35'||id==='37'
        let atlas=c.realStores,row=variant,lo=.81,hi=.24
        if(!door){
          if(display){
            // Reflect the opposite street above the shelves.
            atlas=c.stores;row=1;lo=.526;hi=.262
          }else if(id==='22'){
            atlas=c.stores;row=x<m?2:3;hi=row===3?.34:.24;lo=.87
          }else if(id==='20'&&x>L*.35){
            atlas=c.stores;row=x<L*.65?0:1
          }else if(variant===2){lo=.873;hi=.396}
        }
        let a=door?.434:right?.637:.16,f=door?.565:a+.212
        if(!door&&row===2&&atlas===c.realStores){a=right?.674:.116;f=a+.205}
        if(!door&&seed%3===0)[a,f]=[f,a]
        const tone=[0xc9d2d6,0xe9e5e0,0xccc6b9,0xadbcc9][seed%4]
        face(atlas,[point(x-w/2,y,v+.063),point(x+w/2,y,v+.063),point(x+w/2,top,v+.063),point(x-w/2,top,v+.063)],[a,1-(row+lo)/4,f,1-(row+lo)/4,f,1-(row+hi)/4,a,1-(row+hi)/4],tone)
        if(display&&!door){
          const base=y+.09
          const count=shoes?3:2
          for(let j=0;j<count;j++){
            const level=base+j*.44
            strip(level,.055,.137,0x978572,x,w*.83,v+.072)
            for(let k=-1;k<=1;k++){
              const u=x+k*w*.25, col=[0x302a2b,0x99624a,0xd7d1bb,0x594e47,0x353639][(seed+k+3*j+1)%5]
              if(shoes){
                box(u,level+.076,v+.142,.295,.088,.117,col,true)
                box(u+.064,level+.15,v+.144,.168,.075,.119,col,true)
                box(u,level+.049,v+.145,.303,.026,.13,0xc0ad95,true)
              }else{
                const h=.14+.052*((seed+k+3*j)%4)
                box(u,level+h/2,v+.134,.176,h,.106,id==='37'?(k===0?0x5ca39c:0xe6e1d3):col,true)
              }
            }
          }
        }
        for(const k of [-1,1])box(x+k*w/2,(y+top)/2,v+.12,.104,top-y,.123,tint)
        for(const h of [y,top,top-.62])strip(h,.108,.13,tint,x,w+.08,v+.06)
        if(door){
          box(x,soil(x)+.066,v+.36,w+.37,.19,.78,0x89817a)
          box(x+w*.29,y+.94,v+.165,.045,.58,.11,0xd3c6a9,true)
        }else strip(y-.115,.144,.277,gray,x,w+.19,v)
      }
      function pipe(x){
        const y=soil(x)
        box(x,(H+y)/2,.29,.118,H-y,.122,0x6a453b)
        for(let h=y+.37;h<H;h+=2.42)box(x,h,.293,.156,.064,.159,iron,true)
        box(x,y+.21,.38,.14,.15,.38,0x60443c)
      }
      function oval(x,y,rx,ry,v,t,color,fill){
        for(let j=0;j<24;j++){
          const a=j*Math.PI/12,k=a+Math.PI/12
          const X=x+rx*Math.cos(a),Y=y+ry*Math.sin(a),U=x+rx*Math.cos(k),V=y+ry*Math.sin(k)
          if(fill)face(roofing,[point(x,y,v),point(X,Y,v),point(U,V,v)],[0,0,0,0,0,0],fill)
          line(X,Y,U,V,v+.04,t,.13,color)
        }
      }
      base(.46,0x867367)
      if(id==='20'){
        for(const y of [4.57,4.87,9.12,9.35,13.19])strip(y,.14,.32,I)
        const n=19
        row(n,0,L,(x,i,d)=>{
          const wd=i%2?1.46:1.88,w=i===13?2.92:2.08
          const up=i===13?3.11:3.26
          store(x,w,up,[1,5,8,13,16].includes(i),0x554039,2)
          arch(x,up,w*.5,.92,.16,I,.15,0x453533)
          strip(4.29,.119,.22,I,x,w+.72)
          if(i<6){
            wall(x,3.54,d-.19,.9,.263,0x432629)
            arch(x,3.4,w*.54,.64,.31,0xb5967e,.066)
          }
          win(x,5.34,wd,2.52,2,0,I,i%2?5:12)
          if(i%3!==1)gable(x,8.16,wd+.9,.44,.21,I,0xf5ebd6)
          else arch(x,8.14,wd*.7,.42,.19,I,.118,cream)
          win(x,9.89,wd,2.72,2,0,I,i%2?6:8)
          const u=x-d/2+.102
          pil(u,4.87,8.42,.37,false,0,0xffefd7)
          pil(u,.37,4.11,.48,true)
          if(i%2===0){box(x,H+.28,-.48,.65,.76,.62,cream);box(x,H+.67,-.48,.81,.11,.73,iron)}
          if(i%5===1)pipe(x+d/2)
        })
        sign(L*.25,4.17,4.47,'Г У Р У','#ffe0b0','#452725',.46,.69)
      }else if(id==='22'){
        wall(m,0,L,2.85,.024,0xefc587)
        wall(m,9.48,L,H-9.48,.026,0xffefe0)
        strip(9.43,.22,.21,cream)
        for(const k of [-1,1]){
          const x=m+k*L*.411
          wall(x,3.83,3.45,9.64,.15,I)
          arch(x,H-.31,1.71,1.65,.21,I,.27,I)
          oval(x,H+.49,.78,.39,.33,.198,cream,0x5b5750)
          for(const y of [5.24,9.92]){
            box(x,y+.55,.62,2.64,3.77,1.14,cream)
            win(x,y,1.76,2.04,1,1.19,I,8)
            strip(y-.34,.15,1.31,I,x,2.87)
            for(const s of [-1,1]){
              box(x+s*1.14,y-1.11,.86,.216,1.31,.86,I)
              line(x+s*1.34,y-1.71,x+s*1.61,y-1.46,.56,.14,.84,0xc2a37d)
            }
          }
          gable(x,12.41,3.27,1.16,1.21,red,0x923c2b)
          for(const d of [.153,.324]){
            const u=m+k*L*d
            for(const y of [5.31,9.92])win(u,y,1.88,2.35,1,0,I,10)
            if(d>.3){
              for(const y of [4.85,9.09]){
                balcony(u,y,2.81,.06,0x9b8973)
                for(let j=-2;j<=2;j++)box(u+j*.565,y+.5,1.11,.35,1.05,.24,cream)
                strip(y+.998,.116,.22,I,u,3.08,.98)
              }
            }else{
              wall(u,8.02,2.16,1.49,.12,cream)
              for(let j=0;j<5;j++)strip(8.13+.282*j,.044,.18,0xc29d79,u,2.09,.12)
              oval(u,12.95,.49,.35,.22,.091,I,cream)
            }
          }
          for(const d of [.07,.218,.36,.48])pipe(m+k*d*L)
          for(const f of [.144,.266,.333,.418])store(m+k*L*f,f===.333?1.68:2.95,3.47,f===.333,0xd78529,1)
        }
        wall(m,4.18,5.5,H-3.98,.162,I)
        arch(m,H-.44,2.75,3.31,.165,I,.25,I)
        arch(m,H-.33,2.45,2.84,.246,cream,.14,I)
        oval(m,14.61,.50,.84,.35,.16,I,0x494447)
        for(let i=0;i<5;i++)strip(14.24+i*.15,.04,.05,gray,m,.72,.44)
        win(m,4.38,2.17,6.65,3,.28,0xc39974,16)
        for(let i=1;i<=5;i++)strip(4.38+i*1.103,.064,.08,I,m,2.18,.36)
        for(const k of [-1,1])pil(m+1.86*k,4.3,6.68,.64,true,.204,cream)
        store(m,1.74,2.68,true,0x643a2b,2)
        arch(m,2.68,.92,.9,.203,I,.17)
        strip(3.96,.28,.66,I,m,4.37)
        for(const k of [-1,1]){pil(m+1.14*k,0,2.82,.35);oval(m+1.81*k,3.12,.28,.42,.215,.106,I,cream)}
      }else if(id==='24'){
        const seam=L*.567
        wall(m,0,L,4.21,.029,red)
        wall((L+seam)/2,4.18,L-seam,4.17,.029,red)
        strip(4.14,.18,.23,I,seam/2,seam)
        const door=seam/2
        row(11,0,seam,(x,i,d)=>{
          const center=i===5
          if(!center)store(x,1.42,3.54,i===1,0x694736,2)
          win(x,5.08,1.29,2.38,1,.04,I,8)
          win(x,9.23,1.27,2.34,1,.04,I,8)
          strip(8.96,.14,.23,I,x,1.61)
          if(i%2!==1)pil(x-d*.48,4.21,8.44,.27,false,.025)
          for(const k of [-1,1])line(x,8.72,x+k*.71,8.99,.18,.079,.12,I,true)
          if(i%5===0){
            wall(x,11.89,d+.41,2.16,.22,0xffd69a)
            for(const k of [-1,1])pil(x+k*(d*.5+.09),4.09,9.91,.37,false,.21)
            for(const y of [13.68,13.89,14.07])strip(y,.125,.414,I,x,d+.88,.21)
            for(let j=-2;j<3;j++){
              const u=x+j*.451
              for(let k of [-1,1])line(u,13.36,u+k*.19,12.76,.36,.113,.134,I)
              box(u,12.68,.367,.11,.26,.115,I,true)
            }
          }
        })
        row(48,0,seam,x=>box(x,12.45,.177,.165,.29,.26,I,true))
        for(const k of [-1,1])pil(door+k*1.41,.2,3.96,.44,true,0,0x763728)
        store(door,2.23,2.54,true,0x402c25,2,.19)
        arch(door,2.54,1.16,.99,.32,I,.17,0x412d27)
        sign(door,3.92,3.7,'LA CANTINE RUSSE','#fff3db','#532526',.56,.6)
        row(8,seam,L,(x,i,d)=>{
          win(x,5.34,1.43,2.21,1,.06,I,6)
          win(x,9.64,1.38,2.11,0,.06,I,8)
          strip(7.96,.56,.14,cream,x,1.57,.07)
          store(x,i%3?1.84:1.04,3.34,i%3===0,0x714327,0)
          for(let j=-1;j<2;j++)box(x+j*.49,5.09,.18,.17,.24,.21,I,true)
        })
        sign(seam+(L-seam)*.73,3.88,3.37,'ГАЛАНТ','#322619','#edb749')
        pipe(seam)
      }else if(id==='29А'){
        wall(m,.29,L,4.08,.04,0xe6a765)
        for(let i=1;i<10;i++)strip(.43+i*.397,.039,.037,0x977453,m,L,.035)
        strip(4.52,.213,.277)
        row(6,0,L,(x,i)=>{
          win(x,5.13,1.41,2.14,0,.024,I,6);win(x,8.94,1.32,1.95,0,.024,I,12)
          store(x,i===2||i===3?1.61:2.13,3.34,i===2||i===3,iron,3)
        })
        row(28,0,L,x=>box(x,H-.62,.15,.23,.33,.31,I,true))
        sign(m,3.85,L-.9,'ecco','#f1f1f1','#232327',.34,.86)
        pipe(L-.32)
      }else if(id==='29/1'){
        const divide=end?0:L*.582
        wall(m,0,L,4.41,.032,0x918a7f)
        strip(4.09,.85,.336,0x938e89)
        strip(4.58,.103,.38,iron)
        row(end?9:13,0,L,(x,i,d)=>{
          store(x,d-.42,3.53,i===1||i===6||i===11,0x72685d,1)
          win(x,5.19,1.62,2.62,1,.04,I,i%2?6:8)
          win(x,9.03,1.47,2.17,x<divide?3:2,.04,I,i%2?6:8)
          strip(8.36,.137,.22,I,x,d)
          if(x<divide){
            pil(x-d/2,4.62,3.64,.29)
            if(i%3===1){
              arch(x,11.21,1.08,1.18,.18,I,.21,0x51483e)
              gable(x,12.97,d+.75,.44,.168,0xffdea6)
            }
            row(5,x-d/2,x+d/2,u=>box(u,12.39,.191,.19,.63,.24,I,true))
          }
        })
        if(!end){
          pil(divide,4.56,9.9,1.79,true)
          gable(divide,14.38,2.99,.54,.25,I)
          sign(divide+1,4.08,5.04,'О Б У В Ь','#fff8ef','#524e4b',.46,.63)
          pipe(divide-1.42)
        }
      }else if(id==='35'){
        const n=join?Math.max(1,Math.floor(L/2.6)):11
        if(L<2.8){pil(m,.27,H-.54,.79,true);return true}
        for(const y of [4.34,4.55,8.8,9.11,12.79])strip(y,.145,.22,I)
        row(n,0,L,(x,i,d)=>{
          for(let y of [5.06,9.74]){
            win(x,y,1.42,2.47,1,.028,I,6)
            strip(y+2.67,.24,.24,cream,x,1.87)
            if(!join&&[3,6,9].includes(i)){
              balcony(x,y-.22,2.35,.025,0x403634)
              for(let k=-2;k<=2;k++)oval(x+k*.414,y+.23,.177,.292,1.065,.033,iron)
            }
          }
          if(i%3===2||i===0)pil(x-d*.46,.2,H-.43,.49,true)
          else pil(x-d*.46,4.52,H-5.06,.298)
          store(x,d-.33,3.69,i===0||join&&i===1,0x483831,1)
        })
        if(!join)sign(2.69,4.03,4.4,'РУБИН','#512a1c','#f8e6bf',.4,.61)
      }else if(id==='37'){
        for(let y of [4.35,4.62,8.62,8.83])strip(y,.14,.25,I)
        row(5,0,L,(x,i,d)=>{
          win(x,9.36,1.28,2.08,1,.025,I,6)
          win(x,5.11,1.55,2.36,1,.038,I,10)
          arch(x,7.53,.877,.231,.17,I,.146,0x52565a)
          if(i===0||i===4){
            for(const k of [-1,1])pil(x+k*(d*.5-.13),.19,H-.31,.37,false,.065)
            gable(x,H-.14,d+.52,.79,.18,0xffc48a)
          }
          if(i===0){
            wall(x,0,d-.45,2.89,.175,0x292321)
            arch(x,2.87,(d-.46)/2,.46,.184,0x553525,.088,0x241d19)
          }else store(x,1.41,3.15,i===3,0x674f3e,0)
        })
        sign(m,3.94,5.25,'✚  А П Т Е К А  ✚','#fefef8','#166141',.34,.64)
      }
      if(L>6){
        pipe(.18)
        c.address(L-.79,soil(L-.79)+3.27,.41)
      }
      return true
    }
  }
}
