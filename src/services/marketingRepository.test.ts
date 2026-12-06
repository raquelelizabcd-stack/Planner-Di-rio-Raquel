import { jest, describe, it, expect, beforeEach } from '@jest/globals';
import { createMarketingRepository, unavailableMarketingSync } from './marketingRepository';

let result: any;
const query: any = {
  select: jest.fn(() => query), eq: jest.fn(() => query), upsert: jest.fn(() => query), delete: jest.fn(() => query),
  single: jest.fn(async () => result), then: (resolve: any, reject: any) => Promise.resolve(result).then(resolve, reject)
};
const client = { from: jest.fn(() => query), auth: { getSession: jest.fn(async () => ({ data: { session: { user: { id: 'owner-test' } } }, error: null })) } };
const repo = createMarketingRepository(client);
beforeEach(() => { jest.clearAllMocks(); result = { data: [], error: null }; });

describe('Non-destructive marketing operations', () => {
  it('disabled synchronization cannot delete history, change timestamps, or call a provider', async () => {
    await expect(unavailableMarketingSync()).rejects.toThrow('último dado válido');
    expect(client.from).not.toHaveBeenCalled(); expect(query.delete).not.toHaveBeenCalled();
    expect(globalThis.fetch).not.toHaveBeenCalled();
  });
  it('empty remote table stays empty without examples', async () => expect(await repo.fetch('marketing_analytics')).toEqual([]));
  it('read error is explicit instead of falling back to fake data', async () => {
    result = { error: { message: 'private echoed details' }, data: null };
    await expect(repo.fetch('marketing_analytics')).rejects.toThrow('registros existentes foram preservados');
  });
  it('uses authenticated owner on every read and write', async () => {
    await repo.fetch('marketing_content');
    expect(query.eq).toHaveBeenCalledWith('user_id', 'owner-test');
    result = { data: { id: 'draft-test' }, error: null };
    await repo.save('marketing_content', { id: 'draft-test', user_id: 'attacker' });
    expect(query.upsert).toHaveBeenCalledWith({ id: 'draft-test', user_id: 'owner-test' });
  });
  it('requires explicit remote confirmation before reporting save success', async () => {
    result = { data: null, error: { message: 'credential echo must not escape' } };
    await expect(repo.save('marketing_content', { id: 'test' })).rejects.toThrow('Nenhum sucesso remoto');
    result = { data: null, error: null };
    await expect(repo.save('marketing_content', { id: 'test' })).rejects.toThrow('Nenhum sucesso remoto');
  });
  it('does not retry a write without ownership when a column is missing', async () => {
    result = { data: null, error: { message: 'column user_id does not exist' } };
    await expect(repo.save('marketing_content', { id: 'test' })).rejects.toThrow();
    expect(query.upsert).toHaveBeenCalledTimes(1);
  });
  it('failed explicit removal does not report false success', async () => {
    result = { data: null, error: { message: 'denied' } };
    await expect(repo.remove('marketing_content', 'test')).rejects.toThrow('estado local foi preservado');
  });
  it('no matching row is not a confirmed deletion', async () => {
    await expect(repo.remove('marketing_content', 'unknown')).rejects.toThrow();
  });
  it('browser cannot claim an external confirmation, even with fabricated evidence', async () => {
    await expect(repo.save('marketing_content_calendar', { id: 'test', status: 'Publicação externa confirmada', publicationEvidence: { kind: 'external', reference: 'fabricated', confirmedAt: '2026-01-01T00:00:00Z' } })).rejects.toThrow('backend homologada');
    expect(query.upsert).not.toHaveBeenCalled();
  });
});
