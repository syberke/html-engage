import {Insight,compare} from '../components/insights.js';
import { DataTable } from '../components/table.js';
import { De } from '../../vendor/runtime.js';
import { PageHeader } from '../components/page-header.js';
import { Panel } from '../components/ui.js';
import { currentEvent } from '../core/state.js';
import { formatPrice,sumBy,formatNumber } from '../core/format.js';
import { localEO,langEO as L } from '../i18n/language.js';
import { tableCell } from '../components/charts.js';
import { Summary } from '../components/list-tools.js';
import { AccountTabs } from '../components/account-tabs.js';
import { vxH as h,vxPct,vxProgress } from '../components/dashboard.js';
import { Gauge } from '../components/metrics.js';

export function Reports(){
  const e=currentEvent(),[tab,change]=De.useState(0);
  const labels=['Peserta',L('Pembayaran','Payments'),'Booth',L('Kuis','Quiz')].map(x=>localEO(x));
  const rows=[
    [[e.count,e.capacity,e.capacity-e.count,e.att,e.out]],
    e.packages.map(p=>[p.name,localEO(formatPrice(p.price)),p.used,localEO(formatPrice(p.price*p.used))]),
    e.booths.map(b=>[b.name,b.queue.length,b.queue.filter(p=>p.status==='Selesai').length,sumBy(b.gifts.filter(g=>!g.state||g.state==='delivered'),'qty')]),
    e.scores.map(p=>[p.name,e.quiz?.name,p.score+' / '+p.total,vxPct(p.score,p.total)+'%'])
  ];
  const heads=[['Registrasi','Kapasitas','Tersisa','Hadir','Keluar'],['Paket','Harga','Terjual','Total'],['Booth','Sesi','Selesai','Hadiah'],['Peserta','Quiz','Skor',L('Akurasi','Accuracy')]];
  const series=[
    [[L('Terdaftar','Registered'),e.count,e.capacity],['Check-in',e.att,e.count],['Check-out',e.out,e.att]],
    e.packages.map(x=>[x.name,x.used,x.quota]),
    rows[2].map(([name,total,done])=>[name,done,total]),
    e.scores.map(p=>[p.name,p.score,p.total])
  ][tab];
  const compareRows=list=>tab===0?heads[0].map((name,i)=>[name,list[0][i]]):
    list.map(row=>[row[0],tab===3?parseFloat(row[3]):row[2]]);
  const chartTitle=[L('Alur peserta','Participant flow'),L('Tiket terjual','Tickets sold'),L('Sesi selesai','Sessions completed'),L('Akurasi (%)','Accuracy (%)')][tab];
  const title=[L('Pengisian kuota','Quota filled'),L('Penjualan per paket','Package sales'),L('Penyelesaian sesi','Session completion'),L('Akurasi kuis','Quiz accuracy')][tab];
  const avg=tab?vxPct(series.reduce((s,x)=>s+x[1],0),series.reduce((s,x)=>s+x[2],0)):vxPct(e.count,e.capacity);
  const paid=e.packages.reduce((total,p)=>total+(p.price?p.used:0),0);
  return h('div',{className:'directory'},h(PageHeader),h(Summary,{rows:[
    [L('Pendaftar','Registrations'),e.count,e.capacity,L('dari kuota','of capacity'),'ticket'],
    [L('Kehadiran','Attendance'),e.att,e.count,L('dari pendaftar','of registrations'),'user-check'],
    [L('Tiket berbayar','Paid tickets'),paid,e.count,localEO(formatPrice(e.packages.reduce((total,p)=>total+p.price*p.used,0))),'receipt'],
    [L('Sisa kuota','Remaining'),e.capacity-e.count,e.capacity,L('dari kuota','of capacity'),'armchair']]}),
    h(AccountTabs,{items:labels.map((label,i)=>[i,['users','credit-card','building-store','trophy'][i],label]),current:tab,select:change}),
    h(Insight,{title:chartTitle,series:compareRows(rows[tab]),color:['#7367f0','#28c76f','#00bad1','#ff9f43'][tab],unit:tab===3?'%':''}),
    h(Panel,null,h('div',{className:'report-comparison'},
      h('div',null,h('h2',null,title),h(Gauge,{key:tab,compact:true,percent:avg})),
      h('div',{className:'report-bars'},!series.length?h('p',null,L('Belum ada data.','No data yet.')):
        series.map(([name,count,total],i)=>h('div',{key:i},h('div',{className:'row'},h('span',null,localEO(name)),
          h('strong',null,formatNumber(count),' / ',formatNumber(total),' (',vxPct(count,total),'%)')),
          vxProgress(vxPct(count,total),['#7367f0','#28c76f','#00bad1','#ff9f43'][i%4])))))),
    h(Panel,{flat:true},h(DataTable,{key:tab,bulk:compare(chartTitle,list=>compareRows(list.map(r=>r.raw)),tab===3?'%':''),heads:heads[tab],title:labels[tab],rows:rows[tab].map(row=>tableCell(row))})));
}
