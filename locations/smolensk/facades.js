import {elevation} from 'elevation'

// Keys are building footprints, not house numbers. No replacement of map or collision data.
const plans={
  237229956:['copper',13.92,'#ffb960'],
  239326010:['stucco',10.98,'#ffedde'],
  237393582:['clock',13.49,'#ffdea2'],
  239325965:['corner',13.68,'#ffda96'],
  99014120:['garden',12.46,'#ffdea8'],
  534785512:['garden',12.46,'#ffdea8'],
  239326024:['hall',14.41,'#ffe0ae'],
  239326025:['wing',10.26,'#ffdea2'],
  239326026:['wing',10.26,'#ffdea2'],
  99066505:['round',13.37,'#ffe7b9'],
  237393621:['hotel',19.06,'#fff2cd'],
  99066474:['orange',13.44,'#ffa453'],
  237393628:['peach',11.85,'#fff7e6'],
  99190274:['twin',9.36,'#fffaef'],
  239325944:['twin',9.36,'#ffefdc'],
  237393564:['lace',13.28,'#ffeddb'],
  237393571:['music',12.22,'#fff6df'],
  237393579:['ochre',12.01,'#f9d99d'],
  239325953:['bank',13.58,'#ffead5'],
  239325954:['bank',13.58,'#ffe9d0']
}
export function facades(T,data){
  const marks=new Map()
  function lettering(name,color){
    if(marks.has(name))return marks.get(name)
    const canvas=document.createElement('canvas')
    canvas.width=768;canvas.height=112
    const g=canvas.getContext('2d')
    g.fillStyle=color;g.fillRect(0,0,768,112)
    g.lineWidth=2;g.strokeStyle='#cbb58e';g.strokeRect(16,8,736,96)
    g.fillStyle=name==='Мелодия'?'#243976':'#ffedc5'
    g.font='bold 72px Georgia, serif';g.textAlign='center'
    g.fillText(name.toUpperCase().split('').join(' '),384,81,675)
    const map=new T.CanvasTexture(canvas)
    map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
    const mat=new T.MeshLambertMaterial({map,emissiveMap:map,emissive:0x57524b})
    marks.set(name,mat);return mat
  }
  for(const b of data.buildings){
    if(!plans[b.id])continue
    const [type,H,color]=plans[b.id]
    Object.assign(b,{h:H,color,style:'plaster',roofTint:0x535657})
    if(type==='music')b.portal={left:.65,right:4.93,top:6.73}
    b.elevation=c=>{
      const {p,q,L,dx,dz}=c
      const main=b.shop&&Math.hypot(p[0]-b.shop[0][0],p[1]-b.shop[0][1])<.06&&Math.hypot(q[0]-b.shop[1][0],q[1]-b.shop[1][1])<.06
      const corner=type==='hotel'&&p[0]<-68&&q[0]<-67&&p[1]>-294&&q[1]>-294&&L>4
      const side=type==='round'&&dz>.97&&L>30||type==='hotel'&&dz>.97&&L>25
      const garden=['garden','hall','wing'].includes(type)&&((dz>.96&&L>4)||(b.id==='99014120'&&dx<-.96))
      const dial=type==='clock'&&p[0]>191&&p[0]<192&&q[0]>196
      const bend=type==='corner'&&L<3&&p[0]>186&&dz<-.6
      const frontage=type==='corner'&&dx<-.96&&L>43||type==='clock'&&dx>.97&&L>17
      const across=type==='copper'&&p[1]>-327&&q[1]>-328&&L>3||type==='stucco'&&p[1]<-296&&q[1]<-296&&dx<-.5
      if(!main&&!side&&!corner&&!garden&&!frontage&&!dial&&!bend&&!across)return false
      const e=elevation(c)
      const {mid:m,ivory:I,iron,gray,h,box,strip,wall,arch,gable,windowAt:win,pilaster:pil,balcony,shop,base}=e
      function sign(x,y,w,bg=b.business?.color,name=b.business?.name,t=.68,v=.35){
        if(!name)return
        box(x,y,v-.061,w+.06,t+.05,.115,0x645748)
        c.panel(lettering(name,bg),{cols:1,rows:1},0,x,y-t/2,v+.01,w,t)
      }
      const spread=(n,f,left=0,right=L)=>{for(let i=0;i<n;i++)f(left+(i+.5)*(right-left)/n,i,(right-left)/n)}
      base(.46)
      if(type==='copper'){
        const red=0x9b4931,shade=0x743b29
        const small=L<5
        wall(m,.42,L,3.98,.02,0xc17a52)
        for(let i=1;i<=9;i++)strip(.43+i*.41,.044,.032,0xf2bc89)
        for(const y of [4.32,4.59,9.12,9.33,12.76,13.43])strip(y,.156,.246,red)
        strip(h-.19,.226,.433,shade)
        spread(Math.round(L/.57),x=>box(x,h-.63,.234,.217,.437,.24,red,true))
        const n=small?1:Math.round(L/3.89)
        spread(n,(x,i,s)=>{
          const w=small?1.86:Math.min(1.69,s*.59)
          win(x,small?.126:.86,w,small?3.29:2.43,1,0,small?red:I,small?57:4)
          win(x,small?4.77:5.21,w,small?3.22:2.79,1,0,I,4)
          if(small){
            balcony(x,4.8,2.34,0,red)
            gable(x,8.29,w+.84,.53,.217,red,shade)
          }else{
            strip(8.27,.13,.163,red,x,w+.97)
            arch(x,8.32,w*.791,.51,.167,shade,.139,red)
          }
          win(x,10.06,w,2.11,1,0,I,4)
          for(const k of [-1,1])box(x+k*(w*.5+.159),11.04,.102,.164,2.31,.167,red)
        })
        for(const x of [.195,L-.195])pil(x,.41,h-.98,.354,true,0,red)
      }
      if(type==='stucco'){
        const small=L<3
        wall(m,.36,L,4.56,.024,0xffbc7c)
        for(let j=1;j<=10;j++)strip(.43+j*.414,.041,.034,I)
        for(const y of [4.84,5.08,9.93])strip(y,.177,.29)
        if(small){
          const first=p[0]>213
          const x=first?L:0
          win(m,.13,1.66,3.21,1,0,I,first?57:48)
          win(m,6.01,1.52,2.66,2)
          pil(first?.172:L-.172,.32,h-.7,.336,true)
          box(m,h+.46,.064,L,1.23,.43,I)
          if(first){
            arch(x,h+1.12,1.29,.89,.34,I,.212,0xddd2c1)
            gable(x,h+.62,2.44,.78,.458,I)
          }
        }else if(main){
          spread(4,(x,i)=>{win(x,6.12,1.41,2.69,2);if(i>1)win(x,1.35,1.38,2.35,1)})
        }else{
          for(const k of [-1,1]){
            spread(5,x=>{win(x,1.19,1.64,2.73,1);win(x,5.98,1.57,2.79,2)},k<0?.58:m+7.82,k<0?m-7.82:L-.58)
            for(let i=1;i<6;i++)box(m+k*(7.04+i*2.83),h+.238,-.04,.831,.61,.746,I)
          }
          for(const i of [-1,0,1]){
            const x=m+i*4.29
            const w=i?2.16:3.64
            wall(x,-.3,w,2.89,.064,0x49423d,c.foundation)
            arch(x,2.59,w*.5,.53,.074,I,.093,0x332f2c)
            win(x,3.44,2.11,.891,1,0,I,0)
            win(x,6.03,2.49,2.86,2)
            box(x,h+.36,.073,4.31,.943,.46,I)
            arch(x,h+.69,1.37,i?.581:.997,.38,I,.161,0xddd3c1)
          }
          for(const i of [-1.57,-.5,.5,1.57]){
            const x=m+i*4.29
            pil(x,.34,4.77,.68,true)
            pil(x,5.13,5.86,.68)
            box(x,h+.59,.061,.814,1.343,.826,I)
          }
        }
      }
      if(type==='clock'){
        for(const y of [4.25,4.52,8.48,12.76])strip(y,.149,.27)
        if(dial){
          for(let i=-1;i<=1;i++){
            const x=m+i*2.14
            win(x,.164,1.44,3.13,1,0,I,i===0?49:57)
            win(x,i===0?4.71:5.27,1.26,i===0?2.82:2.22,1)
            win(x,i===0?8.74:9.33,1.24,i===0?2.24:1.65,3)
          }
          balcony(m,8.78,1.94)
          rotunda(e,h,3.42,5.83,0xecd1a3)
          // Projecting dark enamel clock under the central bay.
          for(const k of [-1,1]){
            arch(m,4.17,.837,k*.837,.82,iron,.136,0xe9dcc1)
            box(m+k*.66,4.24,.412,.12,.19,.873,iron)
          }
          for(let j=0;j<12;j++){
            const a=j*Math.PI/6
            box(m+.648*Math.sin(a),4.17+.648*Math.cos(a),.915,.049,.119,.052,iron,false,-a)
          }
          e.line(m,4.17,m-.34,4.41,.94,.068,.07,iron)
          e.line(m,4.17,m+.47,4.5,.94,.049,.06,iron)
          box(m,4.17,.976,.139,.139,.06,iron)
          for(const x of [.21,L-.21])pil(x,.35,h-.68,.41)
        }else{
          const n=main?8:4
          spread(n,(x,i,s)=>{
            const paired=main?[0,2,3,4,5,7].includes(i):i===0||i===3
            if(main&&i===7){
              wall(x,-.61,s-.38,4.65,.066,0x292628,c.foundation)
            }else if(main&&[3,4].includes(i)||!main&&[1,2].includes(i))win(x,.174,1.879,3.36,1,0,I,57)
            else shop(x,s*.758,3,3.53,false,0,.81)
            if(paired){
              for(const k of [-1,1]){
                win(x+k*.789,5.16,1.178,2.4,1)
                win(x+k*.789,9.42,1.18,1.63,3)
              }
              gable(x,7.84,3.39,.47,.21,0xf5dfbd)
            }else{
              win(x,5.07,1.54,2.4,1)
              win(x,8.83,1.51,2.18,3)
              balcony(x,8.95,2.04)
            }
            pil(x-s/2+.24,.32,h-.73,.43)
            if(i%2===0)box(x,h+.244,.036,.581,.566,.593,I)
          })
          pil(L-.244,.32,h-.73,.43)
          spread(Math.ceil(L/.49),x=>box(x,h-.63,.198,.218,.348,.283,I,true))
          for(const y of [h+.12,h+.519])strip(y,.036,.048,iron)
          spread(Math.ceil(L/.251),x=>box(x,h+.286,.043,.033,.438,.037,iron,true))
        }
      }
      if(type==='corner'){
        for(const y of [4.47,4.69,8.76,8.98,12.97])strip(y,.146,.269)
        if(bend){
          const first=p[0]>187
          const center=first?L:0
          win(m,1.12,1.44,2.045,3)
          win(m,5.38,1.42,2.39,4)
          win(m,9.94,1.61,2.29,2)
          pil(first?.204:L-.204,4.51,8.78,.349)
          box(m,h+.52,.075,L,1.25,.515,0xecd7aa)
          strip(h+1.16,.13,.485,I)
          if(first){
            arch(center,h+1.06,1.34,1.42,.51,I,.195,0xecdaa9)
            win(center,h+.09,1.04,1.18,3,.6)
          }
        }else{
          const n=main?6:15
          spread(n,(x,i,s)=>{
            const wide=i%5===0&&i!==0
            const w=wide?2.06:1.56
            if(i===n-1&&!main)win(x,.18,w,2.98,3,0,I,57)
            else win(x,.99,w,2.06,3)
            win(x,5.23,w,2.36,4)
            win(x,9.75,w,2.31,2)
            if(i%5===0){
              pil(x-s*.469,.41,h-.83,.37)
              box(x,h+.35,-.24,.598,.767,.68,I)
            }
            if(i%2===1)box(x,h+.27,-.32,.56,.63,.77,0xe3cead)
          },.391,L-.391)
          pil(L-.237,.41,h-.83,.376)
        }
      }
      if(type==='garden'){
        const n=L>30?15:L>15?7:3
        wall(m,.45,L,3.54,.02,0xf2dab0)
        for(let i=1;i<=8;i++)strip(.43+i*.413,.044,.033,0xdfd5c5)
        for(const y of [4.06,4.37,8.29,8.52,11.74])strip(y,.137,.246)
        spread(n,(x,i,s)=>{
          const center=L>30?i===10:L>15&&i===3
          for(let j=0;j<3;j++){
            if(center&&j===0)win(x,.18,1.51,2.88,2,0,I,57)
            else win(x,j===2&&center?8.74:.94+j*4,1.39,center&&j===2?2.54:2.08,j===1?2:1)
          }
          if(center)balcony(x,8.76,2.63)
          if(L>30&&i===10)for(let k=0;k<2;k++)win(x,4.65+k*3.48,1.7,3.47,1,.199)
          if(center||L>30&&i===2){
            box(x,h+.37,.03,3.21,.85,.66,0xeed4b0)
            gable(x,h+.78,2.61,.71,.43,0xf4deba)
            arch(x,h+.54,.343,.32,.49,I,.109,iron)
          }else if(i%2===0)box(x,h+.22,-.11,.63,.54,.79,0xdbcbba)
        },.64,L-.64)
        for(const x of L>30?[.451,L-.451,L*.331,L*.605]:[.44,L-.44]){
          pil(x,.35,3.67,.66,true)
          pil(x,4.24,h-4.59,.66)
        }
      }
      if(type==='hall'||type==='wing'){
        const central=type==='hall'&&L>10
        const n=central?5:type==='wing'?9:2
        for(const y of [4.25,4.51,8.49,h-1.11])strip(y,.131,.21)
        wall(m,.4,L,3.81,.023,0xffebcc)
        for(let i=1;i<=8;i++)strip(.414+i*.436,.048,.035,0xf7edd9)
        spread(n,(x,i,s)=>{
          if(central){
            win(x,i===2?.14:.61,1.52,i===2?2.49:2.02,3,0,I,i===2?57:4)
            if(i===2){
              gable(x,3.45,3.12,.77,.53,0x897661)
              box(x,.086,.51,3.34,.174,1.36,gray)
            }
            if(i===1||i===3)for(const k of [-1,1])box(x+k*1.058,2.31,.136,.343,.59,.19,iron)
          }else win(x,.84,1.38,2.19,1)
          win(x,5.04,1.46,2.56,2)
          if(type==='hall')win(x,9.42,1.41,2.35,1)
          if(central){
            strip(8.27,.41,.141,I,x,1.89)
            strip(8.27,.24,.155,0xccad88,x,1.67)
          }
        },.64,L-.64)
        if(central){
          for(let j=0;j<=5;j++){
            const x=.64+j*(L-1.28)/5
            pil(x,.31,4.09,.97,true)
            column(e,x,4.39,8.64)
          }
          for(const [a,t,d] of [[4.29,.29,1.24],[4.54,.14,1.33],[12.89,.32,1.29],[13.31,.58,1.17],[13.76,.14,1.32],[14.07,.26,1.49]])strip(a,t,d)
          gable(m,h-.22,L+.97,2.62,1.29,0xe3d5b9)
          gable(m,h-.03,L-1.37,2.02,1.43,0xcac0ac)
          spread(39,x=>box(x,h-.41,1.47,.19,.28,.19,I,true))
        }
      }
      if(garden&&L>12)c.address(.819,2.29,.37)
      if(type==='round'){
        wall(m,.43,L,3.54,.02,0xffdfa8)
        for(let i=1;i<=7;i++)strip(.43+i*.417,.035,.034,0xe6cc9f)
        for(const y of [4.23,4.52,8.35,8.69,12.59])strip(y,.137,.237)
        const n=main?15:11
        spread(n,(x,i,s)=>{
          const end=main?i===n-1:i===0
          for(let j=0;j<2;j++)win(x,5.1+j*4.08,1.51,2.44,j===0?2:1)
          if(end){
            shop(x,1.67,0,2.81,true)
            if(main)sign(x-.64,3.41,4.13)
            gable(x,7.94,s-.5,.45,.26)
          }else if(main&&i>8)shop(x,s-.38,0,3.08)
          else win(x,.78,1.61,2.31,1)
          if(i%4===0||end)pil(x-s*.448,4.37,h-4.77,.41)
          if(i%2===0)box(x,h+.22,0,.61,.58,.75,I)
        },.37,L-.37)
        for(const x of [.28,L-.28])pil(x,.4,h-.74,.48,true)
      }
      if(type==='orange'){
        const cream=0xfff0d7
        wall(m,.41,L,3.91,.023,0xee8e3f)
        for(let j=0;j<10;j++)strip(.54+j*.387,.028,.034,0xffc686)
        for(const y of [4.51,8.46,8.77,12.34,12.63])strip(y,.15,.22,cream)
        spread(86,x=>box(x,12.45,.242,.118,.41,.13,I,true))
        for(const center of [m*.342,L-m*.342]){
          box(center,6.69,.13,4.98,13.43,.271,0xe8893f)
          pil(center-2.27,.14,13.43,.45,false,.19)
          pil(center+2.27,.14,13.43,.45,false,.19)
          gable(center,h+.09,5.44,1.04,.375,0xffefd7)
          for(const k of [-1,1])box(center+2.18*k,h+.44,.23,.49,.79,.51,I)
          win(center,5.16,1.78,2.41,2,.29)
          win(center,9.42,1.78,2.33,2,.29)
          shop(center,1.89,3,3.33,true,.27)
        }
        for(const [a,d,n] of [[.34,m*.342-2.54,2],[m*.342+2.54,L-m*.342-2.54,10],[L-m*.342+2.54,L-.34,2]]){
          spread(n,(x,i,s)=>{
            win(x,5.14,1.39,2.25,2)
            win(x,9.46,1.38,2.19,1)
            if(i%2===0)shop(x+s/2,1.68*s,3,3.22,false,0,.74)
          },a,d)
        }
        for(const x of [1.32,L-1.32])balcony(x,9.23,2.37)
      }
      if(type==='peach'){
        wall(m,.31,L,3.92,.025,0xf5b783)
        for(const y of [4.28,7.84,8.15,11.06])strip(y,.149,.246)
        spread(11,(x,i,s)=>{
          win(x,4.98,1.34,2.13,1)
          win(x,8.63,1.27,1.96,2)
          if([3,5,7].includes(i))shop(x,s-.44,3,3.07,i===5)
          else win(x,.59,1.54,1.93,3,0,I,48+i%8)
        },.35,L-.35)
        for(const x of [.31,L-.31])pil(x,.32,h-.67,.52,true)
        spread(52,x=>box(x,10.94,.18,.18,.28,.14,I,true))
      }
      if(type==='hotel'){
        if(corner){
          const diag=dx>.55&&dz>.33
          box(m,h*.5,.048,L,h,.107,0xe6d6ad)
          strip(4.01,.31,.39);strip(h-.78,.28,.42)
          for(let j=0;j<4;j++)for(const k of [-1,1])win(m+k*.68,4.63+j*3.47,.95,2.42,0,.074)
          if(diag){
            win(m,.18,1.48,2.94,2,.07,I,57)
            rotunda(e,h,3.01,4.82,0xeee0bf)
          }else win(m,.65,1.62,2.32,1,.063)
        }else{
          wall(m,.37,L,3.58,.021,0xffcf94)
          for(const y of [4,4.32,7.58,h-1.11])strip(y,.149,.214)
          const n=side?10:21
          spread(n,(x,i,s)=>{
            const emphasis=i%6===2
            if(emphasis){
              for(const k of [-1,1])pil(x+k*s*.78,4.36,h-4.94,.39)
              for(let j=0;j<3;j++)balcony(x,7.86+3.46*j,2.11,0,gray)
            }
            for(let j=0;j<4;j++)win(x,(emphasis&&j?4.4:5.01)+j*3.46,1.39,emphasis&&j?2.65:2.04,emphasis?2:0)
            if(main&&i<6)shop(x,s*.769,3,2.91,i===2)
            else win(x,.72,1.67,2.31,1)
          })
          if(main)sign(L*2.5/n,3.46,4.52)
          spread(Math.ceil(L/.68),x=>box(x,h-.63,.193,.24,.31,.28,I,true))
        }
      }
      if(type==='twin'){
        const col=b.id==='99190274'?0xfff9ec:0xffe9cf
        for(const k of [-1,1]){
          const x=m+k*(m+1.91)/2,w=m-2.65
          const edge=m+k*(m-.46)
          pil(edge,.15,h+.32,.78,false,0,col)
          pil(m+k*1.52,.04,h+1.13,.53,false,0,col)
          for(const [a,y] of [[edge,h+.54],[m+k*1.52,h+1.44],[m,h+3.46]]){
            box(a,y,.11,.58,.76,.7,col);strip(y+.27,.15,.91,I,a,.86,-.27)
            gable(a,y+.39,.62,.22,.35,col)
          }
          shop(x,w,b.num==='10'?0:3,3.8,false,0,.24)
          for(let i=1;i<5;i++)box(x+(i/5-.5)*w,2,.132,.093,3.58,.086,I)
          strip(3.12,.09,.18,I,x,w)
          spread(5,(a,i,s)=>win(a,4.87,s-.035,2.77,0,0,I,2+4*(i%3)),x-w/2,x+w/2)
          strip(6.88,.08,.14,I,x,w)
          if(k>0)sign(x,4.28,w*.83)
          if(b.num==='14'){
            const tint=k>0?0x823326:0x50342b
            box(x,3.58,.59,w+.1,.102,1.18,tint)
            box(x,3.449,1.16,w+.11,.29,.097,tint)
            strip(3.393,.035,.035,0xdaa360,x,w,1.213)
          }
        }
        strip(4.71,.19,.3)
        box(m,h+.68,.05,2.76,1.94,.39,col)
        gable(m,h+1.54,2.93,1.82,.29,col)
        win(m,h+.29,.93,.9,3,.27)
        win(m,4.97,1.43,2.53,2)
        shop(m,1.78,0,3.18,true)
        gable(m,3.24,2.12,.5,.28,col)
        for(let i=0;i<9;i++)for(const k of [-1,1])strip(4.9+i*.42,.071,.19,col,m+k*1.11,.41)
        for(const a of [-1,1]){
          const x=m+a*(m+1.91)/2
          for(let j=0;j<2;j++)strip(h+.18+j*.32,.037,.058,iron,x,m-2.11)
          spread(28,u=>box(u,h+.303,.053,.025,.423,.031,iron,true),x-(m-2.11)/2,x+(m-2.11)/2)
        }
      }
      if(type==='lace'){
        wall(m,.5,L,3.74,.026,0xeed6aa)
        for(let j=0;j<10;j++)strip(.58+.35*j,.036,.033,I)
        for(const y of [4.1,4.35,8.48,12.35])strip(y,.18,.27)
        spread(7,(x,i,s)=>{
          const center=i===3
          if(i===1||i===5)shop(x,1.58,0,3.12,true)
          else if(center)win(x,.23,1.64,2.28,3,0,I,57)
          else shop(x,1.56,3,3.12,false,0,.73)
          for(const y of [4.43,8.56]){
            const low=center||y===8.56&&[1,5].includes(i)
            win(x,y+(low?.12:.69),1.44,low?2.97:2.4,2)
            if(low)balcony(x,y+.12,center?2.92:2.04)
            arch(x,y+3.34,.66,.18,.18,I,.085,0)
          }
          if([0,2,3,4,6].includes(i))pil(x-s*.459,4.27,8.48,.404)
          if([0,1,5,6].includes(i))box(x,h+.23,0,.73,.65,.79,I)
        })
        pil(L-.14,4.27,8.48,.4)
        strip(h+.28,.62,.41,I,m,6.6)
        strip(h+.74,.65,.43,I,m,3.09)
        arch(m,h+.87,1.31,.84,.19,I,.2,I)
        for(const s of [-1,1])arch(m,h+.84,.49,s*.49,.48,gray,.087,iron)
        sign(L*1.5/7,3.62,3.91)
      }
      if(type==='music'){
        wall((L+4.93)/2,-.18,L-4.93,8.31,.023,0xffdfa7)
        wall(.325,-.18,.65,8.31,.023,0xffdfa7)
        wall(2.79,6.73,4.28,1.4,.023,0xffdfa7)
        strip(4.31,.18,.27,I,(L+5.1)/2,L-5.1);strip(8.13,.18,.21)
        const center=L*.523
        box(center,8.21,.123,8.39,7.91,.31,I)
        gable(center,h-.09,8.98,1.44,.36,I)
        for(const s of [-1,1])arch(center,h+.22,.315,s*.315,.48,I,.096,iron)
        const a=2.79
        passage(e)
        arch(a,4.64,2.14,2.09,.106,I,.21,0)
        for(const s of [-1,1])pil(a+s*2.169,0,4.68,.22)
        win(a,8.29,1.42,2.51,1);balcony(a,8.27,1.93,0,gray)
        for(let i=-6;i<=6;i++){
          const x=center+i*3.05,v=Math.abs(i)<2?.31:0
          if(i===0){
            shop(x,1.65,1,2.49,true,.08);arch(x,2.51,.86,.75,.19,I,.123,0xded7c7)
            sign(x,3.77,4.07,'#e6e2d7')
          }else shop(x,2.79,1,3.38,false,0,.47)
          win(x,5.08,1.42,2.21,1,v)
          win(x,i?8.85:8.33,1.39,i?2.14:2.64,i?1:4,v)
          if(!i)balcony(x,8.3,2.18,v)
        }
      }
      if(type==='ochre'){
        wall(m,.4,L,3.87,.024,0xb99772, c.foundation)
        for(let i=1;i<=5;i++)strip(.41+i*.63,.037,.033,0xc1aa8c)
        for(const y of [4.25,7.98,11.19])strip(y,.14,.204)
        spread(13,(x,i,s)=>{
          const door=[2,6,10].includes(i)
          shop(x,door?1.58:1.99,3,3.06,door,0,.75)
          win(x,5.08,1.31,1.99,1)
          win(x,door?8.13:8.72,1.25,door?2.02:1.43,3)
          if(door)balcony(x,8.16,1.88)
        },.37,L-.37)
      }
      if(type==='bank'){
        const east=b.id==='239325954',n=east?5:4
        for(const y of [4.34,4.59,8.73,12.72])strip(y,.171,.282)
        spread(n,(x,i,s)=>{
          const end=i===0||i===n-1
          if(end){
            if(east)for(let k=-1;k<=1;k++)win(x+k*1.47,.24,1.44,3.08,1,0,I,57)
            else shop(x,s*.67,3,3.27,i===n-1)
            if(!east&&i===n-1)sign(x,3.78,s*.62)
          }else shop(x,s*.781,east?0:3,3.54,false,0,east?.89:.68)
          for(let j=-1;j<=1;j++){
            const a=x+s*.203*j
            if(!east&&!end&&j!==0)continue
            win(a,5.12,!east&&!end?2.34:1.26,east&&!end?2.17:2.62,east&&!end?3:2)
            win(a,9.43,!east&&!end?2.29:1.26,2.26,2)
          }
          if(end||i===Math.floor(n/2)){
            strip(h+.17,.52,.33,I,x,s-.6)
            gable(x,8.085,s*.67,.51,.271,I)
          }
          if(!i)pil(.51,.29,h-.71,.821,true)
          pil(x+s/2-.49,.29,h-.71,.821,true)
          if(i>0)pil(x-s/2+.5,4.52,h-4.91,.65,true)
        })
      }
      if(main)c.address(.76,2.38,.415)
      return true
    }
  }
}

