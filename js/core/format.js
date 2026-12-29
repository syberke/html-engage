import { state } from './state.js';

const formatNumber = e => Number(e).toLocaleString(state.english ? "en-US" : "id-ID");

const formatDate = e => new Date(e).toLocaleDateString(state.english ? "en-US" : "id-ID", {
  day: "numeric",
  month: "short",
  year: "numeric"
});

const demoDate = "2026-12-28";

const sumBy = (e, t) => e.reduce((o, r) => o + (+r[t] || 0), 0);

const formatPrice = e => +e ? "Rp" + formatNumber(e) : "Gratis";

const newId = () => crypto.randomUUID();

const palette = ["#7367f0", "#00bad1", "#28c76f", "#ff9f43", "#ff4c51"];

const tones = ["primary", "info", "success", "warning", "error"];

const categories = ["Seminar", "Running", "Music", "Workshop", "Other"];

const statusColor = e => ({
  Published: "success",
  Draft: "warning",
  Archived: "secondary",
  Hadir: "success",
  Terdaftar: "info",
  Keluar: "secondary",
  Selesai: "success",
  Menunggu: "warning",
  Dipanggil: "info",
  Bermain: "primary",
  Verified: "success",
  Active: "success"
})[e] || "primary";

export { newId, demoDate, palette, tones, formatNumber, formatDate, sumBy, statusColor, categories, formatPrice };
