import { De } from '../../vendor/runtime.js';
import { vxH as h } from '../components/dashboard.js';
import { Panel, ActionButton, icon } from '../components/ui.js';
import { FormActions } from '../components/account-tabs.js';
import { langEO as L, stampEO } from '../i18n/language.js';
import { state } from '../core/state.js';
import { operator, isSuper, setPreview } from '../core/access.js';
import { rememberOwner, localAccount, recordDevice, updatePassword, verifyPassword, removeLocalAccount } from '../core/local-account.js';
import { logAction } from '../core/actions.js';
import { saveData } from '../data/storage.js';
import { navigate } from '../router.js';

function PasswordInput({name,label}) {
  const [show,toggle]=De.useState(false);
  return h('label',null,label,h('span',{className:'password-field'},
    h('input',{name,type:show?'text':'password',required:true,autoComplete:name==='current'?'current-password':'new-password',
      minLength:name==='current'?1:8,maxLength:128}),
    h('button',{type:'button','aria-label':L('Lihat kata sandi','Show password'),'aria-pressed':show,onClick:()=>toggle(!show)},icon('eye'))));
}

export function Security() {
  const user=operator(), account=localAccount(user);
  const current=isSuper() || !!account.credential;
  const [busy,setBusy]=De.useState(false);
  const [error,setError]=De.useState('');
  const form=De.useRef(null);
  De.useEffect(()=>{ recordDevice(user);saveData();state.refresh(); },[user]);
  function reset(){form.current.reset();setError('')}
  async function submit(e){
    e.preventDefault();
    const fields=new FormData(e.currentTarget), password=fields.get('next');
    if(password!==fields.get('confirm'))return setError(L('Konfirmasi tidak cocok.','Passwords do not match.'));
    if(password===fields.get('current'))return setError(L('Gunakan kata sandi baru.','Choose a different password.'));
    setBusy(true);
    try {
      if(current && !await verifyPassword(user,fields.get('current')))
        return setError(L('Kata sandi saat ini salah.','Incorrect current password.'));
      await updatePassword(user,password);
      rememberOwner(user);
      reset();
      logAction(L('Kata sandi diperbarui','Password updated'),{eventId:null,detail:user.name});
    } catch {setError(L('Gagal menyimpan kata sandi lokal.','Could not save local password.'))}
    finally {setBusy(false)}
  }
  return h('div',{className:'account-view'},
    h(Panel,null,h('form',{ref:form,className:'account-form',onSubmit:submit},
      h('h2',null,L('Kata sandi','Password')),
      h('p',null,L('Akun demo lokal. Gunakan minimal 8 karakter dan hindari kata sandi asli.','Local demo. Use at least 8 characters and avoid real passwords.')),
      current && h('div',{className:'account-fields'},h(PasswordInput,{name:'current',label:L('Kata sandi saat ini','Current password')})),
      h('div',{className:'account-fields'},h(PasswordInput,{name:'next',label:L('Kata sandi baru','New password')}),
        h(PasswordInput,{name:'confirm',label:L('Ulangi kata sandi','Confirm password')})),
      error && h('p',{role:'alert'},error),
      account.credential && h('small',null,L('Terakhir diubah ','Last changed '),stampEO(account.credential.changed)),
      h(FormActions,{reset,busy}))),
    h(Panel,null,h('div',{className:'row'},h('h2',null,L('Perangkat terbaru','Recent devices')),
      h(ActionButton,{v:'tonal',c:'secondary',i:'logout',on:()=>{setPreview(null,true);state.loginMode='login';navigate('login')}},L('Keluar','Sign out'))),
      h('p',null,L('Riwayat hanya mencakup aktivitas di penyimpanan browser ini.','History is limited to this browser’s local storage.')),
      account.devices.map((d,i)=>h('div',{className:'account-row',key:i},icon(d.mobile?'device-mobile':'device-desktop'),
        h('span',null,h('strong',null,d.browser,' · ',d.os),h('small',null,stampEO(d.time))),
        !i && h('small',{className:'current-device'},L('Perangkat ini','This device')))),
      account.devices.length>1 && h(ActionButton,{v:'text',on:()=>{account.devices.splice(1);saveData();state.refresh()}},L('Bersihkan riwayat','Clear history'))));
}

function ConfirmRemoval({user}){
  const [email,set]=De.useState('');
  return h('div',{className:'account-form'},h('p',null,L('Ketik alamat email ini untuk mengonfirmasi penghapusan permanen.','Type this email to confirm permanent deletion.')),
    h('label',{className:'danger-email'},user.email,h('input',{type:'email',autoComplete:'off',value:email,onChange:e=>set(e.target.value)})),
    h('div',{className:'actions'},h(ActionButton,{v:'tonal',c:'secondary',on:state.closeDialog},L('Batal','Cancel')),
      h(ActionButton,{c:'error',disabled:email.trim()!==user.email,on:()=>{
        removeLocalAccount(user);saveData();navigate('login');
        state.notify(L('Akun lokal dihapus.','Local account deleted.'),'success');
      }},L('Hapus permanen','Delete permanently'))));
}

export function DeleteAccount(){
  const [checked,set]=De.useState(false);
  return h(Panel,null,h('div',{className:'delete-account'},h('h2',null,L('Hapus akun','Delete account')),
    h('div',{className:'danger-note'},icon('alert-triangle'),h('div',null,
      h('strong',null,L('Tindakan ini tidak bisa dibatalkan.','This action cannot be undone.')),
      h('p',null,L('Profil, akses, dan penugasan akun ini di browser akan dihapus. Data acara dan log tetap ada.','This local profile, access and assignments will be removed. Events and logs remain.')),
      isSuper() && h('p',null,L('Sistem akan membuat admin demo baru untuk mengelola acara yang tersisa.','A new demo admin will manage the remaining events.')))),
    h('label',null,h('input',{type:'checkbox',checked,onChange:e=>set(e.target.checked)}),L('Saya memahami konsekuensinya.','I understand the consequences.')),
    h(ActionButton,{c:'error',disabled:!checked,on:()=>state.openDialog(L('Hapus akun?','Delete account?'),h(ConfirmRemoval,{user:operator()}),'xs')},L('Hapus akun','Delete account'))));
}
