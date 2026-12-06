# 04 — Relatório da Missão 02: Segurança e Integridade

Data: 06/12/2026, horário do Brasil. Estado: **implementação em branch para revisão; sem merge ou deploy**.

## 1. Resumo executivo

A Central de Marketing foi preparada para funcionar sem métricas fictícias e sem sincronização destrutiva. Foram interrompidas as rotinas antigas de Meta, removido o token embutido do código corrente e eliminada a injeção de chaves privadas pelo Vite. O frontend não aceita mais chaves de fornecedores de IA e os geradores compartilhados afetados falham de forma explícita, sem chamadas externas. Os fluxos manuais, materiais, cadastros e demais módulos não foram reescritos.

A implementação não habilita Growth AI Hub completo, importação JSON ou publicação real. O dashboard aguarda observações de métricas com proveniência. Conteúdos antigos, calendários, dados remotos e caches históricos não foram apagados. Dados antigos sem origem comprovada não são promovidos a métricas verificadas.

**O incidente de credenciais não está resolvido em produção:** revogação/rotação, revisão do histórico e configurações produtivas permanecem pendentes de autorização e acesso. Nenhum token encontrado foi usado, testado ou reproduzido neste relatório.

## 2. Referências e ponto de partida

Referências obrigatórias consultadas: Documentos 01, 02 e 03 produzidos na Missão 01, PRD presente em `docs/PRD.md`, instruções permanentes do Projeto Planner Novo e missão autorizada pela usuária. As cópias dos documentos 01–03 estavam disponíveis no workspace; não foram substituídas por lembranças ou suposições sobre o banco ativo.

- Repositório: `raquelelizabcd-stack/Planner-Di-rio-Raquel`.
- Branch de trabalho: `fix/marketing-security-integrity`.
- SHA original auditado e SHA da main no início: `9a8d3029a387525a0ac1a50c2ae70767f0c23899`.
- Não havia diferenças entre a main consultada e o snapshot auditado, nem mudanças locais pendentes.
- O SHA final imutável do pacote é o commit da branch/PR que contém este relatório, informado na entrega e no corpo do PR. O próprio documento não embute o hash do commit que o contém.
- Branch anterior preservada: `feature/fase1-seguranca-ai-backend`, SHA observado `924a58cd4fabd0b2661aeaa0d83571c0ef3f7df0`. Contém alterações sobrepostas de frontend e um backend de IA ainda fora da main. Não havia PR aberto no momento da consulta; não foi mesclada nem modificada. Qualquer integração futura deve revisar essa sobreposição.

A branch remota de revisão será criada diretamente no commit corrigido, contendo bloqueio de auto-deployment para o próprio nome. Nenhuma configuração produtiva foi alterada. `vercel.json` define apenas `git.deploymentEnabled["fix/marketing-security-integrity"] = false`; branches não especificadas mantêm o comportamento anterior. Referência oficial: https://vercel.com/docs/project-configuration/git-configuration.

## 3. Segurança de credenciais — S01, S02 e S03

### Código corrente

