import { describe, it, expect, jest } from '@jest/globals';
import { withoutCredentials, cleanLegacyCredentialCaches, GoogleGenAI } from './credentialSafety';

describe('Credential safety', () => {
  it('removes nested private fields and preserves ordinary data including zero', () => {
    expect(withoutCredentials({ id: 'x', count: 0, note: 'aula', nested: { apiKey: 'synthetic', encryptedKey: 'enc_synthetic', caption: 'manual' } }))
      .toEqual({ id: 'x', count: 0, note: 'aula', nested: { caption: 'manual' } });
  });
  it('scrubs secret-shaped content without exposing it', () => {
    const secret = 'sk-' + 'synthetic-test-only'.repeat(3);
    expect(withoutCredentials({ caption: `Texto ${secret}` }).caption).not.toContain(secret);
  });
  it('cleans known legacy credential caches, preserving project records and other modules', () => {
    const entries = new Map([
      ['raquel_api_keys', JSON.stringify({ gemini: 'synthetic' })],
      ['raquel_ai_providers_config', JSON.stringify([{ id: 'provider', encryptedKey: 'enc_synthetic', name: 'Metadata' }])],
      ['raquel_projects_dark', JSON.stringify([{ id: 'project', title: 'Projeto', password: 'synthetic' }])],
      ['raquel_diary_entries', 'private diary retained']
    ]);
    cleanLegacyCredentialCaches({ getItem: k => entries.get(k) ?? null, setItem: (k, v) => { entries.set(k, v); }, removeItem: k => { entries.delete(k); } });
    expect(entries.has('raquel_api_keys')).toBe(false);
    expect(JSON.parse(entries.get('raquel_projects_dark')!)).toEqual([{ id: 'project', title: 'Projeto' }]);
    expect(entries.get('raquel_diary_entries')).toBe('private diary retained');
    expect(entries.get('raquel_ai_providers_config')).not.toContain('enc_synthetic');
  });
  it('shared academic generator fails explicitly and never calls a paid API', async () => {
    jest.mocked(globalThis.fetch).mockClear();
    await expect(new GoogleGenAI().models.generateContent({ contents: 'aula' })).rejects.toThrow('Nenhuma API foi chamada');
    expect(globalThis.fetch).not.toHaveBeenCalled();
  });
});
