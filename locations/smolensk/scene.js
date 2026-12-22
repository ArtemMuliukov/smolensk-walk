import {promenade as pondPromenade} from 'location/promenade'
import {parkBoats} from 'location/parkBoats'
import {marxStreet} from 'location/marxStreet'
import {dzerShops} from 'location/dzerShops'
import {gardenLandmarks} from 'location/gardenLandmarks'
import {bastion} from 'location/bastion'
import {lopatinsky} from 'location/lopatinsky'
import {complex} from 'location/complex'
import {weststreet} from 'location/weststreet'
import {hill} from 'location/hill'
import {vyazBlocks} from 'location/vyazBlocks'
import {royal} from 'location/royal'
import {massovo} from 'location/massovo'
import {swans} from 'location/swans'
import {terkin} from 'location/terkin'
import {cathedral} from 'location/cathedral'
import {westSquare} from 'location/westSquare'
import {dvor} from 'location/dvor'
import {tenfront} from 'location/tenfront'
import {tenstart} from 'location/tenstart'
import {starina} from 'location/starina'
import {kiosks} from 'location/kiosks'
import {avenue} from 'location/avenue'
import {avenueSouth} from 'location/avenueSouth'
import {yards} from 'location/yards'
import {owlhouse} from 'location/owlhouse'
import {owlgarden,owlPaving} from 'location/owlgarden'
import {belochka} from 'location/belochka'
import {squirrelYard,squirrelPaving} from 'location/squirrelYard'
import {uphill} from 'location/uphill'
import {undergrowth} from 'location/undergrowth'
import {lionHouse} from 'location/lionhouse'
import {kirche} from 'location/kirche'
import {church} from 'location/church'
import {square,statue} from 'location/square'
import {cemetery} from 'location/cemetery'
import {lions} from 'location/lions'
import {tenisheva} from 'location/tenisheva'
import {facades} from 'location/facades'
import {planting} from 'planting'

// Suspended lights, hanging baskets and decorative posts over the pedestrian street.
function promenade(T,scene,data,{part,box,pole,ball,beam},level,obstacles){
  const {sin,cos,PI}=Math,angle=-.1424,c=cos(angle),s=sin(angle)
  const point=(u,v)=>[-74+c*u-s*v,-270+s*u+c*v]
  const metal=0x323532,wire=0x53504a
  const lamp=new T.MeshStandardMaterial({emissive:0xffb35a,emissiveIntensity:0})
  const dots=[],lines=[]
  const lampHeight=(u,v)=>6.78-.97*(1-(v/6.1)**2)-.35*Math.abs(sin(PI*u/21))
  for(let i=0;i<13;i++){
    const u=i*21
    for(const sign of [-1,1]){
      const [x,z]=point(u,sign*6.1)
      pole(x,3.35,z,.116,6.82,.116,metal)
      pole(x,.52,z,.255,1.04,.255,metal)
      for(const h of [.11,1.04,3.35,6.73])pole(x,h,z,.198,.108,.198,0xae8d54)
      ball(x,6.93,z,.185,.25,.185,metal)
      obstacles.push([x,z,.135])
      for(const k of [-1,1]){
        const [X,Z]=point(u+k*.68,sign*6.1)
        beam([x,3.64,z],[X,3.7,Z],.046,metal)
        beam([x,3.36,z],[X,3.7,Z],.024,metal)
        for(const dir of [-1,1])beam([X,3.69,Z],[X+dir*.28,3.01,Z],.014,metal)
        part('taper',X,2.88,Z,.61,.29,.61,0x44332e,0,PI)
        for(let j=0;j<26;j++){
          const a=j*2.4,r=.31*sin(3.21*j),y=3.12-.13*sin(a*3)
          ball(X+r*cos(a),y-.07,Z+r*sin(a),.18,.17,.19,j%2?0x415b28:0x68803a)
          ball(X+r*cos(a),y,Z+r*sin(a),.11,.095,.105,[0xec5980,0xffd5dd,0xc52c54][j%3])
        }
      }
    }
    if(i===12)continue
    for(let j=0;j<14;j++){
      const t=u+j*1.5
      let prev
      for(let k=0;k<=24;k++){
        const v=6.1*(k/12-1),[x,z]=point(t,v),y=lampHeight(t,v)
        const q=[x,y,z]
        if(prev)lines.push(...prev,...q)
        prev=q
        if(j===0||k%2===0)dots.push(...q)
      }
    }
    for(const sign of [-1,1]){
      const [x,z]=point(u,sign*6.1),[X,Z]=point(u+21,sign*6.1)
      beam([x,6.74,z],[X,6.74,Z],.024,wire)
    }
  }
  const geo=ar=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(ar,3));return g}
  const strings=new T.LineSegments(geo(lines),new T.LineBasicMaterial({color:0x302a25,transparent:true,opacity:.35}))
  const bulbs=new T.Points(geo(dots),new T.PointsMaterial({color:0xffcf88,size:.092,depthWrite:false,transparent:true,blending:T.AdditiveBlending}))
  scene.add(strings,bulbs)
  return dusk=>{bulbs.material.opacity=dusk?1:.21;bulbs.material.size=dusk?.118:.052;strings.material.opacity=dusk?.28:.37}
}

