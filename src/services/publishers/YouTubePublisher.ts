import { ISocialPublisher } from './ISocialPublisher';
import { PLATFORM_SPECS } from './platformSpecs';
import {
  SocialPlatform,
  PublicationJob,
  PlatformValidationReport,
  SocialPublishResult
} from '../../types';
import { adminFetch } from '../../utils/adminAuthFetch';

export class YouTubePublisher implements ISocialPublisher {
  readonly platform: SocialPlatform = 'youtube';

  get spec() {
    return PLATFORM_SPECS.youtube;
  }

  isConfigured(): boolean {
    return false;
  }

  getAuthUrl(redirectUri: string, state: string): { url: string; state: string } | null {
    const clientId = ''; // Server endpoint generates this
    const scopes = this.spec.requiredScopes.join(' ');
    const url = `https://accounts.google.com/o/oauth2/v2/auth?client_id=${clientId}&redirect_uri=${encodeURIComponent(
      redirectUri
    )}&response_type=code&scope=${encodeURIComponent(scopes)}&access_type=offline&state=${encodeURIComponent(state)}`;
    return { url, state };
  }

  validate(job: Partial<PublicationJob>): PlatformValidationReport {
    const errors: string[] = [];
    const warnings: string[] = [];

    const fullCaption = `${job.caption || ''} ${(job.hashtags || []).join(' ')}`.trim();
    const captionLength = fullCaption.length;

    if (!job.assetUrl) {
      errors.push('O asset de vídeo vertical é obrigatório para YouTube Shorts.');
    }

    if (job.mediaType !== 'VIDEO') {
      errors.push('O YouTube Shorts aceita exclusivamente vídeos verticais (9:16).');
    }

    if (!job.title) {
      warnings.push('Adicione um título apelativo com a tag #Shorts para maximizar a indexação.');
    }

    if (captionLength > this.spec.maxCaptionLength) {
      errors.push(`A descrição do vídeo excede o limite de ${this.spec.maxCaptionLength} caracteres.`);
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
          platform: 'youtube',
          campaignId: job.campaignId,
          creativeId: job.creativeId,
          title: job.title || 'Seoul Glow K-Beauty Routine #Shorts',
          caption: job.caption,
          hashtags: [...(job.hashtags || []), '#Shorts'],
          assetUrl: job.assetUrl,
          mediaType: 'VIDEO'
        })
      });

      return await response.json();
    } catch (err: any) {
      return {
        success: false,
        error: err.message || 'Falha na publicação para o YouTube Shorts.',
        dataMode: 'FAILED'
      };
    }
  }
}
