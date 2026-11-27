// store.js — the shopper's own lists: favourites and the compare tray.
// Both live in localStorage on the shopper's device only; nothing is sent
// anywhere, and the site works the same with storage unavailable (the lists
// simply last for the visit instead).

const FAV_KEY = "bfdeals.favourites.v1";
const CMP_KEY = "bfdeals.compare.v1";
export const COMPARE_LIMIT = 3;

function readList(key) {
  try {
    const raw = localStorage.getItem(key);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter((x) => typeof x === "string") : [];
  } catch {
    return [];
  }
}

function writeList(key, list) {
  try {
    localStorage.setItem(key, JSON.stringify(list));
  } catch {
    // Storage full or blocked: the in-memory list still works for the visit.
  }
}

let favourites = readList(FAV_KEY);
let compare = readList(CMP_KEY).slice(0, COMPARE_LIMIT);

export function getFavourites() {
  return [...favourites];
}

export function isFavourite(id) {
  return favourites.includes(id);
}

export function toggleFavourite(id) {
  favourites = isFavourite(id) ? favourites.filter((x) => x !== id) : [...favourites, id];
  writeList(FAV_KEY, favourites);
  return isFavourite(id);
}

export function getCompare() {
  return [...compare];
}

export function isCompared(id) {
  return compare.includes(id);
}

// Returns true when the deal is in the tray after the call. Adding a fourth
// deal is refused (the caller tells the shopper why).
export function toggleCompare(id) {
  if (isCompared(id)) {
    compare = compare.filter((x) => x !== id);
    writeList(CMP_KEY, compare);
    return false;
  }
  if (compare.length >= COMPARE_LIMIT) return false;
  compare = [...compare, id];
  writeList(CMP_KEY, compare);
  return true;
}

export function clearCompare() {
  compare = [];
  writeList(CMP_KEY, compare);
}

// A shared compare link (#/compare/id1,id2) loads its deals into the tray,
// so a comparison can be sent to someone else and opens already filled.
export function setCompare(ids) {
  compare = ids.filter((id) => typeof id === "string" && id).slice(0, COMPARE_LIMIT);
  writeList(CMP_KEY, compare);
}
