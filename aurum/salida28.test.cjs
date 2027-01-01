'use strict'
const test=require('node:test'),assert=require('node:assert/strict')
const {exit,pair,summary}=require('./salida28.cjs')
const {H,WARM,PERIOD}=require('./seguimiento.cjs')
function rows(side=1){return Array.from({length:WARM+PERIOD},(_,i)=>[i*H,100,i?100:100-side])}
test('El retroceso se ejecuta a la apertura siguiente, incluso con salto',()=>{
 const a=rows()
 a[WARM][2]=106
 a[WARM+1][2]=103
 a[WARM+2][1]=99
 assert.deepEqual(exit(a,0),{net:49.95,reason:'trail'})
})
test('El corto limita pérdidas sin anticipar la salida',()=>{
 const a=rows(-1)
 a[WARM][2]=106
 a[WARM+1][1]=107
 assert.deepEqual(exit(a,0),{net:49.65,reason:'stop'})
})
test('Sin activación coincide con la referencia y conserva el efectivo sin señal',()=>{
 assert.deepEqual(pair(rows(),.001),[49.99,49.99])
 assert.deepEqual(pair(rows(0),.002),[50,50])
 assert.throws(()=>exit([],0))
})
test('El límite original prevalece y no se duplican empates',()=>{
 const a=rows()
 a[WARM][2]=80
 assert.equal(exit(a,0).reason,'risk')
 assert.equal(summary([[50,50],[49,50]]).better,1)
})
