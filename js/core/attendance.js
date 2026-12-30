export function ticketOwner(event,text){
  const code=String(text).trim().toUpperCase();
  return event.people.find(p=>p.code.toUpperCase()===code);
}

// Queue entries have a separate status. Only update copies of the admission ticket.
export function admit(data,event,p,expected,photo,now=Date.now()){
  if(!event.people.includes(p)||p.status!==expected||!['Terdaftar','Hadir'].includes(expected))return false;
  const incoming=expected==='Terdaftar';
  const update=incoming?{status:'Hadir',checkedIn:now}:{status:'Keluar',checkedOut:now};
  if(photo && incoming)(event.attendancePhotos??={})[p.code]=photo;
  Object.assign(p,update);
  for(const ticket of data.tickets)if(ticket.id===event.id && ticket.p.code===p.code)Object.assign(ticket.p,update);
  if(incoming)event.att++;else event.out++;
  return true;
}
export function removable(event,p){
  return event.people.includes(p)&&p.status==='Terdaftar'&&!p.paid&&
    ![...event.draws,...event.booths.flatMap(b=>[...b.queue,...b.gifts])].some(x=>x.code===p.code||x.email===p.email||x.name===p.name);
}
export function removeRegistrations(data,event,list){
  for(const p of new Set(list)){
    if(!removable(event,p))continue;
    const pack=event.packages.find(x=>x.name===p.pack);
    if(pack?.used)pack.used--;
    event.people.splice(event.people.indexOf(p),1);
    event.count=Math.max(0,event.count-1);
    data.tickets=data.tickets.filter(t=>t.id!==event.id||t.p.code!==p.code);
  }
}
export function issueCode(event,id){
  const prefix='PTC-'+(id+1)+'-';
  event.lastSerial=Math.max(event.lastSerial||0,2000+event.people.length,...event.people.map(p=>Number(p.code.split('-').pop())||0))+1;
  return prefix+event.lastSerial;
}
