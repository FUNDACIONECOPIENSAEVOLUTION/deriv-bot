'use strict'
// Descarga adicional previa a la muestra de febrero. Los datos antiguos pueden caducar.
const fs=require('node:fs'),path=require('node:path')
const ids=['cryBTCUSD','cryETHUSD','OTC_NDX']
const ws=new WebSocket('wss://api.derivws.com/trading/v1/options/ws/public')
const timer=setTimeout(()=>{throw Error('Tiempo agotado')},120000)
function ask(){
 const id=ids[0],start=require('./data/'+id+'.json')[0][0]
 ws.send(JSON.stringify({ticks_history:id,style:'candles',granularity:3600,count:900,end:start-1,adjust_start_time:1}))
}
ws.onopen=ask
ws.onmessage=e=>{
 const d=JSON.parse(e.data),id=ids.shift()
 if(!d.candles?.length||d.echo_req.ticks_history!==id)throw Error(d.error?.message||'Historial ausente')
 const rows=d.candles.map(c=>[+c.epoch,+c.open,+c.close])
 if(rows.at(-1)[0]>=require('./data/'+id+'.json')[0][0])throw Error('Solapamiento')
 console.log(id,rows.length,new Date(rows[0][0]*1000),new Date(rows.at(-1)[0]*1000))
 fs.writeFileSync(path.join(__dirname,'data',id+'-prev.json'),JSON.stringify(rows),{flag:'wx'})
 if(ids.length)setTimeout(ask,3500)
 else{clearTimeout(timer);ws.close()}
}
