import { issueCode } from '../core/attendance.js';
import { allowed } from '../core/access.js';
import { De, v, rC, JT, tC, Qa, Wo } from '../../vendor/runtime.js';
import { DynamicForm } from '../components/form.js';
import { InputField } from '../components/input.js';
import { Panel, PanelHeader, ActionButton } from '../components/ui.js';
import { PublicPolicy } from './legal.js';
import { currentEvent, state } from '../core/state.js';
import { formatDate, formatPrice } from '../core/format.js';
import { localEO } from '../i18n/language.js';
import { logAction } from '../core/actions.js';
import { navigate } from '../router.js';

function Registration({
  admin: e = false
}) {
  let t = currentEvent(),
    [o, r] = De.useState(0),
    [n, i] = De.useState({}),
    [a, s] = De.useState(0),
    [l, c] = De.useState(""),
    p = t.packages[a],
    u = t.cfg.registrationFields;
  function d() {
    c(String(Math.floor(Math.random() * 9e5 + 1e5))), r(1);
  }
  function f() {
    if(e && !allowed('create','participants'))return;
    if (t.count >= t.capacity || p.used >= p.quota) return state.notify("Kuota habis");
    let h = {
      ...n,
      code: issueCode(t,state.eventId),
      in: false,
      status: "Terdaftar",
      paid: +p.price,
      pack: p.name,
      new: true,
      verified: true
    };
    p.used++, t.count++, t.people.unshift(h), state.ticket = h, state.data.tickets.push({
      id: state.eventId,
      p: h
    }), logAction(h.paid ? 'Invoice diterbitkan' : 'Registrasi peserta', {
      actor:e ? state.userName : h.name, eventId:t.id,
      detail:[h.name,t.name,p.name,formatPrice(h.paid)].join(' · '),
      invoice:h.paid > 0 ? {code:'INV-'+h.code,name:h.name || 'Peserta',event:t.name,pack:p.name,amount:h.paid} : undefined
    }), e ? state.closeDialog() : navigate("ticket");
  }
  return v.jsx("div", {
    style: {
      maxWidth: 760,
      margin: "auto"
    },
    className: "stack",
    children: v.jsxs(Panel, {
      children: [v.jsx(PanelHeader, {
        n: t.name,
        d: formatDate(t.startAtUtc) + " \xB7 " + t.location
      }), v.jsx(rC, {
        activeStep: o,
        alternativeLabel: true,
        children: ["Registrasi", "Verifikasi", p.price ? "Pembayaran" : "Konfirmasi"].map(h => v.jsx(JT, {
          children: v.jsx(tC, {
            children: h
          })
        }, h))
      }), v.jsx(Qa, {
        sx: {
          my: 5
        }
      }), o === 0 ? v.jsxs("div", {
        className: "stack",
        children: [v.jsx(InputField, {
          l: "Paket peserta",
          items: t.packages.map((h, g) => ({
            id: g,
            name: h.name + " \xB7 " + formatPrice(h.price) + " \xB7 " + (h.quota - h.used) + " tersisa"
          })),
          v: a,
          on: s
        }), v.jsx(DynamicForm, {
          initial: {
            name: state.account?.name || "",
            email: state.account?.email || "",
            ...n
          },
          defs: [["name", "Nama lengkap"], ["email", "Email", "email"], ["phone", "WhatsApp", "tel"], ...(t.accessMode === "InvitationCode" ? [["invite", "Kode undangan"]] : []), ...u.map(h => ["field_" + h.key, h.label, h.type === "select" ? h.options : h.type, !h.required]), ["consent", "Saya menyetujui ketentuan dan kebijakan privasi", "check"]],
          on: h => {
            if (!h.consent) return "Persetujuan diperlukan.";
            if (!/^\+?[0-9]{8,15}$/.test(h.phone)) return "Masukkan 8\u201315 digit nomor WhatsApp.";
            if (t.people.some(g => g.email.toLowerCase() === h.email.toLowerCase())) return "Email sudah terdaftar pada event ini.";
            if (p.used >= p.quota || t.count >= t.capacity) return "Kuota paket atau event habis.";
            if (t.accessMode === "InvitationCode" && h.invite !== t.accessValue) return "Kode tidak sesuai.";
            if (t.accessMode === "EmailDomain" && h.email.split("@")[1].toLowerCase() !== t.accessValue.replace("@", "").toLowerCase()) return "Gunakan domain " + t.accessValue;
            i(h), d();
          },
          submit: "Verifikasi email",
          children: (0, v.jsx)(PublicPolicy, {})
        })]
      }) : o === 1 ? v.jsxs("div", {
        className: "stack",
        children: [v.jsxs(Wo, {
          severity: "info",
          children: ["Kotak masuk demo \xB7 ", n.email, " \xB7 Kode ", v.jsx("b", {
            children: l
          })]
        }), v.jsx(DynamicForm, {
          defs: [["otp", "Kode verifikasi"]],
          submit: "Verifikasi",
          on: h => h.otp === l ? r(2) : "Kode tidak cocok."
        }), v.jsx(ActionButton, {
          v: "text",
          on: d,
          children: localEO("Kirim ulang")
        }), v.jsx(ActionButton, {
          v: "outlined",
          on: () => r(0),
          children: "Ubah data"
        })]
      }) : v.jsxs("div", {
        className: "stack",
        children: [v.jsx("h2", {
          children: n.name
        }), v.jsxs("p", {
          children: [p.name, " \xB7 ", formatPrice(p.price)]
        }), !!p.price && v.jsx(Wo, {
          severity: "info",
          children: "Pembayaran Midtrans disimulasikan. Tidak ada transaksi nyata."
        }), v.jsx(ActionButton, {
          on: f,
          children: p.price ? "Simulasikan pembayaran berhasil" : "Terbitkan tiket"
        }), !!p.price && v.jsx(ActionButton, {
          v: "outlined",
          on: () => r(0),
          children: localEO("Batalkan pembayaran")
        })]
      })]
    })
  });
}

export { Registration };
