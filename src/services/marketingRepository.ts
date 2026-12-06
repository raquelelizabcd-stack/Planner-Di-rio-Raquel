import { assertEditorialWrite } from '../lib/marketingIntegrity';
import { withoutCredentials } from '../lib/credentialSafety';

export const MARKETING_READ_ERROR = 'Não foi possível consultar os dados de Marketing. Os registros existentes foram preservados.';

/** Strict remote persistence. No fallback data, local writes, retries without ownership, or hidden success. */
export function createMarketingRepository(client: any) {
  async function owner() {
    const { data, error } = await client.auth.getSession();
    if (error || !data?.session?.user?.id) throw new Error('Sessão necessária para acessar Marketing.');
    return data.session.user.id as string;
  }
  return {
    async fetch<T>(table: string): Promise<T[]> {
      try {
        const userId = await owner();
        const { data, error } = await client.from(table).select('*').eq('user_id', userId);
        if (error) throw new Error(MARKETING_READ_ERROR);
        return withoutCredentials(data ?? []);
      } catch { throw new Error(MARKETING_READ_ERROR); }
    },
    async save<T extends { id: string }>(table: string, payload: T) {
      if (table === 'marketing_content_calendar' || table === 'agent_publicacao_posts') assertEditorialWrite(payload as any);
      if ((payload as any).status === 'Publicação externa confirmada') throw new Error('Confirmação externa exige integração de backend homologada.');
      const userId = await owner();
      const safe = withoutCredentials(payload);
      const { data, error } = await client.from(table).upsert({ ...safe, user_id: userId })
        .select('id').single();
      if (error || data?.id !== payload.id) throw new Error('Falha ao salvar Marketing. Nenhum sucesso remoto foi confirmado.');
    },
    async remove(table: string, id: string) {
      const userId = await owner();
      const { data, error } = await client.from(table).delete().eq('user_id', userId).eq('id', id).select('id');
      if (error || !data?.some((row: any) => row.id === id)) throw new Error('Exclusão não confirmada. O estado local foi preservado.');
    }
  };
}

/** Legacy synchronization is intentionally inert: no database, token, timer or timestamp writes. */
export async function unavailableMarketingSync(): Promise<never> {
  throw new Error('Atualização automática antiga interrompida. Aguardando importação validada da Muse; o último dado válido foi preservado.');
}
