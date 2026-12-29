import {
  collection,
  doc,
  getDocs,
  setDoc,
  updateDoc
} from 'firebase/firestore';
import { db } from './firebase';
import {
  InfluenceCampaign,
  OpportunityScoreRecord,
  AIInfluencerPersona,
  LearningEvent,
  AgentMemoryRecord,
  AuditTrailRecord,
  CampaignStatus,
  VideoJob,
  CreativeObject,
  AssetStorageRecord,
  SocialAccount,
  SocialAccountStatus,
  PublicationJob
} from '../types';
import {
  SAMPLE_CAMPAIGNS,
  OPPORTUNITY_RECORDS,
  AI_PERSONAS,
  VARIANCE_RECORDS
} from '../data/influenceData';
import { APP_VERSION, CURRENT_BUILD } from '../config/version';

export interface IInfluenceRepository {
  getCampaigns(): Promise<InfluenceCampaign[]>;
  saveCampaign(campaign: InfluenceCampaign): Promise<void>;
  updateCampaignStatus(campaignId: string, status: CampaignStatus, approver?: string): Promise<void>;
  
  getCreatives(): Promise<CreativeObject[]>;
  saveCreative(creative: CreativeObject): Promise<void>;
  updateCreative(creativeId: string, updates: Partial<CreativeObject>): Promise<void>;

  getStorageAssets(): Promise<AssetStorageRecord[]>;
  saveStorageAsset(asset: AssetStorageRecord): Promise<void>;

  getOpportunities(): Promise<OpportunityScoreRecord[]>;
  saveOpportunity(opp: OpportunityScoreRecord): Promise<void>;

  getAIInfluencers(): Promise<AIInfluencerPersona[]>;
  saveAIInfluencer(influencer: AIInfluencerPersona): Promise<void>;

  getLearningEvents(): Promise<LearningEvent[]>;
  saveLearningEvent(event: LearningEvent): Promise<void>;

  getAgentMemory(): Promise<AgentMemoryRecord[]>;
  saveAgentMemory(record: AgentMemoryRecord): Promise<void>;

  getVideoJobs(): Promise<VideoJob[]>;
  getVideoJob(jobId: string): Promise<VideoJob | null>;
  saveVideoJob(job: VideoJob): Promise<void>;
  updateVideoJob(jobId: string, updates: Partial<VideoJob>): Promise<void>;

  getSocialAccounts(): Promise<SocialAccount[]>;
  saveSocialAccount(account: SocialAccount): Promise<void>;
  updateSocialAccountStatus(accountId: string, status: SocialAccountStatus, error?: string): Promise<void>;

  getPublicationJobs(): Promise<PublicationJob[]>;
  getPublicationJob(publicationId: string): Promise<PublicationJob | null>;
  savePublicationJob(job: PublicationJob): Promise<void>;
  updatePublicationJob(publicationId: string, updates: Partial<PublicationJob>): Promise<void>;

  logAudit(audit: Omit<AuditTrailRecord, 'id' | 'timestamp'>): Promise<void>;
}

class FirestoreInfluenceRepository implements IInfluenceRepository {
  private campaignsCol = 'campaigns';
  private creativesCol = 'creatives';
  private storageAssetsCol = 'storage_assets';
  private oppsCol = 'opportunities';
  private influencersCol = 'ai_influencers';
  private learningCol = 'learning_events';
  private memoryCol = 'agent_memory';
  private videoJobsCol = 'video_jobs';
  private socialAccountsCol = 'social_accounts';
  private publicationJobsCol = 'publication_jobs';
  private auditCol = 'audit_trail';

  // --- CREATIVE FACTORY OBJECTS ---
  async getCreatives(): Promise<CreativeObject[]> {
    try {
      const snap = await getDocs(collection(db, this.creativesCol));
      if (!snap.empty) {
        const list: CreativeObject[] = [];
        snap.forEach(d => list.push(d.data() as CreativeObject));
        return list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      }
    } catch (err) {
      console.warn('Firestore getCreatives fallback:', err);
    }
    return [];
  }

