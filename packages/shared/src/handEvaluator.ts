import { Card, HandResult, HandRank } from './types';
import { rankValue } from './deck';

function getCombinations(cards: Card[], k: number): Card[][] {
  if (k === 0) return [[]];
  if (cards.length < k) return [];
  const [first, ...rest] = cards;
  const withFirst = getCombinations(rest, k - 1).map(c => [first, ...c]);
  const withoutFirst = getCombinations(rest, k);
  return [...withFirst, ...withoutFirst];
}

function evaluateFive(cards: Card[]): HandResult {
  const sorted = [...cards].sort((a, b) => rankValue(b.rank) - rankValue(a.rank));
  const values = sorted.map(c => rankValue(c.rank));
  const suits = sorted.map(c => c.suit);
  const isFlush = suits.every(s => s === suits[0]);
  const isStraight =
    values.every((v, i) => i === 0 || values[i - 1] - v === 1) ||
    // A-2-3-4-5 wheel
    JSON.stringify(values) === JSON.stringify([14, 5, 4, 3, 2]);

  const groups: Record<number, number> = {};
  for (const v of values) groups[v] = (groups[v] || 0) + 1;
  const counts = Object.values(groups).sort((a, b) => b - a);

  let rank: HandRank;
  let score = 0;

  if (isFlush && isStraight && values[0] === 14 && values[1] === 13) {
    rank = 'Royal Flush'; score = 9_000_000;
  } else if (isFlush && isStraight) {
    rank = 'Straight Flush'; score = 8_000_000 + values[0];
  } else if (counts[0] === 4) {
    rank = 'Four of a Kind'; score = 7_000_000 + values[0];
  } else if (counts[0] === 3 && counts[1] === 2) {
    rank = 'Full House'; score = 6_000_000 + values[0];
  } else if (isFlush) {
    rank = 'Flush'; score = 5_000_000 + values[0];
  } else if (isStraight) {
    rank = 'Straight'; score = 4_000_000 + values[0];
  } else if (counts[0] === 3) {
    rank = 'Three of a Kind'; score = 3_000_000 + values[0];
  } else if (counts[0] === 2 && counts[1] === 2) {
    rank = 'Two Pair'; score = 2_000_000 + values[0];
  } else if (counts[0] === 2) {
    rank = 'One Pair'; score = 1_000_000 + values[0];
  } else {
    rank = 'High Card'; score = values[0];
  }

  return { rank, score, cards: sorted };
}

export function bestHand(holeCards: Card[], communityCards: Card[]): HandResult {
  const all = [...holeCards, ...communityCards];
  const combos = getCombinations(all, 5);
  let best: HandResult | null = null;
  for (const combo of combos) {
    const result = evaluateFive(combo);
    if (!best || result.score > best.score) best = result;
  }
  return best!;
}
