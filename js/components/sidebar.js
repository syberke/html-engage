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
  const [workspace, toggleWorkspace] = De.useState(true);
  const active = ([key,,section]) => key === state.page && (!section ||
    (key === 'custom' ? state.moduleKey : state.section || 'event-information') === section);
  function renderLinks(key, links) {
    if (key !== 'Event' || !isSuper()) return links.map(link => o(link));
    const nested = links.filter(([id]) => !['events','create','micro'].includes(id));
    return [
      ...links.filter(([id]) => ['events','create'].includes(id)).map(link => o(link)),
      v.jsxs('button', { className: 'navlink subitem' + (workspace ? ' expanded' : ''),
        'aria-expanded': workspace, onClick: () => toggleWorkspace(!workspace),
        children: [icon('circle'),langEO('Ruang kerja acara','Event Workspace'),v.jsx(AppIcon,{n:'chevron-right',c:'arrow'})] }, 'workspace-toggle'),
      workspace && v.jsx('div', { className: 'workspace-links', children: nested.map(link => o(link)) }, 'subnav'),
      ...links.filter(([id]) => id === 'micro').map(link => o(link))
    ];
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
        children: [icon("reicon:users"), v.jsxs("span", {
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
