import { De } from '../../vendor/runtime.js';
import { vxH as h } from '../components/dashboard.js';
import { Panel, icon } from '../components/ui.js';
import { state } from '../core/state.js';
import { logAction } from '../core/actions.js';
import { langEO as L } from '../i18n/language.js';
import { FormActions } from '../components/account-tabs.js';

export function Smtp() {
  const initial = state.data.smtp || {port:587,security:'STARTTLS'};
  const [fields,set]=De.useState(initial);
  const labels=[['host',L('Server SMTP','SMTP server'),'smtp.example.com'],['port','Port','587'],
    ['sender',L('Email pengirim','Sender email'),'admin@example.com'],['security',L('Enkripsi','Encryption')]];
  function save(e) {
    e.preventDefault();
    state.data.smtp = {...fields,port:Number(fields.port)};
    logAction(L('Pengaturan SMTP disimpan','SMTP settings saved'),{detail:fields.host+' · '+fields.port+' · '+fields.security});
  }
  return h(Panel,null,h('form',{className:'account-form',onSubmit:save},
    h('h2',null,L('Konfigurasi email','Email configuration')),
    h('div',{className:'smtp-note'},icon('info-circle'),L('Simulasi lokal. Pengaturan disimpan di browser dan tidak mengirim email.',
      'Local demo. These settings are stored in your browser and do not send email.')),
    h('div',{className:'account-fields'},labels.map(([key,label,placeholder])=>{
      const props={name:key,value:fields[key] ?? '',required:true,onChange:e=>set({...fields,[key]:e.target.value})};
      return h('label',{key},label,key==='security' ? h('select',props,['STARTTLS','TLS'].map(v=>h('option',{key:v},v))) :
        h('input',{...props,placeholder,type:key==='port'?'number':key==='sender'?'email':'text',min:1,max:65535}));
    })),h(FormActions,{reset:()=>set(state.data.smtp || initial)})));
}
