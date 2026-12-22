import {gap} from 'geometry'
import {landscape} from 'height'
// Derive the map from the same metres and sample grid as the walk.
function reliefLayer(grid){
  const {step,reference,values:v,x,z}=grid
  const shade=document.createElement('canvas'),g=shade.getContext('2d')
  const w=shade.width=v[0].length-1,h=shade.height=v.length-1
  const raster=g.createImageData(w,h),lines=new Map()
  const ramp=[[0,41,73,109],[.35,47,111,125],[.6,92,139,112],[.84,195,169,102],[1,202,133,81]]
  const min=grid.low??Math.min(...v.map(row=>Math.min(...row))),max=grid.high??Math.max(...v.map(row=>Math.max(...row)))
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){
    const a=v[j][i],b=v[j][i+1],c=v[j+1][i+1],d=v[j+1][i]
    const t=Math.max(0,Math.min(1,((a+b+c+d)/4-min)/(max-min||1)))
    let k=1
    while(k<ramp.length-1&&t>ramp[k][0])k++
    const low=ramp[k-1],hi=ramp[k],f=(t-low[0])/(hi[0]-low[0])
    const lit=Math.min(1.15,Math.max(.63,.9+(c-a)*1.3/step))
    const edge=Math.min(1,i/24,j/24,(w-1-i)/24,(h-1-j)/24)
    for(let n=0;n<3;n++)raster.data[(j*w+i)*4+n]=(low[n+1]*(1-f)+hi[n+1]*f)*lit
    raster.data[(j*w+i)*4+3]=255*edge
    const q=[a,b,c,d],X=x+i*step,Z=z+j*step
    for(let l=Math.ceil((Math.min(a,b,c,d)+reference)/5)*5;l<=Math.max(a,b,c,d)+reference;l+=5){
      if(!lines.has(l))lines.set(l,{path:new Path2D(),anchors:[]})
      const {path,anchors}=lines.get(l),hits=[]
      for(let m=0;m<4;m++){
        const u=q[m],r=q[(m+1)%4],y=l-reference
        if((u<y)===(r<y))continue
        const s=(y-u)/(r-u)
        hits.push([X+step*[s,1,1-s,0][m],Z+step*[0,s,1,1-s][m]])
      }
      if(hits.length===4&&((a+b+c+d)/4+reference>l)===(a+reference>l))hits.push(hits.shift())
      for(let m=1;m<hits.length;m+=2){
        path.moveTo(...hits[m-1]);path.lineTo(...hits[m]);anchors.push(hits[m])
      }
    }
  }
  g.putImageData(raster,0,0)
  return {shade,lines}
}
// North is -Z. World positions and navigation distances are in metres.
export function navigation(T,data,camera,visit,margin,review=false){
  const $=s=>document.getElementById(s)
  const map=$('plan'),mini=$('mini'),sheet=$('atlas'),hud=$('hud'),search=$('search'),list=$('results')
  const {hypot,cos,sin,abs,min,max}=Math
  const clamp=(n,a,b)=>max(a,min(b,n))
  const blocks=data.buildings
  const grid=data.height,topo=grid?.reference!=null,level=landscape(data)
  const alt=(a,b)=>topo?' · ≈ '+Math.round(level(a,b)+grid.reference)+' м':''
  let showRelief=false,layer
  if(topo){
    $('relief').hidden=false
    $('credit').textContent+=' · GEDTM30 v1.2 · OpenGeoHub · CC BY 4.0'
    if(data.canopy)$('credit').textContent+=' · CHMv2 © Meta & WRI'
    $('relief').onclick=()=>{
      showRelief=!showRelief
      $('relief').setAttribute('aria-pressed',String(showRelief))
      $('cursor').hidden=true
      if(showRelief)layer??=reliefLayer(grid)
      hint();fullDraw()
    }
  }
  const landmarks=[...data.views,...data.places].map(([label,sub,x,z],i)=>({
    label,x,z,sub:i<Math.min(10,data.views.length)?((i+1)%10)+'  ·  '+sub:sub,poi:true,index:i<data.views.length?i:undefined
  }))
  const homes=blocks.filter(b=>b.street&&b.num&&margin(b.x,b.z)>0)
  const stores=blocks.filter(b=>b.shop&&(!b.individual||b.business)).map(b=>{
    const [[a,c],[u,v],n]=b.shop,d=hypot(a-u,c-v)
    return {label:b.business?.name||['Пекарня','Книги','Цветы','Кофе'][n],sub:b.street+', '+b.num+(b.business?'':' · условная витрина'),poi:true,shop:true,
      x:(a+u)/2,z:(c+v)/2,front:[(c-v)/d,(u-a)/d]}
  }).filter(b=>margin(b.x+b.front[0]*9,b.z+b.front[1]*9)>0)
  const stops=data.stops.filter(s=>margin(s[1],s[2])>0).map(([name,x,z,a,tram])=>({label:'Остановка «'+name+'»',sub:tram?'Трамвай':'Автобус',x,z,poi:true,front:[-sin(a),cos(a)]}))
  landmarks.push(...stops,...stores)
  for(const b of homes){
    b.sub=b.label||('Здание · этажей '+b.levels)
    b.label=b.street+', '+b.num
  }
  const places=[...landmarks,...homes.filter(b=>!b.individual).sort((a,b)=>a.label.localeCompare(b.label,'ru',{numeric:true}))]
  const segments=[]
  for(const [name,w,pts] of [...data.roads,...data.paths]){
    if(!name)continue
    for(let i=1;i<pts.length;i++){
      const [x,z]=pts[i-1],u=pts[i][0]-x,v=pts[i][1]-z
      segments.push({name,x,z,u,v,len:u*u+v*v})
    }
  }
  let x=data.views[0][4],z=data.views[0][5],yaw=0,cx=0,cz=0,zoom=1,selected=null,drag=null,mode=0,last='',lastHud=0
  const coords=(x,z)=>[(data.origin[0]-z/111330).toFixed(6),(data.origin[1]+x/(111320*cos(data.origin[0]*Math.PI/180))).toFixed(6)]
  const dist=b=>hypot(b.x-x,b.z-z)
  const addr=b=>b.street+', '+b.num
  function nearest(){
    let best=Infinity,street=''
    for(const s of segments){
      const k=clamp(((x-s.x)*s.u+(z-s.z)*s.v)/(s.len||1),0,1)
      const d=hypot(x-s.x-s.u*k,z-s.z-s.v*k)
      if(d<best){best=d;street=s.name}
    }
    let house,range=Infinity
    for(const b of homes){
      const d=Math.max(0,gap(b,x,z))
      if(d<range){range=d;house=b}
    }
    if(best>18&&house)street='Двор · '+house.street
    for(const [name,a,b,r] of data.zones)if(hypot(x-a,z-b)<r){street=name;break}
    street||=data.title
    const text=street.charAt(0).toUpperCase()+street.slice(1)
    $('location').textContent=text
    $('nearby').textContent=house?'Рядом   '+addr(house)+'   ·   '+Math.round(range)+' м':''
    $('status').textContent=text+'   ·   '+(document.body.dataset.time||'')
    return house
  }
  const [mx,mz,mw,mh]=data.extent
  const streetText=[]
  for(const s of [...segments].sort((a,b)=>b.len-a.len)){
    if(s.len<35**2||margin(s.x+s.u/2,s.z+s.v/2)<-8||streetText.some(p=>p[0]===s.name))continue
    let a=Math.atan2(s.v,s.u)
    if(abs(a)>Math.PI/2)a+=Math.PI
    streetText.push([s.name,s.x+s.u/2,s.z+s.v/2,a])
  }
  const path=new Path2D()
  path.moveTo(0,-11);path.lineTo(8.5,9);path.lineTo(0,5);path.lineTo(-8.5,9);path.closePath()
  function draw(canvas,centerX,centerZ,scale,full){
    const W=canvas.clientWidth,H=canvas.clientHeight,pr=Math.min(devicePixelRatio*1.35,2)
    if(!W||!H)return
    if(canvas.width!==Math.round(W*pr)||canvas.height!==Math.round(H*pr)){
      canvas.width=Math.round(W*pr);canvas.height=Math.round(H*pr)
    }
    const ctx=canvas.getContext('2d')
    const relief=full&&showRelief
    const X=a=>W/2+(a-centerX)*scale,Z=b=>H/2+(b-centerZ)*scale
    const inside=(a,b,p=0)=>a>=-p&&b>=-p&&a<=W+p&&b<=H+p
    const circle=(a,b,r,col)=>{ctx.beginPath();ctx.arc(a,b,r,0,Math.PI*2);ctx.fillStyle=col;ctx.fill()}
    const label=(txt,a,b,color,size,angle=0)=>{
      ctx.save();ctx.translate(a,b);ctx.rotate(angle);ctx.font='600 '+size+'px "Segoe UI"'
      ctx.strokeStyle='#142328';ctx.lineWidth=3.5;ctx.strokeText(txt,0,0);ctx.fillStyle=color;ctx.fillText(txt,0,0);ctx.restore()
    }
    ctx.setTransform(pr,0,0,pr,0,0);ctx.fillStyle='#19282d';ctx.fillRect(0,0,W,H)
    ctx.lineJoin=ctx.lineCap='round';ctx.textAlign='center';ctx.textBaseline='middle'
    if(relief){
      ctx.drawImage(layer.shade,X(grid.x),Z(grid.z),scale*grid.step*layer.shade.width,scale*grid.step*layer.shade.height)
      ctx.globalAlpha=.38
    }else if(full){
      ctx.strokeStyle='#23343a';ctx.lineWidth=1;ctx.beginPath()
      for(let i=-max(mw,mh);i<=max(mw,mh);i+=50){
        ctx.moveTo(X(i),0);ctx.lineTo(X(i),H);ctx.moveTo(0,Z(i));ctx.lineTo(W,Z(i))
      }
      ctx.stroke()
    }
    function poly(p){for(const [a,b] of p)ctx.lineTo(X(a),Z(b));ctx.closePath()}
    for(const p of data.parks){ctx.beginPath();poly(p);ctx.fillStyle='#2c5046';ctx.fill()}
    if(data.royalField){
      ctx.beginPath();poly(data.royalField);ctx.fillStyle='#5e6359';ctx.fill()
      for(const [x,z,w,h] of [[-770,-394,15,20],[-814,-385,8,12],[-736,-375,4,18]]){
        ctx.fillStyle='#c2aa81';ctx.fillRect(X(x),Z(z),w*scale,h*scale)
      }
    }
    if(data.garden){
      for(const p of data.garden.lakes){ctx.beginPath();poly(p);ctx.fillStyle='#367b98';ctx.fill()}
      for(const p of data.garden.beds){ctx.beginPath();poly(p);ctx.fillStyle='#ae765d';ctx.fill()}
    }
    for(const p of data.cemeteries){ctx.beginPath();poly(p.poly);ctx.fillStyle='#476153';ctx.fill()}
    for(const [a,b,h] of data.sites)if(inside(X(a),Z(b),4))circle(X(a),Z(b),min(10,h*.25*scale),'#274039')
    for(const collection of [data.paths,data.roads])for(const [name,w,pts] of collection){
      ctx.beginPath();for(const [a,b] of pts)ctx.lineTo(X(a),Z(b))
      ctx.lineWidth=max(.75,w*scale);ctx.strokeStyle=collection===data.paths?'#506661':name?'#758489':'#42555b';ctx.stroke()
    }
    for(const b of blocks){
      if(!inside(X(b.x),Z(b.z),scale*135))continue
      ctx.fillStyle=selected===b?'#ffb765':b.custom?'#dca465':b.street?'#c9ccc4':'#77898b'
      ctx.beginPath();poly(b.poly)
      for(const hole of b.holes){ctx.moveTo(X(hole[0][0]),Z(hole[0][1]));poly(hole)}
      ctx.fill('evenodd')
    }
    if(relief){
      ctx.globalAlpha=1
      ctx.save();ctx.translate(X(0),Z(0));ctx.scale(scale,scale)
      for(const [height,{path}] of layer.lines){
        ctx.strokeStyle=height%10?'#faebc498':'#fff4d4e0'
        ctx.lineWidth=(height%10?.85:1.55)/scale;ctx.stroke(path)
      }
      ctx.restore()
    }
    ctx.beginPath()
    for(const [a,b] of data.bounds)ctx.lineTo(X(a),Z(b))
    ctx.closePath();ctx.setLineDash([6,4]);ctx.strokeStyle='#e3a673';ctx.lineWidth=2;ctx.stroke();ctx.setLineDash([])
    ctx.rect(0,0,W,H);ctx.fillStyle='#061118a0';ctx.fill('evenodd')
    const occupied=[]
    function room(a,b,w,h){
      if(a<w/2||b<h/2||a>W-w/2||b>H-h/2||occupied.some(([u,v,r,t])=>abs(a-u)<(w+r)/2&&abs(b-v)<(h+t)/2))return false
      occupied.push([a,b,w,h]);return true
    }
    if(relief)for(const [height,{anchors}] of layer.lines){
      for(let k=0;k<anchors.length;k+=Math.max(3,Math.floor(10/scale))){
        const [u,v]=anchors[k],a=X(u),b=Z(v)
        if(inside(a,b)&&margin(u,v)>0&&room(a,b,116,52))label(height+' м',a,b,'#fff3c9',12)
      }
    }
    for(const [txt,a,b,r] of streetText){
      if(!inside(X(a),Z(b),45))continue
      if(scale>1.23)label(txt,X(a),Z(b),'#c4d2d3',full?12:10,r)
    }
    if(full)for(const l of landmarks){
      if(scale<1.18&&l.index===undefined)continue
      const a=X(l.x),b=Z(l.z)
      if(!inside(a,b))continue
      circle(a,b,4,'#ffb55e')
      if((l.index!==undefined||scale>1.3)&&room(a,b-13,l.label.length*6.6,16))label(l.label,a,b-13,'#ffce87',12)
    }
    if(!relief)for(const b of homes){
      const a=X(b.x),v=Z(b.z)
      if(scale<1.04||!room(a,v,7*b.num.length+4,13))continue
      if(scale<.9&&!full)continue
      ctx.font='bold '+(scale>1.35?12:10)+'px "Segoe UI"';ctx.fillStyle='#10212a'
      ctx.strokeStyle='#f0deba';ctx.lineWidth=2.8;ctx.strokeText(b.num,a,v);ctx.fillText(b.num,a,v)
    }
    if(selected){
      const a=X(selected.x),b=Z(selected.z)
      if(!review){ctx.beginPath();ctx.moveTo(X(x),Z(z));ctx.lineTo(a,b);ctx.setLineDash([5,5]);ctx.strokeStyle='#ffb865';ctx.lineWidth=2;ctx.stroke();ctx.setLineDash([])}
      circle(a,b,7,'#ffb865');circle(a,b,3,'#201f18')
    }
    if(!review){ctx.save();ctx.translate(X(x),Z(z));ctx.rotate(-yaw)
    const fan=ctx.createRadialGradient(0,0,0,0,0,54)
    fan.addColorStop(0,'#36e8d590');fan.addColorStop(1,'#36e8d500')
    ctx.beginPath();ctx.moveTo(0,0);ctx.arc(0,0,54,-2.36,-.78);ctx.fillStyle=fan;ctx.fill()
    ctx.lineWidth=4;ctx.strokeStyle='#0a262a';ctx.stroke(path);ctx.fillStyle='#5dfff0';ctx.fill(path);ctx.restore()}
    label('С',W-17,18,'#d7e5df',12)
    const span=full?(scale>2?25:scale>1?50:100):25
    ctx.strokeStyle='#e2e8e1';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(12,H-15);ctx.lineTo(12+span*scale,H-15);ctx.stroke()
    label(span+' м',12+span*scale/2,H-25,'#e2e8e1',10)
  }
  function fullDraw(){draw(map,cx,cz,zoom,true)}
  function reset(){
    cx=mx;cz=mz;zoom=min(map.clientWidth/(mw-435),map.clientHeight/(mh-420));fullDraw()
  }
  function zoomAt(f,a=0,b=0){
    const was=zoom;zoom=clamp(zoom*f,.14,9);cx+=a*(1/was-1/zoom);cz+=b*(1/was-1/zoom);fullDraw()
  }
  $('plus').onclick=()=>zoomAt(1.45)
  $('minus').onclick=()=>zoomAt(1/1.45)
  $('fit').onclick=reset
  $('locate').onclick=()=>{cx=x;cz=z;zoom=2.6;fullDraw()}
  map.onwheel=e=>{
    e.preventDefault();zoomAt(e.deltaY<0?1.2:1/1.2,e.offsetX-map.clientWidth/2,e.offsetY-map.clientHeight/2)
  }
  map.onpointerdown=e=>{
    if(e.button!==0)return
    map.setPointerCapture(e.pointerId)
    drag={x:e.clientX,z:e.clientY,cx,cz}
  }
  map.onpointermove=e=>{
    if(review||showRelief){
      const a=cx+(e.offsetX-map.clientWidth/2)/zoom,b=cz+(e.offsetY-map.clientHeight/2)/zoom
      $('cursor').hidden=false
      $('cursor').textContent=coords(a,b).join(', ')+alt(a,b)+' · '+(margin(a,b)>0?'внутри':'снаружи')
    }
    if(!drag)return
    cx=clamp(drag.cx-(e.clientX-drag.x)/zoom,mx-mw/2,mx+mw/2)
    cz=clamp(drag.cz-(e.clientY-drag.z)/zoom,mz-mh/2,mz+mh/2);fullDraw()
  }
  map.onpointercancel=()=>drag=null
  map.onpointerup=e=>{
    if(!drag)return
    const d=hypot(e.clientX-drag.x,e.clientY-drag.z);drag=null
    if(d>5)return
    const a=cx+(e.offsetX-map.clientWidth/2)/zoom,b=cz+(e.offsetY-map.clientHeight/2)/zoom
    let best,score=.1
    for(const place of [...landmarks,...homes]){
      const dx=a-place.x,dz=b-place.z
      const v=place.poi?hypot(dx,dz)-7/zoom:max(0,gap(place,a,b))
      if(v<score){score=v;best=place}
    }
    const dest=best||{label:'Отметка на карте',x:a,z:b,sub:'Выбранная точка',ground:true}
    if(margin(a,b)<0){
      $('maphint').textContent='За границей прогулки. Выбери точку ближе к центру';return
    }
    if(e.shiftKey||review)choose(dest,false)
    else{visit(dest);choose(null);close()}
  }
  function choose(b,focus=true){
    selected=b
    if(b&&focus){cx=b.x;cz=b.z;zoom=max(zoom,2.1)}
    $('choice').hidden=!b
    if(b){
      $('picked').textContent=b.label
      $('distance').textContent=b.sub+(review?'':' · '+Math.round(dist(b))+' м')
      const [lat,lon]=coords(b.x,b.z)
      $('coordinates').textContent=lat+', '+lon+alt(b.x,b.z)
      $('compare').href='https://yandex.ru/maps/?ll='+lon+'%2C'+lat+'&z=18&pt='+lon+','+lat+',pm2rdm'
    }
    fullDraw()
  }
  $('clear').onclick=()=>choose(null)
  $('travel').onclick=()=>{if(selected){visit(selected);if(!review){choose(null);close()}}}
  $('follow').onclick=()=>close()
  const norm=t=>t.toLowerCase().replaceAll('ё','е').replace(/улица|ул\.|[,«»№#]/g,'')
    .replace(/(\d)\s*[aа](?![а-яa-z])/g,'$1а').replace(/красное и белое/g,'красное белое')
    .replace(/[-–&\s]+/g,' ').trim()
  function refresh(){
    const q=norm(search.value).replace('блонья','блонье')
    const filtered=places.filter(b=>norm(b.label+' '+b.sub+' '+(b.alias||'')).includes(q))
    if(q)filtered.sort((a,b)=>Number(norm(b.label)===q)-Number(norm(a.label)===q))
    list.replaceChildren()
    for(const b of filtered){
      const btn=document.createElement('button')
      btn.textContent=b.label
      const sub=document.createElement('span')
      sub.textContent=b.sub;btn.appendChild(sub)
      btn.onclick=()=>choose(b)
      list.appendChild(btn)
    }
    if(!filtered.length)list.textContent='Такого адреса на карте нет'
  }
  search.oninput=refresh
  search.onkeydown=e=>{
    if(e.code==='Enter'){e.preventDefault();list.querySelector('button')?.click();search.blur()}
  }
  let close,previous
  function hint(){
    $('maphint').textContent=showRelief?'Высота над уровнем моря · Горизонтали через 5 м':review?'Выберите точку · Пунктир — граница прогулки':'Клик — перейти · Shift + клик — отметка · Колесо — масштаб'
  }
  function open(onclose){
    close=onclose;sheet.hidden=false;hud.hidden=true;drag=null
    hint();$('cursor').hidden=true
    $('close').onclick=close;search.value='';refresh();reset()
    if(selected)choose(selected)
  }
  const marks=[]
  for(let i=0;i<5;i++){
    const el=document.createElement('div')
    el.className='tag';el.hidden=true;hud.append(el);marks.push(el)
  }
  const proj=review?null:new T.Vector3()
  const closeUps=new Map(data.closeUps||[])
  function tags(){
    camera.updateMatrixWorld()
    const avail=[]
    for(const b of [...landmarks,...homes]){
      if(b.viewIndex!==undefined)continue
      if(dist(b)>105)continue
      const tx=b.x,tz=b.z,d=dist(b)
      if(d<3||d>(b.poi?96:62))continue
      if(d<(closeUps.get(b.index)||0))continue
      proj.set(tx,level(tx,tz)+(b.poi?4.6:min(6,b.levels*2.7)),tz).project(camera)
      if(proj.z<0||proj.z>1||abs(proj.x)>.85||proj.y>.74||proj.y<-.48)continue
      const a=innerWidth*(.5+proj.x*.5),v=innerHeight*(.5-proj.y*.5)
      const blocked=blocks.some(o=>{
        if(o===b||abs(o.x-x)>d+90||abs(o.z-z)>d+90||gap(o,tx,tz)<1)return false
        for(let l=4;l<d-3;l+=5)if(gap(o,x+(tx-x)*l/d,z+(tz-z)*l/d)<0)return true
        return false
      })
      if(!blocked)avail.push({a,v,b,d,score:d+(b.poi?-12:0)})
    }
    const used=[]
    for(const {a,v,b,d} of avail.sort((i,j)=>i.score-j.score)){
      if(used.length>=marks.length||used.some(([q,t])=>abs(a-q)<193&&abs(v-t)<65))continue
      const el=marks[used.length]
      el.hidden=false;el.classList.toggle('land',!!b.poi)
      el.textContent=b.label+'   ·   '+Math.round(d)+' м'
      el.style.transform='translate('+a+'px,'+v+'px) translate(-50%,-100%)'
      used.push([a,v])
    }
    for(let i=used.length;i<marks.length;i++)marks[i].hidden=true
  }
  function tick(px,pz,angle,active,ms){
    x=px;z=pz;yaw=angle
    if(!sheet.hidden)return
    hud.hidden=!active||mode===2
    const id=[x.toFixed(2),z.toFixed(2),camera.position.y.toFixed(2),yaw.toFixed(3),camera.rotation.x.toFixed(3),active,mode,innerWidth,innerHeight,selected?.label,document.body.dataset.time].join()
    if(id===last||ms-lastHud<60&&last)return
    last=id;lastHud=ms
    if(!active||!previous||hypot(previous.x-x,previous.z-z)>.75||previous.time!==document.body.dataset.time){
      nearest();previous={x,z,time:document.body.dataset.time}
    }
    if(hud.hidden)return
    draw(mini,x,z,1.44,false)
    $('limit').hidden=margin(x,z)>2.8
    if(mode===0)tags()
    else for(const m of marks)m.hidden=true
    $('target').hidden=!selected
    if(selected){
      $('waypoint').textContent=selected.label+' · '+Math.round(dist(selected))+' м'
      $('bearing').style.transform='rotate('+(Math.atan2(selected.x-x,z-selected.z)+yaw)+'rad)'
    }
  }
  window.addEventListener('resize',()=>{if(!sheet.hidden)fullDraw()})
  return {open,tick,cycle(){mode=(mode+1)%3;return ['Карта и адреса','Только мини-карта','Интерфейс скрыт'][mode]},clear(){selected=null;last=''}}
}
