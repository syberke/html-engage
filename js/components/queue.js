import { ActionButton } from './ui.js';
import { De, v, hy } from '../../vendor/runtime.js';
import { InputField } from './input.js';
import { currentBooth, state } from '../core/state.js';
import { editRecord } from '../pages/records.js';
import { localEO } from '../i18n/language.js';
import { logAction } from '../core/actions.js';

const queueStatuses = ["Menunggu", "Dipanggil", "Bermain", "Selesai"];

const queueNumber = e => String.fromCharCode(65 + e.game) + "-" + String(e.num).padStart(3, "0");

function queueDetails(e) {
  let t = currentBooth(),
    o = t.games[e.game],
    r = t.queue.filter(n => n.game === e.game && ["Dipanggil", "Bermain"].includes(n.status));
  if (e.status === "Menunggu" && r.length >= o.capacity) return state.notify("Sesi game penuh. Selesaikan sesi aktif terlebih dahulu.");
  if (e.status === "Bermain" && o.mode === "Poin") return editRecord("Selesaikan game", [["score", "Skor 0\u2013" + o.max, "number"]], {}, n => {
    if (n.score > o.max) return "Skor melampaui batas.";
    Object.assign(e, n, {
      status: "Selesai"
    });
  });
  e.status = queueStatuses[queueStatuses.indexOf(e.status) + 1], e.status === "Bermain" && (e.start = Date.now()), logAction(queueNumber(e) + " \xB7 " + o.name + " \xB7 " + e.status);
}

function QueueCard({
  x: e
}) {
  let [t, o] = De.useState(5),
    [r, n] = De.useState("");
  return v.jsxs("div", {
    className: "stack",
    children: [v.jsx(hy, {
      value: t,
      onChange: (i, a) => o(a)
    }), v.jsx(InputField, {
      l: "Ulasan peserta",
      multiline: true,
      minRows: 3,
      v: r,
      on: n,
      helperText: r.trim().length + " / 500 \xB7 minimal 50 karakter"
    }), v.jsx(ActionButton, {
      disabled: !t || r.trim().length < 50 || r.trim().length > 500,
      on: () => {
        e.rating = t, e.review = r.trim(), state.closeDialog(), logAction("Feedback diterima");
      },
      children: localEO("Kirim feedback")
    })]
  });
}

export { queueNumber, queueDetails, QueueCard, queueStatuses };
