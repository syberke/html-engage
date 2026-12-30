import test from 'node:test';
import assert from 'node:assert/strict';
import {headers,inspectSheet,importParticipants} from '../js/core/import.js';
import {commitDraw,drawPool,claimGifts} from '../js/core/draw.js';
import {adjust} from '../js/core/inventory.js';

function fixture(){
  return {id:1,count:3,capacity:5,draws:[],moves:[],stock:[{sku:'1',name:'Bag',qty:2}],
    people:['Ana','Budi','Cara'].map((name,i)=>({name,code:'PTC-2-'+i,email:name.toLowerCase()+'@example.com',status:i?'Hadir':'Terdaftar'})),
    packages:[{name:'Team',quota:5,used:3,price:0}],cfg:{registrationFields:[{key:'team',label:'Unit',required:true}]}};
}
const setup={qty:2,scope:'Hadir',method:'random',prize:'Bag',sku:'1'};
test('A spin allocates each ticket once and backstage confirmation never deducts stock twice',()=>{
  const e=fixture();
  const list=commitDraw(e,setup,()=>0);
  assert.equal(list.length,2);
  assert.equal(new Set(list.map(p=>p.code)).size,2);
  assert.equal(drawPool(e,'Hadir').length,0);
  assert.equal(drawPool(e,'Semua').length,1);
  assert.equal(commitDraw(e,setup),undefined);
  assert.equal(e.stock[0].qty,0);
  assert.equal(e.moves.length,1);
  assert.ok(claimGifts(e,list,'Host'));
  assert.equal(claimGifts(e,list,'Someone else'),false);
  assert.equal(list[0].claimedBy,'Host');
  assert.equal(e.stock[0].qty,0);
});
test('Scripted winners must match scope, ticket uniqueness and inventory',()=>{
  const e=fixture();
  const pick=codes=>commitDraw(e,{...setup,method:'script',codes});
  const [a,b,c]=e.people.map(x=>x.code);
  assert(!pick([a,b]));
  assert(!pick([c,c]));
  assert(!pick([b]));
  assert(!pick([c,'unknown']));
  assert.equal(e.moves.length,0);
  assert.deepEqual(pick([c,b]).map(p=>p.code),[c,b]);
});
test('Workbook errors block the whole import. Successful import updates the package and event exactly once',()=>{
  const e=fixture();
  const row=['Riri','ri@example.com','08122233344','Team','Ops'];
  const valid=[headers(e),row,['Tata','ta@example.com','08123456789','Team','IT']];
  for(const bad of [row,['Riri','ana@example.com',...row.slice(2)],row.slice(0,4),[...row.slice(0,2),'abc','Team','IT']]){
    assert.equal(importParticipants(e,[headers(e),row,bad]),false);
    assert.equal(e.count,3);
  }
  assert.throws(()=>inspectSheet(e,[['Wrong header'],row]));
  assert.equal(importParticipants(e,valid),2);
  assert.equal(e.count,5);
  assert.equal(e.packages[0].used,5);
  assert.equal(e.people[0].field_team,'Ops');
  assert.equal(new Set(e.people.map(p=>p.code)).size,5);
  assert.equal(importParticipants(e,[headers(e),['U','u@example.com',...row.slice(2)]]),false);
});
test('Stock reduction cannot overdraw, accepts a reason and records a negative movement',()=>{
  const e=fixture();
  assert(!adjust(e.stock[0],e.moves,'Reduce',3,'lost'));
  assert(!adjust(e.stock[0],e.moves,'Reduce',2,' '));
  assert(adjust(e.stock[0],e.moves,'Reduce',1,'damaged'));
  assert.equal(e.stock[0].qty,1);
  assert.equal(e.moves[0][2],-1);
});
