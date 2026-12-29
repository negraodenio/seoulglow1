import { SocialPlatform, SocialPlatformSpec } from '../../types';

export const PLATFORM_SPECS: Record<SocialPlatform, SocialPlatformSpec> = {
  instagram: {
    platform: 'instagram',
    displayName: 'Instagram Reels',
    icon: 'camera_alt',
    color: '#E1306C',
    aspectRatios: ['9:16', '1:1', '4:5'],
    maxCaptionLength: 2200,
    maxHashtags: 30,
    supportedMedia: ['VIDEO', 'IMAGE', 'CAROUSEL'],
    maxDurationSeconds: 90,
    safeZonePadding: { top: 108, bottom: 220, left: 40, right: 90 },
    requiredScopes: ['instagram_basic', 'instagram_content_publish', 'pages_read_engagement'],
    officialDocUrl: 'https://developers.facebook.com/docs/instagram-platform/instagram-graph-api/content-publishing'
  },
  facebook: {
    platform: 'facebook',
    displayName: 'Facebook Reels & Feed',
    icon: 'public',
    color: '#1877F2',
    aspectRatios: ['9:16', '16:9', '1:1'],
    maxCaptionLength: 2200,
    maxHashtags: 30,
    supportedMedia: ['VIDEO', 'IMAGE', 'CAROUSEL'],
    maxDurationSeconds: 60,
    safeZonePadding: { top: 80, bottom: 180, left: 30, right: 80 },
    requiredScopes: ['pages_show_list', 'pages_read_engagement', 'pages_manage_posts'],
    officialDocUrl: 'https://developers.facebook.com/docs/video-api/guides/reels-publishing'
  },
  tiktok: {
    platform: 'tiktok',
    displayName: 'TikTok',
    icon: 'music_note',
    color: '#00F2FE',
    aspectRatios: ['9:16'],
    maxCaptionLength: 4000,
    maxHashtags: 30,
    supportedMedia: ['VIDEO', 'IMAGE'],
    maxDurationSeconds: 600,
    safeZonePadding: { top: 120, bottom: 260, left: 40, right: 110 },
    requiredScopes: ['video.upload', 'video.publish', 'user.info.basic'],
    officialDocUrl: 'https://developers.tiktok.com/doc/content-posting-api-get-started'
  },
  youtube: {
    platform: 'youtube',
    displayName: 'YouTube Shorts',
    icon: 'smart_display',
    color: '#FF0000',
    aspectRatios: ['9:16', '1:1'],
    maxCaptionLength: 5000, // Description
    maxHashtags: 15,
    supportedMedia: ['VIDEO'],
    maxDurationSeconds: 60,
    safeZonePadding: { top: 90, bottom: 190, left: 30, right: 90 },
    requiredScopes: ['https://www.googleapis.com/auth/youtube.upload', 'https://www.googleapis.com/auth/youtube.readonly'],
    officialDocUrl: 'https://developers.google.com/youtube/v3/guides/uploading_a_video'
  },
  pinterest: {
    platform: 'pinterest',
    displayName: 'Pinterest Idea Pins',
    icon: 'push_pin',
    color: '#E60023',
    aspectRatios: ['9:16', '2:3'],
    maxCaptionLength: 500,
    maxHashtags: 20,
    supportedMedia: ['VIDEO', 'IMAGE', 'CAROUSEL'],
    maxDurationSeconds: 60,
    safeZonePadding: { top: 70, bottom: 140, left: 30, right: 70 },
    requiredScopes: ['boards:read', 'pins:read', 'pins:write'],
    officialDocUrl: 'https://developers.pinterest.com/docs/api/v5/'
  }
};
