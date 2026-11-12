import type { SignFeedback } from '../../../../domain/recognition/sign-feedback.model';
import { element } from './dom.util';
import { FINGER_NAMES, FINGER_STATES, MOVEMENT_NAMES, PALM_ORIENTATIONS, REGION_NAMES, TEXT, THUMB_POSITIONS } from './pt-br-text.data';

const listOrNothing = (items: string[]): string => (items.length === 0 ? TEXT.feedback.nothing : items.join(', '));

function feedbackLine(item: SignFeedback): string {
  switch (item.kind) {
    case 'noHands':
      return TEXT.feedback.noHands;
    case 'bothHands':
      return TEXT.feedback.bothHands;
    case 'otherHand':
      return TEXT.feedback.otherHand;
    case 'finger':
      return TEXT.feedback.finger(FINGER_NAMES[item.finger], FINGER_STATES[item.expected]);
    case 'thumb':
      return TEXT.feedback.thumb(THUMB_POSITIONS[item.expected]);
    case 'spread':
      return item.expected === 'apart' ? TEXT.feedback.spreadApart : TEXT.feedback.spreadTogether;
    case 'palm':
      return TEXT.feedback.palm(PALM_ORIENTATIONS[item.expected]);
    case 'holdLonger':
      return TEXT.feedback.holdLonger;
    case 'location':
      return TEXT.feedback.location(listOrNothing(item.expected.map((r) => REGION_NAMES[r])), listOrNothing(item.seen.map((r) => REGION_NAMES[r])));
    case 'movement':
      return TEXT.feedback.movement(listOrNothing(item.expected.map((m) => MOVEMENT_NAMES[m])), listOrNothing(item.seen.map((m) => MOVEMENT_NAMES[m])));
  }
}

export const feedbackList = (feedback: readonly SignFeedback[], limit: number): HTMLElement =>
  element('ul', { class: 'sign-feedback' }, feedback.slice(0, limit).map((item) => element('li', {}, [feedbackLine(item)])));
