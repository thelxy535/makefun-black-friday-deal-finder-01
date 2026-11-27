// format.js — money and discount maths, in one place so every number on the
// site is computed the same way. Discounts are always derived from the two
// prices a deal carries, never stored, so a card can never claim a
// percentage its own prices do not support.

export function money(value) {
  const fixed = Number(value).toFixed(2);
  const trimmed = fixed.endsWith(".00") ? fixed.slice(0, -3) : fixed;
  const [whole, cents] = trimmed.split(".");
  const grouped = whole.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  return cents ? `$${grouped}.${cents}` : `$${grouped}`;
}

export function discountPercent(deal) {
  if (!deal.was || deal.was <= deal.price) return 0;
  return Math.round(((deal.was - deal.price) / deal.was) * 100);
}

export function savingAmount(deal) {
  return Math.max(0, deal.was - deal.price);
}

export function checkedLabel(iso) {
  // "2026-11-27T15:52:00Z" -> "27 Nov 2026, 15:52 UTC"
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  const day = d.getUTCDate();
  const month = months[d.getUTCMonth()];
  const year = d.getUTCFullYear();
  const hh = String(d.getUTCHours()).padStart(2, "0");
  const mm = String(d.getUTCMinutes()).padStart(2, "0");
  return `${day} ${month} ${year}, ${hh}:${mm} UTC`;
}

export function priceBand(deal) {
  if (deal.price < 100) return "under-100";
  if (deal.price < 300) return "100-300";
  if (deal.price < 1000) return "300-1000";
  return "over-1000";
}

export const PRICE_BANDS = [
  { id: "all", label: "Any price" },
  { id: "under-100", label: "Under $100" },
  { id: "100-300", label: "$100 – $300" },
  { id: "300-1000", label: "$300 – $1,000" },
  { id: "over-1000", label: "Over $1,000" },
];
