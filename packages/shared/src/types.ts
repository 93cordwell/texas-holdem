export type Suit = 'spades' | 'hearts' | 'diamonds' | 'clubs';
export type Rank = '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9' | '10' | 'J' | 'Q' | 'K' | 'A';

export interface Card {
  suit: Suit;
  rank: Rank;
}

export type HandRank =
  | 'Royal Flush'
  | 'Straight Flush'
  | 'Four of a Kind'
  | 'Full House'
  | 'Flush'
  | 'Straight'
  | 'Three of a Kind'
  | 'Two Pair'
  | 'One Pair'
  | 'High Card';

export interface HandResult {
  rank: HandRank;
  score: number;   // numeric score for comparison
  cards: Card[];   // best 5-card hand
}

export type PlayerAction = 'fold' | 'check' | 'call' | 'raise' | 'all-in';
export type BettingRound = 'preflop' | 'flop' | 'turn' | 'river' | 'showdown';

export interface Player {
  id: string;
  name: string;
  chips: number;
  hand: Card[];
  bet: number;
  folded: boolean;
  allIn: boolean;
  isConnected: boolean;
}

export interface GameState {
  roomId: string;
  players: Player[];
  communityCards: Card[];
  pot: number;
  currentBet: number;
  round: BettingRound;
  activePlayerId: string | null;
  dealerIndex: number;
  smallBlind: number;
  bigBlind: number;
  winners: string[];
}

// WebSocket message types
export type ServerMessage =
  | { type: 'game_state'; payload: GameState }
  | { type: 'player_joined'; payload: { player: Player } }
  | { type: 'player_left'; payload: { playerId: string } }
  | { type: 'action_required'; payload: { playerId: string; options: PlayerAction[] } }
  | { type: 'round_result'; payload: { winners: string[]; pot: number } }
  | { type: 'error'; payload: { message: string } };

export type ClientMessage =
  | { type: 'join_room'; payload: { roomId: string; playerName: string } }
  | { type: 'player_action'; payload: { action: PlayerAction; amount?: number } }
  | { type: 'ready' };
