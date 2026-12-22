const fs=require('node:fs'),path=require('node:path')
process.chdir(__dirname)
const slug='smolensk'
if(process.argv.slice(2).some(a=>a!=='smolensk'&&a!=='--public'))throw Error('Usage: node build.cjs [smolensk] [--public]')
const folder='locations/'+slug
const read=f=>fs.readFileSync(f,'utf8')
const data=JSON.parse(read(folder+'/district.json')),resources={},imports={}
const config=JSON.parse(read(folder+'/city.json'))
const publishing=process.argv.includes('--public')
const out=publishing?'work/publish/CityWalk/':''
if(publishing)fs.mkdirSync(out,{recursive:true})
// The surveyed outline of No.35 contains the whole adjoining No.37.
// Share one party wall across the minimap, collision and both meshes.
if(slug==='smolensk'){
  // Keep the entrances clear of inferred tree trunks and use the streetlight models.
  data.sites=data.sites.filter(([x,z])=>![[19.96,-80.84],[25.47,-80.15],[44.11,-281.56]].some(([u,v])=>Math.hypot(u-x,v-z)<.15))
  data.lamps=data.lamps.filter(([x,z])=>![[-17.91,-74.54],[46.09,-75.03],[125.84,-75.64]].some(([u,v])=>Math.hypot(u-x,v-z)<.15))
  // Keep the planted approach and the cleared ride pads in both map and walk.
  if(data.garden){
    data.sites=data.sites.filter(([x,z])=>!(
      Math.hypot(x+626,z+200)<7 || Math.hypot(x+591,z+224)<6 ||
      Math.abs(x+647)<12&&Math.abs(z+218)<8 ||
      Math.abs(x+587)<9&&Math.abs(z+172)<14 || Math.hypot(x+605,z+174)<8))
    for(const side of [-1,1])for(const x of [-551.5,-547,-542])
      data.benches.push([x,-278.5+side*5.45,side>0?Math.PI:0])
  }
  const house=data.buildings.find(b=>b.id==='1600024')
  const shop=data.buildings.find(b=>b.id==='444577124')
  if(house?.poly.length===16&&shop?.poly.length===6&&
      [0,1,2,14,15].every((i,j)=>String(house.poly[i])===String(shop.poly[[4,5,0,2,3][j]]))){
    house.poly=[shop.poly[1],...house.poly.slice(4,15)]
    house.shop=[house.poly[1],house.poly[0],2]
  }
}
data.obstacles=fs.existsSync(folder+'/obstacles.json')?JSON.parse(read(folder+'/obstacles.json')):[]
if(fs.existsSync(folder+'/height.json'))data.height=JSON.parse(read(folder+'/height.json'))
if(slug==='smolensk'&&data.height)require('./locations/smolensk/relief.cjs')(data)
if(data.garden){
  const patch=JSON.parse(read(folder+'/parkHeights.json')),g=data.height
  if(g.step!==2)throw Error('Garden requires two metre relief')
  const x=(patch.x-g.x)/2,z=(patch.z-g.z)/2
  patch.values.forEach((row,i)=>g.values[z+i].splice(x,row.length,...row))
  if(slug==='smolensk')require('./locations/smolensk/westGarden.cjs')(data)
}
const season=fs.existsSync(folder+'/christmas.js')
let tour
if(fs.existsSync(folder+'/tour.json')){
  const {street,parks,landmarks=[],ten=[],sights=[],neighbourhoods={}}=JSON.parse(read(folder+'/tour.json'))
  tour={start:data.views.length,street:street.length,parks:parks.length,landmarks:landmarks.length,ten:ten.length,sights:sights.length}
  landmarks.push(...ten,...sights)
  tour.groups=[]
  for(const [name,views] of Object.entries(neighbourhoods)){
    tour.groups.push([name,tour.start+street.length+parks.length+landmarks.length,views.length])
    landmarks.push(...views)
  }
  data.views.push(...street,...parks,...landmarks)
  for(const b of data.buildings){
    const j=parks.findIndex(v=>v[1]===b.street+', '+b.num)
    if(j>=0){b.individual=true;b.viewIndex=tour.start+tour.street+j}
  }
  data.closeUps=landmarks.map((view,i)=>[tour.start+tour.street+tour.parks+i,view[9]||26]).concat(parks.map((v,i)=>[tour.start+tour.street+i,v[9]||0]))
  for(const b of data.buildings){
    const index=landmarks.findIndex(v=>v[1]===b.street+', '+b.num||
      (b.num&&v[0]===b.street.replace(' улица','').replace('улица ','')+', '+b.num))
    if(index>=0){b.individual=true;b.viewIndex=tour.start+tour.street+tour.parks+index}
  }
  for(const b of data.buildings)if(street.some(([title])=>title===b.street.replace(' улица','')+', '+b.num))b.individual=true
}
const safe=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
for(const [dir,prefix] of [['engine',''],[folder,'location/']]){
  for(const name of fs.readdirSync(dir).sort()){
    if(name.endsWith('.js')&&name!=='walk.js')
      imports[prefix+name.slice(0,-3)]='data:text/javascript;base64,'+fs.readFileSync(dir+'/'+name).toString('base64')
  }
}
for(const dir of ['assets',folder]){
  for(const name of fs.readdirSync(dir).sort()){
    if(!/\.(jpg|png|webp)$/.test(name))continue
    const type=path.extname(name).slice(1).replace('jpg','jpeg')
    resources[name]='data:image/'+type+';base64,'+fs.readFileSync(dir+'/'+name).toString('base64')
  }
}
const hash=s=>require('node:crypto').createHash('sha256').update(s).digest('hex').slice(0,16)
const layers={},modules={}
for(const key of ['mapped','details']){
  const name=folder+'/'+key+'.js'
  if(fs.existsSync(name)){modules[key]=read(name);layers[key]=hash(modules[key])}
}
// A change to tree exclusions requires rebuilding the forest at startup.
const exclusions=modules.mapped?.split('export function mapped(')[0]
const core=hash(JSON.stringify([exclusions,Object.entries(imports).filter(([id])=>!['location/mapped','location/details'].includes(id)),read('engine/walk.js'),read('engine/index.html'),data,Object.keys(resources).map(k=>[k,hash(resources[k])])]))
const release=hash(core+JSON.stringify(layers))
const atomic=(file,raw)=>{fs.writeFileSync(file+'.next',raw);fs.renameSync(file+'.next',file)}
const script='<script type="importmap">'+JSON.stringify({imports})+'</script>\n<script>window.city='+
 JSON.stringify({data,resources,core,release,layers,tour,season}).replaceAll('<','\\u003c')+'</script>\n<script type="module">\n'+read('engine/walk.js')+'\n</script>'
