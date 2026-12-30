import { vxH as h } from './dashboard.js';
import { Panel,icon } from './ui.js';
import { formatNumber } from '../core/format.js';
import { langEO as L,localEO } from '../i18n/language.js';

export function Stats({items}){
  return h('div',{className:'list-stats'},items.map(([name,value,hint,glyph,color],i)=>
    h(Panel,{key:i,cls:'stat-box'},h('div',{className:'stat-inner',style:{'--accent':color}},
      h('div',null,h('span',null,name),h('strong',null,formatNumber(value)),h('small',null,hint)),
      h('span',{className:'stat-icon'},icon(glyph))))));
}

export function Filters({fields,reset}){
  return h('section',{className:'list-filters'},
    h('div',{className:'row'},h('h2',null,L('Filter','Filters')),
      fields.some(([,value])=>value) && h('button',{onClick:reset},L('Atur ulang','Reset'))),
    h('div',{className:'filter-fields'},fields.map(([label,value,change,items])=>
      h('select',{key:label,'aria-label':label,value,onChange:e=>change(e.target.value)},
        h('option',{value:''},label),...items.map(option=>{const [key,name]=Array.isArray(option)?option:[option,localEO(option)];
          return h('option',{key,value:key},name)})))));
}
