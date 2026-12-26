import assert from 'node:assert/strict'
import {analyzeBrokerDemoHistory as audit} from '../runtime/demo-postmortem.mjs'
const rows=Array.from({length:400},(_,i)=>({state:'SETTLED',createdAt:i+1,contractId:i+1,pnlCents:i<280?88:-100}))
const a=audit([...rows.reverse(),{state:'PREPARING'},{state:'REJECTED'}])
assert.equal(a.sampleSize,400)
assert.equal(a.overall.breakEvenExcludingFlatsPct,53.19)
assert.equal(a.evidence.profitableBothPeriods,false)
assert.equal(a.evidence.holdoutLower95Above70,false)
assert.equal(a.evidence.grantsTradingPermission,false)
assert.equal(audit([]).overall.breakEvenExcludingFlatsPct,null)
for(const pnlCents of [null,undefined,'',false,'   '])assert.throws(()=>audit([{...rows[0],pnlCents}]))
assert.throws(()=>audit([rows[0],rows[0]]))
