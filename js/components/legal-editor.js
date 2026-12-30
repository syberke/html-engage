import { De } from '../../vendor/runtime.js';
import { vxH as h } from './dashboard.js';
import { icon } from './ui.js';
import { langEO as L } from '../i18n/language.js';

// Rebuild only supported elements. Never copy attributes or arbitrary pasted markup.
const tags=new Set(['P','DIV','BR','STRONG','B','I','EM','U','H2','H3','OL','UL','LI','BLOCKQUOTE','S','STRIKE']);
export function cleanMarkup(html){
  const template=document.createElement('template');
  template.innerHTML=html;
  function clean(node){
    if(node.nodeType===3)return document.createTextNode(node.data);
    const result=tags.has(node.nodeName)?document.createElement(node.nodeName):document.createDocumentFragment();
    if(['STYLE','SCRIPT','IFRAME','OBJECT','SVG','MATH'].includes(node.nodeName))return result;
    if(result.style && ['left','center','right','justify'].includes(node.style?.textAlign))
      result.style.textAlign=node.style.textAlign;
    for(const child of node.childNodes)result.append(clean(child));
    return result;
  }
  const result=document.createElement('div');
  result.append(clean(template.content));
  return result.innerHTML;
}

export function markup(doc){
  if(doc.html!=null)return cleanMarkup(doc.html);
  const text=document.createElement('div');
  text.textContent=doc.text || '';
  return text.innerHTML.replace(/\*\*([^*]+)\*\*/g,'<strong>$1</strong>').replace(/\n/g,'<br>');
}

export function LegalEditor({initial,onChange}){
  const ref=De.useRef(null);
  const [active,setActive]=De.useState([]);
  const tools=[
    ['heading','formatBlock',L('Judul','Heading'),'h2'],['letter-p','formatBlock',L('Paragraf','Paragraph'),'p'],
    ['bold','bold',L('Tebal','Bold')],['italic','italic',L('Miring','Italic')],['underline','underline',L('Garis bawah','Underline')],
    ['list','insertUnorderedList',L('Daftar poin','Bullets')],['list-numbers','insertOrderedList',L('Daftar angka','Numbered list')],
    ['align-left','justifyLeft',L('Rata kiri','Align left')],['align-center','justifyCenter',L('Rata tengah','Center')],
    ['align-right','justifyRight',L('Rata kanan','Align right')],['blockquote','formatBlock',L('Kutipan','Quote'),'blockquote'],
    ['clear-formatting','removeFormat',L('Hapus format','Remove formatting')]
  ];
  De.useLayoutEffect(()=>{ref.current.innerHTML=markup(initial)},[]);
  function inspect(){
    setActive(tools.filter(([,cmd,,value])=>value?document.queryCommandValue(cmd)===value:document.queryCommandState(cmd)).map(([key])=>key));
  }
  function sync(){
    onChange({html:cleanMarkup(ref.current.innerHTML),text:ref.current.innerText});
    inspect();
  }
  return h('div',{className:'legal-editor'},
    h('div',{className:'legal-tools'},tools.map(([glyph,cmd,title,value])=>h('button',{
      key:glyph,title,type:'button','aria-label':title,'aria-pressed':active.includes(glyph),
      onMouseDown:e=>e.preventDefault(),onClick:()=>{
        ref.current.focus();
        document.execCommand(cmd,false,value || null);
        sync();
      }},icon(glyph)))),
    h('div',{className:'legal-copy editable',ref,contentEditable:true,role:'textbox','aria-multiline':true,
      'aria-label':L('Isi dokumen','Document content'),onInput:sync,onKeyUp:inspect,onMouseUp:inspect,
      onDrop:e=>e.preventDefault(),onPaste:e=>{
        e.preventDefault();
        document.execCommand('insertText',false,e.clipboardData.getData('text/plain'));
      }}));
}
