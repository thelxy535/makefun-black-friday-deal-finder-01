// filters.js — search, filtering and sorting for the deal board.
// Pure functions over the deals array: app.js holds the current filter
// state, this file decides which deals match it and in what order.

import { discountPercent, priceBand, savingAmount } from "./format.js";
import { dealScore } from "./verdict.js";

export const SORTS = [
  { id: "score", label: "Best deals first" },
  { id: "discount", label: "Biggest discount %" },
  { id: "saving", label: "Biggest saving $" },
  { id: "price-low", label: "Price: low to high" },
  { id: "price-high", label: "Price: high to low" },
];

export function emptyFilters() {
  return {
    query: "",
    category: "All",
    store: "All",
    minDiscount: 0,
    band: "all",
    favouritesOnly: false,
    sort: "score",
  };
}

export function categoriesOf(deals) {
  return ["All", ...new Set(deals.map((d) => d.category))];
}

export function storesOf(deals) {
  return ["All", ...new Set(deals.map((d) => d.store))];
}

export function matches(deal, filters, favouriteIds) {
  if (filters.category !== "All" && deal.category !== filters.category) return false;
  if (filters.store !== "All" && deal.store !== filters.store) return false;
  if (filters.minDiscount > 0 && discountPercent(deal) < filters.minDiscount) return false;
  if (filters.band !== "all" && priceBand(deal) !== filters.band) return false;
  if (filters.favouritesOnly && !favouriteIds.includes(deal.id)) return false;
  const q = filters.query.trim().toLowerCase();
  if (q) {
    const haystack = `${deal.title} ${deal.store} ${deal.category}`.toLowerCase();
    if (!q.split(/\s+/).every((word) => haystack.includes(word))) return false;
  }
  return true;
}

export function applyFilters(deals, filters, favouriteIds) {
  const list = deals.filter((d) => matches(d, filters, favouriteIds));
  const by = {
    score: (a, b) => dealScore(b) - dealScore(a) || discountPercent(b) - discountPercent(a),
    discount: (a, b) => discountPercent(b) - discountPercent(a),
    saving: (a, b) => savingAmount(b) - savingAmount(a),
    "price-low": (a, b) => a.price - b.price,
    "price-high": (a, b) => b.price - a.price,
  };
  return list.sort(by[filters.sort] ?? by.score);
}

// The same product offered by other stores in this board, cheapest first —
// what powers the "also at" line on a card and the compare suggestions.
export function siblingsOf(deals, deal) {
  return deals
    .filter((d) => d.group === deal.group && d.id !== deal.id)
    .sort((a, b) => a.price - b.price);
}
