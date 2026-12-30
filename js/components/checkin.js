import { De,Hh,Lt,Wo } from '../../vendor/runtime.js';
import { vxH as h } from './dashboard.js';
import { ActionButton,Panel,StatusChip,icon } from './ui.js';
import { facts,initials } from './participant-dialog.js';
import { currentEvent,state } from '../core/state.js';
import { allowed } from '../core/access.js';
import { langEO as L,localEO } from '../i18n/language.js';
import { statusColor } from '../core/format.js';
import { logAction } from '../core/actions.js';
import { admit,ticketOwner } from '../core/attendance.js';

function frame(source,max){
  const width=source.videoWidth||source.width,height=source.videoHeight||source.height;
  const scale=Math.min(1,max/Math.max(width,height));
  const canvas=document.createElement('canvas');
  canvas.width=width*scale;
  canvas.height=height*scale;
  canvas.getContext('2d').drawImage(source,0,0,canvas.width,canvas.height);
  return canvas;
}
function decode(source){
  const canvas=frame(source,900);
  const {width,height}=canvas;
  const {data}=canvas.getContext('2d').getImageData(0,0,width,height);
  return window.jsQR(data,width,height,{inversionAttempts:'attemptBoth'})?.data;
}

function Camera({onScan,onCapture,onStop}){
  const ref=De.useRef(null);
  const [error,warn]=De.useState(false),[ready,set]=De.useState(false);
  const scan=De.useRef(onScan);
  scan.current=onScan;
  De.useEffect(()=>{
    let done=false,stream,timer;
    const video=ref.current;
    function stop(){
      done=true;
      clearTimeout(timer);
      stream?.getTracks().forEach(t=>t.stop());
      video.srcObject=null;
    }
    function fail(){warn(true);stop()}
    function read(){
      if(done)return;
      try{
        const code=video.readyState>=2 && decode(video);
        if(code){stop();scan.current(code);return}
        timer=setTimeout(read,220);
      }catch{fail()}
    }
    async function start(){
      try{
        if(scan.current)await import('../../vendor/qr.js');
        if(done)return;
        stream=await navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:{ideal:scan.current?'environment':'user'}}});
        if(done)return stop();
        video.srcObject=stream;
        await video.play();
        if(done)return;
        set(true);
        if(scan.current)read();
      }catch{if(!done)fail()}
    }
    const hide=()=>{if(document.hidden){stop();onStop()}};
    document.addEventListener('visibilitychange',hide);
    start();
    return ()=>{document.removeEventListener('visibilitychange',hide);stop()};
  },[]);
  return h('div',{className:'cam-window'},
    !error&&h('video',{muted:true,playsInline:true,ref}),
    error?h(Wo,{severity:'warning'},L('Kamera tidak tersedia. Periksa izin kamera atau lanjutkan tanpa kamera.','Camera unavailable. Check camera permissions or continue without a camera.')):
    onScan&&h('div',{className:'target-box'}),
    h('div',{className:'actions'},
      onCapture&&!error&&h(ActionButton,{i:'camera',disabled:!ready,on:()=>onCapture(frame(ref.current,540).toDataURL('image/jpeg',.78))},L('Ambil foto','Capture photo')),
      h(ActionButton,{v:'tonal',c:'secondary',i:'x',on:onStop},L('Tutup kamera','Close camera'))));
}
function Review({p,event,previous}){
  const [camera,open]=De.useState(false),[photo,take]=De.useState('');
  const incoming=previous==='Terdaftar';
  function finish(image){
    if(currentEvent()!==event||!allowed('process','check')||!admit(state.data,event,p,previous,image))
      return state.notify(L('Status tiket telah berubah. Periksa kembali.','Ticket changed. Please check again.'));
    state.closeDialog();
    logAction((incoming?'Check-in':'Check-out')+' · '+p.name,{detail:[event.name,p.code,previous+' → '+p.status,image?L('Foto disetujui','Photo approved'):''].filter(Boolean).join(' · ')});
  }
  return h('div',{className:'roster-info'},
    h('div',{className:'roster-ident'},initials(p),h('div',null,h('h2',null,p.name),h('small',null,p.email)),
      h(StatusChip,{c:statusColor(previous)},localEO(previous))),
    facts([[L('Acara','Event'),event.name],[L('Tiket','Ticket'),p.code],[L('Paket','Package'),p.pack],['WhatsApp',p.phone]]),
    incoming?h(De.Fragment,null,
      h('div',null,h('h2',null,L('Peserta setuju untuk difoto?','Does the attendee consent to a photo?')),
        h('p',null,L('Opsional. Foto disimpan di browser ini setelah konfirmasi dan bisa dihapus di detail peserta.','Optional. The photo stays in this browser after confirmation and can be deleted from participant details.'))),
      camera&&h(Camera,{onStop:()=>open(false),onCapture:url=>{take(url);open(false)}}),
      photo&&h('img',{className:'gate-photo',src:photo,alt:L('Pratinjau','Preview')}),
      h('div',{className:'actions'},
        photo&&h(ActionButton,{i:'check',on:()=>finish(photo)},L('Simpan foto & check-in','Save photo & check in')),
        !camera&&h(ActionButton,{i:'camera',v:photo?'tonal':'contained',on:()=>{take('');open(true)}},photo?L('Foto ulang','Retake'):L('Setuju, buka kamera','Yes, open camera')),
        h(ActionButton,{v:'tonal',c:'secondary',i:'login',on:()=>finish()},L('Check-in tanpa foto','Check in without photo')))):
    previous==='Hadir'?h(ActionButton,{i:'logout',c:'warning',on:()=>finish()},L('Konfirmasi check-out','Confirm check-out')):
    h(Wo,{severity:'info'},L('Tiket ini sudah check-out.','Already checked out.')));
}
export function review(p){
  if(!allowed('process','check'))return;
  if(!p)return state.notify(L('Tiket tidak ditemukan di acara ini.','Ticket not found for this event.'),'error');
  state.openDialog(L('Verifikasi tiket','Verify ticket'),h(Review,{p,event:currentEvent(),previous:p.status}));
}

