'use strict'
// Laboratorio independiente. Solo velas locales. Sin órdenes ni credenciales.
const {evaluate,validate,H,WARM}=require('./seguimiento.cjs')
const base=Date.UTC(2026,1,1,20)/1000
const models=['28d','canal120','rebote','corto','alternar','simultanea','filtrada']
const cents=v=>Math.round(v*100)/100
function decision(a,i,model){
 const p=a[i-1][2]
 const history=a.slice(i-25,i-1).map(row=>row[2])
 const mean=history.reduce((s,x)=>s+x,0)/24
 const sd=Math.sqrt(history.reduce((s,x)=>s+(x-mean)**2,0)/24)
 let side=p<mean-2*sd?1:p>mean+2*sd?-1:0
 if((model==='rebote'&&side<0)||(model==='corto'&&side>0))side=0
 if(model==='filtrada'&&side!==Math.sign(p-a[i-673][2]))side=0
 return {side,mean}
}
function run(a,model,fee){
 if(!models.includes(model)||!Number.isFinite(fee)||fee<0)throw Error('Modelo o costo inválido')
 if(models.slice(0,2).includes(model))return evaluate(a,model,fee)
 let balance=50,equity=50,opening=50,peak=50,maxDD=0,day,paused=false,pos=null,entries=0
 for(let i=WARM;i<a.length;i++){
  const [t,o,c]=a[i],date=Math.floor((t-5*H)/86400)
  if(date!==day){day=date;opening=equity;paused=false}
  if(!pos&&!paused){
   const {side,mean}=decision(a,i,model)
   if(side){
    // Dos mitades opuestas con idéntico precio y momento de salida anulan el movimiento bruto.
    pos={side,mean,entry:o,start:i,size:balance*.10}
    entries+=model==='simultanea'?2:1
   }
  }
  if(!pos)continue
  const r=c/pos.entry
  const gross=model==='simultanea'?0:pos.side*(r-1)
  equity=balance+pos.size*(gross-fee*(1+r))
  peak=Math.max(peak,equity)
  maxDD=Math.max(maxDD,1-equity/peak)
  if(maxDD>=.05)break
  paused=opening-equity>=.50
  if(paused||i-pos.start>=23||pos.side*(c-pos.mean)>=0){
   balance=equity
   pos=null
  }
 }
 return {netEquity:cents(equity),maxDrawdownPct:cents(maxDD*100),halted:maxDD>=.05,entries}
}
function summary(results){
 const a=results.map(x=>x.netEquity).sort((x,y)=>x-y)
 const n=a.length
 return {n,win:a.filter(x=>x>50).length,loss:a.filter(x=>x<50).length,
  goal:a.filter(x=>x>=50.50).length,twoPct:a.filter(x=>x>=51).length,
  median:cents((a[Math.floor((n-1)/2)]+a[Math.floor(n/2)])/2),worst:a[0],
  dd:Math.max(...results.map(x=>x.maxDrawdownPct)),halts:results.filter(x=>x.halted).length}
}
function backtest(data,slow={}){
 const i=data.findIndex(r=>r[0]===base)
 const sample=data.slice(i-WARM,i+327*24)
 validate(sample,base-WARM*H,base+327*86400)
 const out=[]
 for(const [scenario,fee,late] of [['sinCosto',0,false],['base',.001,false],['doble',.002,false],['tarde',.002,true]]){
  const tape=late?sample.map(([t,,c])=>[t,c,c]):sample
  for(const model of models){
   const results=Array.from({length:298},(_,d)=>run(tape.slice(d*24,d*24+WARM+720),model,fee))
   if(model==='28d')slow[scenario]=results.map(x=>x.netEquity)
   const separate=results.filter((_,d)=>d%30===0)
   out.push({model,scenario,...summary(results),ten:summary(separate),balances:separate.map(x=>x.netEquity)})
  }
 }
 return out
}
function blend(left,right){
 if(left.length!==right.length||!left.length)throw Error('Ventanas incompatibles')
 const both=left.map((x,i)=>Math.round((Math.round(x*100)+Math.round(right[i]*100))/2)/100)
 const result=a=>{
  const {dd,halts,...rest}=summary(a.map(netEquity=>({netEquity,maxDrawdownPct:0})))
  return rest
 }
 return {...result(both),ten:result(both.filter((_,i)=>i%30===0))}
}
if(require.main===module){
 const slow={}

 const report={mode:'PAPER',orders:0}
 for(const id of ['cryETHUSD','cryBTCUSD']){
  const data=require('./data/'+id+'-prev.json').concat(require('./data/'+id+'.json'))
  slow[id]={}
  report[id]=backtest(data,slow[id])
 }
 report.mix28=Object.fromEntries(Object.keys(slow.cryETHUSD).map(k=>[k,blend(slow.cryETHUSD[k],slow.cryBTCUSD[k])]))
 console.log(JSON.stringify(report,null,2))
}
module.exports={decision,run,summary,backtest,blend}
