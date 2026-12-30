import { icon, ActionButton } from './ui.js';
import { localEO } from '../i18n/language.js';
import { state } from '../core/state.js';
import { v } from '../../vendor/runtime.js';

function confirmAction(e, t, o) {
  const danger=/hapus|nonaktif|cabut|delete|remove|suspend|revoke|deactivate/i.test(e);
  state.openDialog(e, v.jsxs("div", {
    className: "confirm-body"+(danger?" danger":""),
    children: [icon(danger?"trash":"alert-circle"), v.jsx("p", {
      children: t
    }), v.jsxs("div", {
      className: "actions",
      children: [v.jsx(ActionButton, {
        v: "tonal",
        c: "secondary",
        on: state.closeDialog,
        children: localEO("Batal")
      }), v.jsx(ActionButton, {
        c: danger?"error":"primary",
        on: () => {
          state.closeDialog(), o();
        },
        children: localEO("Konfirmasi")
      })]
    })]
  }), "xs");
}

export { confirmAction };
