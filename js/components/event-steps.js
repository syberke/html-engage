import { vxH as h } from './dashboard.js';
import { icon } from './ui.js';
import { langEO as L } from '../i18n/language.js';

export function eventSteps(){
  return [
    ['event-information','calendar-event',L('Informasi acara','Event details'),L('Jenis, nama, dan URL','Type, name and URL')],
    ['event-modules','apps',L('Modul acara','Event modules'),L('Fitur yang digunakan','Choose features')],
    ['registration-fields','forms',L('Formulir peserta','Participant form'),L('Kolom tambahan','Registration fields')],
    ['schedule-capacity','clock',L('Jadwal & kapasitas','Schedule & capacity'),L('Waktu dan kuota','Dates and quota')],
    ['branding-visual','photo',L('Identitas visual','Branding'),L('Logo dan gambar','Logo and images')],
    ['public-content','file-text',L('Konten peserta','Public content'),L('Deskripsi dan manfaat','About and benefits')],
    ['additional-information','list-details',L('Informasi tambahan','Extra information'),L('Aturan dan panduan','Rules and guides')],
    ['registration-access','lock',L('Lokasi & akses','Venue & access'),L('Alamat dan izin daftar','Address and access')]
  ];
}

export function EventSteps({steps,index,move,disabled}){
  const label=L('Langkah','Step')+' '+(index+1)+' / '+steps.length+' ('+Math.round(100*(index+1)/steps.length)+'%)';
  return h('nav',{className:'event-steps','aria-label':L('Tahapan acara','Event steps')},
    h('div',{className:'step-counter','aria-live':'polite'},label,
      h('progress',{value:index+1,max:steps.length,'aria-label':label})),
    h('select',{value:index,disabled,'aria-label':L('Pilih langkah','Choose step'),onChange:e=>move(+e.target.value)},
      steps.map(([id,,name],i)=>h('option',{key:id,value:i},(i+1)+'. '+name))),
    steps.map(([id,glyph,name,hint],i)=>h('button',{type:'button',key:id,disabled,
      'aria-current':i===index?'step':undefined,className:i<index?'past':'',onClick:()=>move(i)},
      h('span',null,icon(glyph)),h('div',null,h('strong',null,name),h('small',null,hint)))));
}
