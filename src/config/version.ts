/**
 * SEOUL GLOW — GLOW INFLUENCE OS
 * Single Source of Truth for Application Version & Build Identity
 * Generated automatically at build time.
 */

export interface VersionInfo {
  application: string;
  product: string;
  version: string;
  buildId: string;
  buildDate: string;
  environment: 'development' | 'preview' | 'production';
  releaseChannel: 'DEV' | 'PREVIEW' | 'PRODUCTION';
  commitSha: string | null;
  gitAvailable: boolean;
  designVersion: string;
  schemaVersion: string;
}

export const APP_VERSION = 'v4.4.0';
export const DESIGN_VERSION = '2026.08.20';
export const SCHEMA_VERSION = '3.0.0';

export const CURRENT_BUILD: VersionInfo = {
  "application": "SEOUL GLOW",
  "product": "Glow Influence OS",
  "version": "v4.4.0",
  "buildId": "2026.08.20-1622-046530e",
  "buildDate": "2026-08-20T16:22:25.908Z",
  "environment": "production",
  "releaseChannel": "PRODUCTION",
  "commitSha": "046530e",
  "gitAvailable": false,
  "designVersion": "2026.08.20",
  "schemaVersion": "3.0.0"
};

export function getClientVersionInfo(): VersionInfo {
  const metaEnv = (import.meta as any).env;
  const isProd = Boolean(metaEnv?.PROD || metaEnv?.MODE === 'production');
  return {
    ...CURRENT_BUILD,
    environment: isProd ? 'production' : 'development',
    releaseChannel: isProd ? 'PRODUCTION' : 'DEV',
  };
}
