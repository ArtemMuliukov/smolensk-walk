// Local relief at the edge of the old hill. Patch the derived height grid only.
module.exports=function terkinRelief(data){
  const g=data.height
  if(!g||!data.buildings.some(b=>b.id==='239326029'))return
  const soft=x=>{const t=Math.max(0,Math.min(1,x));return t*t*(3-2*t)}
  const X=25.45,Z=91.6,C=.97237,S=.23345
  const uv=(x,z)=>[S*(x-X)-C*(z-Z),C*(x-X)+S*(z-Z)]
  const ix=Math.round((X-g.x)/g.step),iz=Math.round((Z-g.z)/g.step)
  const center=g.values[iz][ix]
  const terrace=(x,z)=>{
    const [u,v]=uv(x,z)
    return soft((14.6-Math.abs(u))/5.8)*soft((13.9-Math.abs(v-2.2))/6.1)
  }
  for(let i=0;i<g.values.length;i++){
    const z=g.z+i*g.step
    if(z<65||z>155)continue
    for(let j=0;j<g.values[i].length;j++){
      const x=g.x+j*g.step
      if(x< -17||x>73)continue
      const old=g.values[i][j]
      const [u,v]=uv(x,z)
      // Taper the ends clear of the street, buildings and park entrances.
      // Crest follows the corridor between the northern and southern park paths.
      const distance=z-(114.6+.289*x+1.5*Math.sin(.126*x))
      const halfWidth=distance<0?14.1:18.9
      const mound=4.75*soft((x+12)/25)*soft((65-x)/24)*soft(1-Math.abs(distance)/halfWidth)
      g.values[i][j]=+(old+(center-old)*terrace(x,z)+mound).toFixed(3)
    }
  }
  // Canopy pixels are not individual trunks. Keep the paved forecourt clear.
  data.sites=data.sites.filter(([x,z])=>{
    const [u,v]=uv(x,z)
    return !(Math.abs(u)<7.96&&v> -4.78&&v<12.5)
  })
}
