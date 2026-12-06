import React from 'react';
import { MarketingObservation, metricView } from '../../lib/marketingIntegrity';

export default function MarketingMetrics({ accountId = '', observations = [], hasLegacy = false, error = false }:
  { accountId?: string; observations?: MarketingObservation[]; hasLegacy?: boolean; error?: boolean }) {
  return <div className="space-y-5">
    <div className="rounded-2xl border border-indigo-100 bg-indigo-50 p-5 text-slate-700">
      <h3 className="font-bold">Instagram · @raqueldevfullstack</h3>
      <p className="text-sm mt-2">Aguardando importação validada da Muse. Nenhuma conexão ou atualização automática é presumida.</p>
      {hasLegacy && <p className="text-xs mt-2">Registros antigos preservados. Contadores sem fonte comprovada não são apresentados como métricas verificadas.</p>}
    </div>
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
      {([['followers', 'Seguidores'], ['reach', 'Alcance'], ['interactions', 'Interações']] as const).map(([key, label]) => {
        const view = metricView(observations, accountId, key, { error, legacy: hasLegacy });
        return <section key={key} className="rounded-2xl border border-slate-200 p-5 bg-white">
          <h4 className="text-sm text-slate-500">{label}</h4>
          <p className="text-2xl font-bold text-indigo-700 mt-2">{view.value === null ? '—' : view.value.toLocaleString('pt-BR')}</p>
          <p role="status" className="text-xs mt-2 text-slate-600">{view.state}</p>
          {view.observation && <div className="text-xs mt-3 space-y-1 text-slate-500">
            <p>Fonte: Muse · {view.observation.sourceField}</p>
            <p>Período: {view.observation.periodStart} a {view.observation.periodEnd}</p>
            <p>Coleta: {view.observation.collectedAt}</p>
          </div>}
        </section>;
      })}
    </div>
    <p className="text-xs text-slate-500">Publicações, comentários, formatos e gráficos serão exibidos quando houver dados com origem e período identificados. Importação JSON será implementada na próxima missão.</p>
  </div>;
}
