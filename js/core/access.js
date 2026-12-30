// Demo visibility only. Production APIs must authorize the authenticated user separately.
import { state, currentEvent, activeEvents } from './state.js';

export const rightsByPage = {
  edit: 'Event Information', micro: 'Microsite', packages: 'Packages',
  participants: 'Participants', attendance: 'Attendance', check: 'Attendance',
  reports: 'Reports', custom: 'Agenda', booths: 'Booths', eval: 'Booths',
  games: 'Booths', queue: 'Virtual Queue', mybooth: 'Virtual Queue',
  stock: 'Merchandise', allocate: 'Merchandise', evaluation: 'Merchandise',
  bstock: 'Merchandise', history: 'Merchandise', manual: 'Merchandise', redeem: 'Merchandise',
  quiz: 'Quiz', session: 'Quiz', bquiz: 'Quiz', bsession: 'Quiz',
  winners: 'Prize Draw', draw: 'Prize Draw'
};

export const operator = () => state.preview || state.data.users[0];
export const isSuper = () => !state.preview && !state.guest;
export const isManager = () => !state.guest && state.preview?.role === 'Admin Event';
export const isBoothAdmin = () => !state.guest && state.preview?.role === 'Admin Booth';
export const isStaff = () => !state.guest && !isSuper() && !isManager();
export const roleName = () => isSuper() ? 'Super Admin' : isManager() ? 'Admin Event' :
  isBoothAdmin() ? 'Admin Booth' : operator().role === 'Staff' ? 'Staff' : 'Staff · ' + operator().role;

export function previewUsers() {
  const users = new Map();
  for (const person of [...state.data.users.slice(1), ...activeEvents().flatMap(e => e.staff)]) {
    if (person.role !== 'Super Admin' && person.email && !person.suspended && !state.data.users.some(u=>u.email===person.email && u.suspended))
      users.set(JSON.stringify([person.email, person.role]), person);
  }
  return [...users.values()];
}

export function setPreview(user, guest = false) {
  state.preview = user;
  state.guest = guest;
  state.userName = guest ? '' : operator().name;
  state.account = null;
  state.filterId = -1;
  state.expandedMenu = '';
  state.boothId = 0;
  try {
    if(guest)sessionStorage.removeItem('engage-owner-session');
    sessionStorage.setItem('engage-view', JSON.stringify(guest ? 'guest' : user ? [user.email, user.role] : null));
  } catch {}
}

export function restorePreview() {
  try {
    const saved = JSON.parse(sessionStorage.getItem('engage-view'));
    if (!saved) {
      const owner=state.data.users[0];
      const entry=state.data.localAccounts?.[JSON.stringify([owner.email,owner.role])];
      if (entry?.credential && sessionStorage.getItem('engage-owner-session')!==String(entry.credential.changed))setPreview(null,true);
      return;
    }
    const user = previewUsers().find(p => p.email === saved[0] && p.role === saved[1]);
    setPreview(user || null, !user);
  } catch {}
}

function assignment(event) {
  const user = operator();
  const global = state.data.users.find(p => p.email === user.email && p.role === user.role);
  if (global?.scope && global.scope !== 'Semua event' && global.scope !== event.name) return;
  const local = event.staff.find(p => p.email === user.email && p.role === user.role);
  if (local) return local;
  if (global?.scope) return global;
}

export function assignedEvents() {
  return isSuper() ? activeEvents() : state.guest ? [] : activeEvents().filter(assignment);
}

export function allowedBooths(event = currentEvent()) {
  const scope = (isStaff() || isBoothAdmin()) && assignment(event)?.scope;
  return event.booths.map((b, id) => ({ id, name: b.name }))
    .filter(b => !scope || scope === 'Semua event' || scope === event.name || b.name === scope);
}

export function can(page, event = currentEvent()) {
  if (['portal','login','detail','register','ticket','join','pass','publicquiz'].includes(page)) return true;
  if (state.guest || state.preview?.suspended) return false;
  const module = { quiz:'quiz', session:'quiz', draw:'doorprize', participants:'participants',
    booths:'booths', eval:'booths', stock:'merchandise', allocate:'merchandise', evaluation:'merchandise',
    winners:'merchandise', reports:'reports' }[page];
  if (module && event?.cfg?.enabledModules && !event.cfg.enabledModules.includes(module)) return false;
  if (isSuper()) return true;
  if (['home','profile','settings','security','preferences','inbox'].includes(page)) return true;
  if (!event || event.status === 'Archived' || !assignment(event)) return false;
  const role = event.roles?.find(r=>r.name===operator().role) || state.data.roles.find(r=>r.name===operator().role);
  if(!grants(role,page).includes('view'))return false;
  const scope=assignment(event).scope;
  if(isBoothAdmin() || (isStaff() && scope && scope!==event.name && scope!=='Semua event'))
    return boothPages.includes(page) && allowedBooths(event).length>0;
  return true;
}
export const actionsByPage = {
  edit:['edit'], micro:['edit','publish'], packages:['create','edit','delete','export'],
  participants:['create','edit','delete','export'], attendance:['export'], check:['process','export'],
  reports:['export'], custom:['create','edit','delete','export'], booths:['create','edit'], eval:[],
  games:['create','edit'], queue:['process','export'], mybooth:['process','export'],
  stock:['create','edit','export'], allocate:['process','export'], evaluation:['export'],
  bstock:['create','edit','export'], history:['export'], manual:['create','process','delete','export'],
  redeem:['export'], winners:['process','delete','export'], draw:['process','export'],
  quiz:['edit'], bquiz:['edit'], session:['process'], bsession:['process'],
  staff:['create','edit','delete','export'], boothaccess:['create','edit','delete','export'],
  customroles:['create','edit','delete','export'], logs:['export'], workspace:['publish','export']
};
export const boothPages=['mybooth','queue','bstock','history','manual','redeem','bsession','bquiz','games'];

export function rolePages(role){
  if(role.name==='Admin Booth')return boothPages;
  if(role.name==='Admin Event'||role.name==='Super Admin')return Object.keys(actionsByPage);
  return Object.keys(rightsByPage);
}

export function grants(role,page){
  if(!role || !rolePages(role).includes(page))return [];
  if(role.grants)return role.grants[page] || [];
  const admin=['Super Admin','Admin Event'].includes(role.name);
  if(!admin&&!role.rights?.includes(rightsByPage[page]))return [];
  // Legacy staff rights predate participant deletion. Grant that new action explicitly.
  const actions=actionsByPage[page].filter(action=>admin||page!=='participants'||action!=='delete');
  return ['view',...actions];
}

export function allowed(action,page=state.page,event=currentEvent()){
  if(isSuper())return actionsByPage[page] ? ['view',...actionsByPage[page]].includes(action) : true;
  if(page==='home' && isManager())page='workspace';
  if(!can(page,event))return false;
  const role=event?.roles?.find(r=>r.name===operator().role) || state.data.roles.find(r=>r.name===operator().role);
  return grants(role,page).includes(action);
}
