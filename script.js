"use strict";

/* =========================================
   UTILITIES
========================================= */

const $ = (id) => document.getElementById(id);

const icon = (name) => `<svg aria-hidden="true"><use href="#${name}"/></svg>`;

const css = (name) =>
  getComputedStyle(document.documentElement).getPropertyValue(name).trim();

const dark = () => document.documentElement.dataset.theme === "dark";

const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const mobile = matchMedia("(max-width:1050px)");

const charts = {};

const sum = (values) => values.reduce((a, b) => a + b, 0);

const number = (n) => new Intl.NumberFormat("en-IN").format(n);

const money = (n) =>
  `₹${Number(n).toLocaleString("en-IN", {
    maximumFractionDigits: 2,
  })}M`;

/* =========================================
   DASHBOARD DATA
========================================= */

const data = {
  months: [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
  ],

  monthly: [
    18.4, 16.2, 18.1, 17.3, 18.2, 17.7, 20.1, 17.5, 18.4, 13.1, 12.3, 15.2,
  ],

  monthlyTarget: [18.2, 18, 18, 18, 18.2, 18.1, 18.5, 18, 18.1, 13.2, 13, 15],

  regions: ["North", "West", "East", "South"],

  regionValues: [60.2, 55.8, 53.1, 47.4],

  years: ["2024", "2025", "2026"],

  annual: [80.5, 77.9, 56.2],

  targets: [80, 78.5, 56],

  categories: [
    "Electronics",
    "Home & Kitchen",
    "Sports",
    "Fashion",
    "Beauty",
    "Books",
  ],

  categoryValues: [142.49, 30.85, 21.42, 11.07, 5.2, 7.23],

  products: [
    "Electronics_Product_01",
    "Electronics_Product_19",
    "Electronics_Product_25",
    "Electronics_Product_13",
    "Electronics_Product_31",
  ],

  productValues: [41.2, 32.1, 27.4, 26.7, 11.9],

  segments: ["Small Business", "Corporate", "Consumer"],

  segmentValues: [2550, 2810, 2660],

  returnCategories: [
    "Electronics",
    "Home & Kitchen",
    "Sports",
    "Beauty",
    "Fashion",
    "Books",
  ],

  returnValues: [4.3, 1.2, 0.9, 0.35, 0.3, 0.15],
};

const filterDefinitions = [
  ["year", "Year", "All years", data.years],

  ["region", "Region", "All regions", data.regions],

  ["category", "Category", "All categories", data.categories],

  [
    "segment",
    "Customer segment",
    "All segments",
    ["Consumer", "Corporate", "Small Business"],
  ],

  [
    "payment",
    "Payment method",
    "All methods",
    ["Cash", "Net Banking", "Card", "UPI"],
  ],

  [
    "channel",
    "Sales channel",
    "All channels",
    ["In-Store", "Mobile App", "Online"],
  ],
];

const metrics = [
  ["Total revenue", "₹218.26", "M", "Net sales generated", "rupee"],

  ["Total profit", "₹49.25", "M", "Profit earned", "trend"],

  ["Total orders", "5,000", "+", "Distinct order IDs", "bag"],

  ["Profit margin", "22.56", "%", "Profit / net sales", "percent"],

  ["Unique customers", "1,001", "", "Distinct customers", "users"],
];

/* =========================================
   RENDER FILTERS & KPI CARDS
========================================= */

