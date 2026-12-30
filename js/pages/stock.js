import {compare} from '../components/insights.js';
import { editRecord } from './records.js';
import { adjust,validQuantity } from '../core/inventory.js';
import { De } from '../../vendor/runtime.js';
import { allowed } from '../core/access.js';
import { vxH as h,vxProgress } from '../components/dashboard.js';
import { ActionButton,Panel,StatusChip,IconButton } from '../components/ui.js';
import { BoothSelector } from '../components/booth-selector.js';
import { DataTable } from '../components/table.js';
import { Summary,Filters } from '../components/list-tools.js';
import { AccountTabs } from '../components/account-tabs.js';
import { PageHeader } from '../components/page-header.js';
import { productImage,detailItem,editItem,correct,allocate } from '../components/stock-dialog.js';
import { currentEvent,currentBooth,state } from '../core/state.js';
import { inventoryStatus } from '../core/inventory.js';
import { isBoothPage } from '../core/menu.js';
import { formatNumber,sumBy } from '../core/format.js';
import { langEO as L,localEO } from '../i18n/language.js';

export function Stock(){
  const [cards,view]=De.useState(false);
  const event=currentEvent(),booth=isBoothPage(),page=state.page;
  const [location,choose]=De.useState(''),[category,filter]=De.useState(''),[status,set]=De.useState(''),[type,pick]=De.useState('');
  const [tab,change]=De.useState(page==='history'?'log':page==='evaluation'?'summary':'inventory');
  const place=booth?currentBooth():location?event.booths[+location]:event;
  const items=place.stock,log=place.moves||place.log;
  const count=value=>items.filter(x=>inventoryStatus(x)===value).length;
  const n=items.length,qty=sumBy(items,'qty');
  const booths=place===event?event.booths:[place];
  const distributed=sumBy(booths.flatMap(b=>b.gifts.filter(g=>!g.state||g.state==='delivered')),'qty');
  const allocated=place===event?sumBy(booths.flatMap(b=>b.stock),'qty'):0;
  const active=items.filter(item=>(!category||category===item.category)&&(!status||status===inventoryStatus(item))&&(!type||(item.kind||'Physical')===type));
  const levels={ok:['success',L('Tersedia','In stock')],low:['warning',L('Menipis','Low')],empty:['error',L('Habis','Empty')]};
  const tabs=[['inventory','package',L('Persediaan','Inventory')],['log','history',L('Riwayat stok','Stock history')],
    ...(!booth&&allowed('view','evaluation')?[['summary','chart-bar',L('Evaluasi stan','Booth evaluation')]]:[])];
  const fields=[...(!booth&&['allocate','evaluation'].includes(page)?[[L('Gudang acara','Event warehouse'),location,v=>{choose(v);filter('')},event.booths.map((b,i)=>[String(i),b.name])]]:[]),
    [L('Semua kategori','All categories'),category,filter,[...new Set(items.map(p=>p.category).filter(Boolean))]],
    [L('Semua jenis','All types'),type,pick,[['Physical',L('Fisik','Physical')],'Digital']],
    [L('Semua status','All statuses'),status,set,Object.entries(levels).map(([id,[,title]])=>[id,title])]];
  function restock(selected,clear){
    if(!allowed('edit'))return;
    function form(){
      editRecord(L('Isi ulang stok','Restock items')+' · '+selected.length,
        [['qty',L('Jumlah per barang','Units per item'),'number'],['reason',L('Alasan','Reason')]],{qty:1},row=>{
          if(!allowed('edit')||!row.reason.trim()||!validQuantity(row.qty)||!row.qty||
            !selected.every(({record})=>items.includes(record)&&validQuantity(record.qty+row.qty)))
            return L('Periksa jumlah dan alasan.','Check amount and reason.');
          for(const {record} of selected)adjust(record,log,'Restock',row.qty,row.reason);
          clear();
          return {detail:selected.map(r=>r.record.sku).join(', ')+' · +'+row.qty+' · '+row.reason};
        });
    }
    return h(ActionButton,{i:'package',on:form},L('Isi ulang stok','Restock items'));
  }
  const product=item=>{
    const level=inventoryStatus(item),[color,label]=levels[level];
    const peak=Math.max(item.peak||0,item.qty,(item.limit??10)*2,1);
    return {record:item,key:item.sku,raw:[item.name+' · '+item.sku,item.category||'—',item.kind||'Physical',item.qty+' '+item.unit,label,''],
      ui:[h('button',{className:'user-cell',onClick:()=>detailItem(place,item)},productImage(item),h('span',null,h('strong',null,item.name),h('small',null,item.sku))),
        item.category||'—',item.kind==='Digital'?'Digital':L('Fisik','Physical'),
        h('div',{className:'product-level'},formatNumber(item.qty),' ',item.unit,vxProgress(item.qty*100/peak,level==='ok'?'#28c76f':'#ff9f43')),
        h(StatusChip,{c:color},label),
        h('div',{className:'row-tools'},!booth&&allowed('process','allocate')&&h(IconButton,{n:'arrows-exchange',disabled:!item.qty,
          t:L('Alokasi atau transfer','Allocate or transfer'),on:()=>allocate(event,place,item)}),
          h(IconButton,{n:'eye',t:L('Detail','Details'),on:()=>detailItem(place,item)}),
          allowed('edit')&&h(De.Fragment,null,
            h(IconButton,{n:'adjustments',t:L('Sesuaikan stok','Adjust stock'),on:()=>correct(place,item)})))]};
  };
  const history=log.map(([action,name,change,note,date])=>{
    const raw=[localEO(action),name,change,note,date?new Date(date).toLocaleString(state.english?'en':'id'):'—'];
    return {raw,ui:[raw[0],name,h('b',{className:change<0?'negative':'positive'},change>0?'+'+change:change),note,raw[4]]};
  });
  return h('div',{className:'directory inventory'},h(PageHeader,null,booth&&h(BoothSelector),
    allowed('create')&&h(ActionButton,{i:'plus',on:()=>editItem(place)},L('Tambah barang','Add item'))),
    h(Summary,{variant:location,rows:[
      [L('Jumlah unit','Total units'),qty,qty+distributed+allocated,L('bagian dari stok & pengiriman','share of stock and deliveries'),'package'],
      [L('Stok aman','Healthy stock'),count('ok'),n,L('dari jenis barang','of products'),'circle-check'],
      [L('Menipis','Low stock'),count('low'),n,L('perlu diisi ulang','need restocking'),'alert-triangle',3],
      [L('Stok habis','Out of stock'),count('empty'),n,L('dari jenis barang','of products'),'box-off',4]]}),
    page!=='history'&&h(AccountTabs,{items:tabs,current:tab,select:change}),
    h(Panel,{flat:true},tab==='inventory'?h(De.Fragment,null,h(Filters,{fields,reset:()=>fields.forEach(([, ,set])=>set(''))}),
      h(DataTable,{key:'products',bulk:(chosen,clear)=>h(De.Fragment,null,restock(chosen,clear),
        compare(L('Unit per barang','Units by item'),rows=>rows.map(({record:x})=>[x.name,x.qty]))(chosen)),toolbar:h('div',{className:'view-switch'},['list','layout-grid'].map((n,i)=>h(IconButton,{key:n,n,t:i?L('Kartu','Cards'):L('Daftar','List'),'aria-pressed':cards===!!i,on:()=>view(!!i)}))),
        card:cards?row=>h(Panel,{cls:'merch-card'},row.ui[0],h('p',null,row.ui[1],' · ',row.ui[2]),row.ui[3],h('div',{className:'row'},row.ui[4],row.ui[5])):null,rows:active.map(product),extraSearch:[location,category,type,status],title:L('Barang','Inventory'),
        heads:[L('Produk','Product'),L('Kategori','Category'),L('Jenis','Type'),L('Stok','Stock'),'Status','Aksi']})):
      tab==='log'?h(De.Fragment,null,h('h2',{className:'pad'},L('Mutasi','Movements'),' · ',place.name),
        h(DataTable,{key:'log'+location,rows:history,bulk:compare(L('Arus stok','Stock flow'),rows=>[
          [L('Masuk','Incoming'),rows.reduce((n,x)=>n+Math.max(0,x.raw[2]),0)],
          [L('Keluar','Outgoing'),rows.reduce((n,x)=>n-Math.min(0,x.raw[2]),0)]]),title:L('Mutasi','Movements'),heads:[L('Mutasi','Action'),L('Barang','Product'),L('Perubahan','Change'),L('Keterangan','Note'),L('Waktu','Time')]})):
      h(DataTable,{key:'evaluation',bulk:compare(L('Sisa per stan','Units by booth'),rows=>rows.map(x=>[x.raw[0],x.raw[2]])),title:L('Evaluasi stok','Inventory report'),heads:['Booth',L('Produk','Products'),L('Unit tersisa','Units left'),L('Diserahkan','Delivered'),L('Menipis / habis','Low / empty')],
        rows:event.booths.map(b=>{
          const raw=[b.name,b.stock.length,sumBy(b.stock,'qty'),sumBy(b.gifts.filter(g=>!g.state||g.state==='delivered'),'qty'),b.stock.filter(i=>inventoryStatus(i)!=='ok').length];
          return {raw,ui:[h('b',null,b.name),...raw.slice(1,4),h(StatusChip,{c:raw[4]?'warning':'success'},raw[4])]};
        })})));
}
