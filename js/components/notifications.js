import { localAccount } from '../core/local-account.js';
import { isSuper, operator } from '../core/access.js';
import { De } from '../../vendor/runtime.js';
import { Ke, Card, Icon, Badge, Menu } from './controls.js';
import { icon } from './ui.js';
import { localEO, langEO, stampEO } from '../i18n/language.js';
import { navigate } from '../router.js';
import { pics } from '../data/images.js';
import { saveData } from '../data/storage.js';
import { state } from '../core/state.js';

function NoticeEO({
  full = false
}) {
  const [anchor, set] = De.useState(null);
  const demos = [["Publikasi event Mandalika", "Mandalika event published", "Event sudah tampil di portal peserta", "The event is live on the participant portal", "1 jam lalu", "1h ago", "photo"], ["Alokasi stok Tumbler", "Tumbler stock allocated", "Alokasi merchandise telah diperbarui", "Merchandise allocation was updated", "12 jam lalu", "12h ago", "ST"], ["Konfigurasi antrean Experience Zone", "Experience Zone queue", "Pengaturan antrean telah disimpan", "Queue settings were saved", "28 Des, 08.26", "Dec 28, 8:26 AM", "users"], ["Laporan bulanan", "Monthly report", "Laporan kehadiran tersedia", "Attendance report is available", "27 Des, 10.30", "Dec 27, 10:30 AM", "chart-bar"], ["Registrasi berhasil", "Registration approved", "Peserta baru telah terdaftar", "A new participant has registered", "26 Des, 12.17", "Dec 26, 12:17 PM", "MG"], ["Jadwal diperbarui", "Schedule updated", "Agenda event berhasil disimpan", "Event agenda saved", "25 Des, 10.00", "Dec 25, 10:00 AM", "calendar-event"]];
  const prefs=isSuper()?state.data:localAccount();
  const [query,search]=De.useState('');
  const own=new Set(prefs.notes);
  const settings=operator();
  let notes = state.data.logs.map((name, i) => ({
    name,
    id: state.data.logs.length - i,
    d: demos.find(d => d[0] === name)
  })).concat(demos.slice(3).map((d, i) => ({
    d,
    id: -i - 1
  }))).filter(({id,d})=>{
    if(!isSuper() && !own.has(id))return false;
    if(prefs.hiddenNotes?.includes(id) || (d && settings.hideDemo))return false;
    const meta=state.data.activityMeta?.[id];
    if(meta?.invoice && settings.hideInvoices)return false;
    if(meta?.eventId!=null && !meta.invoice && settings.hideEvents)return false;
    return true;
  });
  const [showUnread,filterUnread]=De.useState(false);
  const unread = id => id > (prefs.seenNotes ?? (isSuper()?1:0)) && !prefs.readNotes?.includes(id),
    count = notes.filter(x => unread(x.id)).length;
  if (full && showUnread) notes=notes.filter(x=>unread(x.id));
  if(query)notes=notes.filter(({name,d,id})=>[name,...(d||[]),state.data.activityMeta?.[id]?.detail,state.data.activityMeta?.[id]?.actor].join(' ').toLowerCase().includes(query.toLowerCase()));
  function save() {
    saveData();
    state.refresh();
  }
  const panel = De.default.createElement("div", {
    className: "inbox"
  }, De.default.createElement("div", {
    className: "row"
  }, De.default.createElement("b", null, localEO("Notifications")), De.default.createElement("span", {
    className: "newCount"
  }, count, langEO(" Baru", " New")), full && De.default.createElement(Ke,{
    v:showUnread?"tonal":"text",on:()=>filterUnread(!showUnread)
  },showUnread?langEO("Semua","All"):langEO("Belum dibaca","Unread")), De.default.createElement("button", {
    title: langEO("Tandai semua dibaca", "Mark all as read"),
    onClick: () => {
      prefs.seenNotes = state.data.logs.length;
      save();
    }
  }, icon("reicon:envelope-open"))), De.default.createElement("div", {
    className: full ? "" : "noticeScroll"
  }, De.default.createElement('input',{className:'notice-find',type:'search',placeholder:langEO('Cari notifikasi','Search notifications'),value:query,onChange:e=>search(e.target.value)}), !notes.length && De.default.createElement("p", {
    style: {
      padding: 20
    }
  }, langEO("Tidak ada notifikasi", "No notifications")), notes.map(({
    id,
    d,
    name
  }) => De.default.createElement("div", {
    className: "note",
    key: id
  }, De.default.createElement("button", {
    onClick: () => {
      set(null);
      const meta=state.data.activityMeta?.[id];
      state.openDialog(d?langEO(d[0],d[1]):name,De.default.createElement('div',{className:'stack'},
        De.default.createElement('p',null,meta?.detail||(d?langEO(d[2],d[3]):name)),
        De.default.createElement('small',null,[meta?.actor,stampEO(state.data.noteTimes?.[id])||(d&&langEO(d[4],d[5]))].filter(Boolean).join(' · '))));
      if (unread(id)) {
        (prefs.readNotes ??= []).push(id);
        save();
      }
    }
  }, De.default.createElement("span", {
    className: "bubble"
  }, d?.[6] === "photo" ? De.default.createElement("img", {
    src: pics[3],
    width: "40",
    height: "40",
    alt: ""
  }) : d?.[6]?.length === 2 ? d[6] : icon(d?.[6] || "activity")), De.default.createElement("span", null, De.default.createElement("strong", null, d ? langEO(d[0], d[1]) : name), De.default.createElement("small", null, d ? langEO(d[2], d[3]) : langEO("Aktivitas akun", "Account activity")), De.default.createElement("time", null, stampEO(state.data.noteTimes?.[id]) || (d ? langEO(d[4], d[5]) : "PTC Engage")))), De.default.createElement("div", null, De.default.createElement("span", {
    className: "statusDot " + (unread(id) ? "fresh" : "")
  }), De.default.createElement("button", {
    "aria-label": langEO("Hapus notifikasi", "Dismiss notification"),
    onClick: () => {
      (prefs.hiddenNotes ??= []).push(id);
      save();
    }
  }, icon("x")))))), !full && De.default.createElement("div", {
    className: "noticeFoot"
  }, De.default.createElement(Ke, {
    fullWidth: true,
    on: () => {
      set(null);
      navigate("inbox");
    }
  }, langEO("Lihat Semua Notifikasi", "View All Notifications"))));
  return full ? De.default.createElement(Card, null, panel) : De.default.createElement(De.default.Fragment, null, De.default.createElement(Icon, {
    "aria-label": localEO("Notifications"),
    onClick: e => set(e.currentTarget)
  }, De.default.createElement(Badge, {
    variant: "dot",
    color: "error",
    invisible: !count || !!prefs.mute
  }, icon("reicon:bell"))), De.default.createElement(Menu, {
    anchorEl: anchor,
    open: !!anchor,
    onClose: () => set(null),
    anchorOrigin: {
      vertical: "center",
      horizontal: "right"
    },
    transformOrigin: {
      vertical: "top",
      horizontal: "right"
    },
    slotProps: {
      paper: {
        className: "eo-notices",
        sx: {
          border: 0
        }
      },
      list: {
        component: "div",
        sx: {
          p: 0
        }
      }
    }
  }, panel));
}

export { NoticeEO };