function renderDashboard() {
  filterDefinitions.forEach(([id, label, placeholder, options]) => {
    const wrapper = document.createElement("label");

    wrapper.textContent = label;

    const container = document.createElement("span");

    container.className = "select-wrap";

    const select = document.createElement("select");

    select.id = id + "Filter";

    select.add(new Option(placeholder, "all"));

    options.forEach((value) => {
      select.add(new Option(value, value));
    });

    container.append(select);

    container.insertAdjacentHTML("beforeend", icon("chevron"));

    wrapper.append(container);

    $("filters").append(wrapper);

    select.addEventListener("change", () => applyFilters(true));
  });

  metrics.forEach(([label, value, unit, caption, symbol], i) => {
    const card = document.createElement("article");

    card.className = "kpi" + (i === 0 ? " featured" : "");

    card.style.setProperty("--delay", `${80 + i * 65}ms`);

    card.innerHTML = `
      <div class="kpi-icon">${icon(symbol)}</div>
      <div class="kpi-label">${label}</div>
      <div class="kpi-value">${value}<small>${unit}</small></div>
      <p class="kpi-caption">${caption}</p>
    `;

    $("kpis").append(card);
  });
}

/* =========================================
   CHART COLOR SYSTEM
========================================= */

function colors() {
  return {
    main: css("--chart"),
    target: css("--target"),
    surface: css("--surface"),
    muted: css("--muted"),
    grid: css("--grid"),

    mix: dark()
      ? ["#7ca5ff", "#8ac8e9", "#aba0f6", "#69c6b0", "#e6b77d", "#df94af"]
      : ["#3979ed", "#75b0eb", "#9586e5", "#63b8b1", "#d9ae6d", "#dc8faf"],

    bars: dark()
      ? ["#7ca5ff", "#6592e9", "#537cc8", "#486bb0", "#3e60a0"]
      : ["#3979ed", "#6495ee", "#86adf1", "#a0bff2", "#b5caf1"],

    returns: dark()
      ? ["#e58fa8", "#c785b0", "#a88bd9", "#7895d9", "#7288b5", "#64769c"]
      : ["#cf7492", "#ce91ad", "#a99ae3", "#8ba8e8", "#a7b9df", "#bcc8df"],
  };
}

function axis(currency = false, vertical = false) {
  const c = colors();

  return {
    border: { display: false },

    grid: {
      color: c.grid,
      drawTicks: false,
      display: !vertical,
    },

    ticks: {
      color: c.muted,
      padding: 7,
      maxRotation: 0,
      font: { size: 11 },

      ...(currency
        ? {
            callback: (v) => `₹${v}M`,
          }
        : {}),
    },
  };
}

function options(kind = "money") {
  return {
    responsive: true,
    maintainAspectRatio: false,

    animation: reduced.matches
      ? false
      : { duration: 900, easing: "easeOutQuart" },

    plugins: {
      legend: { display: false },

      tooltip: {
        backgroundColor: dark() ? "#eaf1ff" : "#14274a",

        titleColor: dark() ? "#15233f" : "#fff",

        bodyColor: dark() ? "#344d76" : "#e4edff",

        padding: 12,

        cornerRadius: 9,

        callbacks: {
          label: (ctx) => {
            if (kind === "scatter")
              return `Margin ${ctx.raw.x}% · Discount ${ctx.raw.y}%`;

            const prefix = ctx.dataset.label ? ctx.dataset.label + ": " : "";

            return (
              prefix + (kind === "count" ? number(ctx.raw) : money(ctx.raw))
            );
          },
        },
      },
    },
  };
}

function gradient(context) {
  const chart = context.chart;

  if (!chart.chartArea) return "rgba(57,121,237,.10)";

  const g = chart.ctx.createLinearGradient(
    0,
    chart.chartArea.top,
    0,
    chart.chartArea.bottom,
  );

  g.addColorStop(0, dark() ? "rgba(124,165,255,.28)" : "rgba(57,121,237,.23)");

  g.addColorStop(1, "rgba(57,121,237,0)");

  return g;
}

/* =========================================
   BAR CHART LABELS
========================================= */

const barLabels = {
  id: "barLabels",

  afterDatasetsDraw(chart) {
    const { ctx, chartArea } = chart;

    ctx.save();

    ctx.font = "600 10px system-ui";
    ctx.textBaseline = "middle";
    ctx.textAlign = "left";
    ctx.fillStyle = css("--muted");

    chart.getDatasetMeta(0).data.forEach((bar, i) => {
      const { x, y } = bar.getProps(["x", "y"]);

      const label = money(chart.data.datasets[0].data[i]);

      if (x + 7 + ctx.measureText(label).width < chartArea.right)
        ctx.fillText(label, x + 7, y);
    });

    ctx.restore();
  },
};

