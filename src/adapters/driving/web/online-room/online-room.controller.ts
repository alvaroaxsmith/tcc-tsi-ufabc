import type { CameraPreview } from '../../../../application/ports/camera-preview.port';
import type { GameSettingsService } from '../../../../application/services/game-settings.service';
import type { OnlineRoomService, OnlineRoomSnapshot } from '../../../../application/services/online-room.service';
import { DEFAULT_DECK_SIZE, winners, type SignChallenge } from '../../../../domain/challenge/sign-challenge.model';
import type { GlossaryTerm } from '../../../../domain/glossary/glossary-term.model';
import type { OnlineMatch } from '../../../../domain/online/online-match.model';
import { profileFor } from '../../../../domain/recognition/recognition-profile.model';
import { explainSign, type SignFeedback } from '../../../../domain/recognition/sign-feedback.model';
import { absoluteUrlTo, currentQuery } from '../shared/app.router';
import { matchLevel, settingsSummary } from '../decks/settings-summary.view';
import { CameraPanelController } from '../shared/camera-panel.controller';
import { randomNickname } from '../shared/nicknames.data';
import { TEXT } from '../shared/pt-br-text.data';
import type { Screen } from '../shared/screen.model';
import { SignChallengeView } from '../sign-challenge/sign-challenge.view';
import { OnlineLobbyView } from './online-lobby.view';

const CARD_FLIP_MS = 700;
const ROOM_QUERY_PARAMETER = 'sala';

const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

export class OnlineRoomController implements Screen {
  private readonly camera: CameraPanelController;
  private readonly lobby: OnlineLobbyView;
  private readonly game: SignChallengeView;
  private container: HTMLElement | null = null;
  private unsubscribe: (() => void) | null = null;
  private isCapturing = false;
  private nickname: string;

  constructor(
    private readonly room: OnlineRoomService,
    preview: CameraPreview,
    random: () => number,
    private readonly settings: GameSettingsService,
  ) {
    this.nickname = randomNickname(random);
    this.camera = new CameraPanelController(preview);
    this.lobby = new OnlineLobbyView({
      createRoom: (nickname) => this.createRoom(nickname),
      joinRoom: (code, nickname) => this.joinRoom(code, nickname),
      share: () => void this.share(),
      startGame: () => this.startGame(),
      backToEntry: () => this.backToEntry(),
    });
    this.game = new SignChallengeView(this.camera.view.root, {
      choosePlayerCount: () => undefined,
      start: () => undefined,
      flipCard: () => this.room.revealNextCard(),
      toggleCorrect: (playerIndex) => this.room.toggleCorrect(playerIndex),
      nextCard: () => this.room.nextCard(),
      playAgain: () => this.room.playAgain(),
    });
  }

  private startGame(): void {
    const slugs = this.settings.activeTerms().map((term) => term.slug);
    this.room.startGame(Math.min(DEFAULT_DECK_SIZE, slugs.length), slugs, this.settings.settings.difficulty);
  }

  mount(container: HTMLElement): void {
    this.container = container;
    this.show(this.lobby.root);
    this.lobby.showEntry(this.nickname, currentQuery().get(ROOM_QUERY_PARAMETER) ?? '', settingsSummary(this.settings.settings));
  }

  unmount(): void {
    this.unsubscribe?.();
    this.room.leave();
    this.camera.release();
    this.container?.replaceChildren();
    this.container = null;
  }

  private createRoom(nickname: string): void {
    this.nickname = nickname;
    this.room.createRoom(nickname, this.settings.settings.difficulty);
    this.listen();
  }

  private joinRoom(code: string, nickname: string): void {
    this.nickname = nickname;
    if (!this.room.joinRoom(code, nickname)) {
      this.lobby.message.show(TEXT.online.invalidCode, 'error');
      return;
    }
    this.listen();
  }

  private backToEntry(): void {
    this.unsubscribe?.();
    this.unsubscribe = null;
    this.room.leave();
    this.camera.disconnect();
    this.show(this.lobby.root);
    this.lobby.showEntry(this.nickname, '', settingsSummary(this.settings.settings));
  }

  private listen(): void {
    this.unsubscribe?.();
    this.unsubscribe = this.room.subscribe((snapshot) => this.render(snapshot));
  }

