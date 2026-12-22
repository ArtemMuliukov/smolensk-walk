"""Optional maintainer tool. Sample location-specific geometry in a temporary copy of the game."""
from pathlib import Path
import json
import os
import tempfile

from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
html = (root / "smolensk.html").read_bytes()


def insert(before, code):
    global html
    token = before.encode()
    if html.count(token) != 1:
        raise RuntimeError(f"Check scene hook: {before}")
    html = html.replace(token, code.encode() + b"\n" + token)


# Count distinct horizontal positions, not triangles or stacked parts.
# General-purpose buildings, trees, roads and furniture stay outside this pass.
insert("const animate=decorate(", """
const hits=new Map()
function sample(x,z) {
  if(!Number.isFinite(x+z)) return
  const k=[Math.floor(x/10),Math.floor(z/10)].join()
  if(!hits.has(k))hits.set(k,new Set())
  hits.get(k).add(Math.round(x*4)+','+Math.round(z*4))
}
function record(kit) {
  return Object.fromEntries(Object.entries(kit).map(([name,fn])=>[name,(...args)=>{
    if(name==='beam'){
      const [a,b]=args
      sample((a[0]+b[0])/2,(a[2]+b[2])/2)
    }else{
      const k=name==='part'?1:0
      sample(args[k],args[k+2])
    }
    return fn(...args)
  }]))
}
function meshes(group,start=0) {
  group.updateMatrixWorld(true)
  const point=new T.Vector3(), matrix=new T.Matrix4()
  for(const node of group.children.slice(start))node.traverse(o=>{
    if(!o.isMesh||!o.geometry?.attributes.position)return
    if(!o.geometry.boundingBox)o.geometry.computeBoundingBox()
    const center=o.geometry.boundingBox.getCenter(new T.Vector3())
    for(let i=0;i<(o.isInstancedMesh?o.count:1);i++){
      point.copy(center)
      if(o.isInstancedMesh){o.getMatrixAt(i,matrix);point.applyMatrix4(matrix)}
      point.applyMatrix4(o.matrixWorld)
      sample(point.x,point.z)
    }
  })
}
const originalKit=town.kit
town.kit=record(originalKit)
const firstChild=scene.children.length
""")
insert("furniture(T,scene,data,town.kit", """
town.kit=originalKit
meshes(scene,firstChild)
""")
insert("for(const [name,module] of parts)", "batch.kit=record(batch.kit)")
insert("batch.finish()", "meshes(next)")
insert("function setSeason(on)", """
window.detailScan={
  release:window.city.release,
  cells:[...hits].map(([key,v])=>[...key.split(',').map(Number),v.size])
    .sort((a,b)=>a[1]-b[1]||a[0]-b[0])
}
""")

with tempfile.TemporaryDirectory() as temp, sync_playwright() as pw:
    path = Path(temp) / "scene.html"
    path.write_bytes(html)
    del html
    browser = pw.chromium.launch(channel=os.getenv("BROWSER_CHANNEL") or None,
                                 args=["--enable-unsafe-swiftshader"])
    page = browser.new_page(viewport={"width": 640, "height": 400})
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)[:200]))
    page.goto(path.as_uri(), timeout=120000)
    if errors:
        raise RuntimeError(errors)
    result = page.evaluate("window.detailScan")
    browser.close()

if not result or not result["cells"] or result["release"] != json.loads((root / "live.json").read_text("utf8"))["release"]:
    raise RuntimeError("Rebuild the game before sampling")
out = root / "docs" / "detail-samples.json"
out.write_bytes((json.dumps(result, separators=(",", ":")) + "\n").encode())
print(result["release"], len(result["cells"]), "occupied 10 m cells before boundary clipping")
