import {batch} from '../components/bulk.js';
import { Summary } from '../components/list-tools.js';
import { langEO as L } from '../i18n/language.js';
import { vxH as h,vxProgress,vxPct } from '../components/dashboard.js';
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
        }), t.log.unshift(["Penyerahan", o.prize || o.name, -n.qty, e.name,Date.now()]), state.closeDialog(), logAction("Hadiah diserahkan");
      }
    })]
  }));
}

function Queue() {
  let e = currentBooth(),
    [t, o] = De.useState(-1),
    [r, n] = De.useState("Semua"),
    i = e.queue.filter(a => (t < 0 || a.game === t) && (r === "Semua" || a.status === r));
  const active=e.queue.filter(x=>x.status!=='Selesai').length;
  const next=i.find(x=>x.status==='Menunggu'&&
    e.queue.filter(y=>y.game===x.game&&['Dipanggil','Bermain'].includes(y.status)).length<e.games[x.game].capacity);
  return v.jsxs('div', {
    className:'directory',
    children: [v.jsxs(PageHeader, {
      children: [v.jsx(BoothSelector, {}), v.jsx(ActionButton, {
        disabled: !allowed('process'),
        i: "plus",
        on: () => navigate("join"),
        children: localEO("Daftar antrean")
      })]
    }), h(Summary,{rows:queueStatuses.map((status,index)=>[status,e.queue.filter(x=>x.status===status).length,e.queue.length,
      L('dari semua tiket','of all tickets'),['clock','speakerphone','player-play','circle-check'][index],[3,2,0,1][index]])}),
    h(Panel,{cls:'queue-progress'},h('div',{className:'row'},h('div',null,h('h2',null,e.name),
      h('p',null,L('Antrean aktif','Active queue'),' · ',active,' / ',e.capacity,' (',vxPct(active,e.capacity),'%)')),
      next&&allowed('process')&&h(ActionButton,{i:'speakerphone',on:()=>queueDetails(next)},L('Panggil ','Call '),queueNumber(next))),
      vxProgress(vxPct(active,e.capacity)),h('div',{className:'permission-tabs'},['Semua',...queueStatuses].map(key=>
        h('button',{key,'aria-pressed':r===key,onClick:()=>n(key)},localEO(key))))),
    v.jsx(Panel, {
        flat: true,
        children: v.jsx(DataTable, {
          title: "Antrean",
          bulk:batch({label:L('Panggil antrean','Call tickets'),action:'process',color:'primary',glyph:'speakerphone',
            eligible:p=>currentBooth()===e&&e.queue.includes(p)&&p.status==='Menunggu',
            validate:list=>e.games.some((game,i)=>list.filter(x=>x.game===i).length+
              e.queue.filter(x=>x.game===i&&['Dipanggil','Bermain'].includes(x.status)).length>game.capacity)?
              L('Kapasitas game tidak cukup. Kurangi pilihan.','Game is full. Select fewer tickets.'):'',
            describe:p=>queueNumber(p)+' · '+p.name,apply:list=>list.forEach(p=>p.status='Dipanggil')}),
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
            })]
          }),
          extraSearch:[t,r],
          heads: ["Tiket", "Peserta", "Game", "Status", "Feedback", "Aksi"],
          rows: i.map(a => {
            let s = e.games[a.game],
              l = queueStatuses.indexOf(a.status);
            return {record:a,...tableCell([queueNumber(a), a.name + " " + a.email, s.name, a.status, a.rating || "", ""], [v.jsx("a", {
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
            })])};
          })
        })
      })]
  });
}

export { Queue };
