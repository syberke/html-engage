import { vxH as h } from './dashboard.js';
import { icon } from './ui.js';
import { langEO as L } from '../i18n/language.js';
import { state } from '../core/state.js';
import { operator, previewUsers, setPreview, assignedEvents } from '../core/access.js';
import { navigate } from '../router.js';

export function RolePicker() {
  const people = [state.data.users[0], ...previewUsers()];
  return h('div', { className: 'role-list' }, ...people.map((user, index) => {
    const title = !index ? 'Super Admin' : ['Admin Event','Admin Booth'].includes(user.role) ? user.role :
      L('Staf', 'Staff') + (user.role === 'Staff' ? '' : ' · ' + user.role);
    return h('button', { key: index, 'aria-pressed': user === operator(),
      onClick: () => {
        setPreview(index ? user : null);
        navigate('home', assignedEvents()[0]?.id ?? 0);
      }
    }, icon(index ? 'user' : 'shield-check'), h('span', null, h('b', null, title),
      h('small', null, user.name + ' · ' + user.email)), user === operator() && icon('check'));
  }));
}
