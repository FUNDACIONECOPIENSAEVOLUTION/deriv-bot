'use strict'
const test=require('node:test'),assert=require('node:assert/strict')
const {mask,contrast}=require('./filtro20.cjs')
const rows=()=>Array.from({length:24},(_,d)=>({d,prices:{a:[[100,100],[100,100.1],[100,101],[101,102],[102,103]]}}))
test('Exige veinte antecedentes y un movimiento superior al mínimo',()=>{
 const r=rows()
 r[19].prices.a[1][1]=110
 r[21].prices.a[1][1]=99
 assert.deepEqual(mask(r,'a').map((x,i)=>x?i:null).filter(Number.isInteger),[21])
})
test('No usa el precio de entrada, salida ni datos futuros',()=>{
 const r=rows()
 r[20].prices.a[1][1]=101
 const before=mask(r,'a')
 r[20].prices.a[2][0]=70
 r[20].prices.a[4][0]=120
 r[21].prices.a[1][1]=180
 assert.deepEqual(mask(r,'a').slice(0,21),before.slice(0,21))
 assert.throws(()=>mask(r.reverse(),'a'))
})
test('El umbral sube con los movimientos previos',()=>{
 const r=rows()
 for(const x of r.slice(0,20))x.prices.a[1][1]=102
 r[20].prices.a[1][1]=101
 assert.equal(mask(r,'a')[20],false)
})
test('El control conserva frecuencia y el efectivo no tiene costos',()=>{
 const r=rows(),f=mask(r,'a')
 const a=contrast(r,'a',f,.0025)
 assert.equal(a.filtered.net,50)
 assert.equal(a.shiftMedian,50)
 f[0]=true
 const b=contrast(r,'a',f,.001)
 assert.equal(b.filtered.n,1)
 assert.equal(b.shiftMedian,b.filtered.net)
})
test('Quitar el mejor acierto deja el resto intacto',()=>{
 const r=rows(),f=mask(r,'a')
 f[0]=true
 assert.equal(contrast(r,'a',f,.001).withoutBest,50)
 r[0].prices.a[4][0]=95
 const c=contrast(r,'a',f,.001)
 assert.equal(c.withoutBest,c.filtered.net)
})
