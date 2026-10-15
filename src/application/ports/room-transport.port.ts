import type { RoomMessage } from '../../domain/online/room-message.model';

export type RoomEvents = {
  onPeerJoin(peerId: string): void;
  onPeerLeave(peerId: string): void;
  onMessage(message: unknown, peerId: string): void;
};

export interface RoomConnection {
  readonly selfId: string;
  send(message: RoomMessage, peerId?: string): void;
  leave(): void;
}

export interface RoomTransport {
  join(roomCode: string, events: RoomEvents): RoomConnection;
}
