import test from 'node:test';
import assert from 'node:assert/strict';
import {admit,ticketOwner,removeRegistrations,issueCode} from '../js/core/attendance.js';
import {adjust,transfer,inventoryStatus} from '../js/core/inventory.js';
import {grants} from '../js/core/access.js';
import {seal,unlock} from '../js/core/smtp-profile.js';

test('attendance is event scoped, idempotent and independent of queue progress',()=>{
  const person={code:'PTC-1-1010',status:'Terdaftar'};
  const queue=[{...person,status:'Menunggu'}];
  const event={id:0,people:[person],booths:[{queue}],att:0,out:0};
  const data={tickets:[{id:0,p:{...person}},{id:1,p:{...person}}]};
  assert.equal(ticketOwner(event,' ptc-1-1010 '),person);
  assert.equal(ticketOwner(event,'PTC-2-1010'),undefined);
  assert(!admit(data,event,{...person},'Terdaftar'));
  assert(admit(data,event,person,'Terdaftar',null,100));
  assert(!admit(data,event,person,'Terdaftar','photo',101));
  assert.equal(event.attendancePhotos,undefined);
  assert(admit(data,event,person,'Hadir',null,102));
  assert(!admit(data,event,person,'Keluar'));
  assert.deepEqual([event.att,event.out,person.checkedIn,person.checkedOut],[1,1,100,102]);
  assert.equal(data.tickets[0].p.status,'Keluar');
  assert.equal(data.tickets[1].p.status,'Terdaftar');
  assert.equal(queue[0].status,'Menunggu');
});

test('optional photo remains separate from issued tickets',()=>{
  const p={status:'Terdaftar',code:'PTC-1-1111'};
  const event={id:0,att:0,people:[p]};
  const data={tickets:[{id:0,p:{...p}}]};
  assert(admit(data,event,p,p.status,'image'));
  assert.equal(event.attendancePhotos[p.code],'image');
  assert(!JSON.stringify(data).includes('image'));
});

test('bulk removal keeps paid, used and linked tickets; freed seats never reuse new ticket numbers',()=>{
  const event={id:0,count:5,people:[],packages:[{name:'A',used:5}],draws:[],booths:[]};
  const rows=Array.from({length:5},(_,i)=>({code:issueCode(event,0),name:'user'+i,email:i+'@example.com',pack:'A',paid:0,status:'Terdaftar'}));
  event.people.push(...rows);
  rows[1].paid=120;rows[2].status='Hadir';event.draws.push(rows[3]);
  event.booths.push({queue:[rows[4]],gifts:[]});
  const data={tickets:rows.map(p=>({id:0,p}))};
  removeRegistrations(data,event,rows);
  assert.deepEqual(event.people,rows.slice(1));
  assert.equal(event.packages[0].used,4);
  assert.equal(event.count,4);
  assert.equal(data.tickets.length,4);
  assert(!rows.some(p=>p.code===issueCode(event,0)));
  assert(!grants({name:'Staff',rights:['Participants']},'participants').includes('delete'));
  assert(grants({name:'Staff',grants:{participants:['view','delete']}},'participants').includes('delete'));
});

test('transfers and returns maintain inventory totals and matching debit and credit logs',()=>{
  const item={name:'A',unit:'pc',qty:20,sku:'A-1'};
  const a={name:'a',stock:[],log:[]},b={name:'b',stock:[],log:[]};
  const event={name:'e',booths:[a,b],stock:[item],moves:[]};
  for(const n of [-1,0,1.5,21,NaN])assert(!transfer(event,event,a,item,n));
  assert.equal(event.moves.length,0);
  assert(transfer(event,event,a,item,10));
  assert(transfer(event,a,b,a.stock[0],4));
  assert(transfer(event,b,event,b.stock[0],3));
  assert.deepEqual([item.qty,a.stock[0].qty,b.stock[0].qty],[13,6,1]);
  assert.equal([...a.log,...b.log,...event.moves].reduce((s,r)=>s+r[2],0),0);
  b.stock[0].unit='set';
  assert(!transfer(event,event,b,item,2));
  assert(!adjust(item,event.moves,'Restock',-3,'invalid'));
  assert(adjust(item,event.moves,'PhysicalCount',0,'recount'));
  assert.equal(inventoryStatus(item),'empty');
  assert(adjust(item,event.moves,'Restock',7,'new'));
  assert.equal(inventoryStatus(item),'low');
});

test('a saved SMTP profile unlocks only with its local phrase and original connection',async()=>{
  const profile={provider:'google',sender:'fixture@example.com',host:'smtp.gmail.com',port:587,auth:'password'};
  const values={user:profile.sender,secret:'test-only',type:'password'};
  const pass='example-unlock-phrase';
  const box=await seal(profile,values,pass);
  assert(!JSON.stringify(box).includes(values.secret));
  assert.deepEqual(await unlock(structuredClone({box,profile}),pass),values);
  await assert.rejects(unlock({box,profile},'incorrect'));
  await assert.rejects(unlock({box,profile:{...profile,sender:'other@example.com'}},pass));
});
