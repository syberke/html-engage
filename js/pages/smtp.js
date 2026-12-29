import { vxH as h } from '../components/dashboard.js';
import { Panel } from '../components/ui.js';
import { DynamicForm } from '../components/form.js';
import { state } from '../core/state.js';
import { logAction } from '../core/actions.js';
import { langEO as L } from '../i18n/language.js';

export function Smtp() {
  return h(Panel, null, h('div',{className:'stack',style:{maxWidth:540}},
    h('h2',null,'SMTP Email'),
    h('p',null,L('Simulasi lokal. Pengaturan ini tidak mengirim email.', 'Local preview. These settings do not send email.')),
    h(DynamicForm,{ initial:state.data.smtp || {port:587,security:'STARTTLS'},
      defs:[['host','Host'],['port','Port','number'],['security',L('Enkripsi','Encryption'),['STARTTLS','TLS']],
        ['sender',L('Email pengirim','Sender email'),'email']],
      on: fields => {
        if (!Number.isInteger(+fields.port) || fields.port < 1 || fields.port > 65535) return L('Port tidak valid.','Invalid port.');
        state.data.smtp = fields;
        logAction(L('Pengaturan SMTP disimpan','SMTP settings saved'), { detail:fields.host+' · '+fields.port+' · '+fields.security });
      }
    })));
}
