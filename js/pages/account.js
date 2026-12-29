import { operator, roleName, isSuper, assignedEvents, isStaff } from '../core/access.js';
import { Card, Ke, Form, Switch } from '../components/controls.js';
import { De } from '../../vendor/runtime.js';
import { LegalEO } from './legal.js';
import { isBoothPage } from '../core/menu.js';
import { localEO, langEO } from '../i18n/language.js';
import { logAction, changes } from '../core/actions.js';
import { navigate } from '../router.js';
import { pics } from '../data/images.js';
import { saveData } from '../data/storage.js';
import { state, activeEvents } from '../core/state.js';

function Account() {
  const u = operator(),
    profile = state.page === "profile",
    [tab, set] = De.useState(state.page === "legal" && isSuper() ? 2 : 0);
  const tabs = !profile && !isSuper() ? [localEO("Account")] : profile ? [localEO("Profile"), "Event", localEO("Tim")] : [localEO("Account"), localEO("Notifications"), localEO("Legal & Privacy")];
  return De.default.createElement("div", {
    className: "stack"
  }, profile ? De.default.createElement(Card, {
    flat: true
  }, De.default.createElement("div", {
    className: "coverEO"
  }), De.default.createElement("div", {
    className: "bio"
  }, De.default.createElement("img", {
    src: pics[3],
    width: "102"
  }), De.default.createElement("div", null, De.default.createElement("h2", null, u.name), De.default.createElement("p", null, roleName(), " \xB7 ", u.email)), De.default.createElement(Ke, {
    i: "settings",
    on: () => navigate("settings")
  }, localEO("Settings")))) : De.default.createElement("h2", null, localEO("Account Settings")), De.default.createElement("div", {
    className: "actions"
  }, tabs.map((x, i) => De.default.createElement(Ke, {
    key: x,
    v: tab === i ? "contained" : "text",
    on: () => set(i)
  }, x))), profile ? tab === 0 ? De.default.createElement("div", {
    className: "grid"
  }, De.default.createElement(Card, {
    s: "s4"
  }, De.default.createElement("small", null, localEO("ABOUT")), De.default.createElement("h2", null, u.name), De.default.createElement("p", null, u.email), De.default.createElement("p", null, assignedEvents().length, langEO(" event aktif", " active events"))), De.default.createElement(Card, {
    s: "s8"
  }, De.default.createElement("h2", null, isSuper() ? localEO("Activity Timeline") : localEO("Event")), (isSuper() ? state.data.logs : assignedEvents().map(e => e.name)).slice(0, 8).map((x, i) => De.default.createElement("div", {
    key: i,
    className: "timeline"
  }, x)))) : De.default.createElement(Card, null, tab === 1 ? assignedEvents().map(x => De.default.createElement(Ke, {
    key: x.id,
    v: "text",
    on: () => navigate(isStaff() ? "home" : "workspace", x.id)
  }, x.name)) : (isSuper() ? state.data.users : [u]).map(x => De.default.createElement("p", {
    key: x.email
  }, x.name, " \xB7 ", x.email))) : tab === 0 ? De.default.createElement(Card, null, De.default.createElement("div", {
    className: "stack"
  }, De.default.createElement("h2", null, localEO("Account Details")), De.default.createElement("img", {
    width: "72",
    style: {
      borderRadius: 10
    },
    src: pics[3]
  }), De.default.createElement(Form, {
    defs: [["name", localEO("Nama akun")], ...(isSuper() ? [["email", "Email", "email"]] : []), ["phone", localEO("Telepon")], ["city", localEO("Kota")]],
    initial: u,
    on: x => {
      if (!isSuper()) x.email = u.email;
      const detail = changes(u,x,[['name','Nama'],['email','Email'],['city','Kota']]);
      Object.assign(u, x);
      state.userName = u.name;
      logAction("Profil disimpan", {profile:u,detail:detail || "Profil akun",eventId:null});
    }
  }))) : tab === 1 ? De.default.createElement(Card, null, De.default.createElement("label", null, De.default.createElement(Switch, {
    checked: !u.mute,
    onChange: (e, v) => {
      u.mute = !v; if (isSuper()) state.data.mute = !v;
      saveData();
      state.refresh();
    }
  }), localEO("Tampilkan indikator notifikasi baru"))) : De.default.createElement(LegalEO, null));
}

export { Account };
