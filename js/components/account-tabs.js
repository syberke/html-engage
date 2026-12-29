import { langEO as L } from '../i18n/language.js';
import { vxH as h } from './dashboard.js';
import { icon, ActionButton } from './ui.js';

export function AccountTabs({ items, current, select }) {
  return h('div',{className:'account-tabs'},items.map(([key,glyph,text])=>
    h('button',{type:'button',key,'aria-pressed':current===key,onClick:()=>select(key)},
      icon(glyph),text)));
}

export function FormActions({reset,busy=false}) {
  return h('div',{className:'actions'},h(ActionButton,{type:'submit',disabled:busy},L('Simpan perubahan','Save changes')),
    h(ActionButton,{v:'tonal',c:'secondary',type:'button',disabled:busy,on:reset},L('Batal','Cancel')));
}

