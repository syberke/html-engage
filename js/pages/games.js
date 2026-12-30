import { Summary } from '../components/list-tools.js';
import { langEO as L } from '../i18n/language.js';
import { vxH as h,vxPct,vxProgress } from '../components/dashboard.js';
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
  const total=e.games.length,n=e.queue.length;
  const hint=L('dari permainan','of games');
  function occupancy(game,i){
    const active=e.queue.filter(p=>p.game===i&&['Bermain','Dipanggil'].includes(p.status)).length;
    const ratio=vxPct(active,game.capacity);
    return h('div',{className:'game-load'},h('div',{className:'row'},L('Pemain aktif','Active players'),
      h('b',null,active,' / ',game.capacity,' (',ratio,'%)')),vxProgress(ratio));
  }
  return v.jsxs('div', {
    className:'directory',

    children: [v.jsxs(PageHeader, {
      children: [v.jsx(BoothSelector, {}), v.jsx(ActionButton, {
        disabled: !allowed('create'),
        i: "plus",
        on: () => t(),
        children: "Tambah game"
      })]
    }), h(Summary,{rows:[
      [L('Permainan','Games'),total,total,e.name,'device-gamepad-2'],
      [L('Dengan poin','Scored games'),e.games.filter(g=>g.mode==='Poin').length,total,hint,'trophy'],
      [L('Sedang bermain','Playing'),e.queue.filter(p=>p.status==='Bermain').length,n,L('dari tiket','of tickets'),'player-play'],
      [L('Menunggu','Waiting'),e.queue.filter(p=>p.status==='Menunggu').length,n,L('dari tiket','of tickets'),'clock']]}),
    v.jsx("div", {
      className:"grid game-grid",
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
          }), occupancy(o,r),v.jsx(StatusChip, {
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
