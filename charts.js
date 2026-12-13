// Hand-built SVG charts with hover tooltips. No libraries, so the site loads instantly.
const NS = "http://www.w3.org/2000/svg";
const tip = document.getElementById("tooltip");

// Weekly U.S. gasoline demand, thousand barrels per day (EIA). Forecast and baseline from the Sunoco project.
const GAS = {
  dates: ["2026-01-02","2026-01-09","2026-01-16","2026-01-23","2026-01-30","2026-02-06","2026-02-13","2026-02-20","2026-02-27","2026-03-06","2026-03-13","2026-03-20","2026-03-27","2026-04-03","2026-04-10","2026-04-17","2026-04-24","2026-05-01","2026-05-08","2026-05-15","2026-05-22","2026-05-29","2026-06-05","2026-06-12","2026-06-19","2026-06-26","2026-07-03","2026-07-10","2026-07-17","2026-07-24","2026-07-31","2026-08-07","2026-08-14","2026-08-21","2026-08-28","2026-09-04"],
  actual: [8170,8304,7834,8757,8153,8300,8749,8733,8292,9241,8728,8924,8686,8564,9088,9055,9104,8813,8754,8767,9256,8594,8731,9212,8775,9131,8845,8844,8947,9041,9031,8964,8689,9043,8922,8551],
  model: [8362.4,8153.2,8175.4,8250.6,8372.4,8356.7,8329.1,8476.3,8623.3,8696.6,8725.6,8691.8,8664.0,8750.5,8754.3,8758.7,8727.9,8839.0,8912.1,8971.4,8919.7,8898.5,8861.9,8908.3,9016.0,8974.5,8941.4,8897.0,8895.9,8925.6,8978.2,9005.0,8957.3,8920.4,8860.6,8741.0],
  baseline: [9367.1,9367.9,9368.7,9369.5,9370.3,9371.1,9371.9,9372.7,9373.5,9374.3,9375.0,9375.8,9376.6,9377.4,9378.2,9379.0,9379.8,9380.6,9381.4,9382.2,9383.0,9383.8,9384.6,9385.4,9386.2,9387.0,9387.7,9388.5,9389.3,9390.1,9390.9,9391.7,9392.5,9393.3,9394.1,9394.9],
};
// Admissions test set: actual enrollment rate (%) by tenth of predicted likelihood
const DECILES = [394/515, 253/514, 192/514, 125/514, 82/514, 42/515, 31/514, 24/514, 22/514, 5/515].map((r) => r * 100);
const OVERALL = 1170 / 5143 * 100;
// Shipping project: MAPE on the professor's 2,807 unseen Test packages
const SHIP = [
  { label: "FedEx rate card from XYZ's contract", v: 22.54, cls: "bar-baseline" },
  { label: "My model alone", v: 17.99, cls: "bar-context" },
  { label: "Teammate's model alone", v: 17.40, cls: "bar-context" },
  { label: "Final: both models + hazmat rule", v: 17.08, cls: "bar", strong: true },
];

const el = (tag, attrs = {}, parent) => {
  const n = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
  if (parent) parent.appendChild(n);
  return n;
};
const fmt = (n) => Math.round(n).toLocaleString("en-US");
const monthName = (d) => new Date(d + "T00:00:00").toLocaleDateString("en-US", { month: "short", day: "numeric" });

function showTip(html, x, y) {
  tip.innerHTML = html;
  tip.hidden = false;
  const r = tip.getBoundingClientRect();
  let left = x + 14, top = y - r.height - 12;
  if (left + r.width > window.innerWidth - 8) left = x - r.width - 14;
  if (top < 8) top = y + 16;
  tip.style.left = left + "px";
  tip.style.top = top + "px";
}
const hideTip = () => { tip.hidden = true; };

