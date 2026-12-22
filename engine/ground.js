export function terrain(T,scene,tex,renderer,extent,level,court,paving='',atlas){
  const [cx,cz,w,h]=extent
  // The original pixels occupy the top of the atlas. The west tile is packed
  // below it to stay within an 8192px texture limit even on mobile GPUs.
  const [pw,ph,strip,split,left,north,depth]=atlas||[]
  const lookup=atlas?`
    vec2 cityUV=vec2((uv.x-${split.toFixed(1)})/${(cx+w/2-split).toFixed(1)},1.-(uv.y-${(cz-h/2).toFixed(1)})*${(ph/(h*(ph+strip))).toFixed(11)});
    vec2 hillUV=vec2((uv.x-${left.toFixed(1)})/${(split-left).toFixed(1)},clamp(1.-(uv.y-${north.toFixed(1)})/${depth.toFixed(1)},.002,.998)*${(strip/(ph+strip)).toFixed(10)});
    bool west=uv.x<${split.toFixed(1)};
    vec2 at=west?hillUV:cityUV;
    vec2 gradX=west?dFdx(hillUV):dFdx(cityUV),gradY=west?dFdy(hillUV):dFdy(cityUV);
    vec3 masks=textureGrad(maskTex,at,gradX,gradY).rgb;
    vec3 wear=textureGrad(wearTex,at,gradX,gradY).rgb;
  `.replaceAll('--','+'): `
    vec2 at=vec2(.5)+(uv-vec2(${cx.toFixed(2)},${cz.toFixed(2)}))*vec2(1.,-1.)/vec2(${w.toFixed(1)},${h.toFixed(1)});
    vec3 masks=texture2D(maskTex,at).rgb;
    vec3 wear=texture2D(wearTex,at).rgb;`
  const pair=(name)=>[tex(name+'_Diffuse.jpg'),tex(name+'_nor_gl.jpg',false)]
  const [asph,an]=pair('asphalt_02'), [grass,gn]=pair('sparse_grass')
  const map=tex('ground.png',false)
  map.wrapS=map.wrapT=T.ClampToEdgeWrapping
  const gravel=tex('gravel_road_Diffuse.jpg')
  const surfaces={wearTex:tex('streets.png',false),oldTex:tex('asphalt_04_Diffuse.jpg'),debrisTex:tex('worn_asphalt_Diffuse.jpg'),mudTex:tex('aerial_mud_1_Diffuse.jpg'),paverTex:tex('concrete_pavement_Diffuse.jpg'),leafTex:tex('leaf_scattered_gravel_Diffuse.jpg')}
  const target=new T.WebGLRenderTarget(800,450,{type:T.HalfFloatType})
  const lake=scene.userData.gardenWater
  if(lake)lake.mirror.value=target.texture
  const mirror=new T.PerspectiveCamera()
  const uniforms={}
  const size=new T.Vector2(),lights=Array.from({length:6},()=>new T.Vector2(1000,1000))
  const values={...surfaces,asph,an,grass,gn,maskTex:map,gravel,refl:target.texture,screenSize:size,lamps:lights,night:0,wet:1}
  for(const [k,value] of Object.entries(values))uniforms[k]={value}
  const groundMaterial=new T.MeshLambertMaterial()
  groundMaterial.onBeforeCompile=s=>{
    Object.assign(s.uniforms,uniforms)
    s.vertexShader='varying vec3 wp;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nwp=position;')
    s.fragmentShader=`
      varying vec3 wp;
      uniform sampler2D asph,an,grass,gn,maskTex,gravel,refl;
      uniform sampler2D wearTex,oldTex,debrisTex,mudTex,paverTex,leafTex;
      uniform vec2 screenSize,lamps[6];
      uniform float night,wet;
      float hash21(vec2 p){
        vec3 p3=fract(vec3(p.xyx)*.1031);
        p3+=dot(p3,p3.yzx+33.33);
        return fract((p3.x+p3.y)*p3.z);
      }
      float n2(vec2 p){
        vec2 i=floor(p),f=fract(p);
        f=f*f*(3.-2.*f);
        return mix(mix(hash21(i),hash21(i+vec2(1,0)),f.x),mix(hash21(i+vec2(0,1)),hash21(i+vec2(1,1)),f.x),f.y);
      }
    `+s.fragmentShader.replace('#include <map_fragment>',`
      vec2 p=wp.xz;
      float macro=n2(p*.21),grain=n2(p*9.);
      vec2 uv=p+.14*(grain-.5)+.22*(n2(p*1.52)-.5);
      ${lookup}
      float road=smoothstep(.22,.79,masks.r);
      float path=smoothstep(.15,.83,masks.g);
      float ao=1.-masks.b*.82;
      vec2 mainSt=vec2(dot(p,vec2(.99985,-.0173)),dot(p,vec2(.0173,.99985)));
      vec2 tarUV=mainSt*.227;
      vec3 asphalt=texture2D(asph,tarUV).rgb;
      vec3 grit=texture2D(gravel,p*.29).rgb;
      vec3 lawn=texture2D(grass,p*.255).rgb*vec3(.59,1.2,.65);
      lawn=mix(lawn,texture2D(grass,p.yx*.125).rgb*vec3(.58,.78,.39),.34);
      vec3 brick=texture2D(paverTex,mainSt*.33).rgb;
      vec3 rugged=texture2D(oldTex,mainSt.yx*.139).rgb;
      vec3 debris=texture2D(debrisTex,p*.218).rgb;
      vec3 sludge=texture2D(mudTex,mainSt*.099).rgb;
      vec3 leaves=texture2D(leafTex,p*.27).rgb;
      float scatter=n2(mainSt*.48)+.22*grain;
      float wornPart=smoothstep(.35,.68,macro*.52+n2(p*.086)*.48);
      asphalt=mix(asphalt,rugged*.9,.16+.7*wornPart);
      asphalt=mix(asphalt,debris,smoothstep(.68,.95,scatter)*.74);
      asphalt*=1.-wear.g*(.18+.18*macro);
      float mud=smoothstep(.28,.92,scatter)*wear.r;
      asphalt=mix(asphalt,mix(grit*.55,sludge*.69,.47),mud);
      vec3 pavement=mix(mix(grit*.41,asphalt*.72,.58),brick*.87,wear.b);
      ${paving}
      lawn=mix(lawn,leaves*.63,smoothstep(.78,1.08,scatter)*.87);
      float rim=4.*masks.r*(1.-masks.r);
      float dist=length(cameraPosition-wp);
      float water=n2(p*vec2(.66,.93))*.6+n2(p*2.7)*.14+macro*.26+grain*.045;
      float pool=smoothstep(.625,.69,water+wear.g*.07+mud*.06)*road*wet;
      vec2 rough=mix(texture2D(gn,p*.255).xy,texture2D(an,tarUV).xy,max(path,road))-.5;
      vec3 base=mix(mix(lawn,pavement,path),asphalt*mix(.86,.43,wet),road);
      base=mix(base,mix(grit*.62,leaves*.8,macro),rim*.76);
      base*=ao*(.71+.48*macro+.15*n2(p*.035))*(1.-pool*.56);
      // Square expansion joints and broken edges of road repairs.
      vec2 seam=abs(fract(mainSt/vec2(5.2,3.8)+.002*grain)-.5);
      float plaza=path*wear.b*(1.-road);
      float joint=1.-smoothstep(.0008,.006+fwidth(seam.x)*.5,min(seam.x,seam.y));
      base*=1.-.53*joint*plaza*(1.-smoothstep(10.,28.,dist));
      // The park walks have staggered small setts and two contrasting border rows.
      // Use the existing pavement sample and fade individual joints at distance.
      if(p.x< -545.&&p.y< -83.&&p.y> -516.&&path>.01){
        vec2 tile=(p+vec2(.07,.005))/vec2(.35,.176);
        tile.x+=.5*mod(floor(tile.y),2.);
        vec2 edge=abs(fract(tile)-.5);
        float pix=max(fwidth(tile.y),fwidth(p.x)/.35);
        float visible=1.-smoothstep(.15,.83,pix);
        float border=1.-smoothstep(.008,.025+pix*.12,min((.5-edge.x)*2.,.5-edge.y));
        float strip=abs(p.y+278.5);
        float trim=(1.-smoothstep(.23,.265,abs(strip-6.64)))*step(-665.,p.x)*step(p.x,-554.);
        float patina=hash21(floor(tile));
        vec3 sett=mix(base,brick*ao*vec3(.75,.678,.62),.33);
        sett*=mix(vec3(1.),vec3(.63,.41,.32),trim);
        sett*=1.+visible*((patina-.5)*.24-.41*border);
        base=mix(base,sett,plaza*.96);
      }
      // Staggered clay pavers on the garden court.
      vec2 local=p-vec2(${(court?.[0]??1e5).toFixed(2)},${(court?.[1]??1e5).toFixed(2)});
      vec2 block=local/vec2(.203,.103);
      block.x+=.5*mod(floor(block.y),2.);
      vec2 edges=abs(fract(block)-.5);
      float grout=smoothstep(.452,.497,max(edges.x,edges.y));
      float pixelWidth=max(fwidth(block.y),fwidth(local.x)*5.);
      if(abs(local.x)<13.7&&abs(local.y)<11.6){
        float warmth=hash21(floor(block));
        vec3 clay=mix(vec3(.286,.19,.139),vec3(.405,.301,.237),warmth);
        clay*=.82+.37*grain+.13*macro;
        clay*=1.-grout*.57*(1.-smoothstep(.15,.55,pixelWidth));
        base=mix(base,clay*ao*(.76+.25*macro),plaza*.94*(1.-smoothstep(11.9,13.7,abs(local.x))));
      }
      vec2 cell=mainSt/vec2(5.7,3.2);
      vec2 cut=abs(fract(cell)-.5)+.008*(grain-.5)+.025*n2(p*4.);
      float border=max(cut.x-.31,cut.y-.26);
      float repair=(1.-smoothstep(-.004,.012,border))*step(.79,hash21(floor(cell)))*road;
      base=mix(base,rugged*.23,repair*.8);
      base*=1.-repair*(1.-smoothstep(0.,.018,abs(border)))*.55;
      diffuseColor.rgb=base;
    `).replace('#include <normal_fragment_maps>',`
      normal=normalize(normal+mat3(viewMatrix)*vec3(rough.x,0.,rough.y)*(.96-pool*.9));
    `).replace('#include <opaque_fragment>',`
      vec2 st=gl_FragCoord.xy/screenSize;
      vec3 sight=normalize(cameraPosition-wp);
      vec2 wave=(rough*(.13-.12*pool)+.002*(grain-.5));
      vec2 refUV=clamp(vec2(st.x,1.-st.y)+wave,0.001,.999);
      vec3 reflected=texture2D(refl,refUV).rgb;
      float fres=pow(1.-abs(sight.y),4.);
      float sheen=mix((.025+.15*fres)*road+.022*path,.15+.59*fres,pool);
      outgoingLight=mix(outgoingLight,reflected,wet*sheen*ao);
      if(night>.1){
        float lux=0.;
        for(int i=0;i<6;i++){
          vec2 off=p-lamps[i];
          lux+=1./pow(1.+dot(off,off)*.018,2.);
        }
        outgoingLight+=lux*(base*2.35+vec3(.036))*vec3(1.,.51,.19)*ao;
      }
      #include <opaque_fragment>
    `)
  }
  // Refine meadow and stair approaches only. Adjacent strips share their vertices.
  const axis=(a,size,ranges)=>{
    const points=[]
    for(let i=a;i<a+size;i+=ranges.some(([l,r])=>i>=l&&i<r)?2:4)points.push(i)
    points.push(a+size);return points
  }
  const {xs,zs}=level.meshAxes??{xs:axis(cx-w/2,w,[]),zs:axis(cz-h/2,h,[])}
  const geo=new T.PlaneGeometry(w,h,xs.length-1,zs.length-1).rotateX(-Math.PI/2)
  const pos=geo.attributes.position
  for(let i=0;i<pos.count;i++){
    const x=xs[i%xs.length],z=zs[Math.floor(i/xs.length)]
    pos.setXYZ(i,x,level(x,z),z)
    geo.attributes.uv.setXY(i,(x-cx)/w+.5,.5-(z-cz)/h)
  }
  geo.computeVertexNormals()
  const ground=new T.Mesh(geo,groundMaterial)
  ground.name='cityGround'
  ground.receiveShadow=true
  scene.add(ground)
  let prev=''
  return function reflect(camera,dusk,poles,quality){
    renderer.getDrawingBufferSize(size)
    if(lake){lake.screen.value.copy(size);lake.enabled.value=quality?1:0}
    uniforms.night.value=+dusk
    uniforms.wet.value=quality===0?0:dusk?1:.72
    if(dusk){
      const {x,z}=camera.position
      const sorted=poles.map(([a,b])=>[(a-x)**2+(b-z)**2,a,b]).sort((a,b)=>a[0]-b[0])
      sorted.slice(0,6).forEach(([,a,b],i)=>lights[i].set(a,b))
    }
    if(!quality){prev='';return}
    const key=[camera.position.x.toFixed(2),camera.position.z.toFixed(2),camera.rotation.x.toFixed(3),camera.rotation.y.toFixed(3),size.x,size.y,dusk,quality,scene.userData.winter].join()
    if(quality<3&&key===prev)return
    prev=key
    const ratio=quality===3?.55:quality===2?.37:.27
    target.setSize(Math.round(size.x*ratio),Math.round(size.y*ratio))
    mirror.copy(camera)
    mirror.far=quality===3?260:155
    mirror.updateProjectionMatrix()
    mirror.position.y=2*level(camera.position.x,camera.position.z)-camera.position.y
    mirror.rotation.x=-camera.rotation.x
    mirror.rotation.z=-camera.rotation.z
    ground.visible=false
    if(lake)lake.group.visible=false
    renderer.setRenderTarget(target)
    renderer.render(scene,mirror)
    renderer.setRenderTarget(null)
    ground.visible=true
    if(lake)lake.group.visible=true
  }
}
