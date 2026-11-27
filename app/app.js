// app.js — the page itself: header stats, the filter bar, the three views
// (deal board, one deal, compare) and the compare tray. Views are chosen by
// the hash — #/ is the board, #/deal/<id> one deal, #/compare the tray — so
// every view has a link that can be shared or screenshotted as-is.

import { CHECKED_LABEL, deals } from "./data.js";
import { PRICE_BANDS, discountPercent, money } from "./format.js";
import { SORTS, applyFilters, categoriesOf, emptyFilters, storesOf } from "./filters.js";
import { cardHtml, compareHtml, detailHtml, esc } from "./cards.js";
import {
  clearCompare,
  getCompare,
  getFavourites,
  isCompared,
  setCompare,
  toggleCompare,
  toggleFavourite,
} from "./store.js";

const root = document.getElementById("app");
const filters = emptyFilters();
let notice = "";

function state() {
  return { favourites: getFavourites(), compare: getCompare() };
}

function headerStats() {
  const stores = new Set(deals.map((d) => d.store)).size;
  const avg = Math.round(deals.reduce((sum, d) => sum + discountPercent(d), 0) / deals.length);
  const top = [...deals].sort((a, b) => discountPercent(b) - discountPercent(a))[0];
  return `<div class="stats">
    <div><strong>${deals.length}</strong><span>checked deals</span></div>
    <div><strong>${stores}</strong><span>stores</span></div>
    <div><strong>${avg}%</strong><span>average discount</span></div>
    <div><strong>${discountPercent(top)}% off</strong><span>deepest: ${esc(top.title)}</span></div>
  </div>`;
}

function filterBar() {
  const cats = categoriesOf(deals)
    .map((c) => `<option value="${esc(c)}"${filters.category === c ? " selected" : ""}>${esc(c)}</option>`)
    .join("");
  const stores = storesOf(deals)
    .map((s) => `<option value="${esc(s)}"${filters.store === s ? " selected" : ""}>${esc(s)}</option>`)
    .join("");
  const bands = PRICE_BANDS.map(
    (b) => `<option value="${b.id}"${filters.band === b.id ? " selected" : ""}>${b.label}</option>`,
  ).join("");
  const sorts = SORTS.map(
    (s) => `<option value="${s.id}"${filters.sort === s.id ? " selected" : ""}>${s.label}</option>`,
  ).join("");
  const discounts = [0, 20, 30, 40, 50]
    .map(
      (n) =>
        `<option value="${n}"${filters.minDiscount === n ? " selected" : ""}>${n === 0 ? "Any discount" : `${n}% off or more`}</option>`,
    )
    .join("");
  return `<form class="filters" id="filters">
    <label class="grow">Search
      <input id="f-query" type="search" placeholder="Try: headphones, OLED, Switch…" value="${esc(filters.query)}"></label>
    <label>Category <select id="f-category">${cats}</select></label>
    <label>Store <select id="f-store">${stores}</select></label>
    <label>Discount <select id="f-discount">${discounts}</select></label>
    <label>Price <select id="f-band">${bands}</select></label>
    <label>Sort <select id="f-sort">${sorts}</select></label>
    <label class="check"><input id="f-favs" type="checkbox"${filters.favouritesOnly ? " checked" : ""}> Saved only</label>
  </form>`;
}

function trayHtml() {
  const cmp = getCompare();
  if (!cmp.length) return "";
  const items = cmp
    .map((id) => deals.find((d) => d.id === id))
    .filter(Boolean)
    .map((d) => `<span class="tray-item">${esc(d.store)} · ${esc(d.title)} — ${money(d.price)}</span>`)
    .join("");
  return `<div class="tray"><div class="tray-items">${items}</div>
    <a class="mini go" href="#/compare">Compare ${cmp.length} deal${cmp.length === 1 ? "" : "s"} →</a></div>`;
}

function boardView() {
  const list = applyFilters(deals, filters, getFavourites());
  const cards = list.length
    ? list.map((d) => cardHtml(d, deals, state())).join("")
    : `<p class="empty">No deals match those filters. Loosen the discount or price filter, or clear the search.</p>`;
  root.innerHTML = `${headerStats()}${filterBar()}
    ${notice ? `<p class="notice">${esc(notice)}</p>` : ""}
    <p class="count">${list.length} of ${deals.length} deals · ${esc(CHECKED_LABEL)}</p>
    <section class="grid">${cards}</section>${trayHtml()}`;
  wireFilters();
}

function wireFilters() {
  const form = document.getElementById("filters");
  if (!form) return;
  form.addEventListener("submit", (e) => e.preventDefault());
  const on = (id, key, parse = (v) => v) => {
    const el = document.getElementById(id);
    el.addEventListener("input", () => {
      filters[key] = parse(el.type === "checkbox" ? el.checked : el.value);
      rerender(false);
    });
  };
  on("f-query", "query");
  on("f-category", "category");
  on("f-store", "store");
  on("f-discount", "minDiscount", Number);
  on("f-band", "band");
  on("f-sort", "sort");
  on("f-favs", "favouritesOnly");
}

function rerender(keepNotice = true) {
  if (!keepNotice) notice = "";
  route();
}

function route() {
  const hash = location.hash || "#/";
  const dealMatch = hash.match(/^#\/deal\/(.+)$/);
  if (dealMatch) {
    const deal = deals.find((d) => d.id === dealMatch[1]);
    root.innerHTML = deal ? detailHtml(deal, deals) + trayHtml() : `<p class="empty">That deal is not on the board. <a href="#/">Back to all deals</a></p>`;
    return;
  }
  if (hash.startsWith("#/compare")) {
    const shared = hash.match(/^#\/compare\/(.+)$/);
    if (shared) {
      const ids = shared[1].split(",").filter((id) => deals.some((d) => d.id === id));
      if (ids.length >= 2) setCompare(ids);
    }
    const selected = getCompare()
      .map((id) => deals.find((d) => d.id === id))
      .filter(Boolean);
    root.innerHTML = compareHtml(selected, deals);
    return;
  }
  boardView();
}

document.addEventListener("click", (event) => {
  const button = event.target.closest("[data-action]");
  if (!button) return;
  const { action, id } = button.dataset;
  if (action === "fav") {
    toggleFavourite(id);
    rerender();
  } else if (action === "compare") {
    const wasIn = isCompared(id);
    const nowIn = toggleCompare(id);
    notice = !wasIn && !nowIn ? "Compare holds up to 3 deals — remove one to add another." : "";
    route();
  } else if (action === "clear-compare") {
    clearCompare();
    rerender();
  }
});

window.addEventListener("hashchange", route);
route();
