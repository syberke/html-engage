import { De,mc,hc,gc,mT } from '../../vendor/runtime.js';
import { vxH as h } from '../components/dashboard.js';
import { Panel, ActionButton as Button, icon } from '../components/ui.js';
import { LegalEditor, markup } from '../components/legal-editor.js';
import { langEO as L, stampEO } from '../i18n/language.js';
import { logAction } from '../core/actions.js';
import { state } from '../core/state.js';

const titles=()=>({terms:L('Syarat & ketentuan','Terms & conditions'),privacy:L('Kebijakan privasi','Privacy policy')});
function Content({doc,preview=false}){
  if(doc.pdf && /^data:application\/pdf;base64,/.test(doc.pdf))return h('div',{className:'pdf-box'},
    h('a',{href:doc.pdf,download:doc.file},icon('download'),doc.file),
    preview && h('iframe',{title:'PDF',src:doc.pdf,width:'100%',height:360}));
  return h('div',{className:'legal-copy',translate:'no',dangerouslySetInnerHTML:{__html:markup(doc)}});
}

export function LegalEO(){
  const [kind,set]=De.useState('terms');
  return h('div',{className:'account-view'},
    h('div',{className:'actions'},Object.entries(titles()).map(([id,name])=>
      h(Button,{key:id,v:id===kind?'tonal':'text',on:()=>set(id)},name))),
    ...Object.keys(titles()).map(id=>h('div',{key:id,hidden:id!==kind},h(DocumentEditor,{kind:id}))));
}

function DocumentEditor({kind}){
  const data=state.data, versions=data.documents?.[kind] || [];
  const [doc,edit]=De.useState(data.drafts?.[kind] || versions[0] || {text:kind==='terms' && !data.documents?data.policy:''});
  const [revision,bump]=De.useState(0);
  const [busy,setBusy]=De.useState(false);
  const [dirty,mark]=De.useState(false);
  const title=titles()[kind];
  function change(value){edit(value);mark(true)}
  async function read(e){
    const file=e.target.files[0];
    e.target.value='';
    if(!file)return;
    setBusy(true);
    try {
      if(file.size>10485760 || file.type!=='application/pdf' || !((await file.slice(0,5).text())==='%PDF-'))
        return state.notify(L('Pilih PDF yang valid hingga 10 MB.','Choose a valid PDF up to 10 MB.'));
      const pdf=await new Promise((resolve,reject)=>{
        const reader=new FileReader();
        reader.onload=()=>resolve(reader.result);
        reader.onerror=reject;
        reader.readAsDataURL(file);
      });
      change({...doc,pdf,file:file.name});
    } catch {state.notify(L('Gagal membaca PDF.','Could not read PDF.'))}
    finally {setBusy(false)}
  }
  function save(publish){
    const snapshot={...doc,date:Date.now()};
    if(publish){
      (data.documents??={})[kind]=[snapshot,...versions];
      if(data.drafts)delete data.drafts[kind];
      data.policy=Object.keys(titles()).map(k=>data.documents[k]?.[0]).filter(Boolean)
        .map(d=>d.pdf?d.file:d.text.replaceAll('**','')).join('\n\n');
    } else (data.drafts??={})[kind]=snapshot;
    mark(false);
    logAction(publish?L('Dokumen diterbitkan','Document published'):L('Draf disimpan','Draft saved'),
      {detail:[title,doc.pdf?doc.file:L('Teks','Text'),publish?'v'+(versions.length+1):''].filter(Boolean).join(' · ')});
  }
  return h('div',{className:'legal-layout'},
    h(Panel,null,h('div',{className:'account-form'},
      h('div',{className:'row'},h('h2',null,title),h('small',null,dirty?L('Belum disimpan','Unsaved'):data.drafts?.[kind]?L('Draf','Draft'):'')),
      h('div',{className:'actions'},
        h(Button,{i:'writing',v:doc.pdf?'text':'tonal',disabled:busy,on:()=>{if(doc.pdf)change({html:doc.html,text:doc.text || ''})}},L('Tulis teks','Write text')),
        h(Button,{component:'label',i:'upload',v:doc.pdf?'tonal':'text',disabled:busy},L('Unggah PDF','Upload PDF'),
          h('input',{type:'file',accept:'application/pdf',hidden:true,onChange:read}))),
      doc.pdf?h('div',{className:'smtp-note'},icon('file'),doc.file):
        h(LegalEditor,{key:revision,initial:doc,onChange:change}),
      h('small',null,L('Pilih teks untuk memformatnya. Tekan Enter untuk paragraf baru, atau unggah PDF hingga 10 MB.','Select text to format it. Press Enter for a new paragraph or upload a PDF up to 10 MB.')),
      h('div',{className:'actions'},
        h(Button,{v:'tonal',disabled:busy,on:()=>save(false)},L('Simpan draf','Save draft')),
        h(Button,{disabled:busy || (!doc.pdf && !doc.text?.trim()),on:()=>save(true)},L('Terbitkan','Publish'))))),
    h('div',{className:'account-view'},
      h(Panel,null,h('h2',null,L('Pratinjau','Preview')),h(Content,{doc,preview:true})),
      h(Panel,null,h('h2',null,L('Riwayat versi','Version history')),
        versions.length?versions.map((v,i)=>h(Button,{key:i,v:'text',on:()=>{change(v);bump(x=>x+1)}},'v'+(versions.length-i)+' · '+stampEO(v.date))):
          h('p',null,L('Belum diterbitkan','Not published yet')))));
}

export function PublicPolicy({checked,onChange}){
  const [open,toggle]=De.useState(false),[end,reach]=De.useState(false),[read,accept]=De.useState(!!checked);
  const docs=state.data.documents;
  const box=De.useRef(null);
  function inspect(){
    const el=box.current;
    if(el&&el.clientHeight>0&&el.scrollHeight-el.scrollTop<=el.clientHeight+3)reach(true);
  }
  const title=L('Syarat, ketentuan & kebijakan privasi','Terms & privacy policy');
  return h('div',{className:'policy-line'},
    h(mT,{disabled:!read,checked,onChange:e=>onChange(e.target.checked),inputProps:{'aria-label':title}}),
    h('div',null,L('Saya menyetujui ','I agree to the '),h('button',{type:'button',onClick:()=>{reach(false);toggle(true)}},title),
      !read&&h('small',null,L('Buka dan baca hingga akhir untuk mencentang.','Open and read to the end to enable the checkbox.'))),
    h(mc,{open,fullWidth:true,maxWidth:'sm',onClose:()=>toggle(false),TransitionProps:{onEntered:inspect}},
      h(hc,null,title),h(gc,null,h('div',{className:'policy-scroll',ref:box,onScroll:inspect,tabIndex:0},
        docs&&Object.values(docs).some(d=>d?.[0])?Object.entries(titles()).map(([kind,label])=>{
          const doc=docs[kind]?.[0];
          return doc&&h('section',{key:kind},h('h2',null,label),h(Content,{doc,preview:true}));
        }):h('p',null,state.data.policy)),
        h('div',{className:'actions'},h(Button,{type:'button',v:'tonal',c:'secondary',on:()=>toggle(false)},L('Tutup','Close')),
          h(Button,{type:'button',disabled:!end,on:()=>{accept(true);toggle(false)}},end?L('Sudah membaca','I have read this'):L('Gulir hingga akhir','Scroll to the end'))))));
}
