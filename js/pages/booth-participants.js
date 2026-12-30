import {vxH as h} from '../components/dashboard.js';
import {queueNumber} from '../components/queue.js';
import {DataTable} from '../components/table.js';
import {PageHeader} from '../components/page-header.js';
import {BoothSelector} from '../components/booth-selector.js';
import {Panel,ActionButton,StatusChip} from '../components/ui.js';
import {Insight,frequency,compare} from '../components/insights.js';
import {currentBooth,state} from '../core/state.js';
import {langEO as L,localEO} from '../i18n/language.js';
import {navigate} from '../router.js';

export function BoothParticipants(){
  const booth=currentBooth(),visits=new Map();
  for(const ticket of booth.queue){
    const key=ticket.email?.toLowerCase()||ticket.code||queueNumber(ticket);
    if(!visits.has(key))visits.set(key,[]);
    visits.get(key).push(ticket);
  }
  const game=p=>booth.games[p.game]?.name||'—';
  const title=L('Kunjungan per permainan','Visits per game');
  const data=list=>frequency(list.map(game));
  const rows=[...visits].map(([key,entries])=>{
    const {name,email}=entries[0];
    const games=[...new Set(entries.map(game))].join(', ');
    const completed=entries.filter(x=>x.status==='Selesai').length;
    const detail=()=>state.openDialog(name,h('div',{className:'stack'},h('p',null,email),
      entries.map(p=>h('div',{className:'row',key:queueNumber(p)},queueNumber(p)+' · '+game(p),
        h(StatusChip,{c:p.status==='Selesai'?'success':'primary'},localEO(p.status))))));
    return {key,record:entries,raw:[name+' '+(email||''),games,entries.length,completed,''],
      ui:[h('button',{className:'user-cell',onClick:detail},h('span',null,h('strong',null,name),h('small',null,email))),
        games,entries.length,completed,h(ActionButton,{v:'tonal',on:detail},L('Riwayat','History'))]};
  });
  return h('div',{className:'directory'},h(PageHeader,null,h(BoothSelector),
    h(ActionButton,{i:'users',on:()=>navigate('queue')},L('Kelola antrean','Manage queue'))),
    h(Insight,{title,series:data(booth.queue),color:'#00bad1'}),
    h(Panel,{flat:true},h(DataTable,{title:L('Peserta stan','Booth visitors'),rows,
      heads:['Peserta','Game',L('Kunjungan','Visits'),L('Selesai','Completed'),'Aksi'],
      bulk:compare(title,list=>data(list.flatMap(r=>r.record)))})));
}
