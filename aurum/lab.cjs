'use strict'
const fs=require('node:fs')
const symbols=['cryBTCUSD','cryETHUSD','OTC_SPC','OTC_NDX']
const mean=a=>a.reduce((s,x)=>s+x,0)/a.length
function signals(p){
 const avg=mean,prices=p
 var recent=prices.slice(-30),fast=avg(prices.slice(-8)),slow=avg(prices.slice(-21));var deltas=[];for(var i=1;i<prices.length;i++)deltas.push(prices[i]-prices[i-1]);var p14=deltas.slice(-14),up=avg(p14.map(function(x){return Math.max(0,x)})),down=avg(p14.map(function(x){return Math.max(0,-x)}));var rsi=up===0&&down===0?50:down===0?100:100-100/(1+up/down);var returns=[];for(var k=1;k<recent.length;k++){if(recent[k-1]!==0)returns.push((recent[k]/recent[k-1]-1)*100)}var rm=avg(returns);var vol=Math.sqrt(avg(returns.map(function(r){return Math.pow(r-rm,2)})));var diff=(fast/slow-1)*100;var trendDir=diff>.002?1:diff<-.002?-1:0;var momDir=rsi>=54&&rsi<=75?1:rsi<=46&&rsi>=25?-1:0;var highVol=vol>.45;var direction=!highVol&&trendDir&&trendDir===momDir?trendDir:0;
 const range=p.slice(-21,-1),last=p.at(-1)
 return {lenta:Math.sign(fast-slow),canal:last>Math.max(...range)?1:last<Math.min(...range)?-1:0,base:direction,ruptura:last>Math.max(...range)?1:last<Math.min(...range)?-1:0,
 reversion:rsi<25?1:rsi>75?-1:0,tendencia:Math.sign(fast-slow)}
}
function withdrawal(cash,target){
 if(cash<target)return {cash,target,out:0}
 const out=Math.round(cash*10)/100
 return {cash:cash-out,target:target+1000,out}
}
function prepare(rows){
 if(rows.length<200||rows.some(([t,o,c],i)=>![t,o,c].every(v=>Number.isFinite(v)&&v>0)||i&&t<=rows[i-1][0]))throw Error('Historial inválido')
 return rows.map((r,i)=>i<30?null:signals(rows.slice(i-30,i).map(x=>x[2])))
}
function simulate(rows,s,name,from,to,cost=.001){
 let cash=500,peak=cash,dd=0,target=1000,paid=0,wins=0,n=0,fees=0,ledger=[]
 const hold=({base:1,lenta:48,canal:120})[name]||6
 for(let i=30;i+hold<=rows.length;i++){
 const j=i+hold-1,entry=rows[i],exit=rows[j]
 if(entry[0]<from||exit[0]>=to||!s[i][name])continue
 const side=s[i][name],size=cash*.1,ratio=exit[2]/entry[1],fee=cost*size*(1+ratio)
 const net=size*side*(ratio-1)-fee
 cash+=net;fees+=fee;n++;wins+=Number(net>0)
 const w=withdrawal(cash,target)
 cash=w.cash;target=w.target;paid+=w.out
 peak=Math.max(peak,cash+paid);dd=Math.max(dd,1-(cash+paid)/peak)
 ledger.push([entry[0],exit[0],side,entry[1],exit[2],size,fee,net,cash,w.out])
 if(dd>=.1)break
 i=j
 }
 return {n,wins,rate:n?wins/n:0,total:cash+paid,paid,dd,fees,ledger}
}
const fmt=x=>x.toFixed(2)
function main(){
 let report=['# AURUM · Resultados en USD virtuales','','Selección del 1 de febrero al 30 de septiembre de 2026. Evaluación desde el 1 de octubre hasta el 26 de diciembre a las 16:59 UTC. Cada fila comienza con 500 USD.','','| Mercado | Regla | Selección USD | Operaciones evaluación | Aciertos | % neto ganador | Final sin costos | Final con costos | Caída máxima | Retiros |','|---|---|---:|---:|---:|---:|---:|---:|---:|---:|'],trades=['mercado,regla,entrada_epoch,vela_salida_epoch,direccion,apertura,cierre,exposicion,costo,neto,saldo,retiro']
 let results=[]
 for(const symbol of symbols){
 let rows=JSON.parse(fs.readFileSync('data/'+symbol+'.json')),s=prepare(rows)
 console.log(symbol,rows.length,new Date(rows[0][0]*1000),new Date(rows.at(-1)[0]*1000))
 for(const name of Object.keys(s[30])){
 const run=(a,b,c)=>simulate(rows,s,name,a,b,c)
 const cut=Date.parse('2026-10-01')/1000
 const dev=run(Date.parse('2026-02-01')/1000,cut),r=run(cut,Infinity),free=run(cut,Infinity,0)
 results.push({symbol,name,dev:dev.total,n:dev.n,final:r.total})
 report.push('| '+[symbol,name,fmt(dev.total),r.n,r.wins,fmt(r.rate*100),fmt(free.total),fmt(r.total),fmt(100*r.dd)+'%',fmt(r.paid)].join(' | ')+' |')
 for(const row of r.ledger)trades.push([symbol,name,...row].join(','))
 }}
 const pick=results.filter(x=>x.n>=100&&x.dev>500).sort((a,b)=>b.dev-a.dev)[0]
 report.push('',pick?'Mayor saldo en selección con 100 operaciones o más y ganancia positiva, '+pick.symbol+' / '+pick.name+'. Saldo en evaluación USD '+fmt(pick.final)+'.':'Ninguna regla supera el filtro de selección. Se conserva el efectivo.')
 fs.writeFileSync('Resultados.md',report.join('\n')+'\n')
 fs.writeFileSync('Operaciones.csv',trades.join('\n')+'\n')
}
if(require.main===module)main()
module.exports={withdrawal,prepare,simulate}
