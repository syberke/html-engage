// Preview-only accounts. Browser storage is not a server authentication boundary.
import { state } from './state.js';
import { operator, setPreview } from './access.js';

const keyFor = user => JSON.stringify([user.email,user.role]);
export function localAccount(user=operator()) {
  const records = state.data.localAccounts ??= {};
  return records[keyFor(user)] ??= {devices:[]};
}

export function moveLocalAccount(user, email) {
  if (email===user.email) return;
  const entry=localAccount(user);
  delete state.data.localAccounts[keyFor(user)];
  state.data.localAccounts[keyFor({...user,email})]=entry;
}

async function derive(password,salt) {
  const key=await crypto.subtle.importKey('raw',new TextEncoder().encode(password),'PBKDF2',false,['deriveBits']);
  const bits=await crypto.subtle.deriveBits({name:'PBKDF2',salt:new Uint8Array(salt),
    iterations:600000,hash:'SHA-256'},key,256);
  return Array.from(new Uint8Array(bits));
}

export async function verifyPassword(user,password) {
  const saved=localAccount(user).credential;
  if (!saved) return user===state.data.users[0] && password==='admin';
  const actual=await derive(password,saved.salt);
  return actual.every((byte,index)=>byte===saved.hash[index]);
}

export function rememberOwner(user) {
  if(user!==state.data.users[0] || !localAccount(user).credential)return;
  try {sessionStorage.setItem('engage-owner-session',String(localAccount(user).credential.changed))} catch {}
}

export async function updatePassword(user,password) {
  const salt=Array.from(crypto.getRandomValues(new Uint8Array(16)));
  localAccount(user).credential={salt,hash:await derive(password,salt),changed:Date.now()};
}

export function recordDevice(user=operator()) {
  const entry=localAccount(user);
  const ua=navigator.userAgent;
  const browser=/Edg\//.test(ua)?'Edge':/Firefox|FxiOS/.test(ua)?'Firefox':/Chrome|CriOS/.test(ua)?'Chrome':/Safari/.test(ua)?'Safari':'Browser';
  const os=/Android/.test(ua)?'Android':/iPhone|iPad/.test(ua)?'iOS':/Win/.test(ua)?'Windows':/Mac/.test(ua)?'macOS':/Linux/.test(ua)?'Linux':'—';
  const device={browser,os,mobile:/Mobi|iPad/.test(ua),time:Date.now()};
  entry.devices=[device,...entry.devices.filter(d=>d.browser!==browser || d.os!==os)].slice(0,10);
  return device;
}

export function removeLocalAccount(user) {
  const data=state.data;
  const keep=p=>p.email!==user.email || p.role!==user.role;
  const owner=user===data.users[0];
  data.users=data.users.filter(keep);
  for(const event of data.events) event.staff=event.staff.filter(keep);
  delete data.localAccounts[keyFor(user)];
  if(owner){
    // A fresh demo owner keeps the event workspace accessible without reusing the deleted profile.
    data.users.unshift({role:'Super Admin',name:'Admin Demo',email:'demo-'+crypto.randomUUID().slice(0,8)+'@ptc.demo'});
    for(const k of ['mute','readNotes','hiddenNotes','seenNotes','password']) delete data[k];
  }
  setPreview(null,true);
  state.loginMode='login';
}
