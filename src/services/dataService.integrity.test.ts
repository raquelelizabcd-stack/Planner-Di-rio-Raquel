import { jest, describe, it, expect, beforeEach } from '@jest/globals';
import { withoutCredentials } from '../lib/credentialSafety';

let response: any;
const query: any = { select: jest.fn(() => query), eq: jest.fn(() => query), order: jest.fn(() => query),
  delete: jest.fn(() => query), upsert: jest.fn(() => query), single: jest.fn(async () => response),
  then: (resolve: any, reject: any) => Promise.resolve(response).then(resolve, reject) };
const client = { from: jest.fn(() => query), auth: { getSession: jest.fn(async () => ({ data: { session: { user: { id: 'owner' } } } })) } };
jest.unstable_mockModule('../lib/supabase', () => ({ supabase: client }));
jest.unstable_mockModule('../agents/seguranca', () => ({ agenteSeguranca: { inspecionarBanco: (_table: string, _op: string, payload: any) => ({ sanitizado: withoutCredentials(payload) }) } }));
const { dataService, encryptApiKey, decryptApiKey } = await import('./dataService');
const stored = new Map<string, string>();
const storage = { getItem: (key: string) => stored.get(key) ?? null,
  setItem: (key: string, value: string) => { stored.set(key, value); }, removeItem: (key: string) => { stored.delete(key); } };
Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: storage });
beforeEach(() => { jest.clearAllMocks(); stored.clear(); response = { data: [], error: null }; });

describe('Actual legacy entry points', () => {
  it.each(['clearAllMarketingCache', 'syncAndValidateMarketingMetrics', 'fetchRealInstagramMetrics', 'getMetaAccessToken'] as const)
    ('%s is inert and cannot mutate data or advance the last success date', async method => {
      stored.set('last_auto_sync_timestamp', 'old-success');
      await expect(dataService[method]()).rejects.toThrow('interrompida');
      expect(client.from).not.toHaveBeenCalled();
      expect(query.delete).not.toHaveBeenCalled();
      expect(stored.get('last_auto_sync_timestamp')).toBe('old-success');
      expect(globalThis.fetch).not.toHaveBeenCalled();
    });
  it('does not read credential from database or local browser store', async () => {
    stored.set('raquel_agent_oauth_tokens', 'preserved remotely, never read');
    expect(await dataService.fetchOAuthTokens()).toEqual([]);
    expect(client.from).not.toHaveBeenCalled();
    expect(decryptApiKey('enc_synthetic')).toBe('');
    expect(() => encryptApiKey('synthetic')).toThrow();
  });
  it('empty Marketing ignores a cache containing historical demo data', async () => {
    stored.set('mkt_analytics', JSON.stringify([{ id: 'legacy-example', followers: 34 }]));
    expect(await dataService.fetchMarketingAnalytics()).toEqual([]);
    expect(stored.has('mkt_analytics')).toBe(true); // preserved, not promoted
  });
  it('failed remote save never updates persistent local content or reports success', async () => {
    stored.set('mkt_content', JSON.stringify([{ id: 'existing-content' }]));
    response = { data: null, error: { message: 'remote denial' } };
    await expect(dataService.saveMarketingContent({ id: 'new', title: 'draft', project: 'p', socialNetwork: 'Instagram' })).rejects.toThrow();
    expect(JSON.parse(stored.get('mkt_content')!)).toEqual([{ id: 'existing-content' }]);
  });
  it('failed explicit delete preserves the local historical record', async () => {
    stored.set('mkt_content', JSON.stringify([{ id: 'existing-content' }]));
    response = { data: null, error: { message: 'remote denial' } };
    await expect(dataService.deleteMarketingContent('existing-content')).rejects.toThrow();
    expect(JSON.parse(stored.get('mkt_content')!)).toEqual([{ id: 'existing-content' }]);
  });
  it('existing non-Marketing offline fallback remains functional and stores sanitized data', async () => {
    response = { data: null, error: { message: 'offline' } };
    await dataService.safeSave('study_topics', 'study-cache', { id: 'topic', title: 'Lesson', apiKey: 'synthetic', encryptedKey: 'enc_synthetic' });
    expect(JSON.parse(stored.get('study-cache')!)).toEqual([{ id: 'topic', title: 'Lesson' }]);
    expect(await dataService.safeFetch('study_topics', 'study-cache', [])).toEqual([{ id: 'topic', title: 'Lesson' }]);
  });
  it('cannot persist an old published status without proof', async () => {
    await expect(dataService.saveAgentPost({ id: 'post', status: 'publicado' })).rejects.toThrow('evidência');
    expect(query.upsert).not.toHaveBeenCalled();
  });
});

it('provider metadata query never selects stored private key columns', async () => {
  await dataService.safeFetch('ai_providers_config', 'metadata-cache', []);
  expect(query.select).toHaveBeenCalledWith('id,name,providerLabel');
});
it.each(['auth_tokens', 'agent_oauth_tokens'])('generic read rejects credential table %s before querying', async table => {
  await expect(dataService.safeFetch(table, 'none', [])).rejects.toThrow('desabilitada');
  expect(client.from).not.toHaveBeenCalled();
});
