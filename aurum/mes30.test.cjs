'use strict'
const test=require('node:test')
const assert=require('node:assert/strict')
const {WARM,H}=require('./seguimiento.cjs')
const {decision,run,blend,backtest}=require('./mes30.cjs')
function tape(price,end){
 const a=Array.from({length:WARM+1},(_,i)=>[i*H,100,100])
 a[WARM-1][2]=price
 a[WARM]=[WARM*H,price,end]
 return a
}
test('La señal ignora la vela de ejecución',()=>{
 for(const end of [80,110])assert.equal(decision(tape(90,end),WARM,'alternar').side,1)
 assert.equal(decision(tape(110,90),WARM,'alternar').side,-1)
})
test('Rebote y cortos usan sentidos opuestos',()=>{
 assert.equal(run(tape(90,99),'rebote',0).netEquity,50.5)
 assert.equal(run(tape(110,99),'corto',0).netEquity,50.5)
 assert.equal(run(tape(110,99),'rebote',0).entries,0)
 assert.equal(run(tape(90,81),'alternar',0).netEquity,49.5)
})
test('Cobertura simétrica cancela la variación pero paga costos',()=>{
 for(const end of [72,108]){
  assert.equal(run(tape(90,end),'simultanea',0).netEquity,50)
  assert.equal(run(tape(90,end),'simultanea',.001).netEquity,49.99)
 }
})
test('La mezcla mantiene un solo capital y exige la misma cantidad de cortes',()=>{
 assert.equal(blend([51],[49]).median,50)
 assert.throws(()=>blend([50],[]))
})
test('Datos incompletos suspenden el análisis',()=>assert.throws(()=>backtest([])))
