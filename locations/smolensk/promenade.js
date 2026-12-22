import {loveArt} from 'location/loveArt'
import {pondDetails} from 'location/pondDetails'

export function promenade(T,scene,data,tex,obstacles,kit,level){
  const {sin,cos,hypot,atan2,PI}=Math
  const Q=data.garden.quay,Y=-10.83,iron=0x29302a
  const pos=[],uv=[],outline=[],upper=[]
  const part=(type,x,y,z,...params)=>kit.part(type,x,Y+y-level(x,z),z,...params)
  function bar([x,y,z],[a,b,c],w,col=iron){
    const dx=a-x,dy=b-y,dz=c-z
    part('pole',(x+a)/2,(y+b)/2,(z+c)/2,w,hypot(dx,dy,dz),w,col,atan2(dz,dx),0,-atan2(hypot(dx,dz),dy))
  }
  for(const [x,z,a,b,w] of Q){
    outline.push([x,z]);upper.push([x+a*w,z+b*w])
  }
  const ends=data.garden.bridges[0]
  for(let i=1;i<Q.length;i++){
    const [x,z]=outline[i-1],[u,v]=outline[i],L=hypot(u-x,v-z)
    const a=atan2(v-z,u-x),c=cos(a),s=sin(a)
    for(const [j,l] of [[i-1,0],[i-1,1],[i,1],[i-1,0],[i,1],[i,0]]){
      const [m,n]=(l?upper:outline)[j]
      pos.push(m,Y,n);uv.push(m*.35,n*.35)
    }
    function pt(t,r,h){return [x+(u-x)*t-s*r,h,z+(v-z)*t+c*r]}
    const count=Math.ceil(L/1.53)
    for(let k=0;k<count;k++){
      const m=(k+.5)/count,[p,,q]=pt(m,0,0)
      const door=ends.some(([a,b])=>hypot(a-p,b-q)<3.3)
      part('rigidBox',...pt(m,.06,-.38),L/count+.023,.69,.19,[0x776858,0x89796a,0x72685a][k%3],a)
      part('rigidBox',...pt(m,.09,-.061),L/count-.008,.151,.33,0xc0ad90,a)
      if(door||i<18)continue
      const rail=(t,h)=>pt((k+t)/count,.19,h)
      bar(rail(0,.1),rail(0,.85),.054)
      for(const h of [.11,.8])bar(rail(0,h),rail(1,h),.044)
      for(const side of [-1,1]){
        const curve=t=>rail(.5+side*(.22+.217*(1-t*.58)*cos(8*t)),.45+.32*(1-t*.58)*sin(8*t))
        for(let l=0;l<12;l++)bar(curve(l/12),curve((l+1)/12),.026)
      }
    }
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.computeVertexNormals()
  const path=new T.Mesh(g,new T.MeshStandardMaterial({map:tex('concrete_pavement_Diffuse.jpg'),color:0xe8ceb1,side:T.DoubleSide,roughness:.89}))
  path.userData.absoluteHeight=true;path.receiveShadow=true;scene.add(path)
  const polygon=outline.concat(upper.slice().reverse())
  const prev=data.walkHeight
  data.walkHeight=(x,z)=>{
    if(z< -269&&z> -403&&x< -661&&x> -747){
      let on=false
      for(let i=0,j=polygon.length-1;i<polygon.length;j=i++){
        const [u,v]=polygon[i],[a,b]=polygon[j]
        if((v>z)!==(b>z)&&x<(a-u)*(z-v)/(b-v)+u)on=!on
      }
      if(on)return Math.max(Y,prev(x,z))
    }
    return prev(x,z)
  }
  // Descents from the upper park walks. Match both flights to local grades.
  for(const [x,z,dir,steps] of [[-687.3,-316,-1,22],[-665,-331,1,25],[-719,-270,0,24],[-703,-271.25,0,24]]){
    if(!dir){
      for(let j=0;j<steps;j++){
        const v=z+j*.363,y=level(x,v)-Y
        part('rigidBox',x,y-.068,v,2.25,.25,.362,0xa99d88)
        for(const k of [-1,1]){
          const u=x+k*1.17
          part('rigidBox',u,y+.025,v,.215,.44,.376,0x645648)
          if(j%4===0)part('pole',u,y+.5,v,.05,1,.05,iron)
          if(j+1<steps)bar([u,y+1,v],[u,level(x,v+.363)-Y+1,v+.363],.056)
        }
      }
      continue
    }
    const step=.354
    for(let i=0;i<steps;i++){
      const p=x+dir*step*i,y=level(p,z)-Y
      part('rigidBox',p,y-.085,z,step-.005,.31,2.38,0xc3b297)
      for(const t of [-1,1]){
        const q=z+t*1.17
        if(!(i%4))part('pole',p,y+.5,q,.056,1,.056,iron)
        if(i+1<steps)bar([p,y+1,q],[p+dir*step,level(p+dir*step,z)-Y+1,q],.068)
      }
    }
  }
  // Retaining planter along the back of the wide paved terrace.
  for(let j=0;j<20;j++){
    const z=-365+j*.55,x=-681.35+.399*(z+363.31)+7.53
    part('rigidBox',x,.13,z,.612,.58,.85,0x94826d,1.19)
    part('rigidBox',x,.434,z,.636,.075,.92,0xb6ab95,1.19)
    obstacles.push([x,z,.4])
    for(let k=0;k<6;k++){
      const u=x-.21+k*.08,v=z+.21*sin(j*6+k)
      part('ball',u,.52,v,.29,.2,.26,k<3?0xb7bd9e:0x54652c)
      part('ball',u,.62+.045*cos(j+k),v,.126,.118,.144,k<3?0xf0f0d7:0xcc2833)
    }
  }
  // The raster predates the rampart. Replace its old diagonal paving on
  // the hillside with the upper alley above the two flights of steps.
  data.paving+=`
    if(p.x> -764.&&p.x< -676.&&p.y> -319.&&p.y< -226.){
      float slopeArea=smoothstep(-764.,-751.,p.x)*(1.-smoothstep(-695.,-676.,p.x))
                     *smoothstep(-318.,-299.,p.y)*(1.-smoothstep(-252.,-226.,p.y));
      float hillside=1.-smoothstep(8.,14.,abs(p.x+748.-.39*(p.y+268.)));
      float backB=smoothstep(-279.,-273.,p.y);
      float meadow=max(hillside,backB);
      float upperPath=abs(p.y+261.35+(p.x+719.)*.071);
      float upperEdge=(1.-smoothstep(1.38,1.51,upperPath))*smoothstep(-728.,-723.,p.x);
      float maskQ=meadow*slopeArea;
      path=mix(path,upperEdge,maskQ);
      road*=1.-maskQ;
      pavement=mix(pavement,brick*.89,maskQ);
    }
  `
  // Restore paving after the hillside mask, using the same axis as the terrain.
  const alley=data.garden.wallWalk
  for(let i=1;i<alley.length;i++){
    const [x,z]=alley[i-1],[u,v]=alley[i]
    data.paving+=`
      if(p.x> -766.&&p.x< -691.&&p.y> -310.&&p.y< -206.){
        vec2 a=p-vec2(${x.toFixed(2)},${z.toFixed(2)}),b=vec2(${(u-x).toFixed(2)},${(v-z).toFixed(2)});
        float w=1.-smoothstep(1.94,2.04,length(a-b*clamp(dot(a,b)/dot(b,b),0.,1.)));
        path=max(path,w);pavement=mix(pavement,brick*.86,w);
      }
    `
  }
  for(const x of [-722,-714,-706,-699]){
    const z=-263.25-(x+719)*.071
    kit.pole(x,1.82,z,.088,3.64,.088,iron)
    kit.pole(x,.56,z,.215,1.15,.215,iron)
    kit.pole(x,3.56,z,.32,.115,.32,iron)
    kit.ball(x,3.89,z,.59,.63,.59,0xfff6d5)
    obstacles.push([x,z,.14])
  }
  loveArt(T,scene,kit,obstacles,level)
  return pondDetails(T,scene,data,tex,obstacles,kit,level)
}
