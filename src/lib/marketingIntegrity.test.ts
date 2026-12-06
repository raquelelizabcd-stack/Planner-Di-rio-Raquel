import { describe, it, expect } from '@jest/globals';
import { metricView, publicationState, assertEditorialWrite, MarketingObservation, EDITORIAL_STATES } from './marketingIntegrity';

const now = Date.parse('2026-12-06T12:00:00Z');
const observation: MarketingObservation = { accountId: 'account-test', metric: 'followers', value: 0, source: 'muse',
  sourceField: 'followers_count', importId: 'test-import', periodStart: '2026-12-06T00:00:00Z',
  periodEnd: '2026-12-06T10:00:00Z', collectedAt: '2026-12-06T11:00:00Z' };

describe('Honest metric states', () => {
  it('missing data never becomes a fictitious number', () => {
    expect(metricView([], 'account-test', 'followers', { now })).toMatchObject({ value: null, state: 'Sem dados' });
  });
  it('legacy counters await import and do not establish provenance', () => {
    expect(metricView([], 'account-test', 'followers', { now, legacy: true })).toMatchObject({ value: null, state: 'Aguardando importação' });
  });
  it('zero is valid and retains its source, period and collection date', () => {
    expect(metricView([observation], 'account-test', 'followers', { now })).toMatchObject({ value: 0, state: 'Dados disponíveis', observation });
  });
  it('stale observations remain visible with warning', () => {
    expect(metricView([observation], 'account-test', 'followers', { now: now + 3 * 86400000 })).toMatchObject({ value: 0, state: 'Dados desatualizados' });
  });
  it('failure preserves the last good value and last real collection date', () => {
    expect(metricView([observation], 'account-test', 'followers', { now, error: true })).toMatchObject({ value: 0, state: 'Falha na atualização', observation });
  });
  it.each([
    { value: null }, { value: -1 }, { value: NaN }, { value: '34' }, { source: 'legacy' }, { importId: '' },
    { sourceField: '' }, { collectedAt: 'invalid' }, { accountId: 'another-account' },
    { periodStart: '2026-12-07T00:00:00Z' }, { periodEnd: '2026-12-07T00:00:00Z' }
  ])('rejects invalid or unproven observation %j', patch => {
    expect(metricView([{ ...observation, ...patch } as any], 'account-test', 'followers', { now }).value).toBeNull();
  });
});

describe('Publication evidence', () => {
  it.each(['Publicado', 'publicado', 'Publicação externa confirmada', 'Publicação manual registrada'])('never confirms %s without evidence', status => {
    expect(publicationState(status)).toBe('Em revisão');
    expect(() => assertEditorialWrite({ status })).toThrow();
  });
  it('an internal schedule is not an external publication', () => expect(publicationState('agendado')).toBe('Agendamento interno'));
  it.each(EDITORIAL_STATES.filter(s => !s.startsWith('Publicação')))('accepts internal state %s', status => {
    expect(() => assertEditorialWrite({ status })).not.toThrow();
  });
  it('allows manual records only with dated reference', () => {
    const evidence = { kind: 'manual' as const, reference: 'https://example.test/manual-post', confirmedAt: '2026-01-01T00:00:00Z' };
    expect(publicationState('Publicação manual registrada', evidence)).toBe('Publicação manual registrada');
    expect(publicationState('Publicação externa confirmada', evidence)).toBe('Em revisão');
  });
});
