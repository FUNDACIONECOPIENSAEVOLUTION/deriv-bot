'use strict'
// Experimentos PAPER sin API de cuentas. Cada escenario empieza con 50 USD.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {prepare}=require('./lab.cjs')
const {stats,daily,start,stop}=require('./diario50.cjs')
const day=86400,split=Date.parse('2026-09-01T00:00:00-05:00')/1000
const fromJan=start-31*day
const marketNames=['ETH','BTC','T100']
const rules=['Canal 120','Lenta 48','Canal con salida','Filtro 72','Mensual','Mensual solo compra']
function compile(a){
 const s=prepare(a)
 const index=new Map()
 for(let i=0;i<a.length;i++){
  const d=start+day*Math.floor((a[i][0]-start)/day)
  if(!index.has(d))index.set(d,i)
  if(i<30)continue
  const last=a[i-1][2],p=a.slice(i-11,i-1).map(r=>r[2])
  s[i].reverse=last<Math.min(...p)?-1:last>Math.max(...p)?1:0
  s[i].trend=i>=73?Math.sign(last-a[i-73][2]):0
 }
 // Señal de 28 días naturales. Usa solo cierres ya observados.
 let back=0
 for(let i=30;i<a.length;i++){
  const t=a[i][0]-28*day
  while(back+1<i&&a[back+1][0]+3600<=t)back++
  s[i].month=a[back][0]+3600<=t?Math.sign(a[i-1][2]-a[back][2]):0
 }
 return {a,s,index}
}
function run(m,rule,from,to,cost=.001,initial=50){
 const {a,s,index}=m
 let i,capital=initial,peak=initial,halt=false,open=null,next=from
 let curve=[],profits=[],fees=0
 function exit(price){
  const {entry,size,side}=open,ratio=price/entry
  const fee=size*cost*(1+ratio),net=size*side*(ratio-1)-fee
  capital+=net;fees+=fee;profits.push(net);open=null
  peak=Math.max(peak,capital)
  if(capital<=peak*.9)halt=true
 }
 for(let d=from;d<to;d+=day){
  if(i===undefined&&index.has(d))i=index.get(d)
  while(i!==undefined&&i<a.length&&a[i][0]<d+day){
   const [t,o,c]=a[i],sig=s[i]
   let closed=false
   if(open&&rule>=4&&t>=next)exit(o)
   if(open&&rule===2&&sig.reverse===-open.side){
    exit(o);closed=true
   }
   if(!halt&&!open&&!closed){
    let side=sig.canal
    if(rule===1)side=sig.lenta
    if(rule===3&&side!==sig.trend)side=0
    if(rule>=4){
     side=0
     if(t>=next){
      next=t+28*day
      side=rule===5?Math.max(0,sig.month):sig.month
     }
    }
    if(side)open={entry:o,side,size:capital*.1,end:i+(rule===1?48:120)-1}
   }
   if(open&&(rule<4?i===open.end:t+3600>=next))exit(c)
   i++
  }
  // Si el mercado cerró antes de la fecha de revisión, usar la apertura siguiente.
  let value=capital
  if(open){
   const ratio=a[i-1][2]/open.entry
   value+=open.size*(open.side*(ratio-1)-cost*(1+ratio))
  }
  curve.push(value)
 }
 if(open)exit(a[i-1][2])
 return {curve,profits,fees}
}
function scenario(markets,k,rule,from,to,cost){
 const basket=k===3
 const parts=(basket?markets:[markets[k]]).map(m=>run(m,rule,from,to,cost,basket?50/3:50))
 const values=parts[0].curve.map((_,i)=>[i,Math.round(100*parts.reduce((sum,p)=>sum+p.curve[i],0))])
 const a=stats(values),profits=parts.flatMap(p=>p.profits)
 const best=profits.filter(x=>x>0).sort((a,b)=>b-a).slice(0,3)
 return {...a,n:profits.length,w:profits.filter(x=>x>0).length,fees:+parts.reduce((s,p)=>s+p.fees,0).toFixed(3),
 minus3:+(a.last-best.reduce((s,x)=>s+x,0)).toFixed(2),curve:values.map(x=>x[1])}
}
function main(){
 const markets=['cryETHUSD','cryBTCUSD','OTC_NDX'].map(id=>{
  const read=n=>JSON.parse(fs.readFileSync(path.join(__dirname,'data',id+n+'.json')))
  const a=read('-prev').concat(read(''))
  assert(a[30][0]<fromJan&&a.at(-1)[0]>stop-4*day)
  if(id!=='OTC_NDX')assert(a.slice(2).every((r,i)=>r[0]-a[i+1][0]===3600))
  return compile(a)
 })
 const report=[]
 for(const [r,rule] of rules.entries())for(let k=0;k<4;k++){
  const test=(f,t,c=.001)=>scenario(markets,k,r,f,t,c)
  const base=test(start,stop)
  if(k<3&&r<2)assert.equal(base.last,stats(daily(markets[k].a,markets[k].s,r?'lenta':'canal')).last)
  const small=(f,t,c)=>{const {curve,...result}=test(f,t,c);return result}
  const windows=[30,90].map(days=>{
   const balances=[]
   for(let d=start;d+days*day<=stop;d+=day)balances.push(test(d,d+days*day).last)
   balances.sort((a,b)=>a-b)
   return {days,n:balances.length,pos:balances.filter(x=>x>50).length,loss:balances.filter(x=>x<50).length,
    median:balances[Math.floor(balances.length/2)],min:balances[0],max:balances.at(-1)}
  })
  const months=Array.from({length:12},(_,i)=>i===0&&r>=4?null:test(Date.UTC(2026,i,1,5)/1000,Math.min(stop,Date.UTC(2026,i+1,1,5)/1000)).last)
  const phases=Array.from({length:28},(_,i)=>test(start+i*day,start+(i+300)*day).last)
  const result={phases,name:marketNames[k]||'Cesta',rule,base,windows,months,train:small(start,split),validation:small(split,stop),
    stress:small(start,stop,.002),noCost:small(start,stop,0)}
  report.push(result)
  console.log(result.name,rule,base.last,base.w+'/'+base.n,base.down,base.dd,base.minus3,result.train.last,result.validation.last,result.stress.last,months[0],windows.map(w=>[w.pos,w.median,w.min].join('/')).join(' '))
 }
 fs.writeFileSync(path.join(__dirname,'data','estrategias.json'),JSON.stringify(report))
 const html=fs.readFileSync(path.join(__dirname,'informe.template.html'),'utf8')
 fs.writeFileSync(path.join(__dirname,'AURUM-estrategias.html'),html.replace('/*DATOS*/',JSON.stringify(report)))
}
if(require.main===module)main()
module.exports={compile,run,scenario}
