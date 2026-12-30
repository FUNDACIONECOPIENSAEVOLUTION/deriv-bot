'use strict'
// Experimento PAPER separado. Ninguna consulta de red.
const {sample,split,run,trade}=require('./sesiones.cjs')
const ids=['cryETHUSD','cryBTCUSD','OTC_NDX']
function mask(rows,id){
 const prior=[]
 return rows.map(({d,prices},i)=>{
  if(i&&d<=rows[i-1].d)throw Error('Orden temporal inválido')
  const b=prices[id]
  const move=Math.abs(b[1][1]/b[0][0]-1)
  if(!Number.isFinite(move))throw Error('Movimiento inválido')
  const threshold=prior.length===20?Math.max(.004,[...prior].sort((x,y)=>x-y)[14]):Infinity
  prior.push(move)
  if(prior.length>20)prior.shift()
  return move>threshold
 })
}
function contrast(rows,id,flags,fee){
 if(rows.length!==flags.length||!rows.length)throw Error('Muestra inválida')
 const subset=k=>rows.filter((_,i)=>flags[(i+k)%rows.length])
 const selected=subset(0)
 const filtered=run(selected,id,fee)
 const changes=selected.map(x=>trade(x.prices[id],fee))
 const best=changes.indexOf(Math.max(0,...changes))
 const withoutBest=run(selected.filter((_,i)=>i!==best),id,fee).net
 // Control descriptivo: desplazar las fechas, conservando cantidad y agrupación.
 const shifts=rows.slice(1).map((_,i)=>run(subset(i+1),id,fee).net).sort((a,b)=>a-b)
 const n=shifts.length
 const median=n?(shifts[(n-1)>>1]+shifts[n>>1])/2:null
 return {base:run(rows,id,fee),filtered,withoutBest,shiftMedian:median}
}
function study(rows,id){
 const flags=mask(rows,id)
 const k=rows.findIndex(x=>x.d>=split)
 if(k<=20||k===rows.length-1)throw Error('Faltan periodos')
 return [0,.001,.002,.0025].map(fee=>({
  fee,early:contrast(rows.slice(20,k),id,flags.slice(20,k),fee),
  late:contrast(rows.slice(k),id,flags.slice(k),fee)
 }))
}
if(require.main===module){
 const {valid,excluded}=sample(Object.fromEntries(ids.map(id=>[id,require('./data/'+id+'.json')])))
 console.log(JSON.stringify({mode:'PAPER',additionalPaths:0,excluded:excluded.length,
  results:Object.fromEntries(ids.map(id=>[id,study(valid,id)]))}))
}
module.exports={mask,contrast,study}
