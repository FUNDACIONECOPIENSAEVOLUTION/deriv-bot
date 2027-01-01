'use strict'
const test=require('node:test'),assert=require('node:assert/strict')
const {draws,prepare,cycle,cut}=require('./bloques28.cjs')
const {evaluate,H,WARM,PERIOD}=require('./seguimiento.cjs')
test('Semilla reproducible y sin duplicados por mercado',()=>{
 const paths=draws(50000,54)
 assert.equal(new Set(paths.map(x=>x.join(','))).size,50000)
 assert.deepEqual(paths.slice(0,10),draws(10,54))
 assert.throws(()=>draws(129,2))
})
test('Ningún bloque incorpora precios posteriores al corte',()=>{
 const a=Array.from({length:54*96+1+3*PERIOD},(_,i)=>[cut+(i-54*96-1)*H,100+i,101+i])
 const original=prepare(a)
 a.at(-1)[2]*=2
 assert.deepEqual(prepare(a).pool,original.pool)
 a.splice(100,1)
 assert.throws(()=>prepare(a))
})
test('Equivalencia de un ciclo con señales opuestas y paradas',()=>{
 for(const side of [0,1,-1])for(const shock of [0,.15,-.15,.6,-.6]){
  const a=Array.from({length:WARM+PERIOD},(_,i)=>[cut+(i-WARM)*H,100,i===0?100-side:100*(i===WARM+31?1+shock:1)])
  for(const f of [.001,.002,.0025])assert.equal(cycle(a,f),evaluate(a,'28d',f).netEquity)
 }
})
