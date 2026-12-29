import {
  VideoFormat,
  VideoProviderType,
  VideoJob,
  VideoJobStatus,
  DataMode,
  VideoProviderCapability
} from '../types';
import { influenceRepository } from './influenceRepository';
import { adminFetch } from '../utils/adminAuthFetch';

export interface GenerateVideoRequestParams {
  campaignId?: string;
  creativeId?: string;
  productId?: string;
  productName?: string;
  influencerId?: string;
  opportunityId?: string;
  provider?: VideoProviderType;
  model?: string;
  prompt: string;
  negativePrompt?: string;
  script?: string;
  sourceImageUrl?: string;
  aspectRatio?: VideoFormat;
  resolution?: '720p' | '1080p' | '4k';
  duration?: number;
  dataMode?: DataMode; // 'REAL' or 'DEMO'
}

export interface IVideoGenerationProvider {
  id: VideoProviderType;
  name: string;
  generateVideo(params: GenerateVideoRequestParams): Promise<VideoJob>;
  checkJobStatus(jobId: string): Promise<VideoJob>;
  retryJob(jobId: string): Promise<VideoJob>;
  cancelJob(jobId: string): Promise<VideoJob>;
}

/**
 * Google Gemini Video & Visual Provider Implementation
 * Calls secure backend endpoints (/api/video/*) powered by GEMINI_API_KEY.
 * Generates 9:16 high-resolution creative scenes with Gemini 3.1 Flash Image & Flash Lite.
 */
export class GoogleGeminiVideoProvider implements IVideoGenerationProvider {
  id: VideoProviderType = 'Google';
  name = 'Google Gemini 3.1 Creative & Visual Factory';

