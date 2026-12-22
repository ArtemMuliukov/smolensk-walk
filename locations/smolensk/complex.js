// Nakhimovskaya 2, Smolensk. OSM way 238814669 supplies the fine bay outlines.
// Grand Line's photograph shows white ventilated cladding, dark glazed loggias,
// stepped roofs and a tall tower overlooking the lower side of the hill.
// The roof levels and storefront positions are approximate.
export function complex(T,scene,data,tex,obstacles,kit,level){
  const updates=[]
  for(const id of ['238814669','238814783']){
    const b=data.buildings.find(o=>String(o.id)===id)
    if(b)updates.push(buildComplex(T,scene,b,level,id==='238814783',obstacles))
  }
  return (...args)=>updates.forEach(update=>update(...args))
}
function buildComplex(T,scene,b,level,vyaz,obstacles){
  const poly=b.poly.filter((p,i,a)=>i===0||Math.hypot(p[0]-a[i-1][0],p[1]-a[i-1][1])>.015)
  if(Math.hypot(poly[0][0]-poly.at(-1)[0],poly[0][1]-poly.at(-1)[1])<.015)poly.pop()
  Object.assign(b,vyaz?{custom:'vyaz4',h:34,levels:11,roof:'flat'}:{custom:'nakhim',h:32,levels:9,roof:'flat'})
  const base=vyaz?level(-1480,-309)+.35:level(-1474,-188.8)+.22
  const bottom=Math.min(...poly.map(([x,z])=>level(x,z)))-1.4
  const group=new T.Group();scene.add(group)
  const material=(color,more={})=>new T.MeshStandardMaterial({color,roughness:.82,...more})
  const frame=material(vyaz?0x285588:0x50565b),lightFrame=material(vyaz?0x26629b:0xbabbb9),concrete=material(0xa6a5a1)
  const sill=material(0xd0d0cb),dark=material(0x666d6b),roof=material(0x69716c)
  const metal=material(0x5d7878,{roughness:.57,metalness:.2,side:T.DoubleSide})
  const night=material(0xbfa56e,{emissive:0xffca79,emissiveIntensity:0})
  const glazing=(vyaz?[0x567c9a,0x7394a9,0x7d99a6,0x3e5973,0x9caab1]:[0x4a606b,0x657980,0x788589,0x39464d,0x7f8e93]).map(c=>material(c,{roughness:.31,metalness:.24}))
  // Courtyard joinery follows the blue aluminium frames and glazed panels
  // visible in the street photographs. Entrance hardware is an approximation.
  const entryGlass=vyaz?material(0x476475,{roughness:.26,metalness:.2}):null
  const entryBlue=vyaz?material(0x234a6b):null
  const satinSteel=vyaz?material(0xb1b5b4,{roughness:.38,metalness:.5}):null
  const stairTile=vyaz?material(0x8e807a):null
  const curtain=vyaz?material(0xd0c8b7):null
  const vent=vyaz?material(0x444c4d):null
  let seed=5943
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  function tiles(color,joint){
    const cv=document.createElement('canvas');cv.width=256;cv.height=128
    const ctx=cv.getContext('2d');ctx.fillStyle=color;ctx.fillRect(0,0,256,128)
    for(let i=0;i<3200;i++){
      ctx.fillStyle=i%2?'#ffffff1d':'#3e42400a';ctx.fillRect(rand()*256,rand()*128,1+rand()*2,1+rand()*3)
    }
    ctx.fillStyle=joint;ctx.fillRect(0,0,256,1);ctx.fillRect(0,0,1,128)
    ctx.fillStyle='#ffffff44';ctx.fillRect(2,2,254,1);ctx.fillRect(2,2,1,126)
    const map=new T.CanvasTexture(cv);map.colorSpace=T.SRGBColorSpace
    map.wrapS=map.wrapT=T.RepeatWrapping;map.anisotropy=4
    return material(0xffffff,{map,side:T.DoubleSide})
  }
  const cladding=vyaz?tiles('#e9e9e6','#9ea6ab'):tiles('#dededb','#a5aba9')
  const baseStone=vyaz?tiles('#75494a','#594143'):tiles('#929592','#737a78')
  // Accumulate all facade pieces in a small set of instanced materials.
  const boxes=new Map(),tmp=new T.Object3D()
  function box(x,y,z,w,h,d,m,a=0,tilt=0){
    if(w<=0||h<=0||d<=0)return
    if(!boxes.has(m))boxes.set(m,[])
    boxes.get(m).push([x,y,z,w,h,d,a,tilt])
  }
  const shells=new Map()
  function tri(m,a,b,c,uv){
    if(!shells.has(m))shells.set(m,{p:[],uv:[]})
    const batch=shells.get(m);batch.p.push(...a,...b,...c);batch.uv.push(...uv)
  }
  function quad(m,a,b,c,d,w,h){
    tri(m,a,b,c,[0,0,w,0,w,h]);tri(m,a,c,d,[0,0,w,h,0,h])
  }
  function wall(m,a,b,low,high){
    quad(m,[a[0],low,a[1]],[b[0],low,b[1]],[b[0],high,b[1]],[a[0],high,a[1]],Math.hypot(b[0]-a[0],b[1]-a[1])/1.2,(high-low)/.6)
  }
  // Clip the precise cadastral outline into the four height terraces.
  function clip(p,k,v,positive){
    const out=[];const inside=a=>positive?a[k]>=v:a[k]<=v
    for(let i=0;i<p.length;i++){
      const a=p[i],q=p[(i+1)%p.length],u=inside(a),w=inside(q)
      if(u)out.push(a)
      if(u!==w){const t=(v-a[k])/(q[k]-a[k]);out.push([a[0]+t*(q[0]-a[0]),a[1]+t*(q[1]-a[1])])}
    }
    return out
  }
  const south=clip(poly,1,-208.45,true),north=clip(poly,1,-208.45,false)
  const vNorth=vyaz?clip(poly,1,-318.60,false):[]
  const vSouth=vyaz?clip(poly,1,-318.60,true):[]
  const vMiddle=vyaz?clip(vNorth,0,-1466.4,false):[]
  const parts=vyaz?[
    {p:clip(vNorth,0,-1466.4,true),n:11},
    {p:clip(vMiddle,0,-1483.0,true),n:7},
    {p:clip(vMiddle,0,-1483.0,false),n:5},
    {p:vSouth,n:5}
  ]:[
    {p:clip(south,0,-1473.4,true),n:5},
    {p:clip(south,0,-1473.4,false),n:6},
    {p:clip(north,1,-215.2,true),n:7},
    {p:clip(north,1,-215.2,false),n:9}
  ]
  const floorH=vyaz?2.99:3.03,firstH=vyaz?3.12:3.72
  const top=n=>base+firstH+(n-1)*floorH
  function area(p){return p.reduce((s,a,i)=>{const q=p[(i+1)%p.length];return s+a[0]*q[1]-q[0]*a[1]},0)}
  function inside(p,x,z){let hit=false;for(let i=0,j=p.length-1;i<p.length;j=i++){
    const [a,b]=p[j],[c,d]=p[i];if((b>z)!==(d>z)&&x<a+(z-b)*(c-a)/(d-b))hit=!hit
  }return hit}
  function ceiling(p,y,m){
    const indices=T.ShapeUtils.triangulateShape(p.map(([x,z])=>new T.Vector2(x,z)),[])
    for(const t of indices){let [a,b,c]=t.map(i=>p[i]);if((b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1])>0)[b,c]=[c,b]
      tri(m,[a[0],y,a[1]],[b[0],y,b[1]],[c[0],y,c[1]],[a[0],a[1],b[0],b[1],c[0],c[1]])
    }
  }
  const signs=[]
  // Four courtyard portals, located in the recesses of the OSM footprint.
  // The actual entrance numbering and the height partition are estimated.
  const doors=vyaz?[[-1449.83,-320.01,0,1],[-1481.10,-321.49,0,1],[-1483.95,-305.75,1,0],[-1483.23,-277.63,1,0]]:[]
  const doorPlacements=new Set()
  for(const {p,n} of parts){
    if(p.length<3)continue
    const H=top(n),dir=area(p)>0?1:-1
    ceiling(p,H,roof)
    for(let i=0;i<p.length;i++){
      const a=p[i],q=p[(i+1)%p.length],L=Math.hypot(q[0]-a[0],q[1]-a[1]);if(L<.035)continue
      const ux=(q[0]-a[0])/L,uz=(q[1]-a[1])/L,nx=uz*dir,nz=-ux*dir
      const angle=Math.atan2(-uz,ux)
      const pos=(u,y,v)=>[a[0]+u*ux+v*nx,y,a[1]+u*uz+v*nz]
      const piece=(u,y,v,w,h,d,m,tilt=0)=>box(...pos(u,y,v),w,h,d,m,angle,tilt)
      const mx=(a[0]+q[0])/2,mz=(a[1]+q[1])/2
      const courtyard=vyaz&&((nx>.55&&mx>-1488&&mx<-1481&&mz>-322&&mz<-260)||
        (nz>.55&&mz>-323.5&&mz<-318.1&&mx>-1488&&mx<-1445))
      wall(cladding,a,q,base+firstH,H+.56)
      wall(baseStone,a,q,bottom,vyaz?base+.70:base+firstH)
      if(vyaz)wall(cladding,a,q,base+.70,base+firstH)
      const external=!inside(poly,...[a[0]+ux*L/2+nx*.14,a[1]+uz*L/2+nz*.14])
      piece(L/2,H+.58,0,L+.03,.10,.20,sill)
      if(!external)continue
      piece(L/2,base+firstH,.07,L,.14,.19,sill)
      // Narrow faceted returns on the polygon are glazed just like bay cheeks.
      if(L>.65){
        const bays=vyaz?Math.max(1,Math.round(L/3.3)):L>5.1?2:1,step=L/bays
        const glazed=vyaz?L<4.7&&L>1.3&&(i%4!==1):L<4.4&&(i%4!==1||L<1.6)
        for(let j=0;j<bays;j++){
          const u=(j+.5)*step,w=Math.min(glazed?step-.12:1.55,step-.20)
          for(let f=1;f<n;f++){
            const y=base+firstH+(f-.5)*floorH
            const isGlass=glazed||(vyaz&&L>4.7&&j%2===0&&i%3!==1)||(n===9&&L>5.1&&j===0&&i%3===0)
            const h=isGlass?2.84:1.47,ww=isGlass?Math.min(step-.13,2.9):w
            const yy=isGlass?y:y-.08
            piece(u,yy,.045,ww+.12,h+.12,.105,isGlass?frame:lightFrame)
            piece(u,yy,.111,ww,h,.05,rand()<.065?night:glazing[Math.floor(rand()*glazing.length)])
            if(isGlass){
              piece(u,yy-.92,.147,ww,.038,.06,lightFrame)
              piece(u,yy+.57,.147,ww,.04,.06,lightFrame)
              if(ww>1.3)piece(u,yy,.15,.046,h,.07,lightFrame)
              piece(u,y+floorH/2-.055,.093,ww+.10,.10,.19,concrete)
              if(courtyard&&ww>1.3){
                // Opaque balcony apron, individual mullions and opening lights.
                piece(u,yy-h/2+.24,.146,ww-.08,.42,.045,entryBlue)
                for(const s of [-1,1]){
                  piece(u+s*ww*.25,yy+.075,.167,.043,h-.10,.045,lightFrame)
                  piece(u+s*ww*.28,yy+.57,.186,.035,.23,.05,satinSteel)
                }
                if((i+j+f)%5===0){
                  piece(u-ww*.23,yy+.08,.159,ww*.28,h*.52,.015,curtain)
                  for(let k=0;k<4;k++)piece(u-ww*.34+k*ww*.065,yy+.08,.172,.022,h*.51,.013,sill)
                }
              }
            }else{
              piece(u,yy,.152,.048,h,.065,lightFrame)
              piece(u,yy+h/2-.38,.153,ww,.04,.05,lightFrame)
              piece(u,yy-h/2-.088,.12,ww+.23,.07,.29,sill)
              if(courtyard&&ww>1.05&&(i+2*f+j)%4===0){
                piece(u-ww*.25,yy,.142,ww*.36,h-.14,.018,curtain)
                for(let k=0;k<3;k++)piece(u-ww*.38+k*ww*.12,yy,.156,.016,h-.16,.014,sill)
              }
              if(rand()<.105&&ww>1.05){
                piece(u+.66,yy-h/2-.37,.21,.65,.42,.37,concrete)
                for(let l=0;l<4;l++)piece(u+.66,yy-h/2-.50+l*.082,.41,.53,.024,.025,frame)
                if(courtyard){
                  piece(u+.66,yy-h/2-.37,.402,.58,.35,.035,vent)
                  for(let k=0;k<8;k++)piece(u+.66,yy-h/2-.51+k*.04,.43,.55,.013,.024,sill)
                  for(const s of [-1,1])piece(u+.66+s*.22,yy-h/2-.64,.20,.045,.15,.39,satinSteel)
                  piece(u+.99,yy-h/2-.25,.12,.038,.39,.042,satinSteel)
                }
              }
            }
          }
        }
      }
      // The commercial ground floor opens onto the parking strip by Nakhimova.
      if(vyaz){
        // The blue glazed bays in the street panorama have two transoms and
        // large window units. Ground-floor residential windows retain this grid.
        const door=doors.find(d=>!doorPlacements.has(d)&&d[2]*nx+d[3]*nz>.8&&
          Math.abs((d[0]-a[0])*nx+(d[1]-a[1])*nz)<.30&&
          (d[0]-a[0])*ux+(d[1]-a[1])*uz>1.2&&
          (d[0]-a[0])*ux+(d[1]-a[1])*uz<L-1.2)
        const wz=(a[1]+q[1])/2
        const clinic=!door&&nx<-.8&&L>4.2&&wz<-312&&signs.every(s=>s.title!=='СТОМАТОЛОГИЯ')
        const alpha=!door&&nx<-.8&&L>3.0&&wz>-294&&wz<-278&&signs.every(s=>s.title!=='АЛЬФАСТРАХОВАНИЕ')
        if(door||clinic||alpha){
          if(door)doorPlacements.add(door)
          const u=door?(door[0]-a[0])*ux+(door[1]-a[1])*uz:L/2
          const entry=base+(door?0:.45),y=entry+1.24
          if(door){
            // A broad recessed-looking surround and vestibule, with glazed
            // leaves, a transom and the solid blue kickplates of the portal.
            piece(u,entry+1.32,.08,2.38,2.64,.18,entryBlue)
            piece(u,entry+2.25,.193,2.13,.53,.055,entryGlass)
            piece(u,entry+1.965,.237,2.18,.065,.07,lightFrame)
            piece(u,entry+1.03,.185,2.14,1.81,.06,entryGlass)
            for(const s of [-1,1]){
              piece(u+s*.53,entry+1.03,.223,1.02,1.88,.085,lightFrame)
              piece(u+s*.53,entry+1.21,.273,.88,1.15,.04,entryGlass)
              piece(u+s*.53,entry+.27,.272,.88,.53,.06,entryBlue)
              piece(u+s*.53,entry+.60,.313,.90,.05,.06,frame)
              piece(u+s*.15,entry+1.06,.36,.065,.43,.09,satinSteel)
              piece(u+s*.15,entry+.87,.325,.075,.05,.11,satinSteel)
              piece(u+s*.15,entry+1.25,.325,.075,.05,.11,satinSteel)
            }
            piece(u,entry+.03,.22,2.21,.07,.32,satinSteel)
            // Intercom, entrance light and the notice case sit on the jamb.
            piece(u+1.26,entry+1.43,.12,.16,.29,.12,vent)
            piece(u+1.26,entry+1.52,.194,.12,.075,.032,entryGlass)
            for(let col=0;col<3;col++)for(let row=0;row<4;row++)
              piece(u+1.225+col*.034,entry+1.425-row*.035,.195,.019,.019,.017,sill)
            piece(u-1.29,entry+1.72,.1,.38,.50,.092,frame)
            piece(u-1.29,entry+1.72,.159,.32,.44,.037,curtain)
            for(let row=0;row<5;row++)piece(u-1.29,entry+1.86-row*.065,.182,.25,.016,.009,vent)
            piece(u,entry+2.40,.74,.39,.10,.20,sill)
            // Blue canopy fascia, steel posts and a ribbed bottom surface.
            piece(u,entry+2.61,.80,3.05,.10,1.74,entryBlue)
            piece(u,entry+2.57,1.65,3.13,.19,.075,lightFrame)
            for(const s of [-1,1]){
              piece(u+s*1.50,entry+2.57,.82,.075,.19,1.74,lightFrame)
              piece(u+s*1.30,entry+1.28,.97,.075,2.56,.075,frame)
              piece(u+s*1.30,entry+.06,.97,.17,.12,.17,satinSteel)
            }
            for(let k=-2;k<=2;k++)piece(u+k*.57,entry+2.54,.81,.045,.06,1.58,frame)
            const ground=level(...[a[0]+u*ux+1.65*nx,a[1]+u*uz+1.65*nz])
            const rise=Math.max(.08,entry-ground),steps=Math.max(1,Math.ceil(rise/.18)),depth=.31,length=steps*depth
            piece(u,entry-.13,.56,2.65,.26,1.12,concrete)
            piece(u,entry-.027,.56,2.65,.055,1.12,stairTile)
            piece(u,entry+.007,.47,1.52,.014,.66,vent)
            for(let k=0;k<steps;k++){
              const stepY=entry-(k+1)*rise/(steps+1),h=Math.max(.13,stepY-ground+.13),v=1.12+(k+.5)*depth
              piece(u,stepY-h/2,v,2.65,h,depth+.025,concrete)
              piece(u,stepY-.023,v,2.65,.046,depth+.03,stairTile)
              piece(u,stepY+.003,v+depth*.46,2.65,.025,.048,satinSteel)
            }
            const slope=-dir*Math.atan2(rise,length)
            for(const s of [-1,1]){
              // Two handrails with intermediate bars follow the stair rise.
              const side=u+s*1.22
              for(const [v,h] of [[.23,entry],[1.12,entry],[1.12+length,ground]]){
                piece(side,h+.44,v,.055,.88,.055,frame)
                piece(side,h+.025,v,.12,.05,.12,satinSteel)
                const [x,,z]=pos(side,h,v)
                obstacles.push([x,z,.09])
              }
              for(const height of [.89,.48]){
                piece(side,entry+height,.675,.055,.047,.92,satinSteel)
                piece(side,entry-rise/2+height,1.12+length/2,.055,.047,Math.hypot(length,rise)+.025,satinSteel,slope)
              }
            }
            const label=String(doors.indexOf(door)+1)
            signs.push({p:pos(u,entry+2.59,1.702),a:Math.atan2(nx,nz),w:1.75,h:.245,title:'ПОДЪЕЗД '+label})
            signs.push({p:pos(u+1.26,entry+1.98,.12),a:Math.atan2(nx,nz),w:.68,h:.32,title:'2-я ВЯЗЕМСКАЯ 4'})
            continue
          }
          piece(u,y,.08,2.1,2.46,.17,frame)
          for(const d of [-.47,.47]){
            piece(u+d,y,.19,.86,2.25,.06,glazing[1])
            piece(u+d*.18,y,.27,.055,.40,.16,sill)
          }
          piece(u,entry+2.56,.86,3.10,.14,1.8,frame)
          piece(u,entry+2.49,.88,2.92,.09,1.56,concrete)
          const ground=level(...[a[0]+u*ux+1.65*nx,a[1]+u*uz+1.65*nz])
          const rise=Math.max(.08,entry-ground)
          const steps=Math.max(1,Math.ceil(rise/.18)),depth=.31
          piece(u,entry-.12,.53,2.55,.24,1.06,concrete)
          for(let k=0;k<steps;k++){
            const stepY=entry-(k+1)*rise/steps,h=Math.max(.13,stepY-ground+.13)
            piece(u,stepY-h/2,1.06+(k+.5)*depth,2.55,h,depth+.025,concrete)
          }
          signs.push({p:pos(u,entry+2.84,1.76),a:Math.atan2(nx,nz),w:Math.min(L-.15,4.7),h:.38,title:alpha?'АЛЬФАСТРАХОВАНИЕ':'СТОМАТОЛОГИЯ'})
        }else if(L>1.35){
          const bays=Math.max(1,Math.round(L/3.35)),step=L/bays
          for(let j=0;j<bays;j++){
            const u=(j+.5)*step,h=1.62,w=Math.min(1.8,step-.18),y=base+1.70
            piece(u,y,.055,w+.13,h+.13,.105,lightFrame)
            piece(u,y,.12,w,h,.05,glazing[1])
            piece(u,y,.17,.055,h,.05,frame)
            piece(u,y+.45,.17,w,.05,.05,frame)
            if(courtyard){
              piece(u,y-h/2-.075,.15,w+.20,.065,.29,sill)
              if((i+j)%3===0){
                piece(u+w*.23,y-.10,.149,w*.37,h*.78,.02,curtain)
                for(let k=0;k<4;k++)piece(u+w*.085+k*w*.092,y-.10,.167,.018,h*.77,.012,sill)
              }
              if(i%3===0&&w>1.15)piece(u,y-h/2-.54,.08,Math.min(w,.80),.31,.10,vent)
            }
          }
        }
        continue
      }
      const street=nz>.6&&a[1]>-194&&q[1]>-194
      if(street&&L>2.65){
        const shopDoor=L>5&&i%3!==0
        const w=L-.41,glassH=2.27,y=base+1.50
        piece(L/2,y,.06,w+.08,glassH+.08,.14,frame)
        piece(L/2,y,.15,w,glassH,.07,glazing[2])
        const panes=Math.max(2,Math.round(w/1.16))
        for(let k=1;k<panes;k++)piece(.205+k*w/panes,y,.21,.065,glassH,.075,lightFrame)
        piece(L/2,y+.68,.21,w,.07,.08,lightFrame)
        piece(L/2,y-.78,.21,w,.045,.08,frame)
        if(shopDoor){
          const u=L/2,v=.24
          piece(u,base+1.20,v,1.88,2.24,.14,frame)
          for(const d of [-.47,.47]){
            piece(u+d,base+1.20,v+.085,.84,2.07,.045,glazing[1])
            piece(u+d*.18,base+1.25,v+.19,.045,.38,.11,lightFrame)
          }
          piece(u,base+2.42,.58,2.75,.11,1.1,metal)
        }
        if(L>5.4)signs.push({p:pos(L/2,base+3.09,.20),a:Math.atan2(nx,nz),w:L-.35,x:a[0]+ux*L/2})
      }else if(L>1.35){
        const y=base+1.66,w=Math.min(L-.25,1.5)
        piece(L/2,y,.055,w+.13,1.63,.105,lightFrame)
        piece(L/2,y,.12,w,1.52,.05,glazing[1])
        piece(L/2,y,.17,.055,1.52,.05,frame)
      }
      // High plinth on the north side has narrow service windows. The skirt
      // descends into the DEM and remains watertight on the steep grade.
      if(L>3&&base-level(...[a[0]+ux*L/2,a[1]+uz*L/2])>2.3){
        piece(L/2,base-1.10,.08,Math.min(L-.40,2.14),.80,.13,frame)
        piece(L/2,base-1.10,.16,Math.min(L-.52,2.02),.68,.04,glazing[3])
      }
    }
  }
  // Glazed rooftop winter garden with a pitched green standing-seam roof.
  // It sits inside the highest terrace rather than projecting over the lane.
  if(!vyaz){
  const cx=-1486.7,cz=-223.8,H=top(9),w=10.6,d=9.6
  box(cx,H+.98,cz,w,1.96,d,cladding)
  for(const s of [-1,1]){
    for(let i=0;i<6;i++){
      box(cx+(i-2.5)*1.62,H+1.17,cz+s*(d/2+.04),1.49,1.43,.10,glazing[1])
      box(cx+(i-2.5)*1.62,H+1.17,cz+s*(d/2+.12),.046,1.44,.05,lightFrame)
    }
    for(let i=0;i<5;i++)box(cx+s*(w/2+.04),H+1.17,cz+(i-2)*1.7,.1,1.43,1.57,glazing[1])
  }
  for(const s of [-1,1]){
    const e=cz+s*(d/2+.35),y=H+2.02,ridge=H+3.67
    quad(metal,[cx-w/2-.3,y,e],[cx+w/2+.3,y,e],[cx+w/2+.3,ridge,cz],[cx-w/2-.3,ridge,cz],w,d/2)
    for(const x of [cx-w/2-.3,cx+w/2+.3])tri(metal,[x,y,e],[x,y,cz],[x,ridge,cz],[0,0,1,0,1,1])
  }
  box(cx,H+3.69,cz,w+.6,.12,.17,metal)
  for(const [x,z,n] of [[-1454,-198,5],[-1479,-198,6],[-1486,-211,7],[-1490,-222,9]]){
    box(x,top(n)+.51,z,2.2,1.02,1.48,concrete)
    box(x,top(n)+1.08,z,2.37,.13,1.64,roof)
  }
  }else{
    for(const [x,z,n] of [[-1494,-331,5],[-1474,-331,7],[-1460,-331,11],[-1493,-301,5],[-1493,-270,5]]){
      box(x,top(n)+.64,z,3.2,1.27,2.4,cladding)
      box(x,top(n)+1.34,z,3.46,.14,2.66,roof)
      box(x+.56,top(n)+1.64,z,.34,.50,.34,frame)
    }
  }
  // The text is painted only on outward-facing sign meshes. Their placement
  // is an estimate based on confirmed tenants and the mapped commercial wing.
  signs.sort((a,b)=>a.x-b.x)
  const titles=['МАГНИТ','М.КОСМЕТИК','НАХИМОВСКИЙ']
  for(let i=0;i<(vyaz?signs.length:Math.min(signs.length,titles.length));i++){
    const {p,a,w,h,title}=signs[i]
    const cv=document.createElement('canvas');cv.width=512;cv.height=96
    const ctx=cv.getContext('2d');ctx.fillStyle=vyaz?(title==='АЛЬФАСТРАХОВАНИЕ'?'#bc2631':'#235486'):['#a3262c','#a63773','#505758'][i];ctx.fillRect(0,0,512,96)
    ctx.fillStyle='#f9f8ed';ctx.textAlign='center';ctx.textBaseline='middle';ctx.font=`bold ${vyaz?(w<1?47:54):i===2?40:60}px Arial`;ctx.fillText(title??titles[i],256,50,480)
    const map=new T.CanvasTexture(cv);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
    const m=new T.Mesh(new T.PlaneGeometry(w,h??.73),material(0xffffff,{map,emissive:0x49332a,emissiveIntensity:.1}))
    m.position.set(...p);m.rotation.y=a;m.userData.absoluteHeight=true;group.add(m)
  }
  const boxGeo=new T.BoxGeometry()
  for(const [m,items] of boxes){
    const mesh=new T.InstancedMesh(boxGeo,m,items.length)
    for(let i=0;i<items.length;i++){
      const [x,y,z,w,h,d,a,tilt]=items[i];tmp.position.set(x,y,z);tmp.rotation.set(tilt,a,0,'YXZ');tmp.scale.set(w,h,d);tmp.updateMatrix();mesh.setMatrixAt(i,tmp.matrix)
    }
    mesh.userData.absoluteHeight=true;mesh.castShadow=m!==night;mesh.receiveShadow=true;mesh.computeBoundingSphere();group.add(mesh)
  }
  for(const [m,batch] of shells){
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(batch.p,3));g.setAttribute('uv',new T.Float32BufferAttribute(batch.uv,2));g.computeVertexNormals()
    const mesh=new T.Mesh(g,m);mesh.userData.absoluteHeight=true;mesh.castShadow=mesh.receiveShadow=true;group.add(mesh)
  }
  return (time,dusk,x,z)=>{group.visible=Math.hypot(x-b.x,z-b.z)<545;night.emissiveIntensity=.1+Math.max(0,dusk||0)*.62}
}
