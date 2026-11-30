"use strict";

const api = window.ResearchApi;
const insights = window.ResearchInsights;
const searchInput = document.getElementById("search-input");
const categoryFilter = document.getElementById("category-filter");
const list = document.getElementById("index-list");
const startDate = document.getElementById("start-date");
const endDate = document.getElementById("end-date");
const rangeMessage = document.getElementById("range-message");
const seriesStatus = document.getElementById("series-status");
const rangeFields = document.getElementById("range-fields");
const retrySeries = document.getElementById("retry-series");
let indices = [];
let selectedIndex = null;
let selectedValues = [];
let seriesRequest = null;

function renderList() {
  const filtered = api.searchIndices(indices, searchInput.value, categoryFilter.value);
  document.getElementById("record-count").textContent = `${indices.length} indices`;
  document.getElementById("visible-count").textContent = `${filtered.length} shown`;
  list.replaceChildren();
  if (!filtered.length) {
    const empty = document.createElement("li");
    empty.className = "list-empty";
    empty.textContent = indices.length ? "No matching indices." : "No indices available.";
    list.append(empty);
    return;
  }
  for (const index of filtered) {
    const item = document.createElement("li");
    const button = document.createElement("button");
    button.type = "button";
    button.className = "index-row";
    if (selectedIndex === index) button.classList.add("selected");
    button.setAttribute("aria-pressed", String(selectedIndex === index));
    const avatar = document.createElement("span");
    avatar.className = "index-avatar";
    avatar.textContent = "R";
    avatar.setAttribute("aria-hidden", "true");
    const copy = document.createElement("span");
    copy.className = "index-row-copy";
    const name = document.createElement("strong");
    name.textContent = index.name;
    const code = document.createElement("small");
    code.textContent = index.code;
    copy.append(name, code);
    const tag = document.createElement("span");
    tag.className = "row-tag";
    tag.textContent = index.frequency;
    button.append(avatar, copy, tag);
    button.addEventListener("click", () => selectIndex(index));
    item.append(button);
    list.append(item);
  }
}

async function loadCatalogue() {
  const status = document.getElementById("catalogue-status");
  const connection = document.getElementById("connection-status");
  const retry = document.getElementById("retry-catalogue");
  status.textContent = "Loading the index catalogue...";
  connection.textContent = "Connecting";
  retry.hidden = true;
  try {
    indices = await api.getAvailableIndices();
    categoryFilter.replaceChildren(new Option("All categories", ""));
    for (const category of [...new Set(indices.map((index) => index.category))].sort()) {
      categoryFilter.add(new Option(category, category));
    }
    status.textContent = indices.length ? "" : "The API returned an empty catalogue.";
    connection.textContent = "API connected";
  } catch (error) {
    status.textContent = error.message;
    connection.textContent = "API unavailable";
    retry.hidden = false;
  }
  renderList();
}

async function selectIndex(index) {
  if (seriesRequest) seriesRequest.abort();
  const request = new AbortController();
  seriesRequest = request;
  selectedIndex = index;
  selectedValues = [];
  startDate.value = "";
  endDate.value = "";
  rangeMessage.textContent = "";
  seriesStatus.textContent = "Loading index values...";
  rangeFields.disabled = true;
  retrySeries.hidden = true;
  document.getElementById("empty-detail").hidden = true;
  document.getElementById("index-detail").hidden = false;
  document.getElementById("index-name").textContent = index.name;
  document.getElementById("index-code").textContent = index.code;
  document.getElementById("index-category").textContent = index.category;
  document.getElementById("index-frequency").textContent = index.frequency;
  document.getElementById("index-class").textContent = index.classification;
  document.getElementById("index-aggregation").textContent = index.aggregation;
  renderList();
  const selectedRow = list.querySelector(".selected");
  if (selectedRow) selectedRow.focus();
  renderValues([]);
  document.getElementById("no-values").hidden = true;
  try {
    const values = await api.getIndex(index.code, request.signal);
    if (seriesRequest !== request) return;
    selectedValues = values;
    rangeFields.disabled = false;
    seriesStatus.textContent = "";
    renderValues(values);
  } catch (error) {
    if (seriesRequest !== request || error.name === "AbortError") return;
    seriesStatus.textContent = error.message;
    retrySeries.hidden = false;
  }
}