  async saveCreative(creative: CreativeObject): Promise<void> {
    try {
      const docRef = doc(db, this.creativesCol, creative.creativeId);
      await setDoc(docRef, { ...creative, updatedAt: new Date().toISOString() });
      await this.logAudit({
        actor: 'Creative Engine',
        actorRole: 'AI Short-Form Creative Factory',
        action: 'CREATIVE_PACKAGE_SAVED',
        entity: 'CreativeObject',
        entityId: creative.creativeId,
        reason: `Creative gerado para produto ${creative.productName || creative.productId} com score previsto ${creative.score?.overallScore || 90}/100`,
        dataMode: creative.dataMode
      });
    } catch (err) {
      console.warn('Firestore saveCreative fallback:', err);
    }
  }

  async updateCreative(creativeId: string, updates: Partial<CreativeObject>): Promise<void> {
    try {
      const docRef = doc(db, this.creativesCol, creativeId);
      await updateDoc(docRef, { ...updates, updatedAt: new Date().toISOString() });
    } catch (err) {
      console.warn('Firestore updateCreative fallback:', err);
    }
  }

  // --- STORAGE ASSETS ---
  async getStorageAssets(): Promise<AssetStorageRecord[]> {
    try {
      const snap = await getDocs(collection(db, this.storageAssetsCol));
      if (!snap.empty) {
        const list: AssetStorageRecord[] = [];
        snap.forEach(d => list.push(d.data() as AssetStorageRecord));
        return list;
      }
    } catch (err) {
      console.warn('Firestore getStorageAssets fallback:', err);
    }
    return [];
  }

  async saveStorageAsset(asset: AssetStorageRecord): Promise<void> {
    try {
      const docRef = doc(db, this.storageAssetsCol, asset.assetId);
      await setDoc(docRef, asset);
    } catch (err) {
      console.warn('Firestore saveStorageAsset fallback:', err);
    }
  }

  // --- CAMPAIGNS ---
  async getCampaigns(): Promise<InfluenceCampaign[]> {
    try {
      const snap = await getDocs(collection(db, this.campaignsCol));
      if (!snap.empty) {
        const list: InfluenceCampaign[] = [];
        snap.forEach(d => list.push(d.data() as InfluenceCampaign));
        return list;
      }
    } catch (err) {
      console.warn('Firestore getCampaigns fallback:', err);
    }
    // Return sample campaigns as baseline if Firestore is currently empty
    return SAMPLE_CAMPAIGNS;
  }

  async saveCampaign(campaign: InfluenceCampaign): Promise<void> {
    try {
      const docRef = doc(db, this.campaignsCol, campaign.id);
      await setDoc(docRef, { ...campaign, updatedAt: new Date().toISOString() });
      await this.logAudit({
        actor: 'Operator',
        actorRole: 'Human Authority',
        action: 'CAMPAIGN_CREATED',
        entity: 'Campaign',
        entityId: campaign.id,
        reason: `Criou a campanha "${campaign.title}" para o produto ${campaign.productName}`,
        dataMode: campaign.dataMode || 'VERIFIED'
      });
    } catch (err) {
      console.error('Failed to save campaign to Firestore:', err);
      // Also persist to localStorage as redundant safety net
      const local = localStorage.getItem('seoul_glow_campaigns');
      const list = local ? JSON.parse(local) : [];
      list.push(campaign);
      localStorage.setItem('seoul_glow_campaigns', JSON.stringify(list));
    }
  }

  async updateCampaignStatus(campaignId: string, status: CampaignStatus, approver?: string): Promise<void> {
    try {
      const docRef = doc(db, this.campaignsCol, campaignId);
      const updates: Partial<InfluenceCampaign> = {
        status,
        updatedAt: new Date().toISOString()
      };
      if (status === 'APPROVED') {
        updates.approvedBy = approver || 'Chief Brand Officer';
        updates.approvedAt = new Date().toISOString();
      }
      if (status === 'PUBLISHED') {
        updates.publishedAt = new Date().toISOString();
      }
      await updateDoc(docRef, updates);

      await this.logAudit({
        actor: approver || 'Operator',
        actorRole: 'Human Authority',
        action: `CAMPAIGN_STATUS_${status}`,
        entity: 'Campaign',
        entityId: campaignId,
        newState: status,
        reason: `Status da campanha atualizado para ${status}`,
        dataMode: 'VERIFIED'
      });
    } catch (err) {
      console.warn('Firestore updateCampaignStatus fallback:', err);
    }
  }

