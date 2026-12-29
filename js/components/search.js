import { can, assignedEvents, isStaff } from '../core/access.js';
import { Icon } from './controls.js';

import { icon } from './ui.js';
import { io, mc, De } from '../../vendor/runtime.js';
import { localEO, langEO } from '../i18n/language.js';
import { menuItems } from '../core/menu.js';
import { navigate } from '../router.js';

const ItemEO = io;

const DialogEO = mc;

function openSearch() {
  window.dispatchEvent(new Event("eo-search"));
}

function SearchEO() {
  const [open, set] = De.useState(false),
    [q, query] = De.useState(""),
    [focus, move] = De.useState(-1);
  De.useEffect(() => {
    function start() {
      query("");
      move(-1);
      set(true);
    }
    window.addEventListener("eo-search", start);
    return () => window.removeEventListener("eo-search", start);
  }, []);
  const shortcuts = [["home", "events", "participants", "reports"], ["check", "booths", "users", "roles"], ["profile", "settings", "legal", "logs"], ["create", "micro", "quiz", "attendance"]];
  const glyphs = ["reicon:home-smile", "calendar-event", "users", "chart-bar", "qrcode", "building-store", "user", "lock", "user-circle", "settings", "file-text", "history", "forms", "layout", "clipboard", "clipboard-list"];
  const rows = Array.from(new Map([...menuItems.filter(([key]) => can(key))].reverse()).entries()).map(([id, title]) => ({
    id,
    title: localEO(title),
    raw: title,
    icon: glyphs[shortcuts.flat().indexOf(id)] || "arrow-up-right"
  }));
  const filtered = [...rows, ...assignedEvents().map(x => ({
    id: can("workspace", x) ? "workspace" : "home",
    title: x.name,
    n: x.id,
    icon: "calendar-event"
  }))].filter(x => (x.title + " " + (x.raw || "")).toLowerCase().includes(q.trim().toLowerCase()));
  const groups = q.trim() ? [filtered] : shortcuts.map(ids => ids.map(id => rows.find(x => x.id === id)).filter(Boolean)),
    all = groups.flat();
  function go(x) {
    if (x) {
      set(false);
      navigate(x.id, x.n);
    }
  }
  De.useEffect(() => {
    if (focus >= 0) document.querySelector(".eoFind .chosenEO")?.scrollIntoView({
      block: "nearest"
    });
  }, [focus]);
  return De.default.createElement(DialogEO, {
    open,
    onClose: () => set(false),
    className: "eoFind",
    fullWidth: true,
    "aria-label": localEO("Search")
  }, De.default.createElement("div", {
    className: "findTop"
  }, icon("search"), De.default.createElement("input", {
    autoFocus: true,
    "aria-label": localEO("Search"),
    value: q,
    onChange: e => {
      query(e.target.value);
      move(e.target.value.trim() ? 0 : -1);
    },
    onKeyDown: e => {
      if (!all.length) return;
      if (e.key === "Enter") go(all[Math.max(0, focus)]);
      if (["ArrowDown", "ArrowUp"].includes(e.key)) {
        e.preventDefault();
        move((focus < 0 ? e.key === "ArrowDown" ? 0 : all.length - 1 : focus + (e.key === "ArrowDown" ? 1 : -1) + all.length) % all.length);
      }
    }
  }), De.default.createElement("span", null, "[esc]"), De.default.createElement(Icon, {
    "aria-label": localEO("Close"),
    onClick: () => set(false)
  }, icon("x"))), De.default.createElement("div", {
    className: "findBody " + (q.trim() ? "resultsEO" : "")
  }, groups.map((g, i) => De.default.createElement("section", {
    key: i
  }, De.default.createElement("small", null, q.trim() ? langEO("Hasil pencarian", "Search results") : langEO(["Sering dicari", "Aplikasi", "Halaman", "Formulir & Data"][i], ["Popular searches", "Apps", "Pages", "Forms & Charts"][i])), g.map(x => De.default.createElement("button", {
    key: all.indexOf(x),
    className: focus === all.indexOf(x) ? "chosenEO" : "",
    onClick: () => go(x)
  }, icon(x.icon), x.title)), !g.length && De.default.createElement("p", null, langEO("Tidak ada hasil", "No results"))))), De.default.createElement("div", {
    className: "findFoot"
  }, De.default.createElement("kbd", null, "\u2191 \u2193"), langEO("navigasi", "to navigate"), " ", De.default.createElement("kbd", null, "\u21B5"), langEO("untuk membuka", "to open"), " ", De.default.createElement("kbd", null, "esc"), langEO("untuk menutup", "to close")));
}

export { ItemEO, openSearch, SearchEO };
