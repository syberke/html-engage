import { previewUsers } from '../core/access.js';
import { rememberOwner, localAccount, verifyPassword, updatePassword, recordDevice } from '../core/local-account.js';
import { saveData } from '../data/storage.js';
import { logAction } from '../core/actions.js';
import { setPreview } from '../core/access.js';
import { Brand, ActionButton } from '../components/ui.js';
import { De, v, Wo } from '../../vendor/runtime.js';
import { InputField } from '../components/input.js';
import { LanguageEO } from '../components/language.js';
import { formValues } from '../data/demo.js';
import { localEO } from '../i18n/language.js';
import { navigate } from '../router.js';
import { pics } from '../data/images.js';
import { state } from '../core/state.js';

function Login() {
  let [e, t] = De.useState(state.loginMode),
    [o, r] = De.useState(null),
    [n, i] = De.useState(""),
    [a, s] = De.useState("");
  function l(T) {
    i(""), t(T);
  }
  function c(T) {
    r(T), s(String(Math.floor(1e5 + Math.random() * 9e5))), l("verify");
  }
  let p = e === "login",
    u = e === "signup",
    d = e === "reset",
    f = e === "forgot",
    h = e === "verify",
    owner = state.data.users[0],
    demo = !localAccount(owner).credential,
    g = [owner,...previewUsers().filter(person=>localAccount(person).credential),...state.data.accounts];
  return v.jsxs("div", {
    className: "auth",
    children: [v.jsx("figure", {
      children: v.jsx("img", {
        src: pics[p ? 4 : u ? 5 : f ? 6 : h ? 7 : 8]
      })
    }), v.jsxs("section", {
      className: "stack",
      children: [(0, v.jsx)(LanguageEO, {}), v.jsx(Brand, {}), v.jsxs("div", {
        children: [v.jsx("h1", {
          children: {
            login: "Selamat datang! \u{1F44B}",
            signup: "Buat akun peserta",
            forgot: "Lupa kata sandi?",
            reset: "Atur ulang kata sandi",
            verify: "Verifikasi email"
          }[e]
        }), v.jsx("p", {
          children: h ? o.email : "Akun simulasi PTC Engage \xB7 Gunakan data fiktif."
        })]
      }), p && demo && v.jsxs("div", {
        className: "tip",
        children: ["Admin demo \xB7 ", g[0].email, " / ", "admin"]
      }), h && v.jsxs("div", {
        className: "tip",
        children: ["Kode kotak masuk demo \xB7 ", v.jsx("b", {
          children: a
        }), " ", v.jsx(ActionButton, {
          v: "text",
          on: () => c(o),
          children: localEO("Kirim ulang")
        })]
      }), v.jsxs("form", {
        className: "stack",
        onSubmit: async T => {
          T.preventDefault();
          let y = formValues(T.target),
            m = g.find(x => x.email === y.email);
          if (p) {
            const admin = m && !state.data.accounts.includes(m);
            if (!m || (admin ? !await verifyPassword(m,y.pass) : m.pass !== y.pass)) return i("Email atau kata sandi salah.");
            admin ? (setPreview(m===owner?null:m), rememberOwner(m),recordDevice(m),saveData(),navigate("home")) : (setPreview(null, true), state.account = m, navigate("portal"));
            return;
          }
          if (h) {
            if (y.code !== a) return i("Kode belum cocok.");
            if (o.forgot) return l("reset");
            state.data.accounts.push(o), setPreview(null, true), state.account = o,
              logAction("Akun peserta dibuat", {profile:o, actor:o.name, eventId:null, detail:"Portal peserta"}), navigate("portal");
            return;
          }
          if (f) return m ? c({
            ...m,
            forgot: true
          }) : i("Email belum terdaftar.");
          if (y.pass !== y.confirm || y.pass.length < 6) return i("Ulangi kata sandi yang sama, minimal 6 karakter.");
          if (d) {
            let x = g.find(C => C.email === o.email);
            if (state.data.accounts.includes(x)) x.pass=y.pass;
            else {
              if (y.pass.length<8) return i("Minimal 8 karakter.");
              await updatePassword(x,y.pass);
              saveData();
            }
            l("login");
            return;
          }
          if (m) return i("Email telah dipakai.");
          c(y);
        },
        children: [u && v.jsx(InputField, {
          l: "Nama lengkap",
          n: "name",
          required: true
        }), !d && !h && v.jsx(InputField, {
          l: "Email",
          n: "email",
          v: p ? g[0].email : "",
          type: "email",
          required: true
        }), !f && !h && v.jsx(InputField, {
          l: "Kata sandi",
          n: "pass",
          type: "password",
          required: true,
          v: p && demo ? "admin" : ""
        }), (u || d) && v.jsx(InputField, {
          l: "Konfirmasi kata sandi",
          type: "password",
          n: "confirm",
          required: true
        }), h && v.jsx(InputField, {
          l: "Kode verifikasi",
          n: "code",
          required: true
        }), p && v.jsx("a", {
          onClick: () => l("forgot"),
          children: "Lupa kata sandi?"
        }), n && v.jsx(Wo, {
          severity: "error",
          children: n
        }), v.jsx(ActionButton, {
          type: "submit",
          children: p ? "Masuk" : u ? "Daftar" : f ? "Kirim kode" : h ? "Verifikasi" : "Simpan"
        })]
      }, e), v.jsx(ActionButton, {
        v: "text",
        on: () => l(p ? "signup" : "login"),
        children: p ? "Daftar akun peserta" : "Kembali ke login"
      }), v.jsx(ActionButton, {
        v: "tonal",
        on: () => navigate("portal"),
        children: localEO("Portal Peserta")
      })]
    })]
  });
}

export { Login };
