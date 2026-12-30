// Keep issued tickets, queue entries and the participant list in sync.
export function syncAttendee(data,event,person,values){
  Object.assign(person,values);
  for(const ticket of data.tickets){
    if(ticket.id===event.id && ticket.p.code===person.code)Object.assign(ticket.p,values);
  }
  for(const booth of event.booths){
    for(const row of booth.queue || []){
      if(row.code===person.code)Object.assign(row,values);
    }
  }
}
export function updatePackage(data,event,item,values){
  if(item && item.name!==values.name){
    for(const person of event.people.filter(p=>p.pack===item.name))
      syncAttendee(data,event,person,{pack:values.name});
  }
  if(item)Object.assign(item,values);
  else event.packages.push({...values,used:0});
}
export function quotaLeft(event,item){
  return event.capacity-event.packages.reduce((sum,p)=>sum+(p===item?0:Number(p.quota)),0);
}
export function percent(value,total){
  return total>0?Number((100*value/total).toFixed(2)):null;
}
