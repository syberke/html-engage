import { De } from '../../vendor/runtime.js';
import { vxH as h } from '../components/dashboard.js';
import { Panel,ActionButton,icon } from '../components/ui.js';
import { state } from '../core/state.js';
import { providers } from '../core/providers.js';
import { logos } from '../components/provider-logos.js';
import { logAction } from '../core/actions.js';
import { langEO as L } from '../i18n/language.js';
import { confirmAction } from '../components/confirm.js';
import { activeSMTP,seal,unlock } from '../core/smtp-profile.js';
import { StatusChip } from '../components/ui.js';

function initial(){
  const saved=state.data.smtp||{sender:'demo@example.org',name:'PTC Engage Demo',replyTo:'help@example.org'};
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
  const [fields,set]=De.useState(initial),[active,load]=De.useState(null);
  const [busy,work]=De.useState('load'),[result,report]=De.useState(''),[error,warn]=De.useState('');
  const [replace,changeKey]=De.useState(false);
  const form=De.useRef(null),testForm=De.useRef(null);
  const {provider,host,sender}=fields,config=providers[provider],port=Number(fields.port);
  const methods=provider==='microsoft'?['oauth2','server']:['google','custom'].includes(provider)?['password','oauth2','server']:['password','server'];
  const auth=methods.includes(fields.auth)?fields.auth:methods[0],server=auth==='server';
  const password={google:'App Password',sendgrid:'API Key',postmark:'Secret Key'}[provider]||'Password';
  const profile={...fields,auth,port,security:port===465?'TLS':'STARTTLS',enabled:fields.enabled!==false};
  const saved=active?.profile;
  const matches=active?.box&&['provider','host','port','sender','auth'].every(k=>saved[k]===profile[k]);
  const reuse=matches&&!replace;
  const clear=()=>{report('');warn('')};
  const reset=entry=>{
    set(entry?.profile||initial());changeKey(false);clear();
    form.current?.reset();testForm.current?.reset();
  };
  De.useEffect(()=>{
    let live=true;
    activeSMTP(state.database).then(entry=>{if(live){load(entry);reset(entry)}})
      .catch(()=>{if(live)warn(L('Database lokal tidak tersedia.','Local database unavailable.'))})
      .finally(()=>{if(live)work('')});
    return ()=>{live=false};
  },[]);
  function change(key,value){clear();set({...fields,[key]:value})}
  function valid(){
    if(provider!=='custom'&&!config.ports.includes(port)){warn(message('config'));return false}
    return true;
  }
  function credentials(){
    const inputs=form.current.elements;
    return {type:auth,user:inputs.user.value.trim(),secret:inputs.secret.value};
  }
  async function store(){
    if(!form.current||busy)return;
    work('save');clear();
    try{
      const box=server?null:reuse?active.box:await seal(profile,credentials(),form.current.elements.passphrase.value);
      const next=await activeSMTP(state.database,{profile,box,changed:Date.now()});
      load(next);reset(next);
      delete state.data.smtp;
      logAction(L('Konfigurasi SMTP disimpan','SMTP configuration saved'),{detail:host+' · '+port+' · '+profile.security});
    }catch{warn(L('Gagal menyimpan. Konfigurasi sebelumnya dipertahankan.','Could not save. Previous configuration retained.'))}
    finally{work('')}
  }
  function save(e){
    e.preventDefault();
    if(!valid()||busy)return;
    if(active||state.data.smtp)confirmAction(L('Ganti konfigurasi SMTP?','Replace SMTP configuration?'),
      (saved?.host||state.data.smtp.host)+' → '+host+' · '+sender+' · '+port,store);
    else store();
  }
  async function test(mode,e){
    e?.preventDefault();
    clear();
    if(busy||!valid())return;
    const inputs=form.current.elements,extra=testForm.current.elements;
    const send=mode==='send';
    for(const key of ['host','port',...(send?['name','sender','replyTo',...(!server&&!reuse?['user','secret']:[])]:[])]){
      if(!inputs[key].reportValidity())return;
    }
    work(mode);
    const body={mode,provider,host,port,sender,name:profile.name,replyTo:profile.replyTo};
    const headers={'Content-Type':'application/json'};
    try{
      if(send){
        if(server||provider==='custom'){headers.Authorization='Bearer '+extra.token.value;extra.token.value=''}
        if(!server){
          if(reuse){
            try{body.credentials=await unlock(active,extra.unlock.value)}
            catch{return warn(L('Kunci pembuka tidak sesuai.','Incorrect unlock phrase.'))}
            finally{extra.unlock.value=''}
          }else body.credentials=credentials();
        }
        body.recipient=server?extra.recipient.value.trim():sender;
      }
      const response=await fetch('/api/smtp-test',{method:'POST',headers,body:JSON.stringify(body),
        signal:AbortSignal.timeout(22000),redirect:'error',cache:'no-store'});
      const {code}=await response.json();
      report(!response.ok&&['accepted','connected'].includes(code)?'failed':code||'failed');
    }catch{report('offline')}
    finally{work('')}
  }
  function field(key,label,props={}){
    return h('label',{key},label,h('input',{name:key,value:fields[key],required:key!=='replyTo',
      onChange:e=>change(key,e.target.value),...props}));
  }
  const secretField=(name,title,props={})=>h('label',null,title,h('input',{type:'password',required:true,name,autoComplete:'new-password',...props}));
  return h('div',{className:'smtp-layout'},
    h(Panel,null,h('form',{ref:form,className:'account-form',autoComplete:'off',onSubmit:save},
      h('div',{className:'row'},h('h2',null,L('Pengaturan SMTP','SMTP settings')),
        h('button',{type:'button',className:'enable-smtp','aria-pressed':profile.enabled,onClick:()=>change('enabled',!profile.enabled)},
          icon(profile.enabled?'toggle-right':'toggle-left'),profile.enabled?L('Aktif','Enabled'):L('Nonaktif','Disabled'))),
      h('div',{className:'provider-grid'},Object.entries(providers).map(([id,value])=>
        h('button',{type:'button',key:id,disabled:!!busy,'aria-pressed':id===provider,onClick:()=>{
          if(id===provider)return;
          set({...fields,provider:id,host:value.host,port:587,auth:undefined});changeKey(false);clear();
        }},h('b',null,id==='custom'?icon('settings'):h('img',{src:logos[id],alt:'',width:23,height:23})),
          id==='custom'?L('Lainnya','Custom'):value.name))),
      h('div',{className:'account-fields'},
        field('host','Host SMTP',{readOnly:!!config.host,placeholder:'smtp.example.com'}),
        field('port','Port · '+profile.security,{type:'number',min:1,max:65535,step:1}),
        field('name',L('Nama pengirim','Sender name'),{maxLength:100}),
        field('sender',L('Email pengirim','Sender email'),{type:'email',placeholder:'admin@example.org'}),
        field('replyTo',L('Balas ke (opsional)','Reply to (optional)'),{type:'email'}),
        h('div',{className:'smtp-ports'},L('Port yang didukung','Supported ports'),h('strong',null,config.ports.join(' · '),provider==='custom'?' · SMTP_PORT':''))),
      h('div',{className:'section-line'},h('h2',null,L('Autentikasi pengirim','Sender authentication'))),
      h('div',{className:'permission-tabs'},methods.map(id=>h('button',{key:id,type:'button',disabled:!!busy,
        'aria-pressed':auth===id,onClick:()=>{change('auth',id);changeKey(false)}},id==='server'?'Vercel':id==='oauth2'?'OAuth2':password))),
      server?h('p',null,L('Gunakan kredensial yang diatur di Vercel.','Use credentials configured on Vercel.')):
        h(De.Fragment,null,matches&&h('div',{className:'row'},h(StatusChip,{c:'success'},L('Kunci tersimpan','Key saved')),
          h('button',{type:'button',className:'link-button',onClick:()=>changeKey(!replace)},replace?L('Pakai kunci tersimpan','Use saved key'):L('Ganti kunci','Replace key'))),
          !reuse&&h('div',{key:provider+auth,className:'account-fields'},
            h('label',null,provider==='postmark'?'Access Key':L('Pengguna SMTP','SMTP username'),
              h('input',{name:'user',type:provider==='postmark'?'password':'text',required:true,autoComplete:'off',
                ...(['google','microsoft','sendgrid'].includes(provider)?{readOnly:true,value:provider==='sendgrid'?'apikey':sender}:{})})),
            secretField('secret',auth==='oauth2'?'Access Token':password),
            secretField('passphrase',L('Kunci pembuka lokal','Local unlock phrase'),{minLength:12,placeholder:L('Minimal 12 karakter','At least 12 characters')}),
            h('small',null,L('Buat kunci terpisah untuk membuka kredensial saat uji kirim. Gunakan data demo.','Use a separate phrase to unlock credentials for tests. Use demo data.')))),
      h('div',{className:'smtp-note'},icon('lock'),provider==='custom'?L('Host dan port khusus harus diizinkan di Vercel.','Custom host and port must be allowed in Vercel.'):
        L('Simulasi database lokal. Kredensial terenkripsi di browser ini. Pengaturan server tidak berubah.','Browser database simulation. Credentials are encrypted locally. Server settings stay unchanged.')),
      h('div',{className:'actions'},h(ActionButton,{type:'submit',i:'device-floppy',disabled:!!busy},saved?L('Ganti konfigurasi','Replace configuration'):L('Simpan SMTP','Save SMTP')),
        h(ActionButton,{type:'button',c:'secondary',v:'tonal',disabled:!!busy,on:()=>reset(active)},L('Atur ulang','Reset'))))),
    h('div',{className:'account-view'},
      h(Panel,null,h('div',{className:'stack'},h('div',{className:'row'},h('h2',null,L('SMTP saat ini','Current SMTP')),
        h(StatusChip,{c:saved?.enabled?'success':'secondary'},saved?.enabled?L('Aktif','Active'):L('Nonaktif','Disabled'))),
        saved?h('div',{className:'smtp-current'},h('strong',null,saved.host),h('p',null,saved.sender),
          h('small',null,saved.port,' · ',saved.security,' · ',saved.auth),h('small',null,new Date(active.changed).toLocaleString(state.english?'en':'id'))):
          h('p',null,L('Belum ada konfigurasi baru.','No configuration saved yet.')))),
      h(Panel,null,h('form',{ref:testForm,className:'account-form smtp-test',autoComplete:'off',onSubmit:e=>test('send',e)},
        h('h2',null,L('Kirim email uji','Send test email')),
        h('small',null,host,' · ',fields.port,' · ',profile.security),
        h('div',{className:'account-fields',key:[provider,auth,reuse].join('-')},
          (server||provider==='custom')&&secretField('token','SMTP_TEST_TOKEN'),
          reuse&&secretField('unlock',L('Kunci pembuka lokal','Local unlock phrase')),
          h('label',null,L('Penerima uji','Test recipient'),h('input',{type:'email',name:'recipient',
            ...(server?{placeholder:'SMTP_TEST_TO'}:{value:sender,readOnly:true})}))),
        h('div',{className:'smtp-note'},icon('mail'),server?'SMTP_TEST_TO · Vercel':
          L('Kirim email sungguhan ke alamat pengirim menggunakan isian di sebelah.','Send real email to the sender using the current form.')),
        h(ActionButton,{type:'submit',i:'send',disabled:!!busy},busy==='send'?L('Mengirim…','Sending…'):L('Kirim email uji','Send test email')),
        h(ActionButton,{type:'button',v:'tonal',i:'refresh',disabled:!!busy,on:()=>test('verify')},L('Uji koneksi','Test connection')),
        error&&h('p',{role:'alert'},error),
        result&&h('div',{role:'status',className:'test-status '+result},message(result))))));
}
