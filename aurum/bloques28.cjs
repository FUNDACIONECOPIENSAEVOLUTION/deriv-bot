'use strict'
// PAPER local. Un escenario es una trayectoria completa, no cada costo probado.
const {validate,WARM,H,PERIOD,evaluate}=require('./seguimiento.cjs')
const cut=Date.UTC(2026,9,1,20)/1000
const block=96, seed=20261227
function draws(n,size,initial=seed){
 if(!Number.isInteger(size)||size<2||!Number.isInteger(n)||n<1||n>Math.min(100000,size**7))throw Error('Muestra inválida')
 let state=initial>>>0
 const seen=new Set(),paths=[]
 for(let attempts=0;paths.length<n;attempts++){
  if(attempts>n*100)throw Error('Muestreo agotado')
  const path=Array.from({length:7},()=>{
   state=(Math.imul(1664525,state)+1013904223)>>>0
   return Math.floor(state*size/4294967296)
  })
  const key=path.join(',')
  if(!seen.has(key)){seen.add(key);paths.push(path)}
 }
 return paths
}
function prepare(data){
 const i=data.findIndex(x=>x[0]===cut)
 if(i<54*block+1)throw Error('Historia insuficiente')
 const a=data.slice(i-54*block-1,i+3*PERIOD)
 validate(a,cut-(54*block+1)*H,cut+3*PERIOD*H)
 const pool=Array.from({length:54},(_,b)=>{
  const start=b*block
  const prev=a[start][2]
  return a.slice(start+1,start+1+block).map(([,o,c])=>[o/prev,c/prev])
 })
 if(new Set(pool.map(x=>JSON.stringify(x))).size!==pool.length)throw Error('Bloques repetidos')
 return {pool,warm:data.slice(i-WARM,i),test:data.slice(i-WARM,i+3*PERIOD)}
}
function pathRows({warm,pool},path){
 const a=warm.slice()
 for(const b of path){
  const p=a.at(-1)[2]
  for(const [o,c] of pool[b])a.push([a.at(-1)[0]+H,o*p,c*p])
 }
 return a
}
// Un único ciclo de 28 días. Sin reentrada después de una parada.
function cycle(a,fee){
 if(a.length!==WARM+PERIOD)throw Error('Se requiere un ciclo')
 const side=Math.sign(a[WARM-1][2]-a[0][2])
 if(!side)return 50
 let equity=50,peak=50,opening=50
 for(let i=WARM;i<a.length;i++){
  if((a[i][0]-5*H)%86400===0)opening=equity
  const r=a[i][2]/a[WARM][1]
  equity=50+5*(side*(r-1)-fee*(1+r))
  peak=Math.max(peak,equity)
  if(1-equity/peak>=.05||opening-equity>=.50)break
 }
 return Math.round(equity*100)/100
}
function simulate(id){
 const data=require('./data/'+id+'.json')
 const input=prepare(data)
 const paths=draws(50000,input.pool.length)
 const fees=[.001,.002,.0025]
 const values=fees.map(()=>[])
 for(const [i,path] of paths.entries()){
  const a=pathRows(input,path)
  fees.forEach((fee,j)=>{
   const net=cycle(a,fee)
   if(i<50&&net!==evaluate(a,'28d',fee).netEquity)throw Error('Divergencia del protocolo')
   values[j].push(net)
  })
 }
 return fees.map((fee,j)=>{
  const a=values[j].sort((x,y)=>x-y)
  const historical={}
  for(const model of ['28d','canal120']){
   historical[model]=[0,1,2].map(k=>evaluate(input.test.slice(k*PERIOD,(k+1)*PERIOD+WARM),model,fee).netEquity)
  }
  return {id,seed,fee,n:a.length,positive:a.filter(x=>x>50).length,p05:a[2499],median:(a[24999]+a[25000])/2,historical}
 })
}
if(require.main===module)console.log(JSON.stringify(['cryETHUSD','cryBTCUSD'].flatMap(simulate)))
module.exports={draws,prepare,pathRows,cycle,cut}
