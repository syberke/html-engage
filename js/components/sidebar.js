import { RolePicker } from './role-picker.js';
import { roleName, isSuper } from '../core/access.js';
import { De, v } from '../../vendor/runtime.js';
import { icon, Brand, IconButton, AppIcon } from './ui.js';
import { isBoothPage, sidebarItems } from '../core/menu.js';
import { localEO, langEO } from '../i18n/language.js';
import { navigate } from '../router.js';
import { state, currentBooth } from '../core/state.js';

function Sidebar() {
  const [compact, setCompact] = De.useState(document.body.classList.contains("collapsed"));
  const mobile = De.useSyncExternalStore(subscribeRail, railMobile);
  function toggleRail() {
    toggleSidebar();
    if (!mobile) {
      const closed = document.body.classList.contains("collapsed");
      setCompact(closed);
      const rail = document.querySelector(".rail");
      if (closed && rail.matches(":hover")) rail.classList.add("folding");
      try {
        localStorage.setItem("engage-compact", String(closed));
      } catch {}
    }
  }
  let [e, t] = De.useState(state.expandedMenu);
  De.useEffect(() => {
    t(state.expandedMenu);
  }, [state.page]);
  De.useEffect(()=>{
    const current=document.querySelector('.navscroll .navlink.active');
    current?.scrollIntoView?.({block:'nearest'});
  },[e,state.page]);

  const active = ([key,,section]) => key === state.page && (!section ||
    (key === 'custom' ? state.moduleKey : state.section || 'event-information') === section);
  function renderLinks(key, links) {
    if(key!=='Event')return links.map(link=>o(link));
    const groups=[
      [langEO('Pengaturan acara','Event setup'),['edit']],
      [langEO('Peserta & registrasi','Participants & signup'),['participants','packages']],
      [langEO('Kuis & undian','Quiz & draw'),['quiz','session','draw']],
      [langEO('Tim & akses','Team & access'),['staff','customroles','boothaccess','eventaccess']],
      [langEO('Konten acara','Event content'),['micro','custom']]
    ];
    return [...links.filter(([id])=>['events','create','workspace'].includes(id)).map(link=>o(link)),
      ...groups.map(([title,ids])=>{
        const subset=links.filter(([id])=>ids.includes(id));
        if(subset.length<2)return subset.length?o(subset[0]):null;
        return v.jsxs('details',{className:'staff-links',open:subset.some(active),children:[
          v.jsxs('summary',{className:'navlink subitem',children:[icon('circle'),title,v.jsx(AppIcon,{n:'chevron-right',c:'arrow'})]}),
          v.jsx('div',{className:'workspace-links',children:subset.map(link=>o(link))})]},ids[0]);
      })];
  }
  let o = ([r, n, section], i) => v.jsxs("button", {
    className: "navlink " + (active([r,n,section]) ? "active " : "") + (i ? "" : "subitem"),
    onClick: () => {
      if (r === 'custom') state.moduleKey = section;
      navigate(r, state.eventId, r === 'edit' ? section : '');
    },
    children: [icon(i || "circle"), localEO(n)]
  }, r + (section || ""));
  return v.jsxs(v.Fragment, {
    children: [v.jsx("div", {
      className: "veil",
      onClick: () => document.body.classList.remove("open")
    }), v.jsxs("aside", {
      className: "rail",
      onPointerLeave: ev => ev.currentTarget.classList.remove("folding"),
      onKeyDown: ev => ev.currentTarget.classList.remove("folding"),
      children: [v.jsxs("div", {
        className: "row",
        children: [v.jsx(Brand, {}), v.jsx(IconButton, {
          n: mobile ? "x" : compact ? "circle" : "circle-dot",
          on: toggleRail,
          t: mobile ? langEO("Tutup", "Close") : compact ? langEO("Sematkan menu", "Pin sidebar") : langEO("Ringkas menu", "Collapse sidebar")
        })]
      }), v.jsxs("div", {
        className: "navscroll",
        onScroll: ev => ev.currentTarget.parentElement.classList.toggle("has-scroll", ev.currentTarget.scrollTop > 0),
        children: [isBoothPage() && v.jsx("div", {
          className: "tip",
          children: currentBooth()?.name || "Admin Booth"
        }), sidebarItems().map(([r, n, i, a]) => n ? i ? v.jsxs(De.default.Fragment, {
          children: [v.jsxs("button", {
            className: "navlink " + (e === r ? "expanded" : "") + (i.some(([key]) => key === state.page) ? " current-group" : ""),
            onClick: () => {
              state.expandedMenu = e === r ? "" : r, t(state.expandedMenu);
            },
            children: [icon(n), localEO({
              "Management Booth": "Booth Management",
              "Management Stock": "Stock Management"
            }[r] || r), (0, v.jsx)(AppIcon, {
              n: "chevron-right",
              c: "arrow"
            })]
          }), e === r && renderLinks(r, i)]
        }, r) : o([r, a], n) : v.jsx("small", {
          children: localEO(r)
        }, r))]
      }), v.jsxs("button", {
        className: "role-switch flex",
        title: langEO("Pratinjau peran", "Preview role"),
        onClick: () => state.openDialog(langEO("Pratinjau peran", "Preview role"), v.jsx(RolePicker, {})),
        children: [icon("users-group"), v.jsxs("span", {
          children: [v.jsx("b", {
            children: roleName()
          }), v.jsx("small", {
            children: langEO("Pratinjau peran", "Preview role")
          })]
        }), icon("chevron-down")]
      })]
    })]
  });
}

try {
  if (localStorage.getItem("engage-compact") === "true") document.body.classList.add("collapsed");
} catch {}

const railMedia = matchMedia("(max-width:1100px)");

const railMobile = () => railMedia.matches;

function subscribeRail(fn) {
  const change = () => {
    document.body.classList.remove("open");
    fn();
  };
  railMedia.addEventListener("change", change);
  return () => railMedia.removeEventListener("change", change);
}

function toggleSidebar() {
  document.body.classList.toggle(innerWidth <= 1100 ? "open" : "collapsed");
}

export { toggleSidebar, Sidebar };
