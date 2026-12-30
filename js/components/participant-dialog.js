import { confirmAction } from './confirm.js';
import { vxH as h } from './dashboard.js';
import { ActionButton,StatusChip } from './ui.js';
import { DynamicForm } from './form.js';
import { Ticket } from '../pages/ticket.js';
import { Registration } from '../pages/registration.js';
import { state,currentEvent } from '../core/state.js';
import { syncAttendee } from '../core/roster.js';
import { allowed } from '../core/access.js';
import { changes,logAction } from '../core/actions.js';
import { langEO as L,localEO } from '../i18n/language.js';
import { statusColor,formatPrice } from '../core/format.js';

export function initials(person){
  return h('span',{className:'roster-avatar'},person.name.trim().split(/\s+/).slice(0,2).map(x=>x[0]).join('').toUpperCase());
}
export function showTicket(p){
  state.openDialog(L('Tiket peserta','Participant ticket'),h(Ticket,{p}));
}
export function addParticipant(){
  if(allowed('create','participants'))state.openDialog(L('Tambah peserta','Add participant'),
    h('div',{className:'roster-registration'},h(Registration,{admin:true})),'md');
}
export function editParticipant(p){
  if(!allowed('edit','participants'))return;
  const event=currentEvent();
  const defs=[['name',L('Nama lengkap','Full name')],['email','Email','email'],['phone','WhatsApp','tel'],
    ['pack',L('Paket peserta','Participant package'),event.packages.filter(x=>x.name===p.pack||x.price===p.paid).map(x=>x.name)],
    ...event.cfg.registrationFields.map(f=>['field_'+f.key,f.label,f.type==='select'?f.options:f.type,!f.required])];
  function save(values){
    if(!allowed('edit','participants'))return;
    const next=Object.fromEntries(defs.map(([key])=>[key,values[key]]));
    next.name=next.name.trim();
    next.email=next.email.trim().toLowerCase();
    if(!next.name)return L('Nama wajib diisi.','Name is required.');
    if(!/^\+?[0-9]{8,15}$/.test(next.phone))return L('Masukkan 8–15 digit nomor WhatsApp.','Enter 8–15 digits for WhatsApp.');
    if(event.people.some(row=>row!==p && row.email.toLowerCase()===next.email))return L('Email sudah terdaftar.','Email already registered.');
    if(event.accessMode==='EmailDomain' && next.email.split('@')[1]!==event.accessValue.replace('@','').toLowerCase())
      return L('Gunakan domain ','Use domain ')+event.accessValue;
    if(next.email!==p.email.toLowerCase())next.verified=false;
    if(p.pack!==next.pack){
      const previous=event.packages.find(x=>x.name===p.pack);
      const target=event.packages.find(x=>x.name===next.pack);
      if(!previous?.used||!target||target.price!==p.paid||target.used>=target.quota)
        return L('Pilih paket dengan biaya yang sama dan kuota tersedia.','Choose an available package with the same fee.');
      previous.used--;
      target.used++;
    }
    const detail=changes(p,next,defs);
    syncAttendee(state.data,event,p,next);
    state.closeDialog();
    logAction(L('Peserta diperbarui','Participant updated'),{detail:p.code+' · '+(detail||p.name)});
  }
  state.openDialog(L('Ubah peserta','Edit participant'),h('div',{className:'roster-edit'},
    h('div',{className:'roster-ident'},initials(p),h('div',null,h('h2',null,p.name),h('small',null,p.code,' · ',p.pack))),
    h(DynamicForm,{initial:p,defs,on:save,cancel:state.closeDialog,submit:L('Simpan perubahan','Save changes')},
      h('small',null,L('Pindah paket hanya tersedia untuk biaya yang sama.','Package changes require the same fee.')))),'md');
}
export function facts(items){
  return h('dl',{className:'roster-facts'},items.map(([k,v],i)=>h('div',{key:i},h('dt',null,k),h('dd',null,v==null||v===''?'—':v))));
}
export function showParticipant(p){
  const event=currentEvent();
  state.openDialog(L('Detail peserta','Participant details'),h('div',{className:'roster-info'},
    h('div',{className:'roster-ident'},initials(p),h('div',null,h('h2',null,p.name),h('small',null,event.name)),
      h(StatusChip,{c:statusColor(p.status)},localEO(p.status))),
    facts([['Email',p.email],['WhatsApp',p.phone],[L('Nomor tiket','Ticket number'),p.code],[L('Paket','Package'),p.pack],
      [L('Pembayaran','Payment'),localEO(formatPrice(p.paid))],[L('Verifikasi email','Email verification'),p.verified===true?L('Terverifikasi','Verified'):p.verified===false?L('Belum diverifikasi','Unverified'):'—'],
      ...['checkedIn','checkedOut'].filter(key=>p[key]).map(key=>[key==='checkedIn'?'Check-in':'Check-out',new Date(p[key]).toLocaleString(state.english?'en':'id')]),
      ...event.cfg.registrationFields.map(f=>[f.label,p['field_'+f.key]])]),
    event.attendancePhotos?.[p.code]&&allowed('process','check')&&h('div',{className:'stack'},
      h('img',{className:'gate-photo',src:event.attendancePhotos[p.code],alt:p.name}),
      h(ActionButton,{v:'tonal',c:'error',i:'trash',on:()=>confirmAction(L('Hapus foto?','Delete photo?'),p.name,()=>{
        delete event.attendancePhotos[p.code];logAction(L('Foto dihapus','Photo removed'),{detail:p.code});showParticipant(p);
      })},L('Hapus foto','Delete photo'))),
    h('div',{className:'actions'},h(ActionButton,{i:'ticket',on:()=>showTicket(p)},L('Lihat tiket','View ticket')),
      allowed('edit','participants') && h(ActionButton,{i:'edit',v:'tonal',on:()=>editParticipant(p)},L('Ubah peserta','Edit participant')))),'sm');
}
