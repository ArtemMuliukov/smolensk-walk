// Near-field growth along real tree lines. One instanced draw, no shadow pass.
export function undergrowth(T,scene,data,tex,level){
  const mask=tex('ground.png',false),[cx,cz,w,h]=data.extent
  const {sin,cos,abs,floor}=Math
  const geo=new T.BufferGeometry(),pos=[],rgb=[],idx=[]
  let seed=81432
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  function vertex(x,y,z,tint,gain){
    const c=new T.Color(tint).multiplyScalar(gain)
    pos.push(x,y,z);rgb.push(c.r,c.g,c.b)
    return pos.length/3-1
  }
  for(let j=0;j<21;j++){
    const a=2.4*j,b=a+rand()*1.7,r=rand()*.175,x=cos(a)*r,z=sin(a)*r
    const broad=j%6===0,length=(broad?.078:.128)+rand()*.118
    const reach=length*(broad?1.14:.36+rand()*.5),width=broad?.024:.004+rand()*.005
    const hue=[0x85924a,0x697c33,0x758840,0xa59c57,0x799142][j%5]
    const stalk=(u,y,v,g)=>vertex(x+u*reach*cos(b)-width*v*sin(b),y*length,z+u*reach*sin(b)+width*v*cos(b),hue,g)
    const k=stalk(0,-.16,-.45,.19)
    stalk(0,-.16,.45,.25);stalk(.36,.65,-1,.71);stalk(.36,.65,1,.96);stalk(1,broad?.65:1,0,1.18)
    idx.push(k,k+1,k+2,k+2,k+1,k+3,k+2,k+3,k+4)
  }
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));geo.setIndex(idx)
  const normals=pos.map((v,i)=>i%3===1?1:v*1.6)
  geo.setAttribute('normal',new T.Float32BufferAttribute(normals,3))
  const mat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
  const wind={value:0}
  mat.onBeforeCompile=s=>{
    s.uniforms.grassTime=wind
    s.vertexShader='uniform float grassTime;\n'+s.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      vec3 anchor=instanceMatrix[3].xyz;
      float fade=1.-smoothstep(14.,21.,distance(cameraPosition,anchor));
      transformed.y*=fade;
      transformed.x+=.55*transformed.y*transformed.y*sin(dot(anchor.xz,vec2(.65,.39))+grassTime*1.9);
    `)
    s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\nnormal *= faceDirection;')
  }
  const cap=1750,grass=new T.InstancedMesh(geo,mat,cap)
  grass.name='Разнотравье';grass.frustumCulled=false;grass.visible=false;grass.receiveShadow=true
  grass.userData.dynamicPlants=true;grass.instanceMatrix.setUsage(T.DynamicDrawUsage);scene.add(grass)
  const m=new T.Matrix4(),v=new T.Vector3(),tint=new T.Color()
  let pixels,px=Infinity,pz=Infinity
  function lawn(x,z){
    const i=floor(x-cx+w/2),j=floor(z-cz+h/2)
    if(i<0||i>=w||j<0||j>=h)return false
    const k=4*(i+w*j)
    if(pixels[k]>16||pixels[k+1]>14)return false
    // Additional paved forecourts in scene.js and the two sculpted hills.
    if(abs(x+298)<10&&abs(z+150)<12||abs(x+150.56)<6&&abs(z+217.2)<6||
       abs(x-22)<41&&abs(z+83)<13||abs(x-48)<10&&abs(z+245)<15||
       abs(x+404)<30&&abs(z+281)<4||abs(x-32)<9&&abs(z-93)<8||
       abs(x-300)<25&&abs(z-182)<30)return false
    return true
  }
  return (x,z,t)=>{
    if(scene.userData.winter){grass.visible=false;px=Infinity;return}
    wind.value=t
    if(!pixels){
      if(!mask.image?.width)return
      const c=document.createElement('canvas');c.width=w;c.height=h
      const g=c.getContext('2d')
      if(data.westAtlas){
        const [pw,ph,strip,split,left,north,depth]=data.westAtlas
        g.drawImage(mask.image,0,0,pw,ph,split-left,0,w-(split-left),h)
        g.drawImage(mask.image,0,ph,pw,strip,0,north-cz+h/2,split-left,depth)
      }else g.drawImage(mask.image,0,0,w,h)
      pixels=g.getImageData(0,0,w,h).data;c.width=c.height=1
    }
    if((px-x)**2+(pz-z)**2<4)return
    px=x;pz=z
    let n=0
    for(const [a,b,size,id] of data.sites){
      if((x-a)**2+(z-b)**2>26**2)continue
      seed=Math.imul(id,0x9e3779b1)>>>0
      const count=size>3?23:9
      for(let j=0;j<count&&n<cap;j++){
        const angle=rand()*6.283,r=.12+size*.015+rand()**1.6*2.7
        const u=a+r*cos(angle),q=b+r*sin(angle)
        if((x-u)**2+(z-q)**2>23**2||!lawn(u,q))continue
        const scale=.46+rand()*.78,light=.66+rand()*.55
        m.makeRotationY(angle*3).scale(v.set(scale,scale*(.67+rand()*.5),scale)).setPosition(u,level(u,q),q)
        grass.setMatrixAt(n,m);grass.setColorAt(n++,tint.setRGB(light,light,light))
      }
    }
    grass.count=n;grass.visible=n>0;grass.instanceMatrix.needsUpdate=true
    if(grass.instanceColor)grass.instanceColor.needsUpdate=true
  }
}