1. Removido o literal de token Meta e toda a implementação antiga que buscava/salvava token ou fazia requisições diretas Meta no navegador.
2. Os métodos legados permanecem como fronteiras de compatibilidade que rejeitam a operação com mensagem explícita. Não fazem rede, consultas ao banco, DELETE, reconexão ou atualização de timestamps.
3. O Vite não carrega todas as variáveis de ambiente para definir chaves privadas. As referências antigas `process.env.GEMINI_API_KEY` e `process.env.OPENAI_API_KEY` recebem string vazia; a exposição automática de variáveis de ambiente é desativada; somente os dois nomes públicos Supabase usados pelo app são definidos explicitamente. Não foram configuradas novas credenciais.
4. Removidos os campos de entrada de chaves do ChatWidget e painel Multi-IA, incluindo confirmações fictícias de teste de conexão. A UI informa que o uso de APIs privadas no navegador está indisponível.
5. Nenhum código ativo da interface importa o SDK Google GenAI para fazer chamadas de fornecedor. A fronteira de compatibilidade em `credentialSafety.ts` rejeita geração com erro explícito e não possui função de rede. O pacote continua declarado para evitar atualização de dependências desnecessária; não significa integração ativa.
6. `encryptApiKey` não faz mais Base64 e rejeita armazenamento no navegador. `decryptApiKey` não recupera valores antigos.
7. `withoutCredentials` remove recursivamente campos privados conhecidos e mascara padrões de credenciais em strings. É uma barreira defensiva, não prova de detecção universal de segredos.
8. `safeSave` genérico persiste apenas o valor inspecionado/sanitizado; não grava mais o payload original no finally. Não foi reescrita a política de fallback offline dos outros módulos.
9. Na inicialização, a limpeza é restrita a caches conhecidos de credenciais e campos privados de caches de configuração/projetos. Preserva registros não secretos e não remove cadernos, diário, conteúdos ou bancos remotos. Dados malformados não são apagados automaticamente.
10. Consultas genéricas a `auth_tokens` e `agent_oauth_tokens` são rejeitadas antes de consultar o banco. A leitura de provedores solicita apenas `id,name,providerLabel`, sem selecionar colunas de chaves. A existência dessas colunas de metadados ainda depende do esquema ativo; em falha, o painel mantém aviso de indisponibilidade.
11. Logs do serviço de dados deixam de imprimir payloads e objetos de erro remotos. Mensagens do teste de conexão não devolvem eco bruto do backend. Não foi realizada auditoria universal de todo texto livre ou de todos os logs históricos do projeto.
12. Os agentes de Memória e Auditoria usados pela interface reutilizam o cliente Supabase compartilhado; deixam de tentar inicializar cliente privilegiado via variáveis de service_role no navegador. Removido código inalcançável equivalente do Guardião ativo. A segunda árvore de agentes não foi consolidada ou refatorada.

### Impacto compartilhado intencional

A geração automática de inspiração, resumos de estudos e materiais pedagógicos por API fica indisponível nesta branch. Isso é explícito no aviso geral e nas áreas afetadas. Edição manual, cadernos, notas, turmas, materiais e cadastros existentes continuam no código; não foram removidos. ChatGPT pode ser usado fora do Planner e o texto pode ser preparado como rascunho manual.

Não foi criado um proxy de IA pago. A branch anterior de backend não foi importada sem revisão, nem se presumiu que ChatGPT Plus forneça API gratuita. Esse impacto deve ser aceito na revisão antes de qualquer merge/deploy.

### Pendências do incidente

- Revogar/rotacionar o token exposto com autorização específica.
- Verificar outros segredos que possam ter sido incorporados a bundles produtivos anteriores.
- Revisar tokens/chaves já armazenados no banco, caches de outros dispositivos e logs históricos por acesso seguro.
- O token antigo permanece no histórico Git existente; não houve reescrita de histórico ou force push.
- O código atual em produção não foi alterado por esta entrega.

## 4. Proteção de dados — D01 e D03

Criado `createMarketingRepository`, com consulta por proprietário da sessão e persistência estrita para `marketing_*` e `agent_publicacao_posts`.

- Leitura vazia retorna lista vazia; não cria exemplos e não usa cache antigo como se fosse dado remoto confirmado.
- Falha de leitura retorna erro explícito. O componente atualiza apenas os conjuntos de dados cuja consulta concluiu; não apaga dados de outros conjuntos em erro.
- Gravação só é considerada confirmada se o banco retorna o ID esperado. Não há repetição automática removendo `user_id` para contornar erro de coluna ou autorização.
- Exclusão explícita de cadastro, quando acionada pela usuária no futuro, exige proprietário, ID e retorno de linha para confirmar a operação. Testes usam mocks; não houve DELETE real.
- Falha de escrita/exclusão não atualiza o cache de Marketing nem produz toast de sucesso. A interface altera seu estado somente depois da confirmação remota.
- A antiga sincronização automática foi removida dos efeitos de montagem da Central; não há timer, popup, reconexão ou limpeza remota de Marketing.
- `clearAllMarketingCache` e `syncAndValidateMarketingMetrics` estão interrompidos. Não atualizam o último sucesso, mesmo se acionados por código legado.
- Sem importação nesta missão, nenhuma nova data de sincronização real é inventada.

Registros locais antigos foram preservados fisicamente, mas não são automaticamente promovidos a dados remotos verificados. Um rascunho existente apenas em cache local pode deixar de aparecer como registro sincronizado quando o remoto falhar. A reconciliação desses registros exigirá revisão/backup e importação controlada; não reintroduzir amostras de fallback para encobrir esse problema.

## 5. Dashboard e confiabilidade — D02

