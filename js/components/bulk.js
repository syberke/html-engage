import { vxH as h } from './dashboard.js';
import { ActionButton } from './ui.js';
import { confirmAction } from './confirm.js';
import { state } from '../core/state.js';
import { allowed } from '../core/access.js';
import { langEO as L } from '../i18n/language.js';
import { logAction } from '../core/actions.js';

// Review the exact subset before applying a batch. Eligibility is checked again on confirm.
export function batch({label,action='delete',color='error',glyph='trash',scope=state.page,
  eligible=()=>true,apply,validate=()=>'',describe=item=>item.name}){
  return (rows,clear)=>{
    if(!allowed(action,scope))return null;
    const list=rows.map(row=>row.record).filter(x=>x&&eligible(x));
    const blocked=rows.length-list.length;
    function review(){
      const error=validate(list);
      if(error)return state.notify(error);
      const names=list.slice(0,4).map(describe).join(', ')+(list.length>4?' …':'');
      const note=blocked?L(' Data yang dilindungi dilewati.',' Protected rows will be skipped.'):'';
      confirmAction(label+' ('+list.length+')?',names+note,()=>{
        if(!allowed(action,scope)||!list.every(eligible)||validate(list))return;
        apply(list);
        clear();
        logAction(label+' · '+list.length,{detail:list.map(describe).join(', ')});
      });
    }
    return h(ActionButton,{i:glyph,v:'tonal',c:color,disabled:!list.length,on:review},label+' ('+list.length+')');
  };
}
