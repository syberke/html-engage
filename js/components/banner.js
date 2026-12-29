import { De } from '../../vendor/runtime.js';
import { vxArt } from '../data/artwork.js';
import { vxH as h, vxPct, vxDate } from './dashboard.js';
import { state } from '../core/state.js';
import { formatNumber } from '../core/format.js';
import { langEO as L } from '../i18n/language.js';

export function Banner({ events, total, cap, att, period }) {
  const [slide, setSlide] = De.useState(0);
  const [paused, pause] = De.useState(false);
  const origin = De.useRef(null);
  const demoDate = vxDate(period.end);
  const completed = e => e.status === 'Published' && e.endAtUtc.slice(0,10) < demoDate;
  const active = events.filter(e => e.status === 'Published' && !completed(e));
  const upcoming = active.filter(e => e.startAtUtc.slice(0, 10) > demoDate);
  const tickets = events.flatMap(e => e.packages);
  const paid = tickets.filter(t => +t.price > 0);
  const gross = paid.reduce((sum, t) => sum + t.price * t.periodUsed, 0);
  const sold = paid.reduce((sum, t) => sum + Number(t.periodUsed), 0);
  const currency = n => 'Rp' + new Intl.NumberFormat(state.english ? 'en-US' : 'id-ID',
    { notation: 'compact', maximumFractionDigits: 1 }).format(n);
  // The demo does not collect visits or referrers.
  const registrations = events.reduce((n, event) => n + event.newCount, 0);
  const visits = Math.round(registrations * 2.45);
  const slides = [
    [L('Ringkasan platform', 'Platform overview'), [
      [events.length, L('Total acara', 'Events')], [active.length, L('Aktif', 'Active')],
      [total, L('Peserta', 'Participants')], [state.data.users.length, L('Pengguna', 'Users')]]],
    [L('Trafik · Simulasi', 'Traffic · Simulation'), [
      [visits, L('Kunjungan', 'Visits')], [Math.round(visits * .8), L('Pengunjung', 'Visitors')],
      [registrations, L('Registrasi', 'Registrations')], [vxPct(registrations, visits) + '%', L('Konversi', 'Conversion')]]],
    [L('Estimasi pendapatan', 'Estimated revenue'), [
      [currency(gross), L('Tiket', 'Tickets')], [sold, L('Berbayar', 'Paid')],
      [currency(sold ? gross / sold : 0), L('Rata-rata', 'Average')], [Math.max(0, registrations - sold), L('Gratis', 'Free')]]],
    [L('Sumber trafik · Simulasi', 'Sources · Simulation'), [
      ['42%', L('Langsung', 'Direct')], ['31%', L('Sosial', 'Social')],
      ['19%', L('Pencarian', 'Search')], ['8%', L('Rujukan', 'Referral')]]],
    [L('Jadwal acara', 'Event schedule'), [
      [active.length - upcoming.length, L('Berlangsung', 'Live')], [upcoming.length, L('Mendatang', 'Upcoming')],
      [events.filter(e => e.status === 'Draft').length, L('Draf', 'Draft')],
      [events.filter(completed).length, L('Selesai', 'Completed')]]],
    [L('Partisipasi', 'Participation'), [
      [cap, L('Kuota', 'Capacity')], [total, L('Terdaftar', 'Registered')],
      [att, L('Hadir', 'Present')], [Math.max(0, cap - total), L('Tersisa', 'Available')]]]
  ];
  const count = slides.length;
  const move = step => setSlide(i => (i + step + count) % count);
  De.useEffect(() => {
    if (paused || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const timer = setInterval(() => move(1), 6500);
    return () => clearInterval(timer);
  }, [paused, slide, count]);

  const [title, stats] = slides[slide];
  return h('section', {
    className: 'slide-area', 'aria-label': L('Analitik acara', 'Event analytics'),
    onMouseEnter: () => pause(true), onMouseLeave: () => pause(false),
    onFocus: () => pause(true), onBlur: () => pause(false),
    onKeyDown: e => {
      if (e.key === 'ArrowLeft') move(-1);
      if (e.key === 'ArrowRight') move(1);
    },
    onPointerDown: e => {
      if (e.target.closest('button')) return;
      origin.current = e.clientX;
      e.currentTarget.setPointerCapture(e.pointerId);
    },
    onPointerCancel: () => { origin.current = null; },
    onPointerUp: e => {
      if (origin.current !== null && Math.abs(e.clientX - origin.current) > 36)
        move(e.clientX < origin.current ? 1 : -1);
      origin.current = null;
    }
  }, h('div', { className: 'row' }, h('h2', null, L('Analitik acara', 'Event analytics')),
    h('div', { className: 'vx-dots' }, slides.map(([name], index) =>
      h('button', { key: index, onClick: () => setSlide(index), 'aria-label': name,
        title: name, 'aria-pressed': index === slide })))),
    h('p', null, vxPct(total, cap) + L('% kuota terisi', '% capacity used') + ' · ' + period.title),
    h('div', { key: slide, className: 'slide-copy' },
      h('h3', null, title), h('div', { className: 'vx-stats' },
        stats.map(([value, label]) => h('span', { key: label },
          h('b', null, typeof value === 'number' ? formatNumber(value) : value), label))),
      h('img', { src: vxArt[slide % vxArt.length], alt: '', draggable: false })));
}
