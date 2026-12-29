import { can, assignedEvents, restorePreview, isManager, isSuper, allowedBooths } from './core/access.js';
import { menuItems, sidebarItems } from './core/menu.js';
import { state, currentEvent, currentBooth } from './core/state.js';

// Vercel serves index.html for single-segment page URLs.
const publicPages = ['portal', 'detail', 'register', 'ticket', 'join', 'pass', 'publicquiz'];
const pages = new Set([...menuItems.map(([key]) => key), ...publicPages, 'login', 'custom']);

function routeURL() {
  const params = new URLSearchParams();
  if (state.eventId) params.set('event', state.eventId);
  if (state.boothId) params.set('booth', state.boothId);
  if (state.page === 'custom') params.set('module', state.moduleKey);
  if (state.section) params.set('section', state.section);
  return '/' + state.page + (params.size ? '?' + params : '');
}

function selectPage(page, eventId, boothId, section) {
  state.closeDialog?.();
  state.previousPage = state.page;
  state.eventId = state.data.events[eventId] ? Number(eventId) : 0;
  state.boothId = currentEvent().booths[boothId] ? Number(boothId) : 0;
  state.section = section;
  state.page = pages.has(page) ? page : 'home';

  // Personal tickets stay in memory. Never include participant data in URLs.
  if (page === 'ticket' && !state.data.tickets.some(t => t.id === state.eventId && t.p === state.ticket)) {
    state.page = 'portal';
  }
  if (page === 'pass' && !currentBooth()?.queue.includes(state.pass)) state.page = 'detail';
  if (page === 'join' && !currentBooth()) state.page = 'detail';

  if (!publicPages.includes(state.page) && state.page !== 'login' && !isSuper()) {
    const assigned = assignedEvents();
    if (!assigned.includes(currentEvent())) {
      state.eventId = assigned[0]?.id ?? 0;
      state.boothId = 0;
    }
    const booths = allowedBooths();
    if (!booths.some(b => b.id === state.boothId)) state.boothId = booths[0]?.id ?? 0;
    if (!can(state.page)) state.page = state.guest ? 'login' : 'home';
    if (state.page === 'workspace' && isManager()) state.page = 'home';
  }
  if (!can(state.page)) state.page = 'home';
  const group = sidebarItems().find(([, , items]) => items?.some(([key]) => key === state.page));
  if (group) state.expandedMenu = group[0];
  document.body.classList.remove('open');
  state.renderPage?.(version => version + 1);
  window.scrollTo(0, 0);
}

function navigate(page, eventId = state.eventId, section = '') {
  const boothId = Number(eventId) === state.eventId ? state.boothId : 0;
  selectPage(page, eventId, boothId, section);
  syncURL('pushState');
}

function syncURL(method) {
  const url = routeURL();
  if (location.pathname + location.search + location.hash !== url) {
    history[method](null, '', url);
  }
}

function restoreRoute() {
  // Migrate bookmarks from the previous version without adding a history entry.
  const legacy = location.hash.startsWith('#/');
  const path = legacy ? location.hash.slice(1) : location.pathname + location.search;
  const [pathname, query] = path.split('?');
  const page = pathname.replace(/^\/|\/$/g, '');
  const params = new URLSearchParams(query);
  const index = key => /^\d+$/.test(params.get(key)) ? Number(params.get(key)) : 0;
  const eventId = params.has('event') || page ? index('event') : state.eventId;
  const moduleKey = params.get('module');
  const modules = state.data.events[eventId]?.cfg.customModules || [];
  state.moduleKey = ['agenda', 'speakers', 'race-categories', 'race-pack', 'sessions'].includes(moduleKey) || modules.some(m => m.key === moduleKey)
    ? moduleKey : 'agenda';
  selectPage(page || 'home', eventId, index('booth'), params.get('section') || '');
  syncURL('replaceState');
}

function initRouter() {
  restorePreview();
  restoreRoute();
  window.addEventListener('popstate', restoreRoute);
}

export { navigate, publicPages, initRouter };
