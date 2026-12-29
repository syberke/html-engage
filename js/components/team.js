import { vxH as h } from './dashboard.js';
import { langEO as L } from '../i18n/language.js';
import { state } from '../core/state.js';

export function Portrait({ person, index }) {
  const user = state.data.users.find(u => u.email && u.email === person.email);
  const src = person.avatarUrl || person.photoUrl || person.avatar || user?.avatarUrl || user?.photoUrl;
  const label = person.name + ' · ' + person.role;
  const seed = [...person.name].reduce((sum, ch) => sum + ch.charCodeAt(0), index);
  const color = ['#7063dc','#06969f','#df7651','#2976ca'][seed % 4];
  const skin = ['#ffc999','#cb865e','#eaa879'][seed % 3];
  return h('span', { className: 'team-face', title: label, 'aria-label': label, role: 'img' },
    src ? h('img', { src, alt: '' }) :
      h('svg', { viewBox: '0 0 32 32', 'aria-hidden': true },
        h('rect', { width: 32, height: 32, fill: color, opacity: .24 }),
        h('path', { fill: '#382a43', d: index % 2 ? 'M8 13Q7 3 16 3T24 14Z' : 'M6 26V14Q6 3 16 3T26 14V26Z' }),
        h('path', { fill: color, d: 'M1 34Q4 22 16 22T31 34Z' }),
        h('rect', { x: 13, y: 18, width: 6, height: 8, rx: 3, fill: skin }),
        h('ellipse', { cx: 16, cy: 14, rx: 7, ry: 8, fill: skin }),
        h('path', { fill: '#382a43', d: 'M8 13Q7 4 16 4T24 13Q20 12 17 8Q13 12 8 13' }),
        ...[13,19].map(cx => h('circle', { key: cx, cx, cy: 14, r: .85, fill: '#302138' })),
        h('path', { d: 'M14 17Q16 19 18 17', fill: 'none', stroke: '#843f3b', strokeWidth: .9 })));
}

export function eventTeam(event) {
  const staff = event.staff || [];
  const leader = staff.find(p => /^(admin event|event admin)$/i.test((p.role || "").trim()))?.name || '—';
  const names = staff.map(p => p.name).join(', ');
  const team = !staff.length ? '—' : h('div', { className: 'team-stack', 'aria-label': L('Tim', 'Team') },
    staff.slice(0, 4).map((person, index) => h(Portrait, { key: index, person, index })),
    staff.length > 4 && h('span', { className: 'team-face', title: names }, '+' + (staff.length - 4)));
  return { leader, names, team };
}
