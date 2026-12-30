import test from 'node:test';
import assert from 'node:assert/strict';
import { state } from '../js/core/state.js';
import { can, allowed, previewUsers } from '../js/core/access.js';
import { applyPerson, assignments } from '../js/core/directory.js';

function setup(){
  const person={name:'Staff',email:'staff@example.org',role:'Observer'};
  const role={name:'Observer',grants:{participants:['view'],check:['view','process']}};
  const event={name:'Race',roles:[],staff:[{...person}]};
  state.data={users:[{role:'Super Admin'},person],events:[event,{name:'Music',roles:[],staff:[]}],roles:[role]};
  state.preview=person;
  return {person,event,role};
}

test('explicit grants limit actions, menus and events independently',()=>{
  const {event,role}=setup();
  assert.ok(can('participants'));
  assert.ok(!allowed('create','participants'));
  assert.ok(!allowed('export','participants'));
  assert.ok(allowed('process','check'));
  assert.ok(!can('users'));
  assert.ok(!can('participants',state.data.events[1]));
  role.grants.participants=['export'];
  assert.ok(!allowed('export','participants'));
  role.grants.participants=['view','export'];
  assert.ok(allowed('export','participants'));
  event.status='Archived';
  assert.ok(!can('participants'));
});

test('profile updates preserve assignments, suspension blocks preview',()=>{
  const {person,event}=setup();
  applyPerson(person,{...person,name:'Updated'});
  assert.equal(event.staff[0].name,'Updated');
  assert.deepEqual(assignments(person),[event]);
  applyPerson(person,{...person,suspended:true});
  assert.equal(previewUsers().length,0);
  assert.ok(!can('participants'));
});