Substituídas as visualizações operacionais demonstrativas por `MarketingMetrics` e pelo seletor puro `metricView`:

- Sem dados.
- Aguardando importação.
- Dados disponíveis.
- Dados desatualizados.
- Falha na atualização.

Ausência é `null` e aparece como travessão; zero é preservado. Observação válida exige conta, métrica permitida, valor finito não negativo, origem Muse, referência de importação, campo de origem, início/fim de período e data de coleta coerentes. O seletor mantém a última observação válida e usa 48 horas como limiar técnico explícito de desatualização, a revisar por métrica na Missão 03.

A interface consegue apresentar fonte, período e coleta e mostrar último dado com aviso de falha. Nesta missão a lista de observações é intencionalmente vazia: não há importador implementado e nenhum contador legado é convertido em observação válida. Os números históricos da Muse não foram hardcoded.

Removidos dos painéis operacionais: 45.200, 3.450, 34 como fallback, séries antigas, crescimento fictício, posts e comentários inventados, percentuais de formatos e badges falsos de sincronização. Redes sociais mostram registro histórico sem presumir conexão ativa. Analytics aguarda dados com origem comprovada. A subaba Agente de Publicação informa seus limites sem demonstrar alcance/leads fictícios.

O contrato é apenas ponto de extensão de leitura. Não há nova tabela, API, webhook, importação automática ou conexão com a Muse. A validação de autenticidade do futuro arquivo não pode se resumir à presença de `source: muse`; o importador deve guardar o lote e identificar honestamente a origem manual.

## 6. Conteúdo, calendário, e-mail e publicação — P01

Estados explícitos definidos:

1. Rascunho.
2. Em revisão.
3. Aprovado.
4. Agendamento interno.
5. Publicação manual registrada.
6. Publicação externa confirmada.
7. Falha.

Valores legados são interpretados em memória, sem UPDATE de massa: `Publicado/publicado` sem evidência passa a ser mostrado como Em revisão; `Agendado/agendado` representa Agendamento interno. O calendário mantém registros em colunas coerentes com essa interpretação.

A função de preparação do agente salva apenas um rascunho manual e não gera analytics aleatórias, imagem fictícia, `publishedAt` automático, relatório de desempenho inventado, consumo de IA ou recibo de publicação. Atualiza a UI somente após confirmação da gravação.

A Central também permite preparar texto manual e salvar seu rascunho; não chama um fornecedor de IA nem implementa JSON. Conteúdos existentes não foram excluídos.

O formulário completo do calendário oferece registro manual com link/identificador e data. Essa referência é declaração manual da usuária, não consulta independente ao Instagram. Confirmação externa está desabilitada na interface e é rejeitada pelo repositório de frontend, mesmo que alguém monte um payload com evidência fabricada. A integração futura exigirá recibo de backend e idempotência.

Os atalhos de mudança de status não confirmam publicação. Campanhas de e-mail não mudam para Sent por simulação: o botão informa indisponibilidade e não envia/grava sucesso. Estados antigos Sent são rotulados como envio não verificado, preservando o registro.

Os novos estados e `publicationEvidence` podem exigir ajuste de contrato no banco se houver enum/check constraint/colunas incompatíveis. Nenhuma migração foi executada. Nesse caso a gravação falha explicitamente; não volta ao estado falso de Publicado para contornar o banco.

## 7. MCP, escritório e agentes

O handler legado mantém autorização e deixa de devolver métricas fixas ou renovação falsa:

- `/mcp/context`: declara `mcpCompatible: false`, sem ferramentas anunciadas.
- `/mcp/metrics` e `/mcp/renew-token`: HTTP 501 com `success: false` e NOT_IMPLEMENTED.
- Sem wildcard de origem CORS e sem cache dessas respostas.

O roteamento real de subrotas na Vercel continua pendente, pois o projeto não ficou visível no conector. Não foi criado MCP novo nem endpoint Muse fictício.

O escritório virtual foi identificado como demonstrativo; seu pipeline que criava resposta de exemplo e gravava logs como execução IA foi interrompido na interface. Mensagens de calendário/auditoria deixaram de equivaler demonstração a confirmação de operação externa. Contadores antigos do escritório estão identificados como não verificados. Não houve refatoração dos agentes internos ou das duas árvores duplicadas; demais estimativas e funcionalidades de agentes não foram certificadas como telemetria real.