  // --- OPPORTUNITIES ---
  async getOpportunities(): Promise<OpportunityScoreRecord[]> {
    try {
      const snap = await getDocs(collection(db, this.oppsCol));
      if (!snap.empty) {
        const list: OpportunityScoreRecord[] = [];
        snap.forEach(d => list.push(d.data() as OpportunityScoreRecord));
        return list;
      }
    } catch (err) {
      console.warn('Firestore getOpportunities fallback:', err);
    }
    return OPPORTUNITY_RECORDS;
  }

  async saveOpportunity(opp: OpportunityScoreRecord): Promise<void> {
    try {
      const docRef = doc(db, this.oppsCol, opp.id);
      await setDoc(docRef, opp);
    } catch (err) {
      console.warn('Firestore saveOpportunity fallback:', err);
    }
  }

  // --- AI INFLUENCERS ---
  async getAIInfluencers(): Promise<AIInfluencerPersona[]> {
    try {
      const snap = await getDocs(collection(db, this.influencersCol));
      if (!snap.empty) {
        const list: AIInfluencerPersona[] = [];
        snap.forEach(d => list.push(d.data() as AIInfluencerPersona));
        return list;
      }
    } catch (err) {
      console.warn('Firestore getAIInfluencers fallback:', err);
    }
    return AI_PERSONAS;
  }

  async saveAIInfluencer(influencer: AIInfluencerPersona): Promise<void> {
    try {
      const docRef = doc(db, this.influencersCol, influencer.id);
      await setDoc(docRef, influencer);
      await this.logAudit({
        actor: 'Creative Director AI & Operator',
        actorRole: 'Persona Architect',
        action: 'INFLUENCER_PERSONA_CREATED',
        entity: 'AIInfluencer',
        entityId: influencer.id,
        reason: `Criou nova persona de IA: ${influencer.name} (${influencer.moniker})`,
        dataMode: 'VERIFIED'
      });
    } catch (err) {
      console.error('Firestore saveAIInfluencer fallback:', err);
    }
  }

  // --- LEARNING EVENTS ---
  async getLearningEvents(): Promise<LearningEvent[]> {
    try {
      const snap = await getDocs(collection(db, this.learningCol));
      if (!snap.empty) {
        const list: LearningEvent[] = [];
        snap.forEach(d => list.push(d.data() as LearningEvent));
        return list;
      }
    } catch (err) {
      console.warn('Firestore getLearningEvents fallback:', err);
    }
    // Map initial variance records to learning events if empty
    return VARIANCE_RECORDS.map(v => ({
      id: `learn-${v.id}`,
      campaignId: v.campaignId,
      metric: v.metricName,
      predictedValue: v.predictedValue,
      actualValue: v.actualValue,
      variancePercent: v.variancePercent,
      rootCauseAnalysis: v.learningTakeaway,
      learningRule: v.learningTakeaway,
      confidence: 0.94,
      appliedToAgent: 'Creative Director & Conversion Engine',
      timestamp: new Date().toISOString()
    }));
  }

  async saveLearningEvent(event: LearningEvent): Promise<void> {
    try {
      const docRef = doc(db, this.learningCol, event.id);
      await setDoc(docRef, event);
    } catch (err) {
      console.warn('Firestore saveLearningEvent fallback:', err);
    }
  }

