import { De } from '../../vendor/runtime.js';
import { Icon, Menu } from './controls.js';
import { ItemEO } from './search.js';
import { localizeTreeEO } from '../i18n/language.js';
import { state } from '../core/state.js';

function LanguageEO() {
  const [el, set] = De.useState(null);
  return De.default.createElement(De.default.Fragment, null, De.default.createElement(Icon, {
    "aria-label": "Bahasa / Language",
    onClick: e => set(e.currentTarget)
  }, De.default.createElement("svg", {
    width: "22",
    height: "22",
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeLinecap: "round",
    strokeLinejoin: "round",
    strokeWidth: "1.7"
  }, De.default.createElement("path", {
    d: "M4 5h11M9 3v2m3 0q-1 8-9 11m3-8q2 5 6 6m0 7 4.5-11L21 21m-7-4h5"
  }))), De.default.createElement(Menu, {
    anchorEl: el,
    open: !!el,
    onClose: () => set(null),
    anchorOrigin: {
      vertical: "center",
      horizontal: "right"
    },
    transformOrigin: {
      vertical: "top",
      horizontal: "right"
    },
    slotProps: {
      paper: {
        className: "eo-theme"
      }
    }
  }, ["Bahasa Indonesia", "English"].map((s, i) => De.default.createElement(ItemEO, {
    key: s,
    selected: !!i === state.english,
    onClick: () => {
      state.english = !!i;
      document.documentElement.lang = i ? "en" : "id";
      try {
        localStorage.setItem("engage-lang", document.documentElement.lang);
      } catch {}
      set(null);
      localizeTreeEO(document.body);
      state.refresh();
    }
  }, s))));
}

export { LanguageEO };
