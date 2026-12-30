export function drawPool(event,scope){
  const won=new Set(event.draws.map(w=>w.code));
  return event.people.filter(p=>(scope==='Semua'||p.status==='Hadir')&&!won.has(p.code));
}

export function commitDraw(event,{scope,qty,prize,method,codes,sku},random=Math.random){
  const pool=drawPool(event,scope);
  const item=sku&&event.stock.find(x=>x.sku===sku);
  if(!prize||!Number.isSafeInteger(qty)||qty<1||qty>pool.length||
    (sku&&(!item||item.qty<qty||item.name!==prize)))return;
  let selected;
  if(method==='script'){
    if(codes.length!==qty||new Set(codes).size!==qty)return;
    const index=new Map(pool.map(p=>[p.code,p]));
    selected=codes.map(c=>index.get(c));
    if(selected.some(p=>!p))return;
  }else if(method==='random'){
    selected=Array.from({length:qty},()=>{
      const i=Math.floor(random()*pool.length);
      [pool[i],pool[pool.length-1]]=[pool.at(-1),pool[i]];
      return pool.pop();
    });
  }else return;
  const date=Date.now();
  const winners=selected.map(({name,code,pack})=>({name,code,pack,gift:prize,date,method}));
  if(item){
    item.qty-=qty;
    event.moves.unshift(['Prize Draw',item.name,-qty,winners.map(w=>w.code).join(', '),date]);
  }
  event.draws.unshift(...winners);
  return winners;
}

export function claimGifts(event,list,operator){
  if(!list.length||list.some(p=>p.claimedAt||!event.draws.includes(p)))return false;
  const claimedAt=Date.now();
  for(const p of list)Object.assign(p,{claimedAt,claimedBy:operator});
  return true;
}