function renderValues(values) {
  document.getElementById("point-count").textContent = `${values.length} ${values.length === 1 ? "point" : "points"}`;
  document.getElementById("no-values").hidden = values.length > 0;
  const body = document.getElementById("values-body");
  body.replaceChildren();
  for (const point of values) {
    const row = document.createElement("tr");
    for (const value of [point.date, point.displayValue]) {
      const cell = document.createElement("td");
      cell.textContent = value;
      row.append(cell);
    }
    body.append(row);
  }
  const chart = document.getElementById("chart");
  chart.replaceChildren();
  chart.hidden = values.length === 0;
  if (!values.length) return;
  const ns = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(ns, "svg");
  svg.setAttribute("viewBox", "0 0 600 150");
  svg.setAttribute("preserveAspectRatio", "none");
  const minimum = values.reduce((min, point) => Math.min(min, point.value), Infinity);
  const maximum = values.reduce((max, point) => Math.max(max, point.value), -Infinity);
  const range = maximum - minimum || 1;
  const positions = values.map((point, i) => ({
    x: values.length === 1 ? 300 : 16 + i * 568 / (values.length - 1),
    y: 130 - (point.value - minimum) * 110 / range
  }));
  const line = document.createElementNS(ns, "polyline");
  line.setAttribute("points", positions.map((point) => `${point.x},${point.y}`).join(" "));
  line.setAttribute("class", "chart-line");
  svg.append(line);
  for (const point of positions) {
    const circle = document.createElementNS(ns, "circle");
    circle.setAttribute("cx", point.x);
    circle.setAttribute("cy", point.y);
    circle.setAttribute("r", "4");
    circle.setAttribute("class", "chart-point");
    svg.append(circle);
  }
  chart.append(svg);
}

function addSvgElement(svg, name, attributes, text) {
  const element = document.createElementNS("http://www.w3.org/2000/svg", name);
  for (const [key, value] of Object.entries(attributes)) element.setAttribute(key, value);
  if (text !== undefined) element.textContent = text;
  svg.append(element);
  return element;
}

function createInsightSvg(containerId) {
  const container = document.getElementById(containerId);
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("viewBox", "0 0 640 220");
  svg.setAttribute("preserveAspectRatio", "none");
  svg.setAttribute("aria-hidden", "true");
  container.replaceChildren(svg);
  return svg;
}

function renderLatencyChart(days) {
  const svg = createInsightSvg("latency-chart");
  const plot = { left: 48, right: 622, top: 16, bottom: 178 };
  const maxLatency = 600;
  for (const tick of [0, 200, 400, 600]) {
    const y = plot.bottom - tick / maxLatency * (plot.bottom - plot.top);
    addSvgElement(svg, "line", {
      x1: plot.left, x2: plot.right, y1: y, y2: y, class: "chart-gridline"
    });
    addSvgElement(svg, "text", {
      x: plot.left - 9, y: y + 4, class: "chart-axis-label", "text-anchor": "end"
    }, String(tick));
  }

  const positions = days.map((day, index) => ({
    day,
    x: plot.left + index * (plot.right - plot.left) / (days.length - 1),
    y: plot.bottom - day.p95LatencyMs / maxLatency * (plot.bottom - plot.top)
  }));
  addSvgElement(svg, "polyline", {
    points: positions.map((point) => `${point.x},${point.y}`).join(" "),
    class: "latency-line"
  });
  for (const point of positions) {
    const circle = addSvgElement(svg, "circle", {
      cx: point.x, cy: point.y, r: 4, class: "latency-point"
    });
    addSvgElement(circle, "title", {}, `${point.day.day}: ${point.day.p95LatencyMs} ms`);
    addSvgElement(svg, "text", {
      x: point.x, y: plot.bottom + 22, class: "chart-axis-label", "text-anchor": "middle"
    }, point.day.day);
  }
}

