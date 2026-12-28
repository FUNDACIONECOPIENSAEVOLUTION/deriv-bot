'use strict'
// PAPER. Mismas trayectorias B28, sin añadir escenarios. Solo análisis local.
const {draws,prepare,pathRows,cycle,cut}=require('./bloques28.cjs')
const {evaluate,validate,signal,H,WARM,PERIOD}=require('./seguimiento.cjs')
const costs=[.001,.002,.0025]
// Fijar únicamente el signo del retorno previo para el contrafactual.
// El modelo 28d solo usa el primer cierre para elegir dirección.
function forced(a,side){
 if(![1,-1].includes(side))throw Error('Dirección inválida')
 const first=a[WARM-1][2]*(1-side*.01)
 const b=a.slice()
 b[0]=[a[0][0],first,first]
 return b
}
function stats(a){
 if(!a.length)return {n:0}
 const v=a.slice().sort((x,y)=>x-y)
 const n=v.length
 return {n,positive:v.filter(x=>x>50).length,negative:v.filter(x=>x<50).length,
 median:(v[(n-1)>>1]+v[n>>1])/2,p05:v[Math.ceil(.05*n)-1],worst:v[0]}
}
function history(data,fee){
 const i=data.findIndex(x=>x[0]===cut)
 const n=7
 if(i<WARM+n*PERIOD)throw Error('Falta historial')
 validate(data.slice(i-WARM-n*PERIOD,i+3*PERIOD),cut-(n*PERIOD+WARM)*H,cut+3*PERIOD*H)
 const out=[]
 for(let k=-n;k<3;k++){
  const start=i+k*PERIOD,a=data.slice(start-WARM,start+PERIOD)
  const side=signal(a,WARM,'28d')
  const net=evaluate(a,'28d',fee).netEquity
  out.push({phase:k<0?'antes':'reserva',side,net,soloCompras:side<0?50:net})
 }
 return out
}
function compare(data){
 const input=prepare(data)
 const paths=draws(50000,input.pool.length,20261227)
 const results=costs.map(fee=>({fee,long:[],short:[],bothLose:0}))
 for(const [i,p] of paths.entries()){
  const a=pathRows(input,p)
  const l=forced(a,1),s=forced(a,-1)
  for(const r of results){
   const x=cycle(l,r.fee),y=cycle(s,r.fee)
   if(i<20&&(x!==evaluate(l,'28d',r.fee).netEquity||y!==evaluate(s,'28d',r.fee).netEquity))throw Error('Divergencia')
   r.long.push(x)
   r.short.push(y)
   if(x<50&&y<50)r.bothLose++
  }
 }
 return results.map(r=>({fee:r.fee,long:stats(r.long),short:stats(r.short),bothLose:r.bothLose,history:history(data,r.fee)}))
}
if(require.main===module){
 const result={mode:'PAPER',additionalPaths:0}
 for(const id of ['cryETHUSD','cryBTCUSD'])result[id]=compare(require('./data/'+id+'.json'))
 console.log(JSON.stringify(result))
}
module.exports={forced,stats,history}
