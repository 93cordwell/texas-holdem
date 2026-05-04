import { GameState, Player, PlayerAction, BettingRound, ClientMessage } from '@texas-holdem/shared';
import { createDeck, shuffleDeck, bestHand } from '@texas-holdem/shared';

const STARTING_CHIPS = 1000;
const SMALL_BLIND = 10;
const BIG_BLIND = 20;

export class GameRoom {
  public state: GameState;
  private deck: ReturnType<typeof createDeck> = [];

  constructor(roomId: string) {
    this.state = {
      roomId,
      players: [],
      communityCards: [],
      pot: 0,
      currentBet: 0,
      round: 'preflop',
      activePlayerId: null,
      dealerIndex: 0,
      smallBlind: SMALL_BLIND,
      bigBlind: BIG_BLIND,
      winners: [],
    };
  }

  addPlayer(id: string, name: string): boolean {
    if (this.state.players.length >= 9) return false;
    this.state.players.push({
      id, name,
      chips: STARTING_CHIPS,
      hand: [],
      bet: 0,
      folded: false,
      allIn: false,
      isConnected: true,
    });
    return true;
  }

  removePlayer(id: string) {
    this.state.players = this.state.players.filter(p => p.id !== id);
  }

  startHand() {
    if (this.state.players.length < 2) return;

    this.deck = shuffleDeck(createDeck());
    this.state.communityCards = [];
    this.state.pot = 0;
    this.state.currentBet = BIG_BLIND;
    this.state.round = 'preflop';
    this.state.winners = [];

    for (const p of this.state.players) {
      p.hand = [this.deck.pop()!, this.deck.pop()!];
      p.bet = 0;
      p.folded = false;
      p.allIn = false;
    }

    const sbIdx = (this.state.dealerIndex + 1) % this.state.players.length;
    const bbIdx = (this.state.dealerIndex + 2) % this.state.players.length;
    this._placeBet(this.state.players[sbIdx], SMALL_BLIND);
    this._placeBet(this.state.players[bbIdx], BIG_BLIND);

    const utg = (bbIdx + 1) % this.state.players.length;
    this.state.activePlayerId = this.state.players[utg].id;
  }

  handleAction(playerId: string, action: PlayerAction, amount?: number) {
    const player = this.state.players.find(p => p.id === playerId);
    if (!player || player.folded || player.allIn) return;
    if (this.state.activePlayerId !== playerId) return;

    switch (action) {
      case 'fold':
        player.folded = true;
        break;
      case 'check':
        break;
      case 'call':
        this._placeBet(player, this.state.currentBet - player.bet);
        break;
      case 'raise':
        if (amount) {
          this._placeBet(player, amount);
          this.state.currentBet = player.bet;
        }
        break;
      case 'all-in':
        this._placeBet(player, player.chips);
        player.allIn = true;
        break;
    }

    this._advanceTurn();
  }

  private _placeBet(player: Player, amount: number) {
    const actual = Math.min(amount, player.chips);
    player.chips -= actual;
    player.bet += actual;
    this.state.pot += actual;
  }

  private _advanceTurn() {
    const active = this.state.players.filter(p => !p.folded && !p.allIn);

    // Check if hand is over (all but one folded)
    const notFolded = this.state.players.filter(p => !p.folded);
    if (notFolded.length === 1) {
      this.state.winners = [notFolded[0].id];
      notFolded[0].chips += this.state.pot;
      this.state.round = 'showdown';
      return;
    }

    // Check if betting round is complete
    const betsSettled = active.every(p => p.bet === this.state.currentBet);
    if (betsSettled) {
      this._nextRound();
      return;
    }

    const currentIdx = this.state.players.findIndex(p => p.id === this.state.activePlayerId);
    let next = (currentIdx + 1) % this.state.players.length;
    while (this.state.players[next].folded || this.state.players[next].allIn) {
      next = (next + 1) % this.state.players.length;
    }
    this.state.activePlayerId = this.state.players[next].id;
  }

  private _nextRound() {
    const rounds: BettingRound[] = ['preflop', 'flop', 'turn', 'river', 'showdown'];
    const idx = rounds.indexOf(this.state.round);

    if (this.state.round === 'preflop') {
      this.state.communityCards.push(this.deck.pop()!, this.deck.pop()!, this.deck.pop()!);
    } else if (this.state.round === 'flop' || this.state.round === 'turn') {
      this.state.communityCards.push(this.deck.pop()!);
    } else if (this.state.round === 'river') {
      this._determineWinners();
      return;
    }

    this.state.round = rounds[idx + 1];
    for (const p of this.state.players) p.bet = 0;
    this.state.currentBet = 0;

    const firstActive = this.state.players.find(p => !p.folded && !p.allIn);
    this.state.activePlayerId = firstActive?.id ?? null;
  }

  private _determineWinners() {
    this.state.round = 'showdown';
    const eligible = this.state.players.filter(p => !p.folded);
    let bestScore = -1;
    let winners: Player[] = [];

    for (const p of eligible) {
      const result = bestHand(p.hand, this.state.communityCards);
      if (result.score > bestScore) {
        bestScore = result.score;
        winners = [p];
      } else if (result.score === bestScore) {
        winners.push(p);
      }
    }

    const share = Math.floor(this.state.pot / winners.length);
    for (const w of winners) w.chips += share;
    this.state.winners = winners.map(w => w.id);
  }
}