Estratégia futura: primeiro importação JSON e API convencional autenticada se necessária; considerar MCP apenas depois de confirmar transporte, versão, autenticação e capacidades do cliente Muse/ChatGPT. Não chamar o endpoint atual de servidor MCP interoperável.

## 8. Testes e verificações

Ambiente: Node 24.22.3, npm 11.19.1. Banco e fornecedores externos não foram usados nos testes.

| Verificação | Resultado |
|---|---|
| `npm ci --ignore-scripts --no-audit --no-fund` | Instalação limpa concluída, 734 pacotes |
| `npm run lint` | TypeScript frontend passou |
| `npm run lint:backend` | TypeScript separado de backend passou |
| `npm run build` | Build frontend passou |
| `npm test` | 16 suites, 142 testes passaram: 84 anteriores e 58 novos |
| `npm run test:bundle-security` | Credenciais artificiais ausentes de todos os assets emitidos |
| `git diff --check` | Sem erros de whitespace |
| Busca por padrão do token Meta no código corrente | Nenhum literal correspondente encontrado; valor real nunca executado |

O lockfile anterior falhava por entradas ausentes de @emnapi/runtime e @emnapi/core e resolução inconsistente de wasi-threads. O reparo adicionou entradas transitivas necessárias e ajustou @emnapi/wasi-threads de 1.2.1 para 1.2.3, preservando dependências diretas e sem remoção de pacotes do lock. Não foi feito upgrade geral nem auditoria de vulnerabilidades de todo o ecossistema. O build instalado pelo lock usa Vite 6.4.1.

Novos testes exercitam repositório com cliente falso, os métodos reais do dataService com módulos mockados, limpeza/sanitização, métricas, publicação, renderização estática do dashboard e respostas do handler legado. O Jest bloqueia `fetch` externo em todas as suites, inclusive as originais. Não houve postagem, e-mail, API paga ou escrita em banco real.

O teste de bundle injeta apenas sentinelas artificiais em GEMINI_API_KEY, OPENAI_API_KEY, VITE_OPENAI_API_KEY, VITE_GEMINI_API_KEY, VITE_INSTAGRAM_APP_SECRET chaves service_role sintéticas e variável privada com prefixo semelhante ao público; faz build em pasta temporária, varre todos os arquivos emitidos e remove somente essa pasta de teste. Confirma também a preservação da configuração pública Supabase sintética. Não lê nem imprime segredos de produção.

### Cobertura funcional comprovada localmente

- Métodos antigos de sync/cache não chamam o banco, não fazem DELETE, não chamam fornecedor e não alteram data de sucesso.
- Falhas de fetch/upsert/delete e retorno sem linha não geram sucesso.
- Escrita não repete sem propriedade e não aceita propriedade fornecida por outro usuário.
- Tabela de Marketing vazia ignora exemplos do cache, preservando o cache sem promovê-lo.
- Métrica ausente não recebe número padrão; zero e proveniência são renderizados.
- Observações antigas são sinalizadas, inválidas são rejeitadas e falha preserva o último dado válido.
- Publicação sem evidência não é confirmada e o frontend não pode emitir confirmação externa.
- Chaves privadas não são buscadas na consulta de metadados de provedores ou em tabelas de tokens via helper genérico.
- Fallback offline não-Marketing continua funcionando com payload sanitizado; campos ordinários e dados de diário não são apagados pela limpeza direcionada.
- Os testes anteriores continuam passando. A duplicação das suites antigas permanece, conforme limite da missão.

### Não testado / limites

Sem teste autenticado de produção, validação das constraints do banco ativo, RLS/Storage, migrações, configuração de runtime Vercel, callback OAuth produtivo, publicação Instagram, envio e-mail ou interação autenticada Muse. Não houve validação visual manual completa em celulares ou fluxo ponta a ponta de todas as abas. Renderização estática não substitui esses testes. O bundle segue grande e conserva aviso de chunk; otimização ampla ficou fora do escopo.

## 9. Acessos e infraestrutura

A leitura do GitHub utilizou a conexão proprietária informada. A main foi consultada antes das alterações e a branch de revisão foi mantida separada.

Não há ferramenta Supabase de leitura administrativa habilitada nesta sessão. Não foram solicitados senhas, tokens ou .env, nem se usou token embutido para contornar acesso. Esquema ativo, RLS, funções, triggers, cron e Storage permanecem pendentes. Não foram executadas migrações, SELECT autenticado de produção, DELETE ou alterações de permissões.

