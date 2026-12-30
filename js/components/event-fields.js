import { De } from '../../vendor/runtime.js';
import { vxH as h } from './dashboard.js';
import { langEO as L } from '../i18n/language.js';
import { IconButton } from './ui.js';

// These lists live inside the bundled editor. Keep every input mounted so files,
// rich text and field order survive paging and switching steps.
export const fieldList='#event-modules > .MuiCardContent-root > div > :nth-child(4)';
const lists={
  'registration-fields':[fieldList,'Kolom','Field'],
  'public-content':['#public-content > .MuiCardContent-root > :nth-child(3)','Manfaat','Benefit'],
  'additional-information':['#additional-information > div','Bagian','Section']
};

export function FieldPager({root,section}){
  const [count,setCount]=De.useState(0);
  const [index,select]=De.useState(0);
  const config=lists[section];
  De.useEffect(()=>{
    if(!config)return;
    const list=root.current.querySelector(config[0]);
    if(!list)return;
    const items=()=>[...list.querySelectorAll(':scope > .MuiPaper-root')].filter(el=>el.querySelector('input,textarea'));
    let fields=items();
    function update(){
      const next=items();
      const added=next.length>fields.length;
      fields=next;
      const current=Math.max(0,Math.min(added?fields.length-1:index,fields.length-1));
      setCount(fields.length);
      select(current);
      fields.forEach((node,i)=>node.hidden=i!==current);
    }
    function follow(e){
      const button=e.target.closest('button');
      if(button?.querySelector('.tabler-arrow-up'))select(i=>Math.max(0,i-1));
      if(button?.querySelector('.tabler-arrow-down'))select(i=>Math.min(fields.length-1,i+1));
    }
    function revealError(){
      const invalid=fields.findIndex(el=>el.querySelector('[aria-invalid=true]'));
      if(invalid>=0)select(invalid);
    }
    update();
    const observer=new MutationObserver(update);
    observer.observe(list,{childList:true});
    list.addEventListener('click',follow);
    list.addEventListener('show-invalid',revealError);
    return ()=>{
      observer.disconnect();
      list.removeEventListener('click',follow);
      list.removeEventListener('show-invalid',revealError);
      fields.forEach(node=>node.hidden=false);
    };
  },[config,root,index]);
  if(!config||!count)return null;
  const label=L(config[1],config[2]);
  return h('div',{className:'field-pager'},
    h(IconButton,{n:'arrow-left',t:L('Sebelumnya','Previous'),disabled:!index,on:()=>select(index-1)}),
    h('select',{value:index,'aria-label':label,onChange:e=>select(+e.target.value)},
      Array.from({length:count},(_,i)=>h('option',{key:i,value:i},label+' '+(i+1)+' / '+count))),
    h(IconButton,{n:'arrow-right',t:L('Selanjutnya','Next'),disabled:index>=count-1,on:()=>select(index+1)}));
}
