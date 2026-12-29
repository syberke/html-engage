import { De, Q9, q9, G9, Y9, v, NT, uC, lC, dC, Qf, Za, vC, cC, K9, gC } from '../../vendor/runtime.js';
import { InputField } from './input.js';
import { formatNumber } from '../core/format.js';
import { icon, ActionButton } from './ui.js';
import { localEO, langEO } from '../i18n/language.js';

function DataTable({
  heads: e,
  rows: t,
  init: o = 5,
  searchable: r = true,
  controls: n,
  title: i = "Data",
  exportable: a = true
}) {
  let [s, l] = De.useState(""),
    [c, p] = De.useState([]),
    u = De.useMemo(() => e.map((y, m) => ({
      id: "" + m,
      header: y,
      accessorFn: x => x.raw[m],
      cell: x => x.row.original.ui[m]
    })), [e.join("|")]),
    d = t.filter(y => y.raw.map(localEO).join(" ").toLowerCase().includes(s.toLowerCase())),
    f = Q9({
      data: d,
      columns: u,
      getCoreRowModel: q9(),
      getPaginationRowModel: G9(),
      getSortedRowModel: Y9(),
      state: {
        sorting: c
      },
      onSortingChange: p,
      initialState: {
        pagination: {
          pageSize: o
        }
      },
      autoResetPageIndex: false
    }),
    {
      pageIndex: h,
      pageSize: g
    } = f.getState().pagination;
  De.useEffect(() => {
    h > 0 && h * g >= d.length && f.setPageIndex(0);
  }, [d.length, h, g]);
  function T() {
    let y = document.createElement("a");
    y.href = URL.createObjectURL(new Blob(["\uFEFF" + [e, ...d.map(m => m.raw)].map(m => m.map(x => '"' + String(localEO(x) ?? "").replace(/^[=+@-]/, "'$&").replaceAll('"', '""') + '"').join(",")).join(`
`)], {
      type: "text/csv"
    })), y.download = localEO(i) + ".csv", y.click(), setTimeout(() => URL.revokeObjectURL(y.href), 1500);
  }
  return v.jsxs(v.Fragment, {
    children: [r && v.jsxs("div", {
      className: "actions pad",
      children: [v.jsx("div", {
        style: {
          maxWidth: 290
        },
        children: v.jsx(InputField, {
          placeholder: langEO("Cari ", "Search ") + localEO(i).toLowerCase() + "\u2026",
          v: s,
          on: y => {
            l(y), f.setPageIndex(0);
          },
          slotProps: {
            input: {
              startAdornment: v.jsx(NT, {
                position: "start",
                children: icon("search")
              })
            }
          }
        })
      }), v.jsx("div", {
        className: "right"
      }), n, a && v.jsx(ActionButton, {
        v: "tonal",
        c: "secondary",
        i: "download",
        on: T,
        children: localEO("Export")
      })]
    }), v.jsx(uC, {
      children: v.jsxs(lC, {
        children: [v.jsx(dC, {
          children: v.jsx(Qf, {
            children: f.getHeaderGroups()[0].headers.map((y, m) => v.jsx(Za, {
              children: e[m] === "Aksi" ? e[m] : v.jsx(vC, {
                active: !!y.column.getIsSorted(),
                direction: y.column.getIsSorted() || "asc",
                onClick: y.column.getToggleSortingHandler(),
                children: e[m]
              })
            }, m))
          })
        }), v.jsxs(cC, {
          children: [f.getRowModel().rows.map(y => v.jsx(Qf, {
            hover: true,
            children: y.getVisibleCells().map(m => v.jsx(Za, {
              children: K9(m.column.columnDef.cell, m.getContext())
            }, m.id))
          }, y.id)), !d.length && v.jsx(Qf, {
            children: v.jsx(Za, {
              colSpan: e.length,
              align: "center",
              children: localEO("Belum ada data yang cocok.")
            })
          })]
        })]
      })
    }), r && v.jsx(gC, {
      component: "div",
      count: d.length,
      rowsPerPageOptions: [5, 10, 25, 50],
      labelRowsPerPage: langEO("Baris per halaman", "Rows per page:"),
      labelDisplayedRows: ({
        from,
        to,
        count
      }) => from + "–" + to + langEO(" dari ", " of ") + formatNumber(count),
      rowsPerPage: g,
      page: h,
      onPageChange: (y, m) => f.setPageIndex(m),
      onRowsPerPageChange: y => f.setPageSize(+y.target.value)
    })]
  });
}

export { DataTable };
