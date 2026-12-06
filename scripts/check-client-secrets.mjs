import { build } from 'vite';
import { mkdtemp, readdir, readFile, rm } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';

// Synthetic canaries only. Never read or print production environment values.
const names = ['GEMINI_API_KEY', 'OPENAI_API_KEY', 'VITE_OPENAI_API_KEY', 'VITE_INSTAGRAM_APP_SECRET',
  'VITE_GEMINI_API_KEY', 'SUPABASE_SERVICE_ROLE_KEY', 'VITE_SUPABASE_SERVICE_ROLE_KEY', 'VITE_SUPABASE_URL_PRIVATE'];
const canaries = names.map((name, i) => { const value = `MISSION02_SYNTHETIC_PRIVATE_CANARY_${i}_ONLY`; process.env[name] = value; return value; });
process.env.VITE_SUPABASE_URL = 'https://public-config-test.supabase.co';
process.env.VITE_SUPABASE_ANON_KEY = 'public-synthetic-configuration-only-'.repeat(2);
let publicConfigurationRetained = false;
const output = await mkdtemp(path.join(os.tmpdir(), 'planner-bundle-security-'));
try {
  await build({ configFile: path.resolve('vite.config.ts'), build: { outDir: output, emptyOutDir: true }, logLevel: 'error' });
  async function scan(dir) {
    for (const entry of await readdir(dir, { withFileTypes: true })) {
      const file = path.join(dir, entry.name);
      if (entry.isDirectory()) await scan(file);
      else {
        const text = await readFile(file, 'utf8');
        publicConfigurationRetained ||= text.includes('https://public-config-test.supabase.co');
        if (canaries.some(secret => text.includes(secret))) throw new Error('FAIL: a synthetic private credential reached the bundle');
        if (/\bEAA[A-Za-z0-9]{30,}\b/.test(text)) throw new Error('FAIL: Meta credential pattern in bundle');
      }
    }
  }
  await scan(output);
  if (!publicConfigurationRetained) throw new Error('FAIL: public Supabase configuration was lost');
  console.log('PASS: private credential canaries absent from all emitted client assets.');
} finally { await rm(output, { recursive: true, force: true }); }
