import {vxH as h} from './dashboard.js';
import {renderChart} from './charts.js';
import {Panel,ActionButton} from './ui.js';
import {langEO as L,localEO} from '../i18n/language.js';
import {state} from '../core/state.js';
import {formatNumber} from '../core/format.js';

export function frequency(labels){
  const counts=new Map();
  for(const name of labels)counts.set(name,(counts.get(name)||0)+1);
  return [...counts].sort((a,b)=>b[1]-a[1]);
}

export function Insight({title,series,line=false,unit='',color='#7367f0'}){
  const sorted=line?series:[...series].sort((a,b)=>b[1]-a[1]);
  const values=line?sorted:sorted.slice(0,12);
  const best=sorted.reduce((max,p)=>p[1]>max[1]?p:max,['—',0]);
  return h(Panel,{cls:'insight'},h('div',{className:'insight-grid'},
    h('div',null,h('h2',null,title),h('p',null,!line&&series.length>12?L('12 teratas','Top 12'):L('Nilai tertinggi','Peak')),
      h('h1',{style:{color}},formatNumber(best[1]),unit),h('span',null,localEO(best[0]))),
    h('div',{className:'insight-plot'},values.length?renderChart(line?'line':'bar',
      [{v:values.map(x=>x[1]),c:color,n:title}],values.map(x=>x[0])):h('p',null,L('Belum ada data','No data yet')))));
}

export function compare(label,series,unit=''){
  return rows=>h(ActionButton,{i:'chart-bar',v:'tonal',c:'info',on:()=>state.openDialog(label,
    h(Insight,{title:label,series:series(rows),unit}),'md')},label);
}

export function permissionSummary(){
  return compare(L('Izin per aksi','Permissions by action'),rows=>frequency(rows.flatMap(({raw})=>raw[1].split(', ').filter(Boolean))));
}
