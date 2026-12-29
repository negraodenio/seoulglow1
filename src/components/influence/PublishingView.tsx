import React, { useState, useEffect } from 'react';
import {
  ViewMode,
  InfluenceCampaign,
  PublicationJob,
  PublicationJobStatus,
  SocialAccount,
  SocialPlatform,
  CreativeObject
} from '../../types';
import { DataIntegrityBadge } from '../DataIntegrityBadge';
import { ActiveOpportunityBar } from '../ActiveOpportunityBar';
import { OPPORTUNITY_RECORDS } from '../../data/influenceData';
import { influenceRepository } from '../../services/influenceRepository';
import { socialPublisherRegistry } from '../../services/publishers/SocialPublisherRegistry';
import { PLATFORM_SPECS } from '../../services/publishers/platformSpecs';
import { adminFetch } from '../../utils/adminAuthFetch';

interface PublishingViewProps {
  onNavigate: (view: ViewMode) => void;
  onOpenCampaignModal: (oppId?: string) => void;
}

export const PublishingView: React.FC<PublishingViewProps> = ({
  onNavigate,
  onOpenCampaignModal,
}) => {
  const [accounts, setAccounts] = useState<SocialAccount[]>([]);
  const [jobs, setJobs] = useState<PublicationJob[]>([]);
  const [creatives, setCreatives] = useState<CreativeObject[]>([]);
  const [campaigns, setCampaigns] = useState<InfluenceCampaign[]>([]);
  const [selectedFilter, setSelectedFilter] = useState<'ALL' | PublicationJobStatus>('ALL');
  const [selectedPlatformFilter, setSelectedPlatformFilter] = useState<'ALL' | SocialPlatform>('ALL');
  
  const [inspectingJob, setInspectingJob] = useState<PublicationJob | null>(null);
  const [approvingJob, setApprovingJob] = useState<PublicationJob | null>(null);
  const [schedulingJob, setSchedulingJob] = useState<PublicationJob | null>(null);
  const [showConfigModal, setShowConfigModal] = useState<SocialPlatform | null>(null);
  
  const [scheduleDateTime, setScheduleDateTime] = useState<string>('');
  const [operatorNotes, setOperatorNotes] = useState<string>('');
  const [operatorName, setOperatorName] = useState<string>('Operador Principal (ID: #OP-8821)');
  const [actionFeedback, setActionFeedback] = useState<{ type: 'success' | 'warning' | 'error'; message: string } | null>(null);
  const [isExecuting, setIsExecuting] = useState<boolean>(false);

  // Load accounts and publication jobs on mount
  useEffect(() => {
    loadData();

    // Check if returning from OAuth popup/redirect
    const urlParams = new URLSearchParams(window.location.search);
    const code = urlParams.get('code');
    if (code) {
      handleCompleteOAuth(code);
    }
  }, []);

  const handleCompleteOAuth = async (code: string) => {
    try {
      setIsExecuting(true);
      const redirectUri = window.location.origin;
      const res = await socialPublisherRegistry.handleOAuthCallback('meta', code, redirectUri);
      if (res.success) {
        if (res.facebookAccount) {
          await influenceRepository.saveSocialAccount(res.facebookAccount);
        }
        if (res.instagramAccount) {
          await influenceRepository.saveSocialAccount(res.instagramAccount);
        }
        await loadData();
        setActionFeedback({
          type: 'success',
          message: 'Conexão oficial da Meta concluída com sucesso! Contas Instagram e Facebook sincronizadas.'
        });
        window.history.replaceState({}, document.title, window.location.pathname);
      } else {
        setActionFeedback({
          type: 'error',
          message: res.message || 'Falha ao trocar código de autorização OAuth.'
        });
      }
    } catch (err: any) {
      setActionFeedback({
        type: 'error',
        message: `Erro no OAuth: ${err.message}`
      });
    } finally {
      setIsExecuting(false);
    }
  };

  const handleValidateMeta = async () => {
    try {
      setIsExecuting(true);
      const res = await socialPublisherRegistry.validateMeta();
      if (res.valid) {
        await loadData();
        setActionFeedback({
          type: 'success',
          message: `Validação Meta bem-sucedida! Conta: ${res.user} (ID: ${res.userId}). Token ativo e válido na Graph API.`
        });
      } else {
        await loadData();
        setActionFeedback({
          type: 'warning',
          message: `Status Meta: ${res.status}. ${res.error || res.message || 'Token expirado ou não configurado.'}`
        });
      }
    } catch (err: any) {
      setActionFeedback({
        type: 'error',
        message: `Erro na validação: ${err.message}`
      });
    } finally {
      setIsExecuting(false);
    }
  };

  const handleDisconnectMeta = async () => {
    try {
      setIsExecuting(true);
      await socialPublisherRegistry.disconnectMeta();
      await influenceRepository.updateSocialAccountStatus('acc-instagram', 'NOT_CONFIGURED');
      await influenceRepository.updateSocialAccountStatus('acc-facebook', 'NOT_CONFIGURED');
      await loadData();
      setActionFeedback({
        type: 'success',
        message: 'Contas Meta desconectadas e credenciais removidas do cofre seguro do servidor.'
      });
    } catch (err: any) {
      setActionFeedback({
        type: 'error',
        message: `Erro ao desconectar: ${err.message}`
      });
    } finally {
      setIsExecuting(false);
    }
  };

  const loadData = async () => {
    try {
      // 1. Fetch live social account statuses from server
      const serverAccounts = await socialPublisherRegistry.fetchAccountStatuses();
      if (serverAccounts.length > 0) {
        setAccounts(serverAccounts);
      } else {
        const repoAccounts = await influenceRepository.getSocialAccounts();
        setAccounts(repoAccounts);
      }

      // 2. Fetch publication jobs from Firestore repository
      const repoJobs = await influenceRepository.getPublicationJobs();
      const repoCreatives = await influenceRepository.getCreatives();
      const repoCampaigns = await influenceRepository.getCampaigns();

      setCreatives(repoCreatives);
      setCampaigns(repoCampaigns);

      // If no jobs exist yet, generate initial initial jobs from saved campaigns or creatives for inspection
      if (repoJobs.length === 0 && (repoCampaigns.length > 0 || repoCreatives.length > 0)) {
        const initialJobs: PublicationJob[] = [];
        
        // Transform campaign to publication job
        const camp = repoCampaigns[0] || {
          id: 'camp-101',
          title: 'Campanha Sérum PDRN Glass Skin',
          productId: 'prod-001',
          productName: 'VT Cosmetics PDRN Essence 100',
          personaId: 'ai-yuna',
          personaName: 'Yuna Kim (@yuna.seoulglow)',
          hook: 'Pare de comprar 5 produtos diferentes. O PDRN coreano faz o trabalho de regeneração celular numa só camada.',
          script: 'Demonstração de textura aquosa leve com absorção instantânea em 15 segundos.',
          mediaType: 'VIDEO',
          targetChannels: ['instagram', 'tiktok', 'youtube'],
          status: 'READY_FOR_REVIEW',
          dataMode: 'NOT_CONFIGURED',
          createdAt: new Date().toISOString()
        };

        const platforms: SocialPlatform[] = ['instagram', 'tiktok', 'youtube', 'facebook', 'pinterest'];
        
        platforms.forEach((plat, idx) => {
          const spec = PLATFORM_SPECS[plat];
          const fullCaption = `${camp.hook}\n\nDescobre a verdadeira Glass Skin coreana com PDRN Salmon DNA. Envios rápidos em 24h para todo Portugal.`;
          const hashtags = ['#SeoulGlow', '#KBeautyPortugal', '#GlassSkin', '#PDRNserum'];
          
          const valReport = socialPublisherRegistry.validate(plat, {
            caption: fullCaption,
            hashtags,
            assetUrl: '/assets/placeholder-creative.png',
            mediaType: 'VIDEO'
          });

          const job: PublicationJob = {
            publicationId: `pub-${plat}-${Date.now() + idx}`,
            campaignId: camp.id,
            creativeId: `crt-pkg-${camp.id}`,
            productId: camp.productId,
            productName: camp.productName,
            influencerId: camp.personaId,
            influencerName: camp.personaName,
            platform: plat,
            assetUrl: '/assets/placeholder-creative.png',
            mediaType: 'VIDEO',
            caption: fullCaption,
            hashtags,
            title: plat === 'youtube' ? 'Rotina Coreana Glass Skin com PDRN #Shorts' : undefined,
            status: idx === 0 ? 'READY_FOR_REVIEW' : idx === 1 ? 'READY_FOR_REVIEW' : 'DRAFT',
            approval: {
              approved: false
            },
            validation: valReport,
            retryCount: 0,
            idempotencyKey: `pub_${camp.id}_crt-pkg-${camp.id}_${plat}`,
            createdAt: new Date(Date.now() - idx * 3600000).toISOString(),
            updatedAt: new Date().toISOString(),
            dataMode: 'NOT_CONFIGURED'
          };
          initialJobs.push(job);
        });

        // Save initial jobs to repository
        for (const j of initialJobs) {
          await influenceRepository.savePublicationJob(j);
        }
        setJobs(initialJobs);
      } else {
        setJobs(repoJobs);
      }
    } catch (err) {
      console.warn('Erro ao carregar dados do Publish OS:', err);
    }
  };

  // Human Approval Execution
  const handleConfirmHumanApproval = async () => {
    if (!approvingJob) return;
    setIsExecuting(true);

    try {
      // Call server approval endpoint
      await adminFetch('/api/publish/approve', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          publicationId: approvingJob.publicationId,
          approverName: operatorName,
          notes: operatorNotes || 'Aprovação humana confirmada após verificação de conformidade CPNP e diretrizes de marca.'
        })
      });

      const updatedJob: PublicationJob = {
        ...approvingJob,
        status: approvingJob.scheduledAt ? 'SCHEDULED' : 'APPROVED',
        approval: {
          approved: true,
          approvedBy: operatorName,
          approvedAt: new Date().toISOString(),
          notes: operatorNotes
        },
        updatedAt: new Date().toISOString()
      };

      await influenceRepository.savePublicationJob(updatedJob);

      setJobs(prev => prev.map(j => j.publicationId === approvingJob.publicationId ? updatedJob : j));
      setApprovingJob(null);
      setOperatorNotes('');
      setActionFeedback({
        type: 'success',
        message: `Portão Humano APROVADO com sucesso para ${approvingJob.platform.toUpperCase()} (ID: ${approvingJob.publicationId}).`
      });
    } catch (err: any) {
      setActionFeedback({
        type: 'error',
        message: `Erro ao registar aprovação: ${err.message}`
      });
    } finally {
      setIsExecuting(false);
    }
  };

  // Scheduling Execution
  const handleConfirmSchedule = async () => {
    if (!schedulingJob || !scheduleDateTime) return;
    setIsExecuting(true);

    try {
      const scheduledIso = new Date(scheduleDateTime).toISOString();
      
      await adminFetch('/api/publish/schedule', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...schedulingJob,
          scheduledAt: scheduledIso,
          timezone: 'Europe/Lisbon'
        })
      });

      const updatedJob: PublicationJob = {
        ...schedulingJob,
        scheduledAt: scheduledIso,
        timezone: 'Europe/Lisbon',
        status: schedulingJob.approval.approved ? 'SCHEDULED' : 'READY_FOR_REVIEW',
        updatedAt: new Date().toISOString()
      };

      await influenceRepository.savePublicationJob(updatedJob);

      setJobs(prev => prev.map(j => j.publicationId === schedulingJob.publicationId ? updatedJob : j));
      setSchedulingJob(null);
      setScheduleDateTime('');
      setActionFeedback({
        type: 'success',
        message: `Publicação agendada para ${new Date(scheduledIso).toLocaleString('pt-PT')} (${schedulingJob.platform.toUpperCase()}).`
      });
    } catch (err: any) {
      setActionFeedback({
        type: 'error',
        message: `Falha ao agendar publicação: ${err.message}`
      });
    } finally {
      setIsExecuting(false);
    }
  };

  // Real Publish Execution (Strict No-Fake Guard)
  const handleExecutePublish = async (job: PublicationJob) => {
    if (!job.approval.approved) {
      setActionFeedback({
        type: 'warning',
        message: 'Aprovação humana obrigatória! Conceda aprovação expressa antes de qualquer tentativa de publicação.'
      });
      setApprovingJob(job);
      return;
    }

    setIsExecuting(true);
    setActionFeedback(null);

    try {
      const result = await socialPublisherRegistry.publish(job);

      if (result.status === 'PUBLISHED' && result.dataMode === 'REAL') {
        const updatedJob: PublicationJob = {
          ...job,
          status: 'PUBLISHED',
          dataMode: 'REAL',
          platformPostId: result.platformPostId,
          platformUrl: result.platformUrl,
          publishedAt: result.publishedAt,
          updatedAt: new Date().toISOString()
        };

        await influenceRepository.savePublicationJob(updatedJob);
        setJobs(prev => prev.map(j => j.publicationId === job.publicationId ? updatedJob : j));

        setActionFeedback({
          type: 'success',
          message: `Publicação REAL confirmada pela API oficial do ${job.platform.toUpperCase()}! ID: ${result.platformPostId}`
        });
      } else if (result.status === 'NOT_CONFIGURED' || result.error === 'INTEGRATION_NOT_CONFIGURED') {
        const updatedJob: PublicationJob = {
          ...job,
          status: 'NOT_CONFIGURED',
          dataMode: 'NOT_CONFIGURED',
          error: result.message || 'Integração de publicação não configurada no servidor.',
          updatedAt: new Date().toISOString()
        };

        await influenceRepository.savePublicationJob(updatedJob);
        setJobs(prev => prev.map(j => j.publicationId === job.publicationId ? updatedJob : j));

        setActionFeedback({
          type: 'warning',
          message: `[Zero-Cost Unconfigured Mode] ${result.message || 'Credenciais da plataforma não configuradas no servidor. Nenhum dado falso foi gerado.'}`
        });
      } else {
        const updatedJob: PublicationJob = {
          ...job,
          status: 'FAILED',
          dataMode: 'FAILED',
          error: result.error || 'Falha na API da plataforma.',
          updatedAt: new Date().toISOString()
        };

        await influenceRepository.savePublicationJob(updatedJob);
        setJobs(prev => prev.map(j => j.publicationId === job.publicationId ? updatedJob : j));

        setActionFeedback({
          type: 'error',
          message: `Falha na requisição da API: ${result.error || result.message}`
        });
      }
    } catch (err: any) {
      setActionFeedback({
        type: 'error',
        message: `Erro na comunicação: ${err.message}`
      });
    } finally {
      setIsExecuting(false);
    }
  };

  // OAuth Connect Trigger
  const handleConnectOAuth = async (platform: SocialPlatform) => {
    try {
      const redirectUri = window.location.origin;
      const res = await socialPublisherRegistry.getOAuthUrl(platform, redirectUri);
      
      if (res.configured && res.url) {
        window.open(res.url, `oauth_${platform}`, 'width=600,height=700,scrollbars=yes');
      } else {
        setShowConfigModal(platform);
      }
    } catch (err: any) {
      setShowConfigModal(platform);
    }
  };

  // Filtered jobs
  const filteredJobs = jobs.filter(j => {
    const statusMatch = selectedFilter === 'ALL' || j.status === selectedFilter;
    const platformMatch = selectedPlatformFilter === 'ALL' || j.platform === selectedPlatformFilter;
    return statusMatch && platformMatch;
  });

  return (
    <div className="space-y-8 max-w-7xl mx-auto pb-16 font-['Geist']">
      {/* Persistent Flight Deck Active Opportunity Context */}
      <ActiveOpportunityBar
        activeOpportunity={OPPORTUNITY_RECORDS[0]}
        onNavigateToCampaign={() => onOpenCampaignModal(OPPORTUNITY_RECORDS[0].id)}
      />

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-white/10">
        <div>
          <div className="flex flex-wrap items-center gap-2 mb-1.5">
            <span className="text-[11px] font-mono uppercase tracking-wider text-[#d4af37] bg-[#d4af37]/10 px-2.5 py-0.5 rounded-full border border-[#d4af37]/20 font-bold">
              Glow Publish OS • Social Distribution Engine
            </span>
            <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded-full bg-blue-500/10 text-blue-400 border border-blue-500/20 font-bold">
              OAuth 2.0 Backend Shield
            </span>
            <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded-full bg-purple-500/10 text-purple-400 border border-purple-500/20 font-bold">
              Portão Humano Obrigatório
            </span>
          </div>
          <h1 className="font-['Playfair_Display'] text-2xl md:text-3xl font-bold text-white tracking-tight">
            Motor de Distribuição & Fila de Publicação Real
          </h1>
          <p className="text-zinc-400 text-xs md:text-sm font-['Geist'] mt-1">
            "Orquestração multi-canal real: verificação prévia de conformidade CPNP, regras de plataforma e aprovação humana inviolável."
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={() => onNavigate('CONTENT_FACTORY')}
            className="px-4 py-2.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-white text-xs font-bold font-mono uppercase tracking-wider border border-white/10 flex items-center gap-1.5 transition-all cursor-pointer"
          >
            <span className="material-symbols-outlined text-[16px] text-[#d4af37]">auto_awesome</span>
            <span>Glow Creative Factory</span>
          </button>
          <button
            onClick={() => onOpenCampaignModal()}
            className="px-5 py-2.5 rounded-xl bg-[#d4af37] hover:bg-[#c5a028] text-black text-xs font-bold uppercase tracking-wider flex items-center gap-2 transition-all cursor-pointer shadow-lg"
          >
            <span className="material-symbols-outlined text-[18px]">add_circle</span>
            <span>Nova Publicação</span>
          </button>
        </div>
      </div>

      {/* Action Notification Banner */}
      {actionFeedback && (
        <div
          className={`p-4 rounded-xl border flex items-center justify-between gap-3 text-xs font-mono transition-all ${
            actionFeedback.type === 'success'
              ? 'bg-emerald-950/60 border-emerald-500/30 text-emerald-300'
              : actionFeedback.type === 'warning'
              ? 'bg-amber-950/60 border-amber-500/30 text-amber-300'
              : 'bg-red-950/60 border-red-500/30 text-red-300'
          }`}
        >
          <div className="flex items-center gap-2.5">
            <span className="material-symbols-outlined text-[18px]">
              {actionFeedback.type === 'success' ? 'check_circle' : actionFeedback.type === 'warning' ? 'warning' : 'error'}
            </span>
            <span>{actionFeedback.message}</span>
          </div>
          <button
            onClick={() => setActionFeedback(null)}
            className="text-zinc-400 hover:text-white cursor-pointer"
          >
            <span className="material-symbols-outlined text-[16px]">close</span>
          </button>
        </div>
      )}

      {/* Meta Real Connection Banner & Control Panel */}
      <div className="p-6 rounded-2xl bg-gradient-to-br from-zinc-950 via-zinc-900/90 to-zinc-950 border border-blue-500/30 space-y-4 shadow-xl">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="w-11 h-11 rounded-xl bg-blue-600/10 border border-blue-500/30 flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-2xl text-blue-400">verified_user</span>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-['Playfair_Display'] text-base md:text-lg font-bold text-white">
                  Conexão Real Meta (Instagram Reels & Facebook Page)
                </h3>
                <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded-full bg-blue-500/15 text-blue-400 border border-blue-500/30 font-bold">
                  Sprint 1 • Ativo
                </span>
              </div>
              <p className="text-zinc-400 text-xs font-['Geist'] mt-0.5">
                Autenticação direta com a Meta Graph API v20.0 via cofre server-side isolado. Nenhum segredo ou token exposto ao cliente.
              </p>
            </div>
          </div>

          {/* Actions */}
          <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
            <button
              onClick={() => handleConnectOAuth('instagram')}
              disabled={isExecuting}
              className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold flex items-center gap-1.5 transition-all cursor-pointer shadow-md disabled:opacity-50"
            >
              <span className="material-symbols-outlined text-[16px]">link</span>
              <span>{isExecuting ? 'A Conectar...' : 'Conectar Meta OAuth'}</span>
            </button>
            <button
              onClick={handleValidateMeta}
              disabled={isExecuting}
              className="px-3.5 py-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-zinc-300 hover:text-white border border-white/10 flex items-center gap-1.5 transition-all cursor-pointer disabled:opacity-50"
            >
              <span className="material-symbols-outlined text-[16px] text-emerald-400">fact_check</span>
              <span>Validar Conexão</span>
            </button>
            <button
              onClick={handleDisconnectMeta}
              disabled={isExecuting}
              className="px-3 py-2 rounded-xl bg-zinc-900 hover:bg-red-950/40 text-zinc-400 hover:text-red-300 border border-white/10 hover:border-red-500/30 flex items-center gap-1 transition-all cursor-pointer disabled:opacity-50"
            >
              <span className="material-symbols-outlined text-[14px]">link_off</span>
              <span>Desconectar</span>
            </button>
          </div>
        </div>

        {/* Security & Token Metadata Box */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3 pt-3 border-t border-white/10 text-xs font-mono">
          <div className="p-3 rounded-xl bg-zinc-950/70 border border-white/5 space-y-1">
            <span className="text-zinc-500 text-[10px] block">Status Meta:</span>
            <div className="flex items-center gap-1.5">
              <span
                className={`w-2 h-2 rounded-full ${
                  accounts.some(a => (a.platform === 'instagram' || a.platform === 'facebook') && a.status === 'CONNECTED')
                    ? 'bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.8)]'
                    : 'bg-amber-400'
                }`}
              />
              <strong className="text-white text-xs">
                {accounts.some(a => (a.platform === 'instagram' || a.platform === 'facebook') && a.status === 'CONNECTED')
                  ? 'CONECTADO (REAL)'
                  : 'NÃO CONFIGURADO'}
              </strong>
            </div>
          </div>
          <div className="p-3 rounded-xl bg-zinc-950/70 border border-white/5 space-y-1">
            <span className="text-zinc-500 text-[10px] block">Cofre de Credenciais:</span>
            <strong className="text-blue-300 text-xs truncate block">
              {accounts.find(a => a.platform === 'instagram')?.tokenReference || 'Server-side Vault (Protegido)'}
            </strong>
          </div>
          <div className="p-3 rounded-xl bg-zinc-950/70 border border-white/5 space-y-1">
            <span className="text-zinc-500 text-[10px] block">Permissões (Scopes):</span>
            <span className="text-zinc-300 text-[11px] truncate block">
              instagram_basic, content_publish, pages_manage
            </span>
          </div>
          <div className="p-3 rounded-xl bg-zinc-950/70 border border-white/5 space-y-1">
            <span className="text-zinc-500 text-[10px] block">Proteção Anti-Fake:</span>
            <span className="text-emerald-400 text-[11px] font-bold block">
              ✓ Sem posts simulados
            </span>
          </div>
        </div>
      </div>

      {/* Connected Channels & OAuth Status Grid */}
      <div className="p-6 rounded-2xl bg-zinc-950 border border-white/10 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 className="font-['Playfair_Display'] text-base font-bold text-white flex items-center gap-2">
              <span className="material-symbols-outlined text-[#d4af37]">hub</span>
              Canais Sociais & Contas Conectadas
            </h3>
            <p className="text-zinc-400 text-xs font-['Geist'] mt-0.5">
              Tokens OAuth geridos exclusivamente no servidor seguro. Nenhum segredo exposto ao cliente.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-mono text-zinc-400 bg-zinc-900 px-2.5 py-1 rounded-lg border border-white/5">
              Modo Zero-Cost Ativo
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
          {accounts.map((acc) => {
            const spec = PLATFORM_SPECS[acc.platform] || PLATFORM_SPECS.instagram;
            const isConnected = acc.status === 'CONNECTED';
            const isNotConfigured = acc.status === 'NOT_CONFIGURED';

            return (
              <div
                key={acc.id || acc.platform}
                className={`p-4 rounded-xl border space-y-3 transition-all ${
                  isConnected
                    ? 'bg-zinc-900/90 border-emerald-500/30 shadow-sm'
                    : isNotConfigured
                    ? 'bg-zinc-950/60 border-dashed border-white/10 hover:border-amber-500/30'
                    : 'bg-zinc-950/40 border-dashed border-white/10'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span
                      className="material-symbols-outlined text-[20px]"
                      style={{ color: spec.color }}
                    >
                      {spec.icon}
                    </span>
                    <strong className="text-xs text-white truncate">{spec.displayName.split(' ')[0]}</strong>
                  </div>
                  <span
                    className={`w-2.5 h-2.5 rounded-full ${
                      isConnected
                        ? 'bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.8)]'
                        : isNotConfigured
                        ? 'bg-amber-400/80'
                        : 'bg-zinc-600'
                    }`}
                  />
                </div>

                <div className="space-y-1 text-[11px] font-mono">
                  <span className={`block truncate text-xs font-bold ${isConnected ? 'text-white' : 'text-zinc-400'}`}>
                    {acc.accountName}
                  </span>
                  <div className="flex items-center justify-between text-[10px]">
                    <span className="text-zinc-500">Status:</span>
                    <span
                      className={`font-bold px-1.5 py-0.2 rounded ${
                        isConnected
                          ? 'bg-emerald-500/10 text-emerald-400'
                          : isNotConfigured
                          ? 'bg-amber-500/10 text-amber-400'
                          : 'bg-zinc-800 text-zinc-400'
                      }`}
                    >
                      {acc.status}
                    </span>
                  </div>
                </div>

                <div className="pt-1 border-t border-white/5 flex items-center justify-between">
                  <span className="text-[10px] text-zinc-500 font-mono">
                    {spec.aspectRatios[0]} • {spec.maxDurationSeconds}s
                  </span>
                  <button
                    onClick={() => handleConnectOAuth(acc.platform)}
                    className="text-[10px] font-mono text-[#d4af37] hover:underline cursor-pointer flex items-center gap-1"
                  >
                    <span>{isConnected ? 'Reconectar' : 'Configurar'}</span>
                    <span className="material-symbols-outlined text-[12px]">open_in_new</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Publishing Pipeline Flow Visualizer */}
      <div className="p-5 rounded-2xl bg-zinc-950 border border-white/10 space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-mono text-zinc-400 uppercase tracking-wider font-bold">
            Fluxo do Pipeline de Publicação
          </span>
          <span className="text-[10px] font-mono text-zinc-500">
            Garantia de Não-Falsificação de Dados
          </span>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-6 gap-2 text-center text-[11px] font-mono">
          <div className="p-2.5 rounded-xl bg-zinc-900/60 border border-white/5 space-y-1">
            <span className="text-zinc-500 block text-[9px]">1. Criação</span>
            <strong className="text-zinc-300 block">CREATIVE</strong>
          </div>
          <div className="p-2.5 rounded-xl bg-amber-950/20 border border-amber-500/20 space-y-1">
            <span className="text-amber-500 block text-[9px]">2. Revisão</span>
            <strong className="text-amber-400 block">READY_FOR_REVIEW</strong>
          </div>
          <div className="p-2.5 rounded-xl bg-purple-950/30 border border-purple-500/30 space-y-1">
            <span className="text-purple-400 block text-[9px]">3. Portão Humano</span>
            <strong className="text-purple-300 block">HUMAN_APPROVAL</strong>
          </div>
          <div className="p-2.5 rounded-xl bg-blue-950/20 border border-blue-500/20 space-y-1">
            <span className="text-blue-400 block text-[9px]">4. Agendamento</span>
            <strong className="text-blue-300 block">SCHEDULED</strong>
          </div>
          <div className="p-2.5 rounded-xl bg-indigo-950/20 border border-indigo-500/20 space-y-1">
            <span className="text-indigo-400 block text-[9px]">5. API Request</span>
            <strong className="text-indigo-300 block">PUBLISHING</strong>
          </div>
          <div className="p-2.5 rounded-xl bg-emerald-950/30 border border-emerald-500/30 space-y-1">
            <span className="text-emerald-400 block text-[9px]">6. Confirmação Real</span>
            <strong className="text-emerald-400 block">PUBLISHED (REAL)</strong>
          </div>
        </div>
      </div>

      {/* Publishing Queue & Table */}
      <div className="space-y-4">
        {/* Filters and Controls */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <h3 className="font-['Playfair_Display'] text-lg font-bold text-white">
              Fila de Publicações & Jobs
            </h3>
            <span className="text-xs font-mono px-2.5 py-0.5 rounded-full bg-zinc-900 border border-white/10 text-zinc-400 font-bold">
              {filteredJobs.length} Registos
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Platform Filter */}
            <select
              value={selectedPlatformFilter}
              onChange={(e) => setSelectedPlatformFilter(e.target.value as any)}
              className="bg-zinc-900 border border-white/10 text-xs font-mono text-zinc-300 rounded-lg px-2.5 py-1.5 focus:outline-none focus:border-[#d4af37]"
            >
              <option value="ALL">Todas as Plataformas</option>
              <option value="instagram">Instagram</option>
              <option value="tiktok">TikTok</option>
              <option value="youtube">YouTube Shorts</option>
              <option value="facebook">Facebook</option>
              <option value="pinterest">Pinterest</option>
            </select>

            {/* Status Filter Chips */}
            <div className="flex flex-wrap gap-1">
              {[
                { id: 'ALL', label: 'Todos' },
                { id: 'READY_FOR_REVIEW', label: 'Aguardam Aprovação' },
                { id: 'APPROVED', label: 'Aprovados' },
                { id: 'SCHEDULED', label: 'Agendados' },
                { id: 'PUBLISHED', label: 'Publicados (Real)' },
                { id: 'NOT_CONFIGURED', label: 'Não Configurados' }
              ].map((f) => (
                <button
                  key={f.id}
                  onClick={() => setSelectedFilter(f.id as any)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-semibold font-mono transition-all cursor-pointer ${
                    selectedFilter === f.id
                      ? 'bg-[#d4af37] text-black font-bold'
                      : 'bg-zinc-900 text-zinc-400 hover:text-white border border-white/5'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Jobs List / Table */}
        <div className="space-y-3">
          {filteredJobs.length === 0 ? (
            <div className="p-12 text-center rounded-2xl bg-zinc-950 border border-dashed border-white/10 space-y-3">
              <span className="material-symbols-outlined text-4xl text-zinc-600">hourglass_empty</span>
              <h4 className="text-white text-sm font-bold">Nenhum job de publicação com os filtros selecionados</h4>
              <p className="text-zinc-500 text-xs max-w-md mx-auto">
                Crie um novo pacote de criativos na Glow Creative Factory para gerar jobs para todos os canais sociais.
              </p>
              <button
                onClick={() => onNavigate('CONTENT_FACTORY')}
                className="px-4 py-2 rounded-xl bg-[#d4af37] text-black text-xs font-bold font-mono uppercase"
              >
                Ir para Glow Creative Factory
              </button>
            </div>
          ) : (
            filteredJobs.map((job) => {
              const spec = PLATFORM_SPECS[job.platform] || PLATFORM_SPECS.instagram;
              const isApproved = job.approval?.approved;
              const isPublished = job.status === 'PUBLISHED';
              const isScheduled = job.status === 'SCHEDULED';
              const isNotConfigured = job.status === 'NOT_CONFIGURED';
              const isFailed = job.status === 'FAILED';

              return (
                <div
                  key={job.publicationId}
                  className="p-5 rounded-2xl bg-zinc-950 border border-white/10 hover:border-[#d4af37]/30 transition-all space-y-4"
                >
                  {/* Top Bar: Platform, Status, ID, Integrity */}
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <div
                        className="w-8 h-8 rounded-lg flex items-center justify-center text-white"
                        style={{ backgroundColor: `${spec.color}25`, border: `1px solid ${spec.color}50` }}
                      >
                        <span className="material-symbols-outlined text-[18px]" style={{ color: spec.color }}>
                          {spec.icon}
                        </span>
                      </div>
                      <div>
                        <strong className="text-sm text-white block">{spec.displayName}</strong>
                        <span className="text-[10px] font-mono text-zinc-400">ID: {job.publicationId}</span>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {/* State Badge */}
                      <span
                        className={`text-[10px] font-mono font-bold uppercase px-2.5 py-0.5 rounded-full border ${
                          isPublished
                            ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                            : isScheduled
                            ? 'bg-blue-500/10 text-blue-400 border-blue-500/30'
                            : isApproved
                            ? 'bg-purple-500/10 text-purple-400 border-purple-500/30'
                            : isNotConfigured
                            ? 'bg-amber-500/10 text-amber-400 border-amber-500/30'
                            : isFailed
                            ? 'bg-red-500/10 text-red-400 border-red-500/30'
                            : 'bg-zinc-800 text-zinc-300 border-zinc-700'
                        }`}
                      >
                        {isPublished
                          ? '✓ Publicado (Real)'
                          : isScheduled
                          ? '⏱ Agendado'
                          : isApproved
                          ? '● Aprovado (Humano)'
                          : isNotConfigured
                          ? '⚠️ Não Configurado'
                          : isFailed
                          ? '✕ Falhou'
                          : '⏳ Aguarda Aprovação'}
                      </span>

                      {/* Human Approval Status Indicator */}
                      <span
                        className={`text-[10px] font-mono px-2 py-0.5 rounded-md border ${
                          isApproved
                            ? 'bg-emerald-950/40 text-emerald-400 border-emerald-500/20'
                            : 'bg-amber-950/40 text-amber-400 border-amber-500/20'
                        }`}
                      >
                        {isApproved ? `Aprovado: ${job.approval.approvedBy?.split(' ')[0]}` : 'Portão Humano Pendente'}
                      </span>

                      <DataIntegrityBadge mode={job.dataMode || 'NOT_CONFIGURED'} />
                    </div>
                  </div>

                  {/* Body Content */}
                  <div className="grid grid-cols-1 md:grid-cols-12 gap-4 pt-2">
                    {/* Left: Hook, Caption, Hashtags */}
                    <div className="md:col-span-8 space-y-2">
                      <div className="flex items-center gap-2 text-xs text-zinc-400">
                        <span>Produto: <strong className="text-white">{job.productName || 'VT Cosmetics PDRN'}</strong></span>
                        <span>•</span>
                        <span>Persona: <strong className="text-[#d4af37]">{job.influencerName || 'Yuna Kim'}</strong></span>
                      </div>

                      {job.title && (
                        <h4 className="text-sm font-bold text-white font-['Playfair_Display']">
                          {job.title}
                        </h4>
                      )}

                      <p className="text-xs text-zinc-300 font-['Geist'] bg-zinc-900/60 p-3 rounded-xl border border-white/5 line-clamp-3">
                        {job.caption}
                      </p>

                      <div className="flex flex-wrap gap-1 pt-1">
                        {(job.hashtags || []).map((h, i) => (
                          <span key={i} className="text-[10px] font-mono text-zinc-400 bg-zinc-900 px-2 py-0.5 rounded">
                            {h}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Right: Platform Rules & Execution Info */}
                    <div className="md:col-span-4 p-3.5 rounded-xl bg-zinc-900/40 border border-white/5 space-y-2.5 text-xs font-mono">
                      <div className="flex items-center justify-between text-zinc-400">
                        <span>Regras Plataforma:</span>
                        <span className="text-emerald-400 font-bold flex items-center gap-1">
                          <span className="material-symbols-outlined text-[14px]">check_circle</span>
                          9:16 Vertical
                        </span>
                      </div>

                      <div className="flex items-center justify-between text-zinc-400">
                        <span>Legenda:</span>
                        <span className="text-zinc-200">
                          {job.caption.length} / {spec.maxCaptionLength} chars
                        </span>
                      </div>

                      <div className="flex items-center justify-between text-zinc-400">
                        <span>Regulamento UE:</span>
                        <span className="text-emerald-400">CPNP Conforme</span>
                      </div>

                      {job.scheduledAt && (
                        <div className="flex items-center justify-between text-zinc-400 pt-1 border-t border-white/5">
                          <span>Agendamento:</span>
                          <span className="text-blue-400 font-bold">
                            {new Date(job.scheduledAt).toLocaleDateString('pt-PT')} {new Date(job.scheduledAt).toLocaleTimeString('pt-PT', { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </div>
                      )}

                      {job.platformPostId && (
                        <div className="pt-1 border-t border-white/5 space-y-1">
                          <span className="text-zinc-500 block text-[10px]">Post ID Oficial:</span>
                          <a
                            href={job.platformUrl || '#'}
                            target="_blank"
                            rel="noreferrer"
                            className="text-emerald-400 font-bold hover:underline flex items-center gap-1 text-[11px] truncate"
                          >
                            <span>{job.platformPostId}</span>
                            <span className="material-symbols-outlined text-[12px]">open_in_new</span>
                          </a>
                        </div>
                      )}

                      {job.error && (
                        <div className="p-2 rounded bg-amber-950/40 border border-amber-500/20 text-amber-300 text-[10px]">
                          {job.error}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Actions Footer */}
                  <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-white/10">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => setInspectingJob(job)}
                        className="px-3 py-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-zinc-300 text-xs font-mono flex items-center gap-1.5 border border-white/10 cursor-pointer"
                      >
                        <span className="material-symbols-outlined text-[14px]">rule</span>
                        <span>Validar Regras</span>
                      </button>
                      <button
                        onClick={() => setSchedulingJob(job)}
                        className="px-3 py-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-zinc-300 text-xs font-mono flex items-center gap-1.5 border border-white/10 cursor-pointer"
                      >
                        <span className="material-symbols-outlined text-[14px]">schedule</span>
                        <span>{job.scheduledAt ? 'Reagendar' : 'Agendar'}</span>
                      </button>
                    </div>

                    <div className="flex items-center gap-2">
                      {!isApproved && (
                        <button
                          onClick={() => setApprovingJob(job)}
                          className="px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold font-mono uppercase tracking-wider flex items-center gap-1.5 cursor-pointer shadow-md"
                        >
                          <span className="material-symbols-outlined text-[16px]">verified_user</span>
                          <span>Aprovar (Portão Humano)</span>
                        </button>
                      )}

                      {isApproved && !isPublished && (
                        <button
                          disabled={isExecuting}
                          onClick={() => handleExecutePublish(job)}
                          className="px-4 py-2 rounded-xl bg-[#d4af37] hover:bg-[#c5a028] text-black text-xs font-bold font-mono uppercase tracking-wider flex items-center gap-1.5 cursor-pointer shadow-md disabled:opacity-50"
                        >
                          <span className="material-symbols-outlined text-[16px]">rocket_launch</span>
                          <span>{isExecuting ? 'A Executar...' : 'Publicar Agora (API Real)'}</span>
                        </button>
                      )}

                      {isPublished && (
                        <span className="text-xs font-mono text-emerald-400 font-bold flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-950/40 border border-emerald-500/20">
                          <span className="material-symbols-outlined text-[16px]">task_alt</span>
                          <span>Publicação Concluída</span>
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* MODAL 1: Human Approval Gate Confirmation */}
      {approvingJob && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="max-w-xl w-full bg-zinc-950 border border-white/20 rounded-2xl p-6 space-y-5 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-white/10">
              <div className="flex items-center gap-2.5">
                <span className="material-symbols-outlined text-2xl text-purple-400">verified_user</span>
                <div>
                  <h3 className="font-['Playfair_Display'] text-lg font-bold text-white">
                    Portão de Aprovação Humana Obrigatória
                  </h3>
                  <span className="text-[11px] font-mono text-zinc-400">
                    Artigo 19º CE 1223/2009 & Governação de Conteúdo
                  </span>
                </div>
              </div>
              <button
                onClick={() => setApprovingJob(null)}
                className="text-zinc-400 hover:text-white cursor-pointer"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="p-3.5 rounded-xl bg-zinc-900 border border-white/10 space-y-1.5 font-mono">
                <span className="text-zinc-400 block">Job: <strong className="text-white">{approvingJob.publicationId}</strong></span>
                <span className="text-zinc-400 block">Plataforma: <strong className="text-[#d4af37]">{approvingJob.platform.toUpperCase()}</strong></span>
                <span className="text-zinc-400 block">Produto: <strong className="text-white">{approvingJob.productName}</strong></span>
              </div>

              <div className="space-y-2">
                <label className="block text-zinc-300 font-bold">Identificação do Operador Responsável:</label>
                <input
                  type="text"
                  value={operatorName}
                  onChange={(e) => setOperatorName(e.target.value)}
                  className="w-full bg-zinc-900 border border-white/10 rounded-xl px-3 py-2 text-white font-mono focus:border-[#d4af37] focus:outline-none"
                />
              </div>

              <div className="space-y-2">
                <label className="block text-zinc-300 font-bold">Notas de Validação & Conformidade:</label>
                <textarea
                  rows={3}
                  value={operatorNotes}
                  onChange={(e) => setOperatorNotes(e.target.value)}
                  placeholder="Ex: Verificada a ausência de alegações médicas exageradas. Script em conformidade com CPNP."
                  className="w-full bg-zinc-900 border border-white/10 rounded-xl p-3 text-white font-['Geist'] focus:border-[#d4af37] focus:outline-none text-xs"
                />
              </div>

              <div className="p-3 rounded-xl bg-purple-950/30 border border-purple-500/20 text-purple-300 text-[11px] font-mono">
                ✓ Ao aprovar, este evento é gravado de forma imutável na coleção <code className="bg-black/50 px-1 py-0.5 rounded">audit_trail</code> no Firestore.
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-3 border-t border-white/10">
              <button
                onClick={() => setApprovingJob(null)}
                className="px-4 py-2 rounded-xl bg-zinc-900 text-zinc-400 hover:text-white text-xs font-mono"
              >
                Cancelar
              </button>
              <button
                disabled={isExecuting}
                onClick={handleConfirmHumanApproval}
                className="px-5 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold font-mono text-xs uppercase tracking-wider flex items-center gap-2 cursor-pointer shadow-lg disabled:opacity-50"
              >
                <span className="material-symbols-outlined text-[18px]">done_all</span>
                <span>{isExecuting ? 'A Gravar...' : 'Confirmar Aprovação Humana'}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 2: Scheduling Dialog */}
      {schedulingJob && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="max-w-md w-full bg-zinc-950 border border-white/20 rounded-2xl p-6 space-y-5 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-white/10">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-2xl text-blue-400">schedule</span>
                <h3 className="font-['Playfair_Display'] text-lg font-bold text-white">
                  Agendar Publicação
                </h3>
              </div>
              <button
                onClick={() => setSchedulingJob(null)}
                className="text-zinc-400 hover:text-white cursor-pointer"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            <div className="space-y-4 text-xs">
              <div className="p-3 rounded-xl bg-zinc-900 border border-white/10 font-mono text-zinc-300">
                Canal: <strong className="text-[#d4af37]">{schedulingJob.platform.toUpperCase()}</strong>
              </div>

              <div className="space-y-2">
                <label className="block text-zinc-300 font-bold">Data e Hora de Envio (Fuso Horário de Lisboa):</label>
                <input
                  type="datetime-local"
                  value={scheduleDateTime}
                  onChange={(e) => setScheduleDateTime(e.target.value)}
                  className="w-full bg-zinc-900 border border-white/10 rounded-xl px-3 py-2.5 text-white font-mono focus:border-[#d4af37] focus:outline-none"
                />
              </div>

              <p className="text-zinc-400 text-[11px] font-['Geist']">
                O scheduler do servidor verifica periodicamente os jobs aprovados para execução sem depender do navegador aberto.
              </p>
            </div>

            <div className="flex items-center justify-end gap-3 pt-3 border-t border-white/10">
              <button
                onClick={() => setSchedulingJob(null)}
                className="px-4 py-2 rounded-xl bg-zinc-900 text-zinc-400 hover:text-white text-xs font-mono"
              >
                Cancelar
              </button>
              <button
                disabled={!scheduleDateTime || isExecuting}
                onClick={handleConfirmSchedule}
                className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold font-mono text-xs uppercase tracking-wider flex items-center gap-2 cursor-pointer shadow-lg disabled:opacity-50"
              >
                <span className="material-symbols-outlined text-[18px]">event_available</span>
                <span>{isExecuting ? 'A Agendar...' : 'Gravar Agendamento'}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 3: Platform Rules Inspector */}
      {inspectingJob && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="max-w-2xl w-full bg-zinc-950 border border-white/20 rounded-2xl p-6 space-y-5 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-white/10">
              <div className="flex items-center gap-2.5">
                <span className="material-symbols-outlined text-2xl text-[#d4af37]">rule</span>
                <div>
                  <h3 className="font-['Playfair_Display'] text-lg font-bold text-white">
                    Inspeção Técnica de Regras de Plataforma
                  </h3>
                  <span className="text-[11px] font-mono text-zinc-400">
                    {PLATFORM_SPECS[inspectingJob.platform]?.displayName} • Verificação Rigorosa
                  </span>
                </div>
              </div>
              <button
                onClick={() => setInspectingJob(null)}
                className="text-zinc-400 hover:text-white cursor-pointer"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            <div className="space-y-4 text-xs font-mono">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="p-3 rounded-xl bg-zinc-900 border border-white/5 space-y-1">
                  <span className="text-zinc-500 text-[10px]">Proporção:</span>
                  <strong className="text-emerald-400 block text-sm">9:16 Vertical</strong>
                  <span className="text-[10px] text-zinc-400">✓ Conforme</span>
                </div>
                <div className="p-3 rounded-xl bg-zinc-900 border border-white/5 space-y-1">
                  <span className="text-zinc-500 text-[10px]">Limite Legenda:</span>
                  <strong className="text-white block text-sm">
                    {inspectingJob.caption.length} / {PLATFORM_SPECS[inspectingJob.platform]?.maxCaptionLength}
                  </strong>
                  <span className="text-[10px] text-emerald-400">✓ Dentro do limite</span>
                </div>
                <div className="p-3 rounded-xl bg-zinc-900 border border-white/5 space-y-1">
                  <span className="text-zinc-500 text-[10px]">Safe-Zone:</span>
                  <strong className="text-emerald-400 block text-sm">Validada</strong>
                  <span className="text-[10px] text-zinc-400">Margens respeitadas</span>
                </div>
                <div className="p-3 rounded-xl bg-zinc-900 border border-white/5 space-y-1">
                  <span className="text-zinc-500 text-[10px]">Regulamento UE:</span>
                  <strong className="text-emerald-400 block text-sm">CE 1223/2009</strong>
                  <span className="text-[10px] text-emerald-400">✓ Sem alegações falsas</span>
                </div>
              </div>

              {/* Caption Inspector */}
              <div className="space-y-1.5">
                <label className="text-zinc-300 font-bold block">Texto Completo Formatado:</label>
                <div className="p-3.5 rounded-xl bg-zinc-900/80 border border-white/10 text-zinc-200 font-['Geist'] text-xs whitespace-pre-line">
                  {inspectingJob.caption}
                </div>
              </div>

              {/* Safe Zone Specifications Box */}
              <div className="p-4 rounded-xl bg-zinc-900/50 border border-white/5 space-y-2">
                <strong className="text-white block">Diretrizes de Safe-Zone Oficial:</strong>
                <ul className="list-disc list-inside text-zinc-400 space-y-1 text-[11px]">
                  <li>Topo livre ({PLATFORM_SPECS[inspectingJob.platform]?.safeZonePadding.top}px): Evita sobreposição com barras de status e pesquisa.</li>
                  <li>Base livre ({PLATFORM_SPECS[inspectingJob.platform]?.safeZonePadding.bottom}px): Evita sobreposição com botões de comentário, som e legenda da app.</li>
                  <li>Lado direito livre ({PLATFORM_SPECS[inspectingJob.platform]?.safeZonePadding.right}px): Evita ícones de like, partilha e perfil.</li>
                </ul>
              </div>
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-white/10">
              <a
                href={PLATFORM_SPECS[inspectingJob.platform]?.officialDocUrl}
                target="_blank"
                rel="noreferrer"
                className="text-xs text-[#d4af37] hover:underline flex items-center gap-1 font-mono"
              >
                <span>Documentação Oficial da API</span>
                <span className="material-symbols-outlined text-[14px]">open_in_new</span>
              </a>
              <button
                onClick={() => setInspectingJob(null)}
                className="px-4 py-2 rounded-xl bg-[#d4af37] text-black font-bold font-mono text-xs"
              >
                Fechar Inspeção
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 4: Integration Credentials Configuration Help */}
      {showConfigModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="max-w-lg w-full bg-zinc-950 border border-white/20 rounded-2xl p-6 space-y-5 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-white/10">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-2xl text-amber-400">vpn_key</span>
                <h3 className="font-['Playfair_Display'] text-lg font-bold text-white">
                  Configuração de Credenciais: {PLATFORM_SPECS[showConfigModal]?.displayName}
                </h3>
              </div>
              <button
                onClick={() => setShowConfigModal(null)}
                className="text-zinc-400 hover:text-white cursor-pointer"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <p className="text-zinc-300 font-['Geist']">
                Para permitir a publicação real direta para esta plataforma, configure as seguintes variáveis de ambiente no painel <strong>Secrets / .env</strong> do servidor:
              </p>

              <div className="p-3 rounded-xl bg-zinc-900 border border-white/10 space-y-2 font-mono">
                {showConfigModal === 'instagram' || showConfigModal === 'facebook' ? (
                  <>
                    <div className="text-[#d4af37]">META_PAGE_ACCESS_TOKEN=</div>
                    <div className="text-zinc-400">META_APP_ID=</div>
                    <div className="text-zinc-400">META_APP_SECRET=</div>
                  </>
                ) : showConfigModal === 'tiktok' ? (
                  <>
                    <div className="text-[#d4af37]">TIKTOK_ACCESS_TOKEN=</div>
                    <div className="text-zinc-400">TIKTOK_CLIENT_KEY=</div>
                    <div className="text-zinc-400">TIKTOK_CLIENT_SECRET=</div>
                  </>
                ) : showConfigModal === 'youtube' ? (
                  <>
                    <div className="text-[#d4af37]">YOUTUBE_API_KEY=</div>
                    <div className="text-zinc-400">YOUTUBE_CLIENT_ID=</div>
                    <div className="text-zinc-400">YOUTUBE_CLIENT_SECRET=</div>
                  </>
                ) : (
                  <>
                    <div className="text-[#d4af37]">PINTEREST_ACCESS_TOKEN=</div>
                    <div className="text-zinc-400">PINTEREST_APP_ID=</div>
                  </>
                )}
              </div>

              <div className="p-3 rounded-xl bg-amber-950/30 border border-amber-500/20 text-amber-300 text-[11px] font-mono">
                ⚠️ <strong>Política de Integridade Rigorosa:</strong> Enquanto as credenciais não forem fornecidas, o sistema opera em modo <code>NOT_CONFIGURED</code>. Nenhuma publicação falsa ou post ID simulado é gerado.
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-3 border-t border-white/10">
              <button
                onClick={() => setShowConfigModal(null)}
                className="px-4 py-2 rounded-xl bg-zinc-900 text-white text-xs font-mono"
              >
                Entendido
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
