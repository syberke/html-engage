import { menuIcon } from './menu-icons.js';
import { can, isSuper, isManager, isBoothAdmin } from './access.js';
import { state, currentEvent } from './state.js';

const home = ['home', menuIcon('home'), null, 'Dashboard'];
const profile = ['profile', menuIcon('profile'), null, 'Profil Akun'];
const sections = [
  ['edit', 'Event Information', 'event-information'],
  ['edit', 'Event Modules', 'event-modules'],
  ['edit', 'Registration fields', 'registration-fields'],
  ['edit', 'Schedule & Capacity', 'schedule-capacity'],
  ['edit', 'Registration Configuration', 'registration-access'],
  ['edit', 'Branding & Visual', 'branding-visual'],
  ['edit', 'Additional Information Section', 'additional-information'],
  ['edit', 'Public / Participant Content', 'public-content']
];
const eventLinks = [
  ['workspace', 'Event Dashboard'], ...sections,
  ['quiz', 'Quiz Configuration'], ['session', 'Quiz Session'], ['draw', 'Prize Draw'],
  ['participants', 'Participant Management'], ['packages', 'Registration Options'],
  ['staff', 'Assigned Staff'], ['customroles', 'Custom Roles'], ['boothaccess','Admin Booth Access'], ['eventaccess', 'Admin Event Access']
];
const stock = ['Management Stock', menuIcon('Management Stock'), [
  ['stock', 'Stock Merchandise'], ['allocate', 'Allocation Stock'],
  ['evaluation', 'Stock Evaluation'], ['winners', 'Prize Winners']
]];
const booths = ['Management Booth', menuIcon('Management Booth'), [
  ['booths', 'Booths'], ['eval', 'Booth Evaluation']
]];
const attendance = [
  ['check', menuIcon('check'), null, 'Check-in & Out'],
  ['attendance', menuIcon('attendance'), null, 'List Attendance']
];
const reports = ['reports', menuIcon('reports'), null, 'Reports'];
const logs = ['logs', menuIcon('logs'), null, 'Activity Logs'];
const settings = ['Settings', menuIcon('Settings'), [
  ['settings','Account Settings'], ['security','Security'], ['preferences','Notification Settings'], ['inbox','Notification List'],
  ['legal', 'Legal & Privacy'], ['smtp', 'SMTP Email']
]];
const portal = ['portal', menuIcon('portal'), null, 'Portal Peserta'];
const adminMenu = [
  home, profile,
  ['Event', menuIcon('Event'), [
    ['events', 'All Events'], ['create', 'Create Event'], ...eventLinks, ['micro', 'Template MicroSite']
  ]],
  stock, booths, ['mybooth', menuIcon('booths'), null, 'Booth Saya'], ...attendance,
  ['ADMINISTRATION'],
  ['users', menuIcon('users'), null, 'Users'], ['Roles & Permissions',menuIcon('roles'),[['roles','Roles'],['permissions','Permissions']]],
  ['archive', menuIcon('archive'), null, 'Event Archive'], logs, reports,
  settings, portal
];
const boothMenu = [
  home, profile, ['mybooth', menuIcon('mybooth'), null, 'Participant Data'],
  ['queue', menuIcon('queue'), null, 'Virtual Queue'],
  ['Management Stock', menuIcon('Management Stock'), [
    ['bstock', 'Stock Merchandise'], ['history', 'Merchandise History'],
    ['manual', 'Prize Winners'], ['redeem', 'Prize Redemption Log']
  ]],
  ['Quiz', menuIcon('Quiz'), [['bquiz', 'Quiz Configuration'], ['bsession', 'Quiz Session']]],
  ['games', menuIcon('games'), null, 'Game Configuration']
];
const eventMenu = [
  home, profile,
  ['Event', menuIcon('Event'), [
    ['edit', 'Edit Event'], ['participants', 'Participant Management'],
    ['packages', 'Registration Options'], ['micro', 'Microsite'], ['quiz', 'Quiz Configuration'],
    ['session', 'Quiz Session'], ['draw', 'Prize Draw'], ['staff', 'Assigned Staff'],
    ['customroles', 'Custom Roles'], ['boothaccess','Admin Booth Access']
  ]],
  stock, booths, ...attendance, reports, logs
];

const flattenMenu = rows => rows.flatMap(([key, icon, children, title]) =>
  children || (icon ? [[key, title]] : []));
const menuItems = [...new Map(flattenMenu([...adminMenu, ...boothMenu]).reverse()).entries()].reverse();
const boothKeys = new Set(flattenMenu(boothMenu.slice(2)).map(([key]) => key));
const isBoothPage = () => boothKeys.has(state.page);

export function sidebarItems() {
  let rows;
  if (isBoothAdmin()) rows = boothMenu;
  else if (isBoothPage() && (isSuper() || isManager())) {
    rows = [...boothMenu, ['booths', menuIcon('back'), null, 'Kembali ke Event']];
  } else if (isSuper()) rows = adminMenu;
  else {
    rows = [...eventMenu];
    const links = flattenMenu(boothMenu.slice(2)).filter(([id]) => can(id));
    if (links.length) rows.splice(5, 0, ['Booth', 'building-store', links]);
  }
  if (!isSuper()) rows = [...rows,settings];
  const result = [];
  for (const row of rows) {
    const [key, glyph, children] = row;
    if (!glyph) { result.push(row); continue; }
    if (!children) { if (can(key)) result.push(row); continue; }
    const links = children.filter(([id]) => can(id));
    if (key === 'Event' && can('custom')) {
      const cfg = currentEvent().cfg;
      const modules = cfg.enabledModules.filter(id =>
        ['agenda','speakers','sessions','race-categories','race-pack'].includes(id))
        .map(id => [id, id[0].toUpperCase() + id.slice(1).replaceAll('-', ' ')]);
      for (const [id, label] of [...modules, ...cfg.customModules.map(m => [m.key,m.label])])
        links.push(['custom', label, id]);
    }
    if (links.length) result.push([key, glyph, links]);
  }
  return result;
}

export { menuItems, adminMenu, isBoothPage, boothMenu };
