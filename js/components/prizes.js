import { De, v } from '../../vendor/runtime.js';
import { DynamicForm } from './form.js';
import { StatusChip, ActionButton } from './ui.js';
import { currentBooth, state } from '../core/state.js';
import { logAction } from '../core/actions.js';
import { queueNumber } from './queue.js';
import { readImage } from '../data/demo.js';

function PrizeCard({
  x: e,
  g: t
}) {
  let [o, r] = De.useState(Date.now());
  De.useEffect(() => {
    let i = setInterval(() => r(Date.now()), 1e3);
    return () => clearInterval(i);
  }, []);
  let n = Math.max(0, Math.ceil((e.start + t.duration * 6e4 - (e.paused || o)) / 1e3));
  return v.jsxs(StatusChip, {
    c: n < 30 ? "error" : "info",
    children: [Math.floor(n / 60), ":", String(n % 60).padStart(2, "0")]
  });
}

function PrizeForm() {
  let e = currentBooth();
  return v.jsx(DynamicForm, {
    defs: [["idx", "Peserta booth", e.queue.map((t, o) => ({
      id: o,
      name: queueNumber(t) + " \xB7 " + t.name
    }))], ["item", "Hadiah", e.stock.map(t => t.name)], ["qty", "Jumlah", "number"], ["reason", "Alasan", "textarea"]],
    initial: {
      qty: 1
    },
    on: t => {
      let o = e.stock.find(n => n.name === t.item),
        r = e.queue[t.idx];
      if (!r || !o || t.qty < 1 || t.qty > o.qty) return "Periksa pilihan peserta, hadiah, dan stok.";
      o.qty -= t.qty, e.gifts.unshift({
        ...t,
        name: r.name,
        game: e.games[r.game].name,
        state: "awarded"
      }), e.log.unshift(["Reservasi", o.name, -t.qty, r.name,Date.now()]), state.closeDialog(), logAction("Hadiah dicatat, menunggu penyerahan");
    }
  });
}

function PrizeRow({
  x: e,
  b: t
}) {
  let [o, r] = De.useState("");
  return v.jsxs("div", {
    className: "stack",
    children: [v.jsxs("p", {
      children: [e.name, " \xB7 ", e.qty, " \xD7 ", e.item]
    }), v.jsxs(ActionButton, {
      component: "label",
      v: "tonal",
      i: "photo",
      children: ["Bukti foto opsional", v.jsx("input", {
        type: "file",
        accept: "image/*",
        hidden: true,
        onChange: async n => {
          n.target.files[0] && r(await readImage(n.target.files[0]));
        }
      })]
    }), o && v.jsx("img", {
      src: o,
      className: "cover"
    }), v.jsx(ActionButton, {
      on: () => {
        e.state = "delivered", e.img = o, t.log.unshift(["Terkirim", e.item, 0, e.name]), state.closeDialog(), logAction("Penyerahan dikonfirmasi");
      },
      children: "Konfirmasi penyerahan"
    })]
  });
}

export { PrizeCard, PrizeForm, PrizeRow };
