import { activityTime } from '../core/activity-time.js';
import { setTranslator } from '../../vendor/runtime.js';
import { state } from '../core/state.js';
import { translationsEO } from './dictionary.js';

try {
  state.english = localStorage.getItem("engage-lang") === "en";
} catch {}

document.documentElement.lang = state.english ? "en" : "id";

const langEO = (id, en) => state.english ? en : id;

function stampEO(value) {
  const time = activityTime(value);
  return time === null ? "" : new Date(time).toLocaleString(langEO("id-ID", "en-US"));
}

function localEO(value) {
  if (typeof value !== "string" || !value.trim()) return value;
  const s = value.trim(),
    t = langEO;
  function word(x) {
    const pair = translationsEO.get(x);
    if (pair) return t(...pair);
    if (/^.+(?:\.\.\.|…)$/.test(x)) return word(x.replace(/(?:\.\.\.|…)$/, "")) + "…";
    if (/^.+\s*\*$/.test(x)) return word(x.slice(0, -1).trimEnd()) + " *";
    if (/^.+:$/.test(x) && !x.includes("://")) return word(x.slice(0, -1)) + ":";
    if (/^.+ default$/.test(x) && state.english) return x;
    if (/^.+ default$/.test(x)) return t("Bawaan " + word(x.slice(0, -8)), x);
    if (/^\d+ \/ 500 · minimal 50 karakter$/.test(x)) return t(x, x.replace("minimal 50 karakter", "minimum 50 characters"));
    if (/^[0-9–]+ poin$/.test(x)) return t(x, x.replace("poin", "points"));
    if (x.includes(" · ")) return x.split(" · ").map(part => state.data?.events?.some(e => e.name === part) ? part : word(part)).join(" · ");
    let m;
    if (m = x.match(/^Status publikasi event akan berubah menjadi (.+)\.$/)) return t("Status publikasi acara akan berubah menjadi ", "The event publication status will change to ") + word(m[1]) + ".";
    if (m = x.match(/^(.+) (tersimpan|diperbarui)$/)) return word(m[1]) + " " + t(m[2], m[2] === "tersimpan" ? "saved" : "updated");
    if (m = x.match(/^(.*[\d,.]) (tersisa|publik|peserta|menit|Des|\/ 500 · minimal 50 karakter)$/)) return m[1] + " " + t(m[2], word(m[2]) !== m[2] ? word(m[2]) : {
      tersisa: "remaining",
      publik: "public",
      peserta: "participants",
      menit: "minutes"
    }[m[2]]);
    if (m = x.match(/^(.+)% kuota$/)) return m[1] + t("% kuota", "% of capacity");
    if (m = x.match(/^(Jumlah tersedia |Gunakan domain |Skor 0–)(.+)$/)) return word(m[1].trim()) + (m[1].endsWith(" ") ? " " : "") + m[2];
    if (m = x.match(/^(Benefit|Section|Question|Answer|Field|Custom Field|Marker) ([\dA-D]+)$/)) return t(({
      "Custom Field": "Kolom khusus",
      Marker: "Penanda"
    }[m[1]] || word(m[1])) + " " + m[2], x);
    if (m = x.match(/^Pindahkan sponsor (\d+) (up|down)$/)) return t("Geser sponsor " + m[1] + (m[2] === "up" ? " ke atas" : " ke bawah"), "Move sponsor " + m[1] + " " + m[2]);
    if (state.english) return x;
    if (m = x.match(/^Public path: (\S+) .+/)) return "Alamat publik " + m[1] + " — perubahan ini akan mengubah URL publik acara.";
    if (m = x.match(/^Reset to (.+) template\?$/)) return "Kembali ke templat " + word(m[1]) + "?";
    if (m = x.match(/^Move (.+) (up|down)$/)) return "Geser " + word(m[1].replace(/^section /, "Bagian ")) + (m[2] === "up" ? " ke atas" : " ke bawah");
    if (m = x.match(/^(Enable|Remove|Delete|Pick) (.+)$/)) return {
      Enable: "Aktifkan",
      Remove: "Hapus",
      Delete: "Hapus",
      Pick: "Pilih"
    }[m[1]] + " " + word(m[2]);
    if (m = x.match(/^(.+) must be at (least|most) (.+)\.$/)) return word(m[1]) + (m[2] === "least" ? " minimal " : " maksimal ") + m[3] + ".";
    if (m = x.match(/^Invalid registration field key: (.+)$/)) return "Kunci kolom pendaftaran tidak valid, " + m[1];
    if (m = x.match(/^Registration field key (.+) is duplicated\.$/)) return "Kunci kolom " + m[1] + " sudah digunakan.";
    if (m = x.match(/^Registration field (.+) needs a label\.$/)) return "Kolom " + m[1] + " memerlukan label.";
    for (const [suffix, id] of Object.entries({
      " is locked": " terkunci",
      " is required.": " wajib diisi.",
      " must be a whole number.": " harus berupa bilangan bulat.",
      " must be a valid date and time.": " harus berupa tanggal dan waktu yang valid.",
      " must use HTTP or HTTPS.": " harus menggunakan HTTP atau HTTPS.",
      " must be a valid URL.": " harus berupa URL yang valid.",
      " must not exceed 10 MB.": " maksimal 10 MB.",
      " must be an image file.": " harus berupa berkas gambar.",
      " needs at least one select option.": " memerlukan minimal satu pilihan.",
      " is required before this event can be published.": " wajib diisi sebelum acara diterbitkan."
    })) if (x.endsWith(suffix)) return word(x.slice(0, -suffix.length)) + id;
    return x;
  }
  return value.replace(s, () => word(s));
}
// React portals (dialogs, tooltips and menus) live outside #root.
// Remember original strings to make switching reversible without a reload.

const sourceEO = new WeakMap();

const attrsEO = ["placeholder", "title", "aria-label", "alt", "data-placeholder"];

function paintEO(node, key) {
  const current = key ? node.getAttribute(key) : node.data;
  if (!current?.trim() || node.parentElement?.closest("[translate=no]")) return;
  if (!key && (node.parentElement?.closest("[translate=no]") || state.data?.events?.some(event => event.name === current.trim()))) return;
  let saved = sourceEO.get(node);
  const raw = saved?.[key]?.display === current ? saved[key].raw : current;
  const display = localEO(raw);
  if (display === current) return;
  if (!saved) sourceEO.set(node, saved = {});
  saved[key] = {
    raw,
    display
  };
  if (key) node.setAttribute(key, display);else node.data = display;
}

function localizeTreeEO(node) {
  if (!node.isConnected || node.parentElement?.closest('script,style,textarea,[contenteditable=true],[translate=no]')) return;
  if (node.nodeType === 3) return paintEO(node, "");
  if (node.nodeType !== 1 || node.matches('script,style,[translate=no]')) return;
  for (const key of attrsEO) if (node.hasAttribute(key)) paintEO(node, key);
  if (!node.isContentEditable && node.tagName !== "TEXTAREA") node.childNodes.forEach(localizeTreeEO);
}

new MutationObserver(records => {
  for (const r of records) {
    if (r.type === "childList") r.addedNodes.forEach(localizeTreeEO);else if (r.type === "attributes") paintEO(r.target, r.attributeName);else localizeTreeEO(r.target);
  }
}).observe(document.body, {
  subtree: true,
  childList: true,
  characterData: true,
  attributes: true,
  attributeFilter: attrsEO
});

setTranslator(localEO);

export { localEO, langEO, localizeTreeEO, stampEO };
