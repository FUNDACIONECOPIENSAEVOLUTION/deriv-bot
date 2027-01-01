'use strict'
const {create}=require('./ecoagent.cjs')
const assert=require('node:assert/strict')
const fs=require('node:fs'),os=require('node:os'),path=require('node:path')
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'aurum-'))
let callback,t=1700000000000,calls=0
const handle=create({dir,now:()=>t,run:(_a,_b,_c,cb)=>{callback=cb;calls++}})
function send(url='/paper',method='POST',origin='http://127.0.0.1:8726'){
 const res={statusCode:200,setHeader(k,v){this[k]=v},end(body){this.body=body}}
 handle({url,method,headers:{origin,host:'127.0.0.1:8726','x-paper':'1'}},res)
 return res
}
try{
 const status=()=>JSON.parse(send('/status','GET').body)
 new Function(send('/','GET').body.split('<script>')[1].split('</script>')[0])
 assert.equal(status().waitMs,0)
 assert.equal(send('/paper','POST','https://example.org').statusCode,403)
 const result=send()
 assert.equal(send().statusCode,409)
 assert.equal(calls,1)
 callback(null,Array.from({length:6},(_,i)=>JSON.stringify({n:10,w:5,symbol:String(i)})).join('\n'))
 assert.equal(JSON.parse(result.body).orders,0)
 assert.equal(send()['Retry-After'],'2100')
 t+=2100000
 const network=send();callback(Error())
 assert.equal(network.statusCode,503)
 const malformed=send();callback(null,'bad')
 assert.equal(malformed.statusCode,502)
 fs.mkdirSync(path.join(dir,'data'))
 const file=path.join(dir,'data','paper.ndjson')
 fs.writeFileSync(file,JSON.stringify({end:t/1000-10,mode:'PAPER',orders:0,n:1701,w:831,net:-138.72,secret:'ignored'}))
 assert.equal(status().latest.w,831)
 assert.equal(status().latest.secret,undefined)
 assert.equal(send().statusCode,429)
 assert.equal(calls,3)
 fs.writeFileSync(file,'{}')
 assert.equal(status().latest,undefined)
 console.log('OK panel')
}finally{fs.rmSync(dir,{recursive:true,force:true})}
