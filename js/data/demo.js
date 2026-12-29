import { DS, Au } from '../../vendor/runtime.js';
import { newId, demoDate } from '../core/format.js';
import { permissions } from '../core/state.js';

const readImage = e => new Promise((t, o) => {
  let r = new FileReader();
  r.onload = () => t(r.result), r.onerror = o, r.readAsDataURL(e);
});

const formValues = e => Object.fromEntries(new FormData(e));

const demoNames = ["Aulia Putri", "Bima Pratama", "Dinda Larasati", "Ahmad Rizky", "Gita Permata", "Yoga Aditya", "Hana Kirana", "Naufal Akbar", "Dimas Saputra", "Fira Lestari", "Sarah Amelia", "Indah Wijaya", "Andre Gunawan", "Rama Setiawan", "Siti Rahma", "Daniel Prakoso"];

function createBooth(e) {
  return {
    name: e,
    capacity: 30,
    stock: [{
      name: "Tumbler",
      qty: 30,
      sku: "TMP-01",
      unit: "pcs"
    }, {
      name: "Tote Bag",
      qty: 45,
      sku: "TBG-02",
      unit: "pcs"
    }],
    games: [{
      name: "Racing Simulator",
      mode: "Poin",
      duration: 5,
      capacity: 4,
      max: 100,
      prize: "Tumbler",
      min: 60
    }, {
      name: "Pit Stop Challenge",
      mode: "Tanpa hadiah",
      duration: 3,
      capacity: 3
    }, {
      name: "Creative Lab",
      mode: "Made to Stock",
      duration: 10,
      capacity: 5
    }],
    queue: [],
    log: [],
    gifts: []
  };
}

const createQuiz = () => ({
  ...DS(),
  enabled: true,
  context: "Pengetahuan umum event",
  name: "PTC Challenge",
  questions: [{
    key: newId(),
    questionText: "Di provinsi mana Sirkuit Mandalika berada?",
    answerA: "Bali",
    answerB: "Nusa Tenggara Barat",
    answerC: "Jawa Timur",
    answerD: "Banten",
    correctAnswerIndex: 1,
    shortExplanation: "Mandalika terletak di Lombok Tengah."
  }]
});

function eventDefaults(e, t = "Other") {
  return {
    id: e,
    kind: t,
    name: "",
    description: "",
    accessMode: "Public",
    status: "Draft",
    capacity: 500,
    count: 0,
    att: 0,
    out: 0,
    people: [],
    cfg: Au(t),
    packages: [{
      name: "General Admission",
      price: 0,
      quota: 500,
      benefits: "E-ticket",
      used: 0
    }],
    speakers: [],
    agenda: [],
    booths: [],
    stock: [],
    moves: [],
    draws: [],
    staff: [],
    roles: [],
    quiz: DS(),
    scores: [],
    extra: {},
    micro: {
      active: true,
      cta: "Daftar sekarang",
      color: "#7367f0",
      left: 0,
      right: 0,
      parts: ["Tentang", "Benefit", "Narasumber", "Agenda", "Informasi", "Lokasi"]
    }
  };
}

