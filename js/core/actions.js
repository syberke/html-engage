import { localAccount } from './local-account.js';
import { saveData } from '../data/storage.js';
import { state } from './state.js';

export function changes(before, after, fields) {
  const display = value => String(value ?? '').slice(0,75) || '—';
  return fields.flatMap(([key,label]) => {
    const a = before[key], b = after[key];
    if (String(a ?? '') === String(b ?? '') || (!a && b === false)) return [];
    return [label+' '+(a == null ? '' : display(a)+' → ')+display(b)];
  }).join(' · ');
}

const globalPages = ['users','roles','permissions','login','profile','settings','legal','security','preferences','smtp'];
export function logAction(message, options = {}) {
  const data = state.data;
  const { profile, invoice, eventId = globalPages.includes(state.page) ? null : state.eventId } = options;
  const id = data.logs.unshift(message);
  if (state.preview && !state.guest) (localAccount().notes ??= []).push(id);
  data.noteTimes ??= {};
  data.noteTimes[id] = Date.now();
  data.activityMeta ??= {};
  data.activityMeta[id] = {
    actor: options.actor || state.account?.name || state.userName || 'Peserta',
    eventId, route:'/'+state.page, detail: options.detail || data.events[eventId]?.name || '',
    profile: profile && {name:profile.name,email:profile.email,role:profile.role || 'Peserta',scope:profile.scope},
    invoice
  };
  state.refresh();
  if(!options.silent)state.notify(message, 'success');
  saveData();
}
