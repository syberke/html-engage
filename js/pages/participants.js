import { allowed } from '../core/access.js';
import { can } from '../core/access.js';
import { ActionButton, Panel, IconTile, PanelHeader, StatusChip, IconButton } from '../components/ui.js';
import { DataTable } from '../components/table.js';
import { De, v, Hh, Lt } from '../../vendor/runtime.js';
import { InputField } from '../components/input.js';
import { PageHeader } from '../components/page-header.js';
import { Registration } from './registration.js';
import { Ticket } from './ticket.js';
import { currentEvent, state } from '../core/state.js';
import { localEO } from '../i18n/language.js';
import { logAction } from '../core/actions.js';
import { tableCell } from '../components/charts.js';
import { tones, formatNumber, statusColor, formatPrice } from '../core/format.js';

function Participants() {
  let e = currentEvent(),
    [t, o] = De.useState("Semua"),
    [r, n] = De.useState(""),
    i = e.people.filter(s => t === "Semua" || s.status === t);
  function a(s) {
    if(!allowed('process','check'))return;
    if (!s) return state.notify("Nomor tiket tidak ditemukan.");
    if (s.status === "Keluar") return state.notify("Peserta telah check-out.");
    const previous = s.status;
    s.status === "Hadir" ? (s.status = "Keluar", e.out++) : (s.status = "Hadir", e.att++), n(""), logAction(s.name+' · '+s.status,{detail:[e.name,s.code,previous+' → '+s.status].join(' · ')});
  }
  return v.jsxs(v.Fragment, {
    children: [v.jsx(PageHeader, {
      children: allowed('create','participants') && v.jsx(ActionButton, {
        on: () => state.openDialog("Registrasi manual", v.jsx(Registration, {
          admin: true
        }), "md"),
        i: "user-plus",
        children: "Tambah peserta"
      })
    }), v.jsxs("div", {
      className: "stack",
      children: [v.jsx(Panel, {
        children: v.jsx("div", {
          className: "actions",
          children: [["Terdaftar", e.count], ["Check-in", e.att], ["Di lokasi", e.att - e.out], ["Check-out", e.out]].map(([s, l], c) => v.jsxs("div", {
            className: "grow flex",
            children: [v.jsx(IconTile, {
              i: ["users", "qrcode", "map-pin", "logout"][c],
              c: tones[c]
            }), v.jsxs("div", {
              children: [v.jsx("h2", {
                children: formatNumber(l)
              }), v.jsx("small", {
                children: s
              })]
            })]
          }, s))
        })
      }), state.page === "check" && allowed('process') && v.jsxs(Panel, {
        children: [v.jsx(PanelHeader, {
          n: "Pemindai tiket",
          d: "Masukkan hasil pindai atau pilih nomor tiket contoh."
        }), v.jsxs("div", {
          className: "actions",
          children: [v.jsx("div", {
            className: "grow",
            children: v.jsx(Hh, {
              freeSolo: true,
              options: e.people.map(s => s.code),
              inputValue: r,
              onInputChange: (s, l) => n(l),
              renderInput: s => v.jsx(Lt, {
                ...s,
                placeholder: "PTC-1-1001"
              })
            })
          }), v.jsx(ActionButton, {
            on: () => a(e.people.find(s => s.code === r)),
            i: "scan",
            children: "Proses tiket"
          })]
        })]
      }), v.jsx(Panel, {
        flat: true,
        children: v.jsx(DataTable, {
          title: localEO("Peserta"),
          controls: v.jsx("div", {
            children: v.jsx(InputField, {
              items: ["Semua", "Terdaftar", "Hadir", "Keluar"],
              v: t,
              on: o
            })
          }),
          heads: ["Peserta", "Nomor tiket", "Paket", "Status", "Aksi"],
          rows: i.map(s => tableCell([s.name + " " + s.email, s.code, s.pack, s.status, ""], [v.jsxs("div", {
            children: [v.jsx("b", {
              children: s.name
            }), v.jsx("small", {
              children: s.email
            })]
          }), v.jsx("a", {
            onClick: () => state.openDialog("Tiket peserta", v.jsx(Ticket, {
              p: s
            })),
            children: s.code
          }), s.pack, v.jsx(StatusChip, {
            c: statusColor(s.status),
            children: s.status
          }), v.jsxs(v.Fragment, {
            children: [v.jsx(IconButton, {
              n: "eye",
              on: () => state.openDialog("Data peserta", v.jsx("div", {
                className: "stack",
                children: [s.name, s.phone, s.email, s.pack, formatPrice(s.paid), ...e.cfg.registrationFields.map(l => l.label + " \xB7 " + (s["field_" + l.key] || "\u2014"))].map((l, c) => v.jsx("p", {
                  children: l
                }, c))
              }))
            }), allowed('process','check') && v.jsx(ActionButton, {
              v: "tonal",
              disabled: s.status === "Keluar",
              on: () => a(s),
              children: s.status === "Terdaftar" ? "Check-in" : "Check-out"
            })]
          })]))
        })
      }), v.jsx("small", {
        children: "Tabel menampilkan sampel peserta dari total registrasi simulasi."
      })]
    })]
  });
}

export { Participants };
