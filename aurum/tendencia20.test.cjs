'use strict'
const test=require('node:test'),assert=require('node:assert/strict')
const {flags,paired}=require('./tendencia20.cjs')
function rows(){return Array.from({length:22},(_,d)=>({d,prices:{X:[[100,100],[100,d===20?102:100],[100,100],[100,100],[100+d,100]]}}))}
test('La decisión no usa la salida ni precios futuros',()=>{
 const r=rows()
 assert.equal(flags(r,'X')[20],2)
 r[20].prices.X[4][0]=1
 r[21].prices.X[1][1]=500
 assert.equal(flags(r,'X')[20],2)
})
test('La tendencia contraria impide entrar, una caída alineada permite entrar',()=>{
 const r=rows()
 r[19].prices.X[4][0]=80
 assert.equal(flags(r,'X')[20],1)
 r[20].prices.X[1][1]=98
 assert.equal(flags(r,'X')[20],2)
})
test('Controles pareados y reproducibles',()=>{
 const a=Array.from({length:60},(_,i)=>[.001,i/10000])
 assert.deepEqual(paired(a),paired(a))
 assert.deepEqual(paired(a.map(([x])=>[x,x])),[0,0])
 assert.throws(()=>paired(a.slice(1)))
})
