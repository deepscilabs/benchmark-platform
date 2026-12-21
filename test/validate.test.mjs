import test from 'node:test';
import assert from 'node:assert/strict';
import { validateRecord, inspectManifest } from '../scripts/validate.mjs';
const valid = {id:'sample-test',title:'Sample local study',status:'draft',methodology_url:'/methodology/',protocol:'Matched fixture repeated with pinned versions and warmups.',environment:'Local test fixture only',evidence:[{path:'data/example.csv',sha256:'a'.repeat(64)}],limitations:['Not representative of real world workloads']};
test('draft record can validate without approval',()=>assert.deepEqual(validateRecord(valid),[]));
test('approved requires reviewer and date',()=>assert.ok(validateRecord({...valid,status:'approved'}).some(x=>x.includes('approval'))));
test('rejects file traversal',()=>assert.ok(validateRecord({...valid,evidence:[{path:'../private.txt',sha256:'a'.repeat(64)}]}).some(x=>x.includes('path'))));
test('rejects missing evidence and limitations',()=>assert.ok(validateRecord({...valid,evidence:[],limitations:[]}).length>=2));
test('empty repository manifest yields zero publishable studies',async()=>assert.deepEqual(await inspectManifest(new URL('../data/benchmarks.json',import.meta.url).pathname),{records:0,eligible:[],errors:[]}));
