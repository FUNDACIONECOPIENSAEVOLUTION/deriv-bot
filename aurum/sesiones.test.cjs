'use strict'
const test=require('node:test'),assert=require('node:assert/strict')
const {sessions,sample,trade,start,split,H}=require('./sesiones.cjs')
const bars=d=>[12,13,14,15,16].map(h=>[d+h*H,100,101])
test('Se omite el día incompleto para todos los mercados',()=>{
 const all=[...bars(start),...bars(start+24*H),...bars(split)]
 const {valid,excluded}=sample({a:all,b:all.filter((_,i)=>i!==7)})
 assert.deepEqual(valid.map(r=>r.d),[start,split])
 assert.ok(excluded.includes(start+24*H))
})
test('Rechaza duplicados y desfases internos',()=>{
 const a=bars(start)
 assert.throws(()=>sessions([...a,a[0]]))
 assert.throws(()=>sessions([[start+12*H+900,100,101]]))
})
test('La entrada y salida usan aperturas y se cobran ambos lados',()=>{
 const a=bars(start).map(x=>x.slice(1))
 a[2][1]=50
 a[4][1]=200
 assert.equal(trade(a,.001),-.0002)
 a[4][0]=105
 assert.ok(trade(a,.001)>0)
 a[1][1]=99
 assert.ok(trade(a,.001)<0)
})
