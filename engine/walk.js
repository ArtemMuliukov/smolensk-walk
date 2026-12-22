import * as T from 'three'
import {sound} from 'audio'
import {terrain} from 'ground'
import {forest} from 'trees'
import {navigation} from 'navigation'
import {world,gap} from 'geometry'
import {buildings} from 'buildings'
import {landscape,drape} from 'height'
import {furniture} from 'furniture'
import {streets} from 'streets'
import {decorate} from 'location/scene'
const {data,resources}=window.city
const addonNames=['mapped','details']
const startup=await Promise.all(addonNames.filter(k=>window.city.layers?.[k]).map(async k=>[k,await import('location/'+k)]))
const christmas=window.city.season?(await import('location/christmas')).christmas:null
for(const [,m] of startup)m.clearCourts?.(data)
const $=id=>document.getElementById(id)
const view=$('view'),menu=$('menu'),go=$('go'),plan=$('plan')
const renderer=new T.WebGLRenderer({canvas:view,antialias:true,powerPreference:'high-performance'})
renderer.shadowMap.enabled=true
renderer.shadowMap.type=T.PCFSoftShadowMap
renderer.shadowMap.autoUpdate=false
renderer.toneMapping=T.ACESFilmicToneMapping
const scene=new T.Scene(),camera=new T.PerspectiveCamera(65,1,.09,1210)
camera.rotation.order='YXZ'
const loading=new T.LoadingManager()
const loader=new T.TextureLoader(loading),cache={}
let ready=false,dusk=false,active=false,audio,quality=2,autoScale=1
function tex(file,color=true){
  if(cache[file])return cache[file]
  const t=loader.load(resources[file])
  t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4
  if(color)t.colorSpace=T.SRGBColorSpace
  return cache[file]=t
}
const sky=['day.jpg','dusk.jpg'].map(file=>{
  const t=tex(file);t.mapping=T.EquirectangularReflectionMapping;t.anisotropy=1;return t
})
const sun=new T.DirectionalLight(),hemi=new T.HemisphereLight()
scene.add(sun,sun.target,hemi)
sun.castShadow=true
Object.assign(sun.shadow.camera,{left:-58,right:58,top:58,bottom:-58,near:1,far:300})
sun.shadow.camera.updateProjectionMatrix()
sun.shadow.mapSize.set(3072,3072)
sun.shadow.bias=-.00015;sun.shadow.normalBias=.038
const {cos,sin,hypot}=Math
const level=landscape(data)
const obstacles=data.sites.filter(q=>q[2]>3).map(([x,z,h])=>[x,z,h*.016])
obstacles.push(...data.obstacles)
const town=streets(T,scene,data,tex,obstacles)
const animate=decorate(T,scene,data,tex,obstacles,town.kit,level)
furniture(T,scene,data,town.kit,obstacles,tex)
town.finish()
if(data.height)drape(T,scene,level)
const lightWindows=buildings(T,scene,data,tex,level)
const treeTick=forest(T,scene,data.sites,level)
const reflect=terrain(T,scene,tex,renderer,data.extent,level,data.sculpture?.stag,data.paving,data.westAtlas)
const season=christmas?.(T,scene,data,{...town.kit,level},obstacles,tex)
let perimeter=world(data,obstacles), additions,localObstacles=[]
const live=location.origin==='http://127.0.0.1:18756'&&window.city.release
let version=window.city.release
function attach(parts){
  const next=new T.Group(),extra=[],empty={lamps:[],benches:[],rails:[],curbs:[],crossings:[],roads:[]}
  const batch=streets(T,next,empty,tex,extra)
  const ticks=[]
  for(const [name,module] of parts){
    const tick=module[name](T,next,data,batch.kit,extra,tex)
    if(typeof tick==='function')ticks.push(tick)
  }
  batch.finish()
  if(data.height)drape(T,next,level)
  const geometry=world(data,obstacles.concat(extra))
  if(additions){
    scene.remove(additions.group)
    const mats=new Set(),texs=new Set()
    additions.group.traverse(o=>{
      o.geometry?.dispose();if(o.isInstancedMesh)o.dispose()
      if(o.material)mats.add(o.material)
    })
    for(const m of mats){if(m.map&&!Object.values(cache).includes(m.map))texs.add(m.map);m.dispose()}
    for(const t of texs)t.dispose()
  }
  scene.add(next);localObstacles=extra;perimeter=geometry
  additions={group:next,update(x,z,ms){batch.update(x,z);batch.light(dusk);for(const tick of ticks)tick(ms*.001,dusk,x,z)}}
}
if(startup.length)attach(startup)
function setSeason(on){
  if(!season)return
  season.set(on)
  perimeter=world(data,obstacles.concat(localObstacles))
  if(ready&&!perimeter.free(x,z)){
    const pos=perimeter.nearby(x,z)
    if(pos)relocate(pos)
  }
  shadowX=Infinity
}
const tour=window.city.tour
const touch=matchMedia('(pointer:coarse)').matches
document.body.classList.toggle('touch',touch)
if(season)$('help').insertAdjacentHTML('beforeend','<span><b>J</b> Рождество</span>')
async function checkUpdates(){
  if(!live||!ready||document.hidden||mapOpen)return
  try{
    const reply=await fetch('/revision',{cache:'no-store'})
    if(!reply.ok)return
    const next=await reply.json()
    if(!next.release||next.release===version)return
    if(next.core===window.city.core){
      const parts=await Promise.all(addonNames.filter(k=>next.layers[k]).map(async k=>[k,await import('/layer/'+k+'.js?v='+next.layers[k])]))
      attach(parts)
      if(!perimeter.free(x,z)){const free=perimeter.nearby(x,z);if(free)relocate(free)}
      shadowX=Infinity;lastPose='';version=window.city.release=next.release
      window.city.layers=next.layers
      notice('Обновлено окружение')
    }else{
      if(mapOpen||document.hidden)return
      sessionStorage.setItem('city-resume',JSON.stringify({x,z,yaw,pitch,dusk,quality,active,winterOn:!!scene.userData.winter,at:Date.now()}))
      location.reload()
    }
  }catch(error){console.warn('Не удалось получить обновление',error)}
}
if(live){
  const poll=async()=>{await checkUpdates();setTimeout(poll,4500)}
  setTimeout(poll,4500)
}
function restore(){
  if(!live)return false
  try{
    const saved=JSON.parse(sessionStorage.getItem('city-resume'))
    sessionStorage.removeItem('city-resume')
    if(!saved||Date.now()-saved.at>120000||![saved.x,saved.z,saved.yaw,saved.pitch].every(Number.isFinite))return false
    const free=perimeter.nearby(saved.x,saved.z)
    if(!free)return false
    relocate(free);yaw=saved.yaw;pitch=saved.pitch;dusk=saved.dusk;quality=saved.quality
    if(saved.winterOn)setSeason(true)
    return saved.active
  }catch{return false}
}
const points=data.views
let x,z,yaw,pitch,vx=0,vz=0,steps=0,shadowX=Infinity,shadowZ=Infinity,running=false
let airHeight=null,verticalSpeed=0
const gravity=9.81,takeoffSpeed=3.45
setSeason(false)
const pressed=new Set()
// Places are chosen from the menu, grouped as in tour.json.
function placesMenu(){
  const box=$('places');box.textContent=''
  const groups=tour?[['Места',0,tour.start],['Большая Советская',tour.start,tour.street],['Площадки и сады',tour.start+tour.street,tour.parks],['Львы и кирха',tour.start+tour.street+tour.parks,tour.landmarks],['Тенишевой и площадь Победы',tour.start+tour.street+tour.parks+tour.landmarks,tour.ten],['Панорамы и памятники',points.length-tour.sights,tour.sights]]:[['Места',0,points.length]]
  // Keep the original URL indices stable while grouping new neighbourhoods.
  if(tour?.groups?.length){
    groups[groups.length-1][1]=tour.groups[0][1]-tour.sights
    groups.splice(1,0,...tour.groups)
  }
  for(const [title,from,count] of groups){
    if(!count)continue
    const h=document.createElement('h3');h.textContent=title;box.append(h)
    for(let i=from;i<from+count;i++){
      const b=document.createElement('button'),sub=document.createElement('span')
      b.dataset.view=i
      b.append(points[i][0]);sub.textContent=points[i][1]||'';b.append(sub)
      b.onclick=()=>{if(!ready)return;nav.clear();jump(i);start();notice(points[i][0])}
      box.append(b)
    }
  }
}
const qualityNames=['Экономная','Средняя','Авто','Высокая']
function toggleDusk(){dusk=!dusk;lighting();modes()}
function toggleWinter(){if(!season)return;setSeason(!scene.userData.winter);lighting();modes();notice(scene.userData.winter?'Рождество':'Летний город')}
function cycleQuality(){quality=(quality+1)%4;resize();modes();notice(qualityNames[quality]+' графика')}
function modes(){
  const box=$('modes');box.textContent=''
  const add=(label,fn,on)=>{const b=document.createElement('button');b.textContent=label;if(on!==undefined)b.setAttribute('aria-pressed',on);b.onclick=fn;box.append(b)}
  add('Вечер',toggleDusk,dusk)
  if(season)add('Рождество',toggleWinter,!!scene.userData.winter)
  add('Метки',()=>notice(nav.cycle()))
  add('Графика: '+qualityNames[quality],cycleQuality)
  add('FPS',()=>{$('fps').hidden=!$('fps').hidden;modes()},!$('fps').hidden)
}
function jump(i){
  if(!points[i])return
  const [label,sub,px,pz,X,Z,a,b,angle]=points[i]
  const pos=perimeter.nearby(X,Z,240)
  if(!pos)throw Error('Не найдена точка обзора · '+label)
  relocate(pos)
  yaw=Math.atan2(x-a,z-b);pitch=angle
  if(active)notice(label)
}
function relocate(pos){
  ;[x,z]=pos;vx=vz=verticalSpeed=0;airHeight=null;shadowX=Infinity
  data.crossing?.reset(x,z)
}
function surface(){return data.walkHeight?.(x,z)??level(x,z)}
function takeoff(){
  if(!active||mapOpen||airHeight!==null)return
  airHeight=surface()
  verticalSpeed=takeoffSpeed
}
function stepVertical(ground,dt){
  if(airHeight===null||dt<=0)return
  airHeight+=verticalSpeed*dt-.5*gravity*dt*dt
  verticalSpeed-=gravity*dt
  if(airHeight<=ground){
    airHeight=null
    verticalSpeed=0
  }
}
function move(dt){
  const key=k=>+pressed.has(k)
  const f=key('KeyW')-key('KeyS'),r=key('KeyD')-key('KeyA')
  yaw+=dt*1.72*(key('ArrowLeft')+key('KeyQ')-key('ArrowRight')-key('KeyE'))
  pitch=T.MathUtils.clamp(pitch+dt*(key('ArrowUp')-key('ArrowDown')),-1.47,1.47)
  const speed=(running||key('ShiftLeft')||key('ShiftRight')?12:1.88)/Math.max(1,hypot(f,r))
  const k=1-Math.exp(-13*dt)
  vx+=((cos(yaw)*r-sin(yaw)*f)*speed-vx)*k
  vz+=((-sin(yaw)*r-cos(yaw)*f)*speed-vz)*k
  let oldX=x,oldZ=z
  const n=Math.max(1,Math.ceil(hypot(vx,vz)*dt/.27))
  for(let j=0;j<n;j++){
    const p=perimeter.slide(x,z,vx*dt/n,vz*dt/n)
    ;[x,z]=data.crossing?.adjust(x,z,p[0],p[1])??p
  }
  const stride=hypot(oldX-x,oldZ-z)
  steps+=Math.min(stride,dt*4.5)*3.65
  return dt?stride/dt:0
}
function lighting(){
  scene.background=sky[+dusk]
  scene.backgroundIntensity=dusk?.87:1.06
  scene.fog=new T.FogExp2(dusk?0x9ca8bc:0xc2cdd7,dusk?.0062:.0048)
  hemi.color.set(dusk?0xc1d4ff:0xe1ecff);hemi.groundColor.set(dusk?0x978983:0xc7b99f)
  hemi.intensity=dusk?2.1:2.38
  sun.color.set(dusk?0xffba87:0xffe6c6);sun.intensity=dusk?1.37:3.15
  renderer.toneMappingExposure=dusk?1.02:1.01
  town.light(dusk);lightWindows(dusk);shadowX=Infinity
  if(scene.userData.winter){
    scene.fog.color.set(dusk?0x8795b6:0xcbdae8);scene.fog.density=dusk?.0086:.0064
    renderer.toneMappingExposure=dusk?.91:.86
    sun.color.set(dusk?0xffc7a2:0xe7eeff)
  }
  document.body.dataset.time=scene.userData.winter?(dusk?'Рождество, вечер':'Рождество, день'):dusk?'После дождя, вечер':'После дождя, день'
}
function resize(){
  camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix()
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.35)*[.68,.85,autoScale,1.12][quality])
  renderer.setSize(innerWidth,innerHeight)
}
window.addEventListener('resize',resize)
let timer
function notice(msg){$('info').textContent=msg;$('info').hidden=false;clearTimeout(timer);timer=setTimeout(()=>$('info').hidden=true,2100)}
function pause(){
  active=false;pressed.clear();vx=vz=0;menu.hidden=false;plan.hidden=false
  go.textContent='Продолжить   →'
  if(document.pointerLockElement===view)document.exitPointerLock()
}
function start(){
  if(!ready)return
  active=true;menu.hidden=true;elapsed=count=0
  try{audio??=sound()}catch(e){console.warn(e)}
  if(touch)return
  try{view.requestPointerLock()?.catch(()=>notice('Для обзора удерживай левую кнопку мыши'))}catch{}
}
go.onclick=start
view.onclick=()=>{if(!touch&&active&&!document.pointerLockElement)start()}
$('menubtn').onclick=pause
// Touch: hold the pad buttons to walk and turn, swipe the scene to look around.
for(const b of document.querySelectorAll('#pad [data-key]')){
  const code=b.dataset.key
  const up=()=>{pressed.delete(code);b.classList.remove('on')}
  b.addEventListener('pointerdown',e=>{e.preventDefault();if(!active)return;try{b.setPointerCapture(e.pointerId)}catch{};pressed.add(code);b.classList.add('on')})
  for(const type of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(type,up)
  b.addEventListener('contextmenu',e=>e.preventDefault())
}
$('run').onclick=()=>{running=!running;$('run').classList.toggle('on',running);$('run').setAttribute('aria-pressed',running)}
$('padmap').onclick=()=>atlas()
const padJump=$('padjump')
padJump.addEventListener('pointerdown',e=>{e.preventDefault();if(e.button===0)takeoff()})
padJump.addEventListener('click',e=>{if(e.detail===0)takeoff()})
const swipes=new Map()
view.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse')swipes.set(e.pointerId,[e.clientX,e.clientY])})
view.addEventListener('pointermove',e=>{
  const last=swipes.get(e.pointerId)
  if(!last)return
  if(active){yaw+=(e.clientX-last[0])*.0055;pitch=T.MathUtils.clamp(pitch+(e.clientY-last[1])*.0045,-1.47,1.47)}
  swipes.set(e.pointerId,[e.clientX,e.clientY])
})
for(const type of ['pointerup','pointercancel'])view.addEventListener(type,e=>swipes.delete(e.pointerId))
document.addEventListener('pointerlockchange',()=>{if(!document.pointerLockElement&&!mapOpen)pause()})
document.addEventListener('mousemove',e=>{
  if(active&&(document.pointerLockElement===view||e.buttons&1)){
    yaw-=e.movementX*.002;pitch=T.MathUtils.clamp(pitch-e.movementY*.002,-1.47,1.47)
  }
})
window.addEventListener('blur',()=>{pressed.clear();if(active)pause()})
window.addEventListener('keyup',e=>pressed.delete(e.code))
window.addEventListener('keydown',e=>{
  if(!ready||e.ctrlKey||e.altKey||e.metaKey)return
  if(mapOpen){if(e.code==='Escape'||(e.code==='KeyM'&&e.target!==$('search')))atlas();return}
  if(e.code==='Escape'){pause();return}
  if(!active&&e.code==='Enter'){start();return}
  if(active&&e.code==='Space'){
    e.preventDefault()
    if(!e.repeat)takeoff()
    return
  }
  if(active)pressed.add(e.code)
  if(e.repeat)return
  switch(e.code){
    case 'KeyJ':toggleWinter();break
    case 'KeyT':toggleDusk();break
    case 'KeyM':atlas();break
    case 'KeyH':notice(nav.cycle());break
    case 'KeyG':cycleQuality();break
    case 'KeyF':$('fps').hidden=!$('fps').hidden;modes();break
  }
})
function nearRoad(){
  for(const [,w,P] of data.roads)for(let i=1;i<P.length;i++){
    const [a,b]=P[i-1],u=P[i][0]-a,v=P[i][1]-b
    let t=T.MathUtils.clamp(((x-a)*u+(z-b)*v)/(u*u+v*v+.001),0,1)
    if((x-a-t*u)**2+(z-b-t*v)**2<(w*.5+.7)**2)return true
  }
  return false
}
const nav=navigation(T,data,camera,visit,perimeter.margin)
let mapOpen=false
function atlas(){
  if(!ready)return
  if(mapOpen){resume();return}
  function resume(){
    mapOpen=false;$('atlas').hidden=true
    start()
  }
  mapOpen=true;active=false;pressed.clear();vx=vz=0
  if(document.pointerLockElement)document.exitPointerLock()
  nav.open(resume)
}
$('mapbtn').onclick=atlas
function visit(b){
  if(b.viewIndex!==undefined){jump(b.viewIndex);return}
  if(tour&&b.num&&b.street?.includes('Большая Советская')){
    const i=points.findIndex(([title])=>title==='Большая Советская, '+b.num)
    if(i>=0){jump(i);return}
  }
  if(b.index!==undefined){jump(b.index);return}
  let choice,best=Infinity
  if(b.front){
    for(let d=11;d>=4;d--){
      const X=b.x+b.front[0]*d,Z=b.z+b.front[1]*d
      if(perimeter.free(X,Z,.61)){choice=[X,Z];best=0;break}
    }
  }
  if(!b.ground)for(let i=0;i<36;i++){
    const a=2*Math.PI*i/36
    for(let d=5;d<=100;d+=2){
      const X=b.x+cos(a)*d,Z=b.z+sin(a)*d
      if(!perimeter.free(X,Z,.86))continue
      const space=b.poly?gap(b,X,Z):d
      const loss=Math.abs(space-(b.poly?15:9))+d*.08
      if(loss<best){best=loss;choice=[X,Z]}
      if(space>18)break
    }
  }
  choice??=perimeter.nearby(b.x,b.z)
  if(!choice){notice('Нет свободного места для перехода');return}
  relocate(choice)
  if(!b.ground)yaw=Math.atan2(x-b.x,z-b.z)
  pitch=b.ground?0:b.shop?.018:b.levels>=4?.25:.12
}
let stamp=0,count=0,elapsed=0,shownFPS=0,still=0,lastPose=''
function frame(ms){
  const raw=(ms-stamp)/1000,dt=Math.min(.06,raw)
  stamp=ms
  const speed=active?move(dt):0
  const elevation=surface()
  if(active)stepVertical(elevation,dt)
  const groundSpeed=airHeight===null?speed:0
  audio?.(active,Math.min(groundSpeed,5.4),groundSpeed>.1&&nearRoad(),dusk,dt)
  const sway=Math.min(1,groundSpeed*.45)
  const eyeHeight=(airHeight??elevation)+1.68+.021*sway*sin(steps*2)
  camera.position.set(x,eyeHeight,z)
  camera.rotation.set(pitch+.0023*sway*cos(steps*2),yaw,.0035*sway*sin(steps),'YXZ')
  season?.update(x,z,ms*.001,dusk)
  data.catsLOD?.(x,z)
  additions?.update(x,z,ms);town.update(x,z);animate?.(ms*.001,dusk,x,z);treeTick(x,z,ms*.001);lightWindows.update?.(x,z)
  if(Math.abs(x-shadowX)>9||Math.abs(z-shadowZ)>9){
    shadowX=x;shadowZ=z;sun.target.position.set(x,elevation,z)
    sun.position.set(x-78,elevation+(dusk?38:91),z+65)
    renderer.shadowMap.needsUpdate=true
  }
  nav.tick(x,z,yaw,active,ms)
  const pose=[x,eyeHeight,z,yaw,pitch,quality,dusk,autoScale,innerWidth,innerHeight].join()
  if(active||lastPose!==pose||ms-still>550){
    lastPose=pose;still=ms
    reflect(camera,dusk,town.poles,quality)
    renderer.render(scene,camera)
    if(active){
      count++;elapsed+=raw
      if(elapsed>1.3){
        shownFPS=Math.round(count/elapsed)
        const altitude=data.height?.reference==null?'':'  ·  ≈ '+Math.round(elevation+data.height.reference)+' м над ур. моря'
        $('fps').textContent=shownFPS+' FPS  ·  '+view.width+'×'+view.height+'  ·  '+Math.round(x)+', '+Math.round(z)+' м'+altitude
        if(quality===2&&count>=4){
          let next=T.MathUtils.clamp(autoScale+(shownFPS<27?-.08:shownFPS>46?.04:0),.72,1)
          if(next!==autoScale){autoScale=next;resize()}
        }
        count=elapsed=0
      }
    }
  }
  requestAnimationFrame(frame)
}
loading.onProgress=(_,total,n)=>$('status').textContent='Загружаем город   ·   '+Math.round(total/n*100)+' %'
loading.onError=url=>console.error('Не загружено',url)
loading.onLoad=async()=>{

  const params=new URLSearchParams(location.hash.slice(1))
  jump(+params.get('view')||0)
  if(params.has('x')&&params.has('z')){
    const X=+params.get('x'),Z=+params.get('z')
    if(Number.isFinite(X)&&Number.isFinite(Z)&&perimeter.margin(X,Z)>0)
      visit(data.buildings.find(b=>b.id===params.get('id'))||(params.has('nx')?{x:X,z:Z,shop:true,front:[+params.get('nx'),+params.get('nz')]}:{x:X,z:Z,ground:true}))
  }
  const resume=restore()
  if(!resume&&params.get('winter')==='1')setSeason(true)
  lighting();resize();placesMenu();modes();frame(performance.now())
  ready=true;go.disabled=false;$('mapbtn').disabled=false
  if(resume){active=true;menu.hidden=true;notice(touch?'Город обновлён':'Город обновлён · щёлкни для обзора мышью')}
}
