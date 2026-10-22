import type { StoredResearchEvent } from './research-store.port';

const COLUMNS = ['id', 'participant_code', 'stage', 'type', 'occurred_at', 'received_at', 'payload'];
const LINE_END = '\r\n';
const FORMULA_START = /^[=+\-@]/;
const NEEDS_QUOTES = /[",\r\n]/;

const neutralizeFormula = (text: string): string => (FORMULA_START.test(text) ? `'${text}` : text);

function quoted(text: string): string {
  const safe = neutralizeFormula(text);
  return NEEDS_QUOTES.test(safe) ? `"${safe.replaceAll('"', '""')}"` : safe;
}

function payloadOf(event: StoredResearchEvent): string {
  const { id: _id, participantCode: _code, stage: _stage, type: _type, occurredAt: _occurred, receivedAt: _received, ...payload } = event;
  return JSON.stringify(payload);
}

const rowOf = (event: StoredResearchEvent): string =>
  [event.id, event.participantCode, event.stage, event.type, event.occurredAt, event.receivedAt, payloadOf(event)].map(quoted).join(',');

export const toCsv = (events: readonly StoredResearchEvent[]): string =>
  [COLUMNS.join(','), ...events.map(rowOf)].map((line) => `${line}${LINE_END}`).join('');
