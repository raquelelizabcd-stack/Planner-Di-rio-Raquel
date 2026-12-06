import { jest } from '@jest/globals';

// All suites, including the original ones, run without external HTTP access.
globalThis.fetch = jest.fn(async () => { throw new Error('OFFLINE_TEST: external HTTP prohibited'); }) as any;
