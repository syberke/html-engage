import { can, isSuper, isManager, isBoothAdmin } from './access.js';
import { state, currentEvent } from './state.js';

const home = ['home', 'reicon:home-smile', null, 'Dashboard'];
const profile = ['profile', 'user-circle', null, 'Profil Akun'];
const sections = [
  ['edit', 'Event Information', 'event-information'],
  ['edit', 'Event Modules', 'event-modules'],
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
const stock = ['Management Stock', 'package', [
  ['stock', 'Stock Merchandise'], ['allocate', 'Allocation Stock'],
  ['evaluation', 'Stock Evaluation'], ['winners', 'Prize Winners']
]];
const booths = ['Management Booth', 'building-store', [
  ['booths', 'Booths'], ['eval', 'Booth Evaluation']
]];
const attendance = [
  ['check', 'qrcode', null, 'Check-in & Out'],
  ['attendance', 'clipboard-list', null, 'List Attendance']
];
const reports = ['reports', 'chart-bar', null, 'Reports'];
const logs = ['logs', 'history', null, 'Activity Logs'];
const settings = ['Settings', 'settings', [
  ['settings', 'Account Settings'], ['inbox', 'Notifications'],
  ['legal', 'Legal & Privacy'], ['smtp', 'SMTP Email']
]];
const portal = ['portal', 'world', null, 'Portal Peserta'];
const adminMenu = [
  home, profile,
  ['Event', 'calendar-event', [
    ['events', 'All Events'], ['create', 'Create Event'], ...eventLinks, ['micro', 'Template MicroSite']
  ]],
  stock, booths, ['mybooth', 'users', null, 'Booth Saya'], ...attendance,
  ['ADMINISTRATION'],
  ['users', 'user', null, 'Users'], ['roles', 'lock', null, 'Roles & Permissions'],
  ['archive', 'archive', null, 'Event Archive'], logs, reports,
  ['about', 'info-circle', null, 'About'], settings, portal
];
const boothMenu = [
  home, profile, ['mybooth', 'users', null, 'Participant Data'],
  ['queue', 'list-numbers', null, 'Virtual Queue'],
  ['Management Stock', 'package', [
    ['bstock', 'Stock Merchandise'], ['history', 'Merchandise History'],
    ['manual', 'Prize Winners'], ['redeem', 'Prize Redemption Log']
  ]],
  ['Quiz', 'trophy', [['bquiz', 'Quiz Configuration'], ['bsession', 'Quiz Session']]],
  ['games', 'device-gamepad-2', null, 'Game Configuration']
];
const eventMenu = [
  home, profile,
  ['Event', 'calendar-event', [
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
    rows = [...boothMenu, ['booths', 'arrow-left', null, 'Kembali ke Event']];
  } else if (isSuper()) rows = adminMenu;
  else {
    rows = [...eventMenu];
    const links = flattenMenu(boothMenu.slice(2)).filter(([id]) => can(id));
    if (links.length) rows.splice(5, 0, ['Booth', 'building-store', links]);
  }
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
