export function furniture(T,scene,data,kit,obstacles,tex){
  const {box,ball,pole,part,beam}=kit
  const {hypot,cos,sin,atan2,PI}=Math
  const iron=0x293537,gold=0xb49861,timber=0x98603f,linen=0xe6d7b6,cream=0xead6ae
  const glass=new T.MeshStandardMaterial({color:0x82b3bb,transparent:true,opacity:.32,roughness:.17,depthWrite:false})
  const plaques=new Map()
  function frame(x,z,a){
    const c=cos(a),s=sin(a)
    const p=(u,v)=>[x+c*u-s*v,z+s*u+c*v]
    function block(u,y,v,w,h,d,col,roll=0,tilt=0,mat){
      const [X,Z]=p(u,v);part('box',X,y,Z,w,h,d,col,a,tilt,roll,mat)
    }
    function post(u,y,v,w,h,col){const [X,Z]=p(u,v);pole(X,y,Z,w,h,w,col)}
    function stop(u,v,r){obstacles.push([...p(u,v),r])}
    function sign(u,y,v,w,h,str,bg,fg='#fff4d9',font='Georgia'){
      const key=[str,bg,fg,font,w/h].join()
      if(!plaques.has(key)){
        const canvas=document.createElement('canvas')
        canvas.width=1024;canvas.height=Math.round(1024*h/w)
        const g=canvas.getContext('2d'),H=canvas.height
        g.fillStyle=bg;g.fillRect(0,0,1024,H)
        g.strokeStyle=fg;g.lineWidth=2;g.strokeRect(7,6,1010,H-12)
        g.fillStyle=fg;g.textAlign='center';g.textBaseline='middle'
        g.font='600 '+Math.floor(H*.54)+'px '+font
        g.fillText(str,512,H*.52,945)
        const map=new T.CanvasTexture(canvas)
        map.anisotropy=8;map.colorSpace=T.SRGBColorSpace
        plaques.set(key,new T.MeshLambertMaterial({map,emissiveMap:map,emissive:0x828282,side:T.DoubleSide}))
      }
      const m=new T.Mesh(new T.PlaneGeometry(w,h),plaques.get(key)),[X,Z]=p(u,v)
      m.rotation.y=-a;m.position.set(X,y,Z);scene.add(m)
    }
    function planter(u,v){
      const [X,Z]=p(u,v)
      block(u,.29,v,.84,.55,.81,0x514b43)
      for(let j=0;j<4;j++)block(u,.16+.104*j,v,.88,.084,.85,timber)
      for(let j=0;j<28;j++){
        const t=j*2.4,r=.29*sin(t*4)
        ball(X+cos(t)*r,.644+.103*cos(j*.4),Z+sin(t)*r,.246,.235,.207,j%3?0x365433:0x526d32)
        ball(X+cos(t)*r,.76+.113*cos(j*.4),Z+sin(t)*r,.071,.055,.058,j%3?0xac2541:0xefb3ad)
      }
      stop(u,v,.44)
    }
    function bin(u,v){
      post(u,.39,v,.47,.74,iron);post(u,.785,v,.51,.069,0x545450);post(u,.824,v,.374,.013,0x191918)
      for(let j=0;j<13;j++){
        const a=j*PI*2/13
        post(u+.233*cos(a),.413,v+.233*sin(a),.043,.595,timber)
      }
      stop(u,v,.244)
    }
    function cafe(u,v,tint){
      const [X,Z]=p(u,v)
      post(u,1.35,v,.052,2.7,iron)
      post(u,.745,v,.855,.075,timber);post(u,.066,v,.52,.11,iron)
      part('cone',X,2.58,Z,3.54,.66,3.54,tint,a)
      post(u,2.94,v,.087,.13,iron)
      for(let i=0;i<12;i++){
        const t=i*PI/6
        beam([X,2.89,Z],[X+1.73*cos(t),2.24,Z+1.73*sin(t)],.026,cream)
        const [U,V]=p(u+1.7*cos(t),v+1.7*sin(t))
        box(U,2.185,V,.92,.16,.03,tint,a+t+PI/2)
      }
      stop(u,v,.44)
      for(const k of [-1,1]){
        const du=u+k*.78
        block(du,.44,v,.45,.06,.47,timber)
        for(let i=0;i<3;i++)block(du+k*.206,.66+i*.095,v,.044,.077,.47,timber)
        for(const m of [-1,1])for(const n of [-1,1]){
          const high=m===k
          post(du+.196*m,high?.438:.214,v+n*.181,.031,high?.87:.42,iron)
        }
        stop(du,v,.28)
        post(u+.24*k,.83,v,.104,.11,0xf5ebd6)
      }
    }
    return {p,block,post,stop,sign,planter,bin,cafe}
  }
  // The railing follows exactly the same closed, concave ring as player movement.
  const path=data.bounds
  let nextSign=9
  for(let i=0;i<path.length;i++){
    const [x,z]=path[i],[X,Z]=path[(i+1)%path.length]
    const len=hypot(X-x,Z-z),a=atan2(Z-z,X-x)
    if(len<.01)continue
    const n=Math.ceil(len/2.5),w=len/n
    const {block,post,sign}=frame(x,z,a)
    for(let j=0;j<n;j++){
      const left=j*w,u=left+w/2
      block(left,.77,0,.117,1.74,.117,iron)
      block(left,1.67,0,.156,.085,.156,gold)
      block(left,.125,0,.219,.31,.219,0x605f59)
      for(const y of [.23,1.24,1.48])block(u,y,0,w+.022,.057,.058,iron)
      const bars=Math.ceil(w/.21)
      for(let k=1;k<bars;k++)block(left+w*k/bars,.834,0,.028,1.29,.032,iron)
      nextSign-=w
      if(nextSign<=0&&w>1.3){
        block(u,1.14,0,1.33,.375,.097,0x3e423a)
        sign(u,1.14,.055,1.3,.345,'ГРАНИЦА ПРОГУЛКИ','#303b37','#ffe2a6','Segoe UI')
        nextSign=49
      }
    }
  }
  for(const [name,x,z,a,tram] of data.stops){
    const {block,post,sign,stop,bin}=frame(x,z,a)
    const tint=tram?0x703732:0x30414d
    for(const k of [-1,1]){
      for(const v of [-.79,.65]){block(k*2.26,1.21,v,.085,2.47,.085,tint);stop(k*2.26,v,.064)}
      block(k*2.26,1.28,-.06,.046,1.98,1.4,0xffffff,0,0,glass)
      block(k*2.26,1,-.06,.07,.07,1.53,tint)
      stop(k*2.26,-.04,.34)
    }
    block(0,2.495,0,4.96,.14,2.07,tint,0,-.045)
    block(0,2.39,.96,4.76,.31,.09,tint)
    block(0,2.39,-.96,4.76,.31,.09,tint)
    frame(x,z,a+PI).sign(0,2.39,1.016,4.65,.302,name.toUpperCase(),'#244151','#ffffff','Segoe UI')
    sign(0,2.39,1.016,4.65,.302,name.toUpperCase(),'#244151','#ffffff','Segoe UI')
    for(let i=-2;i<=2;i++){
      block(i*1.1,1.17,-.786,.058,2.32,.058,tint)
      stop(i*1.1,-.786,.46)
    }
    block(0,1.22,-.8,4.53,2.22,.035,0xffffff,0,0,glass)
    for(const y of [.22,1,2.26])block(0,y,-.77,4.53,.045,.055,tint)
    for(let k=0;k<5;k++)block(-.45,.49,-.56+.097*k,2.82,.05,.083,timber)
    for(const k of [-1.57,.67])block(k,.23,-.33,.087,.49,.39,iron)
    block(1.59,1.45,-.66,.84,1.45,.084,0xd7d4be)
    sign(1.59,1.99,-.61,.812,.25,tram?'ТРАМВАЙ':'АВТОБУС','#245471','#ffffff','Segoe UI')
    for(let i=0;i<12;i++)block(1.59,1.78-i*.071,-.61,.62,.021,.015,i%4?0x80888a:0x305477)
    post(2.83,1.42,.51,.071,2.84,iron)
    block(2.83,2.67,.51,.58,.77,.081,0x0d579b)
    block(2.83,2.72,.56,.47,.53,.034,0xf1eddd)
    block(2.83,2.72,.58,.31,.24,.033,iron)
    block(2.83,2.748,.606,.232,.102,.016,0xe5efed)
    stop(2.83,.51,.065);bin(-2.87,.01)
  }
  for(const b of data.buildings){
    if(!b.business||!b.shop)continue
    const [[x,z],[X,Z]]=b.shop,L=hypot(X-x,Z-z),a=atan2(Z-z,X-x)
    const span=(L-.36)/Math.max(1,Math.round((L-.52)/(b.levels<=4?3.04:3.47)))
    const bays=Math.round((L-.36)/span),floor=b.h/b.levels
    const n=Math.min(bays,Math.max(3,Math.round(4*floor/span))),u=.18+(Math.floor((bays-n)/2)+n/2)*span
    const {block,post,planter,sign,cafe,stop}=frame(x+cos(a)*u,z+sin(a)*u,a)
    const H=Math.min(4.2,floor-.13),w=span*n
    const {name,color,kind}=b.business
    const tint=parseInt(color.slice(1),16)
    if(!b.elevation){
      const broad=Math.min(w*.78,Math.max(4.36,name.length*.52))
      block(0,H-.403,.274,broad+.12,.73,.147,tint)
      sign(0,H-.403,.353,broad,.68,name.toUpperCase(),color,'#ffecbc',kind==='music'?'Georgia':'Segoe UI')
      for(const k of [-1,1]){
        const U=k*w*.267
        block(U,H-.897,.635,w*.288,.075,.99,tint,0,.24)
        block(U,H-1.08,1.116,w*.288,.179,.064,tint)
        block(U,H-1.13,1.153,w*.289,.027,.02,cream)
        for(const j of [-1,1])block(U+j*w*.133,H-1.07,.6,.034,.039,.9,iron,0,-.24)
      }
    }
    if(b.street==='улица Ленина'&&b.x>-180){
      for(const k of [-1,1])planter(k*w*.42,1.05)
      if(['cafe','bistro','restaurant'].includes(kind)){
        for(const s of [-1,1])cafe(s*3.1,3.46,s>0?tint:linen)
        block(1.57,.59,1.7,.73,1.15,.053,timber,0,-.12)
        sign(1.57,.64,1.831,.64,.55,'МЕНЮ','#23342e')
        stop(1.57,1.7,.31)
      }
    }
  }
  for(const [name,w,pts,kind] of data.paths){
    if(kind!=='pedestrian'||!name)continue
    const total=pts.slice(1).reduce((s,[x,z],i)=>s+hypot(x-pts[i][0],z-pts[i][1]),0)
    if(total<35)continue
    let at=12
    for(let i=1;i<pts.length;i++){
      const [x,z]=pts[i-1],[X,Z]=pts[i],a=atan2(Z-z,X-x),len=hypot(X-x,Z-z)
      while(at<len){
        const {bin,planter,block,post,stop}=frame(x+at*cos(a),z+at*sin(a),a)
        const side=i%2?1:-1
        bin(0,side*(w*.5-.25))
        planter(1.46,side*(w*.5-.25))
        if(i%3===0)for(let k=0;k<3;k++){
          const v=-side*(w*.5-.35)
          for(const j of [-1,1])post(k*1.35+j*.36,.38,v,.05,.76,iron)
          block(k*1.35,.76,v,.78,.05,.05,iron);stop(k*1.35,v,.36)
        }
        at+=32
      }
      at-=len
    }
  }
}
