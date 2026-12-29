import { localEO } from '../i18n/language.js';
import { palette } from '../core/format.js';
import { state } from '../core/state.js';
import { v, De, hR, dG } from '../../vendor/runtime.js';

function tableCell(e, t = e) {
  return {
    raw: e,
    ui: t
  };
}

function renderChart(e, t, o = [], r = false) {
  return v.jsx(Chart, {
    type: e,
    data: t,
    labels: o,
    mini: r
  });
}

function Chart({
  type: e,
  data: t,
  labels: o,
  mini: r
}) {
  let n = De.useRef(),
    {
      mode: i
    } = hR();
  return De.useEffect(() => {
    let a = e === "line",
      s = e === "doughnut",
      l = i === "dark" ? "#b7b9cd" : "#817e8d",
      c = n.current.getContext("2d"),
      p = new dG(c, {
        type: e,
        data: {
          labels: o.length ? o.map(localEO) : t[0].v.map((u, d) => d + 1),
          datasets: t.map(({
            v: u,
            c: d,
            n: f
          }, h) => {
            let g = c.createLinearGradient(0, 0, 0, r ? 58 : 224);
            return g.addColorStop(0, d + "69"), g.addColorStop(1, d + "03"), {
              data: u,
              label: localEO(f),
              backgroundColor: s ? palette : a ? g : r ? u.map((T, y) => y === u.length - 2 ? d : d + "45") : d,
              borderColor: s ? "transparent" : d,
              fill: a,
              borderWidth: a ? 2.8 : s ? 2 : 0,
              pointRadius: r ? 0 : 3,
              pointBackgroundColor: d,
              pointHoverRadius: 5,
              tension: 0.4,
              borderRadius: s ? 2 : 5,
              barPercentage: 0.73,
              maxBarThickness: 30
            };
          })
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          animation: matchMedia('(prefers-reduced-motion: reduce)').matches ? false :
            { duration: 850, easing: 'easeOutQuart', animateRotate: true },
          cutout: s ? "73%" : void 0,
          interaction: {
            mode: "index",
            intersect: false
          },
          plugins: {
            legend: {
              display: false
            },
            tooltip: {
              enabled: !r
            }
          },
          scales: s ? {} : {
            x: {
              display: !r,
              grid: {
                display: false
              },
              border: {
                display: false
              },
              ticks: {
                color: l,
                font: {
                  family: "Public Sans"
                },
                maxRotation: 0
              }
            },
            y: {
              display: !r,
              beginAtZero: true,
              border: {
                display: false,
                dash: [4, 4]
              },
              grid: {
                color: "#9292aa28"
              },
              ticks: {
                color: l,
                maxTicksLimit: 5,
                precision: 0
              }
            }
          }
        }
      });
    return () => p.destroy();
  }, [e, r, JSON.stringify(t), JSON.stringify(o), i, state.english]), v.jsx("canvas", {
    ref: n
  });
}

const primaryColor = palette[0];

export { renderChart, tableCell, primaryColor };
