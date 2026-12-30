import test from 'node:test';
import assert from 'node:assert/strict';
import nodemailer from 'nodemailer';
import smtpTest from '../api/smtp-test.js';
import {syncAttendee,updatePackage,quotaLeft,percent} from '../js/core/roster.js';

test('package edits keep paid amount, ticket and booth queue consistent',()=>{
  const person={name:'Eva',code:'A1',pack:'Pass',paid:500};
  const copy={...person,status:'Waiting'};
  const data={tickets:[{id:1,p:{...person}}]};
  const item={name:'Pass',quota:20,price:500,used:1};
  const event={id:1,people:[person],booths:[{queue:[copy]}],capacity:30,packages:[item]};
  assert.equal(quotaLeft(event),10);
  assert.equal(quotaLeft(event,item),30);
  updatePackage(data,event,item,{name:'VIP',price:600});
  syncAttendee(data,event,person,{name:'Updated'});
  for(const row of [copy,person,data.tickets[0].p]){
    assert.equal(row.name,'Updated');
    assert.equal(row.pack,'VIP');
    assert.equal(row.paid,500);
  }
  assert.equal(copy.status,'Waiting');
  assert.equal(percent(5,0),null);
  assert.equal(percent(-2,20),-10);
});

test('SMTP form sends a fixed self-test using the chosen provider without returning credentials',async t=>{
  const body={mode:'send',provider:'sendgrid',port:2525,host:'smtp.sendgrid.net',
    credentials:{user:'apikey',secret:'example-only',type:'password'},
    sender:'test@example.org',recipient:'test@example.org'};
  const req={method:'POST',headers:{'content-type':'application/json'}};
  const res={setHeader(){},status(status){this.n=status;return this},json(result){return [this.n,result.code]}};
  const calls=[];
  t.mock.method(nodemailer,'createTransport',config=>({
    async sendMail(mail){calls.push({config,mail});return {accepted:[mail.to]}},close(){}
  }));
  for(const overrides of [{port:22},{host:'invalid.example'},{recipient:'other@example.org'},{sender:'a@example.org,b@example.org'}]){
    assert.equal((await smtpTest({...req,body:{...body,...overrides}},res))[0],400);
  }
  assert.equal(calls.length,0);
  assert.deepEqual(await smtpTest({...req,body},res),[200,'accepted']);
  assert.equal(calls.length,1);
  assert.equal(calls[0].mail.to,body.sender);
  assert.equal(calls[0].config.requireTLS,true);
  assert.equal(calls[0].config.auth.pass,body.credentials.secret);
  assert.equal(calls[0].config.port,2525);
  assert(!JSON.stringify(calls[0].mail).includes(body.credentials.secret));
});