  async generateVideo(params: GenerateVideoRequestParams): Promise<VideoJob> {
    const generationId = `gen-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;

    try {
      const response = await adminFetch('/api/video/jobs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          campaignId: params.campaignId,
          creativeId: params.creativeId,
          productId: params.productId,
          influencerId: params.influencerId,
          opportunityId: params.opportunityId,
          provider: 'Google',
          model: params.model || 'gemini-3.1-flash-image',
          prompt: params.prompt,
          negativePrompt: params.negativePrompt,
          inputImage: params.sourceImageUrl,
          aspectRatio: params.aspectRatio || '9:16',
          resolution: params.resolution || '720p',
          duration: params.duration || 5,
          dataMode: params.dataMode || 'REAL',
          generationId
        })
      });

      const data = await response.json();

      if (!response.ok) {
        const failedJob: VideoJob = {
          id: `vjob-err-${Date.now()}`,
          videoId: `vjob-err-${Date.now()}`,
          campaignId: params.campaignId || '',
          creativeId: params.creativeId || '',
          productId: params.productId || '',
          influencerId: params.influencerId || '',
          provider: 'Google',
          model: params.model || 'gemini-3.1-flash-image',
          prompt: params.prompt,
          aspectRatio: params.aspectRatio || '9:16',
          resolution: params.resolution || '720p',
          duration: params.duration || 5,
          status: 'FAILED',
          error: data.message || data.error || 'Falha na comunicação com o Gemini.',
          dataMode: 'ERROR',
          createdAt: new Date().toISOString(),
          generationId
        };
        await influenceRepository.saveVideoJob(failedJob);
        return failedJob;
      }

      const job: VideoJob = data.job;
      await influenceRepository.saveVideoJob(job);
      return job;
    } catch (err: any) {
      const failedJob: VideoJob = {
        id: `vjob-err-${Date.now()}`,
        videoId: `vjob-err-${Date.now()}`,
        campaignId: params.campaignId || '',
        creativeId: params.creativeId || '',
        productId: params.productId || '',
        influencerId: params.influencerId || '',
        provider: 'Google',
        model: params.model || 'gemini-3.1-flash-image',
        prompt: params.prompt,
        aspectRatio: params.aspectRatio || '9:16',
        resolution: params.resolution || '720p',
        duration: params.duration || 5,
        status: 'FAILED',
        error: err.message || 'Erro de rede com o serviço Gemini.',
        dataMode: 'ERROR',
        createdAt: new Date().toISOString(),
        generationId
      };
      await influenceRepository.saveVideoJob(failedJob);
      return failedJob;
    }
  }

  async checkJobStatus(jobId: string): Promise<VideoJob> {
    try {
      const response = await adminFetch(`/api/video/jobs/${jobId}`);
      if (response.ok) {
        const data = await response.json();
        if (data.job) {
          await influenceRepository.updateVideoJob(jobId, data.job);
          return data.job;
        }
      }
    } catch (err) {
      console.warn('Error querying Gemini job status:', err);
    }

    const persisted = await influenceRepository.getVideoJob(jobId);
    if (persisted) return persisted;

    throw new Error(`Gemini job ${jobId} not found.`);
  }

  async retryJob(jobId: string): Promise<VideoJob> {
    const response = await adminFetch(`/api/video/jobs/${jobId}/retry`, { method: 'POST' });
    const data = await response.json();
    if (!response.ok) throw new Error(data.message || 'Falha ao reiniciar');
    await influenceRepository.saveVideoJob(data.job);
    return data.job;
  }

  async cancelJob(jobId: string): Promise<VideoJob> {
    const response = await adminFetch(`/api/video/jobs/${jobId}/cancel`, { method: 'POST' });
    const data = await response.json();
    if (!response.ok) throw new Error(data.message || 'Falha ao cancelar');
    await influenceRepository.updateVideoJob(jobId, { status: 'CANCELLED' });
    return data.job;
  }
}

/**
 * SiliconFlow Video Provider Implementation
 * Calls secure backend endpoints (/api/video/*) where SILICONFLOW_API_KEY is held.
 * Browser never touches or stores the API key.
 */
export class SiliconFlowVideoProvider implements IVideoGenerationProvider {
  id: VideoProviderType = 'SiliconFlow';
  name = 'SiliconFlow Video Engine';

  async generateVideo(params: GenerateVideoRequestParams): Promise<VideoJob> {
    const generationId = `gen-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;

    try {
      const response = await adminFetch('/api/video/jobs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          campaignId: params.campaignId,
          creativeId: params.creativeId,
          productId: params.productId,
          influencerId: params.influencerId,
          opportunityId: params.opportunityId,
          provider: 'SiliconFlow',
          model: params.model || 'Wan-AI/Wan2.1-T2V-14B',
          prompt: params.prompt,
          negativePrompt: params.negativePrompt,
          inputImage: params.sourceImageUrl,
          aspectRatio: params.aspectRatio || '9:16',
          resolution: params.resolution || '720p',
          duration: params.duration || 5,
          dataMode: params.dataMode || 'REAL',
          generationId
        })
      });

      const data = await response.json();

      if (!response.ok) {
        const failedJob: VideoJob = {
          id: `vjob-err-${Date.now()}`,
          videoId: `vjob-err-${Date.now()}`,
          campaignId: params.campaignId || '',
          creativeId: params.creativeId || '',
          productId: params.productId || '',
          influencerId: params.influencerId || '',
          provider: 'SiliconFlow',
          model: params.model || 'Wan-AI/Wan2.1-T2V-14B',
          prompt: params.prompt,
          aspectRatio: params.aspectRatio || '9:16',
          resolution: params.resolution || '720p',
          duration: params.duration || 5,
          status: 'FAILED',
          error: data.message || data.error || 'Falha na comunicação com o backend de vídeo.',
          dataMode: 'ERROR',
          createdAt: new Date().toISOString(),
          generationId
        };
        // Persist failure to Firestore
        await influenceRepository.saveVideoJob(failedJob);
        return failedJob;
      }

      const job: VideoJob = data.job;
      // Persist active job to Firestore
      await influenceRepository.saveVideoJob(job);
      return job;
    } catch (err: any) {
      const failedJob: VideoJob = {
        id: `vjob-err-${Date.now()}`,
        videoId: `vjob-err-${Date.now()}`,
        campaignId: params.campaignId || '',
        creativeId: params.creativeId || '',
        productId: params.productId || '',
        influencerId: params.influencerId || '',
        provider: 'SiliconFlow',
        model: params.model || 'Wan-AI/Wan2.1-T2V-14B',
        prompt: params.prompt,
        aspectRatio: params.aspectRatio || '9:16',
        resolution: params.resolution || '720p',
        duration: params.duration || 5,
        status: 'FAILED',
        error: err.message || 'Erro de rede ao submeter renderização de vídeo.',
        dataMode: 'ERROR',
        createdAt: new Date().toISOString(),
        generationId
      };
      await influenceRepository.saveVideoJob(failedJob);
      return failedJob;
    }
  }

  async checkJobStatus(jobId: string): Promise<VideoJob> {
    try {
      const response = await adminFetch(`/api/video/jobs/${jobId}`);
      if (response.ok) {
        const data = await response.json();
        if (data.job) {
          // Update Firestore state
          await influenceRepository.updateVideoJob(jobId, data.job);
          return data.job;
        }
      }
    } catch (err) {
      console.warn('Error querying server job status:', err);
    }

    // Fallback to Firestore if backend is restarting
    const persisted = await influenceRepository.getVideoJob(jobId);
    if (persisted) return persisted;

    throw new Error(`Video job ${jobId} not found.`);
  }

  async retryJob(jobId: string): Promise<VideoJob> {
    const response = await adminFetch(`/api/video/jobs/${jobId}/retry`, { method: 'POST' });
    const data = await response.json();
    if (!response.ok) throw new Error(data.message || 'Falha ao reiniciar renderização');
    await influenceRepository.saveVideoJob(data.job);
    return data.job;
  }

  async cancelJob(jobId: string): Promise<VideoJob> {
    const response = await adminFetch(`/api/video/jobs/${jobId}/cancel`, { method: 'POST' });
    const data = await response.json();
    if (!response.ok) throw new Error(data.message || 'Falha ao cancelar renderização');
    await influenceRepository.updateVideoJob(jobId, { status: 'CANCELLED' });
    return data.job;
  }
}

