// Meter-scaled vegetation. Model coordinates are fractions of mature height.
export function forest(T,scene,sites,level) {
  let state=4312;
  const rand=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296);
  const r=(a,b)=>a+(b-a)*rand(), V=(...a)=>new T.Vector3(...a);
  const radial=(a,h,d)=>V(Math.sin(a)*d,h,Math.cos(a)*d);
  function paint(w,h,draw) {
    const c=document.createElement('canvas');
    c.width=w; c.height=h;
    draw(c.getContext('2d'));
    const t=new T.CanvasTexture(c);
    t.colorSpace=T.SRGBColorSpace;
    t.wrapS=T.RepeatWrapping;
    return t;
  }
  const bark=paint(256,1024,g=>{
    g.fillStyle='#594d41';g.fillRect(0,0,256,1024);
    // Long broken furrows in the bark. The old paint band scaled up with height.
    for(let i=0;i<155;i++){
      const u=r(0,256),v=r(0,980)
      g.beginPath();g.moveTo(u,v)
      for(let j=1;j<=9;j++)g.lineTo(u+Math.sin(j*.6+u)*2+r(-1,1),v+j*12)
      g.lineWidth=r(.5,2.4);g.strokeStyle='rgba(30,26,21,.36)';g.stroke()
    }
    for(let i=0;i<10200;i++) {
      g.fillStyle=rand()<.44?'rgba(255,235,222,.07)':'rgba(18,18,16,.22)';
      const x=r(0,256), y=r(0,1024), dy=r(1,38);
      g.beginPath();g.moveTo(x,y);g.lineTo(x+r(-3,3),y+dy);
      g.lineWidth=r(.3,2.8);g.strokeStyle=g.fillStyle;g.stroke();
    }
  });
  const leaves=paint(768,768,g=>{
    // A fan of twigs with little toothed leaf clusters, lighter towards the tips.
    function twig(x,y,angle,len,level){
      const xx=x+len*Math.sin(angle),yy=y-len*Math.cos(angle);
      g.strokeStyle=level>1?'#514833':'#6d7045';
      g.lineWidth=.85+level*level*.41;
      g.beginPath();g.moveTo(x,y);g.quadraticCurveTo((x+xx)/2+r(-10,10),(y+yy)/2+r(-8,8),xx,yy);g.stroke();
      if(level>0) {
        for(let i=-1;i<=1;i++)twig(xx,yy,angle+i*.62+r(-.32,.32),len*r(.61,.78),level-1);
        return;
      }
      const light=r(-6,8)+(720-yy)*.013;
      for(let i=0;i<12;i++){
        const a=r(0,Math.PI*2),dist=r(3,56);
        const u=xx+Math.cos(a)*dist,v=yy+Math.sin(a)*dist;
        if(u<13||u>755||v<14||v>752)continue;
        const l=Math.max(14,light+r(14,41));
        g.fillStyle='hsl('+r(65,97)+','+r(23,51)+'%,'+l+'%)';
        g.beginPath();g.ellipse(u,v,r(2.4,5.1),r(4,8),a,0,Math.PI*2);g.fill();
      }
    }
    twig(384,765,0,213,5);
    for(const dir of [-1,1])twig(384,669,dir*.79,126,4);
  });
  // Pale upper trunk with papery strips and fissured, dark root bark.
  // The trunk V coordinate measures height as a fraction of the mature tree.
  const birch=paint(256,1536,g=>{
    const grad=g.createLinearGradient(0,0,0,1536)
    for(const [k,c] of [[0,'#aca693'],[.7,'#c7c3af'],[.92,'#c1beae'],[.982,'#877f6d'],[1,'#494438']])
      grad.addColorStop(k,c)
    g.fillStyle=grad;g.fillRect(0,0,256,1536)
    for(let i=0;i<4200;i++){
      const x=r(0,256),y=r(0,1536),w=r(1,32)
      g.fillStyle=i%3?'rgba(75,63,51,.13)':'rgba(255,251,238,.36)'
      g.fillRect(x,y,w,r(.4,2.4))
    }
    for(let i=0;i<470;i++){
      const x=r(0,256),y=r(0,1536),w=r(2,27),h=r(.65,3.8)
      g.fillStyle=i%5?'#504937':'#302f2a'
      for(let j=0;j<4;j++)g.fillRect(x+j*w*.24,y+r(-1,1),w*.28,h*r(.5,1.3))
    }
    for(let i=0;i<96;i++){
      const x=r(0,256),y=1536-r(0,110)*rand(),w=r(1,9)
      g.fillStyle=i%3?'#443e34':'#675f4f'
      g.beginPath();g.moveTo(x,y);g.lineTo(x+w,y+8);g.lineTo(x+r(-6,6),y+r(15,46));g.fill()
    }
  })
  const paleWood=new T.MeshLambertMaterial({map:birch,vertexColors:true,side:T.DoubleSide})
  const time={value:0};
  const wood=new T.MeshLambertMaterial({map:bark,vertexColors:true,side:T.DoubleSide});
  const crown=new T.MeshLambertMaterial({map:leaves,vertexColors:true,side:T.DoubleSide,alphaTest:.4,alphaToCoverage:true});
  crown.onBeforeCompile=s=>{
    s.uniforms.treeTime=time;
    s.vertexShader='uniform float treeTime;\n'+s.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      float phase=instanceMatrix[3].x*0.12 + instanceMatrix[3].z*0.32;
      float breeze=sin(phase+treeTime*1.72+position.y*4.)+.4*sin(phase+treeTime*3.1+position.z*17.);
      transformed.x+=.006*breeze*uv.y*position.y;
      transformed.z+=.003*cos(treeTime*2.+phase+position.y*8.)*uv.y;
    `);
    // Preserve the outward-facing normal on both sides of each tuft.
    s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>',
      '#include <normal_fragment_begin>\nnormal *= faceDirection;');
  };
  function geometry(){
    const p=[],n=[],uv=[],col=[],i=[];
    return {
      point(pos,normal,u,v,shade){
        p.push(...pos);n.push(...normal);uv.push(u,v);col.push(shade,shade,shade);
      },
      quad(offset) {
        const k=p.length/3-1;
        i.push(k-offset-1,k-offset,k,k,k-1,k-offset-1);
      },
      finish() {
        const mesh=new T.BufferGeometry();
        for(const [name,data,size] of [['position',p,3],['normal',n,3],['uv',uv,2],['color',col,3]])
          mesh.setAttribute(name,new T.Float32BufferAttribute(data,size));
        mesh.setIndex(i);return mesh;
      }
    }
  }
  function tree(type,far) {
    const shrub=type>=5, poplar=type<2;
    const stem=geometry(),leaf=geometry();
    function stick(a,b,r1,r2,sides=5,base=false){
      const axis=b.clone().sub(a).normalize();
      const tangent=axis.clone().cross(V(0,0,1)).normalize();
      const other=tangent.clone().cross(axis);
      for(let i=0;i<=sides;i++){
        const u=i/sides,angle=u*Math.PI*2;
        const N=tangent.clone().multiplyScalar(Math.cos(angle)).addScaledVector(other,Math.sin(angle));
        for(const [origin,radius] of [[a,r1],[b,r2]]){
          const v=base||origin.y<.05?origin.y:.25+origin.y*.73;
          const shade=type===2?Math.min(.83,.23+Math.max(0,origin.y)*2.65):Math.min(1,.38+origin.y*4)
          stem.point(origin.clone().addScaledVector(N,radius),N,u,v,shade);
        }
        if(i)stem.quad(2);
      }
    }
    function tuft(root,angle,slope,w,h) {
      const direction=radial(angle,Math.cos(slope),Math.sin(slope));
      const spread=radial(angle+Math.PI/2,0,1).applyAxisAngle(direction,r(-1.35,1.35));
      const fold=spread.clone().cross(direction).multiplyScalar(w*r(-.18,.18));
      const brightness=r(.60,1.14);
      // Keep card corners when dropping the central fold in the distant crown.
      for(let j=0;j<=1;j++){
        for(let i=0;i<=2;i+=far?2:1){
          const p=root.clone().addScaledVector(direction,j*h).addScaledVector(spread,(i-1)*w*.5);
          if(i===1)p.add(fold);
          const normal=p.clone();
          normal.y=(p.y-(shrub?.36:.56))*.5+.09;
          leaf.point(p,normal.normalize(),i*.5,j,brightness*(j?.98:.31));
          if(i&&j)leaf.quad(far?2:3);
        }
      }
    }
    const base=V(r(-.014,.014),shrub?.075:r(.23,.36),r(-.018,.018));
    stick(V(0,-.015,0),base,shrub?.03:.013,.0098,far?5:12,!shrub);
    if(!far&&!shrub)for(let k=0;k<6;k++){
      const a=2.4*k
      stick(V(0,.044,0),radial(a,-.009,.029),.0085,.004,6)
    }
    const count=shrub?7:poplar?4:5;
    for(let i=0;i<count;i++){
      const a=i*2.4+r(-.36,.36);
      const extent=(i?1:.08)*(shrub?r(.14,.37):poplar?r(.022,.072):r(.085,.16));
      const top=i?(shrub?r(.32,.54):r(.50,.73)):.72;
      const tip=radial(a,top,extent);
      const elbow=base.clone().lerp(tip,.42).add(radial(a+.35,0,extent*.29));
      const mid=elbow.clone().lerp(tip,.52);
      stick(base,elbow,i?.006:.011,.005,far?3:5);
      if(far)stick(elbow,tip,.005,.001,3);
      else {
        stick(elbow,mid,.005,.0035);
        stick(mid,tip,.0035,.001);
      }
      const size=shrub?.53:poplar?.218:.277;
      for(let j=0;j<5;j++) {
        const dir=a+j*2.4;
        const root=j<2?elbow:j<4?mid:tip;
        const end=root.clone().add(radial(dir,r(.015,.07),size*r(.14,.30)));
        if(!far)stick(root,end,.0027,.001,3);
        tuft(end,dir,j===4?r(.08,.55):r(.5,1.26),size*r(.81,1.27),size*r(.71,1.05));
      }
      tuft(tip,a+.57,.17,size,.28);
      tuft(mid,a+1.6,.47,size*1.21,size*1.12);
    }
    return [stem.finish(),leaf.finish()];
  }
  const groups=Array.from({length:7},()=>[]);
  const tints=[0xc9d297,0x9cad85,0xf6db86,0xc0c97c,0xaec496,0xd3c788];
  for(const [x,z,h,seed] of sites) {
    state=Math.imul(seed,0x9e3779b1)>>>0;
    const type=h<=3?5+seed%2:seed%5;
    const m=new T.Matrix4().makeRotationY(r(-Math.PI,Math.PI));
    const width=Math.min(h,19+.21*(h-19))*r(.85,1.13);
    m.scale(V(width,h<=3?h*.84:h,width)).setPosition(x,level(x,z),z);
    groups[type].push({x,z,m,tint:new T.Color(tints[Math.floor(r(0,tints.length))])});
  }
  const batches=[];
  groups.forEach((items,type)=>{
    if(!items.length)return;
    for(const far of [false,true]) {
      state=35619+type;
      const meshes=tree(type,far).map((geo,i)=>{
      const mesh=new T.InstancedMesh(geo,i?crown:type===2?paleWood:wood,items.length);
      mesh.castShadow=mesh.receiveShadow=true;
      mesh.frustumCulled=false;
      mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
      mesh.name=''+(i?'крона':'ствол');
      scene.add(mesh);return mesh;
    });
      batches.push({items,meshes,far});
    }
  });
  let px=Infinity,pz=Infinity;
  return (x,z,seconds)=>{
    time.value=seconds;
    if((px-x)**2+(pz-z)**2<25)return;
    px=x;pz=z;
    for(const {items,meshes,far} of batches) {
      let n=0;
      for(const item of items) {
        const distance=(item.x-x)**2+(item.z-z)**2;
        if(distance>220**2 || far!==(distance>60**2))continue;
        for(const mesh of meshes)mesh.setMatrixAt(n,item.m);
        meshes[1].setColorAt(n,item.tint); n++;
      }
      for(const mesh of meshes) {
        mesh.visible=n>0;mesh.count=n;mesh.instanceMatrix.needsUpdate=true;
        if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true;
      }
    }
  }
}