const html=read('engine/index.html').replaceAll('{{title}}',()=>safe(data.title)).replace('{{subtitle}}',()=>safe(data.subtitle))
 .replace('1–{{keys}}',data.views.length>=10?'1–9, 0':data.views.length===1?'1':'1–'+data.views.length).replace('<!-- CITY_BUNDLE -->',()=>script)
atomic(out+slug+'.html',html)
console.log(data.title,publishing?'public':'local',release,fs.statSync(out+slug+'.html').size,'bytes')
const mapScript=`<script type="module">
${read('engine/geometry.js')}
${read('engine/height.js')}
${read('engine/navigation.js').replace("import {gap} from 'geometry'",'').replace("import {landscape} from 'height'",'')}
const data=${JSON.stringify(data).replaceAll('<','\\u003c')}
const $=id=>document.getElementById(id)
const game='${slug}.html'
function visit(b){
  const query=b.index!==undefined?{view:b.index}:{x:b.x,z:b.z,id:b.id||''}
  if(b.front){query.nx=b.front[0];query.nz=b.front[1]}
  location.href=game+'#'+new URLSearchParams(query)
}
$('menu').hidden=true
$('travel').textContent='Открыть в игре →'
$('follow').hidden=true
$('locate').textContent='Старт'
$('close').textContent='Запустить прогулку →'
navigation(null,data,null,visit,(x,z)=>signed(data.bounds,x,z),true).open(()=>location.href=game)
</script>`
fs.writeFileSync(out+slug+'-map.html',read('engine/index.html').replaceAll('{{title}}',()=>safe(data.title)).replace('· Прогулка','· Карта').replace('<!-- CITY_BUNDLE -->',()=>mapScript))
for(const [id,title] of Object.entries(config.links||{})){
  const index=data.views.findIndex(view=>view[0]===title)
  if(index<0||!/^[a-z0-9_-]+$/.test(id))throw Error('Invalid entry point '+id)
  const target=slug+'.html#view='+index
  fs.writeFileSync(out+slug+'-'+id+'.html','<!doctype html><html lang="ru"><meta charset="utf-8"><title>'+safe(title)+'</title><meta http-equiv="refresh" content="0;url='+target+'"><a href="'+target+'">'+safe(title)+'</a></html>')
}
if(slug==='smolensk'&&!publishing)atomic('live.json',JSON.stringify({release,core,layers,modules}))
if(publishing){
  if(slug!=='smolensk')throw Error('Only Smolensk is configured for this host')
  fs.mkdirSync(out+'previews',{recursive:true})
  const files=['smolensk.html','smolensk-map.html',...Object.keys(config.links||{}).map(k=>'smolensk-'+k+'.html')]
  for(const name of ['index.html','THREE-LICENSE.txt','previews/smolensk.jpg']){
    fs.copyFileSync(name,out+name);files.push(name)
  }
  const manifest=files.map(n=>'CityWalk/'+n)
  if(!fs.readFileSync(out+slug+'.html').equals(fs.readFileSync(slug+'.html')))throw Error('Public output must match the tested common build')
  atomic('work/publish/files.txt',manifest.join('\n')+'\n')
  console.log('Checked public files:',manifest.length)
}
