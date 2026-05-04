import { GameState, ClientMessage, PlayerAction } from '@texas-holdem/shared';
import { Card } from './Card';
import { useState } from 'react';

interface Props {
  state: GameState | null;
  send: (msg: ClientMessage) => void;
}

export function GameTable({ state, send }: Props) {
  const [raiseAmount, setRaiseAmount] = useState(40);

  if (!state) return <div className="table"><p>Waiting for game data...</p></div>;

  function action(a: PlayerAction, amount?: number) {
    send({ type: 'player_action', payload: { action: a, amount } });
  }

  return (
    <div className="table">
      <div className="info">
        <span>Round: <b>{state.round}</b></span>
        <span>Pot: <b>${state.pot}</b></span>
        <span>Current bet: <b>${state.currentBet}</b></span>
      </div>

      <div className="community">
        <h3>Community Cards</h3>
        <div className="cards-row">
          {state.communityCards.map((c, i) => <Card key={i} card={c} />)}
        </div>
      </div>

      <div className="players">
        {state.players.map(p => (
          <div key={p.id} className={`player ${state.activePlayerId === p.id ? 'active' : ''} ${p.folded ? 'folded' : ''}`}>
            <span className="player-name">{p.name}{p.folded ? ' (folded)' : ''}{p.allIn ? ' (all-in)' : ''}</span>
            <span className="player-chips">${p.chips}</span>
            <span className="player-bet">bet: ${p.bet}</span>
            <div className="cards-row">
              {p.hand.map((c, i) => <Card key={i} card={c} />)}
            </div>
          </div>
        ))}
      </div>

      {state.winners.length > 0 && (
        <div className="winners">
          Winner(s): {state.winners.join(', ')}
        </div>
      )}

      <div className="actions">
        <button onClick={() => action('fold')}>Fold</button>
        <button onClick={() => action('check')}>Check</button>
        <button onClick={() => action('call')}>Call</button>
        <button onClick={() => action('raise', raiseAmount)}>Raise</button>
        <input type="number" value={raiseAmount} min={state.currentBet * 2} onChange={e => setRaiseAmount(Number(e.target.value))} />
        <button onClick={() => action('all-in')}>All In</button>
      </div>
    </div>
  );
}
