import { allowed } from '../core/access.js';
import { ActionButton, Panel, IconTile, StatusChip, IconButton } from '../components/ui.js';
import { BoothSelector } from '../components/booth-selector.js';
import { DataTable } from '../components/table.js';
import { DynamicForm } from '../components/form.js';
import { InputField } from '../components/input.js';
import { PageHeader } from '../components/page-header.js';
import { PrizeCard } from '../components/prizes.js';
import { currentBooth, state } from '../core/state.js';
import { localEO } from '../i18n/language.js';
import { logAction } from '../core/actions.js';
import { navigate } from '../router.js';
import { queueStatuses, queueNumber, queueDetails, QueueCard } from '../components/queue.js';
import { tableCell } from '../components/charts.js';
import { tones, statusColor } from '../core/format.js';
import { v, Wo, De } from '../../vendor/runtime.js';

function completeSession(e) {
  let t = currentBooth(),
    o = t.games[e.game],
    r = t.stock.find(n => n.name === o.prize);
  if (!e.rating || e.status !== "Selesai" || e.sent) return state.notify("Periksa status sesi, feedback dan penyerahan.");
  if (o.mode === "Poin" && (!(e.score >= o.min) || !r?.qty)) return state.notify("Skor belum cukup atau stok habis.");
  state.openDialog("Penyerahan merchandise", v.jsxs("div", {
    className: "stack",
    children: [v.jsxs(Wo, {
      severity: "info",
      children: [e.name, " \xB7 ", o.name, " \xB7 ", o.mode === "Poin" ? e.score + "/" + o.max + " poin \xB7 " + r.name + " \xB7 stok " + r.qty : "Hasil karya peserta"]
    }), v.jsx(DynamicForm, {
      defs: [["qty", "Jumlah aktual", "number"], ["confirm", "Verifikasi penyerahan", "check"]],
      initial: {
        qty: 1
      },
      on: n => {
        if (!n.confirm || !n.qty || r && n.qty > r.qty) return "Periksa jumlah dan konfirmasi penyerahan.";
        o.mode === "Poin" && (r.qty -= n.qty), e.sent = true, t.gifts.push({
          name: e.name,
          item: o.mode === "Poin" ? r.name : "Hasil karya",
          qty: n.qty,
          game: o.name
        }), t.log.unshift(["Penyerahan", o.prize || o.name, -n.qty, e.name]), state.closeDialog(), logAction("Hadiah diserahkan");
      }
    })]
  }));
}

function Queue() {
  let e = currentBooth(),
    [t, o] = De.useState(-1),
    [r, n] = De.useState("Semua"),
    i = e.queue.filter(a => (t < 0 || a.game === t) && (r === "Semua" || a.status === r));
  return v.jsxs(v.Fragment, {
    children: [v.jsxs(PageHeader, {
      children: [v.jsx(BoothSelector, {}), v.jsx(ActionButton, {
        disabled: !allowed('process'),
        i: "plus",
        on: () => navigate("join"),
        children: localEO("Daftar antrean")
      })]
    }), v.jsxs("div", {
      className: "stack",
      children: [v.jsx("div", {
        className: "grid",
        children: queueStatuses.map((a, s) => v.jsx(Panel, {
          s: "s3",
          children: v.jsxs("div", {
            className: "flex pointer",
            onClick: () => n(a),
            children: [v.jsx(IconTile, {
              i: ["clock", "speakerphone", "player-play", "circle-check"][s],
              c: tones[s]
            }), v.jsxs("div", {
              children: [v.jsx("h2", {
                children: e.queue.filter(l => l.status === a).length
              }), v.jsx("p", {
                children: a
              })]
            })]
          })
        }, a))
      }), v.jsx(Panel, {
        flat: true,
        children: v.jsx(DataTable, {
          title: "Antrean",
          controls: v.jsxs(v.Fragment, {
            children: [v.jsx("div", {
              children: v.jsx(InputField, {
                items: [{
                  id: -1,
                  name: "Semua game"
                }, ...e.games.map((a, s) => ({
                  id: s,
                  name: a.name
                }))],
                v: t,
                on: o
              })
            }), v.jsx("div", {
              children: v.jsx(InputField, {
                items: ["Semua", ...queueStatuses],
                v: r,
                on: n
              })
            })]
          }),
          heads: ["Tiket", "Peserta", "Game", "Status", "Feedback", "Aksi"],
          rows: i.map(a => {
            let s = e.games[a.game],
              l = queueStatuses.indexOf(a.status);
            return tableCell([queueNumber(a), a.name + " " + a.email, s.name, a.status, a.rating || "", ""], [v.jsx("a", {
              onClick: () => {
                state.pass = a, navigate("pass");
              },
              children: queueNumber(a)
            }), v.jsxs("div", {
              children: [v.jsx("b", {
                children: a.name
              }), v.jsx("small", {
                children: a.email
              })]
            }), v.jsxs("div", {
              children: [s.name, v.jsxs("small", {
                children: [s.duration, " menit \xB7 ", s.capacity, " pemain"]
              })]
            }), v.jsx(StatusChip, {
              c: statusColor(a.status),
              children: a.status
            }), a.rating ? v.jsxs("a", {
              onClick: () => state.openDialog("Feedback", v.jsx("p", {
                children: a.review
              })),
              children: [a.rating, " \u2605"]
            }) : "\u2014", !allowed('process') ? '—' : l < 3 ? v.jsxs("div", {
              className: "actions",
              children: [l === 2 && v.jsxs(v.Fragment, {
                children: [v.jsx(PrizeCard, {
                  x: a,
                  g: s
                }), v.jsx(IconButton, {
                  n: a.paused ? "player-play" : "player-pause",
                  on: () => {
                    a.paused ? (a.start += Date.now() - a.paused, delete a.paused) : a.paused = Date.now(), state.refresh();
                  }
                })]
              }), v.jsx(ActionButton, {
                disabled: !!a.paused,
                v: "tonal",
                on: () => queueDetails(a),
                children: ["Panggil", "Mulai", "Selesaikan"][l]
              })]
            }) : a.rating ? s.mode === "Tanpa hadiah" || a.sent ? "Selesai" : v.jsx(ActionButton, {
              v: "tonal",
              on: () => completeSession(a),
              children: "Serahkan"
            }) : v.jsx(ActionButton, {
              on: () => state.openDialog("Ulasan", v.jsx(QueueCard, {
                x: a
              })),
              children: "Feedback"
            })]);
          })
        })
      })]
    })]
  });
}

export { Queue };
