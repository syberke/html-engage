import { InputField } from './input.js';
import { De } from '../../vendor/runtime.js';
import { vxH as h } from './dashboard.js';
import { Pagination } from './pagination.js';
import { ActionButton,icon } from './ui.js';
import { localEO, langEO as L } from '../i18n/language.js';
import { downloadRows } from './period.js';
import { allowed } from '../core/access.js';
import { state } from '../core/state.js';

export function Check({checked,mixed=false,label,onChange,disabled=false}){
  return h('input',{type:'checkbox',className:'vx-check',checked,disabled,
    ref:node=>{if(node)node.indeterminate=mixed},'aria-label':label,
    onChange:e=>onChange(e.target.checked)});
}

export function DataTable({heads,rows,init=5,searchable=true,controls,title='Data',exportable=true,
  card,toolbar,scope=state.page,extraSearch='',bulk}){
  const [search,setSearch]=De.useState('');
  const [size,setSize]=De.useState(init);
  const [index,setPage]=De.useState(0);
  const [sort,setSort]=De.useState({col:-1,dir:1});
  const [selected,setSelected]=De.useState([]);
  const [only,restrict]=De.useState(false);
  const [opened,expand]=De.useState([]);
  const query=search.trim().toLowerCase();
  const seen=new Map();
  const data=rows.map(row=>{
    const id=String(row.key ?? JSON.stringify(row.raw));
    const i=seen.get(id)||0;
    seen.set(id,i+1);
    return {...row,id:id+'#'+i};
  }).filter(row=>[...row.raw.map(localEO),row.searchText].join(' ').toLowerCase().includes(query));
  const signature=JSON.stringify([heads,extraSearch,query,!!card]);
  De.useEffect(()=>{setPage(0);setSelected([]);restrict(false);expand([])},[signature]);
  if(sort.col>=0 && sort.col<heads.length){
    const collator=new Intl.Collator(state.english?'en':'id',{numeric:true,sensitivity:'base'});
    data.sort((a,b)=>sort.dir*collator.compare(a.raw[sort.col],b.raw[sort.col]));
  }

  const picked=new Set(selected);
  const chosen=card?[]:data.filter(row=>picked.has(row.id));
  const showing=only&&chosen.length?chosen:data;
  const page=Math.min(index,Math.max(0,Math.ceil(showing.length/size)-1));
  const visible=showing.slice(page*size,(page+1)*size);
  function clear(){setSelected([]);restrict(false)}
  const canExport=exportable && allowed('export',scope);
  function download(){
    if(!canExport)return;
    const source=chosen.length?chosen:data;
    const cols=heads.map((_,i)=>i).filter(i=>!isAction(i));
    downloadRows(localEO(title),[cols.map(i=>localEO(heads[i])),...source.map(row=>cols.map(i=>localEO(row.raw[i]??'')))]);
  }
  function toggle(list,id,add){return add?[...list,id]:list.filter(key=>key!==id)}
  function select(row){
    return h(Check,{checked:picked.has(row.id),label:L('Pilih ','Select ')+row.raw[0],
      onChange:value=>setSelected(toggle(selected,row.id,value))});
  }
  const all=h(Check,{label:L('Pilih semua hasil','Select all results'),disabled:!data.length,
    mixed:chosen.length>0 && chosen.length<data.length,checked:!!data.length && chosen.length===data.length,
    onChange:on=>setSelected(on?data.map(row=>row.id):[])});
  const isAction=i=>['aksi','actions','action'].includes(String(heads[i]).toLowerCase());
  const compact=heads.length>=4;
  const cellClass=i=>i===0?'dt-primary':isAction(i)?'dt-actions':'dt-detail';
  const renderRow=row=>{
    const open=opened.includes(row.id);
    return h('tr',{key:row.id,className:(picked.has(row.id)?'picked ':'')+(open?'expanded-row':'')},
      h('td',{className:'dt-select'},select(row)),...heads.map((name,i)=>h('td',{key:i,className:cellClass(i),'data-label':localEO(name)},
        i===0 && compact && h('button',{className:'dt-expand','aria-expanded':open,'aria-label':L('Rincian','Details'),
          onClick:()=>expand(toggle(opened,row.id,!open))},icon(open?'chevron-up':'chevron-down')),
        row.ui[i])));
  };
  return h('div',{className:'vx-data'},
    searchable && h('div',{className:'data-tools'},
      h(InputField,{className:'page-size',v:size,items:[...new Set([5,10,25,50,init])].sort((a,b)=>a-b),
        SelectProps:{inputProps:{'aria-label':L('Baris per halaman','Rows per page')}},
        on:value=>{setSize(+value);setPage(0)}}),
      toolbar,h('label',{className:'data-search'},icon('search'),
        h('input',{type:'search',value:search,'aria-label':L('Cari ','Search ')+localEO(title),
          placeholder:L('Cari ','Search ')+localEO(title).toLowerCase()+'…',onChange:e=>setSearch(e.target.value)})),
      canExport && h(ActionButton,{i:'download',v:'tonal',c:'secondary',disabled:!data.length,on:download},chosen.length?L('Ekspor pilihan','Export selected'):L('Ekspor','Export')),
      controls),
    chosen.length>0 && h('div',{className:'selected-bar'},h('span',null,chosen.length,L(' dipilih',' selected')),
      h('button',{type:'button',className:'review-selected',onClick:()=>{restrict(!only);setPage(0)}},
        only?L('Lihat semua','View all'):L('Lihat pilihan','View selected')),
      bulk?.(chosen,clear),
      h(ActionButton,{i:'eye',v:'tonal',on:()=>state.openDialog(localEO(title)+' · '+chosen.length,
        h('div',{className:'stack'},chosen.map(row=>h('div',{key:row.id,className:'selection-facts'},heads.map((key,i)=>!isAction(i)&&h('div',{key:i},h('small',null,localEO(key)),h('strong',null,String(localEO(row.raw[i]??'—')))))))),'md')},L('Ringkasan pilihan','Selection summary')),
      !searchable && canExport && h(ActionButton,{v:'text',on:download},L('Ekspor','Export')),
      h('button',{className:'clear-selection',onClick:clear},L('Batal pilih','Clear selection'))),
    card ? h('div',{className:'data-cards'},visible.map(row=>h('div',{className:'data-card',key:row.id},card(row)))) :
      h('div',{className:'data-scroll'},h('table',{className:'vx-table'+(compact?' collapsible':''),'aria-label':localEO(title)},
        h('thead',null,h('tr',null,h('th',{className:'dt-select'},all),...heads.map((name,i)=>
          h('th',{key:i,className:cellClass(i),'aria-sort':sort.col===i?sort.dir===1?'ascending':'descending':undefined},
            isAction(i)?localEO(name):h('button',{onClick:()=>{setSort({col:i,dir:i===sort.col?-sort.dir:1});setPage(0)}},
              localEO(name),icon(sort.col===i?(sort.dir===1?'arrow-up':'arrow-down'):'chevron-down')))))),
        h('tbody',null,visible.map(renderRow)))),
    !data.length && h('p',{className:'empty-data'},localEO('Belum ada data yang cocok.')),
    h(Pagination,{table:{setPageIndex:setPage},count:showing.length,page,size,resize:false}));
}
