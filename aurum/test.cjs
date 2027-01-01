const assert=require('node:assert/strict')
const {withdrawal,prepare,simulate}=require('./lab.cjs')
const replay=require('./ticks.cjs')
assert.deepEqual(withdrawal(1000,1000),{cash:900,target:2000,out:100})
assert.equal(withdrawal(1000,2000).out,0)
assert.equal(withdrawal(2000,2000).out,200)
const a=Array.from({length:300},(_,i)=>[i+1,100+i,101+i])
const s=prepare(a)
assert.equal(s[30].tendencia,1)
assert.equal(simulate(a,s,'tendencia',0,Infinity,0).n,45)
a[30][2]=1
assert.deepEqual(prepare(a)[30],s[30])
assert.throws(()=>prepare(a.reverse()))
const seq=a.map((_,i)=>i+1)
assert.equal(replay(seq,seq).w,replay(seq,seq).n)
assert.throws(()=>replay(seq,seq.slice(1)))
const serve=require('./ecoagent.cjs')
for(const url of ['/buy','/real','/paper','/api/deriv/demo/buy-once']){
 const res={setHeader(){},end(){}}
 serve({method:'POST',url,headers:{host:'127.0.0.1:8726'}},res)
 assert.equal(res.statusCode,403)
}
console.log('OK')
