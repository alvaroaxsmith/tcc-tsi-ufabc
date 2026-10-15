import type { SignVariation } from '../../../../domain/glossary/glossary-term.model';
import { LIBRATECA_LOCATIONS, LIBRATECA_MOVEMENTS } from '../../../../domain/glossary/librateca-parameters.data';
import { findHandshape } from '../../../../domain/recognition/handshape-catalog.data';
import { element } from './dom.util';
import { TEXT } from './pt-br-text.data';

const TYPE_FEATURE = 'Tipo';

const handDescriptions = (variation: SignVariation) =>
  variation.dominantHandshapes.map((id) => findHandshape(id)?.description ?? `nº ${id}`).join(' · ');

const locationNames = (variation: SignVariation) =>
  variation.locationIds.map((id) => LIBRATECA_LOCATIONS[id] ?? `nº ${id}`).join(', ');

const movementNames = (variation: SignVariation) =>
  variation.movementIds
    .map((id) => LIBRATECA_MOVEMENTS[id])
    .filter((movement) => movement?.feature === TYPE_FEATURE)
    .map((movement) => movement!.name)
    .join(', ');

const hintRow = (label: string, value: string) =>
  value && element('div', { class: 'hint-row' }, [element('dt', {}, [label]), element('dd', {}, [value])]);

export const signHints = (variation: SignVariation): HTMLElement =>
  element('dl', { class: 'sign-hints' }, [
    hintRow(TEXT.hints.hand, handDescriptions(variation)),
    hintRow(TEXT.hints.place, locationNames(variation)),
    hintRow(TEXT.hints.movement, movementNames(variation)),
  ]);

export const sourceCredit = (variation: SignVariation): HTMLElement =>
  element('p', { class: 'source-credit' }, [variation.source ? TEXT.hints.source(variation.source) : TEXT.hints.unknownSource]);
