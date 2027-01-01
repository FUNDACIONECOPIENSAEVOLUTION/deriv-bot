'use strict'
// Experimento intradía independiente de PAPER-ETH-1.
const H=3600,day=24*H
const start=Date.UTC(2026,0,26)/1000,end=Date.UTC(2026,11,25)/1000
const split=Date.UTC(2026,9,1)/1000
function sessions(rows){
 const byDay=new Map()
 for(const [t,o,c] of rows){
  if(!Number.isSafeInteger(t))throw Error('Fecha inválida')
  const d=Math.floor(t/day)*day
  if(d<start||d>=end||t-d<12*H||t-d>=17*H)continue
  if(t%H||![o,c].every(x=>Number.isFinite(x)&&x>0))throw Error('Vela inválida')
  if(!byDay.has(d))byDay.set(d,new Map())
  const m=byDay.get(d)
  if(m.has(t))throw Error('Hora duplicada')
  m.set(t,[o,c])
 }
 return byDay
}
function sample(series){
 const keys=Object.keys(series)
 const maps=keys.map(k=>sessions(series[k]))
 const valid=[],excluded=[]
 for(let d=start;d<end;d+=day){
  if([0,6].includes(new Date(d*1000).getUTCDay()))continue
  if(maps.some(m=>m.get(d)?.size!==5)){excluded.push(d);continue}
  valid.push({d,prices:Object.fromEntries(keys.map((k,i)=>[k,[12,13,14,15,16].map(h=>maps[i].get(d).get(d+h*H))]))})
 }
 if(!valid.some(x=>x.d<split)||!valid.some(x=>x.d>=split))throw Error('Muestra incompleta')
 return {valid,excluded}
}
function trade(b,fee){
 const side=Math.sign(b[1][1]-b[0][0])
 const ratio=b[4][0]/b[2][0]
 return side?0.1*(side*(ratio-1)-fee*(1+ratio)):0
}
function run(sampleRows,id,fee){
 let equity=50,wins=0,losses=0,peak=50,dd=0
 for(const row of sampleRows){
  const r=trade(row.prices[id],fee)
  equity*=1+r
  wins+=Number(r>0)
  losses+=Number(r<0)
  peak=Math.max(peak,equity)
  dd=Math.max(dd,1-equity/peak)
 }
 return {id,fee,n:sampleRows.length,wins,losses,net:+equity.toFixed(2),drawdownDailyPct:+(dd*100).toFixed(2)}
}
if(require.main===module){
 const ids=['OTC_NDX','cryETHUSD','cryBTCUSD']
 const {valid,excluded}=sample(Object.fromEntries(ids.map(id=>[id,require('./data/'+id+'.json')])))
 const phase=a=>ids.flatMap(id=>[0,.001,.002,.0025].map(f=>run(a,id,f)))
 console.log(JSON.stringify({mode:'PAPER',additionalPaths:0,excluded:excluded.map(d=>new Date(d*1000).toISOString().slice(0,10)),early:phase(valid.filter(x=>x.d<split)),late:phase(valid.filter(x=>x.d>=split))}))
}
module.exports={sessions,sample,trade,run,start,split,H}
