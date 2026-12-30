import { De } from '../../vendor/runtime.js';
import { vxH as h } from '../components/dashboard.js';
import { Panel, ActionButton, icon } from '../components/ui.js';
import { state } from '../core/state.js';
import { providers } from '../core/providers.js';
import { logAction } from '../core/actions.js';
import { langEO as L } from '../i18n/language.js';
import { FormActions } from '../components/account-tabs.js';

function initial(){
  const saved=state.data.smtp || {};
  const provider=Object.keys(providers).find(k=>providers[k].host===saved.host) || (saved.host?'custom':'google');
  const config=providers[provider];
  return {provider,host:saved.host || config.host,port:config.ports.includes(+saved.port)?+saved.port:587,
    sender:saved.sender || '',name:saved.name || 'PTC Engage',replyTo:saved.replyTo || ''};
}

function SmtpTest({settings}){
  const [busy,setBusy]=De.useState(false), [result,setResult]=De.useState('');
  const messages={
    connected:L('Koneksi SMTP dan TLS berhasil. Login dan pengiriman belum diuji.','SMTP and TLS connected. Sign-in and delivery have not been tested.'),
    accepted:L('Server menerima email uji. Periksa kotak masuk penerima.','The server accepted the message. Check the recipient inbox.'),
    credentials:L('Lengkapi konfigurasi SMTP di Vercel. Host dan pengirim harus sesuai.','Complete the Vercel configuration. Host and sender must match.'),
    config:L('Untuk server kustom, samakan host dengan SMTP_HOST di Vercel.','For custom servers match SMTP_HOST in Vercel.'),
    denied:L('Token uji tidak valid.','Invalid test token.'),
    auth:L('Autentikasi SMTP ditolak. Periksa kredensial server.','SMTP authentication failed. Check server credentials.'),
    failed:L('Tes gagal. Periksa server, port, dan dukungan TLS.','Test failed. Check the server, port and TLS support.'),
    offline:L('Layanan uji tidak tersedia. Jalankan melalui Vercel.','Test service unavailable. Run on Vercel.')
  };
  async function test(mode,token=''){
    setBusy(true);setResult('');
    try {
      const response=await fetch('/api/smtp-test',{method:'POST',headers:{'Content-Type':'application/json',
        ...(token?{Authorization:'Bearer '+token}:{})},body:JSON.stringify({...settings,mode}),signal:AbortSignal.timeout(20000)});
      const {code}=await response.json();
      setResult(messages[code]?code:'failed');
    }catch{setResult('offline')}
    finally{setBusy(false)}
  }
  return h(Panel,null,h('div',{className:'account-form'},
    h('h2',null,L('Tes SMTP','SMTP test')),
    h('p',null,settings.host,' · ',settings.port,' · ',settings.port===465?'TLS':'STARTTLS'),
    h(ActionButton,{v:'tonal',i:'refresh',disabled:busy || !settings.host,on:()=>test('verify')},L('Uji koneksi','Test connection')),
    h('details',null,h('summary',null,L('Kirim email uji','Send a test email')),
      h('p',null,L('Penerima ditentukan oleh SMTP_TEST_TO di Vercel. Token uji hanya digunakan sekali dan tidak disimpan.','Recipient is set by SMTP_TEST_TO on Vercel. Test token is not saved.')),
      h('form',{className:'test-send',onSubmit:e=>{
        e.preventDefault();
        const input=e.currentTarget.elements.token;
        test('send',input.value);input.value='';
      }},h('input',{name:'token',type:'password',placeholder:'SMTP_TEST_TOKEN',autoComplete:'off',required:true,'aria-label':'SMTP_TEST_TOKEN'}),
        h(ActionButton,{type:'submit',i:'send',disabled:busy || !settings.sender || !settings.host},L('Kirim','Send')))),
    (busy || result) && h('div',{role:'status',className:'test-status '+result},busy?L('Menguji…','Testing…'):messages[result])));
}

export function Smtp(){
  const [fields,set]=De.useState(initial);
  const config=providers[fields.provider];
  function change(key,value){set({...fields,[key]:value})}
  function save(e){
    e.preventDefault();
    state.data.smtp={...fields,security:fields.port===465?'TLS':'STARTTLS'};
    logAction(L('Pengaturan SMTP disimpan','SMTP settings saved'),{detail:fields.host+' · '+fields.port});
  }
  const labels=[['host','Host SMTP'],['port','Port'],['name',L('Nama pengirim','Sender name')],
    ['sender',L('Email pengirim','Sender email')],['replyTo',L('Balas ke','Reply to')]];
  return h('div',{className:'smtp-layout'},
    h(Panel,null,h('form',{className:'account-form',onSubmit:save},
      h('h2',null,L('Penyedia email','Email provider')),
      h('div',{className:'provider-grid'},Object.entries(providers).map(([id,value])=>
        h('button',{type:'button',key:id,'aria-pressed':id===fields.provider,onClick:()=>{
          if(id!==fields.provider)set({...fields,provider:id,host:value.host,port:587});
        }},h('b',null,id==='custom'?icon('settings'):value.name[0]),id==='custom'?L('Lainnya','Custom'):value.name))),
      h('div',{className:'account-fields'},labels.map(([key,label])=>{
        const props={name:key,value:fields[key],required:key!=='replyTo',onChange:e=>change(key,key==='port'?Number(e.target.value):e.target.value)};
        return h('label',{key},label,key==='port'?h('select',props,config.ports.map(p=>h('option',{value:p,key:p},p,p===465?' · TLS':' · STARTTLS'))):
          h('input',{...props,type:['sender','replyTo'].includes(key)?'email':'text',readOnly:key==='host'&&!!config.host}));
      })),
      h('div',{className:'smtp-note'},icon('lock'),h('span',null,config.hint,'. ',L('Simpan kredensial di Vercel. Form ini hanya menyimpan preferensi lokal.','Keep credentials on Vercel. This form only stores local preferences.'))),
      h(FormActions,{reset:()=>set(initial())}))),
    h(SmtpTest,{key:JSON.stringify(fields),settings:fields}));
}
