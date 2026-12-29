/**
 * SEOUL GLOW — Build Identity Generator
 * Runs at build time to produce immutable build fingerprints and release manifests.
 */
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { execSync } = require('child_process');

const APP_VERSION = 'v4.4.0';
const DESIGN_VERSION = '2026.08.20';
const SCHEMA_VERSION = '3.0.0';

function getGitCommit() {
  try {
    const stdout = execSync('git rev-parse --short HEAD', { stdio: ['pipe', 'pipe', 'ignore'], timeout: 2000 });
    const sha = stdout.toString().trim();
    if (sha && sha.length >= 4) {
      return { sha, gitAvailable: true };
    }
  } catch (e) {
    // Git is not initialized or not available
  }
  return { sha: null, gitAvailable: false };
}

function generateDeterministicFingerprint() {
  const hash = crypto.createHash('sha256');
  try {
    if (fs.existsSync(path.join(__dirname, '../package.json'))) {
      hash.update(fs.readFileSync(path.join(__dirname, '../package.json')));
    }
    if (fs.existsSync(path.join(__dirname, '../firestore.rules'))) {
      hash.update(fs.readFileSync(path.join(__dirname, '../firestore.rules')));
    }
  } catch (e) {
    hash.update('seoul-glow-fallback');
  }
  return hash.digest('hex').substring(0, 7);
}

function main() {
  const { sha, gitAvailable } = getGitCommit();
  const fingerprint = sha || generateDeterministicFingerprint();
  const now = new Date();
  
  // Format: YYYY.MM.DD-HHmm-<fingerprint>
  const pad = (n) => String(n).padStart(2, '0');
  const datePrefix = `${now.getFullYear()}.${pad(now.getMonth() + 1)}.${pad(now.getDate())}-${pad(now.getHours())}${pad(now.getMinutes())}`;
  const buildId = `${datePrefix}-${fingerprint}`;
  const isoDate = now.toISOString();

  const env = process.env.NODE_ENV === 'production' ? 'production' : (process.env.AIS_ENV || 'production');
  const channel = env === 'development' ? 'DEV' : (env === 'preview' ? 'PREVIEW' : 'PRODUCTION');

  const releaseManifest = {
    application: 'SEOUL GLOW',
    product: 'Glow Influence OS',
    version: APP_VERSION,
    buildId: buildId,
    buildDate: isoDate,
    environment: env,
    releaseChannel: channel,
    commitSha: sha || fingerprint,
    gitAvailable: gitAvailable,
    designVersion: DESIGN_VERSION,
    schemaVersion: SCHEMA_VERSION
  };

  // Write release.json
  const releasePath = path.join(__dirname, '../release.json');
  fs.writeFileSync(releasePath, JSON.stringify(releaseManifest, null, 2) + '\n');
  console.log(`[Version System] Generated release.json -> ${APP_VERSION} (Build ${buildId})`);

  // Write src/config/version.ts
  const versionTsPath = path.join(__dirname, '../src/config/version.ts');
  const versionTsContent = `/**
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

export const APP_VERSION = '${APP_VERSION}';
export const DESIGN_VERSION = '${DESIGN_VERSION}';
export const SCHEMA_VERSION = '${SCHEMA_VERSION}';

export const CURRENT_BUILD: VersionInfo = ${JSON.stringify(releaseManifest, null, 2)};

export function getClientVersionInfo(): VersionInfo {
  const metaEnv = (import.meta as any).env;
  const isProd = Boolean(metaEnv?.PROD || metaEnv?.MODE === 'production');
  return {
    ...CURRENT_BUILD,
    environment: isProd ? 'production' : 'development',
    releaseChannel: isProd ? 'PRODUCTION' : 'DEV',
  };
}
`;
  fs.writeFileSync(versionTsPath, versionTsContent);
  console.log(`[Version System] Synchronized src/config/version.ts -> ${APP_VERSION}`);
}

main();
