import { boothPages,grants,rolePages } from './access.js';

const fixed={eventaccess:'Admin Event',boothaccess:'Admin Booth'};
export function assignmentRoles(page,event,roles){
  return fixed[page]?[fixed[page]]:[...new Set([...roles,...event.roles].map(r=>r.name))]
    .filter(name=>!['Super Admin','Admin Event','Admin Booth'].includes(name));
}
export function belongs(page,person){
  return fixed[page]?person.role===fixed[page]:!['Super Admin','Admin Event','Admin Booth'].includes(person.role);
}
export function scopes(page,event){
  const booths=event.booths.map(b=>b.name);
  return page==='eventaccess'?[event.name]:page==='boothaccess'?booths:[event.name,...booths];
}
export function permissionRows(role,booth=false){
  if(!role)return [];
  return rolePages(role).filter(key=>(!booth||boothPages.includes(key))&&grants(role,key).includes('view'))
    .map(key=>[key,grants(role,key)]);
}
export function conflict(event,person,values){
  return event.staff.some(row=>row!==person && row.email.toLowerCase()===values.email.toLowerCase() && row.role===values.role);
}
export function writeAssignment(event,person,values){
  // Demo data can share object references with the global directory.
  if(!person)event.staff.push({...values});
  else {
    const index=event.staff.indexOf(person);
    if(index>=0)event.staff[index]={...person,...values};
  }
}
