import { DynamicForm } from '../components/form.js';
import { PageHeader } from '../components/page-header.js';
import { Panel, ActionButton } from '../components/ui.js';
import { confirmAction } from '../components/confirm.js';
import { createDemoData } from '../data/demo.js';
import { localEO } from '../i18n/language.js';
import { logAction } from '../core/actions.js';
import { navigate } from '../router.js';
import { pics } from '../data/images.js';
import { saveData } from '../data/storage.js';
import { state } from '../core/state.js';
import { v, pu } from '../../vendor/runtime.js';

function Profile() {
  return v.jsxs(v.Fragment, {
    children: [v.jsx(PageHeader, {
      global: true
    }), v.jsx(Panel, {
      children: v.jsxs("div", {
        className: "stack",
        children: [v.jsx(pu, {
          src: pics[3],
          sx: {
            width: 80,
            height: 80
          }
        }), v.jsx(DynamicForm, {
          defs: [["name", "Nama akun"], ["email", "Email", "email"]],
          initial: state.data.users[0],
          on: e => {
            state.userName = e.name, Object.assign(state.data.users[0], e), logAction("Profil disimpan");
          }
        }), v.jsx(ActionButton, {
          c: "error",
          v: "tonal",
          on: () => {
            state.loginMode = "login", navigate("login");
          },
          children: localEO("Logout")
        }), v.jsx(ActionButton, {
          v: "outlined",
          on: () => confirmAction("Reset simulasi", "Pulihkan data contoh dan hapus perubahan lokal?", () => {
            state.data = createDemoData(), state.filterId = -1, state.userName = state.data.users[0].name, state.account = null, state.boothId = 0, saveData(), navigate("home", 0);
          }),
          children: "Reset data demo"
        })]
      })
    })]
  });
}
