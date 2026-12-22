import {statue} from 'location/square'

export function tenisheva(T,scene,data,kit,tex,level,obstacles){
  const {cos,sin,PI}=Math
  const house=data.buildings.find(b=>b.id==='78357381')
  const plaster=0xe6b963,cream=0xfff4dd,limestone=0xcebea7,iron=0x424649
  const pane=0x495764
  const sheet=(name)=>new T.MeshLambertMaterial({map:tex(name),side:T.DoubleSide})
  const glass=sheet('windows.png'),store=sheet('commercial.png')
  const limestoneMat=new T.MeshStandardMaterial({map:tex('concrete_wall_004_Diffuse.jpg'),normalMap:tex('concrete_wall_004_nor_gl.jpg',false),normalScale:new T.Vector2(.29,.29),roughness:.84})
  const showroom=new T.MeshStandardMaterial({color:0x9ab8cd,roughness:.18,transparent:true,opacity:.18,depthWrite:false})
  function frame(x,z,a,h){
    const c=cos(a),s=sin(a)
    const p=(u,v)=>[x+c*u-s*v,z+s*u+c*v]
    const base=(u,v)=>level(...p(u,v))-h
    function add(kind,u,y,v,w,t,d,color,angle=0,rx=0){
      const [X,Z]=p(u,v)
      const mineral=(color===limestone || (color===cream&&x===178.52))&&kind==='box'
      kit.part(kind==='box'?'rigidBox':kind,X,y-base(u,v),Z,w,t,d,color,a,rx,angle,mineral?limestoneMat:undefined)
    }
    const box=(...args)=>add('box',...args)
    function plate(u,y,v,w,t,material,uv){
      const g=new T.PlaneGeometry(w,t)
      if(uv){
        const [l,b,r,top]=uv
        g.setAttribute('uv',new T.Float32BufferAttribute([l,top,r,top,l,b,r,b],2))
      }
      const m=new T.Mesh(g,material),[X,Z]=p(u,v)
      m.rotation.y=-a;m.position.set(X,y-base(u,v),Z)
      m.userData.rigid=true;scene.add(m)
    }
    function sign(u,y,v,w,t,lines,bg,fg){
      const cv=document.createElement('canvas'),g=cv.getContext('2d')
      cv.width=768;cv.height=Math.round(768*t/w)
      const H=cv.height/lines.length
      g.fillStyle=bg;g.fillRect(0,0,768,cv.height)
      g.strokeStyle=fg;g.lineWidth=3;g.strokeRect(7,7,754,cv.height-14)
      g.textAlign='center';g.textBaseline='middle';g.fillStyle=fg
      lines.forEach((s,i)=>{g.font='bold '+Math.floor(H*.67)+'px Georgia';g.fillText(s,384,H*(i+.54),720)})
      const map=new T.CanvasTexture(cv)
      map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
      plate(u,y,v,w,t,new T.MeshLambertMaterial({map,emissiveMap:map,emissive:0x747474}))
    }
    return {add,box,plate,sign,p,base}
  }
  if(house){
    const a=Math.atan2(332.01-410.21,143.43-189.96)
    const {box,plate,add,sign,base}=frame(189.96,410.21,a,level(house.x,house.z))
    house.facade=(p,q)=>(q[0]-p[0])*cos(a)+(q[1]-p[1])*sin(a)>1
    house.color='#ffcf80';house.style='plaster';house.h=15.1
    const L=Math.hypot(78.2,46.53),step=L/30
    for(const [y,t,d] of [[4.29,.21,.34],[7.74,.22,.21],[9.46,.21,.14],[11.03,.22,.21],[12.72,.24,.14],[14.58,.23,.27],[14.83,.21,.41],[15.05,.17,.56]])box(L/2,y,d*.39,L,t,d,cream)
    const black=0x2d2926,white=0xf5ebd7
    for(let i=0;i<30;i++){
      const u=(i+.5)*step,f=base(u,.38),r=i%7
      const tower=[4,11,18,25].includes(i)
      box(u,(f+4.18)/2,.08,step+.005,4.18-f,.13,plaster)
      box(u,f+.37,.11,step,.87,.19,0x64594e)
      if(tower){
        box(u,9.78,.24,step+.18,11.86,.42,plaster)
        for(const s of [-1,1]){
          box(u+s*1.41,10.05,.45,.17,12,.23,cream)
          box(u+s*.926,8.94,.496,.13,9.35,.206,cream)
          box(u+s*.78,16.09,.28,1.66,.15,.61,cream,-s*.275)
        }
        add('disc',u,15.14,.49,1.09,.16,1.09,cream,0,PI/2)
        add('disc',u,15.14,.59,.78,.08,.78,plaster,0,PI/2)
        box(u,9.015,.477,1.77,9.06,.062,pane)
        add('disc',u,13.4,.455,1.76,.086,1.76,pane,0,PI/2)
        for(let j=0;j<15;j++){
          const q=(j+.5)*PI/15
          box(u+.949*cos(q),13.39+.949*sin(q),.58,.207,j===7?.34:.19,.29,cream,q-PI/2)
        }
        for(const s of [-1,1])box(u+s*.298,9.33,.548,.055,9.82,.063,white)
        for(let k=0;k<8;k++)box(u,4.48+k*1.27,.55,1.77,.061,.084,white)
        for(const k of [4.29,4.41,14.57])box(u,k,.48,2.44,.115,.39,cream)
        const dh=2.76
        box(u,f+1.36,.213,1.62,dh,.15,black)
        box(u,f+1.27,.304,1.36,2.43,.04,0x56493d)
        box(u+.47,f+1.23,.368,.039,.41,.098,0xc3aa73)
        box(u,f+2.85,.61,1.98,.14,1.03,iron)
        continue
      }
      for(let j=0;j<3;j++){
        const y=5.91+j*3.335,n=(i*17+j*11)%16,col=n%4,row=n>>2
        box(u,y,.074,1.49,2.09,.157,limestone)
        plate(u,y,.163,1.32,1.94,glass,[col*.25+.003,.753-row*.25,col*.25+.247,.997-row*.25])
        box(u,y-1.046,.135,1.64,.148,.36,cream)
        for(const s of [-1,1])box(u+s*.481,y-1.22,.111,.212,.245,.238,cream)
        for(let k=-2;k<=2;k++)box(u+.302*k,y+1.098-.019*k*k,.122,.304,.245,.25,k===0?cream:white,-k*.078)
        if((r===0||r===1)&&j>0){
          const enclosed=i%3===0
          box(u,y-1.03,.554,2.29,.156,1.21,0x9b9589)
          for(const s of [-1,1])box(u+s*.84,y-1.25,.601,.09,.092,1.076,iron,0,-.39)
          if(enclosed){
            box(u,y-.039,.633,2.23,1.96,1.012,0x56383a)
            for(let k=-1;k<=1;k++)box(u+.701*k,y+.23,1.157,.62,1.231,.04,pane)
            box(u,y+1,.65,2.38,.14,1.25,iron)
          }else{
            for(let k=-8;k<=8;k++)box(u+k*.134,y-.52,1.105,.037,.971,.037,iron)
            for(const s of [-1,1])box(u+s*1.08,y-.04,.62,.056,.066,1.074,iron)
            box(u,y-.046,1.105,2.24,.082,.075,iron)
            if(r===0)box(u,y-.58,1.12,2.192,.787,.032,i%2?0x853535:0x808886)
          }
        }
      }
      if(i%4===0){
        add('pole',u-1.228,7.63,.32,.11,14.64,.11,0x8c8580)
        for(let j=1;j<=6;j++)add('pole',u-1.228,j*2.15,.32,.141,.069,.141,iron)
      }
    }
    const stores=[
      [0,4,'МТС','#ab2a29',0],[5,8,'ФОТО  ·  KODAK','#78491e',0],[8,11,'МЫЛОМАН','#274f53',3],
      [12,15,'ЭЛЕКТРОНИКА','#273a4c',0],[15,18,'OZON','#2557a1',0],
      [19,25,'Д О М    О Б У В И','#312b27',3],[26,28,'ТАНЮША','#852e32',0],[28,30,'А П Т Е К А','#286040',0]]
    for(const [l,r,title,bg,row] of stores){
      const u=(l+r)*step/2,w=(r-l)*step-.35,f=base(u,.22),y1=3.54
      const count=l===19?4:1
      for(let j=0;j<count;j++){
        const U=u+w*((j+.5)/count-.5),y0=base(U,.24)+.055
        if(l===19&&j<3){
          const span=w/count
          box(U,1.56,.225,span,3.8,.11,0x211c1a)
          plate(U,1.81,.294,span-.24,3.07,store,[.623,.046,.855,.168])
          for(let k=0;k<4;k++){
            const Y=.58+k*.58
            box(U,Y,.472,span-.18,.046,.42,0x8b7b68)
            for(let i=0;i<6;i++){
              const X=U+(i-2.5)*.64,c=[0x34251d,0xead8b8,0x703821,0x141519,0xbb7757][(i+j+k*2)%5]
              add('ball',X,Y+.084,.48,.358,.096,.156,c)
              add('ball',X+.091,Y+.14,.48,.166,k%2?.212:.141,.149,c)
              box(X,Y+.04,.48,.351,.036,.151,0xcebaa2)
            }
          }
          plate(U,1.827,.708,span-.125,3.284,showroom)
          for(const s of [-1,1])box(U+s*(span*.5-.066),1.78,.482,.133,3.51,.555,black)
          sign(U,3.038,.631,span*.7,.451,[['МУЖСКАЯ ОБУВЬ','ЖЕНСКАЯ ОБУВЬ','СУМКИ'][j]],'#24211c','#f0e2d3')
        }else if(l===19){
          plate(U,(y0+y1)/2,.255,w/count,y1-y0,store,[.28,.01,.58,.174])
          for(let k=0;k<18;k++){
            const q=(k+.5)*PI/18
            box(U+1.343*cos(q),1.856+1.343*sin(q),.449,.246,.216,.56,black,q-PI/2)
          }
          for(const s of [-1,1])box(U+s*1.345,.809,.449,.217,2.1,.56,black)
        }else{
          plate(U,(y0+y1)/2,.254,w/count,y1-y0,store,[.003,.754-row*.25,.997,.923-row*.25])
        }
        box(U,y0,.46,w/count*.2,.136,.66,limestone)
        for(const s of [-1,1])box(U+s*w/count*.496,(y0+y1)/2,.271,.155,y1-y0,.26,cream)
      }
      box(u,3.8,.42,w,.634,.73,iron)
      sign(u,3.8,.799,w-.04,.62,[title],bg,'#f8f2e7')
    }
    sign(L-.75,2.91,.37,1.3,.449,['ТЕНИШЕВОЙ   4'],'#274367','#ffffff')
    for(const [w,t] of [[.28,.841],[.841,.28]])box(L-1.08,3.83,1.035,w,t,.18,0x42c864)
    sign(25.5*step-1.07,1.74,.328,.522,.73,['В ЭТОМ ДОМЕ','НАХОДИЛАСЬ','ЯВОЧНАЯ','КВАРТИРА','ПОДПОЛЬЩИКОВ'],'#484441','#e9dfc2')
  }
  // The park and stepped limestone pedestal face the tram tracks.
  const x=178.52,z=320.49,a=1.033,h=level(x,z)
  const {box,sign,p,add}=frame(x,z,a,h)
  const bronze=0x443f38,edge=0x665c4c
  for(const [y,t,w,d,col] of [[.06,.15,3.92,3.37,0x938a7a],[.195,.132,3.51,2.98,0xb0a594],[.419,.33,3.072,2.41,limestone],[.621,.081,2.881,2.234,cream],[1.339,1.36,2.792,2.16,0xd4cbb9],[2.075,.114,2.847,2.206,limestone],[2.197,.143,2.69,2.074,cream],[2.327,.12,2.451,1.85,bronze]])box(0,y,0,w,t,d,col)
  for(const s of [-1,1]){
    for(let j=0;j<3;j++)box(s*(.611+.118*j),1.031,1.107-j*.009,.12,.933+.202*j,.117,cream)
    for(const k of [-1,1])box(-.246+s*.353,2.727,-.27+k*.349,.107,.702,.115,bronze)
  }
  for(let j=0;j<3;j++)box(0,1.49+j*.109,1.113-j*.01,1.35+.24*j,.121,.113,cream)
  box(0,.981,1.149,1.24,.841,.142,0xd3cabb)
  sign(0,1.13,1.23,1.131,.477,['МИХАИЛ ОСИПОВИЧ','М И К Е Ш И Н','1835  –  1896'],'#353831','#d1bb91')
  box(-.246,3.068,-.27,1.164,.19,.936,bronze)
  box(-.246,3.175,-.27,1.203,.082,.984,edge)
  const [X,Z]=p(-.246,-.34)
  statue(T,scene,X,2.39,Z,1.678,-a,'mikeshin')
  // Miniature of the Millennium of Russia on the sculptor's stand.
  box(.684,3.052,.389,.137,1.337,.148,bronze)
  box(.684,3.707,.389,.61,.082,.56,bronze)
  for(const [y,d,t] of [[3.774,.458,.069],[3.82,.395,.034],[3.86,.352,.067],[3.924,.294,.062],[3.977,.286,.041]])add('disc',.684,y,.389,d,t,d,bronze)
  add('ball',.684,4.048,.389,.217,.217,.217,edge)
  for(let i=0;i<12;i++){
    const q=i*PI/6
    add('ball',.684+.145*cos(q),3.939,.389+.145*sin(q),.057,.115,.054,edge)
  }
  add('ball',.665,4.193,.389,.056,.149,.063,bronze)
  add('ball',.709,4.167,.389,.047,.107,.051,edge)
  box(.716,4.237,.389,.012,.141,.012,edge);box(.716,4.273,.389,.076,.013,.012,edge)
  for(const s of [-1,1]){
    for(let j=0;j<2;j++){
      const u=s*5.42,v=j*4-1.58,f=level(...p(u,v))-h
      box(u,f+.402,v,.614,.124,2.178,iron)
      for(let k=-2;k<=2;k++)box(u+.109*k,f+.495,v,.094,.069,2.24,0x905330)
      for(let k=0;k<4;k++)box(u+s*.26,f+.606+.112*k,v,.073,.091,2.24,0x905330)
      for(const k of [-1,1]){
        box(u,f+.211,v+k*.828,.536,.429,.083,iron)
        box(u+s*.24,f+.661,v+k*.828,.056,.676,.086,iron)
      }
      for(const d of [-.72,0,.72])obstacles.push([...p(u,v+d),.397])
    }
  }
}
