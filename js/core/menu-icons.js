// Iconify Reicon outline names shared by the sidebar, search and shortcuts.
const pages = {
  home:'home-smile', workspace:'home-smile', profile:'user-circle',
  Event:'calendar-date', events:'calendar-days', create:'calendar-add', edit:'calendar-edit',
  micro:'window-pointer', packages:'ticket', participants:'users', staff:'user-check',
  customroles:'shield-plus', eventaccess:'shield-lock', boothaccess:'shop-add',
  'Management Stock':'box', stock:'box-archive', allocate:'delivery',
  evaluation:'box-search', winners:'cup-star', 'Management Booth':'shop',
  booths:'store', eval:'chart-square', mybooth:'address-card', queue:'hourglass',
  bstock:'box', history:'box-time', manual:'medal-star', redeem:'gift',
  Quiz:'message-question', quiz:'check-list-square', bquiz:'check-list-square',
  session:'monitor', bsession:'monitor', games:'gamepad', draw:'ticket-star',
  check:'qr', attendance:'clipboard-check', users:'user', roles:'lock',
  archive:'archive', logs:'history', reports:'chart-bar-trend-up', security:'shield-lock', preferences:'bell',
  Settings:'gear', settings:'user-edit', inbox:'bell', legal:'shield-check',
  smtp:'envelope', portal:'globe', custom:'widget', back:'arrow-left'
};

const sections = {
  'event-information':'info-circle', 'event-modules':'widget', 'schedule-capacity':'clock-circle',
  'registration-access':'clipboard-list', 'branding-visual':'palette', 'additional-information':'note-add',
  'public-content':'file-content', agenda:'calendar-check', speakers:'microphone', sessions:'presentation',
  'race-categories':'ranking', 'race-pack':'box'
};

// Vuexy uses Tabler outlines for navigation. Preserve the requested home glyph.
const outline={
  profile:'user-circle',Event:'calendar-event',users:'user',roles:'lock',Settings:'settings',
  'Management Stock':'package','Management Booth':'building-store',mybooth:'building-store',
  booths:'building-store',check:'qrcode',attendance:'clipboard-check',reports:'chart-pie',
  archive:'archive',logs:'history',portal:'world',queue:'list-numbers',games:'device-gamepad-2',
  Quiz:'message-question',security:'shield-lock',smtp:'mail',preferences:'bell',
  events:'calendar',staff:'users-group',eventaccess:'user-shield',boothaccess:'building-store',
  participants:'users',micro:'browser',customroles:'shield-plus',stock:'box',session:'presentation'
};

export function menuIcon(page, section) {
  if(!section&&Object.hasOwn(outline,page))return "tabler:"+outline[page];
  const name = (Object.hasOwn(sections, section) && sections[section]) || pages[page] || 'widget';
  return 'reicon:' + name;
}
