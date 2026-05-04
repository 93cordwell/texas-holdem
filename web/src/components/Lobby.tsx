import { useState } from 'react';

interface Props {
  onJoin: (roomId: string, name: string) => void;
  connected: boolean;
}

export function Lobby({ onJoin, connected }: Props) {
  const [name, setName] = useState('');
  const [roomId, setRoomId] = useState('room1');

  return (
    <div className="lobby">
      <h1>Texas Hold'em</h1>
      <p className={connected ? 'status-ok' : 'status-err'}>
        {connected ? 'Server connected' : 'Connecting to server...'}
      </p>
      <input placeholder="Your name" value={name} onChange={e => setName(e.target.value)} />
      <input placeholder="Room ID" value={roomId} onChange={e => setRoomId(e.target.value)} />
      <button onClick={() => onJoin(roomId, name)} disabled={!name || !connected}>
        Join Game
      </button>
    </div>
  );
}
