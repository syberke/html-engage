import { Panel, StatusChip, ActionButton } from '../components/ui.js';
import { PrizeCard } from '../components/prizes.js';
import { QrCode } from './ticket.js';
import { currentBooth, state } from '../core/state.js';
import { navigate } from '../router.js';
import { queueNumber, queueDetails, QueueCard } from '../components/queue.js';
import { statusColor } from '../core/format.js';
import { v, Wo } from '../../vendor/runtime.js';

function QueuePass() {
  let e = currentBooth(),
    t = state.pass,
    o = e.games[t.game],
    r = e.queue.filter(n => n.game === t.game && n.num < t.num && n.status !== "Selesai").length;
  return v.jsx("div", {
    style: {
      maxWidth: 480,
      margin: "auto"
    },
    className: "mid stack",
    children: v.jsx(Panel, {
      children: v.jsxs("div", {
        className: "stack",
        children: [v.jsx("h2", {
          children: e.name
        }), v.jsxs("p", {
          children: [o.name, " \xB7 ", t.name]
        }), v.jsx("h1", {
          style: {
            fontSize: 48
          },
          children: queueNumber(t)
        }), v.jsx(QrCode, {
          code: t.code
        }), v.jsx(StatusChip, {
          c: statusColor(t.status),
          children: t.status
        }), t.status === "Menunggu" && v.jsxs("p", {
          children: ["Estimasi ", Math.floor(r / o.capacity) * o.duration, " menit \xB7 ", r, " peserta di depan"]
        }), t.status === "Dipanggil" && v.jsxs(Wo, {
          severity: "success",
          children: ["Silakan menuju ", e.name, " untuk ", o.name, "."]
        }), t.status === "Bermain" && v.jsxs(v.Fragment, {
          children: [v.jsx(PrizeCard, {
            x: t,
            g: o
          }), v.jsx(ActionButton, {
            disabled: !!t.paused,
            on: () => queueDetails(t),
            children: "Selesaikan game"
          })]
        }), t.status === "Selesai" && (t.rating ? v.jsx("p", {
          children: "Terima kasih atas ulasanmu."
        }) : v.jsx(QueueCard, {
          x: t
        })), v.jsx(ActionButton, {
          v: "outlined",
          on: () => navigate("queue"),
          children: "Lihat antrean petugas"
        })]
      })
    })
  });
}

export { QueuePass };
