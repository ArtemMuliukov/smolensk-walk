// OSM 1098032402. Local relief above GEDTM30, which has no resolved summit here.
// Only the two lower stair runs extend beyond the polygon, on the side of the square.
function bastionHeight(x,z){
  if(x<272||x>340||z<159||z>236)return 0
  const rim=[[335.09,204.69],[306.84,232.08],[281.36,209.17],[276.54,186.27],[282.05,175.24],
    [293.59,171.63],[314.77,170.76],[324.76,174.55],[329.92,178.52]]
  const {min,max,hypot,sin}=Math
  const smooth=t=>(t=max(0,min(1,t)),t*t*(3-2*t))
  // Approximate a weathered corner with a finite blend between adjacent slopes.
  let distance=80
  for(let i=0;i<rim.length;i++){
    const [a,b]=rim[i],[c,d]=rim[(i+1)%rim.length],u=c-a,v=d-b
    const e=(u*(z-b)-v*(x-a))/hypot(u,v)
    distance=min(distance,e)-.72*max(0,1-Math.abs(e-distance)/2.88)**2
  }
  let lower=5.24*smooth((distance+.75)/14)
  const top=max(0,min(1,1-hypot((x-310)/15.9,(z-199.5)/13.6)))
  const upper=3.31*smooth(top*1.77)
  let y=lower+upper+.135*sin(x*.53+z*.13)*sin(z*.72)*smooth(distance*.22)
  function grade(a,b,c,d,h,H,width){
    const u=c-a,v=d-b,t=max(0,min(1,((x-a)*u+(z-b)*v)/(u*u+v*v)))
    const off=hypot(x-a-u*t,z-b-v*t)
    const blend=smooth((width-off)/(width-1.6))
    y+=(h+(H-h)*t-y)*blend
  }
  // The footpaths at the first landing meet the two outer stairways.
  grade(294.2,186.77,307.01,186.08,5.24,5.24,4.6)
  grade(307.01,186.08,323.25,180.13,5.24,5.24,4.6)
  grade(279.03,177.03,288.55,184.38,0,3.54,6.6)
  grade(288.55,184.38,294.2,186.77,3.54,5.24,5.4)
  grade(333.96,164.14,329.64,173.04,0,2.52,6.6)
  grade(329.64,173.04,323.25,180.13,2.52,5.24,6.6)
  grade(307.01,186.08,309.68,194.39,5.24,8.55,5.8)
  return y
}

if(typeof module!=="undefined")module.exports=bastionHeight
