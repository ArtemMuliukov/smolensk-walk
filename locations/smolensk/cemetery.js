// OSM 115865001 / 111798906, family vault 111798904. Individual plots are illustrative.
// Photo references: necropolsociety.ru/cemetery-klinok.html and cemetery-smolensk-polskoe.html
export function cemetery(T,scene,data,tex,obstacles,kit){
  const {box,part,pole}=kit
  const {sin,cos,hypot,PI,atan2}=Math
  const iron=0x343936, rust=0x5c4c40, chalk=0xd4c9b3, grey=0x928c81, earth=0x493a2b
  let state=9155
  const rand=()=>((state=Math.imul(1664525,state)+1013904223>>>0)/4294967296)
  const pick=a=>a[Math.floor(rand()*a.length)]
  const signs=[-1,1]
  function frame(x,z,a){
    const c=cos(a),s=sin(a)
    const point=(u,v)=>[x+u*c-v*s,z+u*s+v*c]
    function block(u,y,v,w,h,d,col,rz=0,type='box',rx=0){
      const [X,Z]=point(u,v)
      part(type,X,y,Z,w,h,d,col,a,rx,rz)
    }
    function stop(u,v,r){obstacles.push([...point(u,v),r])}
    return {block,stop,point}
  }
  function dist(x,z,[u,v],[p,q]){
    const dx=p-u,dz=q-v,t=Math.max(0,Math.min(1,((x-u)*dx+(z-v)*dz)/(dx*dx+dz*dz||1)))
    return hypot(x-u-t*dx,z-v-t*dz)
  }
  function inside(x,z,p){
    let hit=false
    for(let i=0,j=p.length-1;i<p.length;j=i++){
      const [a,b]=p[i],[c,d]=p[j]
      if((b>z)!==(d>z)&&x<a+(z-b)*(c-a)/(d-b))hit=!hit
    }
    return hit
  }
  // Low rails at Klinok, weathered masonry along Uritskogo Street.
  function fence(p,gates,polish){
    for(let i=0;i<p.length;i++){
      const [x,z]=p[i],[u,v]=p[(i+1)%p.length],L=hypot(u-x,v-z)
      if(L<.1)continue
      const a=atan2(v-z,u-x),{block,stop,point}=frame(x,z,a)
      const wall=polish&&z<750&&v<750&&u>x
      const n=Math.ceil(L/.43)
      let start=null
      function section(l,r){
        const d=r-l,mid=(l+r)/2
        if(d<.1)return
        if(d>4){section(l,mid);section(mid,r);return}
        const count=Math.ceil(d/3.25)
        if(wall){
          block(mid,.76,0,d,1.52,.32,0xcac1ab)
          block(mid,.13,0,d,.29,.41,grey)
          block(mid,1.52,0,d,.09,.43,0x6a655b)
        }else{
          for(const y of [.23,.96])block(mid,y,0,d,.048,.045,iron)
          if(!polish)block(mid,.055,0,d,.12,.19,grey)
          const bars=Math.ceil(d/(polish?.41:.275))
          for(let k=0;k<bars;k++)block(l+(k+.5)*d/bars,.61,0,.026,1.05,.026,iron)
        }
        for(let k=0;k<=count;k++){
          const j=l+k*d/count
          if(wall){
            block(j,.83,0,.47,1.66,.47,chalk)
            block(j,1.68,0,.55,.09,.55,grey)
          }else{
            block(j,.62,0,.079,1.24,.079,iron)
            block(j,1.25,0,.115,.07,.115,rust)
          }
        }
        const steps=Math.ceil(d/.82)
        for(let k=0;k<=steps;k++)stop(l+k*d/steps,0,wall?.27:.16)
      }
      for(let j=0;j<=n;j++){
        const [X,Z]=point((j+.5)*L/n,0)
        const gap=j===n||gates.some(([gx,gz,r])=>hypot(gx-X,gz-Z)<r)
        if(!gap&&start===null)start=j*L/n
        if(gap&&start!==null){section(start,j*L/n);start=null}
      }
    }
  }
  function portal(x,z,a,polish){
    const {block,stop}=frame(x,z,a)
    for(const s of signs){
      const u=2.28*s,h=polish?2.36:1.55,w=polish?.64:.23
      block(u,h/2,0,w,h,w,polish?chalk:iron)
      block(u,.18,0,w+.12,.36,w+.12,grey)
      block(u,h,0,w+.13,.13,w+.13,polish?grey:iron)
      if(polish)block(u,h+.22,0,1.07,.35,1.07,0x6c6156,0,'cone')
      stop(u,0,w*.65)
      // Open gate leaves folded back off the path
      for(const y of [.2,1.14])block(u,y,1,.05,.06,2,iron)
      for(let i=1;i<=9;i++)block(u,.73,i*.21,.034,1.28,.034,iron)
      for(const v of [.55,1.22,1.9])stop(u,v,.15)
    }
  }
  function plot(x,z,a,old,detail,railing){
    const {block:b,stop}=frame(x,z,a)
    const stone=pick(old?[0x978e7a,0x706c60,0xaba08b,0x685e56,0x484441]:
      [0x663e39,0x713f39,0x41413f,0x292c2e,0x817d76])
    const H=.86+rand()*.63, w=.58+rand()*.21
    const style=rand(), lean=old?(rand()-.5)*.24:0
    b(0,.1,-.7,.98,.2,.53,stone)
    b(0,.24,-.7,.81,.11,.44,stone)
    stop(0,-.7,.44)
    if(old&&style<.43){
      const color=style<.19?iron:stone,r=color===iron?.069:.145
      b(0,.49,-.7,.54,.42,.42,stone)
      b(0,.7+H*.5,-.7,r,H,r,color,lean)
      b(-sin(lean)*H*.2,.7+H*.71,-.7,H*.53,r,r,color,lean)
      if(detail&&color===iron){
        for(const s of signs){
          b(s*.25*H-sin(lean)*H*.2,.7+H*.71+s*sin(lean)*H*.25,-.7,.048,.18,.074,iron,lean)
          b(0,.7+H*.71,-.7,.38,.032,.04,iron,s*PI/4)
        }
      }
    }else if(old||style<.21){
      b(0,.5,-.7,.6,.44,.47,stone)
      b(0,.74,-.7,.69,.1,.56,stone)
      b(0,.78+H*.5,-.7,.59,H,.59,stone,lean,'taper')
      b(-sin(lean)*H*.5,.78+H,-.7,.4,.11,.4,stone,lean)
    }else{
      b(0,.28+H*.5,-.7,w,H,.16,stone)
      b(0,.3+H,-.7,w,.12,.164,stone,style>.54?.13:0)
      if(detail){
        b(0,.29+H*.71,-.61,.14,.18,.025,0xb5aa94,0,'pole',PI/2)
        b(0,.29+H*.71,-.595,.11,.15,.016,0x514f48,0,'pole',PI/2)
        b(0,.29+H*.42,-.61,w*.69,.21,.022,0x423e38)
      }
    }
    if(style>.7||!detail)b(0,.079,.28,.84,.16,1.54,stone)
    else{
      b(0,.066,.29,.79,.095,1.58,earth)
      for(const s of signs){
        b(.43*s,.095,.29,.08,.19,1.66,grey)
        b(0,.095,.29+.79*s,.83,.19,.09,grey)
      }
      for(let i=0;i<3;i++){
        const u=(rand()-.5)*.47,v=rand()*.97-.18
        b(u,.152,v,.19,.1,.25,pick([0x425732,0x566338,0x596a4c]),rand()*2)
        if(!old||rand()<.25)b(u,.23,v,.088,.072,.088,pick([0xb93634,0xe4c6a9,0xc05e4a]),.5)
      }
    }
    if(railing){
      for(const s of signs){
        for(const t of signs)b(s*.82,.39,t*1.25,.06,.78,.06,iron)
        for(const y of [.18,.66]){
          b(s*.82,y,0,.04,.04,2.52,iron)
          b(0,y,s*1.25,1.67,.04,.04,iron)
        }
        for(let i=-4;i<=4;i++)b(s*.82,.42,i*.245,.022,.51,.022,iron)
        for(let i=-2;i<=2;i++)b(i*.255,.42,s*1.25,.022,.51,.022,iron)
      }
    }
  }
  function vault(){
    const {block:b,stop}=frame(313.75,781.6,PI/2)
    const cream=0xcfc2aa,cap=0x897d6d,base=0x786e5e
    b(0,.41,0,6.12,.84,7.77,base)
    b(0,.89,0,6.21,.16,7.91,grey)
    b(0,2.85,-.71,5.69,3.8,6.13,cream)
    for(let i=0;i<5;i++)b(0,.095+i*.19,5.56-i*.37,3.67,.2,.4,grey)
    for(const s of signs){
      b(s*2.35,.48,4.7,1.01,.96,1.69,base)
      b(s*2.35,1,4.7,1.11,.1,1.82,grey)
      for(const k of [1.32,2.54]){
        const u=s*k
        b(u,2.65,3.4,.51,3.28,.51,chalk,0,'pole')
        for(const y of [1.06,4.24])b(u,y,3.4,.71,.18,.71,cream)
        for(const y of [1.23,4.09])b(u,y,3.4,.62,.16,.62,cream,0,'pole')
      }
      for(let i=0;i<3;i++){
        const v=-2.71+i*1.99
        b(s*2.85,2.74,v,.04,2.75,.71,0xab9e88)
        b(s*2.88,2.74,v,.03,2.56,.54,0xc0b29d)
        b(s*2.93,2.73,v,.09,3.56,.19,cream)
      }
    }
    for(const [w,y,h,d,c] of [[5.97,4.47,.31,7.62,cap],[5.91,4.96,.79,7.53,cream],[6.17,5.4,.12,7.92,cap],[3.32,5.57,.59,1.04,cream],[3.5,5.91,.1,1.16,cap]])
      b(0,y,y>5.5?3.29:0,w,h,d,c)
    b(0,2.03,2.373,1.82,2.2,.09,0x25231f)
    b(0,3.11,2.373,1.82,.095,1.82,0x25231f,0,'pole',PI/2)
    for(let i=0;i<=12;i++){
      const a=i*PI/12
      b(.98*cos(a),3.1+.98*sin(a),2.41,.17,.255,.16,cap,a)
    }
    for(let i=-6;i<=6;i++){
      const h=2.15+Math.sqrt(.83-(i*.14)**2)
      b(i*.14,.96+h*.5,2.439,.032,h,.039,0x514b44)
    }
    for(const y of [1.26,2.88])b(0,y,2.45,1.8,.063,.078,iron)
    for(let u=-2.65;u<2.8;u+=.88)for(let v=-3.48;v<3.9;v+=.87)stop(u,v,.46)
  }
  for(const area of data.cemeteries||[]){
    const old=String(area.id)==='111798906',p=area.poly
    if(!old&&String(area.id)!=='115865001')continue
    const paths=old?[[[272,727],[254.8,873.2]],[[384,748.1],[255.5,868.1]],[[269.2,752],[307.8,781.6]]]:
      [[[219.1,707.5],[246.8,648.2]]]
    const gates=old?[[271.5,731.3,2.38],[386.9,743.8,4.5],[255.5,868.1,5.6],[264,788.6,3.6]]:
      [[219.1,707.5,2.38],[251.4,634.9,3.1]]
    fence(p,gates,old)
    portal(gates[0][0],gates[0][1],old?.107:PI+.128,old)
    if(old)vault()
    const plots=[]
    const trees=data.sites.filter(t=>inside(t[0],t[1],p))
    const count=old?39:19, cols=old?22:5
    for(let j=0;j<count;j++)for(let k=-cols;k<=cols;k++){
      const v=old?j*3.67:3.85+j*3.42,u=k*(old?3.89:2.34)
      const x=old?336+u+rand()*1.25:219.1+.423*v+.906*u
      const z=old?732+v+rand()*.62:707.5-.906*v+.423*u
      if(!inside(x,z,p)||p.some((q,i)=>dist(x,z,q,p[(i+1)%p.length])<2))continue
      const d=Math.min(...paths.map(([a,b])=>dist(x,z,a,b)))
      if(d<2.55||trees.some(([X,Z])=>hypot(X-x,Z-z)<1.55))continue
      if(old&&(hypot(x-313.75,z-781.6)<8||rand()>(d<10?.61:.18)))continue
      if(!old&&(hypot(x-246.8,z-648.2)<3||rand()<.12))continue
      const a=old?-.12+rand()*.39:.437+(k<0?-1:1)*PI/2
      plots.push([x,z,cos(a),sin(a)])
      plot(x,z,a,old,!old||d<13,!old&&rand()<.26)
    }
    // Place mature trees after plot generation. The separate random sequence
    // keeps every grave and railing in its original position.
    let seed=Number(area.id)>>>0
    const sample=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
    const xs=p.map(q=>q[0]),zs=p.map(q=>q[1])
    const l=Math.min(...xs),r=Math.max(...xs),t=Math.min(...zs),b=Math.max(...zs)
    const walks=paths.map(([a,b])=>[a,b,2.2])
    for(const [,width,line] of data.paths)for(let i=1;i<line.length;i++){
      const a=line[i-1],q=line[i]
      if(Math.max(a[0],q[0])<l-4||Math.min(a[0],q[0])>r+4||
         Math.max(a[1],q[1])<t-4||Math.min(a[1],q[1])>b+4)continue
      walks.push([a,q,width/2+.64])
    }
    const crowd=data.sites.filter(([x,z])=>x>l-7&&x<r+7&&z>t-7&&z<b+7)
    const goal=old?205:31
    for(let i=0,n=0;i<goal*70&&n<goal;i++){
      const x=l+sample()*(r-l),z=t+sample()*(b-t)
      if(!inside(x,z,p)||p.some((a,j)=>dist(x,z,a,p[(j+1)%p.length])<1.12))continue
      if(gates.some(([u,v,w])=>hypot(x-u,z-v)<w/2+2)||
         walks.some(([a,q,w])=>dist(x,z,a,q)<w))continue
      if(old&&hypot(x-313.75,z-781.6)<8.6)continue
      if(plots.some(([u,v,c,s])=>Math.abs((x-u)*c+(z-v)*s)<1.02&&Math.abs((z-v)*c-(x-u)*s)<1.59))continue
      const gap=(old?5.8:4.7)+sample()*1.7
      if(crowd.some(([u,v])=>hypot(x-u,z-v)<gap))continue
      const h=9+sample()*6+sample()*4
      const tree=[x,z,h,seed]
      data.sites.push(tree);crowd.push(tree);obstacles.push([x,z,h*.016]);n++
    }
  }
}
