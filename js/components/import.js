import {De} from '../../vendor/runtime.js';
import {vxH as h} from './dashboard.js';
import {ActionButton,StatusChip} from './ui.js';
import {Pagination} from './pagination.js';
import {state,currentEvent} from '../core/state.js';
import {logAction} from '../core/actions.js';
import {allowed} from '../core/access.js';
import {langEO as L} from '../i18n/language.js';
import {headers,inspectSheet,importParticipants} from '../core/import.js';

const excel=()=>import('../../vendor/workbook.js');
const escapeXML=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const ns='http://schemas.openxmlformats.org';
const main=ns+'/spreadsheetml/2006/main';
const rel=ns+'/officeDocument/2006/relationships';
function column(j){
  return (j>=26?column(Math.floor(j/26)-1):'')+String.fromCharCode(65+j%26);
}
function sheet(rows){
  const cols=rows[0].map((_,i)=>'<col min="'+(i+1)+'" max="'+(i+1)+'" width="29" customWidth="1" style="1"/>').join('');
  return '<worksheet xmlns="'+main+'"><cols>'+cols+'</cols><sheetData>'+rows.map((r,i)=>
    '<row r="'+(i+1)+'">'+r.map((x,j)=>'<c r="'+column(j)+(i+1)+'" t="inlineStr"><is><t>'+escapeXML(x)+'</t></is></c>').join('')+'</row>').join('')+'</sheetData></worksheet>';
}
export async function template(event){
  const {zipSync,strToU8}=await excel();
  const refs=entries=>'<Relationships xmlns="'+ns+'/package/2006/relationships">'+entries.map(([type,target],i)=>
    '<Relationship Id="rId'+(i+1)+'" Type="'+rel+'/'+type+'" Target="'+target+'"/>').join('')+'</Relationships>';
  const parts={'workbook.xml':'sheet.main','worksheets/sheet1.xml':'worksheet','worksheets/sheet2.xml':'worksheet','styles.xml':'styles'};
  const files={
    '[Content_Types].xml':'<Types xmlns="'+ns+'/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>'+Object.entries(parts).map(([file,type])=>'<Override PartName="/xl/'+file+'" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.'+type+'+xml"/>').join('')+'</Types>',
    '_rels/.rels':refs([['officeDocument','xl/workbook.xml']]),
    'xl/workbook.xml':'<workbook xmlns="'+main+'" xmlns:r="'+rel+'"><sheets><sheet name="Peserta" sheetId="1" r:id="rId1"/><sheet name="Panduan" sheetId="2" r:id="rId2"/></sheets></workbook>',
    'xl/_rels/workbook.xml.rels':refs([['worksheet','worksheets/sheet1.xml'],['worksheet','worksheets/sheet2.xml'],['styles','styles.xml']]),
    'xl/styles.xml':'<styleSheet xmlns="'+main+'"><fonts count="1"><font><sz val="11"/><name val="Calibri"/></font></fonts><fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills><borders count="1"><border/></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="2"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="49" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>',
    'xl/worksheets/sheet1.xml':sheet([headers(event)]),
    'xl/worksheets/sheet2.xml':sheet([['Kolom','Petunjuk','Pilihan'],['Nama','Nama lengkap'],['Email','Unik per acara'],['WhatsApp','Contoh 081234567890'],
      ...event.packages.map(p=>['Paket',p.name,p.quota-p.used+' tersedia']),
      ...event.cfg.registrationFields.map(f=>[f.label,f.required?'Wajib':'Opsional',f.options?.join(', ')||f.type])])
  };
  const bytes=zipSync(Object.fromEntries(Object.entries(files).map(([key,xml])=>[key,strToU8(xml)])));
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([bytes],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}));
  a.download='PTC-peserta-'+event.id+'.xlsx';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000);
}
function ImportPanel({event}){
  const [data,set]=De.useState([]),[busy,wait]=De.useState(false),[error,warn]=De.useState(''),[page,move]=De.useState(0);
  const [only,show]=De.useState(false);
  const checked=data.length?inspectSheet(event,data):[];
  const invalid=checked.filter(x=>x.problems.length),list=only?invalid:checked;
  async function read(e){
    const file=e.target.files[0];e.target.value='';
    if(!file)return;
    set([]);warn('');show(false);move(0);wait(true);
    try{
      if(file.size>5*1024*1024||!file.name.toLowerCase().endsWith('.xlsx'))return warn('Excel .xlsx · maks. 5 MB');
      const {readSheet}=await excel();
      const rows=await readSheet(file,{worker:false});
      if(rows.length>5001)return warn(L('Maksimal 5.000 peserta per berkas.','Maximum 5,000 participants per file.'));
      try{
        if(!inspectSheet(event,rows).length)return warn(L('Lembar pertama kosong.','First sheet is empty.'));
        set(rows);
      }catch(e){warn(e.message)}
    }catch{warn(L('Excel tidak terbaca. Gunakan templat .xlsx.','Cannot read workbook. Use the .xlsx template.'))}
    finally{wait(false)}
  }
  function save(){
    if(event!==currentEvent()||!allowed('create','participants'))return;
    const n=importParticipants(event,data);
    if(!n)return warn(L('Periksa kembali data.','Review the data again.'));
    state.closeDialog();logAction(L('Impor peserta','Participants imported')+' · '+n,{detail:event.name+' · Excel'});
  }
  return h('div',{className:'stack import-box'},
    h('p',null,L('Isi lembar Peserta sesuai Panduan. Gunakan nama paket persis seperti di templat. Biaya mengikuti paket dalam simulasi.','Fill in the first sheet using the guide. Match package names exactly. Fees follow the selected package in the demo.')),
    h('div',{className:'actions'},h(ActionButton,{i:'download',v:'tonal',on:()=>template(event)},L('Unduh templat Excel','Download Excel template')),
      h(ActionButton,{i:'upload',component:'label',disabled:busy},busy?'…':L('Unggah Excel','Upload Excel'),h('input',{hidden:true,type:'file',accept:'.xlsx',onChange:read}))),
    error&&h('p',{role:'alert'},error),
    !!checked.length&&h(De.Fragment,null,
      h('div',{className:'row'},h(StatusChip,{c:'success'},(checked.length-invalid.length)+' valid'),
        !!invalid.length&&h(ActionButton,{c:'error',v:'tonal',on:()=>{show(!only);move(0)}},only?L('Lihat semua','Show all'):invalid.length+L(' perlu diperbaiki',' errors'))),
      list.slice(page*5,page*5+5).map(({person:p,line,problems})=>h('div',{className:'row import-row',key:line},
        h('div',null,h('strong',null,'#'+line+' · '+(p.name||'—')),h('p',null,[p.email,p.phone,p.pack].join(' · '))),
        h('span',{className:problems.length?'negative':'positive'},problems.join(', ')||'✓'))),
      h(Pagination,{table:{setPageIndex:move},count:list.length,page,size:5,resize:false}),
      h(ActionButton,{on:save,disabled:!!invalid.length||busy},L('Impor peserta','Import participants')+' ('+checked.length+')')));
}
export function openImport(){
  if(allowed('create','participants'))state.openDialog(L('Impor peserta internal','Import internal participants'),h(ImportPanel,{event:currentEvent()}),'md');
}
