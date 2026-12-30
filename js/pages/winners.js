import {batch} from '../components/bulk.js';
import {compare} from '../components/insights.js';
import { Summary,Filters } from '../components/list-tools.js';
import { langEO as L } from '../i18n/language.js';
import { vxH as h } from '../components/dashboard.js';
import { allowed } from '../core/access.js';
import { ActionButton, Panel, StatusChip, IconButton } from '../components/ui.js';
import { BoothSelector } from '../components/booth-selector.js';
import { DataTable } from '../components/table.js';
import { PageHeader } from '../components/page-header.js';
import { PrizeForm, PrizeRow } from '../components/prizes.js';
import { currentEvent, currentBooth, state } from '../core/state.js';
import { editRecord } from './records.js';
import { isBoothPage } from '../core/menu.js';
import { localEO } from '../i18n/language.js';
import { tableCell } from '../components/charts.js';
import { De,v } from '../../vendor/runtime.js';

function Winners() {
  let e = currentEvent(),
    t = isBoothPage(),
    o = (t ? [currentBooth()] : e.booths).flatMap(r => r.gifts.map(n => ({
      x: n,
      b: r
    }))).filter(({
      x: r
    }) => state.page !== "redeem" || !r.state || r.state === "delivered");
  const [status,change]=De.useState(''),[game,choose]=De.useState(''),[item,pick]=De.useState('');
  const fields=[['Status',status,change,['awarded','delivered','cancelled']],[L('Semua permainan','All games'),game,choose,[...new Set(o.map(r=>r.x.game))]],
    [L('Semua hadiah','All prizes'),item,pick,[...new Set(o.map(r=>r.x.item))]]];
  const count=state=>o.filter(r=>(r.x.state||'delivered')===state).length;
  const total=o.length,hint=L('dari seluruh hadiah','of prizes');
  const list=o.filter(({x})=>(!item||item===x.item)&&(!game||game===x.game)&&(!status||status===(x.state||'delivered')));
  return v.jsxs('div', {
    className:'directory',

    children: [v.jsxs(PageHeader, {
      children: [t && v.jsx(BoothSelector, {}), state.page === "manual" && allowed('create') && v.jsx(ActionButton, {
        i: "gift",
        on: () => state.openDialog("Catat hadiah manual", v.jsx(PrizeForm, {})),
        children: localEO("Catat hadiah")
      })]
    }), h(Summary,{rows:[
      [L('Penerima','Recipients'),new Set(o.map(({x})=>x.name)).size,total,hint,'users'],
      [L('Diserahkan','Delivered'),count('delivered'),total,hint,'gift'],
      [L('Menunggu','Pending'),count('awarded'),total,hint,'clock',3],
      [L('Dibatalkan','Cancelled'),count('cancelled'),total,hint,'cancel',4]]}),
      v.jsxs(Panel, {
      flat: true,
      children:[h(Filters,{fields,reset:()=>fields.forEach(([, ,set])=>set(''))}),v.jsx(DataTable, {
        extraSearch:[status,item,game],
        title: "Hadiah",
        bulk:state.page==='redeem'?compare(L('Total per hadiah','Totals by prize'),rows=>{
          const sums=new Map();
          for(const {record:{r}} of rows)sums.set(r.item,(sums.get(r.item)||0)+r.qty);
          return [...sums];
        }):batch({label:L('Konfirmasi penyerahan','Confirm delivery'),action:'process',color:'success',glyph:'gift',
          eligible:({r,n})=>r.state==='awarded'&&n.gifts.includes(r),describe:({r})=>r.name+' · '+r.qty+' × '+r.item,
          apply:list=>list.forEach(({r,n})=>{r.state='delivered';n.log.unshift(['Terkirim',r.item,0,r.name,Date.now()])})}),
        heads: ["Pemenang", "Booth", "Game", "Hadiah", "Jumlah", "Status", "Aksi"],
        rows: list.map(({
          x: r,
          b: n
        }) => {
          let i = r.state || "delivered",
            a = [r.name, n.name, r.game, r.item, r.qty, i];
          return {record:{r,n},...tableCell(a, [...a.slice(0, 5), v.jsx(StatusChip, {
            c: i === "awarded" ? "warning" : i === "cancelled" ? "error" : "success",
            children: i
          }), i === "awarded" ? v.jsxs(v.Fragment, {
            children: [v.jsx(ActionButton, {
              v: "tonal",
              disabled: !allowed('process'),
              on: () => state.openDialog("Konfirmasi penyerahan", v.jsx(PrizeRow, {
                x: r,
                b: n
              })),
              children: "Serahkan"
            }), v.jsx(IconButton, {
              n: "x", disabled: !allowed('delete'),
              on: () => editRecord("Batalkan hadiah", [["reason", "Alasan pembatalan"]], {}, s => {
                r.state = "cancelled", n.stock.find(l => l.name === r.item).qty += r.qty, n.log.unshift(["Pembatalan", r.item, r.qty, s.reason,Date.now()]);
              })
            })]
          }) : r.img ? v.jsx(IconButton, {
            n: "photo",
            on: () => state.openDialog("Bukti penyerahan", v.jsx("img", {
              src: r.img,
              width: "100%"
            }))
          }) : "\u2014"])};
        })
      })]
    })]
  });
}

export { Winners };
