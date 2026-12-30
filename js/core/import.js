import {issueCode} from './attendance.js';
import {state} from './state.js';
const L=(id,en)=>state.english?en:id;

export const headers=e=>['Nama','Email','WhatsApp','Paket',...e.cfg.registrationFields.map(f=>f.label)];
const value=x=>String(x??'').trim();
export function inspectSheet(e,rows){
  const [head,...body]=rows;
  if(!head||!headers(e).every((label,i)=>value(head[i]).toLowerCase()===label.toLowerCase()))
    throw Error(L('Kolom berbeda. Unduh templat acara ini.','Wrong columns. Download this event’s template.'));
  const seen=new Set(e.people.map(p=>p.email.toLowerCase()));
  const remaining=new Map(e.packages.map(p=>[p,p.quota-p.used]));
  let free=e.capacity-e.count;
  return body.map((row,i)=>{
    if(!row.some(x=>value(x)))return;
    const [name,emailText,phoneText,label]=row.map(value);
    const email=emailText?.toLowerCase()||'';
    const phone=(phoneText||'').replace(/[ ()-]/g,'');
    const pack=e.packages.find(p=>p.name.toLowerCase()===label?.toLowerCase());
    const person={name,email,phone,pack:pack?.name||label,paid:pack?.price,status:'Terdaftar',new:true,verified:false,source:'Excel'};
    const problems=[];
    if(!name||name.length>150)problems.push(L('Nama tidak valid','Invalid name'));
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))problems.push('Email');
    else if(seen.has(email))problems.push(L('Email duplikat','Duplicate email'));
    if(e.accessMode==='EmailDomain'&&email.split('@')[1]!==e.accessValue.replace('@','').toLowerCase())problems.push('Domain');
    if(!/^\+?\d{8,15}$/.test(phone))problems.push('WhatsApp');
    if(!pack)problems.push(L('Paket tidak ditemukan','Unknown package'));
    else if(remaining.get(pack)<=0||free<=0)problems.push(L('Kuota habis','No seats'));
    e.cfg.registrationFields.forEach((f,j)=>{
      let entry=value(row[4+j]);
      if(f.key==='participantType'&&!entry&&f.options?.includes('Internal'))entry='Internal';
      if((f.required&&!entry)||(entry&&f.type==='select'&&!f.options.includes(entry))||
        (entry&&f.type==='number'&&!Number.isFinite(Number(entry))))problems.push(f.label);
      person['field_'+f.key]=entry;
    });
    if(!problems.length){seen.add(email);free--;remaining.set(pack,remaining.get(pack)-1)}
    return {line:i+2,person,pack,problems};
  }).filter(Boolean);
}
export function importParticipants(e,rows){
  const result=inspectSheet(e,rows);
  if(!result.length||result.some(r=>r.problems.length))return false;
  const entries=result.map(({person,pack})=>{
    pack.used++;e.count++;
    return {...person,code:issueCode(e,e.id)};
  });
  e.people.unshift(...entries);
  return entries.length;
}
