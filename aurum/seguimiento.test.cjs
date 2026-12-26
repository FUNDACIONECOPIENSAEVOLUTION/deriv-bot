'use strict'
const test=require('node:test'),assert=require('node:assert/strict')
const {load,report,signal,evaluate,START,FINISH,H,WARM,PERIOD}=require('./seguimiento.cjs')
const sample=(n=1)=>Array.from({length:WARM+n},(_,i)=>[START+(i-WARM)*H,100,100])
function up(n){const a=sample(n);a[0][2]=90;return a}
test('preparación y efectivo sin señal',()=>{
 const r=report(sample(0),START)
 assert.equal(r.hours,0);assert.equal(r.orders,0);assert.equal(r.realEnabled,false)
 assert(r.results.every(x=>x.netEquity===50&&!x.open))
})
test('no usa el cierre de entrada',()=>{
 const a=up();a[WARM][2]=80
 assert.equal(signal(a,WARM,'28d'),1)
 assert.equal(signal(a,WARM,'canal120'),0)
})
test('vencimiento tras 672 velas y costos por ambos lados',()=>{
 const a=up(PERIOD)
 assert(evaluate(a.slice(0,-1),'28d',.001).open)
 const r=evaluate(a,'28d',.001)
 assert.equal(r.ledger.length,1);assert.equal(r.netEquity,49.99);assert.equal(r.open,false)
 assert.equal(evaluate(a,'28d',.002).netEquity,49.98)
})
test('canal de 20 cierres, salida en 120',()=>{
 const a=sample(120);a[WARM-1][2]=99;a.at(-1)[2]=98
 const r=evaluate(a,'canal120',.001)
 assert.equal(r.wins,1);assert.equal(r.netEquity,50.09)
})
test('límite diario y parada por caída',()=>{
 const a=up();a.at(-1)[2]=89
 assert(evaluate(a,'28d',.001).paused)
 a.at(-1)[2]=49
 const r=evaluate(a,'28d',.001)
 assert(r.halted&&!r.open);assert.equal(r.ledger[0].reason,'caida')
})
test('precios, huecos, duplicados y datos desfasados',()=>{
 for(const v of [0,-1,NaN,null,Infinity]){const a=sample();a[3][2]=v;assert.throws(()=>report(a,START+H))}
 const a=sample();assert.throws(()=>report(a.slice(1),START+H))
 a[1]=a[0];assert.throws(()=>report(a,START+H))
})
test('reconstrucción y fallo de red',async()=>{
 const source=up(48),end=START+48*H
 await assert.rejects(load(end,async()=>{throw Error('offline')}))
 await assert.rejects(load(end,async()=>source.slice(1)))
 const a=await load(end,async()=>source)
 assert.deepEqual(report(a,end),report(structuredClone(a),end))
})
test('paginación completa de 168 días',async()=>{
 const all=sample((FINISH-START)/H)
 const a=await load(FINISH,async(t,n)=>all.filter(x=>x[0]<t).slice(-n))
 const r=report(a,FINISH)
 assert.equal(r.results[0].blocks.length,6)
 assert.equal(r.results[0].fullDays.flats,167)
 assert.equal(r.status,'FIN DE PRUEBA')
})
