import { ISocialPublisher } from './ISocialPublisher';
import { MetaPublisher } from './MetaPublisher';
import { TikTokPublisher } from './TikTokPublisher';
import { YouTubePublisher } from './YouTubePublisher';
import { PinterestPublisher } from './PinterestPublisher';
import { PLATFORM_SPECS } from './platformSpecs';
import {
  SocialPlatform,
  PublicationJob,
  PlatformValidationReport,
  SocialPublishResult,
  SocialAccount
} from '../../types';
import { adminFetch } from '../../utils/adminAuthFetch';

class SocialPublisherRegistryService {
  private publishers: Map<SocialPlatform, ISocialPublisher> = new Map();

  constructor() {
    this.publishers.set('instagram', new MetaPublisher('instagram'));
    this.publishers.set('facebook', new MetaPublisher('facebook'));
    this.publishers.set('tiktok', new TikTokPublisher());
    this.publishers.set('youtube', new YouTubePublisher());
    this.publishers.set('pinterest', new PinterestPublisher());
  }

  getPublisher(platform: SocialPlatform): ISocialPublisher {
    const publisher = this.publishers.get(platform);
    if (!publisher) {
      throw new Error(`Plataforma não suportada: ${platform}`);
    }
    return publisher;
  }

  getSpec(platform: SocialPlatform) {
    return PLATFORM_SPECS[platform];
  }

  getAllSpecs() {
    return Object.values(PLATFORM_SPECS);
  }

  validate(platform: SocialPlatform, job: Partial<PublicationJob>): PlatformValidationReport {
    const publisher = this.getPublisher(platform);
    return publisher.validate(job);
  }

  /**
   * Fetches real account statuses from server API /api/publish/accounts
   */
  async fetchAccountStatuses(): Promise<SocialAccount[]> {
    try {
      const response = await adminFetch('/api/publish/accounts');
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: Falha ao obter contas de redes sociais.`);
      }
      const data = await response.json();
      return data.accounts || [];
    } catch (err) {
      console.warn('Erro ao consultar /api/publish/accounts:', err);
      return [];
    }
  }

  /**
   * Requests real OAuth URL from server API
   */
  async getOAuthUrl(platform: SocialPlatform, redirectUri: string): Promise<{ url: string; state: string; configured: boolean; message?: string }> {
    const response = await adminFetch(`/api/publish/oauth/url?platform=${platform}&redirectUri=${encodeURIComponent(redirectUri)}`);
    return await response.json();
  }

  /**
   * Exchanges OAuth authorization code with server
   */
  async handleOAuthCallback(platform: SocialPlatform | 'meta', code: string, redirectUri: string): Promise<any> {
    const response = await adminFetch('/api/publish/oauth/callback', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ platform, code, redirectUri })
    });
    return await response.json();
  }

  /**
   * Validates Meta connection health via server API
   */
  async validateMeta(): Promise<any> {
    const response = await adminFetch('/api/publish/meta/validate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' }
    });
    return await response.json();
  }

  /**
   * Disconnects Meta account and removes tokens from server vault
   */
  async disconnectMeta(): Promise<any> {
    const response = await adminFetch('/api/publish/meta/disconnect', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' }
    });
    return await response.json();
  }

  /**
   * Dispatches publication to real server execution endpoint
   */
  async publish(job: PublicationJob): Promise<SocialPublishResult> {
    const publisher = this.getPublisher(job.platform);
    return await publisher.publish(job);
  }
}

export const socialPublisherRegistry = new SocialPublisherRegistryService();
