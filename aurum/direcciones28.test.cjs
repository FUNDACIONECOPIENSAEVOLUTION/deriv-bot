'use strict'
const test=require('node:test'),assert=require('node:assert/strict')
const {forced,stats,history}=require('./direcciones28.cjs')
const {cut,cycle}=require('./bloques28.cjs')
const {signal,H,WARM,PERIOD}=require('./seguimiento.cjs')
function tape(){
 return Array.from({length:WARM+10*PERIOD},(_,i)=>[cut+(i-WARM-7*PERIOD)*H,100-i/1000,100-i/1000])
}
test('Cambiar el signo conserva cada precio de la ventana y el original',()=>{
 const a=tape().slice(0,WARM+PERIOD),b=forced(a,1)
 assert.deepEqual(b.slice(1),a.slice(1))
 assert.equal(signal(a,WARM,'28d'),-1)
 assert.equal(signal(b,WARM,'28d'),1)
 assert.ok(cycle(b,0)<50&&cycle(forced(a,-1),0)>50)
 assert.throws(()=>forced(a,0))
})
test('Separación cronológica y efectivo cuando falta una compra',()=>{
 const a=tape(),r=history(a,.001)
 assert.equal(r.filter(x=>x.phase==='reserva').length,3)
 assert.ok(r.every(x=>x.side===-1&&x.soloCompras===50))
 a.at(-1)[2]=120
 assert.deepEqual(history(a,.001).slice(0,9),r.slice(0,9))
 a.splice(300,1)
 assert.throws(()=>history(a,.001))
})
test('Los empates se separan de los aciertos',()=>{
 assert.deepEqual(stats([51,50,49]),{n:3,positive:1,negative:1,median:50,p05:49,worst:49})
})
