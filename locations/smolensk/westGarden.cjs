// West amusement terrace. Coordinates in local metres. Alter the final grid
// so camera, collisions, planting and ground use the same height surface.
module.exports=function westGarden(d){
  d.places.push(['Смоленская телебашня','Дзержинского',-538.17,-105.75],
    ['Кафе «Ковчег»','улица Дзержинского, 18А',-808.21,-122.11],
    ['Сувениры нашего города','Лопатинский сад',-740,-400],
    ['Кофе и мороженое','У колеса обозрения',-786,-248])
  const g=d.height
  d.places.push(['Фонтан у бюста Пушкина','Пушкинский сад',-677.55,-92.36],
    ['Беседка на холме','Лопатинский сад',-734.37,-262.14],
    ['Лодочная станция','Прокат катамаранов',-771.09,-447.06],
    ['Пицца Домино','Дзержинского, 16',-638.05,-50.06])
  const smooth=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)}
  // Blend only broad dry slopes. Both DEMs smooth the banks and include
  // canopy noise, so preserve the two ponds, constructed terraces and ramparts.
  const contour=require('./parkSlope.json')
  for(let z=-456;z<=-84;z+=2)for(let x=-834;x<=-526;x+=2){
    const east=clipZone(x,-654,-526,30)*clipZone(z,-414,-112,35)
    const west=clipZone(x,-834,-768,22)*clipZone(z,-345,-246,24)
    const w=Math.max(east,west)
    if(!w)continue
    const u=(x+860)/20,v=(z+480)/20,i=Math.floor(u),j=Math.floor(v)
    const row=k=>contour[k][i]+(u-i)*(contour[k][i+1]-contour[k][i])
    const target=d.garden.levels[0]+row(j)+(v-j)*(row(j+1)-row(j))
    const line=g.values[(z-g.z)/2],k=(x-g.x)/2,h=line[k]
    const dry=smooth((h-d.garden.levels[1]-.12)/1.3)
    line[k]+=w*dry*1.35*Math.tanh((target-h)/2.8)
  }
  function clipZone(v,a,b,r){return smooth((v-a)/r)*smooth((b-v)/r)}
  for(let j=0;j<g.values.length;j++){
    const z=g.z+j*g.step
    if(z< -315||z> -207)continue
    for(let i=0;i<g.values[j].length;i++){
      const x=g.x+i*g.step
      if(x< -775||x> -493)continue
      const old=g.values[j][i]
      // Continue the approach through the gate without the old raised disc.
      const k=smooth((x+626)/40)*smooth((-495-x)/36)*smooth((33-Math.abs(z+278.5))/19)
      if(k>0)g.values[j][i]+=k*(-6.47+.0018*(x+557)-old)
      // Long rampart parallels OSM wall 1100555274, 98345078, 1100555273.
      // Keep the ridge behind the shore walk at the tight western turn.
      if(x> -676)continue
      const axis=[[-762,-306],[-750.5,-282],[-744.5,-271],[-734.37,-262.14],[-724.65,-249.97]]
      let best=Infinity,along=0
      for(let k=1;k<axis.length;k++){
        const [u,v]=axis[k-1],du=axis[k][0]-u,dv=axis[k][1]-v
        const t=Math.max(0,Math.min(1,((x-u)*du+(z-v)*dv)/(du*du+dv*dv)))
        const d=Math.hypot(x-u-t*du,z-v-t*dv)
        if(d<best){best=d;along=k-1+t}
      }
      // Descend immediately after the lookout, along the existing stair.
      const end=(x+734.37)*Math.cos(.895)+(z+262.14)*Math.sin(.895)
      const taper=smooth(along/1.2)*(1-smooth((end-3.1)/12))
      const crest=-4.84-.38*Math.max(0,Math.abs(along-3)-.45)
      // Preserve the flooded footprint and both waterline interpolation rows.
      let coast=Infinity
      for(const lake of d.garden.lakes){
        let wet=false
        for(let l=0;l<lake.length;l++){
          const [a,b]=lake[l],[u,v]=lake[(l+1)%lake.length],dx=u-a,dz=v-b
          const t=Math.max(0,Math.min(1,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz)))
          coast=Math.min(coast,Math.hypot(x-a-t*dx,z-b-t*dz))
          if((z<b)!==(z<v)&&x<(u-a)*(z-b)/(v-b)+a)wet=!wet
        }
        if(wet)coast=0
      }
      const strength=smooth((coast-3.6)/3.3)*taper*smooth((15.2-best)/9.45)*smooth((-718-x+Math.max(0,z+249)*1.12)/7)
      g.values[j][i]=old+strength*(crest-old)
    }
  }
  d.sites=d.sites.filter(([x,z])=>Math.hypot(x+734.37,z+262.14)>4.4)
  const pads=[[-783.25,-198.17,8,13,-9.61],[-782,-221,7,7,-9.35],[-797,-218,5.6,5.6,-9.69]]
  for(let j=0;j<g.values.length;j++){
    const z=g.z+j*g.step
    if(z< -242||z> -172)continue
    for(let i=0;i<g.values[j].length;i++){
      const x=g.x+i*g.step
      if(x< -814||x> -764)continue
      for(const [a,b,w,h,y] of pads){
        const distance=Math.hypot(Math.max(0,Math.abs(x-a)-w),Math.max(0,Math.abs(z-b)-h))
        const t=Math.max(0,1-distance/8)
        g.values[j][i]+=t*t*(3-2*t)*(y-g.values[j][i])
      }
    }
  }
  const clear=([x,z])=>!pads.some(([a,b,w,h])=>Math.abs(x-a)<w+.6&&Math.abs(z-b)<h+.6)
  d.sites=d.sites.filter(clear)
  d.lamps=d.lamps.filter(clear)
  // Two planted strips beside the approach, leaving the central path open.
  for(const [x,z,h] of [[-813,-214,14],[-815,-209,17],[-812,-200,13],[-801,-191,16],[-772,-211,12],[-772,-225,15]]){
    if(d.sites.every(([a,b])=>Math.hypot(x-a,z-b)>4))d.sites.push([x,z,h,Math.abs(x*1024+z)])
  }
  for(const z of [-209,-205])d.benches.push([-810,z,-Math.PI/2])
  // Footbridge 484417833 crosses the path to the landing, not the pond approach.
  const A=Math.atan2(7.7,-2.54),c=Math.cos(A),s=Math.sin(A)
  const X=-788.08,Z=-435.22
  const uv=(x,z)=>[(x-X)*c+(z-Z)*s,(z-Z)*c-(x-X)*s]
  const bank=z=>-681.35+.18852*(z+363.31)
  const clip=(v,l,r,f)=>smooth((v-l)/f)*smooth((r-v)/f)
  for(let j=0;j<g.values.length;j++){
    const z=g.z+j*g.step
    if(z< -459||z> -342)continue
    for(let i=0;i<g.values[j].length;i++){
      const x=g.x+i*g.step
      if(x< -823||x> -653)continue
      const mix=(y,t)=>g.values[j][i]+=t*(y-g.values[j][i])
      const [u,v]=uv(x,z)
      const r=Math.abs(v)
      const shore=smooth((z+448)/6)+smooth((-779-x)/7)
      const island=clip(u,-15,21,9)*clip(r,-2,24,10)*Math.min(1,shore)*smooth((-769-x)/5)
      const ridge=smooth((r-4.25)/4.3)
      mix(-11.35+6.4*ridge*(1-smooth((Math.abs(u)-3.4)/12.6)),island)
      // Flat landings and straight passage below the brick vault.
      mix(-4.95,clip(r,5.5,17,3.2)*clip(u,-6,6,3))
      mix(-11.35,clip(u,-16,20,6)*clip(v,-7,7,3))
      // Keep the passage between the lion grottoes level.
      const dz=Math.abs(z+366)
      mix(-11.35+.5*smooth((-723-x)/19),clip(x,-755,-719,6)*smooth((10.4-dz)/4.6))
      // Cut the full depth of both niches into the embankment, including
      // the outer samples used by the interpolated terrain triangles.
      mix(-10.99,clip(x,-745,-724,4)*smooth((12-dz)/2))
      // The former lone niche is no longer cut into the south slope.
      mix(-10.85+5.9*smooth((x+752)/15),clip(x,-758,-737,5)*clip(z,-348,-331,6))
    }
  }
  const clearCrossing=([x,z])=>{
    const [u,v]=uv(x,z)
    return !(Math.abs(u)<16&&Math.abs(v)<15)
      &&!(Math.abs(z+366)<10&&Math.abs(x+734)<7)
      &&!(z> -393&&z< -373&&x>bank(z)+1&&x<bank(z)+15)
  }
  for(const key of ['sites','benches','lamps'])d[key]=d[key].filter(clearCrossing)
  for(const z of [-388,-384,-380,-376])d.benches.push([bank(z)+6.65,z,1.3845])
  d.paths=d.paths.filter(([n,w,p])=>!(w===3.7&&p[0][0]===-734))
  const world=(u,v)=>[X+c*u-s*v,Z+s*u+c*v]
  d.paths.push(['',3.7,[world(0,-14),world(0,14)],'footway'],
    ['',4.1,[world(-14,0),world(0,0),world(13,0),[-788,-409]],'footway'],
    ['',4,[[-681,-390],[-679,-380],[-676,-370]],'footway'])
  d.places.push(['Площадка у воды','Спуск к пруду',-679,-382])
  // Outer bank west of the curtain wall. The two panoramas look across
  // it from (-813,-295) and (-769,-275). Retain the lamp and flat footway.
  const foot=[[-775,-336],[-784,-311],[-778,-277],[-767,-248]]
  const ridge=[[-793,-290],[-799,-285],[-810,-279],[-819,-270],[-823,-260]]
  const reach=(x,z,path)=>{
    let best=Infinity
    for(let i=1;i<path.length;i++){
      const [a,b]=path[i-1],dx=path[i][0]-a,dz=path[i][1]-b
      const t=Math.max(0,Math.min(1,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz)))
      best=Math.min(best,Math.hypot(x-a-t*dx,z-b-t*dz))
    }
    return best
  }
  for(let z=-330;z<=-242;z+=2)for(let x=-844;x<=-760;x+=2){
    const road=reach(x,z,foot),r=reach(x,z,ridge)
    const fade=smooth((z+326)/15)*smooth((-243-z)/12)
    const y=g.values[(z-g.z)/2],k=(x-g.x)/2
    const base=y[k]+(-9.96-y[k])*fade*(1-smooth((road-5)/6))
    const face=smooth((road-5.3)/3.3)
    const crest=-4.53-.012*Math.max(0,-797-x)
    const weight=face*(1-smooth((r-3.6)/10.8))*smooth((-248-z)/13)
    const pad=1-smooth((Math.hypot(x+793,z+290)-3.9)/2.1)
    y[k]=base+(crest-base)*Math.max(weight,pad)
  }
  d.sites=d.sites.filter(([x,z])=>Math.hypot(x+793,z+290)>4.1&&
    !(z>=-310&&z<=-256&&reach(x,z,foot)<2.27))
  require('./pondBend.cjs')(d)
}