// Recessed gateway on Lenin 13. Only the facade is modelled, the courtyard is closed.
function passage({point,face,roofing,box,b,wall,foundation}){
  const {left:a,right:d,top}=b.portal,x=(a+d)/2
  const surface=(ps,color)=>face(roofing,ps.map(p=>point(...p)),new Array(ps.length*2).fill(0),color)
  let u=d,t=4.64
  for(let i=1;i<=24;i++){
    const z=x+2.14*Math.cos(i*Math.PI/24),y=4.64+2.09*Math.sin(i*Math.PI/24)
    surface([[z,y,.021],[u,t,.021],[u,top,.021],[z,top,.021]],0xe3c798)
    surface([[u,t,0],[z,y,0],[z,y,-5.7],[u,t,-5.7]],0x947d61)
    u=z;t=y
  }
  for(const z of [a,d]){
    surface([[z,-.8,0],[z,4.64,0],[z,4.64,-5.7],[z,-.8,-5.7]],0xa28b6c)
    box(z,.285,-2.83,.112,.622,5.66,0x695346)
  }
  box(x,.031,-2.84,4.24,.146,5.68,0x796f63)
  wall(x,-.75,4.31,7.59,-5.66,0x625746,foundation)
  for(let i=0;i<27;i++)box(a+.078+i*.158,1.64,-3.3,.047,3.22,.051,0x292929)
  for(const h of [.21,1.45,3.06])box(x,h,-3.3,4.28,.094,.084,0x302d28)
}

