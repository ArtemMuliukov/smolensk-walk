// OSM 109923070. The projecting bay faces Dzerzhinskogo.
// Architectural details and furniture are illustrative.
export function arkCafe(T,scene,data,tex,obstacles,kit,level){
  const b=data.buildings.find(o=>String(o.id)==='109923070')
  if(!b||b.poly.length!==8)return
  const [x1,z1]=b.poly[4],[x2,z2]=b.poly[5]
  const x=(x1+x2)/2,z=(z1+z2)/2,a=Math.atan2(z1-z2,x1-x2)
  const c=Math.cos(a),s=Math.sin(a)
  const wood=0x613e30,cream=0xefd8ae,green=0x2e524b,gold=0xca9851
  const canvas=document.createElement('canvas')
  canvas.width=1024
  canvas.height=256
  const g=canvas.getContext('2d')
  g.fillStyle='#153e39'
  g.fillRect(0,0,1024,256)
  g.strokeStyle='#e7bc70'
  g.lineWidth=6
  g.strokeRect(25,14,974,228)
  g.fillStyle='#efc57b'
  g.textAlign='center'
  g.font='bold 48px Georgia'
  g.fillText('К А Ф Е',512,75)
  g.font='bold 148px Georgia'
  g.fillText('КОВЧЕГ',512,208,875)
  const map=new T.CanvasTexture(canvas)
  map.colorSpace=T.SRGBColorSpace
  map.anisotropy=4
  const sign=new T.MeshLambertMaterial({map,vertexColors:true})
  b.color='#d8b891'
  b.style='plaster'
  b.roof='hipped'
  b.roofTint=0x664238
  b.elevation=({p,q,L,h,box,panel,sash,glass,address})=>{
    const door=Math.hypot((p[0]+q[0])/2-x,(p[1]+q[1])/2-z)<.1
    const mid=L/2
    box(mid,.25,0,L,.62,.22,wood)
    box(mid,3.8,0,L+.03,.15,.32,cream)
    box(mid,h-.13,0,L+.12,.26,.48,wood)
    box(mid,h-.32,0,L+.07,.11,.32,cream)
    const n=Math.max(1,Math.floor(L/2.35))
    for(let i=0;i<n;i++){
      const u=(i+.5)*L/n,w=Math.min(1.64,L/n-.65)
      for(const y of [0.67,4.23]){
        if(door&&y<1)continue
        const height=y<1?2.16:1.75
        box(u,y+height/2,.045,w+.21,height+.21,.13,wood)
        panel(sash,glass,(i+3)%8,u,y,.12,w,height)
        box(u,y-.08,.13,w+.38,.16,.32,cream)
        box(u,y+height+.08,.12,w+.31,.13,.26,cream)
        box(u,y+height/2,.14,.065,height,.06,wood,true)
      }
    }
    if(door){
      box(mid,1.25,.1,2.1,2.5,.24,wood)
      for(const side of [-1,1]){
        box(mid+.47*side,1.45,.24,.8,1.74,.06,0x354c4e)
        box(mid+.14*side,1.14,.31,.05,.42,.09,gold)
        box(mid+1.54*side,1.97,.2,.24,.45,.28,0xffdb86)
        box(mid+1.54*side,2.23,.2,.33,.09,.34,green)
      }
      box(mid,2.57,.55,2.83,.14,1.3,green)
      box(mid,3.17,.1,3.71,.98,.25,wood)
      panel(sign,{cols:1,rows:1},0,mid,2.72,.24,3.6,.9)
      address(mid-1.51,1.25,.14)
    }
    return true
  }

  // Local metres from the entrance. The terrace occupies only the east
  // side of the approach within cafe parcel 1100625015.
  const point=(u,v)=>[x+u*c-v*s,z+u*s+v*c]
  const base=level(...point(4.5,3))
  function box(u,y,v,w,t,d,color){
    const [X,Z]=point(u,v)
    kit.part('rigidBox',X,base+y-level(X,Z),Z,w,t,d,color,a)
  }
  box(4.5,-.17,3,5.5,.55,3.9,wood)
  for(const u of [1.86,7.14])for(const v of [1.16,4.84]){
    box(u,1.4,v,.14,2.8,.14,wood)
    obstacles.push([...point(u,v),.13])
  }
  for(const v of [1.16,4.84])box(4.5,2.69,v,5.68,.22,.15,wood)
  for(let i=0;i<17;i++){
    const u=1.7+(i+.5)*5.6/17,color=i%2?cream:green
    box(u,2.85,3,5.6/17,.09,4.16,color)
    box(u,2.72,5.05,5.6/17,.25,.07,color)
  }
  for(const u of [3.1,5.9]){
    box(u,.53,3,.14,.84,.14,green)
    box(u,.97,3,1.12,.09,.93,wood)
    obstacles.push([...point(u,3),.65])
    for(const side of [-1,1]){
      const v=3+side*.88
      box(u,.34,v,.37,.45,.36,wood)
      box(u,.59,v,.55,.09,.5,cream)
      box(u,.84,v+.23*side,.55,.55,.08,green)
      obstacles.push([...point(u,v),.33])
    }
  }
}