/**
 * Demo Video Provider Implementation
 * Delivers curated high-aesthetic K-Beauty vertical video assets for UI validation,
 * clearly labeled with dataMode: 'DEMO'.
 */
export class DemoVideoProvider implements IVideoGenerationProvider {
  id: VideoProviderType = 'Mock';
  name = 'Seoul Glow Studio (Demo Pipeline)';

  async generateVideo(params: GenerateVideoRequestParams): Promise<VideoJob> {
    const jobId = `vjob-demo-${Date.now()}`;
    const generationId = `gen-demo-${Date.now()}`;

    const job: VideoJob = {
      id: jobId,
      videoId: jobId,
      campaignId: params.campaignId || '',
      creativeId: params.creativeId || '',
      productId: params.productId || '',
      influencerId: params.influencerId || '',
      opportunityId: params.opportunityId,
      provider: 'SiliconFlow',
      model: params.model || 'Wan-AI/Wan2.1-T2V-14B',
      prompt: params.prompt,
      aspectRatio: params.aspectRatio || '9:16',
      resolution: params.resolution || '720p',
      duration: params.duration || 5,
      requestId: `demo-req-${Date.now()}`,
      status: 'PROCESSING',
      progress: 35,
      createdAt: new Date().toISOString(),
      startedAt: new Date().toISOString(),
      dataMode: 'DEMO',
      generationId,
      estimatedCost: '0.00'
    };

    await influenceRepository.saveVideoJob(job);
    return job;
  }

  async checkJobStatus(jobId: string): Promise<VideoJob> {
    const persisted = await influenceRepository.getVideoJob(jobId);
    if (!persisted) throw new Error(`Job ${jobId} not found`);

    if (persisted.status === 'PROCESSING') {
      const updated: VideoJob = {
        ...persisted,
        status: 'COMPLETED',
        progress: 100,
        completedAt: new Date().toISOString(),
        assetUrl: persisted.aspectRatio === '9:16'
          ? 'https://assets.mixkit.co/videos/preview/mixkit-skincare-product-in-a-luxury-bottle-41552-large.mp4'
          : 'https://assets.mixkit.co/videos/preview/mixkit-hands-applying-cosmetic-cream-on-the-face-41553-large.mp4',
        thumbnailUrl: 'https://images.unsplash.com/photo-1608248597359-2fb53bf1cb10?auto=format&fit=crop&w=600&q=80'
      };
      await influenceRepository.saveVideoJob(updated);
      return updated;
    }

    return persisted;
  }

