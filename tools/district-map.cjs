// Run after node build.cjs smolensk. Read the game's final map, including build-time adjustments.
const fs = require('node:fs')
const assert = require('node:assert/strict')
process.chdir(require('node:path').join(__dirname, '..'))
const read = file => fs.readFileSync(file, 'utf8')
if (!fs.existsSync('smolensk-map.html') || !fs.existsSync('live.json'))
  throw Error('Run node build.cjs smolensk first')
const match = read('smolensk-map.html').match(/^const data=(\{.*\})\r?$/m)
assert(match, 'Expected one line of JSON in the built map')
const city = JSON.parse(match[1])
const {release} = JSON.parse(read('live.json'))
const samples = JSON.parse(read('docs/detail-samples.json'))
if(samples.release!==release)throw Error('Refresh geometry samples with python tools/detail-scan.py')
const step = 200
const signed = i => (i < 0 ? '-' : '+') + String(Math.abs(i)).padStart(2, '0')
const key = (i,j) => 'X'+signed(i)+'Z'+signed(j)
const bounds = city.bounds
const range = (axis,fn) => fn(...bounds.map(p => p[axis]))
const [left,top,right,bottom] = [range(0,Math.min),range(1,Math.min),range(0,Math.max),range(1,Math.max)]
const box = [left-50,top-50,right-left+100,bottom-top+100].map(Math.round)

// Clip the city outline to a cell. Oppositely traversed edges cancel in the
// shoelace sum even when a concave outline produces disconnected fragments.
function clip(points,axis,n,sign) {
  let a = points.at(-1), out = []
  for (const b of points) {
    const inside = p => sign*(p[axis]-n) >= 0
    if (inside(a) !== inside(b)) {
      const t = (n-a[axis])/(b[axis]-a[axis])
      out.push(a.map((x,k) => x+t*(b[k]-x)))
    }
    if (inside(b)) out.push(b)
    a=b
  }
  return out
}
function area(poly) {
  return Math.abs(poly.reduce((sum,[x,z],i) => {
    const [u,v]=poly[(i+1)%poly.length]
    return sum+x*v-z*u
  },0)/2)
}
function inside(x,z) {
  let hit=false, a=bounds.at(-1)
  for(const b of bounds) {
    if((a[1]>z)!==(b[1]>z) && x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0]) hit=!hit
    a=b
  }
  return hit
}
const sectors = {}
let sum=0
for(let j=Math.floor(top/step);j<Math.ceil(bottom/step);j++) {
  for(let i=Math.floor(left/step);i<Math.ceil(right/step);i++) {
    const x=i*step,z=j*step
    let poly=clip(clip(bounds,0,x,1),0,x+step,-1)
    poly=clip(clip(poly,1,z,1),1,z+step,-1)
    const size=area(poly)
    if(size<1e-6) continue
    sum+=size
    sectors[key(i,j)]={x,z,area:Math.round(size),buildings:0,addresses:[],names:[],views:[],local:[],custom:0,shops:0,lamps:0,benches:0}
  }
}
assert(Math.abs(sum-area(bounds))<.01,'Grid coverage mismatch')
function cell(x,z) {
  if(!inside(x,z))return
  const s=sectors[key(Math.floor(x/step),Math.floor(z/step))]
  assert(s, 'Point missing from grid')
  return s
}
const append = (a,v) => {if(v && !a.includes(v))a.push(v)}
// Count each occupied 10 m square once, even for elaborate geometry.
function mark(s,x,z) {
  const pos=[Math.floor(x/10)*10,Math.floor(z/10)*10]
  if(!s.local.some(([a,b])=>a===pos[0]&&b===pos[1]))s.local.push(pos)
}
for(const [i,j,n] of samples.cells){
  assert(Number.isInteger(i)&&Number.isInteger(j)&&Number.isInteger(n)&&n>0)
  const x=i*10+5,z=j*10+5,s=cell(x,z)
  if(s && n>=3)mark(s,x,z)
}
for(const type of ['lamps','benches'])for(const [x,z] of city[type]){
  const s=cell(x,z)
  if(s)s[type]++
}
for(const b of city.buildings) {
  const s=cell(b.x,b.z)
  if(!s)continue
  s.buildings++
  if(b.custom)s.custom++
  if(b.shop||b.business)s.shops++
  if(b.custom||b.shop||b.business)mark(s,b.x,b.z)
  if(b.street && b.num) append(s.addresses,b.street+', '+b.num)
  append(s.names,b.label)
}
for(const [name,x,z] of city.zones) {
  const s=cell(x,z)
  if(s)append(s.names,name)
}
for(const [name,,x,z] of city.places) {
  const s=cell(x,z)
  if(s)append(s.names,name)
}
city.views.forEach(([title,, , ,x,z],id)=>{
  const s=cell(x,z)
  assert(s, 'View outside playable area: '+id)
  s.views.push([id,title,Math.round(x),Math.round(z)])
})
const palette={base:'#d6d8d1',spot:'#edc37f',medium:'#97cfbc',high:'#369482'}
const labels={base:'Базовая',spot:'Точечная',medium:'Средняя',high:'Высокая'}
const titles={'X-04Z-02':'Массовое поле','X-09Z-01':'Кольцо на Багратиона','X-01Z+01':'Дзержинского и Гагарина'}
for(const [id,s] of Object.entries(sectors)) {
  // A thin sliver at the fence should not earn a high score from a single prop.
  const share=s.local.length/Math.max(100,s.area/100)
  s.level=share>=.10?'high':share>=.04?'medium':s.local.length?'spot':'base'
  s.title=titles[id]||s.views[0]?.[1]||s.names[0]||s.addresses[0]||id
}
const path = p => 'M'+p.map(([x,z])=>Math.round(x)+','+Math.round(z)).join(' ')
const ring = p => path(p)+'Z'
const shapes={
  bounds:ring(bounds),
  parks:city.parks.map(ring).join(''),
  lakes:(city.garden?.lakes||[]).map(ring).join(''),
  roads:city.roads.map(r=>path(r[2])).join(''),
  paths:city.paths.map(r=>path(r[2])).join(''),
  houses:city.buildings.map(b=>[b.poly,...(b.holes||[])].map(ring).join('')).join('')
}
const data={release,step,box,palette,labels,sectors,shapes}
function output(file,body) {
  if(process.argv.includes('--check')) {
    if(!fs.existsSync(file)||read(file)!==body)throw Error('Refresh '+file+' with node tools/district-map.cjs')
  } else fs.writeFileSync(file,body)
}
output('docs/district-data.js','// Generated by tools/district-map.cjs. Map data © OpenStreetMap contributors, ODbL 1.0.\nconst atlas = '+JSON.stringify(data).replaceAll('<','\\u003c')+'\n')

