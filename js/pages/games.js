import { allowed } from '../core/access.js';
import { ActionButton, Panel, PanelHeader, IconButton, StatusChip } from '../components/ui.js';
import { BoothSelector } from '../components/booth-selector.js';
import { PageHeader } from '../components/page-header.js';
import { currentBooth, state } from '../core/state.js';
import { editRecord } from './records.js';
import { localEO } from '../i18n/language.js';
import { navigate } from '../router.js';
import { v } from '../../vendor/runtime.js';

function Games() {
  let e = currentBooth();
  function t(o) {
    if(!allowed(o?'edit':'create'))return;
    editRecord("Konfigurasi Game", [["name", "Nama game"], ["mode", "Jenis hadiah", ["Poin", "Tanpa hadiah", "Made to Stock"]], ["capacity", "Pemain per sesi", "number"], ["duration", "Durasi (menit)", "number"], ["max", "Skor maksimum", "number", true], ["prize", "Hadiah", e.stock.map(r => r.name), true], ["min", "Batas skor hadiah", "number", true]], o || {
      mode: "Poin",
      max: 100,
      min: 60,
      capacity: 2,
      duration: 5
    }, r => {
      if (!r.capacity || !r.duration) return "Kapasitas dan durasi harus positif.";
      if (r.mode === "Poin" && (!r.prize || !r.max || r.min > r.max)) return "Periksa hadiah dan rentang skor.";
      o ? Object.assign(o, r) : e.games.push(r);
    });
  }
  return v.jsxs(v.Fragment, {
    children: [v.jsxs(PageHeader, {
      children: [v.jsx(BoothSelector, {}), v.jsx(ActionButton, {
        disabled: !allowed('create'),
        i: "plus",
        on: () => t(),
        children: "Tambah game"
      })]
    }), v.jsx("div", {
      className: "grid",
      children: e.games.map((o, r) => v.jsxs(Panel, {
        s: "s4",
        children: [v.jsx(PanelHeader, {
          n: o.name,
          children: v.jsx(IconButton, {
            disabled: !allowed('edit'),
            n: "edit",
            on: () => t(o)
          })
        }), v.jsxs("div", {
          className: "stack",
          children: [v.jsxs("p", {
            children: [o.duration, " menit \xB7 ", o.capacity, " peserta per sesi"]
          }), v.jsx(StatusChip, {
            children: o.mode === "Poin" ? o.prize + " \xB7 " + o.min + "\u2013" + o.max + " poin" : o.mode
          }), v.jsx(ActionButton, {
            on: () => {
              state.step = r, navigate("join");
            },
            v: "tonal",
            children: localEO("Buka pendaftaran")
          })]
        })]
      }, r))
    })]
  });
}

export { Games };
