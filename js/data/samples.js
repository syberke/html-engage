import {createBooth,createQuiz} from './demo.js';

const first='Nara Ardi Bella Citra Damar Elena Farhan Galih Hani Iqbal Jihan Kevin Laras Miko Nina Oscar Putri Qori Rafi Shinta Tio Utami Vino Wulan Yusuf Zahra'.split(' ');
const last='Wijaya Utama Kurniawan Iskandar Ramadhan Kusuma Prasetyo Santoso Lesmana Hasan Gunawan Saputra'.split(' ');
const cities=['Jakarta','Surabaya','Bandung','Semarang','Medan','Makassar','Denpasar','Yogyakarta'];
const name=i=>first[i%first.length]+' '+last[(i+Math.floor(i/first.length))%last.length];
const many=(n,fn)=>Array.from({length:n},(_,i)=>fn(i));
const timestamp=Date.parse('2026-12-28T15:00:00+07:00');
const roles=[
  ['Tim Gerbang',['Attendance','Participants']],['Logistik',['Merchandise','Reports']],
  ['Pemandu Permainan',['Booths','Virtual Queue']],['Tim Konten',['Agenda','Microsite']],
  ['Operator Kuis',['Quiz']],['Analis Acara',['Reports']],['Tim Hadiah',['Prize Draw','Merchandise']]
];
const products=['Botol sport','Payung lipat','Stiker hologram','Pin enamel','Gelang festival','Voucher kopi','E-book acara','Tas serut','Kipas mini','Buku catatan','Kaos komunitas','Tiket kelas'];
const questions=[
  ['Apa yang dipindai di pintu masuk?','QR tiket','KTP','Voucher','Nomor kursi'],
  ['Di mana peserta melihat urutan bermain?','Antrean virtual','Email sponsor','Peta','Galeri'],
  ['Apa yang menunjukkan jumlah tempat tersedia?','Sisa kuota','Harga','Durasi','Rating'],
  ['Apa yang diperlukan sebelum mengambil foto peserta?','Persetujuan','Poin','Nomor kursi','Undian'],
  ['Di mana jadwal sesi tercantum?','Agenda','Profil','Invoice','Voucher'],
  ['Apa bukti tagihan untuk paket berbayar?','Invoice','Peta','Papan skor','Sertifikat'],
  ['Di mana hasil kuis bisa dibandingkan?','Papan peringkat','Nomor antrean','Katalog','Peta'],
  ['Apa nama platform acara ini?','PTC Engage','PTC Race','PTC Cafe','PTC Store'],
  ['Apa yang dicatat saat peserta meninggalkan lokasi?','Check-out','Registrasi','Pembayaran','Undian']
];
function quiz(title){
  const q=createQuiz();
  q.name=title;
  q.description='Tantangan pengetahuan acara dan pengalaman peserta.';
  q.questions=questions.map(([questionText,...answers],i)=>{
    const correctAnswerIndex=i%4;
    const rotated=answers.slice(4-correctAnswerIndex).concat(answers.slice(0,4-correctAnswerIndex));
    const [answerA,answerB,answerC,answerD]=rotated;
    return {key:crypto.randomUUID(),questionText,answerA,answerB,answerC,answerD,correctAnswerIndex,shortExplanation:answers[0]};
  });
  return q;
}
function scores(people,q){
  return people.slice(0,24).map((p,i)=>({name:p.name,total:q.questions.length,
    score:Math.max(0,q.questions.length-i%6),date:timestamp-i*300000}));
}
function stock(place,log){
  products.forEach((title,i)=>{
    if(place.stock.some(x=>x.name===title))return;
    const digital=[5,6,11].includes(i),qty=[92,45,6,180,0,27,54,12,8,74,37,15][i];
    place.stock.push({name:title,sku:'DEMO-'+(i+1),category:digital?'Voucher & digital':i%2?'Aksesori':'Merchandise',
      kind:digital?'Digital':'Physical',unit:digital?'kode':'pcs',qty,limit:10,peak:qty+10,notes:'Persediaan acara · '+place.name});
    log.push(['Restock',title,qty+10,'Pengiriman awal',timestamp-(i+24)*3600000]);
    log.unshift(['Correction',title,-10,'Pemeriksaan fisik dan distribusi',timestamp-i*3600000]);
  });
}
function boothData(b,e,k){
  stock(b,b.log);
  b.location ||= 'Zona '+String.fromCharCode(65+k)+' · '+e.location;
  if(!b.games.length)return;
  const people=e.people.filter(p=>/^peserta\.\d+\.\d+@example\.org$/.test(p.email)).slice(k,k+24);
  const previous=b.queue.length;
  const statuses=['Menunggu','Dipanggil','Bermain','Menunggu'];
  people.forEach((p,i)=>{
    const game=i%b.games.length;
    const status=i<4&&previous+i<b.capacity?statuses[i]:'Selesai';
    const row={name:p.name,email:p.email,phone:p.phone,game,num:b.queue.filter(x=>x.game===game).length+1,
      code:'BQ-'+(k+1)+'-'+(previous+i+1),status};
    if(status==='Bermain')row.start=Date.now();
    if(status==='Selesai'){
      Object.assign(row,{score:70+i,rating:3+i%3,review:['Petugas ramah dan alur permainan mudah diikuti dari awal sampai akhir.','Permainan seru, semoga jumlah sesi ditambah untuk acara berikutnya.','Waktu tunggu sesuai perkiraan dan hadiah bisa langsung diambil.'][game%3]});
      if(i<19){
        const item=b.stock.find(x=>x.name==='Botol sport');
        const state=i%5===0?'cancelled':i%4===0?'awarded':'delivered';
        b.gifts.push({idx:b.queue.length,name:p.name,game:b.games[game].name,item:item.name,qty:1,state,reason:'Hadiah tantangan stan'});
        row.sent=true;
        if(state!=='cancelled'&&item.qty>0){
          item.qty--;b.log.unshift([state==='awarded'?'Reservasi':'Penyerahan',item.name,-1,p.name,timestamp-(24-i)*60000]);
        }
      }
    }
    b.queue.push(row);
  });
  b.quiz??=quiz('Kuis · '+b.name);
  if(!b.scores?.length)b.scores=scores(people,b.quiz);
}
function populate(e,original){
  const idx=e.id;
  const pristine=original&&JSON.stringify(e.packages)===JSON.stringify(original.packages)&&
    e.count===original.count&&e.capacity===original.capacity&&e.packages.length===2&&
    e.packages[0].quota===Math.floor(e.capacity*.9)&&e.packages[1].quota===e.capacity-e.packages[0].quota&&
    !e.people.some(p=>p.new||p.paid)&&e.packages[0].price===0&&e.packages[1].price===350000;
  if(pristine){
    if(!e.count&&e.status==='Draft')e.count=Math.floor(e.capacity*.25);
    const titles=['General Admission','VIP Pass','Early Bird','Community','Student','Premium','Media','Partner'];
    let available=e.capacity,remaining=e.count;
    e.packages=titles.map((title,i)=>{
      const part=[.47,.13,.1,.09,.08,.06,.04,.03][i];
      const quota=i===7?available:Math.floor(e.capacity*part);
      const used=i===7?remaining:Math.min(quota,Math.round(remaining*quota/available));
      available-=quota;remaining-=used;
      return {name:title,quota,used,price:[0,350000,85000,50000,30000,225000,0,0][i],
        benefits:['Akses venue','Tribun utama dan lounge','Harga prajual','Area komunitas','Kelas pengenalan','Kit eksklusif','Akses ruang pers','Jamuan mitra'][i]+' · Tiket digital'};
    });
  }
  const n=Math.min(e.count,96);
  for(let i=e.people.length;i<n;i++){
    const code='PTC-'+(idx+1)+'-'+(1001+i);
    if(e.people.some(p=>p.code===code))continue;
    const pack=e.packages[(i-16+16*e.packages.length)%e.packages.length];
    const status=i<e.out*n/e.count?'Keluar':i<e.att*n/e.count?'Hadir':'Terdaftar';
    const person={name:name(i+idx*7),email:'peserta.'+idx+'.'+i+'@example.org',phone:'081200'+String(idx*1000+i).padStart(6,'0'),
      code,pack:pack.name,paid:pack.price,status,verified:i%9!==0};
    if(status!=='Terdaftar')person.checkedIn=Date.parse(e.startAtUtc)+i*60000;
    if(status==='Keluar')person.checkedOut=person.checkedIn+3600000;
    for(const field of e.cfg.registrationFields)person['field_'+field.key]=field.options?.[0]||cities[i%8];
    e.people.push(person);
  }
  for(const [title,rights] of roles)if(!e.roles.some(r=>r.name===title))e.roles.push({name:title,rights:[...rights]});
  for(const title of ['Creative Studio','Energy Lab','Community Hub','Game Arena','Merchandise Point','Green Corner'])
    if(!e.booths.some(b=>b.name===title))e.booths.push(createBooth(title));
  stock(e,e.moves);
  e.booths.forEach((b,k)=>boothData(b,e,k));
  for(let i=0;i<24;i++){
    const role=i<6?'Admin Event':i<14?'Admin Booth':i===14?'Staff':roles[(i-15)%roles.length][0];
    e.staff.push({name:name(i+120),email:'tim.'+i+'@example.org',role,scope:i>=6&&i<14?e.booths[(i-6)%e.booths.length].name:e.name,
      phone:'08129900'+String(1000+i),organization:'PTC · '+cities[i%8],suspended:i===21});
  }
  if(e.quiz.questions.length===1&&e.quiz.name==='PTC Challenge'&&e.quiz.questions[0].questionText===createQuiz().questions[0].questionText)e.quiz.questions.push(...quiz(e.name).questions);
  if(!e.scores.length)e.scores=scores(e.people,e.quiz);
  if(!e.draws.length)e.draws=e.people.filter(p=>p.status!=='Terdaftar').slice(0,12).map((p,i)=>({
    name:p.name,code:p.code,email:p.email,pack:p.pack,gift:products[i],date:timestamp-i*600000}));
  const topics=['Tur venue','Kenalan komunitas','Sesi inspirasi','Workshop kreatif','Tanya jawab','Tantangan tim','Diskusi panel','Pengumuman hadiah','Penutupan'];
  topics.forEach((title,i)=>{
    e.agenda.push({name:title,time:String(10+Math.floor(i/2)).padStart(2,'0')+(i%2?':30':':00'),location:['Hall A','Main Stage','Studio B'][i%3]});
    e.speakers.push({name:name(44+i),role:['Moderator','Fasilitator','Pembicara'][i%3],bio:'Memimpin sesi '+title+' di '+e.name+'.'});
  });
  e.extra.sessions??=e.agenda.map((a,i)=>({...a,speaker:e.speakers[i%e.speakers.length].name}));
  if(e.kind==='Running'){
    e.extra['race-categories']??=[3,5,10,15,21,42].map(distance=>({name:distance+'K',distance,quota:Math.floor(e.capacity/6)}));
    e.extra['race-pack']??=e.extra['race-categories'].map(r=>({name:r.name,item:'Jersey, BIB, timing chip',location:'Race Village',time:'07:00'}));
  }
  if(!e.micro.sponsor?.elements?.length)e.micro.sponsor={...e.micro.sponsor,elements:['Aruna','Nusantara','Vistara','Ruang Karya'].map((altText,i)=>({
    id:'sponsor-item-demo'+i,type:'image',altText,actionType:'none',style:{borderRadius:8},
    assetUrl:'data:image/svg+xml;charset=utf-8,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="180" height="70"><rect width="180" height="70" rx="9" fill="'+['#5147be','#128463','#00788e','#bd5915'][i]+'"/><text x="90" y="42" font-size="20" font-family="sans-serif" font-weight="bold" fill="white" text-anchor="middle">'+altText+'</text></svg>')
  }))};
  if(!e.versions?.length)e.versions=['Akses peserta','Panduan acara','Informasi utama'].map(headline=>({...structuredClone(e.micro),headline}));
  if(!e.micro.blocks?.length){
    e.micro.blocks=topics.slice(0,3).map((title,i)=>({id:'demo-block-'+i,title,body:['Temukan lokasi registrasi di gerbang utama.','Temui komunitas di Hall A dan ikuti sesi perkenalan.','Lihat agenda untuk jadwal pembicara dan diskusi.'][i]}));
    e.micro.parts.push(...e.micro.blocks.map(b=>b.id));
  }
}