/* =========================================
   REUSABLE CHART FUNCTIONS
========================================= */

function horizontal(id, labels, values, palette, shorten = false) {
  const x = axis(true);

  const y = axis(false, true);

  x.beginAtZero = true;

  x.suggestedMax = Math.max(...values) * 1.3;

  x.ticks.maxTicksLimit = 5;

  if (shorten) {
    y.ticks.callback = function (v) {
      return this.getLabelForValue(v).replace(
        "Electronics_Product_",
        "Electronics ",
      );
    };
  }

  return new Chart($(id), {
    type: "bar",

    data: {
      labels,

      datasets: [
        {
          data: values,
          backgroundColor: palette,
          borderRadius: 5,
          borderSkipped: false,
          maxBarThickness: 23,
        },
      ],
    },

    options: {
      ...options(),
      indexAxis: "y",
      scales: { x, y },
    },

    plugins: [barLabels],
  });
}

function donut(id, labels, values, kind) {
  const c = colors();

  return new Chart($(id), {
    type: "doughnut",

    data: {
      labels,

      datasets: [
        {
          data: values,
          backgroundColor: c.mix,
          borderColor: c.surface,
          borderWidth: 3,
          spacing: 1,
          hoverOffset: 5,
        },
      ],
    },

    options: {
      ...options(kind),

      cutout: "73%",

      layout: { padding: 7 },
    },
  });
}

/* =========================================
   INITIALIZE ALL CHARTS
========================================= */

function createCharts() {
  if (!window.Chart) {
    toast("Chart.js could not load. Check your internet connection.");

    return;
  }

  const c = colors();

  Chart.defaults.font.family = "system-ui, sans-serif";

  /* Monthly Revenue */

  const lineY = axis(true);

  lineY.beginAtZero = true;

  lineY.suggestedMax = 24;

  charts.trend = new Chart($("trendChart"), {
    type: "line",

    data: {
      labels: data.months,

      datasets: [
        {
          label: "Net revenue",

          data: data.monthly,

          borderColor: c.main,

          backgroundColor: gradient,

          fill: true,
          tension: 0.35,
          borderWidth: 2.7,
          pointRadius: 0,
          pointHoverRadius: 5,
        },

        {
          label: "Sales target",

          data: data.monthlyTarget,

          borderColor: c.target,

          borderDash: [5, 5],

          tension: 0.3,
          borderWidth: 1.8,
          pointRadius: 0,
          pointHoverRadius: 3,
        },
      ],
    },

    options: {
      ...options(),

      interaction: {
        mode: "index",
        intersect: false,
      },

      scales: {
        x: axis(false, true),
        y: lineY,
      },
    },
  });

  /* Regional Revenue */

  charts.region = horizontal(
    "regionChart",
    data.regions,
    data.regionValues,
    c.bars,
  );

  /* Annual Revenue vs Target */

  const annualY = axis(true);

  annualY.beginAtZero = true;

  charts.target = new Chart($("targetChart"), {
    type: "bar",

    data: {
      labels: data.years,

      datasets: [
        {
          label: "Revenue",
          data: data.annual,
          backgroundColor: c.main,
          borderRadius: 5,
          maxBarThickness: 34,
        },

        {
          label: "Target",
          data: data.targets,
          backgroundColor: c.target,
          borderRadius: 5,
          maxBarThickness: 34,
        },
      ],
    },

    options: {
      ...options(),

      interaction: {
        mode: "index",
        intersect: false,
      },

      scales: {
        x: axis(false, true),
        y: annualY,
      },
    },
  });

  /* Revenue by Category */

  charts.category = donut(
    "categoryChart",
    data.categories,
    data.categoryValues,
    "money",
  );

  /* Product Leaders */

  charts.products = horizontal(
    "productsChart",
    data.products,
    data.productValues,
    c.bars,
    true,
  );

  /* Margin vs Discount */

  const points = Array.from({ length: 30 }, (_, i) => ({
    x: 10 + ((i * 17) % 390) / 10,

    y: 4 + ((i * 29) % 260) / 10,
  }));

  const x = axis();

  const y = axis();

  x.min = 0;
  x.max = 50;

  y.min = 0;
  y.max = 35;

  x.title = {
    display: true,
    text: "Profit margin (%)",
    color: c.muted,
  };

  y.title = {
    display: true,
    text: "Discount (%)",
    color: c.muted,
  };

  x.ticks.callback = y.ticks.callback = (v) => v + "%";

  charts.scatter = new Chart($("scatterChart"), {
    type: "scatter",

    data: {
      datasets: [
        {
          label: "Products",

          data: points,

          backgroundColor: c.main + "bb",

          borderColor: c.main,

          pointRadius: 4.5,

          pointHoverRadius: 7,
        },
      ],
    },

    options: {
      ...options("scatter"),

      scales: { x, y },
    },
  });

  /* Customer Segments */

  charts.segment = donut(
    "segmentChart",
    data.segments,
    data.segmentValues,
    "count",
  );

  /* Return Costs */

  charts.returns = horizontal(
    "returnsChart",
    data.returnCategories,
    data.returnValues,
    c.returns,
  );

  /* Interactive Legends */

  seriesLegend("trendLegend", charts.trend);

  seriesLegend("targetLegend", charts.target);

  donutLegend("categoryLegend", "categoryTotal", charts.category, true);

  donutLegend("segmentLegend", "segmentTotal", charts.segment, false);
}

