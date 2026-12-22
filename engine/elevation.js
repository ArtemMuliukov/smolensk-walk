// Local coordinates are metres from the left edge, pavement and wall plane.
export function elevation(c){
  const {b,L,h,box,point,panel,face,soil,roofing,realStores,stores,sash,glass,plaster,foundation}=c
  const ivory=0xfff8e9,iron=0x323336,gray=0x998e7c,mid=L/2
  function strip(y,t,d=.16,color=ivory,x=mid,w=L,v=0){
    box(x,y,v+d/2,w,t,d,color)
  }
  function wall(x,y,w,t,v,col,mat=plaster){
    face(mat,[[x-w/2,y],[x+w/2,y],[x+w/2,y+t],[x-w/2,y+t]].map(([u,a])=>point(u,a,v)),
      [0,0,w/4,0,w/4,t/4,0,t/4],col)
  }
  function line(x,y,X,Y,v,t,d,col,near=false){
    box((x+X)/2,(y+Y)/2,v,Math.hypot(X-x,Y-y)+.015,t,d,col,near,Math.atan2(Y-y,X-x))
  }
  function arch(x,y,r,rise,v,col=ivory,t=.14,fill=0x384654){
    let a=x+r,z=y
    for(let i=1;i<=16;i++){
      const u=x+r*Math.cos(i*Math.PI/16),w=y+rise*Math.sin(i*Math.PI/16)
      if(fill)face(roofing,[point(x,y,v),point(a,z,v),point(u,w,v)],[0,0,0,0,0,0],fill)
      line(a,z,u,w,v+.035,t,.105,col)
      a=u;z=w
    }
  }
  function gable(x,y,w,t,v,col=ivory,edge=ivory){
    face(roofing,[point(x-w/2,y,v),point(x+w/2,y,v),point(x,y+t,v)],[0,0,0,0,0,0],col)
    for(const k of [-1,1]){
      line(x+k*w/2,y,x,y+t,v+.03,.17,.28,edge)
      line(x+k*w/2,y+.115,x,y+t+.115,v+.04,.063,.33,gray)
    }
    strip(y,.14,.29,edge,x,w+.19,v-.09)
  }
  function windowAt(x,y,w,t,style=1,v=0,col=ivory,idx){
    const j=idx??((Math.floor(x*7+y*5)*4+(w>1.8?0:1))%48)
    panel(sash,glass,j,x,y,v+.042,w,t)
    strip(y-.055,.115,.245,col,x,w+.34,v)
    if(!style)return
    for(const k of [-1,1])box(x+k*(w/2+.061),y+t/2,v+.066,.135,t+.05,.139,col)
    const top=y+t
    if(style===3){
      arch(x,top,w/2+.057,w*.46,v+.083,col)
      strip(top,.092,.146,col,x,w+.23,v)
      box(x,top+w*.21,v+.11,.068,w*.42,.071,col,true)
    }else{
      strip(top+.054,.13,.166,col,x,w+.26,v)
      if(style>1){
        strip(top+.171,.084,.229,gray,x,w+.47,v)
        strip(top+.244,.085,.275,col,x,w+.54,v)
        if(style===4)gable(x,top+.32,w+.58,.39,v+.133,col)
      }
    }
  }
  function pilaster(x,y,t,w=.5,rust=false,v=0,col=ivory){
    box(x,y+t/2,v+.083,w,t,.173,col)
    if(rust){
      const n=Math.ceil(t/.42)
      for(let j=0;j<n;j++)box(x,y+(j+.5)*t/n,v+.187,w+.055,t/n-.046,.127,col,true)
    }else for(let j of [-1,1])box(x+j*w*.37,y+t/2,v+.189,w*.105,t-.38,.09,col,true)
    for(const [a,d] of [[.14,.23],[t-.45,.11],[t-.26,.25],[t-.086,.12]])strip(y+a,d,.284,col,x,w+.18,v)
  }
  function balcony(x,y,w,v=0,col=iron){
    box(x,y-.092,v+.51,w+.21,.196,1.08,gray)
    strip(y-.049,.099,.085,ivory,x,w+.24,v+1.02)
    for(const dy of [.09,.79,.92]){
      box(x,y+dy,v+1,w,.048,.048,col)
      for(const k of [-1,1])box(x+k*w/2,y+dy,v+.5,.043,.048,1,col)
    }
    const n=Math.ceil(w/.167)
    for(let i=0;i<=n;i++){
      const a=x+(i/n-.5)*w
      box(a,y+.46,v+1,.032,.91,.032,col,true)
      if(i%2===1)for(const k of [-1,1])for(const l of [-1,1])line(a,y+.434+k*.289,a+l*w/n,y+.434,v+1,.028,.03,col,true)
    }
    for(const k of [-1,1])for(let i=1;i<=6;i++)box(x+k*w/2,y+.46,v+i/6,.03,.91,.036,col,true)
  }
  function shop(x,w,row=0,top=3.12,door=false,v=0,base=.39){
    const y=door?Math.min(.4,soil(x)+.145):base
    const a=door?.426:x%3>1.5?.625:.092,f=door?.574:a+.276
    const d=1-(row+(door?.966:.809))/4,t=1-(row+.235)/4
    face(realStores,[[x-w/2,y],[x+w/2,y],[x+w/2,top],[x-w/2,top]].map(([u,z])=>point(u,z,v+.047)),
      [a,d,f,d,f,t,a,t],0xffffff)
    for(const s of [-1,1])box(x+s*w/2,(top+y)/2,v+.083,.121,top-y,.13,ivory)
    strip(top+.035,.1,.183,ivory,x,w+.18,v)
    if(door)box(x,y-.083,v+.267,w+.38,.18,.61,gray)
    else strip(y-.042,.092,.217,gray,x,w+.24,v)
  }
  function base(t=.61,col=0x837467){
    if(!b.portal){
      wall(mid,-.68,L,t+.68,.018,col,foundation)
      strip(t,.093,.132,gray)
    }
    for(const [j,z,d,a] of [[.46,.125,.23,ivory],[.31,.154,.32,ivory],[.176,.107,.416,ivory],[.048,.119,.45,0x686661]])strip(h-j,z,d,a)
  }
  return {...c,ivory,iron,gray,mid,strip,wall,line,arch,gable,windowAt,pilaster,balcony,shop,base}
}
