// Lanza una ventana nueva cada 35 minutos, sin autenticar cuentas.
const fs=require('node:fs')
const {execFile}=require('node:child_process')
const once=process.argv.includes('--once')
const delay=2100
function cycle(){
 const end=Math.floor(Date.now()/1000)-10
 fs.mkdirSync('data',{recursive:true})
 const path='data/paper.ndjson'
 const prev=fs.existsSync(path)?JSON.parse(fs.readFileSync(path,'utf8').trim().split('\n').at(-1)):null
 if(prev&&end-prev.end<delay){
  console.log('Pausa para evitar ventanas repetidas')
  if(!once)setTimeout(cycle,delay*1000)
  return
 }
 execFile(process.execPath,['ticks.cjs',String(end)],{cwd:__dirname,timeout:190000},(err,stdout)=>{
  try{
   if(err)throw Error('Fallo de datos públicos')
   const rows=stdout.trim().split('\n').map(x=>JSON.parse(x))
   if(rows.length!==6||rows.some(r=>!r.n||r.last>end||r.last<end-20||prev&&r.first<=prev.end))throw Error('Ventana incompleta, atrasada o solapada')
   const n=rows.reduce((s,r)=>s+r.n,0),w=rows.reduce((s,r)=>s+r.w,0)
   const record={mode:'PAPER',end,n,w,net:+(w*1.88-n).toFixed(2),orders:0,rows}
   fs.appendFileSync(path,JSON.stringify(record)+'\n')
   console.log(record)
  }catch(e){console.error(e.message);if(once)process.exitCode=1}
  if(!once)setTimeout(cycle,delay*1000)
 })
}
process.chdir(__dirname)
cycle()
