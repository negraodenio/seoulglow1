/**
 * SEOUL GLOW — BRAND DESIGN SYSTEM TOKENS
 * AI-powered K-Beauty Discovery, Sourcing & Commerce Intelligence
 */

export const BRAND_SYSTEM = {
  name: 'Seoul Glow',
  tagline: 'K-Beauty, before it becomes mainstream.',
  b2bTagline: 'AI-Powered Sourcing & Commerce Intelligence Matrix',

  // 1. Color System
  colors: {
    primary: {
      gold: '#D4AF37', // Imperial Seoul Gold
      goldLight: '#F3E5AB', // Hanji Gold Tint
      goldDark: '#997000', // Deep Bronze Accent
      obsidian: '#0A0A0A', // Core Dark Surface
      smokeDark: '#121212', // Elevation 1
      charcoal: '#18181B', // Elevation 2
    },
    secondary: {
      celadon: '#7BA893', // Korean Celadon Glaze (Purity & Skincare)
      roseGlow: '#E8B4B8', // Morning Glow Accent (subtle, non-cliché)
      hanjiIvory: '#F9F9FB', // Light Mode Pure Base
      slateMuted: '#71717A', // Secondary Typography
    },
    semantic: {
      success: '#10B981', // Emerald Verified
      warning: '#F59E0B', // Amber Alert / Attention Required
      error: '#EF4444', // Crimson Alert / Blocked
      info: '#3B82F6', // Cobalt EU / Logistics
    },
    dataIntegrity: {
      REAL: { bg: '#064e3b', text: '#34d399', border: '#059669', label: 'Real Ground Truth' },
      VERIFIED: { bg: '#1e3a8a', text: '#60a5fa', border: '#2563eb', label: 'EU Verified / CPNP' },
      PARTIALLY_VERIFIED: { bg: '#451a03', text: '#fbbf24', border: '#d97706', label: 'Partially Verified' },
      DEMO: { bg: '#3b0764', text: '#c084fc', border: '#7c3aed', label: 'Synthetic Demo' },
      SIMULATED: { bg: '#500724', text: '#f472b6', border: '#db2777', label: 'Algorithmic Simulation' },
      UNKNOWN: { bg: '#27272a', text: '#a1a1aa', border: '#52525b', label: 'Insufficient Data' },
    }
  },

  // 2. Typography Pairings
  typography: {
    display: "'Playfair Display', Georgia, serif", // Editorial & Luxury Brand
    body: "'Geist', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif", // High-density UI & Financials
    mono: "'Geist Mono', monospace", // SKUs, Pricing & Audit Hashes
  },

  // 3. Spacing & Elevation
  elevation: {
    panel: 'bg-zinc-900/90 border border-white/10 shadow-2xl backdrop-blur-xl',
    card: 'bg-zinc-900/60 border border-white/10 hover:border-[#d4af37]/40 transition-all shadow-md',
    goldGlow: 'shadow-[0_0_20px_rgba(212,175,55,0.18)]',
  }
};