/* =========================================
   INTERACTIVE LEGENDS
========================================= */

function seriesLegend(id, chart) {
  chart.data.datasets.forEach((dataset, i) => {
    const btn = document.createElement("button");

    btn.innerHTML = `
      <i class="${i ? "secondary" : ""}"></i>
      ${dataset.label}
    `;

    btn.setAttribute("aria-pressed", "true");

    btn.onclick = () => {
      const visible = !chart.isDatasetVisible(i);

      chart.setDatasetVisibility(i, visible);

      btn.setAttribute("aria-pressed", visible);

      chart.update();
    };

    $(id).append(btn);
  });
}

function donutLegend(id, totalId, chart, currency) {
  const dataset = chart.data.datasets[0];

  const values = dataset.data;

  const updateTotal = () => {
    const total = sum(values.filter((_, i) => chart.getDataVisibility(i)));

    $(totalId).textContent = currency ? `₹${total.toFixed(1)}M` : number(total);
  };

  chart.data.labels.forEach((label, i) => {
    const btn = document.createElement("button");

    btn.innerHTML = `
      <i style="background:${dataset.backgroundColor[i]}"></i>
      <span>${label}</span>
      <b>${
        currency
          ? ((values[i] / sum(values)) * 100).toFixed(1) + "%"
          : number(values[i])
      }</b>
    `;

    btn.setAttribute("aria-pressed", "true");

    btn.title = currency ? money(values[i]) : number(values[i]);

    btn.onclick = () => {
      chart.toggleDataVisibility(i);

      btn.setAttribute("aria-pressed", chart.getDataVisibility(i));

      updateTotal();

      chart.update();
    };

    $(id).append(btn);
  });

  updateTotal();
}

/* =========================================
   DARK / LIGHT CHART THEME
========================================= */

