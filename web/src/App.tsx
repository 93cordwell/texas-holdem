import { useState } from 'react';
import { Lobby } from './components/Lobby';
import { GameTable } from './components/GameTable';
import { useGameSocket } from './hooks/useGameSocket';

export default function App() {
  const [joined, setJoined] = useState(false);
  const { gameState, send, connected } = useGameSocket('ws://localhost:3001');

  function handleJoin(roomId: string, playerName: string) {
    send({ type: 'join_room', payload: { roomId, playerName } });
    setJoined(true);
  }

  if (!joined) return <Lobby onJoin={handleJoin} connected={connected} />;
  return <GameTable state={gameState} send={send} />;
}