// Open octagonal lantern over the chamfered corner. Its base extends into the roof.
function rotunda({mid,point,roofing,face,ivory},y,r,H,col){
  const at=(i,t,R)=>point(mid+R*Math.sin((i+.5)*Math.PI/4),y+t,R*Math.cos((i+.5)*Math.PI/4)-r*.76)
  function ring(t,w,R,color){
    for(let i=0;i<8;i++){
      face(roofing,[at(i,t,R),at(i+1,t,R),at(i+1,t+w,R),at(i,t+w,R)],[0,0,0,0,0,0,0,0],color)
      face(roofing,[at(i,t+w,R),at(i+1,t+w,R),at(0,t+w,0)],[0,0,0,0,0,0],color)
    }
  }
  ring(-.57,H*.37+.57,r,col);ring(.29,.21,r*1.07,ivory);ring(H*.37,.28,r*.92,ivory)
  for(let i=0;i<8;i++){
    const P=(u,t,v)=>{const a=at(i,t,r*.641);return [a[0]+u,a[1],a[2]+v]}
    for(let j=0;j<8;j++){
      const pos=(n,t)=>P(.216*Math.sin(n*Math.PI/4),t,.216*Math.cos(n*Math.PI/4))
      face(roofing,[pos(j,H*.38),pos(j+1,H*.38),pos(j+1,H),pos(j,H)],[0,0,0,0,0,0,0,0],ivory)
    }
  }
  ring(H-.26,.22,r*.76,col);ring(H-.04,.135,r*.819,ivory);ring(H+.095,.121,r*.82,0x55585a)
}

function column({point,face,roofing,box,ivory},x,y,H){
  const at=(i,t,r)=>point(x+r*Math.sin(i*Math.PI/10),y+t,.673+r*Math.cos(i*Math.PI/10))
  const profile=[[0,.574],[.24,.574],[.29,.468],[.38,.51],[.46,.449],[H-.78,.382],[H-.72,.445],[H-.62,.412],[H-.26,.584],[H-.15,.584]]
  for(let n=1;n<profile.length;n++){
    const [a,r]=profile[n-1],[b,s]=profile[n]
    for(let i=0;i<20;i++)face(roofing,[at(i,a,r),at(i+1,a,r),at(i+1,b,s),at(i,b,s)],[0,0,0,0,0,0,0,0],ivory)
  }
  box(x,y+H-.084,.674,1.25,.17,1.25,ivory)
}
