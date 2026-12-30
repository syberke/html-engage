import { operator } from './core/access.js';
import { AdminPage } from './routes.js';
import { De, v, mc, hc, gc, QT, Va, tK, pQ, g0, yT } from '../vendor/runtime.js';
import { icon, IconButton } from './components/ui.js';
import { Login } from './pages/login.js';
import { Navbar } from './components/navbar.js';
import { ParticipantPortal } from './pages/portal.js';
import { Sidebar } from './components/sidebar.js';
import { localEO, langEO } from './i18n/language.js';
import { menuItems } from './core/menu.js';
import { openSearch } from './components/search.js';
import { publicPages, initRouter } from './router.js';
import { state } from './core/state.js';

function App() {
  let [, e] = De.useState(0),
    [t, o] = De.useState(0),
    [r, n] = De.useState(null),
    [i, a] = De.useState("");
  state.renderPage = o, state.refresh = () => e(l => l + 1), state.notify = (message, tone = 'warning') => {
    if (tone==='success' && !state.guest && operator()?.quiet) return;
    a({message,tone,key:Date.now()});
  }, state.openDialog = (l, c, p = "sm") => n({
    n: l,
    node: c,
    size: p
  }), state.closeDialog = () => n(null), De.useEffect(() => {
    let l = c => {
      (c.ctrlKey || c.metaKey) && c.key === "k" && (c.preventDefault(), openSearch());
    };
    return document.addEventListener("keydown", l), () => document.removeEventListener("keydown", l);
  }, []), De.useEffect(() => {
    document.title = "PTC Engage \xB7 " + localEO(menuItems.find(l => l[0] === state.page)?.[1] || "Event"), !["edit","create"].includes(state.page) && state.section && document.getElementById(state.section)?.scrollIntoView();
  }, [t, state.english]);
  const isPublic = publicPages.includes(state.page);
  return v.jsxs(v.Fragment, {
    children: [state.page === "login" ? v.jsx(Login, {}, t) : isPublic ? v.jsx(ParticipantPortal, {}, t) : v.jsxs(v.Fragment, {
      children: [v.jsx(Sidebar, {}), v.jsx("main", {
        children: v.jsxs("div", {
          className: "container",
          children: [v.jsx(Navbar, {}), v.jsx("div", {
            className: state.page === "home" ? undefined : "engage-page page-" + state.page,
            children: v.jsx(AdminPage, {})
          }, ["edit","create"].includes(state.page) ? state.page + state.eventId : t), v.jsxs("footer", {
            className: "row",
            children: [v.jsx("span", {
              children: "PTC Engage \xB7 2026"
            }), v.jsx("span", {
              children: "Simulasi lokal \xB7 Data dummy"
            })]
          })]
        })
      })]
    }), v.jsxs(mc, {
      className: r?.size === "drawer" ? "engage-dialog person-drawer" : "engage-dialog",
      fullWidth: true,
      maxWidth: r?.size === "drawer" ? false : r?.size || "sm",
      open: !!r,
      onClose: state.closeDialog,
      children: [v.jsx(hc, {
        children: v.jsxs("div", {
          className: "row",
          children: [r?.n, v.jsx(IconButton, {
            n: "x",
            on: state.closeDialog
          })]
        })
      }), v.jsx(gc, {
        children: r?.node
      })]
    }), v.jsx(QT, {
      open: !!i,
      className: "engage-toast " + (i.tone || ""),
      anchorOrigin: {vertical:"top",horizontal:"right"},
      message: v.jsxs("div",{className:"toast-message",children:[
        v.jsx("b",{children:icon(({success:"check",info:"info-circle",error:"x"})[i.tone]||"alert-triangle")}),
        v.jsx("span",{children:localEO(i.message || "")})
      ]}),
      action: v.jsx(IconButton,{n:"x",t:langEO("Tutup","Close"),on:()=>a("")}),
      autoHideDuration: 3600,
      onClose: (_,reason) => {if(reason!=="clickaway")a("")}
    },i.key)]
  });
}

const theme = Va({
  ...tK({
    skin: "default"
  }, "light", "ltr"),
  cssVariables: {
    colorSchemeSelector: "data"
  },
  defaultColorScheme: "light"
});

function mount() {
  initRouter();
  pQ.createRoot(document.getElementById("root")).render(v.jsxs(g0, {
    theme: theme,
    defaultMode: "light",
    disableTransitionOnChange: true,
    children: [v.jsx(yT, {}), v.jsx(App, {})]
  }));
}

export { mount };
