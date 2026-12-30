import { De } from '../../vendor/runtime.js';
import { state } from '../core/state.js';
import { percent } from '../core/roster.js';
import { InputField } from './input.js';
import { vxH as h } from './dashboard.js';
import { Panel,icon } from './ui.js';
import { formatNumber } from '../core/format.js';
import { langEO as L,localEO } from '../i18n/language.js';

function metric(value,base,total,hint){
  const delta=base>0 && value!==base ? percent(value-base,base) : null;
  const ratio=percent(value,total);
  if(delta!==null)return h('span',{className:'metric-change '+(delta>0?'gain':'loss')},
    icon(delta>0?'arrow-up':'arrow-down'),(delta>0?'+':'')+formatNumber(delta)+'%',h('small',null,L('sejak awal sesi','since session start')));
  return h(De.Fragment,null,ratio!==null&&h('span',{className:'metric-share'},formatNumber(ratio)+'%'),hint);
}

export function Stats({items,totals=[]}){
  const key='stats:'+state.page+':'+state.eventId;
  const [baseline]=De.useState(()=>{
    const values=items.map(item=>item[1]);
    try{
      const previous=JSON.parse(sessionStorage.getItem(key));
      if(previous)return previous;
      sessionStorage.setItem(key,JSON.stringify(values));
    }catch{}
    return values;
  });
  return h('div',{className:'list-stats'},items.map(([name,value,hint,glyph,color],i)=>
    h(Panel,{key:i,cls:'stat-box'},h('div',{className:'stat-inner',style:{'--accent':color}},
      h('div',null,h('span',null,name),h('strong',null,formatNumber(value)),h('small',null,metric(value,baseline[i],totals[i],hint))),
      h('span',{className:'stat-icon'},icon(glyph))))));
}

export function Filters({fields,reset}){
  return h('section',{className:'list-filters'},
    h('div',{className:'row'},h('h2',null,L('Filter','Filters')),
      fields.some(([,value])=>value) && h('button',{onClick:reset},L('Atur ulang','Reset'))),
    h('div',{className:'filter-fields'},fields.map(([label,value,change,items])=>
      h(InputField,{key:label,SelectProps:{displayEmpty:true,inputProps:{'aria-label':label}},v:value,on:change,items:[{id:'',name:label},...items.map(option=>{
        const [id,name]=Array.isArray(option)?option:[option,localEO(option)];
        return {id,name};
      })]}))));
}
