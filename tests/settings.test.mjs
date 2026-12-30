import test from 'node:test';
import assert from 'node:assert/strict';
import smtpTest from '../api/smtp-test.js';
import {state} from '../js/core/state.js';
import {menuItems} from '../js/core/menu.js';
import {verifyPassword,updatePassword,moveLocalAccount,removeLocalAccount} from '../js/core/local-account.js';

test('settings routes and retired About link',()=>{
  const routes=menuItems.map(([id])=>id);
  for(const id of ['settings','security','preferences','inbox','legal','smtp']) assert(routes.includes(id));
  assert(!routes.includes('about'));
});

test('local password, email change, and deletion preserve unrelated accounts and events',async()=>{
  const owner={email:'demo@example.org',role:'Super Admin'};
  const staff={email:'other@example.org',role:'Staff'};
  state.data={users:[owner,staff],events:[{staff:[staff]}]};
  await updatePassword(owner,'demo-test-password');
  assert.equal(await verifyPassword(owner,'admin'),false);
  assert(!JSON.stringify(state.data).includes('demo-test-password'));
  moveLocalAccount(owner,'new@example.org');
  owner.email='new@example.org';
  assert(await verifyPassword(owner,'demo-test-password'));
  removeLocalAccount(owner);
  assert.equal(state.data.users[1],staff);
  assert.equal(state.data.events[0].staff[0],staff);
  assert.notEqual(state.data.users[0].email,owner.email);
  assert.equal(Object.keys(state.data.localAccounts).length,0);
});

test('SMTP endpoint rejects non-provider hosts, arbitrary ports and unauthorized delivery',async()=>{
  const body={mode:'verify',provider:'google',port:587,host:'smtp.gmail.com'};
  const req={method:'POST',headers:{'content-type':'application/json'}};
  const res={setHeader(){},status(n){this.n=n;return this},json(){return this.n}};
  for(const override of [{host:'example.org'},{port:25},{provider:'invalid'},{mode:'send'}]){
    const status=await smtpTest({...req,body:{...body,...override}},res);
    assert([400,403,409].includes(status));
  }
});
