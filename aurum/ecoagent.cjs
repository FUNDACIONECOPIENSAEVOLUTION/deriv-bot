'use strict'
const http=require('node:http')
const fs=require('node:fs')
const path=require('node:path')
const {execFile}=require('node:child_process')
const host='127.0.0.1:8726'
const page=`<!doctype html><html lang="es"><meta charset=utf-8><meta name=viewport content="width=device-width, initial-scale=1">
<title>AURUM | Simulador</title><style>
body{background:#0b1928;color:#eaf4ff;font:16px/1.5 system-ui;max-width:820px;margin:6vh auto;padding:18px}
section{padding:20px;border:1px solid #325068;background:#12263b;border-radius:16px;margin:16px 0}
h1,h2{margin:6px 0}h2{font-size:19px}small{color:#81e8cd}p{color:#bcd0de}
button{color:#082631;background:#82e7cb;border:none;border-radius:9px;padding:14px;font:bold 16px system-ui}
button:disabled{opacity:.55}pre{font:15px/1.6 system-ui;white-space:pre-wrap}#stats{font-weight:600;font-size:20px}
</style>
<small>AURUM · PAPER · SOLO DATOS PÚBLICOS</small><h1>Impulso a cinco ticks</h1>
<section><h2>Última ventana guardada por auto.cjs</h2><p id="when"></p><div id="stats"></div>
<p>Se actualiza cada 15 segundos. Un registro previo no confirma que el proceso siga activo.</p></section>
<section><h2>Prueba manual independiente</h2><p>Si auto.cjs está activo, basta con observar el historial.</p>
<p id="timer" role="status"></p><button id="simulate-paper" type="button" disabled>Ejecutar simulación PAPER</button>
<pre id="paper-result" role="status"></pre></section>
<p>Seis índices sintéticos. USD 1 virtual por señal y USD 0,88 de beneficio supuesto por acierto. El neto suma pruebas independientes. Sin cuentas ni órdenes.</p>
<script>
const $=id=>document.getElementById(id),b=$('simulate-paper'),out=$('paper-result')
let ready=false,pending=false,until=0,running=false
function summary(v){return v.w+' de '+v.n+' aciertos · '+(100*v.w/v.n).toFixed(2)+' % · Neto virtual USD '+v.netUSD.toFixed(2)+' · 0 órdenes'}
function render(){
 const s=Math.max(0,Math.ceil((until-Date.now())/1000))
 b.disabled=!ready||pending||running||s>0
 $('timer').textContent=!ready?'Sin conexión al panel':pending||running?'Prueba en curso…':s?'Pausa de 35 minutos. Faltan '+Math.floor(s/60)+' min '+s%60+' s.':'Disponible'
}
async function refresh(){
 try{
  const r=await fetch('/status'),v=await r.json()
  running=v.busy;until=Date.now()+v.waitMs;ready=true
  $('stats').textContent=v.latest?summary(v.latest):v.notice
  $('when').textContent=v.latest?new Date(v.latest.end*1000).toLocaleString('es-CO'):''
 }catch{ready=false}
 render()
}
b.onclick=async()=>{
 pending=true;render()
 try{const r=await fetch('/paper',{method:'POST',headers:{'X-Paper':'1'}})
 out.textContent=r.ok?summary(await r.json()):r.status+' · '+await r.text()
 }catch{out.textContent='Servidor local sin respuesta'}
 finally{pending=false;await refresh()}
}
refresh();setInterval(refresh,15000);setInterval(render,1000)
</script></html>`
function readLatest(dir){
 try{
  const v=JSON.parse(fs.readFileSync(path.join(dir,'data','paper.ndjson'),'utf8').trim().split(/\r?\n/).at(-1))
  const {mode,orders,n,w,end,net}=v
  if(mode!=='PAPER'||orders!==0||!Number.isSafeInteger(n)||n<1||!Number.isSafeInteger(w)||w<0||w>n||
   !Number.isSafeInteger(end)||end<1||end>Date.now()/1000+60||!Number.isFinite(net))throw Error()
  return {latest:{mode,orders,n,w,end,netUSD:net}}
 }catch(e){return {notice:e.code==='ENOENT'?'Sin registros automáticos todavía':'No se pudo validar la última línea del historial'}}
}
function create({dir=__dirname,run=execFile,now=Date.now}={}){
 let busy=false,until=0
 return function handler(req,res){
  res.setHeader('Cache-Control','no-store')
  res.setHeader('Content-Security-Policy',"default-src 'none'; frame-ancestors 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; connect-src 'self'")
  res.setHeader('Content-Type','text/plain; charset=utf-8')
  const fail=(code,msg='Solicitud no autorizada. Abra el panel desde http://127.0.0.1:8726/')=>{res.statusCode=code;res.end(msg)}
  const json=v=>{res.setHeader('Content-Type','application/json; charset=utf-8');res.end(JSON.stringify(v))}
  if(req.headers.host!==host)return fail(403)
  if(req.method==='GET'&&req.url==='/'){res.setHeader('Content-Type','text/html; charset=utf-8');return res.end(page)}
  const saved=readLatest(dir)
  const waitMs=Math.max(0,until-now(),saved.latest?(saved.latest.end+2110)*1000-now():0)
  if(req.method==='GET'&&req.url==='/status')return json({busy,waitMs,...saved})
  if(req.method!=='POST'||req.url!=='/paper'||req.headers.origin!=='http://'+host||req.headers['x-paper']!=='1')return fail(403)
  if(busy)return fail(409,'Ya hay una prueba manual en curso.')
  if(waitMs>0){
   const seconds=Math.ceil(waitMs/1000)
   res.setHeader('Retry-After',String(seconds))
   return fail(429,'Pausa entre muestras. Faltan '+seconds+' segundos.')
  }
  busy=true;until=now()+2100000
  run(process.execPath,['ticks.cjs'],{cwd:dir,timeout:190000},(err,stdout)=>{
   busy=false
   if(err){until=0;return fail(503,'No se completó la consulta de cotizaciones públicas.')}
   try{
    const rows=stdout.trim().split('\n').map(x=>JSON.parse(x))
    if(rows.length!==6||new Set(rows.map(r=>r.symbol)).size!==6||rows.some(r=>!Number.isSafeInteger(r.n)||r.n<=0||!Number.isSafeInteger(r.w)||r.w<0||r.w>r.n))throw Error()
    const n=rows.reduce((s,r)=>s+r.n,0),w=rows.reduce((s,r)=>s+r.w,0)
    return json({mode:'PAPER',orders:0,n,w,netUSD:+(1.88*w-n).toFixed(2),rows})
   }catch{until=0;return fail(502,'Datos incompletos o inválidos. No se calculó un resultado.')}
  })
 }
}
const handler=create()
if(require.main===module)http.createServer(handler).listen(8726,'127.0.0.1',()=>console.log('AURUM PAPER  http://'+host))
module.exports=handler
module.exports.create=create
