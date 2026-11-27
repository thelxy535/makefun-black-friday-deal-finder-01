// verdict.js — the honest "is it really a deal?" signal.
//
// Each deal carries an authored verdict, and this file turns it into the
// badge, colour and explanation a shopper sees. The bands are deliberately
// plain: a small percentage cut is labelled a small cut even when the
// product is popular, and a "New low" badge only ever appears where the
// deal's evidence says a tracker reported an all-time low. The explanation
// always restates the deal's own numbers, so a shopper can check the claim
// against the two prices on the card.

import { discountPercent, money, savingAmount } from "./format.js";

export const VERDICTS = {
  "New low": {
    badge: "New low",
    tone: "best",
    blurb: "Reported as the lowest price this product has been sold at.",
  },
  "Strong deal": {
    badge: "Strong deal",
    tone: "strong",
    blurb: "A deep cut against the usual price — well above a routine sale.",
  },
  "Good deal": {
    badge: "Good deal",
    tone: "good",
    blurb: "A genuine saving worth taking if you wanted the product anyway.",
  },
  "Small cut": {
    badge: "Small cut",
    tone: "small",
    blurb: "Only a modest percentage off. Real, but do not let the banner rush you.",
  },
};

export function verdictInfo(deal) {
  return VERDICTS[deal.verdict] ?? VERDICTS["Good deal"];
}

export function verdictExplanation(deal) {
  const pct = discountPercent(deal);
  const saved = money(savingAmount(deal));
  return `${verdictInfo(deal).blurb} It is ${pct}% off: ${saved} under the usual ${money(deal.was)}. ${deal.evidence}`;
}

// A simple 0–100 score for sorting "best first": mostly the discount, with
// a nudge for a verified new low and a penalty for a merely small cut.
export function dealScore(deal) {
  const pct = discountPercent(deal);
  let score = pct;
  if (deal.verdict === "New low") score += 12;
  if (deal.verdict === "Strong deal") score += 6;
  if (deal.verdict === "Small cut") score -= 8;
  return score;
}