  // --- AGENT MEMORY ---
  async getAgentMemory(): Promise<AgentMemoryRecord[]> {
    try {
      const snap = await getDocs(collection(db, this.memoryCol));
      if (!snap.empty) {
        const list: AgentMemoryRecord[] = [];
        snap.forEach(d => list.push(d.data() as AgentMemoryRecord));
        return list;
      }
    } catch (err) {
      console.warn('Firestore getAgentMemory fallback:', err);
    }
    return [
      {
        id: 'mem-01',
        agentId: 'agent-creative',
        type: 'HOOK_EFFECTIVENESS',
        title: 'Ganchos Clínicos em Portugal',
        insight: 'Menção explícita de "Dermatologistas de Seul" e "DNA de Salmão" aumenta CTR em +37%.',
        evidence: 'Campanha Sofia TikTok Launch (n=12.400 visualizações)',
        confidence: 0.94,
        createdAt: new Date().toISOString()
      },
      {
        id: 'mem-02',
        agentId: 'agent-cfo',
        type: 'PRICE_ELASTICITY',
        title: 'Elasticidade de Preço PDRN',
        insight: 'PVP de 38,00 € com brinde (máscara de hidratação) converte 28% mais que PVP de 34,00 € sem brinde.',
        evidence: 'A/B Test Bundle Storefront Lisboa',
        confidence: 0.91,
        createdAt: new Date().toISOString()
      }
    ];
  }

  async saveAgentMemory(record: AgentMemoryRecord): Promise<void> {
    try {
      const docRef = doc(db, this.memoryCol, record.id);
      await setDoc(docRef, record);
    } catch (err) {
      console.warn('Firestore saveAgentMemory fallback:', err);
    }
  }

  // --- VIDEO JOBS ---
  async getVideoJobs(): Promise<VideoJob[]> {
    try {
      const snap = await getDocs(collection(db, this.videoJobsCol));
      if (!snap.empty) {
        const list: VideoJob[] = [];
        snap.forEach(d => list.push(d.data() as VideoJob));
        return list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      }
    } catch (err) {
      console.warn('Firestore getVideoJobs fallback:', err);
    }
    return [];
  }

  async getVideoJob(jobId: string): Promise<VideoJob | null> {
    try {
      const snap = await getDocs(collection(db, this.videoJobsCol));
      let found: VideoJob | null = null;
      snap.forEach(d => {
        const data = d.data() as VideoJob;
        if (data.id === jobId || data.videoId === jobId) {
          found = data;
        }
      });
      if (found) return found;
    } catch (err) {
      console.warn('Firestore getVideoJob fallback:', err);
    }
    return null;
  }

  async saveVideoJob(job: VideoJob): Promise<void> {
    try {
      const docRef = doc(db, this.videoJobsCol, job.id);
      await setDoc(docRef, job);
      await this.logAudit({
        actor: 'Video Factory Agent & Operator',
        actorRole: 'Video Production Specialist',
        action: 'VIDEO_GENERATION_REQUESTED',
        entity: 'VideoJob',
        entityId: job.id,
        reason: `Vídeo submetido via provedor ${job.provider} com modelo ${job.model} para produto ${job.productId}`,
        dataMode: job.dataMode
      });
    } catch (err) {
      console.error('Failed to save video job to Firestore:', err);
    }
  }

  async updateVideoJob(jobId: string, updates: Partial<VideoJob>): Promise<void> {
    try {
      const docRef = doc(db, this.videoJobsCol, jobId);
      await updateDoc(docRef, updates);

      if (updates.status) {
        let auditAction = `VIDEO_GENERATION_${updates.status}`;
        if (updates.status === 'PROCESSING') auditAction = 'VIDEO_GENERATION_STARTED';
        if (updates.status === 'COMPLETED') auditAction = 'VIDEO_GENERATION_COMPLETED';
        if (updates.status === 'FAILED') auditAction = 'VIDEO_GENERATION_FAILED';
        if (updates.status === 'CANCELLED') auditAction = 'VIDEO_GENERATION_CANCELLED';

        await this.logAudit({
          actor: 'Video Factory Backend',
          actorRole: 'Automation System',
          action: auditAction,
          entity: 'VideoJob',
          entityId: jobId,
          newState: updates.status,
          reason: updates.error ? `Erro no provedor: ${updates.error}` : `Status do job atualizado para ${updates.status}`,
          dataMode: updates.dataMode || 'REAL'
        });
      }
    } catch (err) {
      console.warn('Firestore updateVideoJob fallback:', err);
    }
  }

