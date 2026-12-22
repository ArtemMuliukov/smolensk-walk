// Reclining cast concrete lions, Kommunisticheskaya 5. The sculpture faces +Z.
// One continuous relief for the ruff and cheeks, with carved details laid over it.
export function stonecat(T,tex){
  const {sin,cos,PI,abs,max,min,pow,exp}=Math, tau=2*PI
  const sat=x=>max(0,min(1,x)), sq=x=>x*x, bell=x=>exp(-x*x)
  const sp=(v,n)=>Math.sign(v)*pow(abs(v),n)
  const pos=[],rgb=[],uv=[],idx=[]
  function skin(n,m,fn){
    const start=pos.length/3
    for(let j=0;j<=m;j++)for(let i=0;i<n;i++){
      let [x,y,z,shade=1]=fn(tau*i/n,j/m)
      const mottling=sin(x*42+z*13)*cos(y*24+z*41)+.5*sin(115*z-83*x)*sin(131*y+x*33)
      const grit=sin(191*x+84*z)*cos(173*y-57*z)
      x+=.00067*grit
      y=max(0,y+.0014*mottling)
      z+=.0011*grit
      pos.push(x,y,z)
      const a=shade*(.53+.47*sat(y*10))*(.97+.052*mottling+.042*grit)
      rgb.push(.86*a,.839*a,.793*a)
      uv.push(1.37*x+.83*z,.83*y-.62*z)
      if(j){
        const k=start+(j-1)*n+i,h=start+(j-1)*n+(i+1)%n
        idx.push(k,h,k+n,h,h+n,k+n)
      }
    }
  }
  function form(x,y,z,w,h,d,tone=1,round=1,n=20,m=12,warp){
    skin(n,m,(u,v)=>{
      const b=PI*(v-.5),c=sp(cos(b),round)
      const X=sp(cos(u),round)*c,Y=sp(sin(u),round)*c,Z=sp(sin(b),round)
      const local=[x+w*X,y+h*Y,z+d*Z,tone*(.84+.16*Y)]
      return warp?warp(local,X,Y,Z):local
    })
  }
  // Parallel transport keeps tight curled edges of the eyelids and beard smooth.
  function cut(path,r,tone=1,n=8,m=12){
    const line=new T.CatmullRomCurve3(path.map(q=>new T.Vector3(...q)))
    const frames=line.computeFrenetFrames(m,false)
    const sections=line.getSpacedPoints(m)
    skin(n,m,(a,v)=>{
      const j=Math.round(v*m),p=sections[j],q=frames.normals[j],s=frames.binormals[j]
      const radius=r*pow(max(0,sin(v*PI)),.46),c=radius*cos(a),b=radius*sin(a)
      return [p.x+q.x*c+s.x*b,p.y+q.y*c+s.y*b,p.z+q.z*c+s.z*b,tone]
    })
  }
  // Low spine and the deep chest settled between the paws.
  form(0,.229,-.227,.282,.235,.45,.95,.83,36,22,([x,y,z,t],X,Y,Z)=>{
    const waist=bell((Z+.12)*3)
    return [x*(1-.067*waist),y-.046*waist*max(Y,0)+.044*Z*max(Y,0),z,t]
  })
  form(0,.198,.155,.302,.233,.3,.81,.81,32,20)
  for(const s of [-1,1]){
    form(s*.204,.237,-.448,.153,.223,.219,.98,.89,28,18,([x,y,z,t],X,Y,Z)=>
      [x-.033*s*Y,y+.041*Z,z+.024*Y,t])
    form(s*.25,.087,-.396,.123,.099,.243,.95,.75,24,14)
    form(s*.28,.076,-.217,.096,.088,.14,.95,.83)
    for(let j=-1;j<=1;j++)form(s*(.29+j*.052),.058,-.126,.04,.064,.091,.93,.87,12,8)
    cut([[s*.329,.17,-.55],[s*.373,.114,-.411],[s*.353,.117,-.31],[s*.339,.087,-.21]],.018,.97)
    // Outstretched forelegs, metacarpal ridge and individually rounded toes.
    form(s*.212,.086,.298,.128,.101,.312,.92,.78,28,18)
    cut([[s*.305,.12,.072],[s*.325,.139,.283],[s*.307,.159,.467],[s*.278,.128,.562]],.029,1)
    form(s*.223,.083,.517,.135,.093,.143,1,.77,24,14)
    for(let i=0;i<4;i++){
      const k=i-1.5,delta=sq(k)
      form(s*(.222+.065*k),.058,.584-.013*delta,.042,.08-.01*delta,.099,1,.78,16,10,
        ([x,y,z,t],X,Y,Z)=>[x,y-.025*Z,z,t*(.9+.16*Z)])
    }
  }
  cut([[-.028,.135,-.591],[.094,.068,-.641],[.208,.058,-.619],[.321,.069,-.562],
    [.358,.088,-.473],[.352,.11,-.342],[.317,.105,-.24]],.039,.91,10,26)
  // The ruff is carved about a horizontal axis. Short wavy radial locks frame
  // the face, changing to long vertical grooves along the sides of the chest.
  skin(192,82,(a,t)=>{
    const v=PI*(t-.5),r=cos(v),f=sin(v),c=cos(a),s=sin(a)
    let x=.357*r*c,y=.45+.342*r*s,z=.239+.265*f
    const front=sat((f+.12)*4)
    const phi=32*a+1.35*sin(6*a+11*r)+.65*sin(17*r-3*a)+.84*sin(4*a+5*r)
    const side=z*92+2*sin(y*15+z*12)+.54*sin(y*31+z*26)+.67*sin(a*8)
    const grooves=q=>sp(.5+.5*cos(q),.58)+.13*cos(2*q+1.1)
    const curls=grooves(phi)*front+grooves(side)*(1-front)
    const lock=sat((r-.45)*5)*sat((f+.99)*3.1)
    const bulge=lock*(.021*curls+.013+.008*sin(9*a+2*r))
    x+=bulge*c
    y+=bulge*s-.036*max(0,-s)*r
    z+=front*lock*(.023*curls+.025+.011*sin(8*a+14*r))
    if(f<0)y+=.13*f
    const eye=bell((abs(x)-.127)/.068)*bell((y-.564)/.055)*front
    z+=front*(.036*bell((abs(x)-.12)/.12)*bell((y-.596)/.102))-.032*eye
    return [x,y,z,(.81+lock*(.29*curls-.033)-.46*eye)*(.83+.17*s)]
  })
  // The lappets meet under the jaw. Different wavelengths on the two tiers
  // make the transition from the head into the shoulder folds less regular.
  form(0,.284,.008,.332,.31,.211,.93,.89,76,45,([x,y,z,t],X,Y,Z)=>{
    const f=sin(48*Z+1.55*sin(11*y+Z*6)+Y*4)
    return [x*(1+.038*f),y+.009*f*Y,z,t*(.92+.19*f)]
  })
  for(const s of [-1,1]){
    const mirror=p=>p.map(([x,y,z])=>[s*x,y,z])
    const arc=(p,r,t)=>cut(mirror(p),r,t)
    form(s*.271,.65,.235,.072,.084,.064,.88,.86)
    form(s*.285,.651,.27,.045,.053,.021,.52)
    arc([[.222,.679,.295],[.28,.717,.278],[.334,.678,.277],[.34,.639,.282],[.307,.594,.284]],.021,1)
    // Eyes cut deep under heavy eyebrows. All parts are the same cast stone.
    form(s*.129,.562,.501,.065,.037,.036,.41,.93)
    form(s*.129,.559,.519,.04,.021,.022,.86)
    arc([[.067,.554,.518],[.109,.578,.539],[.145,.584,.533],[.176,.582,.513],[.203,.557,.47]],.012,.98)
    arc([[.084,.551,.537],[.135,.542,.541],[.18,.552,.508],[.201,.564,.473]],.009,.76)
    arc([[.027,.641,.463],[.064,.601,.491],[.1,.596,.5],[.171,.622,.481],[.235,.648,.424]],.038,1.05)
    arc([[.013,.645,.454],[.049,.624,.472],[.079,.605,.492],[.116,.597,.481]],.014,.95)
    // High cheekbone, smooth transitions into the sides of the muzzle.
    form(s*.135,.483,.486,.092,.064,.084,.95,.96,24,14,([x,y,z,t],X,Y,Z)=>
      [x,y+.026*s*X,z-.018*s*X,t])
  }
  // Recessed mouth, lips and broad chin. The corners run downwards.
  const lower=(x)=>.375-.056*pow(abs(x)/.166,2.4)
  form(0,.375,.514,.169,.045,.063,.133,.78,36,20,([x,y,z,t],X,Y,Z)=>
    [x,y+lower(x)-.375,z-.05*X*X,t])
  form(0,.272,.458,.165,.136,.125,.96,.93,52,30,([x,y,z,t],X,Y,Z)=>{
    const ridge=sin(94*x+2.1*sin(19*y))
    return [x,y-.017*Z,z+.009*ridge*sat(Z),t*(.86+.13*ridge)]
  })
  cut([[-.161,.299,.498],[-.103,.336,.564],[-.05,.344,.592],[0,.343,.59],
    [.061,.345,.59],[.115,.327,.556],[.161,.299,.498]],.026,1,12,28)
  for(let i=-4;i<=4;i++){
    const x=i*.025
    cut([[x,.314,.56],[x*1.12,.282,.582-.024*sq(i/4)],
      [x*.92,.232,.573-.024*sq(i/4)],[x*.65,.183,.532]],.013,.93)
  }
  for(const s of [-1,1]){
    form(.073*s,.457,.552,.105,.084,.095,1,.805,44,28,([x,y,z,t],X,Y,Z)=>{
      const side=s*X,flute=cos(42*X+5*Y)
      return [x,y+.032*max(0,side)+.013*Z,z-.034*side+.0035*flute,t*(.96+.052*flute)]
    })
    cut([[.17*s,.29,.472],[.163*s,.353,.506],[.139*s,.406,.552],[.057*s,.417,.609]],.029,.92)
  }
  form(0,.548,.526,.065,.083,.086,1,.91,28,16)
  form(0,.529,.621,.057,.046,.044,.96,.88,26,16,([x,y,z,t],X,Y,Z)=>
    [x*(1+.31*Y),y+.009*abs(X),z,t])
  for(const s of [-1,1]){
    form(s*.03,.518,.657,.012,.006,.003,.52,.96,12,6)
    cut([[.01*s,.623,.549],[.058*s,.559,.574],[.063*s,.538,.627]],.011,.98)
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setIndex(idx)
  g.computeBoundingBox()
  const bb=g.boundingBox,ext=bb.getSize(new T.Vector3()),mid=bb.getCenter(new T.Vector3())
  g.translate(-mid.x,-bb.min.y,-mid.z)
  g.scale(.79/ext.x,.82/ext.y,1.36/ext.z)
  g.computeVertexNormals()
  const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.92,
    normalMap:tex('concrete_wall_004_nor_gl.jpg',false),normalScale:new T.Vector2(.19,.19)})
  const lion=new T.Mesh(g,mat)
  lion.name='Бетонный лев на лестнице'
  lion.castShadow=lion.receiveShadow=true
  return lion
}
