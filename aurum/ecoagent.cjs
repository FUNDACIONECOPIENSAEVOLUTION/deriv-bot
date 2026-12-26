'use strict'
const http=require('node:http')
const {execFile}=require('node:child_process')
const host='127.0.0.1:8726'
const page=`<!doctype html><html lang="es"><meta charset=utf-8><meta name=viewport content="width=device-width, initial-scale=1">
<title>AURUM | Simulador</title><style>body{background:#0e2030;color:#e1eff6;font:17px system-ui;max-width:780px;margin:8vh auto;padding:20px}button{color:#082631;background:#82e7cb;border:none;border-radius:9px;padding:14px;font:bold 17px system-ui}pre{white-space:pre-wrap;font-size:15px}small{color:#82e7cb}</style>
<small>AURUM · PAPER · SOLO DATOS PÚBLICOS</small><h1>Prueba de impulso a cinco ticks</h1>
<p>Seis índices sintéticos. Cada prueba es independiente. USD 1 virtual por señal. Pago neto supuesto de USD 0,88 por acierto. Sin órdenes ni conexión a cuentas.</p>
<button id="simulate-paper">Ejecutar simulación PAPER</button><pre id="paper-result" role="status"></pre>
<script>const b=document.querySelector('button'),out=document.querySelector('pre')
b.onclick=async()=>{b.disabled=true;out.textContent='Consultando Deriv…'
try{let r=await fetch('/paper',{method:'POST',headers:{'X-Paper':'1'}});out.textContent=await r.text()}catch{out.textContent='Sin conexión'}finally{b.disabled=false}}</script></html>`
let busy=false,last=0
function handler(req,res){
 res.setHeader('Cache-Control','no-store')
 res.setHeader('Content-Security-Policy',"default-src 'none'; frame-ancestors 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; connect-src 'self'")
 const fail=code=>{res.statusCode=code;res.end('Acción bloqueada o en pausa')}
 if(req.headers.host!==host)return fail(403)
 if(req.method==='GET'&&req.url==='/'){res.setHeader('Content-Type','text/html; charset=utf-8');return res.end(page)}
 if(req.method!=='POST'||req.url!=='/paper'||req.headers.origin!=='http://'+host||req.headers['x-paper']!=='1')return fail(403)
 if(busy||Date.now()-last<2100000)return fail(429)
 busy=true;last=Date.now()
 execFile(process.execPath,['ticks.cjs'],{cwd:__dirname,timeout:190000},(err,stdout)=>{
  busy=false
  if(err){last=0;return fail(503)}
  const rows=stdout.trim().split('\n').map(x=>JSON.parse(x))
  const n=rows.reduce((s,r)=>s+r.n,0),w=rows.reduce((s,r)=>s+r.w,0)
  res.setHeader('Content-Type','application/json; charset=utf-8')
  res.end(JSON.stringify({mode:'PAPER',orders:0,n,w,netUSD:+(1.88*w-n).toFixed(2),rows},null,2))
 })
}
if(require.main===module)http.createServer(handler).listen(8726,'127.0.0.1')
module.exports=handler
