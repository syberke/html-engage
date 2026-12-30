import { allowed } from '../core/access.js';
import { ActionButton, Panel, icon } from '../components/ui.js';
import { De, v, qK } from '../../vendor/runtime.js';
import { PageHeader } from '../components/page-header.js';
import { eventDefaults, readImage } from '../data/demo.js';
import { localEO } from '../i18n/language.js';
import { logAction, changes } from '../core/actions.js';
import { navigate } from '../router.js';
import { pics } from '../data/images.js';
import { state, currentEvent, coverImage } from '../core/state.js';

const formSections = [["event-information", "Event Information", "calendar-event"], ["event-modules", "Event Modules", "apps"], ["schedule-capacity", "Schedule & Capacity", "clock"], ["branding-visual", "Branding & Visual", "photo"], ["public-content", "Participant Content", "file-text"], ["additional-information", "Additional Information", "list-details"], ["registration-access", "Registration Access", "lock"]];

function EventForm() {
  let e = state.page === "create",
    [t, o] = De.useState(false),
    [r, n] = De.useState(""),
    [i, a] = De.useState(false),
    [s, l] = De.useState(state.section || "event-information"),
    [c] = De.useState(() => ({
      ...state.data.events[0],
      name: "PTC Community Day",
      slug: "ptc-community-" + (state.data.events.length + 1),
      startAtUtc: "2027-03-02T09:00",
      endAtUtc: "2027-03-02T16:00",
      registrationOpenAtUtc: "2026-12-01T09:00",
      registrationCloseAtUtc: "2027-03-01T19:00",
      description: "Temu komunitas dan aktivitas interaktif di Jakarta.",
      location: "Jakarta Convention Center",
      venueAddress: "Senayan, Jakarta",
      capacity: 800
    })),
    p = e ? t ? c : null : currentEvent(),
    u = De.useMemo(() => p ? {
      ...p,
      logoUrl: p.logoUrl || pics[3],
      heroImageUrl: coverImage(p),
      registrationImageUrl: p.registrationImageUrl || coverImage(p)
    } : null, [p]);
  async function d({
    request: f,
    assets: h,
    experienceConfig: g
  }) {
    if(!e && !allowed('edit'))return;
    if (state.data.events.some(y => y.slug === f.slug && (e || y.id !== state.eventId))) {
      n("Slug sudah dipakai event lain."), scrollTo(0, 0);
      return;
    }
    if (!e && f.capacity < currentEvent().count) {
      n("Kuota di bawah jumlah peserta."), scrollTo(0, 0);
      return;
    }
    a(true);
    let T = e ? eventDefaults(state.data.events.length, f.kind) : currentEvent();
    const detail = e ? f.name : [
      changes(T,f,Object.keys(f).filter(k=>k in T && typeof f[k] !== 'object' && !/password|token|secret|image/i.test(k)).map(k=>[k,localEO(k)])),
      ...Object.keys(g).filter(k=>JSON.stringify(g[k]) !== JSON.stringify(T.cfg?.[k])).map(k=>localEO(k)),
      ...Object.keys(h).filter(k=>h[k])
    ].filter(Boolean).join(' · ');
    Object.assign(T, f, {
      cfg: g
    });
    for (let y of ["startAt", "endAt", "registrationOpenAt", "registrationCloseAt"]) T[y + "Utc"] = f[y];
    for (let [y, m] of [["hero", "heroImageUrl"], ["logo", "logoUrl"], ["registration", "registrationImageUrl"]]) T[m] = h[y] ? await readImage(h[y]) : u?.[m];
    e && (T.packages[0].quota = T.capacity, state.data.events.push(T)), logAction(T.name + " tersimpan",{eventId:T.id,detail:detail || localEO(s)}), navigate("workspace", T.id);
  }
  return v.jsxs(v.Fragment, {
    children: [v.jsxs(PageHeader, {
      global: true,
      n: e ? "Create Event" : "Edit Event",
      d: e ? "Event / Create Event" : currentEvent().name,
      children: [e && v.jsx(ActionButton, {
        v: "tonal",
        i: "sparkles",
        on: () => o(!t),
        children: t ? "Form kosong" : "Isi contoh lengkap"
      }), v.jsx(ActionButton, {
        c: "secondary",
        v: "outlined",
        on: () => navigate("events"),
        children: localEO("All Events")
      }), v.jsx(ActionButton, {
        i: "device-floppy",disabled:!e && !allowed('edit'),
        on: () => document.querySelector(".eventform form").requestSubmit(),
        children: localEO("Simpan")
      })]
    }), v.jsxs("div", {
      className: "grid",
      children: [v.jsx(Panel, {
        s: "s3",
        cls: "sticky",
        children: v.jsx("div", {
          className: "customgrid",
          children: formSections.map(([f, h, g]) => v.jsxs("button", {
            className: "navlink " + (s === f ? "active" : ""),
            onClick: () => {
              l(f), document.getElementById(f)?.scrollIntoView({
                behavior: "smooth"
              });
            },
            children: [icon(g), h]
          }, f))
        })
      }), v.jsx("div", {
        className: "s9 eventform", inert: !e && !allowed('edit') ? true : undefined,
        children: v.jsx(qK, {
          event: u,
          experienceConfig: p?.cfg,
          submitLabel: e ? "Create Event" : "Save Changes",
          error: r,
          submitting: i,
          onSubmit: d,
          onCancel: () => navigate("events")
        }, String(t))
      })]
    })]
  });
}

export { EventForm };