  // --- SOCIAL ACCOUNTS (GLOW PUBLISH OS) ---
  async getSocialAccounts(): Promise<SocialAccount[]> {
    try {
      const snap = await getDocs(collection(db, this.socialAccountsCol));
      if (!snap.empty) {
        const list: SocialAccount[] = [];
        snap.forEach(d => list.push(d.data() as SocialAccount));
        return list;
      }
    } catch (err) {
      console.warn('Firestore getSocialAccounts fallback:', err);
    }
    // Default initial platform specs without credentials
    return [
      {
        id: 'acc-instagram',
        accountId: 'acc-instagram',
        provider: 'meta',
        platform: 'instagram',
        externalAccountId: '',
        accountName: 'Instagram Reels (Não Conectado)',
        accountType: 'INSTAGRAM_BUSINESS',
        scopes: ['instagram_basic', 'instagram_content_publish', 'pages_read_engagement'],
        status: 'NOT_CONFIGURED',
        isConfigured: false,
        dataMode: 'NOT_CONFIGURED',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        id: 'acc-facebook',
        accountId: 'acc-facebook',
        provider: 'meta',
        platform: 'facebook',
        externalAccountId: '',
        accountName: 'Facebook Page & Reels (Não Conectado)',
        accountType: 'FACEBOOK_PAGE',
        scopes: ['pages_show_list', 'pages_read_engagement', 'pages_manage_posts'],
        status: 'NOT_CONFIGURED',
        isConfigured: false,
        dataMode: 'NOT_CONFIGURED',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        id: 'acc-tiktok',
        accountId: 'acc-tiktok',
        provider: 'tiktok',
        platform: 'tiktok',
        externalAccountId: '',
        accountName: 'TikTok Creator (Não Conectado)',
        accountType: 'TIKTOK_CREATOR',
        scopes: ['video.upload', 'video.publish', 'user.info.basic'],
        status: 'NOT_CONFIGURED',
        isConfigured: false,
        dataMode: 'NOT_CONFIGURED',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        id: 'acc-youtube',
        accountId: 'acc-youtube',
        provider: 'youtube',
        platform: 'youtube',
        externalAccountId: '',
        accountName: 'YouTube Shorts (Não Conectado)',
        accountType: 'YOUTUBE_CHANNEL',
        scopes: ['https://www.googleapis.com/auth/youtube.upload'],
        status: 'NOT_CONFIGURED',
        isConfigured: false,
        dataMode: 'NOT_CONFIGURED',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        id: 'acc-pinterest',
        accountId: 'acc-pinterest',
        provider: 'pinterest',
        platform: 'pinterest',
        externalAccountId: '',
        accountName: 'Pinterest Business (Não Conectado)',
        accountType: 'PINTEREST_BUSINESS',
        scopes: ['pins:write', 'boards:read'],
        status: 'NOT_CONFIGURED',
        isConfigured: false,
        dataMode: 'NOT_CONFIGURED',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      }
    ];
  }

  async saveSocialAccount(account: SocialAccount): Promise<void> {
    try {
      const docRef = doc(db, this.socialAccountsCol, account.id);
      await setDoc(docRef, { ...account, updatedAt: new Date().toISOString() });
      await this.logAudit({
        actor: 'Publish OS Security Manager',
        actorRole: 'Social Auth Provider',
        action: account.status === 'CONNECTED' ? 'SOCIAL_ACCOUNT_CONNECTED' : 'SOCIAL_ACCOUNT_UPDATED',
        entity: 'SocialAccount',
        entityId: account.id,
        reason: `Canal ${account.platform} (${account.accountName}) atualizado para status ${account.status}`,
        dataMode: account.status === 'CONNECTED' ? 'REAL' : 'NOT_CONFIGURED'
      });
    } catch (err) {
      console.warn('Firestore saveSocialAccount fallback:', err);
    }
  }

  async updateSocialAccountStatus(accountId: string, status: SocialAccountStatus, error?: string): Promise<void> {
    try {
      const docRef = doc(db, this.socialAccountsCol, accountId);
      await updateDoc(docRef, {
        status,
        error: error || null,
        updatedAt: new Date().toISOString()
      });
    } catch (err) {
      console.warn('Firestore updateSocialAccountStatus fallback:', err);
    }
  }