  private render(snapshot: OnlineRoomSnapshot): void {
    if (this.isCapturing) return;
    const { status, match, roomCode, selfId } = snapshot;
    if (status === 'connecting' && roomCode) return this.showLobby(() => this.lobby.showConnecting(roomCode));
    if (status === 'unreachable') return this.showLobby(() => this.lobby.showProblem(TEXT.online.unreachable));
    if (status === 'refused') {
      const text = snapshot.refusal === 'full' ? TEXT.online.refusedFull : TEXT.online.refusedStarted;
      return this.showLobby(() => this.lobby.showProblem(text));
    }
    if (status === 'hostLeft') return this.showLobby(() => this.lobby.showProblem(TEXT.online.hostLeft));
    if (!match || !roomCode || !selfId) return;
    if (!match.challenge) return this.showLobby(() => this.lobby.showLobby(match, roomCode, selfId, snapshot.role === 'host', this.matchSettings(match, snapshot.role === 'host')));
    this.renderGame(snapshot, match, match.challenge);
  }

  private ownFeedback(snapshot: OnlineRoomSnapshot, match: OnlineMatch, term: GlossaryTerm): SignFeedback[][] {
    const ownIndex = match.players.findIndex((player) => player.id === snapshot.selfId);
    if (ownIndex < 0 || !snapshot.lastEvaluation) return [];
    const feedback: SignFeedback[][] = match.players.map(() => []);
    feedback[ownIndex] = explainSign(snapshot.lastEvaluation, term, profileFor(match.difficulty));
    return feedback;
  }

  private renderGame(snapshot: OnlineRoomSnapshot, match: OnlineMatch, challenge: SignChallenge): void {
    const isHost = snapshot.role === 'host';
    const term = this.room.currentTerm();
    this.show(this.game.root);
    if (challenge.phase === 'waitingCard') return this.game.showWaiting(challenge, isHost);
    if (challenge.phase === 'finished') return this.game.showFinished(challenge, winners(challenge), isHost);
    if (!term) return;
    if (challenge.phase === 'revealing') {
      return this.game.showReveal(challenge, term, snapshot.lastEvaluation?.variationIndex ?? 0, isHost, this.ownFeedback(snapshot, match, term));
    }
    if (snapshot.hasSignedThisRound) return this.game.showWaitingForOthers(challenge, term);
    void this.signRound(match.round, challenge);
  }

  private async signRound(round: number, challenge: SignChallenge): Promise<void> {
    const term = this.room.currentTerm();
    if (!term) return;
    this.isCapturing = true;
    this.game.message.hide();
    this.game.showSigning(challenge, term);
    try {
      const cameraReady = await this.camera.connect({ offerTips: false });
      await wait(CARD_FLIP_MS);
      if (cameraReady && this.room.snapshot.match?.round === round) {
        await this.camera.runCapture((onProgress) => this.room.signCurrentCard(onProgress));
      }
      if (!cameraReady) this.game.message.show(TEXT.camera.unavailable, 'error');
    } catch (error) {
      console.error(error);
      this.game.message.show(TEXT.camera.unavailable, 'error');
    } finally {
      this.camera.disconnect();
      this.isCapturing = false;
      this.render(this.room.snapshot);
    }
  }

  private matchSettings(match: OnlineMatch, isHost: boolean): HTMLElement {
    return isHost ? settingsSummary(this.settings.settings, false) : matchLevel(match.difficulty);
  }

  private showLobby(render: () => void): void {
    this.show(this.lobby.root);
    render();
  }

  private show(root: HTMLElement): void {
    if (this.container && root.parentElement !== this.container) this.container.replaceChildren(root);
  }

  private async share(): Promise<void> {
    const code = this.room.snapshot.roomCode;
    if (!code) return;
    const url = absoluteUrlTo('online', { [ROOM_QUERY_PARAMETER]: code });
    const shareData = { title: TEXT.online.shareTitle, text: TEXT.online.shareText(code), url };
    try {
      if (navigator.share) return await navigator.share(shareData);
      await navigator.clipboard.writeText(url);
      this.lobby.message.show(TEXT.online.linkCopied, 'success');
    } catch {
      this.lobby.message.show(url, 'info');
    }
  }
}
