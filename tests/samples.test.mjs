import test from 'node:test';
import assert from 'node:assert/strict';
import {createDemoData} from '../js/data/demo.js';
import {addSamples} from '../js/data/samples.js';

test('sample migration is repeatable and preserves stored edits',()=>{
  const data=createDemoData();
  data.events[0].packages[0].name='Local package';
  data.events[0].people[0].name='Local name';
  addSamples(data,createDemoData());
  const saved=JSON.stringify(data);
  addSamples(data,createDemoData());
  assert.equal(saved===JSON.stringify(data),true);
  assert.equal(data.events[0].packages[0].name,'Local package');
  assert.equal(data.events[0].people[0].name,'Local name');
});
test('sample links, quantities, and attendance data',()=>{
  const d=createDemoData();
  addSamples(d,createDemoData());
  assert.equal(d.events.length,21);
  assert.equal(d.tickets.length,8);
  for(const {id,p} of d.tickets)assert(d.events[id].people.includes(p));
  for(const e of d.events){
    assert.equal(e.packages.reduce((n,p)=>n+p.used,0),e.count);
    assert(e.packages.every(p=>p.used<=p.quota));
    assert.equal(new Set(e.people.map(p=>p.code)).size,e.people.length);
    assert(e.people.every(p=>e.packages.some(x=>x.name===p.pack&&x.price===p.paid)));
    for(const b of e.booths){
      assert(b.queue.length&&b.scores.length&&b.gifts.length&&b.log.length);
      assert(b.gifts.every(g=>g.name===b.queue[g.idx].name));
      assert(b.stock.every(x=>x.qty>=0));
    }
  }
});
