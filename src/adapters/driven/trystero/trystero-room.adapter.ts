import { joinRoom, selfId, type JsonValue } from 'trystero';
import type { RoomMessage } from '../../../domain/online/room-message.model';
import type { RoomConnection, RoomEvents, RoomTransport } from '../../../application/ports/room-transport.port';

const APP_ID = 'sinais-da-ciencia-ufabc-tcc';
const MESSAGE_ACTION = 'room-message';
const PASSWORD_PREFIX = 'sinais-da-ciencia';

export class TrysteroRoomAdapter implements RoomTransport {
  join(roomCode: string, events: RoomEvents): RoomConnection {
    const room = joinRoom({ appId: APP_ID, password: `${PASSWORD_PREFIX}-${roomCode}` }, roomCode, {
      onJoinError: (details) => console.error('Room join error', details),
    });
    const action = room.makeAction<JsonValue>(MESSAGE_ACTION);
    action.onMessage = (data, context) => events.onMessage(data, context.peerId);
    room.onPeerJoin = (peerId) => events.onPeerJoin(peerId);
    room.onPeerLeave = (peerId) => events.onPeerLeave(peerId);
    return {
      selfId,
      send: (message: RoomMessage, peerId?: string) => {
        void action.send(message as unknown as JsonValue, peerId ? { target: peerId } : undefined);
      },
      leave: () => {
        void room.leave();
      },
    };
  }
}
