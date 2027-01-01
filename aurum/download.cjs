const fs=require('node:fs')
fs.mkdirSync('data',{recursive:true})
const symbols=['cryBTCUSD','cryETHUSD','OTC_SPC','OTC_NDX'].filter(k=>!fs.existsSync('data/'+k+'.json'))
if(!symbols.length)process.exit(0)
const ws=new WebSocket('wss://api.derivws.com/trading/v1/options/ws/public')
let end=1798304399,rows=[],pages=0
const timer=setTimeout(()=>{throw Error('Tiempo agotado')},600000)
function ask(){ws.send(JSON.stringify({ticks_history:symbols[0],style:'candles',granularity:3600,count:2000,end,adjust_start_time:1}))}
ws.onopen=ask
ws.onmessage=e=>{
 const d=JSON.parse(e.data)
 if(d.error?.message?.includes('rate limit')){setTimeout(ask,65000);return}
 if(!d.candles?.length||d.echo_req.ticks_history!==symbols[0])throw Error(d.error?.message||'Serie ausente')
 let a=d.candles.map(c=>[+c.epoch,+c.open,+c.close]).filter(r=>r[0]<=end)
 if(!a.length)throw Error('Sin avance')
 rows=a.concat(rows);end=a[0][0]-1
 console.log(symbols[0],++pages,a.length,new Date(end*1000))
 if(pages===4){
 fs.writeFileSync('data/'+symbols.shift()+'.json',JSON.stringify(rows));end=1798304399;rows=[];pages=0
 }
 if(symbols.length)setTimeout(ask,7000)
 else{clearTimeout(timer);ws.close()}
}
