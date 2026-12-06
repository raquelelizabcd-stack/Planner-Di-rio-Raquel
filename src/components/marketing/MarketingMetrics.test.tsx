import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { it, expect } from '@jest/globals';
import MarketingMetrics from './MarketingMetrics';

it('renders no operational demo metrics, posts, or comments before import', () => {
  const html = renderToStaticMarkup(<MarketingMetrics hasLegacy />);
  expect(html).toContain('Aguardando importação');
  expect(html).not.toContain('45.200'); expect(html).not.toContain('3.450'); expect(html).not.toContain('@prof_lucas');
  expect(html).toContain('Registros antigos preservados');
});
it('renders zero and provenance rather than substituting defaults', () => {
  const date = new Date().toISOString();
  const html = renderToStaticMarkup(<MarketingMetrics accountId="test" observations={[{ accountId: 'test', source: 'muse', metric: 'followers',
    value: 0, importId: 'test', sourceField: 'followers_count', periodStart: date, periodEnd: date, collectedAt: date }]} />);
  expect(html).toContain('>0</p>'); expect(html).toContain('followers_count'); expect(html).toContain('Coleta:'); expect(html).toContain(date);
});