function gasChart(host, animate) {
  host.innerHTML = "";
  const W = host.clientWidth, narrow = W < 560;
  const H = narrow ? 300 : 380, m = { t: 16, r: narrow ? 12 : 92, b: 30, l: 48 };
  const svg = el("svg", { viewBox: `0 0 ${W} ${H}`, "aria-hidden": "true" }, host);
  const n = GAS.dates.length, yMin = 7700, yMax = 9500;
  const x = (i) => m.l + (i / (n - 1)) * (W - m.l - m.r);
  const y = (v) => m.t + (1 - (v - yMin) / (yMax - yMin)) * (H - m.t - m.b);

  const grid = el("g", { class: "grid" }, svg), axis = el("g", { class: "axis" }, svg);
  for (let v = 7800; v <= 9400; v += 400) {
    el("line", { x1: m.l, x2: W - m.r, y1: y(v), y2: y(v) }, grid);
    el("text", { x: m.l - 8, y: y(v) + 4, "text-anchor": "end" }, axis).textContent = (v / 1000).toFixed(1) + "M";
  }
  GAS.dates.forEach((d, i) => {
    if (Number(d.slice(8)) <= 7) {  // first week of each month
      el("text", { x: x(i), y: H - 8, "text-anchor": "middle" }, axis).textContent =
        new Date(d + "T00:00:00").toLocaleDateString("en-US", { month: "short" });
    }
  });

  const path = (arr) => arr.map((v, i) => `${i ? "L" : "M"}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join("");
  el("path", { d: path(GAS.baseline), class: "line-baseline" }, svg);
  el("path", { d: path(GAS.actual), class: "line-actual" }, svg);
  GAS.actual.forEach((v, i) => el("circle", { cx: x(i), cy: y(v), r: narrow ? 3 : 4, class: "dot-actual" }, svg));
  const model = el("path", { d: path(GAS.model), class: "line-model" }, svg);
  if (animate) { model.style.setProperty("--len", model.getTotalLength()); model.classList.add("draw"); }

  if (!narrow) {
    const lab = (txt, v) => { const t = el("text", { x: W - m.r + 10, y: y(v) + 4, class: "ref-label" }, svg); t.textContent = txt; };
    lab("Baseline", GAS.baseline[n - 1]);
    lab("Forecast", GAS.model[n - 1] + 40);
    lab("Actual", GAS.actual[n - 1] - 60);
  }

  const rule = el("line", { y1: m.t, y2: H - m.b, class: "hover-rule", visibility: "hidden" }, svg);
  const hit = el("rect", { x: m.l, y: m.t, width: W - m.l - m.r, height: H - m.t - m.b, class: "hit" }, svg);
  const move = (e) => {
    const box = svg.getBoundingClientRect();
    const px = (e.clientX - box.left) * (W / box.width);
    const i = Math.max(0, Math.min(n - 1, Math.round(((px - m.l) / (W - m.l - m.r)) * (n - 1))));
    rule.setAttribute("x1", x(i)); rule.setAttribute("x2", x(i)); rule.setAttribute("visibility", "visible");
    const a = GAS.actual[i], f = GAS.model[i], b = GAS.baseline[i];
    const err = (p) => (Math.abs(p - a) / a * 100).toFixed(1);
    showTip(`<b>Week ending ${monthName(GAS.dates[i])}</b><br>Actual: ${fmt(a)}K bbl/day<br>Forecast: ${fmt(f)}K (off ${err(f)}%)<br>Baseline: ${fmt(b)}K (off ${err(b)}%)`, e.clientX, e.clientY);
  };
  hit.addEventListener("pointermove", move);
  hit.addEventListener("pointerleave", () => { rule.setAttribute("visibility", "hidden"); hideTip(); });
}

function decileChart(host) {
  host.innerHTML = "";
  const W = host.clientWidth, narrow = W < 560;
  const H = narrow ? 260 : 320, m = { t: 22, r: 12, b: 44, l: 40 };
  const svg = el("svg", { viewBox: `0 0 ${W} ${H}`, "aria-hidden": "true" }, host);
  const y = (v) => m.t + (1 - v / 80) * (H - m.t - m.b);
  const slot = (W - m.l - m.r) / 10, bw = Math.max(10, slot - (narrow ? 6 : 14));

  const grid = el("g", { class: "grid" }, svg), axis = el("g", { class: "axis" }, svg);
  for (let v = 0; v <= 80; v += 20) {
    el("line", { x1: m.l, x2: W - m.r, y1: y(v), y2: y(v) }, grid);
    el("text", { x: m.l - 8, y: y(v) + 4, "text-anchor": "end" }, axis).textContent = v + "%";
  }
  DECILES.forEach((v, i) => {
    const cx = m.l + slot * i + slot / 2;
    const g = el("g", {}, svg);
    const hit = el("rect", { x: cx - slot / 2, y: m.t, width: slot, height: H - m.t - m.b, class: "bar-hit" }, g);
    // Rounded top, square base anchored to the axis
    const x0 = cx - bw / 2, x1 = cx + bw / 2, top = y(v), base = y(0), r = Math.min(3, (base - top) / 2);
    const bar = el("path", { d: `M${x0},${base}V${top + r}Q${x0},${top} ${x0 + r},${top}H${x1 - r}Q${x1},${top} ${x1},${top + r}V${base}Z`, class: "bar" }, g);
    el("text", { x: cx, y: y(v) - 6, "text-anchor": "middle", class: "bar-label" }, g).textContent = Math.round(v) + "%";
    el("text", { x: cx, y: H - m.b + 18, "text-anchor": "middle", class: "axis-tick" }, axis).textContent = i + 1;
    const label = i === 0 ? "most likely to enroll" : i === 9 ? "least likely to enroll" : "";
    hit.addEventListener("pointermove", (e) => {
      bar.classList.add("is-active");
      showTip(`<b>Tenth ${i + 1}${label ? ", " + label : ""}</b><br>${v.toFixed(1)}% enrolled<br>vs. ${OVERALL.toFixed(1)}% of all admits`, e.clientX, e.clientY);
    });
    hit.addEventListener("pointerleave", () => { bar.classList.remove("is-active"); hideTip(); });
  });
  el("line", { x1: m.l, x2: W - m.r, y1: y(OVERALL), y2: y(OVERALL), class: "ref-line" }, svg);
  el("text", { x: W - m.r, y: y(OVERALL) - 6, "text-anchor": "end", class: "ref-label" }, svg).textContent = "All admits: 23%";
  el("text", { x: m.l, y: H - 4, class: "ref-label" }, axis).textContent = "Most likely to enroll";
  el("text", { x: W - m.r, y: H - 4, "text-anchor": "end", class: "ref-label" }, axis).textContent = "Least likely";
}

function shipChart(host) {
  host.innerHTML = "";
  const W = host.clientWidth, narrow = W < 560;
  const rowH = narrow ? 52 : 40, labelW = narrow ? 0 : 250;
  const m = { t: 8, r: 56, b: 28, l: narrow ? 0 : labelW };
  const H = m.t + m.b + rowH * SHIP.length;
  const svg = el("svg", { viewBox: `0 0 ${W} ${H}`, "aria-hidden": "true" }, host);
  const x = (v) => m.l + (v / 25) * (W - m.l - m.r);

  const grid = el("g", { class: "grid" }, svg), axis = el("g", { class: "axis" }, svg);
  for (let v = 0; v <= 25; v += 5) {
    el("line", { x1: x(v), x2: x(v), y1: m.t, y2: H - m.b }, grid);
    el("text", { x: x(v), y: H - 8, "text-anchor": "middle" }, axis).textContent = v + "%";
  }
  SHIP.forEach((d, i) => {
    const top = m.t + i * rowH, bh = narrow ? 14 : 16;
    const by = narrow ? top + rowH - bh - 8 : top + (rowH - bh) / 2;
    const g = el("g", {}, svg);
    const hit = el("rect", { x: 0, y: top, width: W, height: rowH, class: "bar-hit" }, g);
    // Square end on the axis, rounded data end
    const x0 = x(0), x1 = x(d.v), r = 3;
    const bar = el("path", { d: `M${x0},${by}H${x1 - r}Q${x1},${by} ${x1},${by + r}V${by + bh - r}Q${x1},${by + bh} ${x1 - r},${by + bh}H${x0}Z`, class: d.cls }, g);
    const lab = el("text", narrow ? { x: x0, y: by - 6, class: "row-label" } : { x: m.l - 12, y: by + bh / 2 + 4.5, "text-anchor": "end", class: "row-label" }, g);
    lab.textContent = d.label;
    const val = el("text", { x: x1 + 8, y: by + bh / 2 + 4.5, class: "bar-label" }, g);
    val.textContent = d.v.toFixed(2) + "%";
    if (d.strong) { lab.classList.add("strong"); val.classList.add("strong"); }
    hit.addEventListener("pointermove", (e) => {
      const gap = SHIP[0].v - d.v;
      showTip(`<b>${d.label}</b><br>${d.v.toFixed(2)}% average error` + (i ? `<br>${gap.toFixed(2)} points below the rate card` : ""), e.clientX, e.clientY);
    });
    hit.addEventListener("pointerleave", hideTip);
  });
}

const shipHost = document.getElementById("ship-chart");
const gasHost = document.getElementById("gas-chart");
const decHost = document.getElementById("decile-chart");
gasChart(gasHost, true);
decileChart(decHost);
if (shipHost) shipChart(shipHost);
let lastW = window.innerWidth;
window.addEventListener("resize", () => {
  if (window.innerWidth === lastW) return;
  lastW = window.innerWidth;
  gasChart(gasHost, false);
  decileChart(decHost);
  if (shipHost) shipChart(shipHost);
});

// Accessible table views of the charts
function fillTable(id, head, rows) {
  const t = document.getElementById(id);
  if (!t) return;
  t.innerHTML = `<thead><tr>${head.map((h) => `<th scope="col">${h}</th>`).join("")}</tr></thead><tbody>` +
    rows.map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join("")}</tr>`).join("") + "</tbody>";
}
fillTable("gas-table", ["Week ending", "Actual", "Forecast", "Baseline"],
  GAS.dates.map((d, i) => [monthName(d), fmt(GAS.actual[i]), fmt(GAS.model[i]), fmt(GAS.baseline[i])]));
fillTable("decile-table", ["Tenth (1 = most likely)", "Enrolled"], DECILES.map((v, i) => [i + 1, v.toFixed(1) + "%"]));
fillTable("ship-table", ["Prediction", "Average error"], SHIP.map((d) => [d.label, d.v.toFixed(2) + "%"]));
