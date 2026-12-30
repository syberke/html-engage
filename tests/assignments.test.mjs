import test from 'node:test';
import assert from 'node:assert/strict';
import { assignmentRoles,belongs,scopes,conflict,permissionRows,writeAssignment } from '../js/core/assignments.js';

function setup(){
  const owner={name:'Admin',email:'admin@example.org',role:'Admin Event'};
  const roles=['Super Admin','Admin Event','Staff','Admin Booth'].map(name=>({name}));
  const event={name:'Festival',staff:[owner],roles:[{name:'Guide',rights:['Participants','Virtual Queue']}],booths:[{name:'Hall'}]};
  return {owner,roles,event};
}
test('staff, booth and event forms expose separate roles and scopes',()=>{
  const {event,roles,owner}=setup();
  assert.deepEqual(assignmentRoles('staff',event,roles),['Staff','Guide']);
  assert.deepEqual(assignmentRoles('boothaccess',event,roles),['Admin Booth']);
  assert.deepEqual(assignmentRoles('eventaccess',event,roles),['Admin Event']);
  assert.deepEqual(scopes('eventaccess',event),['Festival']);
  assert.deepEqual(scopes('staff',event),['Festival','Hall']);
  assert.deepEqual(scopes('boothaccess',event),['Hall']);
  assert(!belongs('staff',owner));
  assert(belongs('eventaccess',owner));
  assert(!belongs('staff',{role:'Super Admin'}));
});
test('editing a shared demo assignment leaves the source account intact',()=>{
  const {event,owner}=setup();
  assert(conflict(event,null,{...owner,email:'ADMIN@example.org'}));
  assert(!conflict(event,owner,owner));
  writeAssignment(event,owner,{name:'Updated'});
  assert.equal(owner.name,'Admin');
  assert.equal(event.staff[0].name,'Updated');
});
test('booth-scoped details exclude permissions outside booth operations',()=>{
  const {event}=setup();
  const role=event.roles[0];
  assert(permissionRows(role).some(([id])=>id==='participants'));
  assert(!permissionRows(role,true).some(([id])=>id==='participants'));
  assert(permissionRows(role,true).some(([id])=>id==='queue'));
});
