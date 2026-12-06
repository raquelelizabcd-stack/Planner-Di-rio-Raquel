import { withoutCredentials } from '../lib/credentialSafety';
import { createMarketingRepository, unavailableMarketingSync } from './marketingRepository';
import { assertEditorialWrite, publicationState } from '../lib/marketingIntegrity';
import { supabase } from '../lib/supabase';
import { agenteSeguranca } from '../agents/seguranca';
import { 
  Project, 
  KanbanTask, 
  Transaction, 
  CodeSnippet,
  MarketingProject,
  MarketingContent,
  MarketingCalendarEvent,
  MarketingLead,
  MarketingCampaign,
  MarketingSocialAccount,
  MarketingIdea,
  MarketingAnalytics,
  FinanceDashboardSummary,
  ProfessoraMarketingItem,
  ProfessoraClass,
  AgentStatus,
  AgentExecutionLog,
  AntigravityTokenMeter,
  DebugIARecord,
  AIProviderConfig,
  AITokenHistoryRecord,
  AIOptimizationSettings
} from '../types';

const marketingRepository = createMarketingRepository(supabase);
const isMarketingTable = (table: string) => table.startsWith('marketing_') || table === 'agent_publicacao_posts';

export const dataService = {
  // Projects
  async fetchProjects(): Promise<Project[]> {
    const { data, error } = await supabase
      .from('projects')
      .select('*')
      .order('createdAt', { ascending: false });

    if (error) {
      console.debug('Detalhes de dados omitidos por segurança.');
      return [];
    }
    return data || [];
  },

  async saveProject(project: Project) {
    const { sanitizado } = agenteSeguranca.inspecionarBanco('projects', 'insert', project);
    const safeProject = sanitizado as Project;
    console.debug('Detalhes de dados omitidos por segurança.');
    const { error } = await supabase
      .from('projects')
      .upsert(safeProject);

    if (error) {
      console.debug('Detalhes de dados omitidos por segurança.');
      throw error;
    }
  },

  async deleteProject(id: string) {
    const { error } = await supabase
      .from('projects')
      .delete()
      .eq('id', id);

    if (error) {
      console.debug('Detalhes de dados omitidos por segurança.');
      throw error;
    }
  },

  // Reminders (KanbanTasks)
  async fetchReminders(): Promise<KanbanTask[]> {
    const { data, error } = await supabase
      .from('reminders')
      .select('*');

    if (error) {
      console.debug('Detalhes de dados omitidos por segurança.');
      return [];
    }
    return data || [];
  },

  async saveReminder(reminder: KanbanTask) {
    const { sanitizado } = agenteSeguranca.inspecionarBanco('reminders', 'insert', reminder);
    const safeReminder = sanitizado as KanbanTask;
    const { error } = await supabase
      .from('reminders')
      .upsert(safeReminder);

    if (error) {
      console.debug('Detalhes de dados omitidos por segurança.');
      throw error;
    }
  },

  async deleteReminder(id: string) {
    const { error } = await supabase
      .from('reminders')
      .delete()
      .eq('id', id);

    if (error) {
      console.debug('Detalhes de dados omitidos por segurança.');
      throw error;
    }
  },

  // Transactions
  async fetchTransactions(): Promise<Transaction[]> {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session?.user) return [];

    const { data, error } = await supabase
      .from('transactions')
      .select('*')
      .eq('user_id', session.user.id)
      .order('id', { ascending: false });

    if (error) {
      console.debug('Detalhes de dados omitidos por segurança.');
      return [];
    }
    return data || [];
  },

  async testConnection() {
    try {
      console.debug('Detalhes de dados omitidos por segurança.');
      
      const { data: { session } } = await supabase.auth.getSession();
      console.debug('Detalhes de dados omitidos por segurança.');
      
      console.debug('Detalhes de dados omitidos por segurança.');
      const { data, error, count } = await supabase
        .from('transactions')
        .select('*', { count: 'exact', head: true })
        .limit(1);
        
      if (error) {
        console.debug('Detalhes de dados omitidos por segurança.');
        // Se o erro for "JWT expired", o usuário precisa logar de novo
        if (error.message.includes('JWT')) return { success: false, error: 'Sua sessão expirou. Por favor, saia do sistema e entre novamente com Google.' };
        return { success: false, error: 'Consulta remota não confirmada. Verifique sessão e permissões.' };
      }
      
      console.debug('Detalhes de dados omitidos por segurança.');
      return { success: true, count: count || 0 };
    } catch (err: any) {
      console.debug('Detalhes de dados omitidos por segurança.');
      return { success: false, error: 'Conexão remota não confirmada.' };
    }
  },

  async saveTransaction(transaction: Transaction) {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session?.user) throw new Error('Acesso negado. Faça login novamente.');

    // Sanitização do status de acordo com a regra de valor padrão 'Pendente'
    let sanitizedStatus = (transaction.status || 'Pendente').trim();

    // Mapeamento direto com as colunas confirmadas via imagem do usuário
    const transactionData = {
      id: transaction.id,
      user_id: session.user.id,
      type: transaction.type, // 'income' ou 'expense'
      title: transaction.title || 'Sem título',
      amount: Number(transaction.amount),
      category: transaction.category || 'Outros',
      dueDate: transaction.dueDate || null,
      status: sanitizedStatus,
      paymentMethod: transaction.paymentMethod || 'Pix',
      recurrence: transaction.recurrence || 'Único',
      updatedAt: new Date().toISOString()
    };

    console.debug('Detalhes de dados omitidos por segurança.');

    const { error } = await supabase
      .from('transactions')
      .upsert(transactionData);

    if (error) {
      console.debug('Detalhes de dados omitidos por segurança.');
      throw new Error(`Erro no banco de dados (${error.code}): ${error.message}`);
    }
  },

  async deleteTransaction(id: string) {
    const { error } = await supabase
      .from('transactions')
      .delete()
      .eq('id', id);

    if (error) {
      console.debug('Detalhes de dados omitidos por segurança.');
      throw error;
    }
  },

  async fetchFinanceDashboardSummary(): Promise<FinanceDashboardSummary[]> {
    try {
      const { data, error } = await supabase
        .from('finance_dashboard_summary')
        .select('*')
        .order('mes', { ascending: true });

      if (!error && data && data.length > 0) {
        return data as FinanceDashboardSummary[];
      }
    } catch (err) {
      console.debug('Detalhes de dados omitidos por segurança.');
    }
    return [];
  },


  // Snippets
  _cachedSnippetsTable: null as string | null,
  async getSnippetsTable(): Promise<string> {
    if (this._cachedSnippetsTable) return this._cachedSnippetsTable;

    // Try 'snippets' table
    const { error: err1 } = await supabase.from('snippets').select('id').limit(1);
    if (!err1 || (err1.code !== 'P0001' && err1.code !== '42P01' && !err1.message?.includes('does not exist'))) {
      this._cachedSnippetsTable = 'snippets';
      return 'snippets';
    }

    // Try 'code_snippets' table
    this._cachedSnippetsTable = 'code_snippets';
    return 'code_snippets';
  },

  async fetchSnippets(): Promise<CodeSnippet[]> {
    const table = await this.getSnippetsTable();
    const { data, error } = await supabase
      .from(table)
      .select('*');

    if (error) {
      console.debug('Detalhes de dados omitidos por segurança.');
      return [];
    }
    return data || [];
  },

  async saveSnippet(snippet: CodeSnippet) {
    const { data: { session } } = await supabase.auth.getSession();
    const table = await this.getSnippetsTable();
    
    // Attempt standard fields first
    const payload: any = {
      id: snippet.id,
      title: snippet.title,
      language: snippet.language,
      code: snippet.code
    };

    // If session exists, try adding user_id
    if (session?.user?.id) {
      payload.user_id = session.user.id;
    }

    const { error } = await supabase
      .from(table)
      .upsert(payload);

    if (error) {
      console.debug('Detalhes de dados omitidos por segurança.');
      if (error.message?.includes('user_id') && payload.user_id) {
        delete payload.user_id;
        const retryResult = await supabase.from(table).upsert(payload);
        if (retryResult.error) {
          throw new Error(`Erro ao salvar snippet no Supabase: ${retryResult.error.message}`);
        }
        return;
      }
      throw new Error(`Erro ao salvar snippet no Supabase: ${error.message}`);
    }
  },

  async deleteSnippet(id: string) {
    const table = await this.getSnippetsTable();
    const { error } = await supabase
      .from(table)
      .delete()
      .eq('id', id);

    if (error) {
      console.debug('Detalhes de dados omitidos por segurança.');
      throw error;
    }
  },

  // Generic Safe Supabase/LocalStorage layer for Central de Marketing
  async safeFetch<T>(tableName: string, localStorageKey: string, defaultVal: T[]): Promise<T[]> {
    if (tableName === 'auth_tokens' || tableName === 'agent_oauth_tokens') throw new Error('Leitura de credenciais desabilitada no navegador.');
    if (isMarketingTable(tableName)) return marketingRepository.fetch<T>(tableName);
    try {
      const columns = tableName === 'ai_providers_config' ? 'id,name,providerLabel' : '*';
      const { data, error } = await supabase.from(tableName).select(columns);
      if (error) {
        if (error.code === '42P01' || error.message?.includes('does not exist')) {
          const l = localStorage.getItem(localStorageKey);
          return withoutCredentials(l ? JSON.parse(l) : defaultVal);
        }
        console.debug('Detalhes de dados omitidos por segurança.');
        const l = localStorage.getItem(localStorageKey);
        return withoutCredentials(l ? JSON.parse(l) : defaultVal);
      }
      // If table exists but has no data, return cached/local data or default
      if (!data || data.length === 0) {
        const l = localStorage.getItem(localStorageKey);
        return withoutCredentials(l ? JSON.parse(l) : defaultVal);
      }
      return withoutCredentials(data as unknown as T[]);
    } catch {
      const l = localStorage.getItem(localStorageKey);
      return withoutCredentials(l ? JSON.parse(l) : defaultVal);
    }
  },

  async safeSave<T extends { id: string }>(tableName: string, localStorageKey: string, payload: T) {
    payload = withoutCredentials(agenteSeguranca.inspecionarBanco(tableName, 'insert', payload).sanitizado || payload);
    if (isMarketingTable(tableName)) {
      if (tableName === 'marketing_content_calendar' || tableName === 'agent_publicacao_posts') assertEditorialWrite(payload as any);
      return marketingRepository.save(tableName, payload);
    }
    try {
      const { sanitizado } = agenteSeguranca.inspecionarBanco(tableName, 'insert', payload);
      const safePayload = (sanitizado || payload) as T;
      const { data: { session } } = await supabase.auth.getSession();
      const dbPayload: any = { ...safePayload };
      if (session?.user?.id) {
        dbPayload.user_id = session.user.id;
      }
      if (tableName === 'marketing_social_accounts') {
        delete dbPayload.engagement;
        delete dbPayload.posts_count;
      }
      if (tableName === 'professora_marketing_ia') {
        const p = payload as any;
        dbPayload.nome_turma = p.name || p.nome_turma;
        dbPayload.modulo = p.subject || p.modulo;
        dbPayload.periodo = p.gradeYear || p.periodo;
        dbPayload.descricao = p.description || p.descricao;
        dbPayload.status = p.status || 'Ativa';
        delete dbPayload.name;
        delete dbPayload.subject;
        delete dbPayload.gradeYear;
        delete dbPayload.description;
        delete dbPayload.linkedItemIds;
        delete dbPayload.createdAt;
        delete dbPayload.updatedAt;
        delete dbPayload.stats;
      }
      const { error } = await supabase.from(tableName).upsert(dbPayload);
      if (error) {
        console.warn(`Persistência remota indisponível em ${tableName}; somente cópia local.`);
        if (error.message?.includes('user_id') && dbPayload.user_id) {
          delete dbPayload.user_id;
          try {
            await supabase.from(tableName).upsert(dbPayload);
          } catch (e) {
            console.debug('Detalhes de dados omitidos por segurança.');
          }
        }
      }
    } catch (e) {
      console.warn('Falha na persistência; detalhe omitido por segurança.');
    } finally {
      const l = localStorage.getItem(localStorageKey);
      let items: T[] = l ? JSON.parse(l) : [];
      const idx = items.findIndex((item: any) => item.id === payload.id);
      if (idx >= 0) {
        items[idx] = payload;
      } else {
        items.unshift(payload);
      }
      localStorage.setItem(localStorageKey, JSON.stringify(items));
    }
  },

  async safeDelete(tableName: string, localStorageKey: string, id: string) {
    if (isMarketingTable(tableName)) return marketingRepository.remove(tableName, id);
    try {
      const { error } = await supabase.from(tableName).delete().eq('id', id);
      if (error) console.debug('Detalhes de dados omitidos por segurança.');
    } catch (e) {
      console.debug('Detalhes de dados omitidos por segurança.');
    } finally {
      const l = localStorage.getItem(localStorageKey);
      if (l) {
        const items: any[] = JSON.parse(l);
        const filtered = items.filter(item => item.id !== id);
        localStorage.setItem(localStorageKey, JSON.stringify(filtered));
      }
    }
  },

  // Central de Marketing specific helper API
  async fetchMarketingProjects(): Promise<MarketingProject[]> {
    return dataService.safeFetch<MarketingProject>('marketing_projects', 'mkt_projects', []);
  },

  async saveMarketingProject(proj: MarketingProject) {
    return dataService.safeSave<MarketingProject>('marketing_projects', 'mkt_projects', proj);
  },

  async deleteMarketingProject(id: string) {
    return dataService.safeDelete('marketing_projects', 'mkt_projects', id);
  },

  async fetchMarketingContent(): Promise<MarketingContent[]> {
    return dataService.safeFetch<MarketingContent>('marketing_content', 'mkt_content', []);
  },

  async saveMarketingContent(content: MarketingContent) {
    return dataService.safeSave<MarketingContent>('marketing_content', 'mkt_content', content);
  },

  async deleteMarketingContent(id: string) {
    return dataService.safeDelete('marketing_content', 'mkt_content', id);
  },

  async fetchMarketingCalendarEvents(): Promise<MarketingCalendarEvent[]> {
    return dataService.safeFetch<MarketingCalendarEvent>('marketing_content_calendar', 'mkt_calendar', []);
  },

  async saveMarketingCalendarEvent(ev: MarketingCalendarEvent) {
    return dataService.safeSave<MarketingCalendarEvent>('marketing_content_calendar', 'mkt_calendar', ev);
  },

  async deleteMarketingCalendarEvent(id: string) {
    return dataService.safeDelete('marketing_content_calendar', 'mkt_calendar', id);
  },

  async fetchMarketingLeads(): Promise<MarketingLead[]> {
    return dataService.safeFetch<MarketingLead>('marketing_leads', 'mkt_leads', []);
  },

  async saveMarketingLead(lead: MarketingLead) {
    return dataService.safeSave<MarketingLead>('marketing_leads', 'mkt_leads', lead);
  },

  async deleteMarketingLead(id: string) {
    return dataService.safeDelete('marketing_leads', 'mkt_leads', id);
  },

  async fetchMarketingCampaigns(): Promise<MarketingCampaign[]> {
    return dataService.safeFetch<MarketingCampaign>('marketing_campaigns', 'mkt_campaigns', []);
  },

  async saveMarketingCampaign(campaign: MarketingCampaign) {
    return dataService.safeSave<MarketingCampaign>('marketing_campaigns', 'mkt_campaigns', campaign);
  },

  async deleteMarketingCampaign(id: string) {
    return dataService.safeDelete('marketing_campaigns', 'mkt_campaigns', id);
  },

  async fetchMarketingSocialAccounts(): Promise<MarketingSocialAccount[]> {
    return dataService.safeFetch<MarketingSocialAccount>('marketing_social_accounts', 'mkt_social_accounts', []);
  },

  async saveMarketingSocialAccount(acc: MarketingSocialAccount) {
    return dataService.safeSave<MarketingSocialAccount>('marketing_social_accounts', 'mkt_social_accounts', acc);
  },

  async deleteMarketingSocialAccount(id: string) {
    return dataService.safeDelete('marketing_social_accounts', 'mkt_social_accounts', id);
  },

  async fetchMarketingIdeas(): Promise<MarketingIdea[]> {
    return dataService.safeFetch<MarketingIdea>('marketing_ideas', 'mkt_ideas', []);
  },

  async saveMarketingIdea(idea: MarketingIdea) {
    return dataService.safeSave<MarketingIdea>('marketing_ideas', 'mkt_ideas', idea);
  },

  async deleteMarketingIdea(id: string) {
    return dataService.safeDelete('marketing_ideas', 'mkt_ideas', id);
  },

  async fetchMarketingAnalytics(): Promise<MarketingAnalytics[]> {
    return dataService.safeFetch<MarketingAnalytics>('marketing_analytics', 'mkt_analytics', []);
  },

  async getMetaAccessToken(): Promise<string> { return unavailableMarketingSync(); },
  async saveMetaAccessToken(_token: string, _expires?: number): Promise<void> { return unavailableMarketingSync(); },
  async callMetaGraphAPI(_endpoint: string, _options: RequestInit = {}, _allowPopup = false): Promise<any> { return unavailableMarketingSync(); },
  async clearAllMarketingCache(): Promise<void> { return unavailableMarketingSync(); },
  async syncAndValidateMarketingMetrics(): Promise<any> { return unavailableMarketingSync(); },
  async fetchRealInstagramMetrics(): Promise<any> { return unavailableMarketingSync(); },

  // Professora Marketing IA Items
  async fetchProfessoraMarketingItems(): Promise<ProfessoraMarketingItem[]> {
    return dataService.safeFetch<ProfessoraMarketingItem>('professora_marketing_items', 'raquel_professora_marketing_items', []);
  },

  async saveProfessoraMarketingItem(item: ProfessoraMarketingItem): Promise<void> {
    return dataService.safeSave<ProfessoraMarketingItem>('professora_marketing_items', 'raquel_professora_marketing_items', item);
  },

  async deleteProfessoraMarketingItem(id: string): Promise<void> {
    return dataService.safeDelete('professora_marketing_items', 'raquel_professora_marketing_items', id);
  },

  // Professora Marketing Turmas
  async fetchProfessoraClasses(): Promise<ProfessoraClass[]> {
    const initialClasses: ProfessoraClass[] = [
      { id: 'turma-1', name: 'Turma 3001 - MKT Digital', subject: 'Marketing de Conteúdo & Mídias Sociais', gradeYear: '3º Ano Técnico', description: 'Turma do vespertino focada em campanhas de redes sociais', createdAt: Date.now() },
      { id: 'turma-2', name: 'Turma 2002 - Vendas & Inbound', subject: 'Inbound Marketing e Funil de Vendas', gradeYear: '2º Ano Técnico', description: 'Turma do matutino focada em qualificação de leads', createdAt: Date.now() }
    ];
    const rawList = await dataService.safeFetch<any>('professora_marketing_ia', 'raquel_professora_classes', initialClasses);
    return rawList.map((item: any) => ({
      id: item.id || `turma-${Date.now()}`,
      name: item.name || item.nome_turma || 'Turma Sem Nome',
      subject: item.subject || item.modulo || 'Geral',
      gradeYear: item.gradeYear || item.periodo || '1º Ano',
      description: item.description || item.descricao || '',
      status: (item.status === 'inativa' || item.status === 'Inativa') ? 'inativa' : 'ativa',
      linkedItemIds: item.linkedItemIds || [],
      createdAt: typeof item.createdAt === 'number' ? item.createdAt : (item.data_criacao ? new Date(item.data_criacao).getTime() : Date.now()),
      updatedAt: typeof item.updatedAt === 'number' ? item.updatedAt : (item.ultima_atualizacao ? new Date(item.ultima_atualizacao).getTime() : Date.now()),
      stats: item.stats || {
        aulasConcluidas: 6,
        aulasPendentes: 2,
        materiaisVinculados: 3,
        slidesGerados: 4,
        progressoMedioAlunos: 82,
        taxaConclusaoProjetos: 88
      }
    }));
  },

  async saveProfessoraClass(item: ProfessoraClass): Promise<void> {
    return dataService.safeSave<ProfessoraClass>('professora_marketing_ia', 'raquel_professora_classes', item);
  },

  async deleteProfessoraClass(id: string): Promise<void> {
    return dataService.safeDelete('professora_marketing_ia', 'raquel_professora_classes', id);
  },

  // Agentes IA & Token Meter Supabase safe services
  async fetchAgentStatuses(): Promise<AgentStatus[]> {
    const defaultStatuses: AgentStatus[] = [
      {
        id: 'marketing',
        name: 'Agente Marketing',
        category: 'Notícias & Tendências MKT Digital',
        active: true,
        scheduleDescription: 'Terças e Sextas-feiras',
        tokenLimit: 300,
        tokensUsedThisWeek: 450,
        tokensUsedThisMonth: 1800,
        lastRun: Date.now() - 86400000
      },
      {
        id: 'debug_ia',
        name: 'Agente Debug IA',
        category: 'Monitoramento & Correção de Bugs',
        active: true,
        scheduleDescription: 'Tempo Real / Contínuo',
        tokenLimit: 1000,
        tokensUsedThisWeek: 1200,
        tokensUsedThisMonth: 4800,
        lastRun: Date.now() - 3600000
      },
      {
        id: 'suporte_pedagogico',
        name: 'Agente Suporte Pedagógico',
        category: 'Planos de Aula & Didática Técnica',
        active: true,
        scheduleDescription: 'Sob Demanda / Execução Manual',
        tokenLimit: 1500,
        tokensUsedThisWeek: 2100,
        tokensUsedThisMonth: 8500,
        lastRun: Date.now() - 7200000
      },
      {
        id: 'publicacao_ia',
        name: 'Agente de Publicação IA',
        category: 'Postagens, Infográficos & Mídias Sociais',
        active: true,
        scheduleDescription: 'Diário / Agendado & Manual',
        tokenLimit: 200,
        tokensUsedThisWeek: 600,
        tokensUsedThisMonth: 2400,
        lastRun: Date.now() - 14400000
      }
    ];
    return dataService.safeFetch<AgentStatus>('agent_statuses', 'raquel_agent_statuses', defaultStatuses);
  },

  async saveAgentStatus(item: AgentStatus): Promise<void> {
    return dataService.safeSave<AgentStatus>('agent_statuses', 'raquel_agent_statuses', item);
  },

  async fetchAgentLogs(): Promise<AgentExecutionLog[]> {
    const defaultLogs: AgentExecutionLog[] = [
      {
        id: 'log-1',
        agentId: 'marketing',
        agentName: 'Agente Marketing',
        timestamp: Date.now() - 86400000,
        status: 'sucesso',
        summary: '5 notícias de Marketing Digital compiladas em tópicos curtos',
        details: 'Notícias extraídas de fontes de Marketing e resumidas com 270 tokens. Salvas na biblioteca do Planner.',
        tokensUsed: 270
      },
      {
        id: 'log-2',
        agentId: 'debug_ia',
        agentName: 'Agente Debug IA',
        timestamp: Date.now() - 3600000,
        status: 'sucesso',
        summary: 'Varredura de logs executada. 0 erros críticos encontrados no sistema.',
        details: 'Sistema operando normalmente. Conexão Supabase e RLS validados.',
        tokensUsed: 150
      },
      {
        id: 'log-3',
        agentId: 'publicacao_ia',
        agentName: 'Agente de Publicação IA',
        timestamp: Date.now() - 14400000,
        status: 'sucesso',
        summary: 'Post Infográfico e Legenda gerados para LinkedIn e Instagram',
        details: 'Imagens no padrão neon geradas (200 tokens utilizados). Post agendado com sucesso.',
        tokensUsed: 195
      }
    ];
    return dataService.safeFetch<AgentExecutionLog>('agent_execution_logs', 'raquel_agent_execution_logs', defaultLogs);
  },

  async saveAgentLog(log: AgentExecutionLog): Promise<void> {
    return dataService.safeSave<AgentExecutionLog>('agent_execution_logs', 'raquel_agent_execution_logs', log);
  },

  async fetchTokenMeter(): Promise<AntigravityTokenMeter> {
    const defaultMeter: AntigravityTokenMeter = {
      planName: 'Google AI Pro (5 TB)',
      totalMonthlyLimitTokens: 5000000,
      weeklyUsedTokens: 4350,
      monthlyUsedTokens: 17500,
      realtimeTokensPerMin: 42,
      usedByAgent: {
        marketing: 1800,
        debug_ia: 4800,
        suporte_pedagogico: 8500,
        publicacao_ia: 2400
      },
      lastUpdated: Date.now()
    };
    const list = await dataService.safeFetch<AntigravityTokenMeter & { id: string }>('agent_token_meters', 'raquel_agent_token_meters', [{ ...defaultMeter, id: 'main_meter' }]);
    return list[0] || defaultMeter;
  },

  async saveTokenMeter(meter: AntigravityTokenMeter): Promise<void> {
    return dataService.safeSave<AntigravityTokenMeter & { id: string }>('agent_token_meters', 'raquel_agent_token_meters', { ...meter, id: 'main_meter' });
  },

  async fetchDebugIARecords(): Promise<DebugIARecord[]> {
    const defaultBugs: DebugIARecord[] = [
      {
        id: 'bug-1',
        timestamp: Date.now() - 172800000,
        errorName: 'Warning: Missing key prop',
        errorMessage: 'Warning: Each child in a list should have a unique "key" prop.',
        componentOrModule: 'ProfessoraMarketingTab.tsx',
        status: 'resolvido',
        suggestedFix: 'Adicionar prop key={item.id} ao mapear lista de cartões de turmas.',
        stepsToResolve: ['Verificar loop .map()', 'Incluir id único na renderização', 'Executar npm run build'],
        createdAt: Date.now() - 172800000
      }
    ];
    return dataService.safeFetch<DebugIARecord>('debug_ia_records', 'raquel_debug_ia_records', defaultBugs);
  },

  async saveDebugIARecord(bug: DebugIARecord): Promise<void> {
    return dataService.safeSave<DebugIARecord>('debug_ia_records', 'raquel_debug_ia_records', bug);
  },

  // Services do Agente de Publicação IA (Posts, OAuth Supabase e Relatórios)
  async fetchAgentPosts(): Promise<any[]> {
    const rows = await dataService.safeFetch<any>('agent_publicacao_posts', 'raquel_agent_publicacao_posts', []);
    return rows.map(row => ({ ...row, status: publicationState(row.status, row.publicationEvidence), analytics: undefined }));
  },

  async saveAgentPost(post: any): Promise<void> {
    return dataService.safeSave<any>('agent_publicacao_posts', 'raquel_agent_publicacao_posts', post);
  },

  async fetchOAuthTokens(): Promise<any[]> { return []; },

  async saveOAuthToken(_token: any): Promise<void> { throw new Error('Credenciais OAuth não são aceitas no navegador.'); },

  async fetchWeeklyReports(): Promise<any[]> {
    const rows = await dataService.safeFetch<any>('weekly_engagement_reports', 'raquel_weekly_engagement_reports', []);
    // Keep unverified historical reports in storage, but never display them as measured performance.
    return rows.filter(row => row.provenance?.verified === true && row.provenance?.source && row.provenance?.collectedAt);
  },

  async saveWeeklyReport(report: any): Promise<void> {
    return dataService.safeSave<any>('weekly_engagement_reports', 'raquel_weekly_engagement_reports', report);
  },

  // Multi-IA API Providers & Token History
  async fetchAIProvidersConfig(): Promise<AIProviderConfig[]> {
    const defaultProviders: AIProviderConfig[] = [
      {
        id: 'gemini',
        name: 'Google Gemini Pro / Flash',
        providerLabel: 'Google AI',
        iconName: 'Sparkles',
        color: '#8E54E9',
        bgColor: 'rgba(142, 84, 233, 0.1)',
        borderColor: 'rgba(142, 84, 233, 0.3)',
        apiKey: process.env.GEMINI_API_KEY || '',
        encryptedKey: process.env.GEMINI_API_KEY ? encryptApiKey(process.env.GEMINI_API_KEY) : '',
        isConnected: true,
        totalTokensAvailable: 1000000,
        consumedTokens: 245000,
        lastTested: Date.now() - 3600000,
        endpointUrl: 'https://generativelanguage.googleapis.com/v1beta'
      },
      {
        id: 'chatgpt',
        name: 'OpenAI ChatGPT (GPT-4 / GPT-4o-mini)',
        providerLabel: 'OpenAI',
        iconName: 'Bot',
        color: '#10A37F',
        bgColor: 'rgba(16, 163, 127, 0.1)',
        borderColor: 'rgba(16, 163, 127, 0.3)',
        apiKey: process.env.OPENAI_API_KEY || '',
        encryptedKey: process.env.OPENAI_API_KEY ? encryptApiKey(process.env.OPENAI_API_KEY) : '',
        isConnected: !!process.env.OPENAI_API_KEY,
        totalTokensAvailable: 500000,
        consumedTokens: 180000,
        lastTested: Date.now() - 7200000,
        endpointUrl: 'https://api.openai.com/v1/chat/completions'
      },
      {
        id: 'claude',
        name: 'Anthropic Claude 3.5 Sonnet',
        providerLabel: 'Anthropic',
        iconName: 'Brain',
        color: '#D97706',
        bgColor: 'rgba(217, 119, 6, 0.1)',
        borderColor: 'rgba(217, 119, 6, 0.3)',
        apiKey: (typeof process !== 'undefined' && process.env?.ANTHROPIC_API_KEY) || '',
        encryptedKey: (typeof process !== 'undefined' && process.env?.ANTHROPIC_API_KEY) ? encryptApiKey(process.env.ANTHROPIC_API_KEY) : '',
        isConnected: !!((typeof process !== 'undefined' && process.env?.ANTHROPIC_API_KEY)),
        totalTokensAvailable: 400000,
        consumedTokens: 92000,
        lastTested: Date.now() - 1800000,
        endpointUrl: 'https://api.anthropic.com/v1/messages'
      }
    ];

    const rawList = await dataService.safeFetch<AIProviderConfig>('ai_providers_config', 'raquel_ai_providers_config', defaultProviders);
    const filtered = (rawList || []).filter(p => p.id === 'gemini' || p.id === 'chatgpt' || p.id === 'claude');
    const result = defaultProviders.map(def => {
      const found = filtered.find(p => p.id === def.id);
      return { ...def, ...withoutCredentials(found || {}), apiKey: '', encryptedKey: '', isConnected: false };
    });

    if (typeof window !== 'undefined') {
      localStorage.setItem('raquel_ai_providers_config', JSON.stringify(withoutCredentials(result)));
    }
    return result;
  },

  async saveAIProviderConfig(provider: AIProviderConfig): Promise<void> {
    return dataService.safeSave<AIProviderConfig>('ai_providers_config', 'raquel_ai_providers_config', provider);
  },

  async saveAllAIProvidersConfig(providers: AIProviderConfig[]): Promise<void> {
    for (const p of providers) {
      await dataService.saveAIProviderConfig(p);
    }
  },

  async fetchAITokenHistory(): Promise<AITokenHistoryRecord[]> {
    const now = Date.now();
    const dayMs = 86400000;
    const defaultHistory: AITokenHistoryRecord[] = [
      { id: 'th-1', providerId: 'gemini', providerName: 'Google Gemini Pro', timestamp: now - 1 * dayMs, dateStr: new Date(now - 1 * dayMs).toISOString().split('T')[0], tokensUsed: 12500, action: 'Geração de conteúdo semanal', promptSample: 'Plano de Marketing Digital 2026', costEstimateUSD: 0.015 },
      { id: 'th-2', providerId: 'chatgpt', providerName: 'ChatGPT (GPT-4)', timestamp: now - 1 * dayMs, dateStr: new Date(now - 1 * dayMs).toISOString().split('T')[0], tokensUsed: 8400, action: 'Revisão de postagem LinkedIn', promptSample: 'Copywriting de vendas de alta conversão', costEstimateUSD: 0.042 },
      { id: 'th-3', providerId: 'claude', providerName: 'Claude 3.5 Sonnet', timestamp: now - 1.5 * dayMs, dateStr: new Date(now - 1 * dayMs).toISOString().split('T')[0], tokensUsed: 7800, action: 'Refinamento de roteiro didático', promptSample: 'Estruturação de oficina de Micro-SaaS', costEstimateUSD: 0.023 },
      { id: 'th-4', providerId: 'gemini', providerName: 'Google Gemini Flash', timestamp: now - 2 * dayMs, dateStr: new Date(now - 2 * dayMs).toISOString().split('T')[0], tokensUsed: 18200, action: 'Análise diagnóstica Debug IA', promptSample: 'Logs de erro em ProfessoraMarketingTab', costEstimateUSD: 0.009 },
      { id: 'th-5', providerId: 'chatgpt', providerName: 'ChatGPT (GPT-4o-mini)', timestamp: now - 3 * dayMs, dateStr: new Date(now - 3 * dayMs).toISOString().split('T')[0], tokensUsed: 6200, action: 'Geração de hashtags estratégicas', promptSample: '#MarketingDigital #Educacao', costEstimateUSD: 0.003 },
      { id: 'th-6', providerId: 'claude', providerName: 'Claude 3.5 Sonnet', timestamp: now - 3.5 * dayMs, dateStr: new Date(now - 3 * dayMs).toISOString().split('T')[0], tokensUsed: 9400, action: 'Análise de coerência pedagógica', promptSample: 'Validação de plano de marketing e funil', costEstimateUSD: 0.028 },
      { id: 'th-7', providerId: 'gemini', providerName: 'Google Gemini Pro', timestamp: now - 4 * dayMs, dateStr: new Date(now - 4 * dayMs).toISOString().split('T')[0], tokensUsed: 15000, action: 'Otimização de rotas TypeScript', promptSample: 'Refatoração de dataService', costEstimateUSD: 0.018 },
      { id: 'th-8', providerId: 'gemini', providerName: 'Google Gemini Pro', timestamp: now - 5 * dayMs, dateStr: new Date(now - 5 * dayMs).toISOString().split('T')[0], tokensUsed: 21000, action: 'Criação de Plano de Aula Técnico', promptSample: 'Inbound Marketing e Funil de Vendas', costEstimateUSD: 0.025 },
      { id: 'th-9', providerId: 'chatgpt', providerName: 'ChatGPT (GPT-4)', timestamp: now - 6 * dayMs, dateStr: new Date(now - 6 * dayMs).toISOString().split('T')[0], tokensUsed: 9800, action: 'Pesquisa de tendências MicroSaas', promptSample: 'Tendências de EdTech no Brasil', costEstimateUSD: 0.049 },
      { id: 'th-10', providerId: 'gemini', providerName: 'Google Gemini Flash', timestamp: now - 7 * dayMs, dateStr: new Date(now - 7 * dayMs).toISOString().split('T')[0], tokensUsed: 11400, action: 'Sumarização de artigos técnicos', promptSample: 'IA na Educação Profissional', costEstimateUSD: 0.006 }
    ];

    const rawList = await dataService.safeFetch<AITokenHistoryRecord>('ai_token_history', 'raquel_ai_token_history', defaultHistory);
    return (rawList || []).filter(h => h.providerId === 'gemini' || h.providerId === 'chatgpt' || h.providerId === 'claude');
  },

  async saveAITokenHistoryRecord(record: AITokenHistoryRecord): Promise<void> {
    return dataService.safeSave<AITokenHistoryRecord>('ai_token_history', 'raquel_ai_token_history', record);
  },

  async clearAITokenHistory(): Promise<void> {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('raquel_ai_token_history');
    }
  },

  async fetchAIOptimizationSettings(): Promise<AIOptimizationSettings> {
    const defaultSettings: AIOptimizationSettings = {
      cacheEnabled: true,
      reuseResponses: true,
      reduceUnnecessaryCalls: true,
      savedTokensCount: 34500,
      cachedResponsesCount: 42
    };

    const list = await dataService.safeFetch<AIOptimizationSettings & { id: string }>('ai_optimization_settings', 'raquel_ai_optimization_settings', [{ ...defaultSettings, id: 'opt_config' }]);
    return list[0] || defaultSettings;
  },

  async saveAIOptimizationSettings(settings: AIOptimizationSettings): Promise<void> {
    return dataService.safeSave<AIOptimizationSettings & { id: string }>('ai_optimization_settings', 'raquel_ai_optimization_settings', { ...settings, id: 'opt_config' });
  }
};

// Deprecated compatibility helpers: browser-side credential storage is disabled.
export const encryptApiKey = (_key: string): string => { throw new Error('Chaves privadas não podem ser armazenadas no navegador.'); };
export const decryptApiKey = (_key: string): string => '';
export const maskApiKey = (_key: string): string => 'Indisponível no navegador';
