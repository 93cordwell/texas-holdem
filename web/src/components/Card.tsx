import { Card as CardType } from '@texas-holdem/shared';

const SUIT_SYMBOLS: Record<string, string> = {
  spades: '♠', hearts: '♥', diamonds: '♦', clubs: '♣',
};
const RED_SUITS = new Set(['hearts', 'diamonds']);

interface Props { card: CardType; faceDown?: boolean; }

export function Card({ card, faceDown }: Props) {
  if (faceDown) return <div className="card card-back">🂠</div>;
  const color = RED_SUITS.has(card.suit) ? 'red' : 'black';
  return (
    <div className="card" style={{ color }}>
      <span className="rank">{card.rank}</span>
      <span className="suit">{SUIT_SYMBOLS[card.suit]}</span>
    </div>
  );
}
