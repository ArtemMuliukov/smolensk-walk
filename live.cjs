const http=require('node:http'), fs=require('node:fs'),path=require('node:path')
process.chdir(__dirname)
const address='127.0.0.1:18756'
const open=()=>{if(process.argv.includes('--open'))require('node:child_process').execFile('rundll32.exe',['url.dll,FileProtocolHandler','http://'+address+'/smolensk.html'])}
const files=new Map([['/smolensk.html','smolensk.html'],['/smolensk-map.html','smolensk-map.html'],['/index.html','index.html']])
for(const name of fs.readdirSync('previews'))if(/^[a-z0-9_-]+\.jpg$/.test(name))files.set('/previews/'+name,'previews/'+name)
const app=http.createServer((req,res)=>{
 if(req.headers.host!==address||!['GET','HEAD'].includes(req.method)){res.writeHead(403);res.end();return}
 const route=req.url.split('?')[0]
 res.setHeader('Cache-Control','no-store')
 const layer=route.match(/^\/layer\/(mapped|details)\.js$/)
 if(layer||route==='/revision'){
  res.setHeader('Content-Type','application/json')
  fs.readFile('live.json',(err,raw)=>{
    if(err){res.writeHead(503);res.end();return}
    const {release,core,layers,modules}=JSON.parse(raw)
    if(layer){res.setHeader('Content-Type','text/javascript; charset=utf-8');res.end(modules[layer[1]]||'')}
    else res.end(JSON.stringify({release,core,layers}))
  });return
 }
 const file=files.get(route==='/'?'/smolensk.html':route)
 if(!file){res.writeHead(404);res.end();return}
 fs.open(file,'r',(err,fd)=>{
  if(err){res.writeHead(404);res.end();return}
  const size=fs.fstatSync(fd).size
  res.writeHead(200,{'Content-Type':file.endsWith('.jpg')?'image/jpeg':'text/html; charset=utf-8','Content-Length':size})
  if(req.method==='HEAD'){fs.closeSync(fd);res.end();return}
  const stream=fs.createReadStream(file,{fd})
  res.on('close',()=>stream.destroy())
  stream.on('error',()=>res.destroy()).pipe(res)
 })
})
app.on('error',e=>{if(e.code==='EADDRINUSE')open();else throw e})
app.listen(18756,'127.0.0.1',()=>{console.log('http://'+address+'/smolensk.html');open()})
