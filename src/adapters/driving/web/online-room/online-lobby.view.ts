import { MAXIMUM_ONLINE_PLAYERS, type MatchPlayer, type OnlineMatch } from '../../../../domain/online/online-match.model';
import { ROOM_CODE_LENGTH } from '../../../../domain/online/room-code.model';
import { button, element, replaceChildren } from '../shared/dom.util';
import { nicknameInitial } from '../shared/nicknames.data';
import { TEXT } from '../shared/pt-br-text.data';
import { MessageView, screenHeader } from '../shared/screen-header.view';
import { svgDrawing } from '../shared/svg-drawing.view';
import { UI_ICONS } from '../shared/ui-icons.data';

export type OnlineLobbyViewHandlers = {
  createRoom(nickname: string): void;
  joinRoom(code: string, nickname: string): void;
  suggestNickname(): string;
  share(): void;
  startGame(): void;
  backToEntry(): void;
};

const ROOM_CODE_HALF = ROOM_CODE_LENGTH / 2;
const GUESTS_PER_ROOM = MAXIMUM_ONLINE_PLAYERS - 1;

const spacedCode = (code: string) => `${code.slice(0, ROOM_CODE_HALF)} ${code.slice(ROOM_CODE_HALF)}`;

const waitingDots = () =>
  element('span', { class: 'waiting-dots', 'aria-hidden': 'true' }, [element('span'), element('span'), element('span')]);

const playerAvatar = (nickname: string, seat: number) =>
  element('span', { class: `player-avatar player-${seat}`, 'aria-hidden': 'true' }, [nicknameInitial(nickname)]);

const choiceHeading = (title: string) => element('h2', { class: 'online-choice-title' }, [title]);

export class OnlineLobbyView {
  readonly root: HTMLElement;
  readonly message = new MessageView();
  private readonly content = element('div', { class: 'online-content' });

  constructor(private readonly handlers: OnlineLobbyViewHandlers) {
    this.root = element('main', { class: 'screen online-screen' }, [screenHeader(TEXT.online.title, TEXT.online.intro, 'online'), this.message.root, this.content]);
  }

  showEntry(nickname: string, prefilledCode: string, hostSettings: HTMLElement): void {
    const nicknameInput = element('input', { class: 'text-input', value: nickname, maxlength: 20, autocomplete: 'off', id: 'online-nickname' });
    const joinCard = this.joinCard(prefilledCode, () => nicknameInput.value);
    const createCard = this.createCard(hostSettings, Boolean(prefilledCode), () => nicknameInput.value);
    const divider = element('p', { class: 'choice-divider' }, [TEXT.online.or]);
    replaceChildren(this.content, [
      this.nicknameCard(nicknameInput),
      ...(prefilledCode ? [joinCard, divider, createCard] : [createCard, divider, joinCard]),
    ]);
  }

  showConnecting(code: string): void {
    this.message.hide();
    replaceChildren(this.content, [
      element('section', { class: 'card-panel connecting', role: 'status' }, [
        svgDrawing(UI_ICONS.online, 'connecting-icon'),
        element('p', { class: 'connecting-text' }, [TEXT.online.connecting(spacedCode(code))]),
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
        element('p', { class: 'field-hint' }, [TEXT.online.shareHint]),
        this.shareButton(isHost && match.players.length === 1),
      ]),
      element('section', { class: 'card-panel' }, [
        element('div', { class: 'lobby-heading' }, [
          element('h2', {}, [TEXT.online.playersTitle]),
          element('span', { class: 'seat-count', 'aria-label': TEXT.online.seatsLabel(match.players.length, MAXIMUM_ONLINE_PLAYERS) }, [
            TEXT.online.seats(match.players.length, MAXIMUM_ONLINE_PLAYERS),
          ]),
        ]),
        element('ul', { class: 'lobby-players' }, [
          ...match.players.map((player, seat) => this.playerRow(player, seat, match.hostId, selfId)),
          match.players.length < MAXIMUM_ONLINE_PLAYERS &&
            element('li', { class: 'lobby-seat-open' }, [element('span', { class: 'seat-open-avatar', 'aria-hidden': 'true' }, ['+']), TEXT.online.waitingPlayers, waitingDots()]),
        ]),
        matchSettings,
        isHost ? this.startButton(match.players.length > 1) : element('p', { class: 'waiting-note', role: 'status' }, [TEXT.online.waitingHostStart, waitingDots()]),
      ]),
    ]);
  }

