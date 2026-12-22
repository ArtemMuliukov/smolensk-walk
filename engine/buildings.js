// Building footprints are in world x,z metres. All surface batches are local to a city block.
export function buildings(T, scene, data, tex, level) {
  let seed=3819
  const rand=()=> (seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296
  const pick=a=>a[Math.floor(rand()*a.length)]
  const list=data.buildings.filter(b=>!b.custom && b.poly.length>=3)
  function atlas(cols,rows,w,h,draw){
    const c=document.createElement('canvas')
    c.width=w*cols;c.height=h*rows
    const g=c.getContext('2d')
    for(let i=0;i<cols*rows;i++){
      g.save();g.translate(i%cols*w,Math.floor(i/cols)*h)
      g.beginPath();g.rect(0,0,w,h);g.clip()
      draw(g,i,(color,x,y,a,b)=>{g.fillStyle=color;g.fillRect(x,y,a,b)})
      g.restore()
    }
    const map=new T.CanvasTexture(c)
    map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
    return {map,cols,rows}
  }
  // One atlas for both lighting states. The emissive layer follows the glazing bars.
  function panes(night){
    seed=176
    return atlas(8,8,192,256,(g,i,r)=>{
      const shop=i>=48&&i<56,door=i>=56,on=night&&(i<16||shop)
      const frame=shop?'#3a3935':door?pick(['#3a4b41','#57362a','#443835','#34383a']):pick(['#ecebdd','#d4cebf','#e3ded0','#c1bbb0'])
      const grad=g.createLinearGradient(0,0,20,256)
      const sky=pick(['#6b869b','#52677e','#75868e','#586879'])
      grad.addColorStop(0,on?'#ffc677':sky);grad.addColorStop(1,on?'#844631':'#162634')
      r(grad,0,0,192,256)
      for(let k=0;k<6;k++){
        const y=95+rand()*65
        r('#0c1a2636',k*34,y,34,170)
        for(let l=0;l<4;l++)r('#eaf3f81a',k*34+8,y+8+l*24,9,13)
      }
      if(on){
        const lamp=g.createRadialGradient(103,71,3,103,71,92)
        lamp.addColorStop(0,'#fffada');lamp.addColorStop(1,'#ffb03900')
        r(lamp,0,0,192,200)
      }
      if(shop){
        for(let row=0;row<3;row++){
          const y=135+row*40
          r('#141c20ab',0,y,192,6)
          for(let x=0;x<190;x+=12){
            const h=10+rand()*23
            r(pick(['#805d43aa','#c9a17590','#d4ccc190','#31494d88']),x,y-h,10,h)
          }
        }
        r('#ece0b7ad',0,48,192,3)
      }else if(!door){
        const opening=rand()*75,cloth=pick(['#aeb4b6','#dec9b3','#888e93','#a89688'])
        for(let x=0;x<192;x+=2){
          const fold=Math.sin(.35*x)+Math.sin(.73*x)*.45
          if(Math.abs(x-96)<opening+fold*4)continue
          g.globalAlpha=.5+fold*.17
          r(on?'#ffde99':cloth,x,0,2,232+fold*3)
        }
        g.globalAlpha=1
        if(i%7===1)for(let y=10;y<150;y+=6)r('#dedad399',0,y,192,3)
        if(i%3===0){
          r('#513c31',36,219,23,20)
          for(let j=0;j<20;j++){
            g.fillStyle='#213622';g.beginPath()
            g.ellipse(47+rand()*33-16,206+rand()*15,4,11,rand()*3,0,6.29);g.fill()
          }
        }
      }
      // Paint a reflected strip of sky and eaves once into the glazing atlas.
      // Keep window divisions sharp and leave the emission atlas unaffected.
      if(!night&&!door){
        const skyBand=g.createLinearGradient(0,0,23,241)
        skyBand.addColorStop(0,'#c4deed64')
        skyBand.addColorStop(.51,'#8baabc29')
        skyBand.addColorStop(1,'#24333915')
        r(skyBand,0,0,192,256)
        let k=4177+i*293
        const jitter=()=>((k=Math.imul(k,1664525)+1013904223>>>0)/4294967296)
        const horizon=70+129*jitter()
        for(let x=-42;x<192;){
          const w=60+jitter()*87,y=horizon+jitter()*32
          r('#28364348',x,y,w,260-y);r('#dddac744',x,y,w,2)
          for(let X=x+7;X<x+w-7;X+=18)for(let Y=y+11;Y<248;Y+=27)
            r(jitter()>.76?'#faf0ce25':'#0e202e38',X,Y,9,16)
          x+=w
        }
        for(let j=0;j<52;j++)r('#e1e9ed19',jitter()*192,jitter()*252,.65,2+jitter()*22)
        if(i%5===3)r('#abc6cf2d',0,0,92,245)
      }
      function bar(x,y,w,h){
        r('#111519ab',x-3,y-3,w+6,h+7)
        r(night?'#000':frame,x,y,w,h)
        if(!night)r('#ffffff48',x,y,w,1.5)
      }
      if(door){
        bar(0,107,192,149);bar(0,0,26,256);bar(166,0,26,256)
        for(const y of [125,183]){
          r('#0005',23,y,146,45);r(frame,27,y+4,139,41)
        }
        r('#d4b37b',153,112,5,26)
      }else{
        if(i%4===0){bar(59,0,7,256);bar(125,0,7,256)}
        else bar(92,0,8,256)
        if(i%4!==2||shop)bar(0,62,192,7)
      }
      bar(0,0,192,12);bar(0,237,192,19);bar(0,0,10,256);bar(182,0,10,256)
      const shadow=g.createLinearGradient(0,0,0,65)
      shadow.addColorStop(0,'#110e0db0');shadow.addColorStop(1,'#110e0d00')
      r(shadow,0,0,192,65)
      if(night&&!on)r('#000',0,0,192,256)
    })
  }
  const glass=panes(false),lit=panes(true)
  const addressed=list.filter(b=>b.num)
  const ids=new Map(addressed.map((b,i)=>[b,i]))
  const signs=atlas(12,Math.max(1,Math.ceil(addressed.length/12)),320,96,(g,i,r)=>{
    const b=addressed[i]
    if(!b)return
    r('#173e72',0,0,320,96)
    g.lineWidth=2;g.strokeStyle='#fff';g.strokeRect(6,6,308,84)
    g.textAlign='center';g.fillStyle='#fff'
    if(b.street){
      const road=b.street.match(/улица|переулок|проспект|площадь|набережная|бульвар|шоссе/i)
      g.font='bold 18px Arial'
      g.fillText(road?road[0].toUpperCase():'',116,31)
      g.font='bold 37px Arial'
      g.fillText((road?b.street.replace(road[0],''):b.street).trim().toUpperCase(),116,road?70:60,205)
      r('#fff',226,6,88,84);g.fillStyle='#173e72'
    }
    g.font='bold 64px Arial';g.fillText(String(b.num),b.street?270:160,70,b.street?77:270)
  })
  const common={vertexColors:true}
  const wall=name=>new T.MeshStandardMaterial({...common,map:tex(name+'_Diffuse.jpg'),
    normalMap:tex(name+'_nor_gl.jpg',false),normalScale:new T.Vector2(.47,.47),roughness:.92})
  const plaster=wall('worn_plaster_wall'),brick=wall('red_brick_03'),ivory=wall('white_bricks')
  const foundation=wall('concrete_wall_004')
  // Keep the patchy fine normal detail, soften the contrast of the worn plaster scan.
  plaster.normalScale.set(.24,.24)
  plaster.onBeforeCompile=s=>{
    s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',
      'diffuseColor.rgb *= mix(vec3(.64), texture2D(map, vMapUv).rgb, .36);')
  }
  const windows=new T.MeshLambertMaterial({...common,map:tex('windows.png')})
  const shopMap=tex('fronts.png')
  const customMap=tex('commercial.png')
  const realStores=new T.MeshLambertMaterial({...common,map:customMap,emissiveMap:customMap,emissive:0xffe1ad,emissiveIntensity:.05})
  const stores=new T.MeshLambertMaterial({...common,map:shopMap,emissiveMap:shopMap,emissive:0xffe1ad,emissiveIntensity:.05})
  const roofing=new T.MeshStandardMaterial({...common,side:T.DoubleSide,roughness:.69,metalness:.1})
  const sash=new T.MeshLambertMaterial({...common,map:glass.map,emissiveMap:lit.map,emissive:0xffffff,emissiveIntensity:0})
  const enamel=new T.MeshLambertMaterial({...common,map:signs.map,emissiveMap:signs.map,emissive:0x565656})
  const plain=new T.MeshLambertMaterial()
  const cells=new Map(),tmp=new T.Object3D(),cube=new T.BoxGeometry(),rgb=new T.Color()
  let cell,origin,dx,dz,baseHeight
  const point=(u,y,v)=>[origin[0]+u*dx-v*dz,y+baseHeight,origin[1]+u*dz+v*dx]
  function box(u,y,v,w,h,d,color,near=false,roll=0){
    const a=near?cell.near:cell.trim
    tmp.position.set(...point(u,y,v));tmp.rotation.set(0,-Math.atan2(dz,dx),roll,'YXZ')
    tmp.scale.set(w,h,d);tmp.updateMatrix()
    a.push(...tmp.matrix.elements,...rgb.set(color).toArray())
  }
  function face(mat,ps,uv,color){
    if(!cell.batches.has(mat))cell.batches.set(mat,{p:[],uv:[],rgb:[],idx:[]})
    const t=cell.batches.get(mat),n=t.p.length/3
    rgb.set(color)
    for(const p of ps){t.p.push(...p);t.rgb.push(rgb.r,rgb.g,rgb.b)}
    t.uv.push(...uv);t.idx.push(n,n+1,n+2)
    if(ps.length===4)t.idx.push(n,n+2,n+3)
  }
  function panel(mat,s,i,u,y,v,w,h){
    const a=(i%s.cols+.014)/s.cols,b=1-(Math.floor(i/s.cols)+.014)/s.rows
    const c=a+.972/s.cols,d=b-.972/s.rows
    face(mat,[point(u-w/2,y,v),point(u+w/2,y,v),point(u+w/2,y+h,v),point(u-w/2,y+h,v)],[a,d,c,d,c,b,a,b],0xffffff)
  }
  const distance=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])
  function ring(points,hole){
    const p=points.filter((a,i)=>distance(a,points[(i+1)%points.length])>.01)
    let area=0
    p.forEach(([x,z],i)=>{const q=p[(i+1)%p.length];area+=x*q[1]-z*q[0]})
    return (area>0)!==hole?p.reverse():p
  }
  // Clip triangulated footprints to the four roof slopes. Courtyard openings survive clipping.
  function roof(rings,h,shape,tint,edge){
    const [a,b]=edge,L=distance(a,b),ux=(b[0]-a[0])/L,uz=(b[1]-a[1])/L
    const coord=([x,z])=>[(x-a[0])*ux+(z-a[1])*uz,(z-a[1])*ux-(x-a[0])*uz]
    const uv=rings[0].map(coord),us=uv.map(p=>p[0]),vs=uv.map(p=>p[1])
    const l=Math.min(...us),r=Math.max(...us),f=Math.min(...vs),k=Math.max(...vs)
    let slopes=[([x,y])=>y-f,([x,y])=>k-y]
    if(!/gabled|skillion/.test(shape))slopes.push(([x])=>x-l,([x])=>r-x)
    if(shape==='flat')slopes=[()=>0]
    if(shape==='skillion')slopes.length=1
    const pitch=Math.min(.53,6.8/Math.max(1,k-f))
    const outline=rings.map(p=>p.map(([x,z])=>new T.Vector2(x,z)))
    const vertices=rings.flat()
    const height=p=>Math.max(0,Math.min(...slopes.map(s=>s(coord(p)))))*pitch
    for(const tri of T.ShapeUtils.triangulateShape(outline[0],outline.slice(1))){
      for(const s of slopes){
        let ps=tri.map(i=>vertices[i])
        for(const t of slopes){
          if(t===s)continue
          const clipping=[]
          ps.forEach((p,i)=>{
            const q=ps[(i+1)%ps.length],u=coord(p),v=coord(q)
            const d=t(u)-s(u),e=t(v)-s(v)
            if(d>=0)clipping.push(p)
            if(d*e<0)clipping.push([p[0]+(q[0]-p[0])*d/(d-e),p[1]+(q[1]-p[1])*d/(d-e)])
          })
          ps=clipping
        }
        for(let i=2;i<ps.length;i++){
          const points=[ps[0],ps[i-1],ps[i]]
          face(roofing,points.map(p=>[p[0],h+height(p),p[1]]),[0,0,0,0,0,0],tint)
        }
      }
    }
    if(shape==='flat')return
    // Close gables and all exposed cuts along concave edges and inside courtyards.
    for(const path of rings)path.forEach((p,i)=>{
      const q=path[(i+1)%path.length],start=coord(p),end=coord(q),ts=[0,1]
      slopes.forEach((s,j)=>slopes.slice(j+1).forEach(t=>{
        const d=s(start)-t(start),e=s(end)-t(end)
        if(d*e<0)ts.push(d/(d-e))
      }))
      const at=t=>[p[0]+t*(q[0]-p[0]),p[1]+t*(q[1]-p[1])]
      ts.sort((a,b)=>a-b)
      for(let j=1;j<ts.length;j++){
        const m=at(ts[j-1]),n=at(ts[j]),y=height(m),z=height(n)
        if(Math.max(y,z)<.001)continue
        const base=[m[0],h,m[1]],next=[n[0],h,n[1]],top=[n[0],h+z,n[1]]
        if(z>.001)face(roofing,[base,next,top],[0,0,0,0,0,0],tint)
        if(y>.001)face(roofing,[base,top,[m[0],h+y,m[1]]],[0,0,0,0,0,0],tint)
      }
    })
  }
  for(const b of list){
    seed=17
    for(const c of String(b.id))seed=(Math.imul(seed,31)+c.charCodeAt(0))>>>0
    const outer=ring(b.poly,false)
    if(outer.length<3)continue
    const rings=[outer,...(b.holes||[]).map(p=>ring(p,true)).filter(p=>p.length>2)]
    const ix=Math.floor(b.x/92),iz=Math.floor(b.z/92),key=ix+','+iz
    if(!cells.has(key))cells.set(key,{batches:new Map(),near:[],trim:[],group:new T.Group(),x:ix*92+46,z:iz*92+46,radius:0})
    cell=cells.get(key)
    for(const [x,z] of outer)cell.radius=Math.max(cell.radius,Math.hypot(x-cell.x,z-cell.z))
    const h=Math.max(1.5,Number(b.h)||6),levels=Math.max(1,Math.min(Math.floor(h/2.45),Math.round(b.levels)||Math.round(h/3.3))),floor=h/levels
    const shed=/shed|garage|roof|hut|service|warehouse|industrial|kiosk/.test(b.kind)||h<2.6
    const classic=levels<=4&&!shed&&!/panel|concrete|glass/.test(b.style)
    const shop=/commercial|retail|supermarket|shop/.test(b.kind)
    const type=(b.style||'').toLowerCase()
    const mat=/brick/.test(type)||(!type&&rand()<.26)?(/white|silicate/.test(type)||rand()<.23?ivory:brick):plaster
    const color=(b.color||'').trim().toLowerCase()
    const tone=/^#([0-9a-f]{3}|[0-9a-f]{6})$/.test(color)||Object.hasOwn(T.Color.NAMES,color)?color:
      mat===plaster?pick([0xffe1ae,0xfff1cb,0xecc0a5,0xe6d6c6,0xfff9ea,0xd7e3cf,0xcbd6de,0xffda97,0xe4c6b8,0xf5ebd7]):pick([0xffe9cf,0xf5f4ed,0xe2d6c5])
    const trim=pick([0xf5ebd7,0xf9f4e7,0xe0d5c1,0xece9df]),stone=pick([0x82756c,0x736967,0x746e64,0x716359])
    const tin=b.roofTint??pick([0x566367,0x78483c,0x4f5656,0x716358,0x475c57,0x88473b])
    const edges=outer.map((p,i)=>[p,outer[(i+1)%outer.length]]).sort((a,b)=>distance(...b)-distance(...a))
    const shape=b.roof||(classic?'hipped':'flat')
    baseHeight=level(b.x,b.z)
    if(b.shop){
      const [a,c]=b.shop
      baseHeight=level((a[0]+c[0])/2,(a[1]+c[1])/2)
    }
    roof(rings,h+baseHeight,shape,tin,edges[0])
    const step=classic?3.04:3.47,variant=Math.floor(rand()*4)
    for(const path of rings)path.forEach((p,i)=>{
      origin=p
      const q=path[(i+1)%path.length],L=distance(p,q)
      if(L<.01)return
      dx=(q[0]-p[0])/L;dz=(q[1]-p[1])/L
      const main=p===edges[0][0],outside=path===outer
      const basis=mat===plaster?4.7:2.9
      const cut=outside&&b.portal&&b.shop&&distance(p,b.shop[0])<.05&&distance(q,b.shop[1])<.05?b.portal:null
      const soil=(u,v=0)=>level(origin[0]+u*dx-v*dz,origin[1]+u*dz+v*dx)-baseHeight
      let lower=-.52
      for(let k=0;k<=Math.ceil(L);k++)lower=Math.min(lower,soil(Math.min(k,L))-.66)
      function shell(a,z,y=-.18){
        face(mat,[point(a,y,0),point(z,y,0),point(z,h,0),point(a,h,0)],
          [a/basis,(y+.18)/basis,z/basis,(y+.18)/basis,z/basis,(h+.18)/basis,a/basis,(h+.18)/basis],tone)
        if(y<0){
          // A continuous structural back closes corners, even where the
          // visible concrete skin is displaced a few mm from the wall.
          face(foundation,[point(a,lower,0),point(z,lower,0),point(z,y,0),point(a,y,0)],
            [a/3,lower/3,z/3,lower/3,z/3,y/3,a/3,y/3],0xb1a699)
          face(foundation,[point(a,lower,.007),point(z,lower,.007),point(z,.14,.007),point(a,.14,.007)],
            [a/3,lower/3,z/3,lower/3,z/3,.047,a/3,.047],0xd4c9ba)
        }
      }
      if(cut){
        shell(0,cut.left);shell(cut.left,cut.right,cut.top);shell(cut.right,L)
      }else shell(0,L)
      // The location can supply its own street elevation over the shared shell.
      if(b.facade && outside && b.facade(p,q))return
      if(outside&&b.elevation?.({p,q,L,dx,dz,b,h,box,point,panel,face,soil,roofing,realStores,stores,
          sash,glass,windows,plaster,foundation,address:(u,y,v)=>{if(ids.has(b))panel(enamel,signs,ids.get(b),u,y,v,1.08,.34)}}))return
      box(L/2,h-.07,.035,L+.07,.15,.23,tin)
      if(L<.45)return
      box(L/2,.205,.007,L+.025,.51,.115,stone)
      if(classic){
        box(L/2,h-.235,.02,L+.05,.19,.29,trim)
        box(L/2,h-.37,.03,L+.04,.08,.17,stone,true)
        if(levels>1)box(L/2,floor,.03,L+.03,.17,.22,trim)
        if(L>5&&outside){
          for(const u of [.21,L-.21]){
            box(u,h/2,.02,.37,h-.43,.16,trim,true)
            box(u,h-.53,.06,.47,.23,.21,trim,true)
          }
        }
      }
      if(L<2.3)return
      const bays=Math.max(1,Math.round((L-.52)/step)),span=(L-.36)/bays
      const front=outside&&b.shop&&distance(p,b.shop[0])<.05&&distance(q,b.shop[1])<.05
      let first=0,last=-1
      if(front){
        const n=Math.min(bays,Math.max(3,Math.round(4*floor/span)))
        first=Math.floor((bays-n)/2);last=first+n-1
        const u=.18+(first+n/2)*span,w=n*span,h=Math.min(4.2,floor-.13)
        const row=b.business?({music:1,restaurant:2,cafe:3,shoes:3,pizza:2}[b.business.kind]??0):b.shop[2]
        const t=1-(row+.01)/4,bottom=t-.245
        const sill=Math.max(soil(u,.2),soil(u-w/2,.2),soil(u+w/2,.2))+.055
        const head=Math.max(h,sill+2.35)
        if(sill>0.08)box(u,(sill-.19)/2,.087,w,sill+.19,.18,stone)
        face(b.business?realStores:stores,[point(u-w/2,sill,.184),point(u+w/2,sill,.184),point(u+w/2,head,.184),point(u-w/2,head,.184)],
          [.006,bottom,.994,bottom,.994,t,.006,t],0xffffff)
        const apron=Math.min(soil(u,.61),soil(u-w*.1,.61),soil(u+w*.1,.61))-.15
        box(u,(sill+apron)/2,.32,w*.19,Math.max(.1,sill-apron),.62,stone)
        box(u,head,.15,w+.13,.13,.41,trim)
        for(const s of [-1,1]){
          box(u+s*w*.497,(head+sill)/2,.135,.16,head-sill,.28,trim,true)
          box(u+s*w*.235,sill+(head-sill)*.143,.194,w*.249,.087,.22,stone,true)
        }
      }
      const doorBay=main||(!shed&&L>14&&outside)?Math.floor(bays/2):-1
      if(shed&&doorBay<0)return
      if(outside&&L>7){
        box(.48,h/2,.158,.09,h-.26,.1,tin,true)
        for(let y=.65;y<h-.5;y+=3.1)box(.48,y,.155,.125,.043,.15,stone,true)
      }
      for(let j=0;j<bays;j++){
        const u=.18+span*(j+.5)
        const streetY=soil(u)
        if(b.basementWindows&&streetY < -1.08&&!shed&&outside&&j!==doorBay){
          const ww=Math.min(1.09,.52*span)
          panel(windows,{cols:4,rows:4},6,u,-.849,.034,ww,.538)
          box(u,-.869,.071,ww+.2,.087,.166,stone,true)
          for(let k=-2;k<=2;k++)box(u+k*ww*.16,-.58,.061,.031,.58,.043,0x353330,true)
        }
        for(let n=0;n<levels;n++){
          if(!n&&j>=first&&j<=last)continue
          const door=n===0&&j===doorBay,display=shop&&outside&&n===0&&!door
          if(shed&&!door)continue
          const w=Math.min(span*.72,door?(shed?2.45:1.41):display?2.88:classic?1.39:1.65)
          const high=Math.max(streetY,soil(u-w*.5),soil(u+w*.5))
          const landing=door?Math.max(high,soil(u,.59)):streetY
          const nominal=display?.51:n*floor+Math.min(1.02,floor*.267)
          const base=door?landing+.14:Math.max(nominal,high+(display?.23:.39))
          const pane=display?Math.min(2.6,floor-1):Math.min(floor*.55,2.28)
          const wh=door?Math.min(floor-.58,2.38,h-base-.26):Math.min(pane,nominal+pane-base)
          if(wh<(door?1.69:.57)||(!door&&n>0&&j===doorBay&&base<high+2.95))continue
          const idx=door?56+variant:display?48+Math.floor(rand()*8):4*Math.floor(rand()*12)+variant
          if(!door&&!display&&idx>=16)panel(windows,{cols:4,rows:4},Math.floor(rand()*16),u,base,.032,w,wh)
          else panel(sash,glass,idx,u,base,door?.079:.032,w,wh)
          if(door){
            const toe=Math.min(streetY,soil(u-w*.5-.21,.59),soil(u+w*.5+.21,.59),soil(u,.59))-.105
            box(u,(base+toe)/2,.28,w+.42,base-toe,.63,stone)
            box(u,base+wh+.16,.42,w+.61,.11,1,tin)
            for(const sign of [-1,1])box(u+sign*(w/2+.065),base+wh/2,.065,.13,wh,.16,trim,true)
            box(u+w*.32,landing+1.15,.137,.04,.32,.091,0xcab283,true)
          }else{
            box(u,base-.034,.075,w+.26,.095,.23,trim,true)
            if(classic||display){
              box(u,base+wh+.055,.06,w+.29,.115,.2,trim,true)
              for(const sign of [-1,1])box(u+sign*(w/2+.043),base+wh/2,.025,.095,wh,.14,trim,true)
              if(!display&&n===1&&outside)box(u,base+wh+.16,.07,w+.42,.1,.26,trim,true)
            }
          }
        }
      }
      if(ids.has(b)&&outside&&L>6&&(main||L>12)){
        const width=b.street?1.09:.51
        panel(enamel,signs,ids.get(b),.18+span,Math.min(2.05+soil(.18+span),h-.68),.16,width,.34)
      }
    })
  }
  for(const c of cells.values()){
    for(const [mat,batch] of c.batches){
      const geo=new T.BufferGeometry()
      geo.setAttribute('position',new T.Float32BufferAttribute(batch.p,3))
      geo.setAttribute('color',new T.Float32BufferAttribute(batch.rgb,3))
      geo.setAttribute('uv',new T.Float32BufferAttribute(batch.uv,2))
      geo.setIndex(batch.idx);geo.computeVertexNormals()
      const m=new T.Mesh(geo,mat)
      m.receiveShadow=true;m.castShadow=mat!==sash&&mat!==enamel
      c.group.add(m)
    }
    function instances(arr){
      if(!arr.length)return null
      const mesh=new T.InstancedMesh(cube,plain,arr.length/19)
      for(let i=0;i<arr.length;i+=19){
        mesh.setMatrixAt(i/19,tmp.matrix.fromArray(arr,i))
        mesh.setColorAt(i/19,rgb.fromArray(arr,i+16))
      }
      mesh.receiveShadow=true;c.group.add(mesh)
      return mesh
    }
    instances(c.trim)
    c.detail=instances(c.near)
    c.trim=c.near=c.batches=null
    scene.add(c.group)
  }
  function light(dusk){sash.emissiveIntensity=Math.max(0,Math.min(1,+dusk||0))*1.28;realStores.emissiveIntensity=stores.emissiveIntensity=dusk?.58:.05}
  light.update=(x,z)=>{
    for(const c of cells.values()){
      const d=Math.hypot(x-c.x,z-c.z)-c.radius
      c.group.visible=d<480
      if(c.detail)c.detail.visible=d<105
    }
  }
  return light
}
