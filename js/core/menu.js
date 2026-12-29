import { can, isSuper } from './access.js';
import { state } from './state.js';

const adminMenu = [
  ["home","reicon:home-smile",null,"Dashboard"],
  ["EVENT MANAGEMENT"],
  [
    "Event",
    "calendar-event",
    [
      ["events", "All Events"],
      ["create", "Create Event"],
      ["workspace", "Event Dashboard"],
      ["edit", "Event Information"],
      ["packages", "Registration Options"],
      ["participants", "Participant Management"],
      ["staff", "Assigned Staff"],
      ["customroles", "Custom Roles"],
      ["eventaccess", "Admin Event Access"],
      ["micro", "Template MicroSite"],
    ],
  ],
  ["archive", "archive", null, "Event Archive"],
  ["check", "qrcode", null, "Check-in & Out"],
  ["attendance", "clipboard-list", null, "List Attendance"],
  ["OPERASIONAL"],
  [
    "Management Booth",
    "building-store",
    [
      ["booths", "Booths"],
      ["eval", "Booth Evaluation"],
      ["mybooth", "Booth Saya"],
    ],
  ],
  [
    "Management Stock",
    "package",
    [
      ["stock", "Stock Merchandise"],
      ["allocate", "Allocation Stock"],
      ["evaluation", "Stock Evaluation"],
      ["winners", "Prize Winners"],
    ],
  ],
  [
    "Quiz & Hadiah",
    "trophy",
    [
      ["quiz", "Quiz Configuration"],
      ["session", "Quiz Session"],
      ["draw", "Prize Draw"],
    ],
  ],
  ["reports", "chart-bar", null, "Reports"],
  ["ADMINISTRATION"],
  ["users", "user", null, "Users"],
  ["roles", "lock", null, "Roles & Permissions"],
  ["logs", "history", null, "Activity Logs"],
  [
    "Settings",
    "settings",
    [
      ["settings","Account Settings"],["inbox","Notifications"],["about", "About"],
      ["legal", "Legal & Privacy"],
      ["profile", "Profil Akun"],
    ],
  ],
  ["portal", "world", null, "Portal Peserta"],
];
const boothMenu = [
  ["mybooth", "users", null, "Participant Data"],
  ["queue", "list-numbers", null, "Virtual Queue"],
  [
    "Management Stock",
    "package",
    [
      ["bstock", "Stock Merchandise"],
      ["history", "Merchandise History"],
      ["manual", "Prize Winners"],
      ["redeem", "Prize Redemption Log"],
    ],
  ],
  [
    "Quiz",
    "trophy",
    [
      ["bsession", "Quiz Session"],
      ["bquiz", "Quiz Configuration"],
    ],
  ],
  ["games", "device-gamepad-2", null, "Game Configuration"],
  ["profile", "user-circle", null, "Profil Akun"],
  ["booths", "arrow-left", null, "Kembali ke Event"],
];

const flattenMenu = e => e.flatMap(([t, o, r, n]) => r || (o ? [[t, n]] : []));

const menuItems = [...flattenMenu(adminMenu), ...flattenMenu(boothMenu)];

const isBoothPage = () => flattenMenu(boothMenu).some(([e]) => state.page === e && !["profile", "booths"].includes(e));

export { menuItems, adminMenu, isBoothPage, boothMenu };

export function sidebarItems() {
  if (isSuper() && isBoothPage()) return [adminMenu[0], ...boothMenu];
  const items = [];
  let section;
  for (const row of adminMenu) {
    const [key, glyph, children] = row;
    if (!glyph) { section = row; continue; }
    const links = children?.filter(([id]) => can(id) && (isSuper() || id !== 'workspace'));
    if (children ? !links.length : !can(key)) continue;
    if (section) items.push(section);
    section = null;
    items.push(children ? [key, glyph, links] : row);
  }
  if (!isSuper()) {
    const links = flattenMenu(boothMenu).filter(([key]) => !['booths','profile','mybooth'].includes(key) && can(key));
    if (links.length) items.splice(1, 0, ['Booth', 'building-store', links]);
  }
  return items;
}