function recolorCharts() {
  if (!charts.trend) return;

  const c = colors();

  charts.trend.data.datasets[0].borderColor = c.main;

  charts.trend.data.datasets[1].borderColor = c.target;

  charts.target.data.datasets[0].backgroundColor = c.main;

  charts.target.data.datasets[1].backgroundColor = c.target;

  charts.region.data.datasets[0].backgroundColor = c.bars;

  charts.products.data.datasets[0].backgroundColor = c.bars;

  charts.returns.data.datasets[0].backgroundColor = c.returns;

  charts.scatter.data.datasets[0].backgroundColor = c.main + "bb";

  charts.scatter.data.datasets[0].borderColor = c.main;

  ["category", "segment"].forEach((key) => {
    charts[key].data.datasets[0].backgroundColor = c.mix;

    charts[key].data.datasets[0].borderColor = c.surface;

    $(key + "Legend")
      .querySelectorAll("i")
      .forEach((dot, i) => {
        dot.style.background = c.mix[i];
      });
  });

  Object.values(charts).forEach((chart) => {
    Object.values(chart.options.scales || {}).forEach((axis) => {
      if (axis.ticks) axis.ticks.color = c.muted;

      if (axis.grid) axis.grid.color = c.grid;

      if (axis.title) axis.title.color = c.muted;
    });

    const tip = chart.options.plugins.tooltip;

    tip.backgroundColor = dark() ? "#eaf1ff" : "#14274a";

    tip.titleColor = dark() ? "#15233f" : "#fff";

    tip.bodyColor = dark() ? "#344d76" : "#e4edff";

    chart.update("none");
  });
}

/* =========================================
   TOAST NOTIFICATIONS
========================================= */

let timer;

function toast(message) {
  $("toast").textContent = message;

  $("toast").classList.add("show");

  clearTimeout(timer);

  timer = setTimeout(() => {
    $("toast").classList.remove("show");
  }, 2800);
}

/* =========================================
   FILTER HANDLING
========================================= */

function applyFilters(notify = false) {
  const selects = [...$("filters").querySelectorAll("select")];

  const active = selects.filter((select) => select.value !== "all").length;

  selects.forEach((select) => {
    select
      .closest("label")
      .classList.toggle("selected", select.value !== "all");
  });

  $("filterCount").textContent = active;

  $("filterCount").hidden = !active;

  $("filterSummary").textContent = active
    ? `${active} filter${active === 1 ? "" : "s"} selected.`
    : "All preview data shown.";

  $("period").textContent =
    $("yearFilter").value === "all"
      ? "2024 – 2026"
      : $("yearFilter").value + " (selected)";

  if (notify) {
    toast(
      active
        ? "Preview filters updated. Figures remain unchanged."
        : "All filters reset.",
    );
  }
}

/* =========================================
   EXPORT DATASET
========================================= */

function exportDataset() {
  const link = document.createElement("a");

  link.href =
    "https://docs.google.com/spreadsheets/d/1tX4cgYGdHkThe3BF4KBJf5sIQhXy496g/export?format=xlsx";

  link.target = "_blank";

  link.rel = "noopener noreferrer";

  document.body.append(link);

  link.click();

  link.remove();

  toast("Opening the linked Excel workbook…");
}

/* =========================================
   THEME TOGGLE
========================================= */

function themeButton() {
  $("themeToggle").innerHTML = icon(dark() ? "sun" : "moon");

  $("themeToggle").setAttribute(
    "aria-label",
    dark() ? "Switch to light theme" : "Switch to dark theme",
  );

  document.querySelector('meta[name="theme-color"]').content = css("--bg");
}

/* =========================================
   MOBILE NAVIGATION
========================================= */

let navOpen = false;

function toggleNav(open, focus = true) {
  navOpen = open && mobile.matches;

  document.body.classList.toggle("nav-open", navOpen);

  $("overlay").hidden = !navOpen;

  $("sidebar").inert = mobile.matches && !navOpen;

  $("main").inert = navOpen;

  $("menuToggle").setAttribute("aria-expanded", String(navOpen));

  $("menuToggle").setAttribute(
    "aria-label",
    navOpen ? "Close navigation" : "Open navigation",
  );

  $("menuToggle").innerHTML = icon(navOpen ? "close" : "menu");

  if (navOpen) {
    document.querySelector(".nav a.active").focus();
  } else if (focus && mobile.matches) {
    $("menuToggle").focus();
  }
}

