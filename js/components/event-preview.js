import { ActionButton, Panel, PanelHeader, IconTile } from './ui.js';
import { coverImage } from '../core/state.js';
import { formatDate, demoDate } from '../core/format.js';
import { navigate } from '../router.js';
import { v, RS, kS, ym } from '../../vendor/runtime.js';

function EventPreview({
  e,
  m: t = e.micro,
  preview: o = false
}) {
  return v.jsxs("div", {
    className: "hero",
    style: {
      "--pic": "url(" + coverImage(e) + ")"
    },
    children: [v.jsxs("span", {
      children: [formatDate(e.startAtUtc), " \xB7 ", e.location]
    }), v.jsx("h1", {
      children: t.headline || e.name
    }), v.jsx("p", {
      children: t.description || e.description
    }), t.cta && v.jsx(ActionButton, {
      disabled: o || !renderContent(e),
      sx: {
        backgroundColor: t.color
      },
      on: () => navigate("register", e.id),
      children: renderContent(e) ? t.cta : "Registrasi ditutup"
    })]
  });
}

function renderContent(e) {
  let t = Date.parse(demoDate + "T07:00:00+07:00");
  return e.status === "Published" && e.count < e.capacity && Date.parse(e.registrationOpenAtUtc) <= t && t <= Date.parse(e.registrationCloseAtUtc);
}

function ContentBlock({
  n: e,
  e: t
}) {
  let o = e === "Narasumber" ? t.speakers : e === "Agenda" ? t.agenda : e === "Benefit" ? RS(t.benefits) : e === "Informasi" ? kS(t.additionalInformation) : null;
  return o && !o.length ? null : v.jsxs(Panel, {
    children: [v.jsx(PanelHeader, {
      n: e
    }), o ? o.map((r, n) => v.jsxs("div", {
      className: "flex",
      style: {
        marginBottom: 16
      },
      children: [v.jsx(IconTile, {
        i: (r.icon || "tabler-" + (e === "Narasumber" ? "user" : "circle-check")).replace("tabler-", "")
      }), v.jsxs("div", {
        children: [v.jsx("h3", {
          children: r.name || r.title
        }), v.jsxs("p", {
          children: [r.role || r.time, " ", r.location, " ", r.bio || r.description]
        }), r.contentHtml && v.jsx("div", {
          className: "rich",
          dangerouslySetInnerHTML: {
            __html: ym(r.contentHtml)
          }
        })]
      })]
    }, n)) : e === "Lokasi" ? v.jsxs(v.Fragment, {
      children: [v.jsx("p", {
        children: t.venueAddress || t.location
      }), /^https?:/.test(t.mapsUrl || "") && v.jsx("a", {
        href: t.mapsUrl,
        target: "_blank",
        rel: "noopener",
        children: "Google Maps \u2197"
      })]
    }) : v.jsx("p", {
      children: t.about || t.description
    })]
  });
}

export { EventPreview, ContentBlock, renderContent };
