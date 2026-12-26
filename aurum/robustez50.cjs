'use strict'
const fs=require('node:fs'),path=require('node:path')
const {prepare}=require('./lab.cjs')
const {daily,stats,start,stop}=require('./diario50.cjs')
const day=86400,jan=start-31*day
const round=x=>Math.round(x*100)/100
const iso=t=>new Date(t*1000).toISOString().slice(0,10)
function run(a,s,rule,from,to,cost=.001,only=false){
 let cash=50,peak=50,drop=0
 const returns=[],hold=rule==='lenta'?48:120
 let low=30,high=a.length
 while(low<high){const m=Math.floor((low+high)/2);if(a[m][0]<from)low=m+1;else high=m}
 for(let i=low;i<a.length&&a[i][0]<to;i++){
  const side=s[i][rule]
  if(!side||only&&side<0)continue
  let j=Math.min(i+hold-1,a.length-1)
  while(j>i&&a[j][0]>=to)j--
  const ratio=a[j][2]/a[i][1]
  const r=.1*(side*(ratio-1)-cost*(1+ratio))
  returns.push(r);cash*=1+r;peak=Math.max(peak,cash);drop=Math.max(drop,1-cash/peak)
  if(drop>=.1)break
  i=j
 }
 const best=returns.filter(x=>x>0).sort((x,y)=>y-x).slice(0,3)
 return {balance:round(cash),trades:returns.length,wins:returns.filter(x=>x>0).length,without3:round(best.reduce((v,r)=>v/(1+r),cash))}
}
function analyze(a,name,rule){
 const s=prepare(a)
 const check=run(a,s,rule,start,stop)
 const original=stats(daily(a,s,rule))
 if(original.last!==check.balance)throw Error('Discrepancia con el análisis diario')
 const windows=[]
 for(const days of [30,90]){
  for(const bps of [5,10,20]){
   const balances=[]
   for(let t=start;t+days*day<=stop;t+=day)balances.push(run(a,s,rule,t,t+days*day,bps/10000).balance)
   const sorted=balances.slice().sort((x,y)=>x-y)
   windows.push({days,bps,n:balances.length,positive:balances.filter(x=>x>50).length,negative:balances.filter(x=>x<50).length,median:sorted[Math.floor(sorted.length/2)],min:sorted[0],max:sorted.at(-1),worstStart:iso(start+balances.indexOf(sorted[0])*day)})
  }
 }
 const months=[]
 for(let m=1;m<=12;m++){
  const t=Date.UTC(2026,m-1,1,5)/1000,end=Math.min(stop,Date.UTC(2026,m,1,5)/1000)
  months.push(run(a,s,rule,t,end).balance)
 }
 return {name,rule,check,original,months,windows,jan:run(a,s,rule,jan,start),only:run(a,s,rule,start,stop,.001,true).balance,double:run(a,s,rule,start,stop,.002).balance}
}
function main(){
 const results=[]
 for(const [id,label] of [['cryETHUSD','Ethereum'],['cryBTCUSD','Bitcoin'],['OTC_NDX','US Tech 100']]){
  const load=key=>JSON.parse(fs.readFileSync(path.join(__dirname,'data',key+'.json')))
  const a=load(id+'-prev').concat(load(id))
  if(a[30][0]>=jan||a.at(-1)[0]<stop-4*day)throw Error('Historial insuficiente')
  if(id.startsWith('cry')&&a.slice(1).some((x,i)=>i>0&&x[0]-a[i][0]!==3600))throw Error('Hueco en cotizaciones')
  for(const rule of ['canal','lenta']){
   const r=analyze(a,label,rule)
   results.push(r)
   console.log(label,rule,r.check,'enero',r.jan.balance,'soloCompras',r.only,'doble',r.double,'meses',r.months.filter(x=>x>50).length,'ventanas',r.windows.map(x=>[x.positive,x.median,x.min].join('/')).join(' '))
  }
 }
 fs.writeFileSync(path.join(__dirname,'robustez50.json'),JSON.stringify(results))
}
if(require.main===module)main()
module.exports={run,analyze}
