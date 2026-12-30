import { De } from '../../vendor/runtime.js';
import { vxH as h } from './dashboard.js';
import { DynamicForm } from './form.js';
import { ActionButton,IconTile } from './ui.js';
import { facts } from './participant-dialog.js';
import { allowed } from '../core/access.js';
import { state } from '../core/state.js';
import { changes,logAction } from '../core/actions.js';
import { validQuantity,adjust,transfer } from '../core/inventory.js';
import { readImage } from '../data/demo.js';
import { langEO as L } from '../i18n/language.js';
import { editRecord } from '../pages/records.js';

export const productImage=item=>item.image?h('img',{className:'product-thumb',src:item.image,alt:''}):
  h(IconTile,{i:item.kind==='Digital'?'device-mobile':'package',c:item.kind==='Digital'?'info':'primary'});
export function detailItem(place,item){
  const history=(place.moves||place.log).filter(row=>row[1]===item.name).slice(0,5);
  state.openDialog(item.name,h('div',{className:'stack'},
    h('div',{className:'roster-ident'},productImage(item),h('div',null,h('h2',null,item.qty+' '+item.unit),h('small',null,place.name))),
    facts([['SKU',item.sku],[L('Kategori','Category'),item.category],[L('Jenis','Type'),item.kind||L('Fisik','Physical')],
      [L('Batas stok','Low threshold'),item.limit??10],[L('Catatan','Notes'),item.notes]]),
    h('h3',null,L('Mutasi terbaru','Recent movements')),
    history.length?history.map(([type,,diff,note],i)=>h('div',{className:'row',key:i},type,h('small',null,note),
      h('strong',{className:diff>0?'positive':'negative'},diff>0?'+'+diff:diff))):h('p',null,L('Belum ada mutasi.','No movements yet.'))));
}
function ProductForm({place,item}){
  const [image,set]=De.useState(item?.image||'');
  const [busy,wait]=De.useState(false);
  const defs=[['name',L('Nama barang','Product name')],['sku','SKU'],['category',L('Kategori','Category')],
    ['kind',L('Jenis','Type'),['Physical','Digital']],['unit',L('Satuan','Unit')],['limit',L('Batas stok rendah','Low stock threshold'),'number'],
    ...(!item?[['qty',L('Stok awal','Initial stock'),'number']]:[]),['notes',L('Catatan','Notes'),'textarea',true]];
  async function upload(e){
    const file=e.target.files[0];
    if(!file)return;
    if(!/^image\/(png|jpeg|webp)$/.test(file.type)||file.size>1048576)return state.notify('PNG, JPG, WebP · 1 MB');
    wait(true);
    try{set(await readImage(file))}finally{wait(false)}
  }
  function save(row){
    if(!allowed(item?'edit':'create')||busy)return L('Periksa isian.','Check the form.');
    for(const key of ['name','sku','unit','category'])row[key]=row[key].trim();
    row.sku=row.sku.toUpperCase();
    if(!row.name||!row.sku||!row.unit||!row.category||!validQuantity(row.limit)||!validQuantity(row.qty))
      return L('Gunakan nilai stok bulat dan isian lengkap.','Use whole quantities and fill all fields.');
    if(place.stock.some(x=>x!==item&&(x.name.toLowerCase()===row.name.toLowerCase()||x.sku.toUpperCase()===row.sku)))
      return L('SKU atau nama sudah ada.','Duplicate SKU or name.');
    const log=place.moves||place.log;
    const detail=changes(item||{},row,defs);
    if(item){
      for(const entry of log)if(entry[1]===item.name)entry[1]=row.name;
      for(const game of place.games||[])if(game.prize===item.name)game.prize=row.name;
      for(const gift of place.gifts||[])if(gift.item===item.name)gift.item=row.name;
      Object.assign(item,row,{image});
    }else{
      place.stock.push({...row,image,peak:row.qty});
      log.unshift(['Stok awal',row.name,row.qty,state.userName,Date.now()]);
    }
    state.closeDialog();logAction(L('Barang disimpan','Item saved')+' · '+row.name,{detail});
  }
  return h('div',{className:'product-form'},h('div',{className:'roster-ident'},productImage({image}),
    h(ActionButton,{component:'label',v:'tonal',i:'photo',disabled:busy},L('Pilih gambar','Choose image'),
      h('input',{type:'file',hidden:true,onChange:upload,accept:'image/png,image/jpeg,image/webp'})),
    image&&h(ActionButton,{v:'text',c:'error',on:()=>set('')},L('Hapus foto','Clear image'))),
    h(DynamicForm,{defs,initial:{unit:'pcs',kind:'Physical',category:'Merchandise',limit:10,qty:0,...item},on:save,cancel:state.closeDialog}));
}
export function editItem(place,item){
  state.openDialog(item?L('Edit barang','Edit item'):L('Tambah barang','Add item'),h(ProductForm,{place,item}),'sm');
}
export function correct(place,item){
  editRecord(L('Sesuaikan stok','Adjust stock')+' · '+item.name,
    [['type',L('Jenis','Type'),['Restock','Correction','PhysicalCount']],['qty',L('Jumlah masuk atau stok akhir','Incoming or final stock'),'number'],['reason',L('Alasan','Reason')]],
    {type:'Restock'},row=>{
      const previous=item.qty;
      if(!allowed('edit')||!adjust(item,place.moves||place.log,row.type,row.qty,row.reason))
        return L('Periksa alasan dan perubahan jumlah.','Check reason and amount.');
      return {detail:row.type+' · '+previous+' → '+item.qty+' · '+row.reason};
    });
}
export function allocate(event,place,item){
  const choices=[event,...event.booths].filter(x=>x!==place);
  if(!choices.length)return state.notify(L('Buat stan terlebih dahulu.','Create a booth first.'));
  editRecord(L('Pindahkan stok','Transfer inventory')+' · '+item.name,
    [['booth',L('Tujuan','Destination'),choices.map((x,id)=>({id,name:x===event?L('Gudang acara','Event warehouse'):x.name}))],
      ['qty',L('Jumlah tersedia ','Available ')+item.qty,'number']],{booth:0,qty:1},row=>{
      const target=choices[row.booth];
      if(!allowed('process','allocate')||!transfer(event,place,target,item,row.qty))return L('Periksa jumlah, SKU, dan satuan tujuan.','Check amount and destination SKU and unit.');
      return {detail:place.name+' → '+target.name+' · '+row.qty+' '+item.unit};
    });
}
