import { RolePicker } from './role-picker.js';
import { roleName } from '../core/access.js';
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
  let o = ([r, n], i) => v.jsxs("button", {
    className: "navlink " + (state.page === r ? "active " : "") + (i ? "" : "subitem"),
    onClick: () => navigate(r),
    children: [icon(i || "circle"), localEO(n)]
  }, r);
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
          }), e === r && i.map(s => o(s))]
        }, r) : o([r, a], n) : v.jsx("small", {
          children: localEO(r)
        }, r))]
      }), v.jsxs("button", {
        className: "role-switch flex",
        title: langEO("Pratinjau peran", "Preview role"),
        onClick: () => state.openDialog(langEO("Pratinjau peran", "Preview role"), v.jsx(RolePicker, {})),
        children: [icon("users"), v.jsxs("span", {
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
