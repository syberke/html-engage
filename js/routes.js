import { BoothDashboard } from './pages/booth-dashboard.js';
import { Smtp } from './pages/smtp.js';
import { isBoothAdmin } from './core/access.js';
import { StaffDashboard } from './pages/staff-dashboard.js';
import { isManager, isSuper, assignedEvents, can } from './core/access.js';
import { About } from './pages/about.js';
import { Account } from './pages/account.js';
import { ActivityLog } from './pages/activity-log.js';
import { Analytics } from './pages/dashboard.js';
import { Booths } from './pages/booths.js';
import { EventDashboard } from './pages/event-dashboard.js';
import { EventForm } from './pages/event-form.js';
import { Events } from './pages/events.js';
import { Games } from './pages/games.js';
import { MicrositeEditor } from './pages/microsite-editor.js';
import { NoticeEO } from './components/notifications.js';
import { PageHeader } from './components/page-header.js';
import { Panel, ActionButton } from './components/ui.js';
import { Participants } from './pages/participants.js';
import { PrizeDraw } from './pages/prize-draw.js';
import { Queue } from './pages/queue.js';
import { Quiz } from './pages/quiz.js';
import { QuizSession } from './pages/quiz-session.js';
import { Records } from './pages/records.js';
import { Reports } from './pages/reports.js';
import { Stock } from './pages/stock.js';
import { Winners } from './pages/winners.js';
import { currentBooth, state } from './core/state.js';
import { isBoothPage } from './core/menu.js';
import { localEO } from './i18n/language.js';
import { navigate } from './router.js';
import { v } from '../vendor/runtime.js';

function AdminPage() {
  if (!can(state.page)) return v.jsx(Panel, { children: localEO("Access denied") });
  if (isBoothAdmin() && state.page === 'home') return v.jsx(BoothDashboard, {});
  if (!isSuper() && state.page === 'home') {
    return v.jsx(isManager() && assignedEvents().length ? EventDashboard : StaffDashboard, {});
  }
  if (isBoothPage() && !currentBooth()) return v.jsxs(v.Fragment, {
    children: [v.jsx(PageHeader, {}), v.jsxs(Panel, {
      children: [v.jsx("p", {
        children: "Belum ada booth untuk event ini."
      }), v.jsx(ActionButton, {
        on: () => navigate(can("booths") ? "booths" : "home"),
        children: localEO("Kelola Booth")
      })]
    })]
  });
  const pages = {
    home: Analytics, smtp: Smtp,
    settings: Account,
    inbox: () => (0, v.jsx)(NoticeEO, {
      full: true
    }),
    events: Events,
    archive: Events,
    workspace: EventDashboard,
    create: EventForm,
    edit: EventForm,
    participants: Participants,
    check: Participants,
    attendance: Participants,
    queue: Queue,
    mybooth: Queue,
    quiz: Quiz,
    bquiz: Quiz,
    session: QuizSession,
    bsession: QuizSession,
    draw: PrizeDraw,
    reports: Reports,
    micro: MicrositeEditor,
    booths: Booths,
    eval: Booths,
    games: Games,
    profile: Account,
    about: About,
    legal: Account,
    logs: ActivityLog,
    manual: Winners,
    redeem: Winners,
    winners: Winners,
    stock: Stock,
    bstock: Stock,
    allocate: Stock,
    evaluation: Stock,
    history: Stock,
    packages: Records,
    staff: Records,
    customroles: Records,
    eventaccess: Records,
    boothaccess: Records,
    users: Records,
    roles: Records,
    custom: Records
  };
  const Page = pages[state.page] || Analytics;
  return v.jsx(Page, {});
}

export { AdminPage };
