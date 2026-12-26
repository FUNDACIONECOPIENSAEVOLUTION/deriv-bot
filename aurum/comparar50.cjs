'use strict'
// Comparación retrospectiva local. No abre sockets ni se conecta a cuentas.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {prepare,simulate}=require('./lab.cjs')
const usd=x=>x.toFixed(2)
function run(a,s,rule,from,to,cost,offset=0,spot=false){
 const hold=rule==='lenta'?48:120
 let cash=50,peak=cash,dd=0,n=0,w=0,short=0,stopped=false
 const start=a.findIndex(r=>r[0]>=from)
 if(start<30)throw Error('Falta historial previo')
 for(let i=start+offset;i+hold<=a.length;i++){
  const j=i+hold-1
  if(a[j][0]>=to)break
  const side=s[i][rule]
  if(!side||(spot&&side<0))continue
  const ratio=a[j][2]/a[i][1]
  const net=cash*.1*(side*(ratio-1)-cost*(1+ratio))
  cash+=net;n++;w+=Number(net>0);if(side<0)short+=net
  peak=Math.max(peak,cash);dd=Math.max(dd,1-cash/peak)
  if(dd>=.1){stopped=true;break}
  i=j
 }
 return {cash,n,w,dd,short,stopped}
}
const feb=Date.parse('2026-02-01')/1000,oct=Date.parse('2026-10-01')/1000
const datasets=[]
for(const [id,name] of Object.entries({cryBTCUSD:'Bitcoin',cryETHUSD:'Ethereum',OTC_SPC:'US 500',OTC_NDX:'US Tech 100'})){
 const a=JSON.parse(fs.readFileSync(path.join(__dirname,'data',id+'.json'))),s=prepare(a)
 for(const rule of ['lenta','canal']){
  const duration=rule==='lenta'?48:120
  const results=[0,.001,.002].map(cost=>{
   const base=run(a,s,rule,feb,Infinity,cost)
   const ref=simulate(a,s,rule,feb,Infinity,cost)
   assert(Math.abs(base.cash-ref.total/10)<1e-7)
   const offsets=Array.from({length:8},(_,k)=>run(a,s,rule,feb,Infinity,cost,k*duration/8).cash)
   return {base,offsets,late:run(a,s,rule,oct,Infinity,cost),long:run(a,s,rule,feb,Infinity,cost,0,true)}
  })
  datasets.push({name,rule,duration,results})
  const {base,late,offsets,long}=results[1]
  console.log(name,rule,usd(base.cash),base.w,base.n,usd(base.short),usd(late.cash),usd(long.cash),offsets.filter(x=>x>50).length,usd(Math.min(...offsets)),usd(Math.max(...offsets)))
 }
}
const html=`<!doctype html><html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>AURUM · Prueba de USD 50</title><style>
body{margin:auto;padding:4vw;max-width:1000px;background:#0a1928;color:#ecf2fa;font:16px/1.5 system-ui}h1{line-height:1.1;font-size:clamp(28px,5vw,48px)}p,small{color:#b3c7d7}b,header{color:#80e7ce}select,article{padding:15px;border-radius:12px;color:inherit;background:#12293d;border:1px solid #325167}select{font:inherit;padding:8px}main{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,350px),1fr));gap:16px;margin:22px 0}h2{margin:0;font-size:20px}strong{display:block;font-size:29px}em{font-style:normal;color:#ffbc9b}summary{cursor:pointer}article p{margin:8px 0}details{border-top:1px solid #325167;padding-top:8px}</style>
<header>AURUM · PAPER · 26 DIC 2026</header><h1>¿Qué pasó con USD 50?</h1>
<p>Cada escenario parte de USD 50 virtuales. Mantener el efectivo deja USD 50. Los resultados son independientes. Sin conexión al bróker.</p>
<label>Costo supuesto por lado <select id="cost"><option>0 %</option><option selected>0,10 %</option><option>0,20 %</option></select></label>
<main></main>
<h2>Cómo leer el resultado</h2>
<p>Febrero a diciembre de 2026, hasta la última vela disponible del 24 para los índices y del 26 para las criptomonedas. La prueba desde octubre vuelve a iniciar con USD 50. Los períodos se solapan y ya se habían examinado. El ejercicio es exploratorio.</p>
<p>Se simula una posición del 10 % del saldo, alcista o bajista, sin apalancamiento. Lenta compara las medias de 8 y 21 cierres y mantiene 48 velas. Canal sigue rupturas de los 20 cierres anteriores y mantiene 120 velas. Las señales usan datos previos. Entrada en la apertura siguiente y salida al cierre. La variante solo alcista omite señales bajistas. No se modelan financiación, ejecución real ni mínimos de Deriv.</p>
<p>La caída máxima se mide entre cierres de posiciones. La simulación se detiene al detectar una caída del 10 %, que puede excederse. Los ocho inicios se desplazan en pasos de un octavo del período de tenencia. Comparten precios y algunas entradas, por lo que no son ocho pruebas independientes. Los saldos no predicen rendimientos futuros.</p>
<script>const data=${JSON.stringify(datasets)},sel=document.querySelector('select'),money=v=>'USD '+v.toFixed(2)
function draw(){document.querySelector('main').innerHTML=data.map(d=>{
 const {base:x,offsets:o,long,late}=d.results[sel.selectedIndex]
 return '<article><h2>'+d.name+' · '+d.rule+' ('+d.duration+')</h2><strong>'+(x.cash>50?'<b>'+money(x.cash)+'</b>':'<em>'+money(x.cash)+'</em>')+'</strong>'+x.w+' aciertos de '+x.n+' · Caída máxima '+(100*x.dd).toFixed(2)+' %'+(x.stopped?' · Detenida':'')+'<p>Solo alcista · '+money(long.cash)+'<br>Reinicio en octubre · '+money(late.cash)+'<br>Inicios con ganancia · '+o.filter(v=>v>50).length+' de 8</p><details><summary>Ver los ocho saldos finales</summary>'+o.map((v,i)=>'Desfase de '+i*d.duration/8+' velas · '+money(v)).join('<br>')+'</details></article>'
}).join('')}
sel.onchange=draw;draw()</script></html>`
fs.writeFileSync(path.join(__dirname,'AURUM-50.html'),html)