export function addSamples(data,baseline){
  if(data.sampleVersion)return;
  const originals=baseline.events;
  const templates=originals.filter(e=>data.events[e.id]?.slug===e.slug&&data.events[e.id].name===e.name)
    .map(e=>data.events[e.id]);
  if(!templates.length)return;
  const newPreview=data.logs.length===3&&data.tickets.length===0;
  const titles=['Festival Kuliner Nusantara','Creative Business Expo','Surabaya Tech Summit','Bali Wellness Day','Jakarta Night Run','Yogyakarta Art Week','Medan Startup Forum','Bandung Sound Fest','Semarang Design Fair','Makassar Youth Camp','Lombok Eco Festival','Surabaya Community Day'];
  titles.forEach((title,i)=>{
    const slug=title.toLowerCase().replaceAll(' ','-');
    if(data.events.some(e=>e.slug===slug))return;
    const e=structuredClone(originals[[1,3,4,5,2,1][i%6]]);
    const date=i<5?'2027-0'+(i+1)+'-18':'2026-'+String(i-4).padStart(2,'0')+'-12';
    Object.assign(e,{name:title,slug,id:data.events.length,location:cities[i%8]+' Convention Hall',description:title+' · Temukan program komunitas, kelas interaktif dan hadiah peserta.',
      status:i<5?'Published':'Archived',att:i<5?0:Math.floor(e.count*.8)});
    e.venueAddress=e.location;e.out=e.att;
    e.kind=['Music','Other','Seminar','Other','Running','Other','Seminar','Music','Other','Other','Other','Other'][i];
    e.startAtUtc=date+'T09:00:00+07:00';e.endAtUtc=date+'T18:00:00+07:00';
    e.registrationOpenAtUtc=date.slice(0,8)+'01T08:00:00+07:00';e.registrationCloseAtUtc=date+'T08:00:00+07:00';
    e.people=[];e.booths.forEach(b=>b.queue=[]);
    data.events.push(e);templates.push(e);
  });
  data.activityMeta??={};data.noteTimes??={};data.localAccounts??={};
  for(const e of templates){
    if(!e.packages.length)continue;
    populate(e,originals[e.id]||structuredClone(e));
    const ids=[];
    const actions=['Registrasi peserta','Alokasi stok','Penugasan staf','Pembukaan antrean','Skor kuis','Pembaruan agenda','Penyerahan hadiah','Pembuatan akun','Invoice diterbitkan'];
    actions.forEach((action,i)=>{
      const p=e.people.find(p=>p.paid&&p.email?.startsWith('peserta.'))||e.people[0];
      const staff=e.staff[i%e.staff.length],b=e.booths[i%e.booths.length];
      const id=data.logs.unshift(action+' · '+e.name);
      data.noteTimes[id]=timestamp-(e.id*10+i)*300000;
      data.activityMeta[id]={eventId:e.id,actor:staff.name,sample:true,
        detail:[p?.name,b.name+' · 10 unit',staff.role,b.name,e.scores[0]?.name,e.agenda[0].name,b.gifts[0]?.item,staff.name,p?.pack][i],
        profile:i===7?{name:staff.name,email:staff.email,role:staff.role}:undefined,
        invoice:i===8&&p?.paid?{code:'INV-'+p.code,name:p.name,event:e.name,pack:p.pack,amount:p.paid}:undefined};
      ids.push(id);
    });
    for(const user of e.staff){
      const key=JSON.stringify([user.email,user.role]);
      const a=data.localAccounts[key]??={devices:[]};
      if(!a.notes?.length)a.notes=ids.slice();
    }
    if(e.status==='Published'&&data.tickets.length<8){
      const p=e.people.find(p=>p.status==='Terdaftar'&&/^peserta\.\d+\.\d+@example\.org$/.test(p.email));
      if(p)data.tickets.push({id:e.id,p});
    }
  }
  for(const user of [...data.users,...templates[0].staff]){
    const key=JSON.stringify([user.email,user.role]);
    const a=data.localAccounts[key]??={devices:[]};
    if(!a.devices.length)a.devices=['Windows','Android','macOS','iOS'].map((os,i)=>({
      browser:['Edge','Chrome','Firefox','Safari'][i]+' (Demo)',os,mobile:i%2===1,time:timestamp-(i+1)*86400000}));
  }
  if(data.seenNotes==null&&newPreview)data.seenNotes=data.logs.length-8;
  const owner=data.users[0];
  if(owner.email==='admin@ptc.demo')for(const [k,v] of Object.entries({city:'Jakarta',organization:'PTC Engage',phone:'081200001234',province:'DKI Jakarta',address:'Jl. Contoh No. 12',postcode:'10220'}))owner[k]??=v;
  data.documents??={};
  for(const [key,body] of [['terms',data.policy+' Gunakan satu tiket per peserta. Tunjukkan QR saat masuk dan ikuti arahan petugas.'],['privacy','Data contoh digunakan untuk simulasi tiket dan kehadiran. Pengambilan foto bersifat opsional. Foto dapat dihapus melalui detail peserta.']]){
    data.documents[key]??=many(3,i=>({text:'Dokumen simulasi · '+(3-i)+'\n\n'+body,date:timestamp-i*86400000}));
  }
  data.sampleVersion=1;
}