// GitHub renders an SVG preview but does not run the interactive HTML.
const tiles=Object.values(sectors).map(s=>'<rect x="'+s.x+'" y="'+s.z+'" width="200" height="200" fill="'+palette[s.level]+'"/>').join('')
const pins=Object.values(sectors).flatMap(s=>s.views.map(([,,x,z])=>'<circle cx="'+x+'" cy="'+z+'" r="7"/>')).join('')
const [x,y,w,h]=box
output('docs/district-preview.svg',`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${x} ${y-64} ${w} ${h+148}" font-family="sans-serif">
<title>Смоленск · Карта детализации · 200 м</title>
<rect x="${x}" y="${y-64}" width="${w}" height="${h+148}" fill="#f7f6f0"/>
<text x="${x+40}" y="${y+28}" font-size="46" fill="#163f39">Смоленск   /   Детализация   ·   ${step} × ${step} м</text>
<clipPath id="city"><path d="${shapes.bounds}"/></clipPath>
<g clip-path="url(#city)"><g stroke="#fff" stroke-width="4">${tiles}</g>
<path d="${shapes.roads}" fill="none" stroke="#fff" stroke-width="6"/>
<path d="${shapes.houses}" fill="#344c49" opacity=".38" fill-rule="evenodd"/>
<path d="${shapes.lakes}" fill="#85bac9"/><g fill="#153f39" stroke="white" stroke-width="2">${pins}</g></g>
<path d="${shapes.bounds}" stroke="#345850" stroke-width="3" fill="none"/>
<g transform="translate(${x+36} ${y+h+26})" font-size="32" fill="#274941">
${Object.entries(palette).map(([k,color],i)=>'<rect x="'+(i*333)+'" y="-26" width="30" height="30" fill="'+color+'"/><text x="'+(i*333+40)+'">'+labels[k]+'</text>').join('')}
<text x="${w-76}" text-anchor="end">© OpenStreetMap contributors · ODbL</text></g></svg>\n`)
console.log({release,sectors:Object.keys(sectors).length,area:Math.round(sum),buildings:Object.values(sectors).reduce((n,s)=>n+s.buildings,0),views:city.views.length,levels:Object.fromEntries(Object.keys(labels).map(k=>[k,Object.values(sectors).filter(s=>s.level===k).length]))})
