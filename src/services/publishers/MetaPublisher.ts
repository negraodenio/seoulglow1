import { ISocialPublisher } from './ISocialPublisher';
import { PLATFORM_SPECS } from './platformSpecs';
import {
  SocialPlatform,
  PublicationJob,
  PlatformValidationReport,
  SocialPublishResult
} from '../../types';
import { adminFetch } from '../../utils/adminAuthFetch';

export class MetaPublisher implements ISocialPublisher {
  readonly platform: SocialPlatform;
  readonly isInstagram: boolean;

  constructor(target: 'instagram' | 'facebook' = 'instagram') {
    this.platform = target;
    this.isInstagram = target === 'instagram';
  }

  get spec() {
    return PLATFORM_SPECS[this.platform];
  }

  isConfigured(): boolean {
    // Client-side detection returns false by default; real status queried from /api/publish/accounts
    return false;
  }

  getAuthUrl(redirectUri: string, state: string): { url: string; state: string } | null {
    const appId = ''; // Fetched dynamically from server API /api/publish/oauth/url
    const scopes = this.spec.requiredScopes.join(',');
    const url = `https://www.facebook.com/v20.0/dialog/oauth?client_id=${appId}&redirect_uri=${encodeURIComponent(
      redirectUri
    )}&state=${encodeURIComponent(state)}&scope=${encodeURIComponent(scopes)}&response_type=code`;
    return { url, state };
  }

  validate(job: Partial<PublicationJob>): PlatformValidationReport {
    const errors: string[] = [];
    const warnings: string[] = [];

    const fullCaption = `${job.caption || ''} ${(job.hashtags || []).join(' ')}`.trim();
    const captionLength = fullCaption.length;

    if (!job.assetUrl) {
      errors.push('O URL do asset multimédia (vídeo/imagem) é obrigatório.');
    }

    if (captionLength > this.spec.maxCaptionLength) {
      errors.push(`A legenda excede o limite máximo de ${this.spec.maxCaptionLength} caracteres (${captionLength}).`);
    }

    if ((job.hashtags || []).length > this.spec.maxHashtags) {
      errors.push(`Número de hashtags excede o limite de ${this.spec.maxHashtags} permitidas.`);
    }

    if (this.isInstagram && job.mediaType === 'VIDEO') {
      // Reels requirement
      warnings.push('Para Instagram Reels, certifique-se de que o vídeo possui áudio e proporção 9:16 vertical.');
    }

    const euCompliancePassed = !fullCaption.toLowerCase().includes('cura rugas') &&
      !fullCaption.toLowerCase().includes('elimina manchas em 24h') &&
      !fullCaption.toLowerCase().includes('100% garantido');

    if (!euCompliancePassed) {
      errors.push('Alegação de eficácia não conforme com o Regulamento (CE) nº 1223/2009 da UE.');
    }

    return {
      isValid: errors.length === 0,
      errors,
      warnings,
      aspectRatio: '9:16',
      captionLength,
      maxCaptionLength: this.spec.maxCaptionLength,
      durationSeconds: 15,
      safeZoneCompliant: true,
      euCompliancePassed
    };
  }

  async publish(job: PublicationJob, _credentials?: Record<string, string>): Promise<SocialPublishResult> {
    // Real publication is strictly executed server-side via /api/publish/execute
    try {
      const response = await adminFetch('/api/publish/execute', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          publicationId: job.publicationId,
          platform: this.platform,
          campaignId: job.campaignId,
          creativeId: job.creativeId,
          caption: job.caption,
          hashtags: job.hashtags,
          assetUrl: job.assetUrl,
          mediaType: job.mediaType
        })
      });

      const data = await response.json();
      return data;
    } catch (err: any) {
      return {
        success: false,
        error: err.message || 'Falha na comunicação com o servidor de publicação.',
        dataMode: 'FAILED'
      };
    }
  }
}
