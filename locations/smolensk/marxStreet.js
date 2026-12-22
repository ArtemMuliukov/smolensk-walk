// Street photographs and building history:
// https://nasledie.smoladmin.ru/portfolio/zastyvshaya-muzyka/
// No. 14 office: https://www.smoladmin.ru/administraciya-goroda/kontaktnaya-informaciya/
import {elevation} from 'elevation'

export function marxStreet(T,scene,data,tex,obstacles,kit,level){
  // West to east. The two adjoining buildings share number 14.
  const fronts={
    '237967250':['mint',9,2,8.35,'#bde5d3',4],
    '237967249':['coral',9,3,12.25,'#f59660',4],
    '237967234':['white',7,2,9.9,'#f6efe3',3],
    '237967221':['gold',11,2,8.8,'#ffcf80',5],
    '237967416':['music',11,2,9.15,'#edc589',5]
  }
  const cream=0xfffaed,iron=0x342f2b
  function plaque(lines){
    const cv=document.createElement('canvas')
    cv.width=512;cv.height=288
    const g=cv.getContext('2d')
    g.fillStyle='#622e29';g.fillRect(0,0,512,288)
    g.strokeStyle=g.fillStyle='#ffe2ab';g.lineWidth=5;g.strokeRect(10,10,492,268)
    g.textAlign='center';g.textBaseline='middle'
    lines.forEach((s,i)=>{
      g.font='bold '+(i===1?46:32)+'px Arial'
      g.fillText(s,256,77+67*i,465)
    })
    const map=new T.CanvasTexture(cv)
    map.colorSpace=T.SRGBColorSpace
    return new T.MeshLambertMaterial({map})
  }
  for(const b of data.buildings){
    if(!fronts[b.id])continue
    const [type,n,levels,h,color,entry]=fronts[b.id]
    const mint=type==='mint',coral=type==='coral',white=type==='white',gold=type==='gold',music=type==='music'
    Object.assign(b,{levels,h,color,individual:true,style:'plaster',roof:'hipped',roofTint:mint?0x878687:0x575958})
    b.elevation=c=>{
      const {dx,dz,L,mid,box,strip,base,soil,point,windowAt:win,pilaster,arch,line,balcony,panel}=elevation(c)
      const flank=mint&&dz<-.98&&L>24
      if(!flank&&!(dx>.98&&L>19))return false
      base(.57,mint?0x619883:gold?0x8c4c42:0x907b70)
      const floor=(h-.64)/levels,span=(L-1.6)/n
      const center=i=>mid+(i-entry)*span
      for(let j=1;j<levels;j++){
        strip(j*floor,.18,.23)
        strip(j*floor+.19,.094,.15)
      }
      if(!coral)for(let y=.89;y<floor-.27;y+=.41)strip(y,.038,.058,0xd1c0ae)
      for(const x of [.43,L-.43])pilaster(x,.63,h-1.17,.54,!gold)
      for(let i=0;i<n;i++){
        const x=center(i),door=!flank&&i===entry
        const hasBalcony=!flank&&(gold&&(i===0||i===n-1)||white&&i===entry)
        for(let l=0;l<levels;l++){
          if(!l&&door){
            const y=soil(x)
            win(x,y+.13,1.63,2.72-y,coral?3:2,0,cream,57)
            box(x,y+.063,.38,2.18,.13,.8,0x94897d)
            for(const k of [-1,1])box(x+k*.095,1.31,.127,.046,.41,.068,0xc79954,true)
            if(!coral&&!white){
              box(x,3.18,.55,2.53,.125,1.16,iron)
              for(const k of [-1,1])box(x+k*1.04,2.88,.5,.049,.85,.047,iron,true)
            }
            continue
          }
          const balconyDoor=l===1&&hasBalcony
          const y=l*floor+(balconyDoor?.14:.94)
          const round=l>0&&(white||music)
          const w=coral&&i===entry?1.99:gold||mint?1.18:1.43
          const t=floor-(round?2.16:1.79)+(balconyDoor?.8:0)
          win(x,y,w,t,round?3:l&&!mint?2:1)
          if(balconyDoor)balcony(x,y,span-.35)
          if(coral&&l){
            strip(y-.36,.23,.076,0xffc695,x,w+.19)
            box(x,y-.36,.108,.164,.164,.083,cream,true,Math.PI/4)
          }
        }
        if(gold||white||music)for(const d of [-.32,0,.32])box(x+d*span,h-.668,.15,.145,.263,.236,cream,true)
      }
      if(flank)return true
      if(coral||gold||white){
        for(const k of [-1,1])pilaster(mid+k*span*.51,coral?.62:floor+.25,coral?h-1.26:h-floor-.9,.41,false,.06)
        const top=h-.06
        arch(mid,top,coral?1.56:1.28,coral?1.19:.64,.224,cream,.17,coral?0xef8450:0xe9dcc9)
        box(mid,h+.26,.277,.33,.33,.116,cream,true,Math.PI/4)
      }
      if(music||coral){
        const x=mid+span*.49,y=soil(x)+1.72
        const lines=music?['ДЕТСКАЯ','МУЗЫКАЛЬНАЯ ШКОЛА № 1','имени М. И. ГЛИНКИ']:['АДМИНИСТРАЦИЯ','ГОРОДА СМОЛЕНСКА','ЛЕНИНСКИЙ РАЙОН']
        box(x,y,.397,1.04,.61,.09,iron)
        panel(plaque(lines),{cols:1,rows:1},0,x,y-.275,.45,.98,.55)
      }
      c.address(L-.94,2.54,.355)
      // Open iron gates in the gap between 12 and 10. Keep the driveway usable.
      if(gold){
        for(const [x,k] of [[-6.64,1],[-.44,-1]]){
          const y=soil(x)
          box(x,y+1.61,0,.78,3.24,.79,cream)
          box(x,y+3.24,0,.96,.16,.96,0x716558)
          const [X,,Z]=point(x,0,0)
          obstacles.push([X,Z,.43])
          for(const t of [.22,1.96,2.31])box(x+k*.94,y+t,0,1.26,.072,.088,iron)
          for(let j=0;j<6;j++){
            const a=x+k*(.46+j*.21)
            box(a,y+1.32,0,.041,2.38,.05,iron)
            if(j<5)for(const s of [-1,1])line(a,y+2.14+s*.174,a+k*.21,y+2.14-s*.174,0,.026,.043,iron,true)
          }
          const [u,,v]=point(x+k,0,0)
          obstacles.push([u,v,.56])
        }
      }
      return true
    }
  }
}
