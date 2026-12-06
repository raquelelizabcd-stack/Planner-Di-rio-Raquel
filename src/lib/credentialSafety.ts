/** Only public Supabase configuration belongs in the browser. Never log input. */
const privateField = /^(?:api[_-]?key|encryptedKey|access[_-]?token|refresh[_-]?token|client[_-]?secret|secret|password|senha|authorization|token|gemini|openai|claude|deepseek)$/i;
const privateValue = /\b(?:EAA[A-Za-z0-9]{30,}|sk-[A-Za-z0-9_-]{16,}|AIza[A-Za-z0-9_-]{25,}|sb_secret_[A-Za-z0-9_-]+|eyJ[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+)\b/g;

export function withoutCredentials<T>(value: T): T {
  if (typeof value === 'string') return value.replace(privateValue, '[credencial removida]') as T;
  if (Array.isArray(value)) return value.map(withoutCredentials) as T;
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.entries(value).filter(([key]) => !privateField.test(key))
      .map(([key, item]) => [key, withoutCredentials(item)])) as T;
  }
  return value;
}

/** Target only legacy application caches; never remove notes, contents or Supabase sessions. */
export function cleanLegacyCredentialCaches(storage: Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>) {
  for (const key of ['raquel_api_keys', 'raquel_ai_providers_config', 'raquel_agent_oauth_tokens',
    'mkt_social_accounts', 'raquel_projects_dark']) {
    const raw = storage.getItem(key);
    if (!raw) continue;
    if (key === 'raquel_api_keys') { storage.removeItem(key); continue; }
    try { storage.setItem(key, JSON.stringify(withoutCredentials(JSON.parse(raw)))); }
    catch { /* Preserve unreadable non-credential data; never log the value. */ }
  }
}

export const BROWSER_AI_UNAVAILABLE = 'Geração automática indisponível: credenciais privadas não são aceitas no navegador. Prepare o conteúdo no ChatGPT e mantenha seus materiais manuais no Planner. Nenhuma API foi chamada.';

/** Compatibility boundary for existing academic generators; cannot perform network calls. */
export class GoogleGenAI {
  constructor(_options?: unknown) {}
  models = { generateContent: async (_request: any): Promise<any> => { throw new Error(BROWSER_AI_UNAVAILABLE); } };
}
