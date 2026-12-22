// Shared plan for the paths, rendered paving and walking surface at the bend.
module.exports=function pondBend(d){
  const g=d.height,pond=d.garden.lakes[0],water=d.garden.levels[0]
  // The top of the stone quay is 46 cm above water. Wide apron by the
  // monument, narrower walk at the foot of the grassy bank on both sides.
  const quay=d.garden.quay=[]
  const width=i=>i===28||i===29?7.55:3.58
  const normal=(a,b)=>{
    const dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz)
    return [-dz/L,dx/L]
  }
  for(let i=9;i<=29;i++){
    const [x,z]=pond[i]
    const a=normal(pond[i-1],pond[i]),b=normal(pond[i],pond[i+1])
    const k=1/(1+a[0]*b[0]+a[1]*b[1])
    quay.push([x,z,(a[0]+b[0])*k,(a[1]+b[1])*k,width(i)])
  }
  const along=t=>quay.map(([x,z,a,b,w])=>[x+a*w*t,z+b*w*t])
  const centre=along(.5),back=along(1)
  const north=centre.slice(5,12).reverse(),south=centre.slice(11,17)
  d.garden.bend={north,south}
  d.paths=d.paths.filter(([,w,p])=>!p.some(([x,z])=>(x===-739.09&&z===-289.21)||(x===-742.01&&z===-270.62)))
  d.paths.push(['',3.3,centre,'footway'])
  d.paths.push(['',2.4,[[-773.7,-320.55],[-752.52,-286.35],centre[10]],'footway'])
  d.paths.push(['',2.4,[centre[13],[-693.28,-268.9],[-661.65,-276.81]],'footway'])
  const clamp=t=>Math.max(0,Math.min(1,t))
  const smooth=t=>{t=clamp(t);return t*t*(3-2*t)}
  const distance=(x,z,path,loop=false)=>{
    let best=Infinity
    for(let i=loop?0:1;i<path.length;i++){
      const [u,v]=path[(i+path.length-1)%path.length],[a,b]=path[i]
      const dx=a-u,dz=b-v,t=clamp(((x-u)*dx+(z-v)*dz)/(dx*dx+dz*dz))
      best=Math.min(best,Math.hypot(x-u-t*dx,z-v-t*dz))
    }
    return best
  }
  function inside(x,z){
    let wet=false
    for(let i=0,j=pond.length-1;i<pond.length;j=i++){
      const [a,b]=pond[i],[u,v]=pond[j]
      if((b>z)!==(v>z)&&x<a+(u-a)*(z-b)/(v-b))wet=!wet
    }
    return wet
  }
  const apron=-10.83
  const strip=g.walkStrip=[]
  const edge=quay.map(p=>p.slice(0,2))
  const band=edge.concat(back.slice().reverse())
  const within=(x,z)=>band.reduce((v,[a,b],i)=>{
    const [u,w]=band[(i+1)%band.length]
    return (b>z)!==(w>z)&&x<(u-a)*(z-b)/(w-b)+a?!v:v
  },false)
  for(let z=-407;z<=-253;z+=2)for(let x=-756;x<=-640;x+=2){
    const dist=distance(x,z,edge),rear=distance(x,z,back)
    if(dist>23||inside(x,z))continue
    const under=within(x,z),r=Math.hypot(x+734.37,z+262.14)
    // Keep the 1812 monument square flat. The former isolated raised pad
    // north of the bridge is replaced by one continuous slope.
    let grade=apron-.045+1.93*smooth((rear-1.6)/7.4)
    if(z< -349&&x> -689){
      grade=apron-.045+1.16*smooth((rear-1.5)/6.7)
      const square=smooth((x+681)/8)*smooth((z+407)/10)*smooth((-344-z)/9)
      grade+=(-9.72-grade)*square
    }
    const ramp=Math.max(0,1-Math.abs(z+370)/8)
    if(x> -687&&z< -360)grade+=(-10.74-grade)*smooth(ramp)*smooth((-661-x)/13)
    let weight=(1-smooth((dist-11)/12))*smooth((z+405)/12)*smooth((r-3.1)/3.3)
    if(x> -690&&z< -349){
      const blend=smooth((x+690)/7)*smooth((-640-x)/12)*smooth((z+405)/14)*smooth((-349-z)/10)
      const grade1812=-10.64+.008*(x+655)+.002*(z+369)
      const rise=smooth((rear-1.6)/8.5)
      const gradual=apron-.05+(grade1812-apron+.05)*rise
      grade+=(gradual-grade)*blend
      weight=Math.max(weight,blend)
    }
    if(z> -302&&x< -720)weight*=1-smooth((rear-1.6)/3.35)
    if(x>=-722&&x< -692&&z>=-265&&z<=-259){
      grade=-8.92;weight=1
    }
    // The west landing cuts through the embankment between the two
    // grottoes. Stop the new slope behind them, including the grid halo.
    const landing=smooth((x+745)/4)*smooth((-718-x)/6)*smooth((16-Math.abs(z+366))/5)
    if(landing>0){
      const road=-10.99+.11*smooth((x+731)/10)
      grade+=(road-grade)*landing
      weight=Math.max(weight,landing)
    }
    if(under||rear<1.75){grade=apron-.05;weight=1}
    if(dist<2.22||pond.some(([a,b])=>Math.abs(x-a)<2&&Math.abs(z-b)<2)){
      grade=water;weight=1
    }
    if(weight>0)strip.push([x,z,grade,weight])
  }
  // Panorama from Massovo Pole. Keep the centre clear and let the two
  // banks rise beside the arches rather than running across the fountains.
  const span=d.garden.grottoOffset=16
  for(let z=-403;z<=-331;z+=2)for(let x=-760;x<=-720;x+=2){
    const lateral=Math.abs(z+366),dx=Math.abs(x+734.65)
    const dry=smooth((distance(x,z,edge)-6.2)/5.5)
    const limit=dry*smooth((x+760)/9)*smooth((-720-x)/7)*smooth((36-lateral)/10)
    if(!limit)continue
    const front=span-4.8+5.9*(1-smooth((dx-3.1)/5.7))
    let height=-10.99+5.4*smooth((lateral-front)/7.6)
    // Natural shoulders against the masonry, with the recess left dry.
    const inset=1-smooth((dx-2.9)/2.9)
    height+=(-10.99+4.05*smooth((lateral-span-1)/3.7)-height)*inset
    if(z> -349){
      const stair=smooth((z+349)/2)*smooth((-731-x)/5)
      height+=(-10.85+5.9*Math.max(0,Math.min(1,(x+752)/16))-height)*stair
    }
    strip.push([x,z,height,limit])
  }
  for(const key of ['sites','lamps','benches'])
    d[key]=d[key].filter(([x,z])=>Math.abs(x+734.65)>10||Math.abs(z+366)>19)
  d.benches=d.benches.filter(([x,z])=>!(x===-753&&z===-345))
  d.lamps=d.lamps.filter(([x,z])=>!(x===-746&&(z===-361||z===-371)))
  for(const [x,z,h] of [[-744,-383,15],[-739,-389,16],[-729,-389,13],[-726,-382,17],
    [-749,-379,14],[-728,-349,14],[-733,-340,16],[-742,-337,17],[-746,-352,15]]){
    if(d.sites.every(([a,b])=>Math.hypot(x-a,z-b)>4))d.sites.push([x,z,h,81001-x*5+z])
  }
  // Level the inner wall walk last, so the shore blend cannot bury it.
  // Leave 6 m from the wall face and an unobstructed 4 m paved corridor.
  const walk=d.garden.wallWalk=[[-762.5,-306],[-748,-268],[-741,-250],[-733,-247],[-695,-210]]
  const alley=d.paths.find(([,w,p])=>w===5&&p.some(([x,z])=>x===-746&&z===-260))
  if(alley){alley[1]=4;alley[2].splice(3,3,...walk)}
  for(let z=-317;z<=-197;z+=2)for(let x=-774;x<=-684;x+=2){
    const r=distance(x,z,walk)
    if(r>=10)continue
    const weight=(1-smooth((r-4.1)/5.9))*smooth((z+317)/11)*smooth((-197-z)/11)
    strip.push([x,z,-9.6,weight])
  }
  for(const key of ['sites','lamps','benches'])
    d[key]=d[key].filter(([x,z])=>distance(x,z,walk)>2.45)
  for(const key of ['sites','lamps','benches']){
    d[key]=d[key].filter(([x,z])=>!within(x,z)&&distance(x,z,centre)>1.86)
  }
  for(const [x,z,h] of [[-742,-266,15],[-728,-262,14],[-723,-259,16],[-714,-261,15],[-702,-263,12],[-718,-248,14],[-739,-250,17],[-746,-277,12],[-706,-254,18]]){
    if(d.sites.every(([a,b])=>Math.hypot(x-a,z-b)>4.1)&&!within(x,z))d.sites.push([x,z,h,70501-x*3+z])
  }
  for(const z of [-387,-383,-379,-375])d.benches.push([-681.35+.18852*(z+363.31)+6.3,z,1.3845])
  for(const i of [5,7,12,16,17]){
    const [x,z,a,b]=quay[i]
    d.benches.push([x+a*3.13,z+b*3.13,Math.atan2(a,-b)])
  }
}
