'use strict'
// Simulación local en dólares. No envía órdenes ni accede a cuentas.
const fs=require('node:fs')
const path=require('node:path')
const {prepare}=require('./lab.cjs')
const start=Date.parse('2026-02-01T00:00:00-05:00')/1000
const stop=Date.parse('2026-12-26T00:00:00-05:00')/1000
const day=86400
const date=t=>new Date(t*1000).toISOString().slice(0,10)
function daily(a,s,rule,cost=.001,longOnly=false){
 const hold=rule==='lenta'?48:120
 const first=a.findIndex(x=>x[0]>=start)
 if(first<30||a.at(-1)[0]<stop-4*day)throw Error('Historial insuficiente')
 let i=first,cash=50,pos=null,peak=50,stopped=false,values=[]
 for(let d=start;d<stop;d+=day){
  while(i<a.length&&a[i][0]<d+day){
   const [,open,close]=a[i]
   const side=s[i][rule]
   if(!stopped&&!pos&&side&&(!longOnly||side>0)){
    const size=cash*.1
    pos={open,size,side,end:i+hold-1}
   }
   if(pos){
    const {open:entry,size,side,end}=pos
    const ratio=close/entry
    pos.net=size*(side*(ratio-1)-cost*(1+ratio))
    if(i===end){
     cash+=pos.net
     pos=null
     peak=Math.max(peak,cash)
     if(cash<=peak*.9)stopped=true
    }
   }
   i++
  }
  // Valor neto si se cerrara la posición al último precio disponible.
  // La comisión hipotética no se descuenta repetidamente del efectivo.
  values.push([date(d),Math.round(100*(cash+(pos?.net??0)))])
 }
 return values
}
function stats(values,initial=5000){
 let prev=initial,peak=prev,down=0,up=0,dd=0,worst=0,streak=0,longest=0
 for(const [,v] of values){
  const delta=v-prev
  up+=Number(delta>0);down+=Number(delta<0)
  streak=delta<0?streak+1:0
  longest=Math.max(longest,streak)
  worst=Math.min(worst,delta)
  peak=Math.max(v,peak);dd=Math.max(dd,1-v/peak)
  prev=v
 }
 return {up,down,flat:values.length-up-down,last:prev/100,worst:worst/100,dd:+(dd*100).toFixed(2),longest}
}
function main(){
 const series=[]
 for(const [id,name] of Object.entries({cryBTCUSD:'Bitcoin',cryETHUSD:'Ethereum',OTC_SPC:'US 500',OTC_NDX:'US Tech 100'})){
  const a=JSON.parse(fs.readFileSync(path.join(__dirname,'data',id+'.json')))
  const s=prepare(a)
  if(id.startsWith('cry')&&a.some((r,i)=>i&&r[0]-a[i-1][0]!==3600))throw Error('Hueco en precios')
  for(const rule of ['lenta','canal'])for(const only of [false,true])for(const cost of [0,.001,.002]){
   const values=daily(a,s,rule,cost,only)
   const summary=stats(values)
   const cut=values.findIndex(x=>x[0]==='2026-10-01')
   const recent=stats(values.slice(cut),values[cut-1][1])
   series.push({name,rule,only,cost,summary,recent,octStart:values[cut-1][1]/100,values:values.map(x=>x[1])})
   if(cost===.001&&!only)console.log(name,rule,JSON.stringify(summary),'Oct-dic',((recent.last-values[cut-1][1]/100)).toFixed(2))
  }
 }
 const source=fs.readFileSync(path.join(__dirname,'diario50.template.html'),'utf8')
 fs.writeFileSync(path.join(__dirname,'AURUM-diario.html'),source.replace('/*DATOS*/',JSON.stringify(series)))
}
if(require.main===module)main()
module.exports={daily,stats,start,stop}
