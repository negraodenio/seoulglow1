import {
  SocialPlatform,
  PublicationJob,
  PlatformValidationReport,
  SocialPublishResult,
  SocialPlatformSpec
} from '../../types';

export interface ISocialPublisher {
  readonly platform: SocialPlatform;
  readonly spec: SocialPlatformSpec;

  isConfigured(): boolean;
  getAuthUrl(redirectUri: string, state: string): { url: string; state: string } | null;
  validate(job: Partial<PublicationJob>): PlatformValidationReport;
  publish(job: PublicationJob, credentials?: Record<string, string>): Promise<SocialPublishResult>;
  fetchAnalytics?(platformPostId: string, credentials?: Record<string, string>): Promise<Record<string, number> | null>;
}
