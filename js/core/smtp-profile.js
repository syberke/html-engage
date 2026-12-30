// Demo storage. The passphrase and unsealed credentials never enter the event snapshot.
const bytes=text=>new TextEncoder().encode(text);
const random=size=>crypto.getRandomValues(new Uint8Array(size));
const context=profile=>bytes(JSON.stringify([profile.provider,profile.host,profile.port,profile.sender,profile.auth]));

async function keyFor(pass,salt){
  const material=await crypto.subtle.importKey('raw',bytes(pass),'PBKDF2',false,['deriveKey']);
  return crypto.subtle.deriveKey({name:'PBKDF2',hash:'SHA-256',iterations:600000,salt},material,
    {name:'AES-GCM',length:256},false,['encrypt','decrypt']);
}
export async function seal(profile,credentials,pass){
  const salt=random(16),iv=random(12);
  const key=await keyFor(pass,salt);
  const ciphertext=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:context(profile)},key,bytes(JSON.stringify(credentials)));
  return {salt,iv,ciphertext};
}
export async function unlock({profile,box},pass){
  const key=await keyFor(pass,box.salt);
  const plain=await crypto.subtle.decrypt({name:'AES-GCM',iv:box.iv,additionalData:context(profile)},key,box.ciphertext);
  return JSON.parse(new TextDecoder().decode(plain));
}
export function activeSMTP(db,next){
  return new Promise((resolve,reject)=>{
    const tx=db.transaction('preview',next?'readwrite':'readonly');
    const store=tx.objectStore('preview');
    const request=next?store.put(next,'smtp-active'):store.get('smtp-active');
    tx.oncomplete=()=>resolve(next||request.result);
    tx.onabort=()=>reject(tx.error);
  });
}
