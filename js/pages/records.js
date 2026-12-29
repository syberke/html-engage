import { isSuper } from '../core/access.js';
import { ActionButton, Panel, StatusChip, IconButton } from '../components/ui.js';
import { DataTable } from '../components/table.js';
import { DynamicForm } from '../components/form.js';
import { PageHeader } from '../components/page-header.js';
import { confirmAction } from '../components/confirm.js';
import { logAction } from '../core/actions.js';
import { menuItems } from '../core/menu.js';
import { state, currentEvent, permissions } from '../core/state.js';
import { sumBy, formatPrice } from '../core/format.js';
import { tableCell } from '../components/charts.js';
import { v } from '../../vendor/runtime.js';

function editRecord(e, t, o, r, n) {
  state.openDialog(e, v.jsx(DynamicForm, {
    defs: t,
    initial: o,
    submit: n,
    on: i => {
      let a = r(i);
      if (typeof a == "string") return a;
      state.closeDialog(), logAction(e);
    }
  }));
}

function Records() {
  let e = currentEvent(),
    t = e.cfg.customModules.find(c => c.key === state.moduleKey),
    o = state.page === "custom" ? state.moduleKey : state.page,
    r = o === "users" || o === "roles" ? state.data[o] : o === "customroles" ? e.roles : o === "eventaccess" ? e.staff : e[o] || (e.extra[o] ??= []),
    n = o === "roles" || o === "customroles",
    i = n ? [["name", "Nama peran"], ...permissions.map(c => [c, c, "check"])] : o === "packages" ? [["name", "Nama paket"], ["price", "Harga (Rp)", "number"], ["quota", "Kuota", "number"], ["benefits", "Benefit", "textarea"]] : o === "speakers" ? [["name", "Nama"], ["role", "Jabatan"], ["bio", "Biografi", "textarea"]] : o === "agenda" ? [["name", "Agenda"], ["time", "Waktu", "time"], ["location", "Lokasi"]] : t && state.page === "custom" ? [["name", "Judul"], ...t.fields.map(c => [c.key, c.label, c.type === "select" ? c.options : c.type, !c.required])] : [["name", "Nama"], ["email", "Email", "email"], ["role", "Role", [...new Set([...state.data.roles, ...e.roles].map(c => c.name))]], ["scope", "Cakupan", ["Semua event", e.name, ...e.booths.map(c => c.name)], true]],
    a = state.page === "custom" ? t?.label || o : menuItems.find(c => c[0] === o)[1];
  const fixed = ['Super Admin', 'Admin Event'];
  const roster = ['staff','eventaccess','users'].includes(o);
  const assignable = permissions.filter(k => !['Users','Audit'].includes(k));
  if (n) i = [i[0], ...assignable.map(k => [k, k, "check"])];
  if (roster) {
    const available = [...state.data.roles, ...(o === 'users' ? [] : e.roles)]
      .map(role => role.name).filter(name => name !== 'Super Admin' && (isSuper() || name !== 'Admin Event'));
    i[2][2] = [...new Set(available)];
    i[3][2] = o === 'users' ? ['Semua event', ...state.data.events.map(event => event.name)] :
      [e.name, ...e.booths.map(b => b.name)];
  }
  function locked(c) {
    return (n && fixed.includes(c.name)) || (roster &&
      (c.role === 'Super Admin' || (!isSuper() && c.role === 'Admin Event')));
  }
  function s(c) {
    editRecord((c ? "Edit " : "Tambah ") + a, i, c ? {
      ...c,
      ...Object.fromEntries((c.rights || []).map(p => [p, true]))
    } : {}, p => {
      if (o === "packages" && (p.quota < (c?.used || 0) || p.quota < 1 || sumBy(r.filter(u => u !== c), "quota") + p.quota > e.capacity)) return "Cek kuota terpakai dan kapasitas event. Kurangi kuota paket lain terlebih dulu.";
      if (n) {
        p.name = p.name.trim();
        const taken = [...state.data.roles, ...(e.roles || [])];
        if (!p.name || taken.some(role => role !== c && role.name.toLowerCase() === p.name.toLowerCase()))
          return state.english ? 'Choose a unique role name.' : 'Pilih nama peran yang unik.';
        p.rights = assignable.filter(key => p[key]);
        if (c && c.name !== p.name) {
          const people = o === 'roles' ? [...state.data.users, ...state.data.events.flatMap(event => event.staff)] : e.staff;
          people.filter(person => person.role === c.name).forEach(person => person.role = p.name);
        }
      }
      if (roster && !i[2][2].includes(p.role)) return 'Pilih peran yang tersedia.';
      if (o === 'users' && !c && !p.scope) return state.english ? 'Choose an event scope.' : 'Pilih cakupan acara.';
      if (o === 'users' && c) {
        for (const event of state.data.events) {
          for (const person of event.staff) {
            if (person.email === c.email && person.role === c.role) {
              person.name = p.name;
              person.email = p.email;
              person.role = p.role;
            }
          }
        }
      }
      c ? Object.assign(c, p) : r.push({
        ...p,
        used: 0
      });
    });
  }
  let l = n ? [["name", "Role"], ["rights", "Permissions"]] : i;
  return v.jsxs(v.Fragment, {
    children: [v.jsx(PageHeader, {
      global: ["users", "roles"].includes(o),
      n: a,
      children: v.jsx(ActionButton, {
        i: "plus",
        on: () => s(),
        children: "Tambah"
      })
    }), v.jsx(Panel, {
      flat: true,
      children: v.jsx(DataTable, {
        title: a,
        heads: [...l.map(c => c[1]), "Aksi"],
        rows: r.map(c => tableCell([...l.map(([p]) => c[p]), ""], [...l.map(([p]) => p === "rights" ? v.jsx("div", {
          className: "actions",
          style: {
            maxWidth: 520
          },
          children: c.rights.map(u => v.jsx(StatusChip, {
            children: u
          }, u))
        }) : p === "price" ? formatPrice(c[p]) : p === "quota" ? (c.used || 0) + " / " + c[p] : String(c[p] ?? "\u2014")), v.jsxs(v.Fragment, {
          children: [v.jsx(IconButton, {
            n: "edit",
            disabled: locked(c),
            on: () => s(c)
          }), v.jsx(IconButton, {
            n: "trash",
            disabled: locked(c) || (o === 'users' && state.data.events.some(event => event.staff.some(person => person.email === c.email))) || (n && (c.name === "Staff" || [...state.data.users, ...state.data.events.flatMap(event => event.staff)].some(user => user.role === c.name))) || !!c.used || o === "packages" && r.length === 1,
            on: () => confirmAction("Hapus data?", c.name, () => {
              r.splice(r.indexOf(c), 1), logAction(a + " diperbarui");
            })
          })]
        })]))
      })
    })]
  });
}

export { Records, editRecord };
