import { ISocialPublisher } from './ISocialPublisher';
import { PLATFORM_SPECS } from './platformSpecs';
import {
  SocialPlatform,
  PublicationJob,
  PlatformValidationReport,
  SocialPublishResult
} from '../../types';
import { adminFetch } from '../../utils/adminAuthFetch';

export class PinterestPublisher implements ISocialPublisher {
  readonly platform: SocialPlatform = 'pinterest';

  get spec() {
    return PLATFORM_SPECS.pinterest;
  }

  isConfigured(): boolean {
    return false;
  }

  getAuthUrl(redirectUri: string, state: string): { url: string; state: string } | null {
    const appId = ''; // Server endpoint generates this
    const scopes = this.spec.requiredScopes.join(',');
    const url = `https://www.pinterest.com/oauth/?client_id=${appId}&redirect_uri=${encodeURIComponent(
      redirectUri
    )}&response_type=code&scope=${encodeURIComponent(scopes)}&state=${encodeURIComponent(state)}`;
    return { url, state };
  }

  validate(job: Partial<PublicationJob>): PlatformValidationReport {
    const errors: string[] = [];
    const warnings: string[] = [];

    const fullCaption = `${job.caption || ''} ${(job.hashtags || []).join(' ')}`.trim();
    const captionLength = fullCaption.length;

    if (!job.assetUrl) {
      errors.push('O URL da imagem ou vídeo vertical é obrigatório para Idea Pins.');
    }

    if (captionLength > this.spec.maxCaptionLength) {
      errors.push(`A descrição do Pin excede o limite máximo de ${this.spec.maxCaptionLength} caracteres.`);
    }

    if ((job.hashtags || []).length > this.spec.maxHashtags) {
      errors.push(`Número de tags excede o limite de ${this.spec.maxHashtags}.`);
    }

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
          platform: 'pinterest',
          campaignId: job.campaignId,
          creativeId: job.creativeId,
          title: job.title || 'K-Beauty Glass Skin Routine',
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
        error: err.message || 'Falha na publicação para o Pinterest.',
        dataMode: 'FAILED'
      };
    }
  }
}
