import { state } from './state.js';

export function people(){
  const unique=new Map();
  for(const person of [...state.data.users,...state.data.events.flatMap(e=>e.staff)]){
    const id=identity(person);
    if(!unique.has(id))unique.set(id,person);
  }
  return [...unique.values()];
}
export const identity=p=>JSON.stringify([p.email,p.role]);
export const same=(a,b)=>identity(a)===identity(b);
export function assignments(p){
  return state.data.events.filter(e=>p.role==='Super Admin' || p.scope==='Semua event' ||
    p.scope===e.name || e.staff.some(member=>same(member,p)));
}
export function applyPerson(person,values){
  const data=state.data;
  if(!person){data.users.push(values);return}
  const id=identity(person);
  const global=data.users.find(p=>same(p,person));
  const changesScope=values.scope!==person.scope;
  for(const event of data.events){
    if(changesScope && global && !['Semua event',event.name].includes(values.scope)){
      event.staff=event.staff.filter(p=>identity(p)!==id);
    } else for(const member of event.staff.filter(p=>identity(p)===id)){
      const scope=member.scope;
      Object.assign(member,values);
      if(!changesScope || !global)member.scope=scope;
    }
  }
  if(global)Object.assign(global,values);
  const records=data.localAccounts;
  if(records?.[id] && id!==identity(values)){
    records[identity(values)]=records[id];
    delete records[id];
  }
}
