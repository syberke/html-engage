import { De } from '../../vendor/runtime.js';
import { vxH as h } from '../components/dashboard.js';
import { Panel,ActionButton,icon } from '../components/ui.js';
import { state } from '../core/state.js';
import { providers } from '../core/providers.js';
import { logos } from '../components/provider-logos.js';
import { logAction } from '../core/actions.js';
import { langEO as L } from '../i18n/language.js';
import { FormActions } from '../components/account-tabs.js';

function initial(){
  const saved=state.data.smtp||{};
  const provider=Object.keys(providers).find(k=>providers[k].host===saved.host)||(saved.host?'custom':'google');
  return {provider,host:saved.host||providers[provider].host,port:saved.port||587,
    sender:saved.sender||'',name:saved.name||'PTC Engage',replyTo:saved.replyTo||''};
}
function message(code){
  const messages={
    connected:L('Koneksi TLS berhasil. Belum ada email terkirim.','TLS connected. No email sent.'),
    accepted:L('Server menerima email uji. Cek kotak masuk atau spam.','Message accepted. Check your inbox or spam folder.'),
    credentials:L('Periksa kredensial atau variabel SMTP di Vercel.','Check credentials or Vercel SMTP variables.'),
    config:L('Periksa host dan port. Server kustom harus cocok dengan konfigurasi Vercel.','Check host and port. Custom servers must match Vercel configuration.'),
    denied:L('Token uji tidak valid.','Invalid test token.'),
    recipient:L('Periksa alamat penerima uji.','Check the test recipient.'),
    sender:L('Gunakan alamat pengirim yang sama dengan akun SMTP.','Use your SMTP account email as sender.'),
    auth:L('Login SMTP ditolak. Periksa kredensial.','SMTP login rejected. Check credentials.'),
    request:L('Periksa alamat email dan nama pengirim.','Check email addresses and sender name.'),
    failed:L('Pengujian gagal. Periksa pengirim, port dan TLS.','Test failed. Check sender, port and TLS.'),
    offline:L('Layanan uji tidak tersedia. Coba lagi melalui Vercel.','Test unavailable. Try again on Vercel.')
  };
  return messages[code]||messages.failed;
}
export function Smtp(){
  const [fields,set]=De.useState(initial),[busy,working]=De.useState(''),[result,report]=De.useState('');
  const [method,choose]=De.useState(''),[version,reset]=De.useState(0);
  const form=De.useRef(null);
  const {provider,host,sender}=fields,config=providers[provider],port=Number(fields.port);
  const methods=provider==='custom'?['password','oauth2','server']:provider==='microsoft'?['oauth2','server']:
    provider==='google'?['password','oauth2','server']:['password','server'];
  const auth=methods.includes(method)?method:methods[0],server=auth==='server';
  const password={google:'App Password',sendgrid:'API Key',postmark:'Secret Key'}[provider]||'Password';
  const security=port===465?'TLS':'STARTTLS';
  function change(key,value){set({...fields,[key]:value});report('')}
  function valid(){
    if(!form.current.reportValidity())return false;
    if(provider!=='custom'&&!config.ports.includes(port)){report('config');return false}
    return true;
  }
  function save(e){
    e.preventDefault();
    if(!valid())return;
    state.data.smtp={...fields,port,security};
    logAction(L('Pengaturan SMTP disimpan','SMTP settings saved'),{detail:host+' · '+port});
  }
  async function test(mode,event){
    event?.preventDefault();
    if(busy || !valid())return;
    const send=mode==='send';
    const inputs=event?.currentTarget.elements;
    const body={...fields,port,mode};
    const headers={'Content-Type':'application/json'};
    if(send){
      if(server||provider==='custom'){
        headers.Authorization='Bearer '+inputs.token.value;
        inputs.token.value='';
      }
      if(server){
        body.recipient=inputs.recipient.value.trim();
      }else{
        body.credentials={type:auth,user:inputs.user.value.trim(),secret:inputs.secret.value};
        if(provider==='postmark')inputs.user.value='';
        body.recipient=sender;
        inputs.secret.value='';
      }
    }
    working(mode);report('');
    try{
      const response=await fetch('/api/smtp-test',{method:'POST',headers,body:JSON.stringify(body),
        signal:AbortSignal.timeout(22000),redirect:'error',cache:'no-store'});
      const {code}=await response.json();
      report(!response.ok&&['accepted','connected'].includes(code)?'failed':code||'failed');
    }catch{report('offline')}
    finally{working('')}
  }
  function field(key,label,props={}){
    return h('label',{key},label,h('input',{name:key,value:fields[key],required:key!=='replyTo',
      onChange:e=>change(key,e.target.value),...props}));
  }
  return h('div',{className:'smtp-layout'},
    h(Panel,null,h('form',{ref:form,className:'account-form',onSubmit:save},
      h('h2',null,L('Penyedia email','Email provider')),
      h('div',{className:'provider-grid'},Object.entries(providers).map(([id,value])=>
        h('button',{type:'button',key:id,disabled:!!busy,'aria-pressed':id===provider,onClick:()=>{
          if(id===provider)return;
          set({...fields,provider:id,host:value.host,port:587});choose('');report('');
        }},h('b',null,id==='custom'?icon('settings'):h('img',{src:logos[id],alt:'',width:23,height:23})),
          id==='custom'?L('Lainnya','Custom'):value.name))),
      h('div',{className:'account-fields'},
        field('host','Host SMTP',{readOnly:!!config.host,placeholder:'smtp.example.com'}),
        field('port','Port · '+security,{type:'number',min:1,max:65535,step:1}),
        field('name',L('Nama pengirim','Sender name'),{maxLength:100}),
        field('sender',L('Email pengirim','Sender email'),{type:'email',placeholder:'admin@example.org'}),
        field('replyTo',L('Balas ke (opsional)','Reply to (optional)'),{type:'email'}),
        h('div',{className:'smtp-ports'},L('Port yang didukung','Supported ports'),h('strong',null,config.ports.join(' · '),provider==='custom'?' · SMTP_PORT':''))),
      h('div',{className:'smtp-note'},icon('lock'),provider==='custom'?L('Host dan port khusus harus diizinkan di Vercel melalui SMTP_HOST dan SMTP_PORT.','Custom host and port must be configured via SMTP_HOST and SMTP_PORT in Vercel.'):L('Hanya pengaturan pengirim dan koneksi disimpan di perangkat ini.','Only sender and connection settings are saved on this device.')),
      h(FormActions,{busy:!!busy,reset:()=>{set(initial());report('');choose('');reset(version+1)}}))),
    h(Panel,null,h('form',{className:'account-form smtp-test',autoComplete:'off',onSubmit:e=>test('send',e)},
      h('h2',null,L('Kirim email uji','Send test email')),
      h('small',null,host,' · ',fields.port,' · ',security),
      h('div',{className:'permission-tabs'},methods.map(id=>h('button',{key:id,type:'button',disabled:!!busy,
        'aria-pressed':auth===id,onClick:()=>{choose(id);report('')}},id==='server'?'Vercel':id==='oauth2'?'OAuth2':password))),
      h('div',{className:'account-fields',key:[provider,auth,version].join('-')},
        (server||provider==='custom')&&h('label',null,'SMTP_TEST_TOKEN',h('input',{type:'password',name:'token',autoComplete:'new-password',required:true})),
        !server&&
          h(De.Fragment,null,h('label',null,provider==='postmark'?'Access Key':L('Pengguna SMTP','SMTP username'),
            h('input',{name:'user',type:provider==='postmark'?'password':'text',required:true,autoComplete:'off',
              ...(['google','microsoft','sendgrid'].includes(provider)?{readOnly:true,value:provider==='sendgrid'?'apikey':sender}:{})})),
            h('label',null,auth==='oauth2'?'Access Token':password,h('input',{name:'secret',type:'password',autoComplete:'new-password',required:true}))),
        h('label',null,L('Penerima uji','Test recipient'),h('input',{type:'email',name:'recipient',
          ...(server?{placeholder:'SMTP_TEST_TO'}:{value:sender,readOnly:true})}))),
      h('div',{className:'smtp-note'},icon('mail'),server?
        L('Penerima mengikuti SMTP_TEST_TO di Vercel.','Recipient is set by SMTP_TEST_TO in Vercel.'):
        L('Tes dikirim ke email pengirim. Kunci hanya dipakai untuk satu pengiriman.','Tests go to the sender. Keys are used once.')),
      h(ActionButton,{type:'submit',i:'send',disabled:!!busy},busy==='send'?L('Mengirim…','Sending…'):L('Kirim email uji','Send test email')),
      h(ActionButton,{type:'button',v:'tonal',i:'refresh',disabled:!!busy,on:()=>test('verify')},L('Uji koneksi','Test connection')),
      result&&h('div',{role:'status',className:'test-status '+result},message(result)))));
}
