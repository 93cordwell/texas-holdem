import { WebSocketServer, WebSocket } from 'ws';
import { v4 as uuidv4 } from 'uuid';
import { ClientMessage, ServerMessage } from '@texas-holdem/shared';
import { GameRoom } from './GameRoom';

const PORT = process.env.PORT ? parseInt(process.env.PORT) : 3001;
const rooms = new Map<string, GameRoom>();
const clientToRoom = new Map<WebSocket, { roomId: string; playerId: string }>();

const wss = new WebSocketServer({ port: PORT });
console.log(`WebSocket server listening on port ${PORT}`);

function broadcast(room: GameRoom, exclude?: WebSocket) {
  const msg: ServerMessage = { type: 'game_state', payload: room.state };
  const data = JSON.stringify(msg);
  for (const [client, info] of clientToRoom.entries()) {
    if (info.roomId === room.state.roomId && client !== exclude && client.readyState === WebSocket.OPEN) {
      client.send(data);
    }
  }
}

wss.on('connection', (ws) => {
  ws.on('message', (raw) => {
    let msg: ClientMessage;
    try {
      msg = JSON.parse(raw.toString());
    } catch {
      return;
    }

    if (msg.type === 'join_room') {
      const { roomId, playerName } = msg.payload;
      let room = rooms.get(roomId);
      if (!room) {
        room = new GameRoom(roomId);
        rooms.set(roomId, room);
      }

      const playerId = uuidv4();
      const joined = room.addPlayer(playerId, playerName);
      if (!joined) {
        const errMsg: ServerMessage = { type: 'error', payload: { message: 'Room is full' } };
        ws.send(JSON.stringify(errMsg));
        return;
      }

      clientToRoom.set(ws, { roomId, playerId });
      broadcast(room);

      // Auto-start when 2+ players are ready
      if (room.state.players.length >= 2 && room.state.round === 'preflop' && room.state.communityCards.length === 0) {
        room.startHand();
        broadcast(room);
      }
    }

    if (msg.type === 'player_action') {
      const info = clientToRoom.get(ws);
      if (!info) return;
      const room = rooms.get(info.roomId);
      if (!room) return;
      const { action, amount } = msg.payload;
      room.handleAction(info.playerId, action, amount);
      broadcast(room);
    }
  });

  ws.on('close', () => {
    const info = clientToRoom.get(ws);
    if (info) {
      const room = rooms.get(info.roomId);
      if (room) {
        room.removePlayer(info.playerId);
        broadcast(room);
        if (room.state.players.length === 0) rooms.delete(info.roomId);
      }
      clientToRoom.delete(ws);
    }
  });
});