  async retryJob(jobId: string): Promise<VideoJob> {
    return this.generateVideo({ prompt: 'Demo Retry' });
  }

  async cancelJob(jobId: string): Promise<VideoJob> {
    const persisted = await influenceRepository.getVideoJob(jobId);
    if (persisted) {
      const updated = { ...persisted, status: 'CANCELLED' as VideoJobStatus };
      await influenceRepository.saveVideoJob(updated);
      return updated;
    }
    throw new Error(`Job ${jobId} not found`);
  }
}

/**
 * Provider-Agnostic Video Service Registry & Orchestrator
 */
class VideoServiceOrchestrator {
  private providers: Map<VideoProviderType, IVideoGenerationProvider> = new Map();
  private defaultProvider: VideoProviderType = 'SiliconFlow';

  constructor() {
    this.registerProvider(new GoogleGeminiVideoProvider());
    this.registerProvider(new SiliconFlowVideoProvider());
    this.registerProvider(new DemoVideoProvider());
  }

  registerProvider(provider: IVideoGenerationProvider) {
    this.providers.set(provider.id, provider);
  }

  getProvider(type?: VideoProviderType): IVideoGenerationProvider {
    const provider = this.providers.get(type || this.defaultProvider);
    if (!provider) {
      return this.providers.get('Google') || this.providers.get('SiliconFlow')!;
    }
    return provider;
  }

  /**
   * Inquiry available provider configurations from server
   */
  async getProviderCapabilities(): Promise<VideoProviderCapability[]> {
    try {
      const res = await adminFetch('/api/video/providers');
      if (res.ok) {
        const data = await res.json();
        return data.providers;
      }
    } catch (err) {
      console.warn('Failed to fetch provider capabilities from backend:', err);
    }
    return [
      {
        id: 'SiliconFlow',
        name: 'SiliconFlow Video Engine (Kling / Wan2.1)',
        configured: false,
        status: 'NOT_CONFIGURED',
        supportedModes: ['REAL', 'DEMO'],
        defaultModel: 'Wan-AI/Wan2.1-T2V-14B',
        models: [
          { id: 'Wan-AI/Wan2.1-T2V-14B', name: 'Wan2.1 Text-to-Video 14B', type: 'TEXT_TO_VIDEO' },
          { id: 'Wan-AI/Wan2.1-I2V-14B-720P', name: 'Wan2.1 Image-to-Video 14B 720P', type: 'IMAGE_TO_VIDEO' },
          { id: 'Lightricks/LTX-Video', name: 'LTX-Video High Dynamics (9:16)', type: 'TEXT_TO_VIDEO' },
          { id: 'Kling/Kling-v1', name: 'Kling v1.5 Cinematic (Vertical)', type: 'TEXT_TO_VIDEO' }
        ],
        aspectRatios: ['9:16', '16:9', '1:1'],
        resolutions: ['720p', '1080p']
      }
    ];
  }

  /**
   * Main generation request entry point
   */
  async requestVideoGeneration(params: GenerateVideoRequestParams): Promise<VideoJob> {
    const provider = this.getProvider(params.provider);
    return provider.generateVideo(params);
  }

  /**
   * Poll status of an active video job
   */
  async checkJobStatus(jobId: string, providerType?: VideoProviderType): Promise<VideoJob> {
    const provider = this.getProvider(providerType);
    return provider.checkJobStatus(jobId);
  }

  /**
   * Retry a failed video job
   */
  async retryJob(jobId: string, providerType?: VideoProviderType): Promise<VideoJob> {
    const provider = this.getProvider(providerType);
    return provider.retryJob(jobId);
  }

  /**
   * Cancel an in-progress video job
   */
  async cancelJob(jobId: string, providerType?: VideoProviderType): Promise<VideoJob> {
    const provider = this.getProvider(providerType);
    return provider.cancelJob(jobId);
  }

  /**
   * Fetch all video generation jobs (from Firestore and server)
   */
  async getAllJobs(): Promise<VideoJob[]> {
    return influenceRepository.getVideoJobs();
  }
}

export const videoService = new VideoServiceOrchestrator();
