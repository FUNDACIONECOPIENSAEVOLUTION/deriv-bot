'use strict'
// Prueba en datos públicos. Sin cuenta, orden ni acceso a fondos.
const fs=require('node:fs')
function replay(prices,times){
 if(prices.length!==times.length||prices.length<100||prices.some((x,i)=>!(Number.isFinite(x)&&x>0&&Number.isInteger(times[i]))||i&&times[i]<=times[i-1]))throw Error('Ticks inválidos')
 let n=0,w=0,ties=0,skipped=0
 for(let i=10;i+6<prices.length;i+=7){
  let sign=Math.sign(prices[i]-prices[i-10])
  if(!sign||times[i+6]-times[i-10]!==16){skipped++;continue}
  let change=sign*(prices[i+6]-prices[i+1])
  w+=Number(change>0);ties+=Number(change===0);n++
 }
 return {n,w,ties,skipped,net:Number((1.88*w-n).toFixed(2))}
}
if(require.main===module){
 const symbols=['1HZ75V','1HZ10V','1HZ50V','1HZ100V','1HZ25V','1HZ15V']
 const ws=new WebSocket('wss://api.derivws.com/trading/v1/options/ws/public')
 const timer=setTimeout(()=>{throw Error('Tiempo de espera agotado')},180000)
 const end=Number(process.argv[2]||Math.floor(Date.now()/1000)-10)
 const ask=()=>ws.send(JSON.stringify({ticks_history:symbols[0],style:'ticks',end,count:2000}))
 ws.onopen=ask
 ws.onmessage=e=>{
  const d=JSON.parse(e.data)
  if(!d.history||d.echo_req.ticks_history!==symbols[0])throw Error(d.error?.message||'Respuesta incorrecta')
  const {prices,times}=d.history
  const k=symbols.shift(),r=replay(prices.map(Number),times.map(Number))
  console.log(JSON.stringify({symbol:k,first:times[0],last:times.at(-1),...r}))
  fs.mkdirSync('data',{recursive:true})
  fs.writeFileSync('data/'+k+'-'+end+'.json',JSON.stringify(d.history))
  if(symbols.length)setTimeout(ask,3500)
  else{clearTimeout(timer);ws.close()}
 }
}
module.exports=replay
