'use strict'
// PAPER aislado. Comparación por pares en las trayectorias B28 existentes.
const {prepare,draws,pathRows,cycle,cut}=require('./bloques28.cjs')
const {H,WARM,PERIOD,validate}=require('./seguimiento.cjs')
const cents=x=>Math.round(x*100)/100
function exit(a,fee){
 if(a.length!==WARM+PERIOD||!Number.isFinite(fee)||fee<0)throw Error('Ciclo inválido')
 const side=Math.sign(a[WARM-1][2]-a[0][2])
 if(!side)return {net:50,reason:'flat'}
 const mark=price=>{
  const r=price/a[WARM][1]
  return 50+5*(side*(r-1)-fee*(1+r))
 }
 let equity=50,peak=50,opening=50
 for(let i=WARM;i<a.length;i++){
  if((a[i][0]-5*H)%86400===0)opening=equity
  equity=mark(a[i][2])
  peak=Math.max(peak,equity)
  if(1-equity/peak>=.05||opening-equity>=.50)return {net:cents(equity),reason:'risk'}
  if(i===a.length-1)break
  const stop=equity<=49.75,trail=peak>=50.25&&peak-equity>=.125
  if(stop||trail)return {net:cents(mark(a[i+1][1])),reason:stop?'stop':'trail'}
 }
 return {net:cents(equity),reason:'time'}
}
function pair(a,fee){return [cycle(a,fee),exit(a,fee).net]}
function summary(pairs){
 const columns=[0,1].map(j=>{
  const a=pairs.map(p=>p[j]).sort((x,y)=>x-y),n=a.length
  return {mean:+(a.reduce((x,y)=>x+y,0)/n).toFixed(4),positive:a.filter(x=>x>50).length,p05:a[Math.ceil(n*.05)-1]}
 })
 return {columns,better:pairs.filter(([x,y])=>y>x).length,worse:pairs.filter(([x,y])=>y<x).length}
}
function study(data){
 const input=prepare(data),idx=data.findIndex(r=>r[0]===cut)
 const from=idx-WARM-7*PERIOD
 if(from<0)throw Error('Historial insuficiente')
 validate(data.slice(from,idx+3*PERIOD),cut-(7*PERIOD+WARM)*H,cut+3*PERIOD*H)
 const fees=[.001,.002,.0025],pairs=fees.map(()=>[])
 for(const p of draws(50000,54,20261227)){
  const a=pathRows(input,p)
  fees.forEach((f,i)=>pairs[i].push(pair(a,f)))
 }
 return fees.map((fee,i)=>{
  const history=Array.from({length:10},(_,j)=>pair(data.slice(from+j*PERIOD,from+(j+1)*PERIOD+WARM),fee))
  return {fee,synthetic:summary(pairs[i]),early:history.slice(0,7),late:history.slice(7)}
 })
}
if(require.main===module){
 const results={mode:'PAPER',additionalPaths:0}
 for(const id of ['cryETHUSD','cryBTCUSD'])results[id]=study(require('./data/'+id+'.json'))
 console.log(JSON.stringify(results))
}
module.exports={exit,pair,summary}
