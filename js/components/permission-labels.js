import { menuItems } from '../core/menu.js';
import { localEO,langEO as L } from '../i18n/language.js';

export const labels=()=>({view:L('Lihat','View'),create:L('Tambah','Create'),edit:L('Ubah','Edit'),delete:L('Hapus','Delete'),
  export:L('Ekspor','Export'),process:L('Proses','Process'),publish:L('Terbitkan','Publish')});
export const pageLabel=key=>({
  custom:L('Agenda & modul khusus','Agenda & custom modules'),edit:L('Ubah acara','Edit event'),
  bstock:L('Stok stan','Booth stock'),manual:L('Hadiah stan','Booth prizes'),
  mybooth:L('Data peserta stan','Booth participants'),bquiz:L('Kuis stan','Booth quiz'),bsession:L('Sesi kuis stan','Booth quiz session')
})[key] || localEO(menuItems.find(row=>row[0]===key)?.[1] || key);

