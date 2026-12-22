export function landscape(data){
  const grid=data.height
  if(!grid)return ()=>0
  const rows=grid.values,m=rows.length-1,n=rows[0].length-1
  const clamp=(v,b)=>Math.max(0,Math.min(v,b-.00001))
  function raw(x,z){
    const u=clamp((x-grid.x)/grid.step,n),v=clamp((z-grid.z)/grid.step,m)
    const a=Math.floor(u),b=Math.floor(v),t=u-a,s=v-b
    return (rows[b][a]*(1-t)+rows[b][a+1]*t)*(1-s)+(rows[b+1][a]*(1-t)+rows[b+1][a+1]*t)*s
  }
  if(grid.baked&&data.extent){
    // Sample exactly the two rendered triangles of each ground cell. At a
    // grade break the bilinear source grid can miss the street by metres.
    const [cx,cz,w,h]=data.extent
    function axis(a,size,ranges){
      const points=[],lookup=new Int32Array(Math.ceil(size))
      for(let i=a;i<a+size;i+=ranges.some(([l,r])=>i>=l&&i<r)?2:4)points.push(i)
      points.push(a+size)
      for(let i=0;i<points.length-1;i++)lookup.fill(i,points[i]-a,points[i+1]-a)
      return {points,lookup}
    }
    const X=axis(cx-w/2,w,[[-24,80],[264,348],...(data.garden?[[-810,-524]]:[])]),Z=axis(cz-h/2,h,[[61,241],...(data.garden?[[-500,-52]]:[])])
    const xs=X.points,zs=Z.points,heights=zs.map(z=>Float32Array.from(xs,x=>raw(x,z)))
    // Optional surveyed or graded vertices, shared by walking and rendering.
    for(const [x,z,h,weight] of grid.walkStrip??[]){
      const i=X.lookup[x-xs[0]],j=Z.lookup[z-zs[0]]
      if(xs[i]===x&&zs[j]===z)heights[j][i]+=(h-heights[j][i])*weight
    }
    const surface=(x,z)=>{
      const a=x-xs[0],b=z-zs[0]
      if(a<0||b<0||a>w||b>h)return raw(x,z)
      const i=X.lookup[Math.min(w-1,Math.floor(a))],j=Z.lookup[Math.min(h-1,Math.floor(b))]
      const u=(x-xs[i])/(xs[i+1]-xs[i]),v=(z-zs[j])/(zs[j+1]-zs[j])
      const top=heights[j],bottom=heights[j+1]
      return u+v<=1?top[i]*(1-u-v)+top[i+1]*u+bottom[i]*v:
        bottom[i+1]*(u+v-1)+bottom[i]*(1-u)+top[i+1]*(1-v)
    }
    surface.meshAxes={xs,zs}
    return surface
  }
  if(grid.baked)return raw
  // Platforms prevent sloping fountain water, steps, and landmark foundations.
  const pads=data.pads.map(([a,b,c,d,r])=>[a,b,c,d,r,raw((a+c)/2,(b+d)/2)])
  return (x,z)=>{
    let h=raw(x,z)
    for(const p of pads){
      const dx=Math.max(0,p[0]-x,x-p[2]),dz=Math.max(0,p[1]-z,z-p[3]),d=dx*dx+dz*dz
      if(d>=p[4]*p[4])continue
      const t=Math.sqrt(d)/p[4];h=p[5]+(h-p[5])*t*t*(3-2*t)
    }
    return h
  }
}

// Place static scenery before adding dynamic vegetation and the ground.
export function drape(T,scene,level){
  const p=new T.Vector3(),m=new T.Matrix4(),inv=new T.Matrix4()
  scene.updateMatrixWorld(true)
  scene.traverse(o=>{
    if(o.userData.absoluteHeight)return
    if(o.userData.rigid){o.position.y+=level(o.position.x,o.position.z);return}
    if(o.parent?.userData.rigid)return
    if(!o.isMesh&&!o.isPoints&&!o.isLineSegments||o.userData.dynamicPlants)return
    inv.copy(o.matrixWorld).invert()
    if(o.isInstancedMesh){
      for(let i=0;i<o.count;i++){
        o.getMatrixAt(i,m)
        const e=m.elements
        p.setFromMatrixPosition(m).applyMatrix4(o.matrixWorld)
        const dy=level(p.x,p.z)
        // Follow changes in elevation along long rails, kerbs and ledges.
        if(o.userData.fitSlope){
          for(let j of [0,8]){
            const u=e[j]/2,v=e[j+2]/2
            if(u*u+v*v>.1)e[j+1]+=level(p.x+u,p.z+v)-level(p.x-u,p.z-v)
          }
        }
        p.y+=dy;p.applyMatrix4(inv);m.setPosition(p)
        o.setMatrixAt(i,m)
      }
      o.instanceMatrix.needsUpdate=true
      o.computeBoundingSphere()
    }else{
      const g=o.geometry=o.geometry.clone(),attr=g.attributes.position
      for(let i=0;i<attr.count;i++){
        p.fromBufferAttribute(attr,i).applyMatrix4(o.matrixWorld)
        p.y+=level(p.x,p.z)
        p.applyMatrix4(inv);attr.setXYZ(i,p.x,p.y,p.z)
      }
      attr.needsUpdate=true;g.computeBoundingSphere()
    }
  })
}
