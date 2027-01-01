'use strict'
// PAPER-ETH-1. Sin credenciales, cuentas, órdenes ni cambios de modo.
const fs=require('node:fs'),path=require('node:path')
const H=3600,PERIOD=672,WARM=673,START=Date.parse('2026-12-26T20:00:00Z')/1000
const FINISH=START+6*PERIOD*H
const iso=t=>new Date(t*1000).toISOString()
const cents=x=>Math.round(x*100)/100
const check=(v,message)=>{if(!v)throw Error(message)}
function validate(rows,start,end){
 check(Number.isInteger(start/H)&&end>=start&&rows.length===(end-start)/H,'Cantidad de velas incorrecta')
 rows.forEach(([t,o,c],i)=>{
  check(t===start+i*H,'Vela duplicada, atrasada o ausente')
  check([o,c].every(v=>Number.isFinite(v)&&v>0),'Precio inválido')
 })
}
function signal(rows,i,model){
 check(i>=WARM,'Falta historial')
 const last=rows[i-1][2]
 if(model==='28d')return Math.sign(last-rows[i-1-PERIOD][2])
 check(model==='canal120','Modelo desconocido')
 const closes=rows.slice(i-21,i-1).map(x=>x[2])
 return last>Math.max(...closes)?1:last<Math.min(...closes)?-1:0
}
function evaluate(rows,model,fee){
 let balance=50,peak=50,maxDD=0,position=null,paused=false,halted=false
 let day='',opening=50,equity=50,wins=0,losses=0,ups=0,downs=0,flats=0
 const ledger=[],blocks=[]
 for(let i=WARM;i<rows.length;i++){
  const [t,o,c]=rows[i],k=i-WARM
  const date=iso(t-5*H).slice(0,10)
  if(day!==date){day=date;opening=equity;paused=false}
  if(!position&&!halted&&!paused&&(model==='canal120'||k%PERIOD===0)){
   const side=signal(rows,i,model)
   if(side)position={entry:iso(t),side,price:o,size:balance*.10,exitAt:i+(model==='28d'?PERIOD:120)-1}
  }
  if(position){
   const p=position,r=c/p.price
   const net=p.size*(p.side*(r-1)-fee*(1+r))
   equity=balance+net
   check(Number.isFinite(equity),'Saldo inválido')
   peak=Math.max(peak,equity)
   maxDD=Math.max(maxDD,1-equity/peak)
   if(maxDD>=.05)halted=true
   if(opening-equity>=.50)paused=true
   if(halted||paused||i===p.exitAt){
    balance=equity;wins+=Number(net>0);losses+=Number(net<0)
    ledger.push({entry:p.entry,exit:iso(t+H),side:p.side,pnl:cents(net),reason:halted?'caida':paused?'diario':'plazo'})
    position=null
   }
  }
  if((t+H-5*H)%86400===0&&k>=23){
   const diff=cents(equity)-cents(opening)
   ups+=Number(diff>0);downs+=Number(diff<0);flats+=Number(diff===0)
  }
  if((k+1)%PERIOD===0)blocks.push(cents(equity))
 }
 return {model,feePerSide:fee,netEquity:cents(equity),closedBalance:cents(balance),
  maxDrawdownPct:cents(maxDD*100),wins,losses,open:!!position,paused,halted,
  fullDays:{ups,downs,flats},blocks,ledger}
}
function request(end,count){
 return new Promise((resolve,reject)=>{
  const ws=new WebSocket('wss://api.derivws.com/trading/v1/options/ws/public')
  let done=false
  const timer=setTimeout(()=>finish(Error('Tiempo agotado')),30000)
  function finish(err,result){if(done)return;done=true;clearTimeout(timer);ws.close();if(err)reject(err);else resolve(result)}
  ws.onerror=()=>finish(Error('Fallo de conexión pública'))
  ws.onclose=()=>finish(Error('Conexión interrumpida'))
  ws.onopen=()=>ws.send(JSON.stringify({ticks_history:'cryETHUSD',style:'candles',granularity:H,end:end-1,count}))
  ws.onmessage=e=>{
   try{
    const d=JSON.parse(e.data)
    check(!d.error&&d.echo_req?.ticks_history==='cryETHUSD'&&Array.isArray(d.candles),'Respuesta pública inválida')
    const a=d.candles.map(x=>[x.epoch,x.open,x.close])
    validate(a,end-count*H,end)
    finish(null,a)
   }catch(err){finish(err)}
  }
 })
}
async function load(end,fetchPage=request){
 const start=START-WARM*H
 check(end>=start+H&&end<=FINISH,'Corte inválido')
 const rows=[]
 for(let t=start;t<end;){
  const n=Math.min(1800,(end-t)/H)
  if(rows.length)await new Promise(r=>setTimeout(r,1500))
  const page=await fetchPage(t+n*H,n)
  validate(page,t,t+n*H)
  rows.push(...page);t+=n*H
 }
 validate(rows,start,end)
 return rows
}
function report(rows,end){
 validate(rows,START-WARM*H,end)
 const hours=Math.max(0,rows.length-WARM)
 return {protocol:'PAPER-ETH-1',mode:'PAPER',orders:0,realEnabled:false,start:iso(START),endExclusive:iso(end),
  status:hours===0?'PREPARACION':end===FINISH?'FIN DE PRUEBA':'EN OBSERVACION',
  hours,cashUSD:50,results:['28d','canal120'].flatMap(m=>[.001,.002].map(f=>evaluate(rows,m,f)))}
}
async function main(){
 // Calcular siempre desde el ancla. Repetir la misma hora no duplica operaciones.
 const end=Math.min(FINISH,Math.floor((Date.now()/1000-90)/H)*H)
 const rows=await load(end)
 const r=report(rows,end)
 const dir=path.join(__dirname,'data','paper-eth-1')
 fs.mkdirSync(dir,{recursive:true})
 const dest=path.join(dir,end+'.json')
 const content=JSON.stringify(r,null,2)
 if(fs.existsSync(dest))check(fs.readFileSync(dest,'utf8')===content,'Diferencia con el corte guardado. Revisar datos')
 else{
  const tmp=dest+'.'+process.pid+'.tmp'
  try{fs.writeFileSync(tmp,content,{flag:'wx'});fs.linkSync(tmp,dest)}
  finally{fs.rmSync(tmp,{force:true})}
 }
 console.log(content)
 return end
}
if(require.main===module){
 const watch=process.argv.includes('--watch')
 async function cycle(){
  try{
   const end=await main()
   if(watch&&end<FINISH)setTimeout(cycle,3600000-Date.now()%3600000+125000)
  }catch(e){
   console.error('PAPER suspendido. Sin resultado nuevo.',e.message)
   if(watch)setTimeout(cycle,300000)
   else process.exitCode=1
  }
 }
 cycle()
}
module.exports={validate,signal,evaluate,load,report,START,FINISH,H,WARM,PERIOD}
