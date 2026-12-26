'use strict'
// Diagnóstico de solo lectura. No accede a claves, perfiles ni cuentas.
const fs = require('node:fs')
const path = require('node:path')
const net = require('node:net')
const assert = require('node:assert/strict')

function resumen(line) {
  const {mode,orders,n,w,net:usd,end} = JSON.parse(line)
  if (mode !== 'PAPER' || orders !== 0 || !Number.isSafeInteger(n) || n < 1 ||
      !Number.isSafeInteger(w) || w < 0 || w > n || !Number.isFinite(usd) ||
      !Number.isSafeInteger(end) || end <= 0 || end > Date.now()/1000 + 60)
    throw Error('Formato de registro inesperado')
  return {modo:mode,ordenes:orders,finUTC:new Date(end*1000).toISOString(),
    pruebas:n,aciertos:w,porcentaje:+(100*w/n).toFixed(2),netoVirtualUSD:usd}
}
function puerto(port) {
  return new Promise(resolve=>{
    const s=net.connect({host:'127.0.0.1',port})
    function finish(open){s.destroy(); resolve([port,open?'escucha':'sin respuesta'])}
    s.setTimeout(1800,()=>finish(false))
    s.once('connect',()=>finish(true))
    s.once('error',()=>finish(false))
  })
}
async function main(){
  const result={puertos:Object.fromEntries(await Promise.all([8726,8790,8793].map(puerto)))}
  const file=path.join(__dirname,'data','paper.ndjson')
  try {
    const line=fs.readFileSync(file,'utf8').trim().split(/\r?\n/).at(-1)
    result.ultimaVentana=resumen(line)
  } catch(e) {
    result.ultimaVentana=e.code==='ENOENT'?'Sin historial automático':'Registro incompleto o no válido'
  }
  console.log(JSON.stringify(result,null,2))
}
if(process.argv.includes('--test')){
  const r={mode:'PAPER',orders:0,n:1701,w:831,net:-138.72,end:1700000000}
  assert.equal(resumen(JSON.stringify(r)).porcentaje,48.85)
  for(const delta of [{mode:'REAL'},{orders:1},{w:1702},{n:0},{net:null}])
    assert.throws(()=>resumen(JSON.stringify({...r,...delta})))
  console.log('OK')
} else main()
