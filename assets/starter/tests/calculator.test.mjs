import test from 'node:test';
import assert from 'node:assert/strict';
import {payment} from '../src/calculator.mjs';
test('does not invent missing inputs or finance negative equity',()=>{for(const p of [{price:'',down:'',rate:'',years:'30'},{price:'1',down:'2',rate:'5',years:'30'},{price:'1',down:'0',rate:'-1',years:'30'}])assert.throws(()=>payment(p));});
test('zero interest and positive rate calculations',()=>{assert.equal(payment({price:120000,down:0,rate:0,years:10}),1000);assert.ok(Math.abs(payment({price:300000,down:60000,rate:6,years:30})-1438.9212603666167)<.001);});
