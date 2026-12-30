export const inventoryStatus=item=>!item.qty?'empty':item.qty<=(item.limit??10)?'low':'ok';
const compare=str=>str?.trim().toLowerCase();
export function validQuantity(value){return Number.isSafeInteger(value)&&value>=0}
export function adjust(item,log,mode,qty,note){
  const after=mode==='Restock'?item.qty+qty:mode==='Reduce'?item.qty-qty:qty;
  if(!validQuantity(qty)||!validQuantity(after)||!note.trim()||after===item.qty)return false;
  log.unshift([mode,item.name,after-item.qty,note.trim(),Date.now()]);
  item.qty=after;
  item.peak=Math.max(after,item.peak||0);
  return true;
}
export function transfer(event,from,to,item,qty){
  const places=[event,...event.booths];
  if(!places.includes(from)||!places.includes(to)||from===to||!from.stock.includes(item)||
    !validQuantity(qty)||!qty||qty>item.qty)return false;
  // Older demo booths used local SKUs for the same item. A name may match only one compatible row.
  const matches=to.stock.filter(row=>compare(row.name)===compare(item.name)||compare(row.sku)===compare(item.sku));
  const target=matches[0];
  if(matches.length>1||target&&(compare(item.name)!==compare(target.name)||compare(item.unit)!==compare(target.unit)||
    (item.kind||'Physical')!==(target.kind||'Physical')||!validQuantity(qty+target.qty)))return false;
  const label=to===event?'Retur':from===event?'Alokasi':'Transfer';
  const time=Date.now();
  const row=target||{...item,qty:0,peak:0};
  if(!target)to.stock.push(row);
  item.peak=Math.max(item.peak||0,item.qty);
  item.qty-=qty;
  row.qty+=qty;
  row.peak=Math.max(row.peak||0,row.qty);
  (from.moves||from.log).unshift([label,item.name,-qty,to.name,time]);
  (to.moves||to.log).unshift([label,row.name,qty,from.name,time]);
  return true;
}