O conector Vercel retornou lista vazia ao filtrar o repositório na equipe disponível. Não foi possível comprovar SHA do deploy atual ou configuração produtiva; não é prova de inexistência do projeto. Não foram lidos valores de variáveis de ambiente nem acionados builds/deploys manuais.

A conexão Muse existente não foi alterada e nenhuma nova permissão Instagram foi solicitada. Não foi contratado serviço nem chamada API paga.

## 10. Status dos achados

| Achado | Estado nesta entrega | Pendência |
|---|---|---|
| S01 token embutido | Removido do código corrente; uso antigo interrompido | Incidente parcialmente tratado: revogar/rotacionar, revisar histórico e produção |
| S02 chaves no bundle | Injeção removida; whitelist pública; sentinelas passaram | Validar ambiente/bundle produtivo após autorização de deploy |
| S03 armazenamento inseguro | Novas entradas bloqueadas; Base64 desativado; caches conhecidos e payloads sanitizados; metadados não selecionam chaves | Outros dispositivos, dados remotos e logs antigos precisam revisão segura |
| D01 sync destrutiva | Corrigido no código; caminhos legados inertes | Produção permanece na versão anterior |
| D03 falsa persistência | Marketing isolado e estrito; fallback compartilhado sanitizado | Esquema ativo e reconciliação de rascunhos locais; falhas genéricas não-Marketing não foram reescritas |
| D02 métricas fictícias | Removidas das visualizações operacionais; estados honestos implementados | Dados reais e importação JSON na próxima missão |
| P01 publicação fictícia | Rascunhos e evidências separados; sem envio, aleatoriedade ou sucesso simulado | Recibos, agendamento e publicação real futuros, se suportados |
| MCP demonstrativo | Métricas/renovação falsas removidas e incompatibilidade explicitada | MCP real e roteamento em homologação são trabalho futuro |
| Banco/RLS/triggers/DR | Limitações documentadas; nenhuma mudança aplicada | Inventário ativo e testes isolados; README não trata migrações como backup completo |
| Outros agentes/medidores | UI demonstrativa identificada, pipeline de exemplo interrompido | Não houve certificação de toda telemetria nem consolidação das árvores |

## 11. Riscos e possíveis regressões

1. Geração compartilhada por APIs foi explicitamente interrompida. Não há substituto automático de backend nesta missão. Funções manuais são a alternativa prevista.
2. Schemas sem `user_id`, novos estados ou campo de evidência podem recusar CRUD de Marketing; a falha é exibida e não contornada silenciosamente. Validar em homologação antes de deploy.
3. Dados antes disponíveis só em cache não são automaticamente usados como persistência remota. Preservá-los para reconciliação e não limpar o navegador indiscriminadamente.
4. Login, Financeiro, Diário, Projetos e Estudos não foram reescritos. Ainda assim, helpers compartilhados foram tocados para segurança, exigindo revisão funcional antes de produção. Tipos e testes locais reduzem risco, não provam ausência de regressão.
5. A política de não-deploy desta branch depende de a integração Vercel respeitar o `vercel.json`; o projeto não ficou acessível para inspeção. Nenhum deploy foi solicitado. A política não muda main.
6. A branch anterior de backend sobrepõe vários arquivos. Não mesclar ambas sem comparar contratos e testes.

## 12. Procedimento seguro de revogação/rotação — preparado, não executado

1. Raquel autoriza explicitamente a revogação do token Meta exposto e identifica o aplicativo/conexão correspondente no console oficial. Não enviar o valor da credencial por chat, issue ou PR.
2. Usar a própria sessão da usuária no console oficial Meta para identificar emissor, app, conta e permissões, sem testar o token embutido. Registrar apenas metadados não secretos.
3. Verificar dependências antes de revogar, especialmente se a Muse usa conexão independente. Não revogar permissões da Muse por suposição ou desconectar integrações em massa.
4. Revogar o token específico ou o mecanismo correspondente pelo procedimento oficial do emissor. Se o emissor exigir revogação mais ampla, explicar o impacto e obter aprovação antes.
5. Se algum segredo de app/IA tiver chegado a bundle público, rotacionar no respectivo provedor após autorização específica. Não presumir que remover código invalida esses valores.
6. Nova credencial só será criada se a arquitetura realmente precisar dela; esta missão não depende de Meta direta. Armazenar segredos futuros apenas no backend apropriado, com escopo e prazo mínimos, nunca em código, frontend, JSON, URL, logs ou .env enviado pelo chat.
7. Revisar artefatos e acessos antigos com recursos já disponíveis e sem gerar custo; remover resíduos de credenciais de forma direcionada, preservando dados pessoais/comerciais. Revisar dispositivos e armazenamento remoto sem imprimir valores.
8. Manter registro de horário, responsável, credencial identificada por ID/metadados, escopo afetado e confirmação oficial de revogação. Não repetir o segredo no registro.
9. A eficácia só pode ser declarada depois da confirmação do provedor e validação das dependências autorizadas. O histórico Git permanecerá intacto nesta missão; qualquer saneamento futuro do histórico exigirá escopo separado, pois pode afetar clones e revisão.

