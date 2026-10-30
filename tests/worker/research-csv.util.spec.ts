import { describe, expect, it } from 'vitest';
import { toCsv } from '../../worker/research-csv.util';
import type { StoredResearchEvent } from '../../worker/research-store.port';

const answer = (text: string): StoredResearchEvent => ({
  id: '0b6f4c1e-5d1a-4f7e-9a0c-1d2e3f4a5b6c',
  participantCode: 'K7M2QXAB',
  stage: 'posttest',
  occurredAt: '2026-10-22T12:00:00.000Z',
  receivedAt: '2026-10-22T12:00:05.000Z',
  type: 'questionnaire_answered',
  itemId: 'helped',
  answer: text,
  attempt: 1,
});

const rowsOf = (csv: string) => csv.split('\r\n');

describe('toCsv', () => {
  it('starts with the column names', () => {
    expect(rowsOf(toCsv([]))[0]).toBe('id,participant_code,stage,type,occurred_at,received_at,payload');
  });

  it('puts the event fields in columns and the rest in a JSON payload', () => {
    expect(rowsOf(toCsv([answer('Os vídeos')]))[1]).toBe(
      '0b6f4c1e-5d1a-4f7e-9a0c-1d2e3f4a5b6c,K7M2QXAB,posttest,questionnaire_answered,2026-10-22T12:00:00.000Z,2026-10-22T12:00:05.000Z,"{""itemId"":""helped"",""answer"":""Os vídeos"",""attempt"":1}"',
    );
  });

  it('keeps commas, quotes and line breaks inside one quoted field', () => {
    const csv = toCsv([answer('ajudou, "muito"\nsim')]);
    expect(rowsOf(csv)).toHaveLength(3);
    expect(csv).toContain('\\""muito\\""');
  });

  it('never starts a cell with a spreadsheet formula', () => {
    const cells = rowsOf(toCsv([{ ...answer('x'), participantCode: '=CMD()' }]))[1]!.split(',');
    expect(cells[1]).toBe(`'=CMD()`);
  });

  it('keeps open answers unchanged inside the payload', () => {
    const csv = toCsv([answer('- o tempo de câmera'), answer('=HYPERLINK("x")')]);
    const payloads = rowsOf(csv)
      .slice(1, 3)
      .map((row) => JSON.parse(row.slice(row.indexOf(',"{') + 2, -1).replaceAll('""', '"')));
    expect(payloads.map((payload) => payload.answer)).toEqual(['- o tempo de câmera', '=HYPERLINK("x")']);
  });

  it('ends every line with CRLF', () => {
    expect(toCsv([answer('a')]).endsWith('\r\n')).toBe(true);
  });
});