export function decorate(T,scene,data,tex,obstacles,kit,level){
  const {part,box,ball,pole,beam}=kit
  tenisheva(T,scene,data,kit,tex,level,obstacles)
  cemetery(T,scene,data,tex,obstacles,kit)
  const bronzeLight=lions(T,scene,kit,tex,data,obstacles)
  facades(T,data)
  avenue(T,data)
  avenueSouth(T,scene,data,tex,obstacles,kit,level)
  lionHouse(T,scene,data,tex,obstacles,level)
  kirche(T,scene,data,tex,obstacles,kit,level)
  const squareLight=westSquare(T,scene,data,tex,obstacles,level)
  const cafeLight=dvor(T,scene,data,tex,obstacles,level)
  tenfront(T,data,scene,tex,obstacles,kit,level)
  tenstart(T,scene,data,tex,obstacles,kit,level)
  starina(T,scene,data,tex,obstacles,kit,level)
  kiosks(T,scene,data,tex,obstacles,kit,level)
  yards(T,scene,data,tex,obstacles,kit,level)
  uphill(T,scene,data,tex,obstacles,kit,level)
  owlhouse(T,scene,data,tex,obstacles,kit,level)
  const gardenBeds=owlgarden(T,scene,data,kit,obstacles,level)
  belochka(T,scene,data,tex,obstacles,kit,level)
  squirrelYard(T,scene,data,tex,obstacles,kit,level)
  const meadow=undergrowth(T,scene,data,tex,level)
  // Continue the pavement up to both entrances. Keep the terrain shader's
  // wet reflection, occlusion, snow and relief at the edge of each forecourt.
  data.paving=`
    ${owlPaving}
    ${squirrelPaving}
    if(p.x< -369. && p.x> -430. && abs(p.y+281.4)<13.){
      float ribbon=1.-smoothstep(2.1,2.4,abs(p.y+281.4+.019*(p.x+400.5)));
      float border=smoothstep(-430.,-425.,p.x)*(1.-smoothstep(-378.,-369.,p.x));
      path=max(path,ribbon*border);
      pavement=mix(pavement,brick*.89,ribbon*border);
    }
    vec2 cafeYard=p-vec2(-298.4,-150.2);
    if(abs(cafeYard.x)<9. && abs(cafeYard.y)<12.){
      float yard=smoothstep(-.16,.11,min(6.6-abs(cafeYard.x),10.85-abs(cafeYard.y)-.45*abs(cafeYard.x)));
      yard*=smoothstep(.39,.66,length(cafeYard-vec2(2.21,2.54)));
      path=max(path,yard);
      pavement=mix(pavement,brick*vec3(.99,.88,.79),yard);
    }
    vec2 apron=p-vec2(21.805,-87.235);
    vec2 courtP=p-vec2(46.925,-255.88);
    vec2 nave=vec2(dot(courtP,vec2(.9918,-.128)),dot(courtP,vec2(-.128,-.9918)));
    if(abs(apron.x)<40. && apron.y> -5. && apron.y<14.){
      float edgeY=apron.y+.011*apron.x;
      float apronMix=smoothstep(-.21,.2,min(edgeY+(abs(apron.x)<10.?1.: -5.),12.62-edgeY));
      float corner=min(6.6-abs(p.x-53.),10.2-abs(p.y+84.));
      apronMix=max(apronMix,smoothstep(-.15,.12,corner));
      path=max(path,apronMix);
      pavement=mix(pavement,mix(rugged*.91,brick*.94,.47+.26*macro),apronMix);
      float contact=length(max(abs(apron-vec2(.06,2.38))-vec2(2.12,2.43),vec2(0.)));
      ao*=.52+.48*smoothstep(.03,.54,contact);
    }
    if(abs(nave.x)<7. && nave.y>-.6 && nave.y<23.){
      float walkMix=1.-smoothstep(5.82,6.37,abs(nave.x));
      path=max(path,walkMix);
      pavement=mix(pavement,mix(brick,grit*.56,.19+.14*grain),walkMix);
      ao*=.7+.3*smoothstep(.0,.63,abs(nave.y));
    }
  `
  const cathedralTick=cathedral(T,scene,data,tex,obstacles,kit,level)
  const terkinTick=terkin(T,scene,data,tex,obstacles,kit,level)
  const bastionTick=bastion(T,scene,data,tex,obstacles,kit,level)
  const parkTick=lopatinsky(T,scene,data,tex,obstacles,kit,level)
  const pondTick=pondPromenade(T,scene,data,tex,obstacles,kit,level)
  const boatTick=parkBoats(T,scene,data,tex,obstacles,kit,level)
  const gardenTick=gardenLandmarks(T,scene,data,tex,obstacles,kit,level)
  marxStreet(T,scene,data,tex,obstacles,kit,level)
  dzerShops(T,scene,data,tex,obstacles,kit,level)
  const complexTick=complex(T,scene,data,tex,obstacles,kit,level)
  const westTick=weststreet(T,scene,data,tex,obstacles,kit,level)
  const hillTick=hill(T,scene,data,tex,obstacles,kit,level)
  const brickTick=vyazBlocks(T,scene,data,tex,obstacles,kit,level)
  const royalTick=royal(T,scene,data,tex,obstacles,kit,level)
  const fieldTick=massovo(T,scene,data,tex,obstacles,kit,level)
  const swanTick=swans(T,scene,data,tex,obstacles,kit,level)
  church(T,scene,data,tex)
  square(T,scene,data,tex,obstacles)
  const {PI,cos,sin,atan2,hypot}=Math
  const lights=promenade(T,scene,data,kit,level,obstacles)
  const stone=0x938375,iron=0x302f2b,bronze=0x48473a,granite=0x743c36,gold=0xbb9651
  const brick=new T.MeshStandardMaterial({map:tex('red_brick_03_Diffuse.jpg'),normalMap:tex('red_brick_03_nor_gl.jpg',false),
    normalScale:new T.Vector2(.65,.65),color:0xe9a289,roughness:.98,side:T.DoubleSide})
  const vertices=[],uv=[]
  const masonry=brick.clone()
  masonry.vertexColors=true
  masonry.side=T.FrontSide
  const limestone=new T.MeshStandardMaterial({map:tex('concrete_wall_004_Diffuse.jpg'),
    normalMap:tex('concrete_wall_004_nor_gl.jpg',false),normalScale:new T.Vector2(.27,.27),
    color:0xf0dfc4,roughness:.98,vertexColors:true})
  const surface=material=>({material,positions:[],uvs:[],colors:[]})
  const westernBrick=surface(masonry),westernStone=surface(limestone)
  function masonryFace(batch,points,normal){
    const [a,b,c]=points
    const crossX=(b[1]-a[1])*(c[2]-a[2])-(b[2]-a[2])*(c[1]-a[1])
    const crossY=(b[2]-a[2])*(c[0]-a[0])-(b[0]-a[0])*(c[2]-a[2])
    const crossZ=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])
    const order=points.length===4?[0,1,2,0,2,3]:[0,1,2]
    if(crossX*normal[0]+crossY*normal[1]+crossZ*normal[2]<0)order.reverse()
    for(const i of order){
      const [x,y,z,u,v,shade]=points[i]
      batch.positions.push(x,y,z);batch.uvs.push(u,v);batch.colors.push(shade,shade,shade)
    }
  }
  for(const b of data.buildings){
    if(!['tower','wall'].includes(b.custom))continue
    const tower=b.custom==='tower',round=b.id==='98345083',h=tower?(round?18:15.5):10.7
    const p=b.poly,top=p.map(([x,z])=>new T.Vector2(x,z))
    const west=p.every(([x])=>x<-500),kopyt=b.id==='98345068'&&west
    // OSM outlines in this district use both windings in the XZ plane.
    const winding=Math.sign(p.reduce((sum,[x,z],i)=>{
      const [X,Z]=p[(i+1)%p.length]
      return sum+x*Z-X*z
    },0))
    for(const [a,i,j] of T.ShapeUtils.triangulateShape(top,[])){
      for(const k of [a,i,j]){vertices.push(p[k][0],h,p[k][1]);uv.push(p[k][0]/3,p[k][1]/3)}
    }
    for(let i=0;i<p.length;i++){
      const [x,z]=p[i],[X,Z]=p[(i+1)%p.length],L=hypot(X-x,Z-z),a=atan2(Z-z,X-x)
      if(L<.001)continue
      const block=(u,y,v,w,H,d,c)=>box(x+cos(a)*u+sin(a)*v,y,z+sin(a)*u-cos(a)*v,w,H,d,c,a)
      // Subdivide long curtains so the plinth follows every change of grade.
      // The top edge stays on the straight chord shared with the roof.
      const count=Math.max(1,Math.ceil(L/1.8)),y0=level(x,z),y1=level(X,Z)
      const pt=(t,up)=>{const a=x+t*(X-x),b=z+t*(Z-z)
        return [a,up?h+y0+t*(y1-y0)-level(a,b):-.46,b]}
      const dx=(X-x)/L,dz=(Z-z)/L,nx=dz*winding,nz=-dx*winding
      const faceNormal=[nx,0,nz]
      const point=(u,y,d,shade,scale=3.1)=>{
        const px=x+dx*u+nx*d,pz=z+dz*u+nz*d
        return [px,y,pz,(u+x*dx+z*dz)/scale,(y+level(px,pz)-y0)/scale,shade]
      }
      const panel=(batch,l,r,lo,hi,d,shade,scale)=>{
        masonryFace(batch,[point(l,lo,d,shade,scale),point(r,lo,d,shade,scale),
          point(r,hi,d,shade,scale),point(l,hi,d,shade,scale)],faceNormal)
      }
      function arch(u,base,spring,width,rise,trim,stoneTrim=false,infill=.52){
        const depth=stoneTrim?.23:.17,batch=stoneTrim?westernStone:westernBrick
        const back=.028,center=point(u,spring,back,infill)
        const outline=[[-width,base-spring]]
        for(let j=0;j<=12;j++)outline.push([-width*cos(PI*j/12),rise*sin(PI*j/12)])
        outline.push([width,base-spring])
        panel(westernBrick,u-width,u+width,base,spring,back,infill)
        for(let j=0;j<outline.length-1;j++){
          const [l,low]=outline[j],[r,high]=outline[j+1]
          const jamb=j===0||j===outline.length-2
          const theta=(j-1)*PI/12,next=j*PI/12
          const L=jamb?l+Math.sign(l)*trim:l-trim*cos(theta)
          const R=jamb?r+Math.sign(r)*trim:r-trim*cos(next)
          const lowTrim=jamb?low:low+trim*sin(theta)
          const highTrim=jamb?high:high+trim*sin(next)
          const A=point(u+l,spring+low,back,infill),B=point(u+r,spring+high,back,infill)
          if(!jamb)masonryFace(westernBrick,[center,A,B],faceNormal)
          const tint=stoneTrim?.76+.045*sin(j*4):.83+.045*sin(j*4)
          // The two bevels meet the facing and the backing without coplanar overlays.
          const C=point(u+r,spring+high,depth,tint),D=point(u+l,spring+low,depth,tint)
          const revealNormal=[dx*(high-low),-(r-l),dz*(high-low)]
          masonryFace(batch,[A,B,C,D],revealNormal)
          masonryFace(batch,[D,C,point(u+R,spring+highTrim,depth,tint),point(u+L,spring+lowTrim,depth,tint)],faceNormal)
          masonryFace(batch,[point(u+L,spring+lowTrim,depth,tint),point(u+R,spring+highTrim,depth,tint),
            point(u+R,spring+highTrim,0,tint*.78),point(u+L,spring+lowTrim,0,tint*.78)],
            revealNormal.map(component=>-component))
        }
      }
      for(let j=0;j<count;j++){
        const l=j/count,r=(j+1)/count
        const A=pt(l,false),B=pt(r,false),C=pt(r,true),D=pt(l,true)
        if(west){
          const rows=[-.46,...[.91,2.4,5.2,8.1].filter(y=>y<Math.min(C[1],D[1]))]
          for(let k=0;k<rows.length;k++){
            const lo=rows[k],left=rows[k+1]??D[1],right=rows[k+1]??C[1]
            const shade=(u,y)=>.87+.05*sin((x+dx*u)*.43+y*.61)+.055*sin((z+dz*u)*.16-y*.52)
              -.20*Math.exp(-Math.max(0,y)*.62)
            masonryFace(westernBrick,[point(l*L,lo,0,shade(l*L,lo)),point(r*L,lo,0,shade(r*L,lo)),
              point(r*L,right,0,shade(r*L,right)),point(l*L,left,0,shade(l*L,left))],faceNormal)
          }
          continue
        }
        for(const [p,u] of [[A,l],[B,r],[C,r],[A,l],[C,r],[D,l]]){
          vertices.push(...p);uv.push(u*L/3.6,p[1]/3.6)
        }
        block((j+.5)*L/count,.34,0,L/count+.035,1.15,.24,0xad967e)
        block((j+.5)*L/count,.98,0,L/count+.035,.16,.34,0xd3c2a8)
      }
      if(west){
        const cap=.23,portal=kopyt&&(i===2||i===6)
        for(let j=0;j<count;j++){
          const l=j*L/count,r=(j+1)*L/count
          const spans=portal?[[l,Math.min(r,L*.51-1.45)],[Math.max(l,L*.51+1.45),r]]:[[l,r]]
          for(const [left,right] of spans){
            if(right-left<.08)continue
            panel(westernStone,left,right,-.48,.76,.14,.53)
            const tint=.69+.09*sin((x+l)*8.71+z),mid=(left+right)/2
            panel(westernStone,left+.012,right-.012,-.48,.34,.185,tint)
            panel(westernStone,left+.012,mid-.014,.365,.76,.18,tint*.94)
            panel(westernStone,mid+.014,right-.012,.365,.76,.18,.72-.08*sin((x+l)*8.71+z))
            panel(westernStone,left,right,.76,.86,cap,.88)
            masonryFace(westernStone,[point(left,.86,cap,.91),point(right,.86,cap,.91),
              point(right,.96,0,.81),point(left,.96,0,.81)],[nx,1,nz])
          }
        }
        // The city-facing curtain carries the arcade. The moat-facing wall has narrow slits.
        if(!tower&&L>8&&nx>.3){
          const bays=Math.max(1,Math.round((L-1.6)/5.8)),spacing=(L-1.6)/bays
          for(let j=0;j<bays;j++)arch(.8+(j+.5)*spacing,1.08,4.2,spacing*.36,1.36,.23)
        }
        if(kopyt&&L>8){
          // The two gate faces look along the former bent passage. Their backing stays solid.
          if(portal){
            arch(L*.51,-.14,3.8,1.45,1.18,.34,true,.26)
            arch(L*.51,6.12,6.71,.42,.37,.11,true,.52)
          }
          for(const [u,y] of [[L*.23,4.5],[L*.76,4.5],[L*.3,8.65],[L*.7,8.65]]){
            arch(u,y,y+.71,.16,.15,.105,false,.31)
            panel(westernStone,u-.26,u+.26,y-.10,y-.012,.18,.76)
          }
          for(const u of [L*.24,L*.5,L*.76]){
            const center=point(u,12.25,.04,.32)
            for(let k=0;k<12;k++){
              const a=k*PI/6,b=(k+1)*PI/6
              const ring=(angle,r,d,tint)=>point(u+r*cos(angle),12.25+r*sin(angle),d,tint)
              masonryFace(westernBrick,[center,ring(a,.245,.04,.32),ring(b,.245,.04,.32)],faceNormal)
              masonryFace(westernStone,[ring(a,.245,.04,.61),ring(b,.245,.04,.61),
                ring(b,.33,.14,.86),ring(a,.33,.14,.86)],faceNormal)
            }
          }
        }
        if(!kopyt&&L>3&&(tower||nx<=.3)){
          const slits=Math.max(1,Math.round(L/5))
          for(let j=0;j<slits;j++){
            const u=(j+.5)*L/slits
            for(const y of tower?[4.4,8.35,12.55]:[5.5])arch(u,y-.5,y+.35,.17,.16,.105,false,.31)
          }
        }
      }
      const correction=(y0+y1)/2-level((x+X)/2,(z+Z)/2)
      for(const [y,v,H,c] of [[h-1.6,.12,.22,0xbb7757],[h-.3,.2,.24,0x964935],[h,.14,.12,0xc0ad8e]])
        block(L/2,y+correction,0,L+.05,H,v*2,c)
      const n=Math.max(1,Math.round(L/1.82))
      for(let j=0;j<n;j++){
        const s=L/n,u=(j+.5)*s
        const crest=h+y0+(y1-y0)*(j+.5)/n-level(x+u*cos(a),z+u*sin(a))
        block(u,crest-1,.12,s*.34,1.08,.32,0xac573e)
        if(!tower){
          block(u,crest+.45,0,s*.71,1.07,.86,0xa84b33)
          block(u,crest+1,.0,s*.76,.1,.97,0x6a483e)
          if(s>1.3)block(u,crest+.53,.436,.115,.59,.03,iron)
        }
      }
      const m=Math.max(1,Math.round(L/4.5))
      for(let j=0;j<m&&L>1.65&&!west;j++){
        const u=(j+.5)*L/m
        for(const y of tower?[4.4,8.35,12.55]:[5.5]){
          block(u,y,.012,.59,1.13,.052,0x713422)
          block(u,y,.042,.32,.94,.045,0x231e1a)
          block(u,y-.57,.085,.77,.13,.2,0xba8667)
        }
        if(!tower&&L>20&&x>-370&&x<-170&&cos(a)<0){
          block(u,2.4,.11,1.13,1.51,.19,iron)
          for(let k=0;k<8;k++)block(u,2.84-k*.126,.211,k===0?.85:.67,.023,.02,0xae9b77)
        }
      }
    }
    if(tower){
      const size=round?16:b.id==='98345068'?18.2:13,H=round?13:8.7
      const roofGeo=new T.ConeGeometry(size*(round?.5:.605),H,round?16:4)
      const roofUV=roofGeo.attributes.uv
      for(let j=0;j<roofUV.count;j++)roofUV.setXY(j,roofUV.getX(j)*9,roofUV.getY(j)*2.5)
      const roof=new T.Mesh(roofGeo,new T.MeshStandardMaterial({color:0x857663,map:tex('concrete_wall_004_Diffuse.jpg'),roughness:.89}))
      roof.rotation.y=round?0:PI/4-(b.id==='98345068'?.617:b.x<0?.345:.23)
      roof.position.set(b.x,h+H/2,b.z);roof.castShadow=roof.receiveShadow=true;scene.add(roof)
      pole(b.x,h+H+.6,b.z,.105,2,.105,iron);ball(b.x,h+H+.3,b.z,.48,.54,.48,gold)
    }
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.computeVertexNormals()
  const walls=new T.Mesh(geo,brick);walls.castShadow=walls.receiveShadow=true;scene.add(walls)
  for(const {material,positions,uvs,colors} of [westernBrick,westernStone]){
    if(!positions.length)continue
    const geometry=new T.BufferGeometry()
    geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3))
    geometry.setAttribute('uv',new T.Float32BufferAttribute(uvs,2))
    geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3))
    geometry.computeVertexNormals()
    const mesh=new T.Mesh(geometry,material)
    mesh.castShadow=mesh.receiveShadow=true;scene.add(mesh)
  }
  const disc=(x,y,z,diam,h,c)=>part('disc',x,y,z,diam,h,diam,c)
  // Blonye garden. Thin, slightly translucent arcs over a stone-lined circular basin.
  const fx=-246,fz=-162
  disc(fx,.11,fz,18.55,.22,stone);disc(fx,.32,fz,18,.41,0x635b56);disc(fx,.56,fz,18.15,.095,0xac9f92)
  const pool=new T.Mesh(new T.CircleGeometry(8.67,96),new T.MeshStandardMaterial({color:0x537a77,roughness:.22,metalness:.15}))
  pool.rotation.x=-PI/2;pool.position.set(fx,.615,fz);scene.add(pool)
  const jets=new T.Group(),water=new T.MeshStandardMaterial({color:0xc2e4f3,transparent:true,opacity:.61,roughness:.17,depthWrite:false})
  jets.position.set(fx,.62,fz);scene.add(jets)
  const drops=[],pos=[],idx=[]
  for(const [r,n,height,end] of [[8,56,2.35,4.2],[4.4,42,3.8,2.6],[1.35,24,6.6,1],[.48,15,8.2,.78]]){
    for(let i=0;i<n;i++){
      const a=i*2*PI/n
      for(let j=0;j<=18;j++){
        const t=j/18,d=r+(end-r)*t,y=4*height*t*(1-t),w=.023+.067*t
        const k=pos.length/3
        for(let l=0;l<4;l++){
          const A=l*PI/2
          pos.push(cos(a)*d+w*cos(A),y,sin(a)*d+w*sin(A))
          if(j){const u=k+l,v=k+(l+1)%4;idx.push(u-4,u,v,v,v-4,u-4)}
        }
        if(j>6)for(let l=0;l<3;l++)drops.push(cos(a)*d+.17*sin(i*93+j*l),y+.32*cos(i+j*11+l),sin(a)*d+.21*cos(i*l+j))
      }
    }
  }
  const streams=new T.BufferGeometry()
  streams.setAttribute('position',new T.Float32BufferAttribute(pos,3));streams.setIndex(idx);streams.computeVertexNormals()
  water.side=T.DoubleSide;jets.add(new T.Mesh(streams,water))
  const mistGeo=new T.BufferGeometry()
  mistGeo.setAttribute('position',new T.Float32BufferAttribute(drops,3))
  const mist=new T.Points(mistGeo,new T.PointsMaterial({color:0xe4f6ff,size:.068,transparent:true,opacity:.58,depthWrite:false}))
  jets.add(mist)
  for(let i=0;i<36;i++){
    const a=PI*i/18,x=fx+cos(a)*9.63,z=fz+sin(a)*9.63
    pole(x,.42,z,.067,.83,.067,iron);ball(x,.87,z,.108,.108,.108,gold)
    const b=a+PI/18
    for(const y of [.23,.76])beam([x,y,z],[fx+cos(b)*9.63,y,fz+sin(b)*9.63],.039,iron)
  }
  // Formal flowerbeds between the radial garden paths.
  const beds=[...gardenBeds]
  for(let k=0;k<8;k++){
    const a=(k+.5)*PI/4,x=fx+cos(a)*23,z=fz+sin(a)*23
    beds.push([x,z,2.85,1.47])
  }
  beds.push([-286.5,58,1.45,.82],[-277,61,1.45,.82],[118,193,2.6,1.6],[138,199,2.6,1.6],[-332,-320,4,1.55],[-289,-326,3.8,1.47])
  for(const [x,z,r,s] of beds)part('disc',x,.027,z,r*2,.056,s*2,0x453123)
  const flowers=planting(T,scene,beds,level)
  const gx=-158,gz=-163
  statue(T,scene,gx,3.27,gz,2.85,1.58,'glinka')
  // Eternal flame and the 1812 memorial.
  const ex=-282,ez=59
  box(ex,.15,ez,6.8,.31,4.3,0x7d7172,.35);box(ex,.4,ez,4.87,.2,2.9,0x453e41,.35)
  for(let i=0;i<5;i++){
    const a=i*PI*2/5
    box(ex+.58*cos(a),.535,ez+.58*sin(a),1.42,.09,.38,bronze,a)
  }
  const fire=new T.Group()
  fire.userData.rigid=true
  fire.position.set(ex,.6,ez);scene.add(fire)
  for(let i=0;i<13;i++){
    const w=i===0?.146:.076
    const plume=new T.Mesh(new T.SphereGeometry(w,8,7),new T.MeshBasicMaterial({color:i%3===0?0xffbe26:0xff5d0d,blending:T.AdditiveBlending,transparent:true,opacity:.73,depthWrite:false}))
    plume.position.set(.13*sin(i*2.4),.27,.13*cos(i*2.4));fire.add(plume)
  }
  const spruce=[],pineColors=[]
  function sprig(x,z){
    pole(x,2.4,z,.15,4.8,.15,0x443832)
    for(let i=0;i<1150;i++){
      const a=i*2.4,h=.42+(i/1150)*5.97,r=(6.55-h)*(.19+.06*sin(i*8.554))
      const shade=new T.Color([0x365735,0x577348,0x3e5e41,0x2d5036,0x66805c][i%5]).multiplyScalar(.77+.21*cos(i*1.573))
      for(const [s,t,y,l] of [[.08,0,h+.5,.43],[.75,-.24,h+.08,.73],[1.25,0,h-.23,1],[.08,0,h+.5,.43],[1.25,0,h-.23,1],[.75,.24,h+.08,.75]]){
        spruce.push(x+r*(s*cos(a)-t*sin(a)),y,z+r*(s*sin(a)+t*cos(a)))
        pineColors.push(shade.r*l,shade.g*l,shade.b*l)
      }
    }
  }
  for(let i=0;i<22;i++){
    const u=i<11?-11-i*5.7:12+(i-11)*6.8,x=-277+u,z=49+u*(u<0?.398:.314)
    box(x,.32,z,2.3,.57,.79,0xbfb5ac,.35);box(x,.62,z,1.88,.085,.64,0x423e3e,.35)
    if(i%2===0)sprig(x+2.2,z+1)
  }
  const pineGeo=new T.BufferGeometry()
  pineGeo.setAttribute('position',new T.Float32BufferAttribute(spruce,3));pineGeo.setAttribute('color',new T.Float32BufferAttribute(pineColors,3))
  pineGeo.computeVertexNormals()
  const pines=new T.Mesh(pineGeo,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}))
  pines.castShadow=pines.receiveShadow=true;scene.add(pines)
  disc(-174,.26,104,5,.53,stone)
  for(let i=0;i<30;i++){
    const a=i*2.4,r=1.4-i*.038
    ball(-174+r*cos(a),.87+i*.24,104+r*sin(a),2.3-i*.036,2.12,2.21-i*.042,i%2?0x827464:0x746e64)
  }
  for(const s of [-1,1]){
    ball(-174+s*.62,8.24,104,.56,1.1,.63,bronze)
    for(let j=0;j<7;j++)part('ball',-174+s*(1.15+j*.15),8.56+j*.073,104-j*.061,1.35,.17,.38,bronze,0,0,s*(.42+.04*j))
  }
  // Victory Square.
  const vx=128,vz=196
  for(let j=0;j<5;j++)disc(vx,.12+.215*j,vz,9.35-j*.8,.223,granite)
  box(vx,2.04,vz,4.46,2.08,4.46,granite,.21)
  box(vx,3.12,vz,4.74,.22,4.74,0x5c4946,.21)
  part('taper',vx,8.33,vz,2.97,10.35,2.97,0xa99587,.21)
  for(const s of [-1,0,1]){
    const a=1.78+s*PI*2/3,X=vx+cos(a)*2.46,Z=vz+sin(a)*2.46
    disc(X,2.01,Z,1.71,2.05,granite);statue(T,scene,X,3.04,Z,3.26,PI/2-a,['first','second','third'][s+1])
  }
  for(let i=0;i<38;i++){
    const a=i*PI/19
    ball(vx+1.26*cos(a),12.29+.12*sin(2*a),vz+1.26*sin(a),.36,.63,.38,gold)
  }
  return (time,dusk,x,z)=>{
    cathedralTick?.(time,dusk,x,z)
    terkinTick?.(time,dusk,x,z)
    bastionTick?.(time,dusk,x,z)
    squareLight(dusk,x,z)
    cafeLight(dusk,x,z)
    lights(dusk);bronzeLight(dusk,x,z)
    flowers(x,z)
    meadow(x,z,time)
    parkTick(time,dusk,x,z);royalTick(time,dusk,x,z)
    pondTick(time,dusk,x,z);boatTick(time,dusk,x,z);gardenTick(time,dusk,x,z)
    complexTick(time,dusk,x,z)
    westTick(time,dusk,x,z)
    hillTick(time,dusk,x,z)
    brickTick(time,dusk,x,z)
    fieldTick(time,dusk,x,z)
    swanTick(time,dusk,x,z)
    const frozen=!!scene.userData.winter
    jets.visible=!frozen&&hypot(x-fx,z-fz)<180
    if(pool.userData.frozen!==frozen){
      pool.userData.frozen=frozen
      pool.material.color.setHex(frozen?0xc0d3de:0x537a77)
      pool.material.roughness=frozen?.68:.22
    }
    jets.scale.y=.87+.1*sin(time*1.26)+.08*sin(time*2.7)
    mist.position.y=.12*sin(time*11)
    water.emissive.setHSL(.63+.1*sin(time*.45),.87,dusk?.48:.045)
    fire.children.forEach((f,i)=>{
      const h=.29+.13*sin(time*14+i*2.4)+.065*sin(time*7+i)
      f.scale.y=h/f.geometry.parameters.radius;f.position.y=h*.86;f.rotation.z=.22*sin(time*9+i)
    })
  }
}