function renderAccessChart(days) {
  const svg = createInsightSvg("access-chart");
  const plot = { left: 48, right: 622, top: 16, bottom: 178 };
  const maxRequests = 240;
  const barWidth = 38;
  for (const tick of [0, 60, 120, 180, 240]) {
    const y = plot.bottom - tick / maxRequests * (plot.bottom - plot.top);
    addSvgElement(svg, "line", {
      x1: plot.left, x2: plot.right, y1: y, y2: y, class: "chart-gridline"
    });
    addSvgElement(svg, "text", {
      x: plot.left - 9, y: y + 4, class: "chart-axis-label", "text-anchor": "end"
    }, String(tick));
  }

  const step = (plot.right - plot.left) / days.length;
  for (const [index, day] of days.entries()) {
    const x = plot.left + step * index + (step - barWidth) / 2;
    const allowedHeight = day.allowed / maxRequests * (plot.bottom - plot.top);
    const deniedHeight = day.denied / maxRequests * (plot.bottom - plot.top);
    const allowed = addSvgElement(svg, "rect", {
      x, y: plot.bottom - allowedHeight, width: barWidth, height: allowedHeight, class: "access-allowed"
    });
    addSvgElement(allowed, "title", {}, `${day.day}: ${day.allowed} allowed requests`);
    const denied = addSvgElement(svg, "rect", {
      x, y: plot.bottom - allowedHeight - deniedHeight, width: barWidth, height: deniedHeight, class: "access-denied"
    });
    addSvgElement(denied, "title", {}, `${day.day}: ${day.denied} denied requests`);
    addSvgElement(svg, "text", {
      x: x + barWidth / 2, y: plot.bottom + 22, class: "chart-axis-label", "text-anchor": "middle"
    }, day.day);
  }
}

function renderInsights() {
  const summary = insights.summarize();
  const formatter = new Intl.NumberFormat("en-GB");
  document.getElementById("insights-period").textContent = insights.sampleData.periodLabel;
  document.getElementById("metric-requests").textContent = formatter.format(summary.requests);
  document.getElementById("metric-latency").textContent = `${formatter.format(summary.p95LatencyMs)} ms`;
  document.getElementById("metric-availability").textContent = `${summary.availabilityPercent.toFixed(1)}%`;
  document.getElementById("metric-error-rate").textContent = `${summary.errorRatePercent.toFixed(1)}%`;
  document.getElementById("metric-users").textContent = formatter.format(summary.activeUsers);
  document.getElementById("metric-allowed").textContent = formatter.format(summary.allowed);
  document.getElementById("metric-denied").textContent = formatter.format(summary.denied);
  document.getElementById("metric-denial-rate").textContent = `${summary.denialRatePercent.toFixed(1)}%`;
  renderLatencyChart(insights.sampleData.days);
  renderAccessChart(insights.sampleData.days);
}

searchInput.addEventListener("input", renderList);
categoryFilter.addEventListener("change", renderList);
document.getElementById("retry-catalogue").addEventListener("click", loadCatalogue);
retrySeries.addEventListener("click", () => selectIndex(selectedIndex));
document.getElementById("range-form").addEventListener("submit", (event) => {
  event.preventDefault();
  if (startDate.value && endDate.value && startDate.value > endDate.value) {
    rangeMessage.textContent = "The start date must be on or before the end date.";
    return;
  }
  rangeMessage.textContent = "";
  renderValues(api.filterValues(selectedValues, startDate.value, endDate.value));
});
document.getElementById("clear-dates").addEventListener("click", () => {
  startDate.value = "";
  endDate.value = "";
  rangeMessage.textContent = "";
  renderValues(selectedValues);
});
document.getElementById("theme-toggle").addEventListener("click", (event) => {
  const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  document.documentElement.dataset.theme = next;
  const label = next === "dark" ? "Light theme" : "Dark theme";
  event.currentTarget.textContent = label;
  event.currentTarget.setAttribute("aria-label", `Switch to ${next === "dark" ? "light" : "dark"} theme`);
});

renderInsights();
loadCatalogue();