  showProblem(text: string): void {
    this.message.hide();
    replaceChildren(this.content, [
      element('section', { class: 'card-panel problem-card' }, [
        svgDrawing(UI_ICONS.online, 'problem-icon'),
        element('p', { class: 'message', 'data-tone': 'error' }, [text]),
        button(TEXT.online.back, 'button is-primary is-large', () => this.handlers.backToEntry()),
      ]),
    ]);
  }

  private shareButton(isNextStep: boolean): HTMLButtonElement {
    return button(TEXT.online.share, `button ${isNextStep ? 'is-primary' : 'is-secondary'} is-large`, () => this.handlers.share());
  }

  private startButton(hasGuests: boolean): HTMLButtonElement {
    return button(TEXT.online.start, `button ${hasGuests ? 'is-primary' : 'is-secondary'} is-large`, () => this.handlers.startGame());
  }

  private nicknameCard(nicknameInput: HTMLInputElement): HTMLElement {
    const avatar = playerAvatar(nicknameInput.value, 0);
    const showInitial = () => (avatar.textContent = nicknameInitial(nicknameInput.value));
    nicknameInput.addEventListener('input', showInitial);
    const suggest = button(TEXT.online.newNickname, 'button is-quiet nickname-suggest', () => {
      nicknameInput.value = this.handlers.suggestNickname();
      showInitial();
    });
    return element('section', { class: 'card-panel nickname-card' }, [
      element('label', { for: 'online-nickname', class: 'field-label' }, [TEXT.online.nickname]),
      element('div', { class: 'nickname-row' }, [avatar, nicknameInput]),
      element('div', { class: 'nickname-footer' }, [element('p', { class: 'field-hint' }, [TEXT.online.nicknameHint]), suggest]),
    ]);
  }

  private createCard(hostSettings: HTMLElement, hasInvite: boolean, nickname: () => string): HTMLElement {
    return element('section', { class: 'card-panel online-choice' }, [
      choiceHeading(TEXT.online.createTitle),
      element('p', { class: 'field-hint' }, [TEXT.online.createHint(GUESTS_PER_ROOM)]),
      hostSettings,
      button(TEXT.online.create, `button ${hasInvite ? 'is-secondary' : 'is-primary'} is-large`, () => this.handlers.createRoom(nickname())),
    ]);
  }

  private joinCard(prefilledCode: string, nickname: () => string): HTMLElement {
    const codeInput = element('input', {
      class: 'text-input code-input',
      value: prefilledCode,
      maxlength: ROOM_CODE_LENGTH + 2,
      placeholder: TEXT.online.codePlaceholder,
      autocomplete: 'off',
      autocapitalize: 'characters',
      spellcheck: 'false',
      enterkeyhint: 'go',
      id: 'online-code',
    });
    const join = () => this.handlers.joinRoom(codeInput.value, nickname());
    codeInput.addEventListener('keydown', (event) => {
      if (event.key === 'Enter') join();
    });
    return element('section', { class: 'card-panel online-choice' }, [
      choiceHeading(TEXT.online.joinTitle),
      element('label', { for: 'online-code', class: 'field-label' }, [TEXT.online.roomCode]),
      codeInput,
      element('p', { class: 'field-hint' }, [TEXT.online.joinHint]),
      button(TEXT.online.join, `button ${prefilledCode ? 'is-primary' : 'is-secondary'} is-large`, join),
    ]);
  }

  private playerRow(player: MatchPlayer, seat: number, hostId: string, selfId: string): HTMLElement {
    return element('li', { class: `lobby-player player-${seat}` }, [
      playerAvatar(player.nickname, seat),
      element('span', { class: 'lobby-player-name' }, [player.nickname]),
      player.id === hostId && element('span', { class: 'lobby-tag' }, [TEXT.online.host]),
      player.id === selfId && element('span', { class: 'lobby-tag is-self' }, [TEXT.online.you]),
    ]);
  }
}