function activeNav(id) {
  document.querySelectorAll(".nav a").forEach((link) => {
    const active = link.hash === "#" + id;

    link.classList.toggle("active", active);

    if (active) {
      link.setAttribute("aria-current", "location");

      $("breadcrumb").textContent = link.textContent.trim();
    } else {
      link.removeAttribute("aria-current");
    }
  });
}

function setupNav() {
  const ids = ["overview", "revenue", "products", "customers", "returns"];

  let pause = 0;

  let frame = false;

  document
    .querySelectorAll(".nav a, .brand, .back-top, .footer-brand")
    .forEach((link) => {
      link.addEventListener("click", () => {
        activeNav(link.hash.slice(1));

        pause = performance.now() + 900;

        if (navOpen) toggleNav(false, false);
      });
    });

  addEventListener(
    "scroll",
    () => {
      if (frame) return;

      frame = true;

      requestAnimationFrame(() => {
        frame = false;

        if (performance.now() < pause) return;

        let current = "overview";

        ids.forEach((id) => {
          if ($(id).getBoundingClientRect().top < 155) current = id;
        });

        if (
          current === "returns" &&
          Math.abs(
            $("returns").getBoundingClientRect().top -
              $("customers").getBoundingClientRect().top,
          ) < 10
        ) {
          current = document
            .querySelector('.nav a[href="#returns"]')
            .classList.contains("active")
            ? "returns"
            : "customers";
        }

        activeNav(current);
      });
    },
    { passive: true },
  );

  $("menuToggle").onclick = () => toggleNav(!navOpen);

  $("overlay").onclick = () => toggleNav(false);

  mobile.addEventListener("change", () => toggleNav(false, false));

  addEventListener("keydown", (e) => {
    if (navOpen && e.key === "Escape") toggleNav(false);

    if (navOpen && e.key === "Tab") {
      const links = [...$("sidebar").querySelectorAll("a, button")];

      const first = links[0];

      const last = links.at(-1);

      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();

        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();

        first.focus();
      }
    }
  });

  toggleNav(false, false);

  if (ids.includes(location.hash.slice(1))) activeNav(location.hash.slice(1));
}

/* =========================================
   SCROLL REVEAL ANIMATIONS
========================================= */

function revealCards() {
  if (reduced.matches || !("IntersectionObserver" in window)) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");

          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.08 },
  );

  document.querySelectorAll(".panel").forEach((panel) => {
    if (panel.getBoundingClientRect().top > innerHeight) {
      panel.classList.add("reveal");

      observer.observe(panel);
    }
  });
}

/* =========================================
   APPLICATION INITIALIZATION
========================================= */

document.addEventListener("DOMContentLoaded", () => {
  renderDashboard();

  createCharts();

  setupNav();

  themeButton();

  applyFilters();

  revealCards();

  /* Theme */

  $("themeToggle").onclick = () => {
    document.documentElement.dataset.theme = dark() ? "light" : "dark";

    try {
      localStorage.setItem("cc-theme", document.documentElement.dataset.theme);
    } catch {}

    themeButton();

    recolorCharts();
  };

  /* Collapse Filters */

  $("filterToggle").onclick = () => {
    const expanded = $("filterToggle").getAttribute("aria-expanded") === "true";

    $("filterToggle").setAttribute("aria-expanded", String(!expanded));

    $("filters").hidden = expanded;
  };

  /* Reset Filters */

  $("resetFilters").onclick = () => {
    $("filters")
      .querySelectorAll("select")
      .forEach((select) => {
        select.value = "all";
      });

    applyFilters(true);
  };

  /* Export */

  $("exportBtn").onclick = $("sideExport").onclick = exportDataset;

  $("exportBtn").setAttribute("aria-label", "Export dataset as Excel");
});