export function Scanner(){
  const event=currentEvent(),file=De.useRef(null);
  const [ticket,set]=De.useState(''),[camera,open]=De.useState(false);
  function lookup(code){
    open(false);
    if(event!==currentEvent()||state.page!=='check')return;
    const p=ticketOwner(event,code);
    if(p)set('');
    review(p);
  }
  async function upload(e){
    const source=e.target.files[0];
    e.target.value='';
    if(!source)return;
    let bitmap;
    try{
      await import('../../vendor/qr.js');
      bitmap=await createImageBitmap(source);
      const code=decode(bitmap);
      if(!code)throw Error();
      lookup(code);
    }catch{state.notify(L('QR tidak terbaca. Pilih gambar tiket yang jelas.','Unreadable QR. Choose a clear ticket image.'))}
    finally{bitmap?.close()}
  }
  return h(Panel,{cls:'gate-panel'},h('div',{className:'gate-grid'},
    camera?h(Camera,{onScan:lookup,onStop:()=>open(false)}):
    h('button',{className:'scan-preview',onClick:()=>open(true)},icon('qrcode'),L('Buka kamera','Open camera')),
    h('div',{className:'stack'},h('div',null,h('h2',null,L('Pindai tiket','Scan ticket')),
      h('p',null,L('Arahkan QR ke kamera atau masukkan nomor tiket. Periksa identitas sebelum konfirmasi.','Point a QR at the camera or enter a ticket number. Check identity before confirming.'))),
      h('div',{className:'actions'},!camera&&h(ActionButton,{i:'scan',on:()=>open(true)},L('Pindai QR','Scan QR')),
        h(ActionButton,{i:'photo',v:'tonal',on:()=>{open(false);file.current.click()}},L('Unggah QR','Upload QR')),
        h('input',{hidden:true,type:'file',accept:'image/*',ref:file,onChange:upload})),
      h('form',{className:'actions',onSubmit:e=>{e.preventDefault();lookup(ticket)}},
        h('div',{className:'grow'},h(Hh,{freeSolo:true,options:event.people.map(p=>p.code),inputValue:ticket,
          onInputChange:(_,v)=>set(v),renderInput:props=>h(Lt,{...props,placeholder:event.people[0]?.code||'PTC-1-1001'})})),
        h(ActionButton,{i:'ticket',v:'tonal',type:'submit',disabled:!ticket.trim()},L('Periksa','Verify'))))));
}
