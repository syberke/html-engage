import { Brand, ActionButton } from '../components/ui.js';
import { De, v } from '../../vendor/runtime.js';
import { EventCard } from '../components/event-card.js';
import { EventDetail } from './detail.js';
import { InputField } from '../components/input.js';
import { JoinQueue } from './join-queue.js';
import { LanguageEO } from '../components/language.js';
import { PageHeader } from '../components/page-header.js';
import { QueuePass } from './pass.js';
import { QuizSession } from './quiz-session.js';
import { Registration } from './registration.js';
import { Ticket } from './ticket.js';
import { currentEvent, activeEvents, state } from '../core/state.js';
import { demoDate, categories } from '../core/format.js';
import { localEO } from '../i18n/language.js';
import { navigate } from '../router.js';
import { pics } from '../data/images.js';

function ParticipantPortal() {
  let e = currentEvent(),
    [t, o] = De.useState("Semua"),
    [r, n] = De.useState(""),
    i = activeEvents().filter(a => a.status === "Published" && a.endAtUtc.slice(0, 10) >= demoDate && (t === "Semua" || a.kind === t) && a.name.toLowerCase().includes(r.toLowerCase()));
  return v.jsxs("div", {
    className: "public",
    children: [v.jsxs("div", {
      className: "pubnav actions",
      children: [(0, v.jsx)(LanguageEO, {}), v.jsx(Brand, {}), v.jsx("div", {
        className: "right"
      }), v.jsx(ActionButton, {
        v: "text",
        on: () => navigate("portal"),
        children: localEO("Jelajahi Event")
      }), v.jsx(ActionButton, {
        v: "text",
        i: "ticket",
        on: () => state.openDialog("Tiket saya", v.jsx("div", {
          className: "stack",
          children: state.data.tickets.length ? state.data.tickets.map(({
            id: a,
            p: s
          }, l) => v.jsxs(ActionButton, {
            v: "tonal",
            on: () => {
              state.ticket = s, navigate("ticket", a);
            },
            children: [s.code, " \xB7 ", s.name]
          }, l)) : "Belum ada tiket di sesi ini."
        })),
        children: "Tiket Saya"
      }), v.jsx(ActionButton, {
        v: "tonal",
        on: () => {
          state.loginMode = "login", navigate("login");
        },
        children: state.account?.name || "Masuk"
      }), v.jsx(ActionButton, {
        i: "reicon:home-smile",
        on: () => navigate(state.guest ? "login" : "home"),
        children: "Admin"
      })]
    }), state.page === "portal" ? v.jsxs(v.Fragment, {
      children: [v.jsxs("div", {
        className: "hero",
        style: {
          "--pic": "url(" + pics[0] + ")"
        },
        children: [v.jsx("b", {
          children: "PTC ENGAGE"
        }), v.jsx("h1", {
          children: "Temukan event pilihanmu"
        }), v.jsx("p", {
          children: state.data.about
        }), v.jsx(ActionButton, {
          on: () => document.getElementById("browse").scrollIntoView({
            behavior: "smooth"
          }),
          children: "Jelajahi event"
        })]
      }), v.jsx("div", {
        id: "browse",
        children: v.jsxs(PageHeader, {
          n: "Event mendatang",
          global: true,
          children: [v.jsx("div", {
            children: v.jsx(InputField, {
              placeholder: "Cari event\u2026",
              v: r,
              on: n
            })
          }), v.jsx("div", {
            children: v.jsx(InputField, {
              items: ["Semua", ...categories],
              v: t,
              on: o
            })
          })]
        })
      }), v.jsxs("div", {
        className: "gallery",
        children: [i.map(a => v.jsx(EventCard, {
          e: a
        }, a.id)), !i.length && "Tidak ada event yang sesuai."]
      })]
    }) : state.page === "ticket" ? v.jsx(Ticket, {
      p: state.ticket
    }) : state.page === "register" ? v.jsx(Registration, {}) : state.page === "join" ? v.jsx(JoinQueue, {}) : state.page === "pass" ? v.jsx(QueuePass, {}) : state.page === "publicquiz" ? v.jsx(QuizSession, {}) : v.jsx(EventDetail, {}), v.jsx("footer", {
      children: "PTC Engage \xB7 Demo lokal \xB7 Gunakan data fiktif"
    })]
  });
}

export { ParticipantPortal };
