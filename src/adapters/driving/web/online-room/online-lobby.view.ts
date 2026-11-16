import type { OnlineMatch } from '../../../../domain/online/online-match.model';
import { ROOM_CODE_LENGTH } from '../../../../domain/online/room-code.model';
import { button, element, replaceChildren } from '../shared/dom.util';
import { TEXT } from '../shared/pt-br-text.data';
import { MessageView, screenHeader } from '../shared/screen-header.view';

export type OnlineLobbyViewHandlers = {
  createRoom(nickname: string): void;
  joinRoom(code: string, nickname: string): void;
  share(): void;
  startGame(): void;
  backToEntry(): void;
};

const ROOM_CODE_HALF = ROOM_CODE_LENGTH / 2;

const spacedCode = (code: string) => `${code.slice(0, ROOM_CODE_HALF)} ${code.slice(ROOM_CODE_HALF)}`;

export class OnlineLobbyView {
  readonly root: HTMLElement;
  readonly message = new MessageView();
  private readonly content = element('div', { class: 'online-content' });

  constructor(private readonly handlers: OnlineLobbyViewHandlers) {
    this.root = element('main', { class: 'screen online-screen' }, [screenHeader(TEXT.online.title, TEXT.online.intro, 'online'), this.message.root, this.content]);
  }

  showEntry(nickname: string, prefilledCode: string, hostSettings: HTMLElement): void {
    const nicknameInput = element('input', { class: 'text-input', value: nickname, maxlength: 20, autocomplete: 'off', id: 'online-nickname' });
    const codeInput = element('input', {
      class: 'text-input code-input',
      value: prefilledCode,
      maxlength: ROOM_CODE_LENGTH + 2,
      autocomplete: 'off',
      autocapitalize: 'characters',
      id: 'online-code',
    });
    replaceChildren(this.content, [
      element('section', { class: 'card-panel' }, [
        element('label', { for: 'online-nickname', class: 'field-label' }, [TEXT.online.nickname]),
        nicknameInput,
        element('p', { class: 'field-hint' }, [TEXT.online.nicknameHint]),
      ]),
      element('section', { class: 'card-panel' }, [
        element('h2', {}, [TEXT.online.joinTitle]),
        element('label', { for: 'online-code', class: 'field-label' }, [TEXT.online.roomCode]),
        codeInput,
        button(TEXT.online.join, `button ${prefilledCode ? 'is-primary' : 'is-secondary'} is-large`, () =>
          this.handlers.joinRoom(codeInput.value, nicknameInput.value),
        ),
      ]),
      element('section', { class: 'card-panel' }, [
        element('h2', {}, [TEXT.online.createTitle]),
        hostSettings,
        button(TEXT.online.create, `button ${prefilledCode ? 'is-secondary' : 'is-primary'} is-large`, () =>
          this.handlers.createRoom(nicknameInput.value),
        ),
      ]),
    ]);
  }

  showConnecting(code: string): void {
    this.message.hide();
    replaceChildren(this.content, [
      element('section', { class: 'card-panel connecting' }, [
        element('p', { class: 'waiting-note' }, [TEXT.online.connecting(spacedCode(code))]),
        button(TEXT.online.cancel, 'button is-secondary', () => this.handlers.backToEntry()),
      ]),
    ]);
  }

  showLobby(match: OnlineMatch, code: string, selfId: string, isHost: boolean, matchSettings: HTMLElement): void {
    this.message.hide();
    replaceChildren(this.content, [
      element('section', { class: 'card-panel room-card' }, [
        element('p', { class: 'field-label' }, [TEXT.online.roomLabel]),
        element('p', { class: 'room-code', 'aria-label': code }, [spacedCode(code)]),
        button(TEXT.online.share, 'button is-secondary is-large', () => this.handlers.share()),
      ]),
      element('section', { class: 'card-panel' }, [
        element('h2', {}, [TEXT.online.players(match.players.length)]),
        element(
          'ul',
          { class: 'lobby-players' },
          match.players.map((player, index) =>
            element('li', { class: `lobby-player player-${index}` }, [
              element('span', { class: 'lobby-player-name' }, [player.nickname]),
              player.id === match.hostId && element('span', { class: 'lobby-tag' }, [TEXT.online.host]),
              player.id === selfId && element('span', { class: 'lobby-tag is-self' }, [TEXT.online.you]),
            ]),
          ),
        ),
        matchSettings,
        isHost
          ? button(TEXT.online.start, 'button is-primary is-large', () => this.handlers.startGame())
          : element('p', { class: 'waiting-note', role: 'status' }, [TEXT.online.waitingHostStart]),
      ]),
    ]);
  }

  showProblem(text: string): void {
    this.message.hide();
    replaceChildren(this.content, [
      element('section', { class: 'card-panel' }, [
        element('p', { class: 'message', 'data-tone': 'error' }, [text]),
        button(TEXT.online.back, 'button is-primary is-large', () => this.handlers.backToEntry()),
      ]),
    ]);
  }
}
