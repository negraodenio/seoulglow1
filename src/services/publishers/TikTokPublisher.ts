import { ISocialPublisher } from './ISocialPublisher';
import { PLATFORM_SPECS } from './platformSpecs';
import {
  SocialPlatform,
  PublicationJob,
  PlatformValidationReport,
  SocialPublishResult
} from '../../types';
import { adminFetch } from '../../utils/adminAuthFetch';

export class TikTokPublisher implements ISocialPublisher {
  readonly platform: SocialPlatform = 'tiktok';

  get spec() {
    return PLATFORM_SPECS.tiktok;
  }

  isConfigured(): boolean {
    return false;
  }

  getAuthUrl(redirectUri: string, state: string): { url: string; state: string } | null {
    const clientKey = ''; // Fetched dynamically from server API
    const scopes = this.spec.requiredScopes.join(',');
    const url = `https://www.tiktok.com/v2/auth/authorize/?client_key=${clientKey}&scope=${encodeURIComponent(
      scopes
    )}&response_type=code&redirect_uri=${encodeURIComponent(redirectUri)}&state=${encodeURIComponent(state)}`;
    return { url, state };
  }

  validate(job: Partial<PublicationJob>): PlatformValidationReport {
    const errors: string[] = [];
    const warnings: string[] = [];

    const fullCaption = `${job.caption || ''} ${(job.hashtags || []).join(' ')}`.trim();
    const captionLength = fullCaption.length;

    if (!job.assetUrl) {
      errors.push('O URL do asset multimédia é obrigatório.');
    }

    if (captionLength > this.spec.maxCaptionLength) {
      errors.push(`A legenda excede o limite máximo de ${this.spec.maxCaptionLength} caracteres.`);
    }

    if ((job.hashtags || []).length > this.spec.maxHashtags) {
      errors.push(`Número de hashtags excede o limite de ${this.spec.maxHashtags}.`);
    }

    warnings.push('Respeite as margens de safe-zone do TikTok (120px topo, 260px fundo) para não tapar legendas e áudio.');

    const euCompliancePassed = !fullCaption.toLowerCase().includes('cura rugas') &&
      !fullCaption.toLowerCase().includes('elimina manchas em 24h') &&
      !fullCaption.toLowerCase().includes('100% garantido');

    if (!euCompliancePassed) {
      errors.push('Alegação cosmética não conforme com o Regulamento (CE) nº 1223/2009.');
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
    try {
      const response = await adminFetch('/api/publish/execute', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          publicationId: job.publicationId,
          platform: 'tiktok',
          campaignId: job.campaignId,
          creativeId: job.creativeId,
          caption: job.caption,
          hashtags: job.hashtags,
          assetUrl: job.assetUrl,
          mediaType: job.mediaType
        })
      });

      return await response.json();
    } catch (err: any) {
      return {
        success: false,
        error: err.message || 'Falha na publicação para o TikTok.',
        dataMode: 'FAILED'
      };
    }
  }
}
