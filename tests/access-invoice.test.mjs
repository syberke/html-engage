import test from 'node:test';
import assert from 'node:assert/strict';
import { invoicePDF } from '../js/core/invoice.js';
import { state } from '../js/core/state.js';
import { can, allowedBooths } from '../js/core/access.js';

test('booth assignment and role rights both constrain dashboard access', () => {
  state.preview = {email:'test@example.com',role:'Admin Booth',scope:'A'};
  const event = {name:'Demo',staff:[state.preview],booths:[{name:'A'},{name:'B'}]};
  state.data = {events:[event],roles:[{name:'Admin Booth',rights:['Virtual Queue']}],users:[]};
  assert.equal(can('home'),true);
  assert.deepEqual(allowedBooths(),[{id:0,name:'A'}]);
  assert.equal(can('queue'),true);
  for (const page of ['users','logs','bstock','edit','staff','settings-global']) assert.equal(can(page),false);
  assert.equal(can('queue',{...event,staff:[]}),false);
});

test('invoice escapes PDF literal text and keeps valid cross references', async () => {
  const pdf = await invoicePDF({code:'INV-01',name:'Rani (VIP)',event:'Seminar',pack:'VIP',amount:350000},0);
  const text = await pdf.text();
  assert.equal(pdf.type,'application/pdf');
  assert.ok(text.includes('Rani \\(VIP\\)'));
  assert.ok(text.includes('Rp 350.000'));
  const xref = Number(text.split('startxref\n')[1].split('\n')[0]);
  assert.equal(text.slice(xref,xref+4),'xref');
  text.slice(xref).split('\n').slice(3,8).forEach((line,i)=>{
    assert.ok(text.slice(Number(line.split(' ')[0])).startsWith((i+1)+' 0 obj'));
  });
});
