export type MetricState = 'Sem dados' | 'Aguardando importação' | 'Dados disponíveis' | 'Dados desatualizados' | 'Falha na atualização';
export interface MarketingObservation {
  accountId: string;
  metric: 'followers' | 'reach' | 'interactions';
  value: number | null;
  source: 'muse';
  sourceField: string;
  importId: string;
  periodStart: string;
  periodEnd: string;
  collectedAt: string;
}

/** Read-only extension point for Mission 03. Legacy account counters are never evidence. */
export function metricView(observations: readonly MarketingObservation[], accountId: string, metric: MarketingObservation['metric'],
  options: { now?: number; error?: boolean; legacy?: boolean } = {}) {
  const now = options.now ?? Date.now();
  const valid = observations.filter(o => o.accountId === accountId && o.metric === metric && o.source === 'muse'
    && !!o.importId?.trim() && !!o.sourceField?.trim() && typeof o.value === 'number' && Number.isFinite(o.value) && o.value >= 0
    && Number.isFinite(Date.parse(o.periodStart)) && Number.isFinite(Date.parse(o.periodEnd))
    && Date.parse(o.periodStart) <= Date.parse(o.periodEnd) && Date.parse(o.periodEnd) <= Date.parse(o.collectedAt)
    && Number.isFinite(Date.parse(o.collectedAt)) && Date.parse(o.collectedAt) <= now)
    .sort((a, b) => Date.parse(b.collectedAt) - Date.parse(a.collectedAt))[0];
  const state: MetricState = options.error ? 'Falha na atualização' : valid
    ? (now - Date.parse(valid.collectedAt) > 48 * 60 * 60 * 1000 ? 'Dados desatualizados' : 'Dados disponíveis')
    : options.legacy ? 'Aguardando importação' : 'Sem dados';
  return { state, value: valid?.value ?? null, observation: valid ?? null };
}

export const EDITORIAL_STATES = ['Rascunho', 'Em revisão', 'Aprovado', 'Agendamento interno',
  'Publicação manual registrada', 'Publicação externa confirmada', 'Falha'] as const;
export type EditorialState = typeof EDITORIAL_STATES[number];
export interface PublicationEvidence { kind: 'manual' | 'external'; reference: string; confirmedAt: string; }
export function publicationState(status: string, evidence?: PublicationEvidence): EditorialState {
  const valid = evidence?.reference?.trim() && Number.isFinite(Date.parse(evidence.confirmedAt))
    && Date.parse(evidence.confirmedAt) <= Date.now();
  if ((status === 'Publicação manual registrada') && valid && evidence?.kind === 'manual') return status;
  if (status === 'Publicação externa confirmada' && valid && evidence?.kind === 'external') return status;
  if (['publicado', 'Publicado', 'Publicação manual registrada', 'Publicação externa confirmada'].includes(status)) return 'Em revisão';
  if (['agendado', 'Agendado'].includes(status)) return 'Agendamento interno';
  if (status === 'Em Produção') return 'Em revisão';
  return EDITORIAL_STATES.includes(status as EditorialState) ? status as EditorialState : 'Rascunho';
}
export function assertEditorialWrite(record: { status?: string; publicationEvidence?: PublicationEvidence }) {
  if (record.status && publicationState(record.status, record.publicationEvidence) !== record.status)
    throw new Error('Estado editorial não confirmado. Registre evidência antes de indicar publicação.');
}
