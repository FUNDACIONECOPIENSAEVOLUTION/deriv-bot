'use strict'
const {evaluate,WARM,H,validate}=require('./seguimiento.cjs')
const a=require('./data/cryETHUSD-prev.json').concat(require('./data/cryETHUSD.json'))
function contrast(start,days,model,cost){
 const t=Date.parse(start+'T20:00:00Z')/1000
 const i=a.findIndex(r=>r[0]===t)
 const rows=a.slice(i-WARM,i+days*24)
 validate(rows,t-WARM*H,t+days*86400)
 return evaluate(rows,model,cost)
}
for(const model of ['28d','canal120']){
 for(const cost of [.001,.002]){
  const r=contrast('2026-02-01',327,model,cost)
  const windows=[]
  for(let d=0;d<=327-168;d++){
   const date=new Date(Date.UTC(2026,1,1+d)).toISOString().slice(0,10)
   windows.push(contrast(date,168,model,cost))
  }
  const sorted=windows.map(x=>x.netEquity).sort((a,b)=>a-b)
  console.log({model,cost,saldo:r.netEquity,maxDD:r.maxDrawdownPct,parada:r.halted,dias:r.fullDays,aciertos:r.wins,perdidas:r.losses,
   ventanas:windows.length,positivas:sorted.filter(x=>x>50).length,negativas:sorted.filter(x=>x<50).length,
   peor:sorted[0],mediana:(sorted[79]+sorted[80])/2,mejor:sorted.at(-1),paradas:windows.filter(x=>x.halted).length})
 }
}