Nenhum dos passos operacionais de revogação foi executado. Não é necessário fornecer o token exposto para autorizar o procedimento.

## 13. Plano de recuperação

Antes do merge, produção permanece intocada: rejeitar/fechar o PR interrompe a adoção. Os arquivos originais seguem disponíveis pelo SHA inicial; a branch anterior também foi preservada.

Nenhuma alteração de banco exige rollback desta missão. Não reaplicar migrações antigas nem restaurar um banco para testar esta branch. O README agora destaca que as migrações existentes não recompõem todas as tabelas do sistema.

Antes de eventual deploy autorizado: obter inventário do banco e backup verificável conforme plano disponível, preservar rascunhos locais, testar contratos em ambiente isolado e identificar versão de aplicação recuperável **sem restaurar credenciais expostas**. Aplicar commits revisados, mantendo integração/publicação externa desligadas.

Se houver regressão após um futuro deploy: interromper novas operações de Marketing e reverter os commits aprovados sob nova autorização; não fazer reset/force push nem DELETE de tabelas. Se a versão anterior reintroduzir o segredo, preparar rollback sanitizado em vez de redeploy cego do snapshot vulnerável. Manter registros e lotes intactos.

## 14. Recomendação para a Missão 03

Após revisão e aprovação desta entrega, validar o esquema ativo em modo leitura, as constraints editoriais e os backups. Confirmar a revogação das credenciais por autorização própria. Revisar a branch anterior antes de qualquer trabalho de backend.

Em seguida, implementar somente importação JSON validada e idempotente: amostra real exportada da Muse, conta identificada, definições/períodos, zero versus ausente, prévia antes de gravar, lote rastreável e preservação do último sucesso. Conteúdo do ChatGPT entra como rascunho. Nenhuma publicação automática deve ser habilitada sem suporte e recibos externos comprovados.

Merge, deploy, migração, revogação, integração Muse automática e Missão 03 aguardam autorização. O encerramento desta entrega não inicia essas ações.

## Anexo — Arquivos modificados ou adicionados

- `README.md`
- `api/mcp-server.test.ts`
- `api/mcp-server.ts`
- `docs/04_Relatorio_Missao_02_Seguranca_Integridade.md`
- `docs/PRD.md`
- `jest.config.cjs`
- `package-lock.json`
- `package.json`
- `scripts/check-client-secrets.mjs`
- `src/App.tsx`
- `src/agents/auditoria/index.ts`
- `src/agents/memoria/index.ts`
- `src/agents/seguranca/AgenteSeguranca.ts`
- `src/components/AgentesTab.tsx`
- `src/components/CentralMarketing.tsx`
- `src/components/EscritorioVirtualAgentes.tsx`
- `src/components/EstudosTab.tsx`
- `src/components/ProfessoraMarketingTab.tsx`
- `src/components/marketing/MarketingMetrics.test.tsx`
- `src/components/marketing/MarketingMetrics.tsx`
- `src/lib/credentialSafety.test.ts`
- `src/lib/credentialSafety.ts`
- `src/lib/marketingIntegrity.test.ts`
- `src/lib/marketingIntegrity.ts`
- `src/main.tsx`
- `src/services/dataService.integrity.test.ts`
- `src/services/dataService.ts`
- `src/services/marketingRepository.test.ts`
- `src/services/marketingRepository.ts`
- `src/types.ts`
- `tests/offline.setup.ts`
- `tsconfig.backend.json`
- `vercel.json`
- `vite.config.ts`
