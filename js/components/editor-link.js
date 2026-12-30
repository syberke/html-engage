import { vxH as h } from './dashboard.js';
import { DynamicForm } from './form.js';
import { state } from '../core/state.js';
import { langEO as L } from '../i18n/language.js';

// Capture just the link action of the embedded editor, preserving the selection across the dialog.
export function editorLink(event){
  const button=event.target.closest('button');
  if(!button?.querySelector('.tabler-link'))return;
  const editor=button.closest('[role=toolbar]')?.parentElement.querySelector('[contenteditable=true]');
  if(!editor)return;
  event.preventDefault();event.stopPropagation();
  const sel=window.getSelection();
  if(!sel?.rangeCount||sel.isCollapsed||!editor.contains(sel.getRangeAt(0).commonAncestorContainer))
    return state.notify(L('Pilih teks untuk tautan terlebih dahulu.','Select text for the link first.'));
  const range=sel.getRangeAt(0).cloneRange();
  state.openDialog(L('Tambahkan tautan','Add link'),h(DynamicForm,{cancel:state.closeDialog,
    defs:[['url','URL']],on:({url})=>{
      const value=url.trim();
      if(!/^(https?:\/\/[^/]|mailto:|tel:|\/(?!\/))/i.test(value)||/[\s\\]/.test(value))return L('Masukkan URL web, email, telepon, atau jalur lokal.','Enter a web URL, email, phone or local path.');
      state.closeDialog();
      requestAnimationFrame(()=>{
        if(!editor.isConnected)return;
        editor.focus();
        sel.removeAllRanges();sel.addRange(range);
        document.execCommand('createLink',false,value);
        editor.dispatchEvent(new InputEvent('input',{bubbles:true}));
      });
    }},h('small',null,range.toString().slice(0,100))));
}
