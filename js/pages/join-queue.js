import { De, v, Wo } from '../../vendor/runtime.js';
import { DynamicForm } from '../components/form.js';
import { Panel, PanelHeader, ActionButton } from '../components/ui.js';
import { PublicPolicy } from './legal.js';
import { currentBooth, currentEvent, state } from '../core/state.js';
import { logAction } from '../core/actions.js';
import { navigate } from '../router.js';

function JoinQueue() {
  let e = currentBooth(),
    [t, o] = De.useState(null),
    [r, n] = De.useState("");
  return e ? v.jsx("div", {
    style: {
      maxWidth: 560,
      margin: "auto"
    },
    children: v.jsxs(Panel, {
      children: [v.jsx(PanelHeader, {
        n: e.name,
        d: currentEvent().name
      }), t ? v.jsxs("div", {
        className: "stack",
        children: [v.jsxs(Wo, {
          severity: "info",
          children: ["Email simulasi ke ", t.email, " \xB7 ", r, ". Tiket terbit setelah verifikasi."]
        }), v.jsx(ActionButton, {
          on: () => {
            state.pass = {
              ...t,
              num: 1 + e.queue.filter(i => i.game === t.game).length,
              status: "Menunggu",
              code: "BQ-" + (state.boothId + 1) + "-" + (e.queue.length + 1)
            }, e.queue.push(state.pass), state.step = 0, logAction("Tiket booth diterbitkan"), navigate("pass");
          },
          children: "Verifikasi email & ambil tiket"
        })]
      }) : v.jsx(DynamicForm, {
        defs: [["name", "Nama lengkap"], ["email", "Email", "email"], ["game", "Pilih game", e.games.map((i, a) => ({
          id: a,
          name: i.name + " \xB7 " + i.duration + " menit"
        }))], ["consent", "Saya menyetujui ketentuan dan privasi", "check"]],
        initial: {
          game: e.games[state.step] ? state.step : 0
        },
        on: i => {
          if (!i.consent) return "Konfirmasi kebijakan terlebih dahulu.";
          if (e.queue.filter(a => a.status !== "Selesai").length >= e.capacity) return "Antrean penuh.";
          if (e.queue.some(a => a.email === i.email && a.game === i.game && a.status !== "Selesai")) return "Email ini masih memiliki tiket game aktif.";
          o(i), n(String(Math.floor(Math.random() * 9e5 + 1e5)));
        },
        submit: "Kirim tautan verifikasi",
        children: (0, v.jsx)(PublicPolicy, {})
      })]
    })
  }) : v.jsx(Wo, {
    severity: "info",
    children: "Booth belum tersedia."
  });
}

export { JoinQueue };
