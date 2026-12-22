// Interpolate the source grid before adding local forms, preserving the original file.
// A single baked grid serves the walking camera, structures, rendered terrain and map.
const bastionHeight=require('./bastionHeight.js')
module.exports=function localRelief(data){
  const grid=data.height, rows=grid.values, ratio=grid.step/2
  const w=(rows[0].length-1)*ratio+1,h=(rows.length-1)*ratio+1
  const next=Array.from({length:h},(_,j)=>{
    const z=grid.z+2*j,v=j/ratio,b=Math.min(rows.length-2,Math.floor(v)),t=v-b
    return Array.from({length:w},(_,i)=>{
      const x=grid.x+2*i,u=i/ratio,a=Math.min(rows[0].length-2,Math.floor(u)),s=u-a
      const value=(rows[b][a]*(1-s)+rows[b][a+1]*s)*(1-t)+(rows[b+1][a]*(1-s)+rows[b+1][a+1]*s)*t
      return Math.round((value+bastionHeight(x,z))*1000)/1000
    })
  })
  Object.assign(grid,{step:2,values:next})
  require('./terkin-relief.cjs')(data)
  grid.low=Math.min(...next.map(row=>Math.min(...row)))
  grid.high=Math.max(...next.map(row=>Math.max(...row)))
}
