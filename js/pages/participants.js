import { De,Hh,Lt } from '../../vendor/runtime.js';
import { vxH as h } from '../components/dashboard.js';
import { ActionButton,Panel,PanelHeader,StatusChip,IconButton } from '../components/ui.js';
import { DataTable } from '../components/table.js';
import { Filters,Stats } from '../components/list-tools.js';
import { PageHeader } from '../components/page-header.js';
import { initials,showParticipant,showTicket,editParticipant,addParticipant } from '../components/participant-dialog.js';
import { currentEvent,state } from '../core/state.js';
import { allowed } from '../core/access.js';
import { localEO,langEO as L } from '../i18n/language.js';
import { logAction } from '../core/actions.js';
import { statusColor,formatPrice } from '../core/format.js';

export function Participants(){
  const event=currentEvent();
  const [status,setStatus]=De.useState(''),[pack,setPack]=De.useState(''),[fee,setFee]=De.useState('');
  const [ticket,scan]=De.useState('');
  const process=allowed('process','check');
  function check(person){
    if(!allowed('process','check'))return;
    if(!person)return state.notify('Nomor tiket tidak ditemukan.');
    if(person.status==='Keluar')return state.notify('Peserta telah check-out.');
    const previous=person.status;
    if(previous==='Hadir'){person.status='Keluar';event.out++}
    else{person.status='Hadir';event.att++}
    scan('');
    logAction(person.name+' · '+person.status,{detail:[event.name,person.code,previous+' → '+person.status].join(' · ')});
  }
  const fields=[[L('Semua status','All statuses'),status,setStatus,['Terdaftar','Hadir','Keluar']],
    [L('Semua paket','All packages'),pack,setPack,event.packages.map(x=>x.name)],
    [L('Semua biaya','All fees'),fee,setFee,[['free',L('Gratis','Free')],['paid',L('Berbayar','Paid')]]]];
  const rows=event.people.filter(p=>(!status||p.status===status)&&(!pack||p.pack===pack)&&(!fee||(p.paid>0?'paid':'free')===fee))
    .map(p=>({key:p.code,searchText:p.phone,raw:[p.name+' · '+p.email,p.code,p.pack,formatPrice(p.paid),p.status,''],
      ui:[h('button',{className:'user-cell',onClick:()=>showParticipant(p)},initials(p),h('span',null,h('strong',null,p.name),h('small',null,p.email))),
        h('button',{className:'link-button',onClick:()=>showTicket(p)},p.code),p.pack,localEO(formatPrice(p.paid)),
        h(StatusChip,{c:statusColor(p.status)},localEO(p.status)),
        h('div',{className:'row-tools'},h(IconButton,{n:'eye',t:L('Detail peserta','Participant details'),on:()=>showParticipant(p)}),
          allowed('edit','participants')&&h(IconButton,{n:'edit',t:L('Ubah peserta','Edit participant'),on:()=>editParticipant(p)}),
          process && h(IconButton,{n:p.status==='Terdaftar'?'login':'logout',t:p.status==='Terdaftar'?'Check-in':'Check-out',disabled:p.status==='Keluar',on:()=>check(p)}))]}));
  return h('div',{className:'directory roster'},h(PageHeader,{}),
    h(Stats,{totals:[event.capacity,event.count,event.att,event.att],items:[
      [L('Terdaftar','Registered'),event.count,L('dari kuota','of capacity'),'users','#7367f0'],
      ['Check-in',event.att,L('dari pendaftar','of registrations'),'user-check','#28c76f'],
      [L('Di lokasi','On site'),event.att-event.out,L('dari check-in','of check-ins'),'map-pin','#00bad1'],
      ['Check-out',event.out,L('dari check-in','of check-ins'),'logout','#ff9f43']]}),
    state.page==='check'&&process&&h(Panel,null,h(PanelHeader,{n:'Pemindai tiket',d:'Masukkan hasil pindai atau pilih nomor tiket contoh.'}),
      h('div',{className:'actions'},h('div',{className:'grow'},h(Hh,{freeSolo:true,options:event.people.map(p=>p.code),inputValue:ticket,
        onInputChange:(_,v)=>scan(v),renderInput:props=>h(Lt,{...props,placeholder:'PTC-1-1001'})})),
        h(ActionButton,{i:'scan',on:()=>check(event.people.find(p=>p.code===ticket.trim()))},L('Proses tiket','Process ticket')))),
    h(Panel,{flat:true},h(Filters,{fields,reset:()=>fields.forEach(([, ,set])=>set(''))}),
      h(DataTable,{title:localEO('Peserta'),rows,extraSearch:[status,pack,fee],
        controls:allowed('create','participants')&&h(ActionButton,{i:'user-plus',on:addParticipant},L('Tambah peserta','Add participant')),
        heads:['Peserta','Nomor tiket','Paket',L('Biaya','Fee'),'Status','Aksi']})),
    h('small',null,L('Tabel menampilkan sampel peserta dari total registrasi simulasi.','The table shows a sample of simulated registrations.')));
}
