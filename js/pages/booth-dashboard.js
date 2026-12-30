import {Insight,frequency} from '../components/insights.js';
import { vxH as h,vxPct, vxHead, vxTimeline } from '../components/dashboard.js';
import { Panel, IconTile, ActionButton } from '../components/ui.js';
import { PageHeader } from '../components/page-header.js';
import { BoothSelector } from '../components/booth-selector.js';
import { currentBooth, currentEvent } from '../core/state.js';
import { allowedBooths, assignedEvents, can } from '../core/access.js';
import { langEO as L, localEO } from '../i18n/language.js';
import { formatNumber, sumBy } from '../core/format.js';
import { navigate } from '../router.js';

export function BoothDashboard() {
  const booth = currentBooth();
  if (!assignedEvents().length || !allowedBooths().length || !booth)
    return h(Panel, null, L('Belum ada stan yang ditugaskan.', 'No booth assigned.'));
  const metrics = [
    ['mybooth','users',L('Peserta', 'Participants'),booth.queue.length,'primary'],
    ['queue','clock',L('Menunggu','Waiting'),booth.queue.filter(p => p.status === 'Menunggu').length,'warning'],
    ['bstock','package',L('Stok tersedia','In stock'),sumBy(booth.stock,'qty'),'info'],
    ['redeem','gift',L('Hadiah diserahkan','Prizes delivered'),sumBy(booth.gifts.filter(g => !g.state||g.state==='delivered'),'qty'),'success']
  ].filter(([id]) => can(id));
  const units=sumBy(booth.stock,'qty')+sumBy(booth.gifts.filter(g=>g.state!=='cancelled'),'qty');
  const bases={mybooth:booth.capacity,queue:booth.queue.length,bstock:units,redeem:units};
  return h('div', { className:'stack' },
    h(PageHeader, { n:'Dashboard · Admin Booth', d:currentEvent().name }, h(BoothSelector)),
    h(Panel, null, vxHead(booth.name, booth.location || currentEvent().location),
      h('div',{ className:'task-grid' },metrics.map(([page,icon,label,value,tone]) =>
        h('button',{ key:page,onClick:()=>navigate(page) }, h(IconTile,{i:icon,c:tone}),
          h('span',null,h('small',null,label),h('h2',{className:'inline-stat'},formatNumber(value),h('small',null,'('+vxPct(value,bases[page])+'%)'))))))),
    can('queue')?h(Insight,{title:L('Status antrean','Queue status'),series:frequency(booth.queue.map(p=>p.status)),color:'#00bad1'}):
    can('bstock')&&h(Insight,{title:L('Unit tersedia','Available units'),series:booth.stock.map(p=>[p.name,p.qty])}),
    h('div',{className:'grid'},
      can('queue') && h(Panel,{s:'s6'},vxHead(L('Antrean terbaru','Recent queue')),
        vxTimeline(booth.queue.slice(-5).reverse().map(p=>[p.name,localEO(p.status)]))),
      can('history') && h(Panel,{s:'s6'},vxHead(L('Mutasi stok','Stock movements')),
        booth.log.length ? vxTimeline(booth.log.slice(0,5).map(([type,name,n])=>[name,type+' · '+n])) :
          h('p',null,L('Belum ada mutasi stok.','No movements yet.')))),
    h('div',{className:'actions'},[['queue','Virtual Queue'],['manual','Prize Winners'],['bsession','Quiz Session']]
      .filter(([id])=>can(id)).map(([id,label])=>h(ActionButton,{key:id,on:()=>navigate(id)},localEO(label)))));
}
