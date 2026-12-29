import { icon } from './ui.js';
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
  }, icon("material-symbols:translate-rounded")), De.default.createElement(Menu, {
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
