import {arkCafe} from 'location/arkCafe'
import {televisionTower} from 'location/televisionTower'
import {parkRides} from 'location/parkRides'
import {statue} from 'location/square'
import {planting} from 'planting'

// Local coordinates are metres east/south. Only the water and wheel bypass drape.
export function lopatinsky(T,scene,data,tex,obstacles,kit,level){
  const {box,ball,pole,part,beam}=kit,{PI,hypot,cos,sin,atan2}=Math
  const iron=0x263334,gold=0xd4a755,ivory=0xf5ebce,stone=0xb3a38e,oak=0x976048
  // Use the terrain material itself so paving follows relief, rain and snow.
  data.paving+=`
    if(p.x < -765. && p.x > -822. && p.y > -255. && p.y < -100.) {
      vec2 courtD=abs(p-vec2(-788.,-217.))-vec2(16.8,11.);
      float westD=length(max(courtD,0.))-3.2;
      vec2 queueD=abs(p-vec2(-786.,-199.))-vec2(10.,10.);
      westD=min(westD,length(max(queueD,0.))-2.3);
      vec2 boothD=abs(p-vec2(-787.5,-244.))-vec2(6.7,3.8);
      westD=min(westD,length(max(boothD,0.))-1.55);
      vec2 arkD=p-vec2(-808.21,-122.11);
      vec2 localArk=vec2(dot(arkD,vec2(.915,.403)),dot(arkD,vec2(-.403,.915)));
      westD=min(westD,max(abs(localArk.x)-1.9,abs(localArk.y-5.)-6.));
      westD=min(westD,max(abs(localArk.x-3.)-5.3,abs(localArk.y-2.6)-3.4));
      float gardenTiles=1.-smoothstep(-.05,.05,westD);
      path=max(path,gardenTiles);
      pavement=mix(pavement,brick*mix(.83,1.08,smoothstep(-.49,-.43,westD)),gardenTiles);
    }
  `
  const G=data.garden,stop=(x,z,r)=>obstacles.push([x,z,r])
  let seed=1874
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  const lit=new T.MeshStandardMaterial({color:0xffe6aa,emissive:0xffc676})
  const lamp=(x,y,z,r)=>part('ball',x,y,z,r,r*1.14,r,0xfff8d3,0,0,0,lit)
  const placards=[]
  function sign(x,y,z,w,h,text,a=PI/2,bg='#243637',fg='#ffedb9'){
    const c=document.createElement('canvas'),s=c.getContext('2d')
    c.width=1024;c.height=Math.round(1024*h/w)
    s.fillStyle=bg;s.fillRect(0,0,c.width,c.height)
    s.strokeStyle=fg;s.lineWidth=3;if(!bg.startsWith('rgba'))s.strokeRect(7,7,1010,c.height-14)
    s.textBaseline='middle';s.textAlign='center';s.fillStyle=fg
    s.font='bold '+Math.floor(c.height*.64)+'px Georgia'
    s.fillText(text,512,c.height*.534,962)
    const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
    const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshStandardMaterial({map,alphaTest:.35,emissiveMap:map,emissive:0xffffff}))
    m.position.set(x,y,z);m.rotation.y=a;m.userData.rigid=true
    scene.add(m);placards.push(m)
  }
  // Klimenko approach. Keep the centre clear for the route past Lopatin.
  const A=-557,B=-278.5
  const patina=0x433a32,brass=0xb88b47
  // Wide panelled lintel and recessed metal gates seen in the daytime views.
  for(const s of [-1,1]){
    for(const v of [2.78,8.35,12.45]){
      const z=B+v*s
      stop(A,z,.64)
      for(const [y,w,h,c] of [[.23,.94,.52,0x64584d],[2.12,.84,3.38,0xc79955],[3.78,1.02,.16,0x795b36]]){
        box(A,y,z,1.96,h,w,c)
      }
      for(const k of [-1,1]){
        box(A+k*.997,2.1,z,.044,3.32,.78,0xd1a762)
        for(let i=1;i<5;i++)box(A+k*1.022,.45+i*.67,z,.015,.013,.78,0x9b7541)
      }
    }
    for(let i=0;i<34;i++){
      const z=B+s*(3.28+i*.137)
      pole(A,1.82,z,.041,3.64,.041,iron)
      if(i%2===0)part('cone',A,3.52,z,.103,.25,.103,iron)
      if(i%6===0)stop(A,z,.4)
    }
    for(const y of [.22,.43,2.94,3.25])box(A,y,B+5.57*s,.08,.063,4.84,iron)
    for(const k of [-1,1])for(let i=0;i<5;i++){
      const u=3.25+i*.94
      beam([A,.48,B+(u+(k>0?.94:0))*s],[A,1.26,B+(u+(k<0?.94:0))*s],.038,iron)
    }
    box(A,1.97,B+s*15.42,2,4,5.12,0xb99351)
    for(let i=0;i<6;i++)stop(A,B+s*(13+i),1)
    for(const k of [-1,1]){
      box(A+k*1.03,1.91,B+s*15.42,.09,2.87,4.32,0x433934)
      box(A+k*1.09,1.92,B+s*15.42,.06,2.65,4.14,0x49616a)
      for(let j=-1;j<=1;j++)box(A+k*1.14,1.92,B+s*15.42+j*1.03,.076,2.7,.064,ivory)
      box(A+k*1.14,2.75,B+s*15.42,.09,.062,4.14,ivory)
      box(A+k*1.18,.58,B+s*15.42,.41,.09,4.37,stone)
      box(A+k*1.14,2.14,B+s*12.45,.07,.83,.47,0x3e4c54)
    }
    for(let i=0;i<20;i++){
      const z=B+s*(18+i*.23)
      pole(A,1,z,.05,2,.05,iron)
      if(!(i%4))stop(A,z,.5)
    }
    for(const y of [.23,1.88])box(A,y,B+20.2*s,.09,.08,4.6,iron)
    // Paired scrolls and leaf finials around the clock.
    const pt=(u,y)=>[A,y,B+s*u]
    for(const [u,y,r,k] of [[1.52,5.63,.43,1],[2.67,5.71,.56,-1],[3.86,5.48,.33,1],[1.68,6.49,.34,-1]]){
      const f=t=>pt(u+k*r*(.23+.77*t)*cos(8.7*t),y+r*(.23+.77*t)*sin(8.7*t))
      for(let j=0;j<21;j++)beam(f(j/21),f((j+1)/21),.075,patina)
      ball(A,y,B+s*u,.14,.14,.14,brass)
    }
    const arch=t=>pt(.68+4.64*t,7.19-2.06*(1-(1-t)**2))
    for(let i=0;i<22;i++)beam(arch(i/22),arch((i+1)/22),.09,patina)
    for(const u of [2.4,3.55,4.65]){
      const y=arch((u-.68)/4.64)[1]
      pole(A,y+.18,B+s*u,.053,.4,.053,patina)
      for(const t of [-1,1])ball(A,y+.31,B+s*u+t*.09,.093,.37,.11,brass,0,t*.61)
    }
    for(let j=0;j<3;j++){
      const x=A+2+j*4,z=B+s*(9.1+j*.35)
      pole(x,1.82,z,.126,3.64,.126,iron);pole(x,.57,z,.31,1.17,.31,iron)
      lamp(x,3.93,z,.51);stop(x,z,.17)
    }
  }
  box(A,4.45,B,2.52,1.35,36,0xc39c5d)
  for(const y of [3.77,5.13])box(A,y,B,2.65,.084,36.12,0x806039)
  for(const s of [-1,1]){
    for(let i=-16;i<=16;i++){
      const z=B+i*1.08
      box(A+s*1.265,4.45,z,.022,1.31,1.066,i%3?0xc7a065:0xc39b5f)
      pole(A+s*1.16,5.27,z,.025,.27,.025,iron)
    }
    box(A+s*1.16,5.39,B,.03,.032,35,iron)
    sign(A+s*1.294,4.44,B,10.8,1.02,'ЛОПАТИНСКИЙ САД',s*PI/2,'rgba(0,0,0,0)','#fff8e4')
    box(A+s*1.2,3.713,B,.075,.05,35.6,0xffe6aa,0,0,0,lit)
  }
  // Park-facing canopy with a deep sheltered passage and exposed cross joists.
  const rear=A-3.85
  box(A-2.54,3.83,B,2.7,.22,36,0xc6b28b)
  box(rear,3.77,B,.24,.42,36,0xb79b6f)
  for(let i=-16;i<=16;i++)box(A-2.48,3.65,B+i*1.08,2.74,.16,.13,0x9f8966)
  for(const s of [-1,1])for(const v of [2.78,8.35,12.45]){
    const z=B+s*v
    box(rear,.21,z,.78,.42,.78,0x72685a)
    box(rear,1.96,z,.54,3.34,.62,0xc7ab77)
    box(rear,3.52,z,.82,.22,.9,0xa88e63)
    stop(rear,z,.43)
  }
  // One shared dial texture for both sides. Roman hours and a railway minute track.
  const dial=document.createElement('canvas');dial.width=dial.height=512
  const g=dial.getContext('2d')
  g.translate(256,256)
  const blue=g.createRadialGradient(-52,-64,10,0,0,255)
  blue.addColorStop(0,'#fffcf0');blue.addColorStop(1,'#c4c6c2')
  g.fillStyle=blue;g.beginPath();g.arc(0,0,254,0,PI*2);g.fill()
  g.strokeStyle='#33302c';g.fillStyle='#282825';g.textAlign='center';g.textBaseline='middle'
  g.font='bold 54px Georgia'
  for(const r of [241,151]){g.lineWidth=3;g.beginPath();g.arc(0,0,r,0,PI*2);g.stroke()}
  for(let i=0;i<60;i++){
    g.fillRect(-2,-235,4,i%5?9:17)
    if(i%5===0)g.fillText(['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI'][i/5],0,-185)
    g.rotate(PI/30)
  }
  const clockMap=new T.CanvasTexture(dial);clockMap.colorSpace=T.SRGBColorSpace
  const clockMat=new T.MeshStandardMaterial({map:clockMap,transparent:true,alphaTest:.5,emissiveMap:clockMap,emissive:0xffffff})
  part('disc',A,6.38,B,2.36,.44,2.36,patina,0,0,PI/2)
  for(const s of [-1,1]){
    const face=new T.Mesh(new T.PlaneGeometry(2.17,2.17),clockMat)
    face.position.set(A+s*.23,6.38,B);face.rotation.y=s*PI/2;face.userData.rigid=true
    scene.add(face);placards.push(face)
    for(const [a,r] of [[-.96,.52],[1.05,.73]])beam([A+s*.29,6.38,B],[A+s*.29,6.38+r*cos(a),B-s*r*sin(a)],.064,gold)
    ball(A+s*.31,6.38,B,.13,.13,.13,iron)
  }
  for(let i=0;i<24;i++){
    const a=PI*i/12
    ball(A,6.38+1.18*cos(a),B+1.18*sin(a),.13,.14,.14,i%3?patina:gold)
  }
  part('cone',A,7.82,B,.17,.55,.17,brass)

  // Evergreen planting flanks the benches, outside the two side passages.
  for(const s of [-1,1])for(const [x,v,h] of [[-554,13.4,4.3],[-549,13.5,4.2],[-545,13.7,4.8]]){
    const z=B+v*s
    stop(x,z,.72)
    pole(x,h*.47,z,.17,h*.98,.17,oak)
    for(let i=0;i<8;i++){
      const d=(1-i*.1)*h*.48,y=h*(.23+i*.093)
      part('cone',x,y,z,d,h*.25,d,i%2?0x234733:0x1d3d31,i*.56)
      for(let j=0;j<7;j++){
        const a=j*PI*2/7+i*2.39
        part('cone',x+d*.32*cos(a),y-h*.039,z+d*.32*sin(a),d*.39,h*.16,d*.39,[0x31553c,0x365b40,0x244936][(i+j)%3],a,0,.62)
      }
    }
  }
  // Mature broadleaved trees occupy grass beside the approaches.
  for(const [x,z,h,seed] of [[-575,-265,16,81001],[-586,-265,18,81007],[-602,-265,15,81012],[-615,-265,17,81018],[-612,-289,16,81026]]){
    if(!data.sites.some(([u,v])=>hypot(x-u,z-v)<3)){
      data.sites.push([x,z,h,seed]);stop(x,z,h*.016)
    }
  }
  // Hanging baskets on the outer side of existing lantern posts.
  for(const x of [-577,-603,-627,-651])for(const s of [-1,1]){
    const z=s<0?-288.5:-268.7,v=z+s*.8
    beam([x,3.45,z],[x,3.6,v],.038,iron)
    for(let i=0;i<3;i++){
      const a=i*PI*2/3
      beam([x,3.6,v],[x+.28*cos(a),3.02,v+.28*sin(a)],.016,iron)
    }
    part('taper',x,2.88,v,.64,.34,.64,0x725244,0,PI)
    pole(x,3.04,v,.66,.07,.66,0x896441)
    ball(x,3.07,v,.7,.25,.7,0x436a35)
    for(let i=0;i<12;i++){
      const a=i*PI/6,u=x+.28*cos(a),w=v+.28*sin(a)
      ball(u,2.94+.08*cos(i),w,.22,.25,.22,i%2?0x52753b:0x416638)
      ball(u,3.14+.09*sin(i),w,.13,.09,.13,[0xc85380,0xe89bbb,0xf2e5bf][i%3])
    }
  }
  // Sagging festoons across the main flowerbed alley.
  for(const x of [-577,-603,-627,-651]){
    const point=t=>[x,4.65-.65*sin(PI*t),-288.5+19.8*t]
    for(let i=0;i<36;i++){
      beam(point(i/36),point((i+1)/36),.022,iron)
      const [u,y,v]=point((i+.5)/36);lamp(u,y-.065,v,.082)
    }
    for(const t of [.22,.5,.78]){
      const [u,y,v]=point(t)
      const scroll=a=>[u,y-.34+.25*cos(a),v+.45*sin(a)]
      for(let j=0;j<20;j++){
        beam(scroll(j*PI/10),scroll((j+1)*PI/10),.018,ivory)
        if(j%2===0){const [X,Y,Z]=scroll(j*PI/10);lamp(X,Y,Z,.06)}
      }
    }
  }
  const flowers=[]
  for(const p of G.beds){
    const xs=p.map(q=>q[0]),zs=p.map(q=>q[1]),left=Math.min(...xs),right=Math.max(...xs)
    const x=(left+right)/2,z=(Math.min(...zs)+Math.max(...zs))/2,w=right-left
    for(const s of [-1,1]){
      const count=Math.ceil(w/1.5)
      for(let j=0;j<count;j++)box(left+w*(j+.5)/count,.027,z+s*2.7,w/count-.012,.369,.19,stone)
      box(x+s*w/2,.027,z,.19,.369,5.55,stone)
    }
    const n=Math.ceil(w)
    for(let i=0;i<n;i++){
      const X=left+w*(i+.5)/n
      box(X,-.036,z,w/n+.015,.29,5.27,0x493723)
      for(const s of [-1,1])for(let j=0;j<4;j++)ball(X+j*.234-.36,.16+rand()*.05,z+s*(2.29+rand()*.14),.44,.26+rand()*.08,.42,rand()<.44?0x465e2a:0x5a713a)
    }
    for(let j=0;j<Math.round(w/4);j++){
      const X=left+(j+.5)*w/Math.round(w/4)
      if(Math.abs(X+570)>2.7)flowers.push([X,z,1.94,1.99])
    }
  }
  const blooms=planting(T,scene,flowers,(x,z)=>level(x,z)+.109)
  for(const [y,w,h,c] of [[.18,3.22,.39,stone],[.46,2.84,.18,0x918479],[.74,2.37,.41,0x805749],[1,2.52,.13,0x583f37]])box(-570,y,-278,w,h,w,c)
  statue(T,scene,-570,1.055,-278,3.07,PI/2,'lopatin')
  sign(-568.805,.749,-278,1.78,.356,'А. Г. ЛОПАТИН')
  stop(-570,-278,1.65)
  // 1812 memorial. Octagonal stepped plinth, eight shafts, finials and gilded cross.
  const M=-655,N=-369
  function tier(y,w,h,c,type='pole'){part(type,M,y,N,w,h,w,c)}
  stop(M,N,3.42)
  for(let i=0;i<4;i++)tier(.09+.175*i,7.5-i*.68,.18,stone,'disc')
  for(const [y,w,h,c,t] of [[.86,5.35,.4,iron],[1.22,5,.36,0x41494b],[1.45,5.18,.1,gold],[2.71,4.49,2.5,iron],[4,4.9,.26,iron],[4.21,4.71,.13,gold],[7.07,3.85,5.75,0x283435,'taper'],[10,2.89,.32,iron],[10.27,2.88,.18,gold],[11.68,2.59,2.78,iron,'cone'],[13.12,1.05,1.19,gold,'ball'],[14.06,.116,1.33,gold]])tier(y,w,h,c,t)
  box(M,14.25,N,.1,.11,.79,gold)
  for(let i=0;i<8;i++){
    const a=PI*(i+.5)/4,u=cos(a),v=sin(a)
    for(const [y,w,h,c] of [[2.74,.44,2.42,0x434846],[4.11,.53,.31,gold],[6.21,.35,4,iron],[8.24,.44,.17,gold],[8.62,.37,.63,iron],[9.08,.23,.39,gold]])
      pole(M+u*2.14,y,N+v*2.14,w,h,w,c)
    ball(M+u*1.53,7.61,N+v*1.53,.39,.59,.39,gold)
    const p=t=>[M+cos(a+PI*t/4)*5.41,.84-.26*sin(t*PI),N+sin(a+PI*t/4)*5.41]
    const [x,,z]=p(0);pole(x,.47,z,.23,.99,.23,iron);ball(x,1,z,.28,.29,.28,gold);stop(x,z,.13)
    for(let j=0;j<9;j++)beam(p(j/9),p((j+1)/9),.041,iron)
  }
  sign(M+2.29,2.85,N,1.65,.71,'1812')
  // Two arched decks. The camera samples the same curve as the timber boards.
  const prev=data.walkHeight,walk=[]
  for(const [i,[[x,z],[X,Z]]] of G.bridges.entries()){
    const L=hypot(X-x,Z-z),a=atan2(Z-z,X-x),u=cos(a),v=sin(a),w=i?3.8:5
    const rise=i?.074:.52,ramp=i?.72:0
    const e=t=>ramp&&(t<0||t>L)?rise*(1+Math.min(t,L-t)/ramp):rise+(i?1.12:2.28)*(1-(2*t/L-1)**2)
    // Set the main span and every course from the same water datum.
    const point=(t,b,h)=>{
      const p=x+t*u-b*v,q=z+t*v+b*u
      return [p,e(t)+h+(i?0:G.levels[0]-level(p,q)),q]
    }
    walk.push((p,q)=>{
      const t=(p-x)*u+(q-z)*v,b=(q-z)*u-(p-x)*v
      if(t>=-ramp&&t<=L+ramp&&Math.abs(b)<=w/2+.1)return e(t)+(i?level(p,q):G.levels[0])
    })
    const n=Math.ceil(L/.24),m=Math.round(ramp/.24)
    for(let j=-m;j<n+m;j++){
      const step=j<0||j>=n?ramp/m:L/n,t=j<0?(j+.5)*step:j>=n?L+(j-n+.5)*step:(j+.5)*step
      const dy=e(t+step/2)-e(t-step/2),tilt=atan2(dy,step)
      part('rigidBox',...point(t+.091*sin(tilt),0,-.091/cos(tilt)),hypot(step,dy)+.006,.182,w,[0x986c4c,0x976848,0x795b47,0x88654d][(j+m)%4],a,0,tilt)
    }
    for(const s of [-1,1]){
      const b=s*(w/2-.076),n=i?16:20
      for(let j=0;j<=n;j++){
        const t=L*j/n,[U,Y,V]=point(t,b,0)
        pole(U,Y+.56,V,.097,1.19,.097,iron)
        ball(U,Y+1.17,V,.156,.17,.156,gold)
        stop(U,V,.073)
        if(j===0||j===n){
          // Keep the mortar core and all courses level on sloping banks.
          const pier=(d,h,width,height,depth,color)=>{
            const p=U+d*u,q=V+d*v
            part('rigidBox',p,Y+h+level(U,V)-level(p,q),q,width,height,depth,color,a)
          }
          pier(0,-.52,1.66,.67,1.03,0x776659)
          pier(0,.3825,1.54,1.14,.88,0x776659)
          for(let k=0;k<6;k++){
            const cuts=k%2?[-.78,-.39,.39,.78]:[-.78,0,.78]
            for(let r=1;r<cuts.length;r++){
              pier((cuts[r-1]+cuts[r])/2,-.09+k*.189,cuts[r]-cuts[r-1]-.012,.178,.9,[stone,0xb6ab99,0xa59582][(k+r)%3])
            }
          }
          pier(0,1.04,1.65,.18,1,ivory)
          pole(U,Y+2.25,V,.118,2.44,.118,iron)
          for(const k of [-1,0,1]){
            const p=point(t+k*.39,b,2.97+(k?0:.42))
            beam([U,Y+2.38,V],p,.064,iron)
            lamp(p[0],p[1]+.14,p[2],.372)
          }
        }
        if(j===n)continue
        const pt=(f,h)=>point(t+f*L/n,b,h)
        for(const y of [-.54,-.22,.13,.98,1.1])beam(pt(0,y),pt(1,y),y<0?.22:.058,y>1?oak:iron)
        beam(pt(0,-.55),pt(1,-.18),.077,iron)
        beam(pt(1,-.55),pt(0,-.18),.077,iron)
        for(let k=0;k<8;k++){
          beam(pt(k/8,.13),pt(k/8,.97),.032,iron)
          beam(pt(k/8,.26+.61*sin(PI*k/8)),pt((k+1)/8,.26+.61*sin(PI*(k+1)/8)),.048,iron)
          if(!i&&rand()<.52)box(...pt((k+.3)/8,.914),.082,.117,.077,rand()<.5?0xb53332:gold,a)
        }
      }
    }
  }
  data.walkHeight=(x,z)=>x< -600&&x> -725?(walk[0](x,z)??walk[1](x,z)??prev?.(x,z)??level(x,z)):(prev?.(x,z)??level(x,z))
  // Reuse the city's low-resolution planar reflection, including the tree canopy.
  const group=new T.Group();scene.add(group)
  const lake=scene.userData.gardenWater={group,mirror:{value:null},screen:{value:new T.Vector2()},enabled:{value:0},elapsed:{value:0},ice:{value:0}}
  const mat=new T.MeshPhongMaterial({color:0x355d51,shininess:54,side:T.DoubleSide})
  mat.onBeforeCompile=s=>{
    Object.assign(s.uniforms,{pondMirror:lake.mirror,pondScreen:lake.screen,ripple:lake.elapsed,ice:lake.ice,useMirror:lake.enabled})
    s.vertexShader='varying vec2 pondPos;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\npondPos=position.xz;')
    s.fragmentShader='varying vec2 pondPos; uniform sampler2D pondMirror; uniform vec2 pondScreen; uniform float ripple,ice,useMirror;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
      vec2 stp=gl_FragCoord.xy/pondScreen;
      vec2 jitter=vec2(sin(pondPos.x*1.72+pondPos.y*3.1+ripple),cos(pondPos.x*.82-pondPos.y*6.2+ripple*1.36));
      jitter+=.55*sin(pondPos.yx*14.42+pondPos*6.8-ripple*.84);
      vec3 reflection=texture2D(pondMirror,clamp(vec2(stp.x,1.-stp.y)+jitter*vec2(.002,.006),.001,.999)).rgb;
      float f=pow(1.-abs(dot(normalize(vViewPosition),normal)),3.);
      outgoingLight=mix(outgoingLight*(.9+.08*jitter.x),reflection,useMirror*(.25+.49*f)*(1.-.91*ice));
      #include <opaque_fragment>
    `)
  }
  for(const [i,p] of G.lakes.entries()){
    const points=p.map(([x,z])=>new T.Vector2(x,z)),vs=[]
    for(const tri of T.ShapeUtils.triangulateShape(points,[]))
      for(const j of tri)vs.push(p[j][0],G.levels[i]+.062,p[j][1])
    const geo=new T.BufferGeometry()
    geo.setAttribute('position',new T.Float32BufferAttribute(vs,3));geo.computeVertexNormals()
    const mesh=new T.Mesh(geo,mat)
    mesh.userData.absoluteHeight=true;mesh.receiveShadow=true;group.add(mesh)
    for(let j=0;j<p.length;j++){
      const [x,z]=p[j],[X,Z]=p[(j+1)%p.length],L=hypot(X-x,Z-z),a=atan2(Z-z,X-x)
      if(i===0&&j>=9&&j<29)continue
      const n=Math.ceil(L/1.53)
      for(let k=0;k<n;k++){
        const t=(k+.5)/n,u=x+t*(X-x),v=z+t*(Z-z)
        if(G.bridges.some(([A,B])=>[A,B].some(([m,n])=>hypot(u-m,v-n)<5.3)))continue
        box(u,.067,v,L/n-.012,.24,.31,rand()<.3?0x827c6c:0x96917f,a)
        if(rand()<.24)for(let l=0;l<5;l++){
          const h=.29+rand()*.63
          pole(u+rand()-.5,h/2,v+rand()-.5,.047,h,.047,rand()<.5?0x737636:0x93904a,0,rand()-.5,rand()-.5)
        }
      }
    }
  }
  // Rustic stalls, ticket windows and the squirrel enclosure.
  function booth(x,z,text,c,a=0){
    const u=cos(a),v=sin(a)
    // Anchor the entire booth to one elevation, even on sloping terrain.
    const base=level(x,z)
    function b(dx,y,dz,w,h,d,col,rx=0){
      const X=x+dx*u-dz*v,Z=z+dx*v+dz*u
      part('rigidBox',X,base+y-level(X,Z),Z,w,h,d,col,a,rx)
    }
    stop(x,z,2.24)
    b(0,1.44,0,4.41,2.93,3.54,c)
    for(let i=0;i<13;i++)b(0,.14+i*.205,0,4.48,.174,3.59,i%3?oak:0x825640)
    for(const s of [-1,1]){
      // A full side sheet at 2.24 m shared the ends of every plank.
      // Keep wood exposed between corner trims, 5 cm behind their outer faces.
      for(const k of [-1,1])b(s*2.20,1.42,k*1.76,.18,2.91,.20,ivory)
      b(s*2.20,2.799,0,.18,.17,3.41,ivory)
      b(0,3.13,s*1.04,5.1,.18,2.38,c,s*.36)
      b(0,1.81,s*1.83,3.43,1.37,.11,0x26373b)
      for(const l of [-1,0,1])b(l*1.64,1.81,s*1.91,.094,1.47,.1,ivory)
      b(0,1.1,s*2.01,3.83,.1,.56,ivory)
      b(0,2.48,s*1.91,3.52,.083,.15,ivory)
      for(let l=0;l<11;l++)b(-1.48+l*.296,1.27,s*1.99,.148,.22+rand()*.19,.16,[gold,ivory,0xaf4949][l%3])
    }
    sign(x-v*2.37,2.67+base-level(x-v*2.37,z+u*2.37),z+u*2.37,3.8,.51,text,-a)
  }
  // Seasonal concessions. The red roofs north of the rides are visible on
  // the aerial view. Product ranges are approximate, no invented shop names.
  function kiosk(x,z,a,title,paint,ice=false){
    const u=cos(a),v=sin(a),h=level(x,z)
    const X=(i,j)=>x+i*u-j*v,Z=(i,j)=>z+i*v+j*u
    function add(type,i,y,j,w,t,d,c,rx=0){
      const p=X(i,j),q=Z(i,j)
      part(type,p,h+y-level(p,q),q,w,t,d,c,a,rx)
    }
    const b=(...args)=>add('rigidBox',...args)
    for(const i of [-1,0,1])stop(X(i,0),Z(i,0),1.2)
    b(0,1.22,0,3.54,2.52,2.32,paint)
    b(0,.13,0,3.68,.28,2.44,iron)
    for(let i=-9;i<=9;i++)b(i*.18,.58,1.17,.155,.8,.034,i%2?paint:oak)
    for(const s of [-1,1]){
      b(s*1.72,1.34,1.17,.112,2.4,.11,ivory)
      b(0,2.74,s*.69,3.99,.16,1.56,0x943832,s*.34)
      for(let i=-8;i<=8;i++)b(i*.229,2.83,s*.69,.027,.038,1.56,0xc45c44,s*.34)
    }
    b(0,1.65,1.18,3.13,1.21,.06,0x233434)
    b(0,1.04,1.35,3.63,.105,.65,0xd4bea0)
    for(let i=-7;i<=7;i++){
      const c=i%2?ivory:paint
      b(i*.238,2.32,1.59,.238,.05,.97,c,.24)
      b(i*.238,2.12,2.04,.237,.17,.055,c)
      add('ball',i*.238,2.05,2.04,.237,.147,.059,c)
    }
    for(let i=0;i<8;i++){
      const dx=-1.24+i*.16
      add('pole',dx,1.24,1.37,.104,.29,.104,[0x548472,0xc5703a,0xe29d49,0x417191][i%4])
      add('pole',dx,1.41,1.37,.061,.084,.061,ivory)
    }
    b(.94,1.5,1.28,.88,.79,.11,0x493828)
    for(let i=0;i<6;i++)b(.94,1.25+i*.098,1.343,.63-.08*(i%3),.015,.01,ivory)
    const px=X(0,1.44),pz=Z(0,1.44)
    sign(px,2.79+h-level(px,pz),pz,3.54,.55,title,-a,ice?'#476f7a':'#5f3323')
    if(ice){
      add('cone',1.33,1.44,1.59,.29,.55,.29,0xdbac64,PI)
      for(let i=-1;i<=1;i++)add('ball',1.33+.073*i,1.76+.08*(1-Math.abs(i)),1.59,.185,.18,.185,[0xf89a94,ivory,0x956749][i+1])
    }else{
      b(.27,1.32,1.37,.44,.47,.3,iron)
      b(.27,1.45,1.55,.39,.082,.08,stone)
      add('pole',.27,1.22,1.54,.115,.16,.115,ivory)
    }
  }
  kiosk(-786,-248,.02,'КОФЕ  •  НАПИТКИ',0x773b31)
  kiosk(-792,-246,-.28,'МОРОЖЕНОЕ',0x34716c,true)
  kiosk(-599,-264,PI,'МОРОЖЕНОЕ',0x33797d,true)
  kiosk(-606,-205,PI,'СЛАДКАЯ ВАТА',0xa84547)
  // Small outdoor seating area facing the paved space.
  for(const [x,z] of [[-783,-243],[-787,-242],[-791,-241]]){
    stop(x,z,1.23)
    pole(x,.42,z,.09,.83,.09,iron)
    part('disc',x,.83,z,1.28,.094,1.28,oak)
    pole(x,1.57,z,.06,3.14,.06,ivory)
    part('cone',x,2.73,z,3.18,.74,3.18,0xd6c398)
    for(let i=0;i<4;i++){
      const a=i*PI/2+.24,U=cos(a),V=sin(a)
      box(x+U,.47,z+V,.45,.095,.47,0x74513d,a)
      box(x+U*1.2,.73,z+V*1.2,.055,.5,.46,0x74513d,a)
      for(const s of [-1,1])pole(x+U+s*.17*V,.22,z+V-s*.17*U,.055,.47,.055,iron)
    }
  }
  booth(-740,-400,'СУВЕНИРЫ НАШЕГО ГОРОДА',0x37534a)
  booth(-789,-212,'БИЛЕТЫ',0x35626c,PI)
  booth(-632,-232,'КАССА',0x9b443a,1.04)
  for(const s of [-1,1]){
    for(let j=-20;j<=20;j++){
      const x=-671+j*.113,z=-262+2.25*s
      pole(x,1.44,z,.026,2.88,.026,iron);pole(-671+s*2.25,1.44,-262+j*.113,.026,2.88,.026,iron)
    }
    for(const y of [.23,1.54,2.88]){
      box(-671,y,-262+s*2.25,4.65,.115,.086,oak)
      box(-671+s*2.25,y,-262,.086,.115,4.65,oak)
    }
    beam([-673,0,-262+s],[-670,2.8,-262-s],.17,oak)
    box(-671+s,2,-262,.61,.8,.62,oak)
  }
  stop(-671,-262,2.51)
  part('cone',-671,3.52,-262,6.65,1.45,6.65,0x52654d)
  sign(-671,2.48,-264.32,2.64,.42,'ВОЛЬЕР С БЕЛКАМИ',PI)
  function carousel(x,z,r){
    stop(x,z,r)
    pole(x,.038,z,r*2+.73,.19,r*2+.73,0x706554)
    pole(x,.29,z,r*2,.58,r*2,0x942f31);pole(x,.62,z,r*2,.098,r*2,gold)
    pole(x,2.22,z,1.71,3.68,1.71,ivory)
    part('cone',x,5.37,z,2*r+.43,2.76,2*r+.43,ivory)
    ball(x,6.91,z,.42,.56,.42,gold)
    for(let i=0;i<24;i++){
      const a=i*PI/12,u=cos(a),v=sin(a),c=i%2?0xa33037:0xf9dbac
      box(x+r*u,3.92,z+r*v,.21,.53,r*.277,c,a)
      for(const y of [3.69,4.16])box(x+r*u,y,z+r*v,.25,.061,r*.277,gold,a)
      ball(x+(r+.125)*u,3.95,z+(r+.125)*v,.066,.244,.43,i%2?gold:0xbd5750,a)
      if(!(i%3))pole(x+u*(r-.56),2.13,z+v*(r-.56),.115,3.1,.115,0xaf7737)
      beam([x,6.79,z],[x+r*u,4.14,z+r*v],.104,i%2?gold:0x9a3b32)
      lamp(x+r*u,3.71,z+r*v,.19)
      if(i%2)continue
      const X=x+r*.75*u,Z=z+r*.75*v
      pole(X,2.29,Z,.079,3.43,.079,gold)
      const y=1.45+.22*sin(a*3)
      ball(X,y,Z,.51,.59,1.26,i%4?ivory:oak,a)
      ball(X-v*.56,y+.45,Z+u*.56,.33,.79,.42,ivory,a,-.36)
      ball(X-v*.71,y+.68,Z+u*.71,.32,.32,.58,ivory,a)
      box(X,y+.284,Z,.53,.114,.45,0x9b3933,a)
      for(const k of [-1,1])for(const s of [-1,1])
        pole(X+s*u*.159-v*k*.4,y-.37,Z+s*v*.159+u*k*.4,.103,.58,.103,ivory,a,-.35*k)
    }
  }
  carousel(-612,-240,6.5);carousel(-605,-174,6.4);carousel(-819,-352,5.8)
  parkRides(T,scene,data,tex,obstacles,kit,level)
  carousel(-782,-221,5.8)
  arkCafe(T,scene,data,tex,obstacles,kit,level)
  const tower=televisionTower(T,scene,level,stop)
  const wheel=ferris(T,scene,level,stop)
  return (time,dusk,x,z)=>{
    const frozen=!!scene.userData.winter
    blooms(frozen?0:x,frozen?0:z)
    if(lake.ice.value!==+frozen)mat.color.setHex(frozen?0xc0d3de:0x355d51)
    lake.elapsed.value=frozen?0:time;lake.ice.value=+frozen
    lit.emissiveIntensity=dusk?2.45:.11
    for(const m of placards){
      m.visible=hypot(x-m.position.x,z-m.position.z)<128
      m.material.emissiveIntensity=dusk?.87:.1
    }
    tower(time,dusk,x,z)
    wheel(time,dusk,x,z)
  }
}

// One instanced draw per primitive. Cabins remain upright as the rim rotates.
function ferris(T,scene,level,stop){
  const X=-783.25,Z=-198.17,Y=level(X,Z),A=1.42,{cos,sin,PI}=Math
  const root=new T.Group();scene.add(root)
  root.position.set(X,Y,Z);root.rotation.y=-A
  const white=0xfafafa,blue=0x406281
  const fixed=[],rotor=[],cabins=[],obj=new T.Object3D(),color=new T.Color()
  function item(list,x,y,z,w,h,d,c,a=0,rx=0){
    obj.position.set(x,y,z);obj.rotation.set(rx,0,a);obj.scale.set(w,h,d);obj.updateMatrix()
    list.push([obj.matrix.clone(),c])
  }
  function strut(list,x,y,u,v,z,w,c){
    item(list,(x+u)/2,(y+v)/2,z,Math.hypot(u-x,v-y)+.025,w,w,c,Math.atan2(v-y,u-x))
  }
  for(const s of [-1,1])for(const k of [-1,1]){
    const x=s*9,z=k*3.3
    item(fixed,x,.4,z,3.7,1.1,2.3,0x958880)
    strut(fixed,x,.83,0,26.35,z,.88,white)
    strut(fixed,x*.98,1.24,x*.27,19,z,.19,blue)
    stop(X+x*cos(A)-z*sin(A),Z+x*sin(A)+z*cos(A),1.51)
  }
  stop(X,Z,4.44)
  item(fixed,0,.52,0,8.75,1.08,6.48,blue)
  item(fixed,0,26.35,0,2.47,2.47,8.1,blue)
  const count=24,R=22,step=2*PI/count
  for(let i=0;i<count;i++){
    const a=step*i,b=a+step
    for(const z of [-1.68,1.68]){
      for(const r of [R,R-1.42,4.63])strut(rotor,r*cos(a),r*sin(a),r*cos(b),r*sin(b),z,.207,white)
      strut(rotor,0,0,R*cos(a),R*sin(a),z,.127,white)
      strut(rotor,4.63*cos(a),4.63*sin(a),(R-1.42)*cos(b),(R-1.42)*sin(b),z,.057,white)
      strut(rotor,R*cos(a),R*sin(a),(R-1.42)*cos(b),(R-1.42)*sin(b),z,.102,blue)
    }
    item(rotor,R*cos(a),R*sin(a),0,.23,.23,3.64,white)
    const c=0xffffff
    const cab=[]
    item(cab,0,-1.62,0,2.24,1.5,2.15,0x355461)
    for(const y of [-.78,-2.36])item(cab,0,y,0,2.41,.4,2.26,c)
    for(const s of [-1,1])for(const k of [-1,1]){
      item(cab,1.067*s,-1.6,k*1.05,.096,1.58,.096,white)
      item(cab,.52*s,-.41,k*.93,.085,1.31,.085,white,-s*.85)
    }
    for(const s of [-1,1]){
      item(cab,0,-1.57,1.083*s,.072,1.32,.07,c)
      item(cab,1.12*s,-1.57,0,.074,1.32,.072,c)
      item(cab,0,-2.09,1.088*s,2.25,.148,.06,c)
      item(cab,1.13*s,-2.09,0,.06,.148,2.14,c)
      item(cab,0,-.58,s*.81,2.33,.16,.53,c,0,s*.14)
    }
    item(cab,0,-2.56,0,2.16,.22,2.07,c)
    cabins.push(cab)
  }
  function batch(items){
    const mesh=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial({roughness:.47,metalness:.18}),items.length)
    mesh.userData.absoluteHeight=true;mesh.castShadow=mesh.receiveShadow=true
    items.forEach(([m,c],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,color.setHex(c))})
    root.add(mesh);return mesh
  }
  batch(fixed)
  const spin=batch(rotor);spin.position.y=26.35
  const cars=batch(cabins.flat()),temp=new T.Matrix4(),base=new T.Matrix4()
  cars.boundingSphere=new T.Sphere(new T.Vector3(0,26,0),27)
  return (time,dusk,x,z)=>{
    root.visible=Math.hypot(x-X,z-Z)<510
    if(!root.visible)return
    const a=spin.rotation.z=time*.019
    spin.material.emissive.setHex(dusk?0x685535:0)
    let j=0
    cabins.forEach((cab,i)=>{
      base.makeTranslation(R*cos(a+i*step),26.35+R*sin(a+i*step),0)
      for(const [m] of cab)cars.setMatrixAt(j++,temp.multiplyMatrices(base,m))
    })
    cars.instanceMatrix.needsUpdate=true
  }
}
