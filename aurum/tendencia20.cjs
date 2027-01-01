'use strict'
// Comparación histórica local. No altera el seguimiento.
const {sample,run,trade,split}=require('./sesiones.cjs')
const {mask}=require('./filtro20.cjs')
function flags(rows,id){
 const base=mask(rows,id)
 return base.map((ok,i)=>{
  if(!ok)return 0
  const b=rows[i].prices[id]
  const prior=rows.slice(i-20,i).map(r=>r.prices[id][4][0])
  const mean=prior.reduce((x,y)=>x+y,0)/20
  const trend=Math.sign(prior.at(-1)-mean)
  return trend===Math.sign(b[1][1]-b[0][0])?2:1
 })
}
// Remuestreo pareado de beneficios en bloques consecutivos de cinco sesiones.
// No se contabiliza como nuevas trayectorias de mercado.
function paired(pairs,seed=20261231){
 if(!pairs.length||pairs.length%5)throw Error('Faltan bloques completos')
 const n=pairs.length,values=[]
 for(let i=0;i<5000;i++){
  const eq=[50,50]
  for(let j=0;j<n;j+=5){
   seed=(Math.imul(1664525,seed)+1013904223)>>>0
   const start=5*Math.floor((seed/4294967296)*(n/5))
   for(let k=start;k<start+5;k++)for(const a of [0,1])eq[a]*=1+pairs[k][a]
  }
  values.push(eq[1]-eq[0])
 }
 values.sort((x,y)=>x-y)
 return [values[124],values[4874]].map(x=>+x.toFixed(3))
}
function study(rows,id){
 const gates=flags(rows,id)
 const k=rows.findIndex(r=>r.d>=split)
 if(k<=20||rows.length-k!==60)throw Error('Revisar muestra histórica')
 const months=Object.groupBy(rows.map((r,i)=>i).slice(20),i=>new Date(rows[i].d*1000).toISOString().slice(0,7))
 return [.001,.002,.0025].map(fee=>{
  const compare=indices=>[1,2].map(level=>run(indices.filter(i=>gates[i]>=level).map(i=>rows[i]),id,fee))
  const late=rows.slice(k).map((r,j)=>[1,2].map(level=>gates[k+j]>=level?trade(r.prices[id],fee):0))
  return {fee,early:compare(rows.slice(20,k).map((_,i)=>i+20)),late:compare(late.map((_,i)=>k+i)),
   spread:paired(late),monthly:Object.fromEntries(Object.entries(months).map(([m,idx])=>[m,compare(idx)]))}
 })
}
if(require.main===module){
 const ids=['cryETHUSD','cryBTCUSD','OTC_NDX']
 const {valid}=sample(Object.fromEntries(ids.map(id=>[id,require('./data/'+id+'.json')])))
 console.log(JSON.stringify({mode:'PAPER',additionalPaths:0,results:ids.map(id=>study(valid,id))}))
}
module.exports={flags,paired,study}
