import type { RoomMessage } from '../../src/domain/online/room-message.model';
import type { RoomConnection, RoomEvents, RoomTransport } from '../../src/application/ports/room-transport.port';

type Member = { peerId: string; roomCode: string; events: RoomEvents };

export class RoomHubFake {
  private readonly members: Member[] = [];
  readonly delivered: { from: string; to: string; message: unknown }[] = [];

  transportFor(peerId: string): RoomTransport {
    return { join: (roomCode, events) => this.join(peerId, roomCode, events) };
  }

  deliverRaw(from: string, to: string, message: unknown): void {
    this.members.find((member) => member.peerId === to)?.events.onMessage(message, from);
  }

  private join(peerId: string, roomCode: string, events: RoomEvents): RoomConnection {
    const others = this.members.filter((member) => member.roomCode === roomCode);
    const self: Member = { peerId, roomCode, events };
    this.members.push(self);
    others.forEach((other) => {
      other.events.onPeerJoin(peerId);
      events.onPeerJoin(other.peerId);
    });
    return {
      selfId: peerId,
      send: (message: RoomMessage, target?: string) => this.send(self, message, target),
      leave: () => this.leave(self),
    };
  }

  private send(from: Member, message: RoomMessage, target?: string): void {
    const recipients = this.members.filter(
      (member) => member.roomCode === from.roomCode && member !== from && (target === undefined || member.peerId === target),
    );
    recipients.forEach((recipient) => {
      const copy = structuredClone(message);
      this.delivered.push({ from: from.peerId, to: recipient.peerId, message: copy });
      recipient.events.onMessage(copy, from.peerId);
    });
  }

  private leave(member: Member): void {
    const index = this.members.indexOf(member);
    if (index === -1) return;
    this.members.splice(index, 1);
    this.members.filter((other) => other.roomCode === member.roomCode).forEach((other) => other.events.onPeerLeave(member.peerId));
  }
}