  // --- PUBLICATION JOBS & QUEUE (GLOW PUBLISH OS) ---
  async getPublicationJobs(): Promise<PublicationJob[]> {
    try {
      const snap = await getDocs(collection(db, this.publicationJobsCol));
      if (!snap.empty) {
        const list: PublicationJob[] = [];
        snap.forEach(d => list.push(d.data() as PublicationJob));
        return list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      }
    } catch (err) {
      console.warn('Firestore getPublicationJobs fallback:', err);
    }
    return [];
  }

  async getPublicationJob(publicationId: string): Promise<PublicationJob | null> {
    try {
      const jobs = await this.getPublicationJobs();
      return jobs.find(j => j.publicationId === publicationId) || null;
    } catch (err) {
      return null;
    }
  }

  async savePublicationJob(job: PublicationJob): Promise<void> {
    try {
      const docRef = doc(db, this.publicationJobsCol, job.publicationId);
      await setDoc(docRef, { ...job, updatedAt: new Date().toISOString() });
      await this.logAudit({
        actor: job.approval?.approvedBy || 'Publish OS Pipeline',
        actorRole: 'Content Distribution Manager',
        action: 'PUBLICATION_CREATED',
        entity: 'PublicationJob',
        entityId: job.publicationId,
        platform: job.platform,
        accountId: job.accountId,
        publicationId: job.publicationId,
        campaignId: job.campaignId,
        creativeId: job.creativeId,
        approvalId: job.approvalId,
        correlationId: job.correlationId,
        previousState: 'DRAFT',
        newState: job.status,
        reason: `Job de publicação criado para plataforma ${job.platform} (Campanha: ${job.campaignId})`,
        dataMode: job.dataMode
      });
    } catch (err) {
      console.warn('Firestore savePublicationJob fallback:', err);
    }
  }

  async updatePublicationJob(publicationId: string, updates: Partial<PublicationJob>): Promise<void> {
    try {
      const docRef = doc(db, this.publicationJobsCol, publicationId);
      await updateDoc(docRef, { ...updates, updatedAt: new Date().toISOString() });

      if (updates.status) {
        let auditAction = `PUBLICATION_${updates.status}`;
        if (updates.status === 'APPROVED') auditAction = 'PUBLICATION_APPROVED';
        if (updates.status === 'SCHEDULED') auditAction = 'PUBLICATION_SCHEDULED';
        if (updates.status === 'PUBLISHING') auditAction = 'PUBLICATION_STARTED';
        if (updates.status === 'PUBLISHED') auditAction = 'PUBLICATION_COMPLETED';
        if (updates.status === 'FAILED') auditAction = 'PUBLICATION_FAILED';
        if (updates.status === 'CANCELLED') auditAction = 'PUBLICATION_CANCELLED';

        await this.logAudit({
          actor: updates.approval?.approvedBy || 'Operator / Human Approval Gate',
          actorRole: 'Social Governance',
          action: auditAction,
          entity: 'PublicationJob',
          entityId: publicationId,
          platform: updates.platform,
          accountId: updates.accountId,
          publicationId: publicationId,
          campaignId: updates.campaignId,
          creativeId: updates.creativeId,
          approvalId: updates.approvalId,
          correlationId: updates.correlationId,
          newState: updates.status,
          reason: updates.error ? `Erro: ${updates.error}` : `Job atualizado para ${updates.status}`,
          dataMode: updates.dataMode || 'NOT_CONFIGURED'
        });
      }
    } catch (err) {
      console.warn('Firestore updatePublicationJob fallback:', err);
    }
  }

  // --- AUDIT TRAIL ---
  async logAudit(audit: Omit<AuditTrailRecord, 'id' | 'timestamp'>): Promise<void> {
    try {
      const auditId = `audit-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
      const docRef = doc(db, this.auditCol, auditId);
      const record: AuditTrailRecord = {
        id: auditId,
        timestamp: new Date().toISOString(),
        version: APP_VERSION,
        buildId: CURRENT_BUILD.buildId,
        ...audit
      };
      await setDoc(docRef, record);
    } catch (err) {
      console.warn('Audit logging note:', err);
    }
  }
}

export const influenceRepository = new FirestoreInfluenceRepository();