function createDemoData() {
  let e = [["Pertamina Grand Prix of Indonesia", "Other", "Mandalika International Circuit", "2026-12-28", 3800, 2960, 1824, 0], ["Jakarta Music Festival", "Music", "Istora Senayan, Jakarta", "2027-01-09", 2500, 1650, 0, 1], ["PTC Fun Run 2027", "Running", "Gelora Bung Karno, Jakarta", "2027-02-21", 3e3, 2218, 0, 2], ["Leadership Summit", "Seminar", "Graha Pertamina, Jakarta", "2026-12-17", 900, 815, 760, 1], ["Energy Innovation Forum", "Seminar", "JCC Senayan, Jakarta", "2027-01-25", 600, 348, 0, 0], ["Community Run", "Running", "Gedung Sate, Bandung", "2026-12-07", 1800, 1630, 1580, 2], ["Digital Skills Workshop", "Workshop", "PTC Learning Center", "2027-03-14", 150, 0, 0, 0], ["Acoustic Night", "Music", "Taman Ismail Marzuki", "2027-01-30", 800, 0, 0, 1], ["Bandung City Run", "Running", "Bandung", "2026-06-30", 1200, 936, 902, 2]].map(([t, o, r, n, i, a, s, l], c) => {
    let p = eventDefaults(c, o);
    return Object.assign(p, {
      name: t,
      slug: t.toLowerCase().replaceAll(" ", "-"),
      location: r,
      venueAddress: r,
      capacity: i,
      count: a,
      att: s,
      pic: l,
      status: c === 8 ? "Archived" : a ? "Published" : "Draft",
      out: n < demoDate ? s : 194 * (c === 0),
      startAtUtc: n + "T09:00:00+07:00",
      endAtUtc: n + "T18:00:00+07:00",
      registrationOpenAtUtc: "2026-04-01T08:00:00+07:00",
      registrationCloseAtUtc: n + "T08:30:00+07:00",
      registrationImageTitle: "Panduan peserta",
      description: ["Rasakan atmosfer balap Mandalika. Ikuti sesi interaktif di booth, tantang temanmu, dan bawa pulang merchandise eksklusif.", "Bertemu komunitas dan menikmati penampilan spesial bersama PTC Engage.", "Berlari bersama komunitas dalam kategori 5K dan 10K."][l],
      benefits: `Tiket digital
Akses venue
Merchandise peserta`,
      agenda: [{
        name: "Registrasi dan pembukaan",
        time: "09:00",
        location: "Main Hall"
      }, {
        name: "Sesi utama",
        time: "10:00",
        location: "Main Stage"
      }],
      speakers: [{
        name: "Raka Pratama",
        role: "Event Director",
        bio: "PTC Engage"
      }],
      booths: [createBooth("Experience Zone"), createBooth("Creative Corner")],
      stock: ["Tumbler", "Tote Bag", "Lanyard", "Topi", "Jersey"].map((u, d) => ({
        name: u,
        sku: "PTC-0" + (d + 1),
        qty: [280, 332, 840, 125, 98][d],
        unit: "pcs",
        category: "Merchandise"
      })),
      staff: [{
        name: "Nadia Putri",
        email: "nadia@example.com",
        role: "Admin Event"
      }, {
        name: "Raka Pratama",
        email: "raka@example.com",
        role: "Staff"
      }],
      roles: [{
        name: "Koordinator",
        rights: ["Participants", "Attendance"]
      }],
      quiz: createQuiz()
    }), p.cfg.enabledModules = [...new Set([...p.cfg.enabledModules, "booths", "quiz", "doorprize", "merchandise", "agenda", "speakers"])], p.packages = [{
      name: "General Admission",
      quota: Math.floor(i * 0.9),
      used: Math.min(a, Math.floor(i * 0.9)),
      price: 0,
      benefits: "Tiket digital dan akses venue"
    }, {
      name: "VIP Pass",
      quota: i - Math.floor(i * 0.9),
      used: Math.max(0, a - Math.floor(i * 0.9)),
      price: 35e4,
      benefits: "Priority lane dan merchandise"
    }], p.people = demoNames.slice(0, Math.min(a, 16)).map((u, d) => ({
      name: u,
      email: u.split(" ")[0].toLowerCase() + "@example.com",
      phone: "08123456" + (1e3 + d),
      code: "PTC-" + (c + 1) + "-" + (1001 + d),
      pack: "General Admission",
      status: d < Math.min(7, s) ? d < Math.min(p.out, 2) ? "Keluar" : "Hadir" : "Terdaftar",
      paid: 0
    })), p.booths[0].queue = p.people.slice(0, 6).map((u, d) => ({
      ...u,
      num: Math.floor(d / 2) + 1,
      game: d % 2,
      status: "Menunggu"
    })), p;
  });
  return {
    events: e,
    accounts: [],
    tickets: [],
    users: [{
      name: "Aditya Pratama",
      email: "admin@ptc.demo",
      role: "Super Admin"
    }, ...e[0].staff],
    roles: ["Super Admin", "Admin Event", "Staff", "Admin Booth"].map((t, o) => ({
      name: t,
      rights: o === 0 ? permissions : o === 1 ? permissions.filter(key => !["Users", "Audit"].includes(key)) : o === 2 ? ["Participants", "Attendance", "Virtual Queue"] : permissions.slice(6, 11)
    })),
    logs: ["Publikasi event Mandalika", "Alokasi stok Tumbler", "Konfigurasi antrean Experience Zone"],
    about: "PTC Engage mempertemukan peserta, komunitas, dan penyelenggara dalam satu pengalaman event.",
    policy: "Data peserta digunakan untuk registrasi, penerbitan tiket, dan pencatatan kehadiran pada simulasi ini."
  };
}

export { eventDefaults, readImage, createDemoData, formValues, createBooth, createQuiz };
