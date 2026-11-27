// cards.js — how a deal looks: the board card, the detail page and the
// compare table. Pure string builders; app.js puts their output on the page
// and wires the buttons. Product tiles are CSS blocks with the product's
// initials — the site loads no images at all, so nothing can be broken,
// borrowed or fetched from elsewhere.

import { checkedLabel, discountPercent, money, savingAmount } from "./format.js";
import { siblingsOf } from "./filters.js";
import { verdictExplanation, verdictInfo } from "./verdict.js";

export function esc(text) {
  return String(text)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function initials(title) {
  const words = title.replace(/[^A-Za-z0-9 ]/g, " ").split(/\s+/).filter(Boolean);
  const picks = words.filter((w) => /^[A-Z0-9]/.test(w)).slice(0, 2);
  return (picks.length ? picks : words.slice(0, 2)).map((w) => w[0]).join("").toUpperCase() || "BF";
}

const TILE_HUES = [18, 42, 96, 160, 205, 258, 320];
export function tileHue(deal) {
  let sum = 0;
  for (const ch of deal.group) sum += ch.charCodeAt(0);
  return TILE_HUES[sum % TILE_HUES.length];
}

export function tileHtml(deal, big = false) {
  return `<div class="tile${big ? " tile-big" : ""}" style="--hue:${tileHue(deal)}" aria-hidden="true">
    <span>${esc(initials(deal.title))}</span><small>${esc(deal.category)}</small></div>`;
}

export function cardHtml(deal, allDeals, state) {
  const pct = discountPercent(deal);
  const info = verdictInfo(deal);
  const siblings = siblingsOf(allDeals, deal);
  const alsoAt = siblings.length
    ? `<p class="also-at">Also at ${siblings
        .map((s) => `<a href="#/deal/${s.id}">${esc(s.store)} · ${money(s.price)}</a>`)
        .join(" · ")}</p>`
    : "";
  const fav = state.favourites.includes(deal.id);
  const cmp = state.compare.includes(deal.id);
  return `<article class="card" data-id="${deal.id}">
    <a class="card-main" href="#/deal/${deal.id}">
      ${tileHtml(deal)}
      <div class="card-body">
        <p class="card-top"><span class="store">${esc(deal.store)}</span>
          <span class="badge tone-${info.tone}">${esc(info.badge)}</span></p>
        <h3>${esc(deal.title)}</h3>
        <p class="prices"><strong>${money(deal.price)}</strong>
          <s>${money(deal.was)}</s>
          <span class="off">${pct}% off · save ${money(savingAmount(deal))}</span></p>
        <p class="checked">Checked ${esc(checkedLabel(deal.checked))}</p>
        ${alsoAt}
      </div>
    </a>
    <div class="card-actions">
      <button type="button" class="mini fav${fav ? " on" : ""}" data-action="fav" data-id="${deal.id}">
        ${fav ? "★ Saved" : "☆ Save"}</button>
      <button type="button" class="mini cmp${cmp ? " on" : ""}" data-action="compare" data-id="${deal.id}">
        ${cmp ? "✓ Comparing" : "+ Compare"}</button>
      <a class="mini go" href="${esc(deal.url)}" target="_blank" rel="noopener">View at ${esc(deal.store)} →</a>
    </div>
  </article>`;
}

export function detailHtml(deal, allDeals) {
  const pct = discountPercent(deal);
  const info = verdictInfo(deal);
  const siblings = siblingsOf(allDeals, deal);
  const compareRows = siblings.length
    ? `<section class="panel"><h2>Same product, other stores</h2>
        <table class="mini-table"><thead><tr><th>Store</th><th>Price</th><th>Was</th><th>Off</th></tr></thead>
        <tbody>
          <tr class="here"><td>${esc(deal.store)} (this deal)</td><td>${money(deal.price)}</td><td>${money(deal.was)}</td><td>${pct}%</td></tr>
          ${siblings
            .map(
              (s) => `<tr><td><a href="#/deal/${s.id}">${esc(s.store)}</a></td><td>${money(s.price)}</td>
                <td>${money(s.was)}</td><td>${discountPercent(s)}%</td></tr>`,
            )
            .join("")}
        </tbody></table></section>`
    : "";
  return `<p class="crumb"><a href="#/">← All deals</a></p>
  <article class="detail">
    ${tileHtml(deal, true)}
    <div class="detail-body">
      <p class="card-top"><span class="store">${esc(deal.store)}</span>
        <span class="badge tone-${info.tone}">${esc(info.badge)}</span>
        <span class="cat">${esc(deal.category)}</span></p>
      <h1>${esc(deal.title)}</h1>
      <p class="prices big"><strong>${money(deal.price)}</strong> <s>${money(deal.was)}</s>
        <span class="off">${pct}% off · you save ${money(savingAmount(deal))}</span></p>
      <p class="verdict-box tone-${info.tone}"><strong>Is it really a deal?</strong> ${esc(verdictExplanation(deal))}</p>
      <dl class="facts">
        <dt>Price checked</dt><dd>${esc(checkedLabel(deal.checked))}</dd>
        <dt>Where the price was read</dt><dd>${esc(deal.source)}</dd>
        <dt>Store link</dt><dd><a href="${esc(deal.url)}" target="_blank" rel="noopener">Search for this product at ${esc(deal.store)} →</a></dd>
      </dl>
      <div class="card-actions">
        <button type="button" class="mini" data-action="fav" data-id="${deal.id}">☆ Save for later</button>
        <button type="button" class="mini" data-action="compare" data-id="${deal.id}">+ Add to compare</button>
      </div>
    </div>
  </article>
  ${compareRows}
  <section class="panel note-panel"><h2>How to use this price</h2>
    <p>Prices were read from published deal roundups on Black Friday, 27 November 2026, and can move or sell out.
    Open the store link and confirm the price in your cart before you pay — the store's price at checkout is the final word.</p>
  </section>`;
}

export function compareHtml(selected, allDeals) {
  if (selected.length < 2) {
    return `<p class="crumb"><a href="#/">← All deals</a></p>
    <section class="panel"><h1>Compare deals</h1>
    <p>Pick at least two deals with the “+ Compare” button on any card and they will sit side by side here.
    Comparing the same product across stores is the fastest way to spot the store that is really cheapest.</p></section>`;
  }
  const cheapest = selected.reduce((a, b) => (b.price < a.price ? b : a));
  const deepest = selected.reduce((a, b) => (discountPercent(b) > discountPercent(a) ? b : a));
  const cells = (fn) => selected.map(fn).join("");
  const row = (label, fn) => `<tr><th>${label}</th>${cells(fn)}</tr>`;
  return `<p class="crumb"><a href="#/">← All deals</a></p>
  <section class="panel compare-panel"><h1>Compare deals</h1>
  <table class="compare-table"><tbody>
    ${row("Product", (d) => `<td>${tileHtml(d)}<strong>${esc(d.title)}</strong></td>`)}
    ${row("Store", (d) => `<td>${esc(d.store)}${d.id === cheapest.id ? ' <span class="win">cheapest</span>' : ""}</td>`)}
    ${row("Sale price", (d) => `<td class="num">${money(d.price)}</td>`)}
    ${row("Usual price", (d) => `<td class="num">${money(d.was)}</td>`)}
    ${row("Discount", (d) => `<td class="num">${discountPercent(d)}%${d.id === deepest.id ? ' <span class="win">deepest cut</span>' : ""}</td>`)}
    ${row("You save", (d) => `<td class="num">${money(savingAmount(d))}</td>`)}
    ${row("Verdict", (d) => `<td><span class="badge tone-${verdictInfo(d).tone}">${esc(verdictInfo(d).badge)}</span></td>`)}
    ${row("Checked", (d) => `<td>${esc(checkedLabel(d.checked))}</td>`)}
    ${row("Buy", (d) => `<td><a href="${esc(d.url)}" target="_blank" rel="noopener">View at ${esc(d.store)} →</a></td>`)}
  </tbody></table>
  <p><button type="button" class="mini" data-action="clear-compare">Clear comparison</button></p>
  </section>`;
}
