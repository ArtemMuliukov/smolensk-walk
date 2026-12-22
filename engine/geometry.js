export function signed(p,x,z) {
  let d=Infinity,inRing=false
  for(let i=0,j=p.length-1;i<p.length;j=i++){
    const [a,b]=p[j],[c,e]=p[i],u=c-a,v=e-b
    if((b>z)!==(e>z)&&x<a+u*(z-b)/v)inRing=!inRing
    const t=Math.max(0,Math.min(1,((x-a)*u+(z-b)*v)/(u*u+v*v||1)))
    d=Math.min(d,(x-a-u*t)**2+(z-b-v*t)**2)
  }
  return (inRing?1:-1)*Math.sqrt(d)
}
export function gap(b,x,z){
  let d=-signed(b.poly,x,z)
  for(const p of b.holes)d=Math.max(d,signed(p,x,z))
  return d
}
export function world(data,obstacles) {
  const tiles=new Map(),cell=v=>Math.floor(v/24)
  function add(item,l,t,r,b){
    for(let i=cell(l-1);i<=cell(r+1);i++)for(let j=cell(t-1);j<=cell(b+1);j++){
      const key=i+':'+j
      if(!tiles.has(key))tiles.set(key,[])
      tiles.get(key).push(item)
    }
  }
  for(const b of data.buildings){
    const X=b.poly.map(p=>p[0]),Z=b.poly.map(p=>p[1])
    add(b,Math.min(...X),Math.min(...Z),Math.max(...X),Math.max(...Z))
  }
  for(const q of obstacles){
    const [x,z,r]=q
    add(q,x-r,z-r,x+r,z+r)
  }
  const margin=(x,z)=>signed(data.bounds,x,z)
  function free(x,z,r=.34){
    if(margin(x,z)<r)return false
    if(data.garden&&x< -540&&x> -790&&z< -48&&z> -505){
      for(const [i,shore] of data.garden.lakes.entries()){
        if(signed(shore,x,z)<-r)continue
        const [[a,b],[c,d]]=data.garden.bridges[i],u=c-a,v=d-b,L=Math.hypot(u,v)
        const t=((x-a)*u+(z-b)*v)/L
        if(t< -1||t>L+1||Math.abs((x-a)*v-(z-b)*u)/L>(i?1.9:2.5)-r-.1)return false
      }
    }
    for(const b of tiles.get(cell(x)+':'+cell(z))||[]){
      if(b.poly?gap(b,x,z)<r+.1:(x-b[0])**2+(z-b[1])**2<(r+b[2])**2)return false
    }
    return true
  }
  function nearby(x,z,limit=120){
    for(let d=0;d<limit;d+=.72){
      const count=Math.max(1,Math.ceil(d*5))
      for(let j=0;j<count;j++){
        const a=j*2*Math.PI/count,X=x+Math.sin(a)*d,Z=z+Math.cos(a)*d
        if(free(X,Z,.61))return [X,Z]
      }
    }
  }
  function slide(x,z,dx,dz){
    if(free(x+dx,z+dz))return [x+dx,z+dz]
    const len=Math.hypot(dx,dz),a=Math.atan2(dz,dx)
    for(let i=1;i<=5;i++)for(const s of [-1,1]){
      const turn=i*Math.PI/12,r=len*Math.cos(turn)
      const X=x+r*Math.cos(a+s*turn),Z=z+r*Math.sin(a+s*turn)
      if(free(X,Z))return [X,Z]
    }
    return [x,z]
  }
  return {margin,free,nearby,slide}
}
