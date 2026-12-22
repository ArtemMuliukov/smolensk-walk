// OSM 1137774559. Steel tower 180 m plus a 16 m antenna.
// Single instanced truss, independent of the short-range street furniture cull.
export function televisionTower(T,scene,level,stop){
  const x=-538.17,z=-105.75,y=level(x,z)
  const red=0xb13429,white=0xf5f2e9,steel=0x5c6366
  const root=new T.Group(),members=[],lights=[],beacons=[]
  root.name='Смоленская телебашня'
  root.position.set(x,y,z);root.rotation.y=-.19;scene.add(root)
  const up=new T.Vector3(0,1,0),o=new T.Object3D(),v=new T.Vector3()
  function tube(a,b,w,c,list=members){
    v.set(b[0]-a[0],b[1]-a[1],b[2]-a[2])
    o.position.set(...a).addScaledVector(v,.5)
    o.scale.set(w,v.length(),w);o.quaternion.setFromUnitVectors(up,v.normalize())
    o.updateMatrix();list.push([o.matrix.clone(),c])
  }
  const corner=(h,r,i)=>[i===0||i===3?-r:r,h,i%4<2?-r:r]
  const tiers=[[0,10.6],[12,9.25],[24,7.85],[36,6.52],[48,5.25],[60,4.14],[72,3.54],[84,3.14],[96,2.77],[108,2.4],[120,2.1],[132,1.81],[144,1.57],[156,1.29],[168,1.1],[180,.86]]
  for(let i=0;i<4;i++){
    const [a,,b]=corner(0,10.6,i),X=x+a*Math.cos(.19)-b*Math.sin(.19),Z=z+a*Math.sin(.19)+b*Math.cos(.19)
    const h=level(X,Z)-y
    tube([a,Math.min(-.5,h-.45),b],[a,Math.max(h+.74,.74),b],2.65,0x948f88)
    stop(X,Z,1.34)
  }
  for(let j=1;j<tiers.length;j++){
    const [h,r]=tiers[j-1],[H,R]=tiers[j],c=j%2?red:white
    for(let i=0;i<4;i++){
      const n=(i+1)%4,a=corner(h,r,i),b=corner(h,r,n),p=corner(H,R,i),q=corner(H,R,n)
      tube(a,p,.24+r*.036,c)
      tube(p,q,.19,c)
      tube(a,q,.145,c);tube(b,p,.145,c)
      const m=corner((h+H)/2,(r+R)/2,i)
      tube(m,corner(m[1],(r+R)/2,n),.097,c)
      tube(a,p,.36+r*.04,j%3===0?0x608eff:j%3===1?0xff4550:0xfff1de,lights)
      if(j%5===0){
        const e=corner(H,R+.86,i),f=corner(H,R+.86,n)
        tube(p,e,.22,steel);tube(e,f,.27,steel)
        tube(e,[e[0],H+1,e[2]],.087,steel)
        tube([e[0],H+1,e[2]],[f[0],H+1,f[2]],.088,steel)
        tube([e[0],H+1,e[2]],[e[0],H+1.6,e[2]],.61,0xff2916,beacons)
      }
    }
    tube([0,h,0],[0,H,0],.68,steel)
  }
  for(let i=0;i<4;i++)tube([0,180+4*i,0],[0,184+4*i,0],.88-i*.145,i%2?red:white)
  tube([0,195.55,0],[0,196,0],.65,0xff2211,beacons)
  const geo=new T.CylinderGeometry(.5,.5,1,6)
  function batch(items,mat){
    const mesh=new T.InstancedMesh(geo,mat,items.length),col=new T.Color()
    mesh.userData.absoluteHeight=true
    items.forEach(([m,c],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,col.setHex(c))})
    root.add(mesh);return mesh
  }
  const paint=new T.MeshStandardMaterial({roughness:.65,fog:false})
  batch(members,paint)
  const strips=batch(lights,new T.MeshBasicMaterial({fog:false}))
  const lamps=batch(beacons,new T.MeshBasicMaterial({fog:false}))
  // Keep the skyline visible beyond the dense near-ground haze.
  paint.onBeforeCompile=s=>{
    s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',
      'outgoingLight=mix(outgoingLight,vec3(.54,.65,.73),smoothstep(120.,970.,length(vViewPosition))*.76);\n#include <opaque_fragment>')
  }
  return (time,dusk,X,Z)=>{
    root.visible=Math.hypot(X-x,Z-z)<1090
    strips.visible=dusk
    lamps.visible=dusk&&time%2.6<1.6
  }
}
