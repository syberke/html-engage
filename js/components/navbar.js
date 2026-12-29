import { menuIcon } from '../core/menu-icons.js';
import { RolePicker } from './role-picker.js';
import { operator, roleName, setPreview, can } from '../core/access.js';
import { De, hR, v, qt, Ff, io, Gh, pu } from '../../vendor/runtime.js';
import { IconButton, icon } from './ui.js';
import { LanguageEO } from './language.js';
import { NoticeEO } from './notifications.js';
import { localEO } from '../i18n/language.js';
import { navigate } from '../router.js';
import { openSearch, SearchEO } from './search.js';
import { pics } from '../data/images.js';
import { state } from '../core/state.js';
import { toggleSidebar } from './sidebar.js';

function Navbar() {
  const [themeAnchor, setAnchor] = (0, De.useState)(null);
  let {
      mode: e,
      setMode: t
    } = hR(),
    [o, r] = De.useState(null);
  return v.jsxs("header", {
    children: [v.jsxs("div", {
      className: "flex",
      children: [v.jsx("div", {
        className: "hamb",
        children: v.jsx(IconButton, {
          n: "menu-2",
          on: toggleSidebar
        })
      }), v.jsxs("button", {
        className: "search",
        onClick: openSearch,
        children: [icon("reicon:search"), v.jsx("span", {
          children: localEO("Search")
        }), v.jsx("kbd", {
          children: "Ctrl K"
        })]
      })]
    }), v.jsxs("div", {
      className: "actions",
      children: [(0, v.jsx)(LanguageEO, {}), (0, v.jsx)(SearchEO, {}), (0, v.jsx)(qt, {
        "aria-label": localEO("Tema"),
        "aria-haspopup": "menu",
        "aria-expanded": !!themeAnchor,
        onClick: event => setAnchor(event.currentTarget),
        children: icon(e === "system" ? "reicon:monitor" : e === "dark" ? "reicon:moon" : "reicon:sun")
      }), (0, v.jsx)(Ff, {
        anchorEl: themeAnchor,
        open: !!themeAnchor,
        onClose: () => setAnchor(null),
        anchorOrigin: {
          vertical: "center",
          horizontal: "right"
        },
        transformOrigin: {
          vertical: "top",
          horizontal: "right"
        },
        slotProps: {
          paper: {
            className: "eo-theme"
          }
        },
        children: [["light", "Light", "reicon:sun"], ["dark", "Dark", "reicon:moon"], ["system", "Sistem", "reicon:monitor"]].map(([mode, label, iconName]) => (0, v.jsxs)(io, {
          selected: e === mode,
          onClick: () => {
            t(mode);
            setAnchor(null);
          },
          children: [icon(iconName), localEO(label)]
        }, mode))
      }), can("inbox") && v.jsx(NoticeEO, {}), v.jsx(qt, {
        "aria-label": "Profil",
        "aria-haspopup": "menu",
        "aria-expanded": !!o,
        onClick: n => r(n.currentTarget),
        sx: {
          p: 0,
          ml: 2
        },
        children: v.jsx(Gh, {
          color: "success",
          overlap: "circular",
          anchorOrigin: {
            vertical: "bottom",
            horizontal: "right"
          },
          variant: "dot",
          children: v.jsx(pu, {
            src: operator().avatarUrl || pics[3],
            sx: {
              width: 34,
              height: 34
            }
          })
        })
      }), v.jsxs(Ff, {
        anchorEl: o,
        open: !!o,
        onClose: () => r(null),
        anchorOrigin: {
          vertical: "center",
          horizontal: "right"
        },
        transformOrigin: {
          vertical: "top",
          horizontal: "right"
        },
        slotProps: {
          paper: {
            className: "eo-profile-dropdown"
          },
          list: {
            sx: {
              padding: 0
            }
          }
        },
        children: [v.jsxs("div", {
          className: "eo-profile-header",
          children: [v.jsx(pu, {
            src: operator().avatarUrl || pics[3],
            sx: {
              width: 34,
              height: 34,
              border: 0
            }
          }), v.jsxs("div", {
            className: "eo-profile-identity",
            children: [v.jsx("div", {
              className: "eo-profile-name",
              children: state.userName
            }), v.jsx("div", {
              className: "eo-profile-email",
              children: roleName() + " · " + operator().email
            })]
          })]
        }), v.jsx("div", {
          className: "eo-profile-divider"
        }), v.jsx("div", {
          className: "eo-profile-items",
          children: [v.jsxs(io, {
            className: "eo-profile-item",
            onClick: () => {
              r(null);
              state.openDialog(state.english ? "Preview role" : "Pratinjau peran", v.jsx(RolePicker, {}));
            },
            children: [icon("reicon:users"), state.english ? "Preview role" : "Pratinjau peran"]
          }), ...[["profile", "My Profile"], ["settings", "Settings"], ["legal", "Legal & Privacy"], ["about", "About Application"]].filter(([id]) => can(id)).map(([n, i]) => v.jsxs(io, {
            className: "eo-profile-item",
            "aria-current": state.page === n ? "page" : undefined,
            onClick: () => {
              r(null);
              navigate(n);
            },
            children: [icon(menuIcon(n)), localEO(i)]
          }, n))]
        }), v.jsx("div", {
          className: "eo-profile-footer",
          children: v.jsxs("button", {
            className: "eo-profile-logout",
            onClick: () => {
              r(null);
              setPreview(null, true);
              state.loginMode = "login";
              navigate("login");
            },
            children: [localEO("Logout"), icon("reicon:logout")]
          })
        })]
      })]
    })]
  });
}

export { Navbar };
