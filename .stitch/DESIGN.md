# SEOUL GLOW — GLOW INFLUENCE OS
## EXECUTIVE CLARITY SUITE — CONSOLIDATED UX/UI MASTER BLUEPRINT & IMPLEMENTATION SPECIFICATION

**Phase:** IMPLEMENTATION PREPARATION (Zero production code modified)  
**Approved Architecture:** Executive Clarity Suite  
**Brand Signature:** *From Trend to Revenue* | Imperial Gold (`#d4af37`), Hanji Ivory (`#faf8f5`), Obsidian (`#0a0a0a`), Celadon (`#70a08b`), Dancheong Crimson (`#e05252`).

---

## 1. THE CONSOLIDATED UX PHILOSOPHY & OPERATING PRINCIPLE

SEOUL GLOW is consolidated into a single, cohesive **Operating System** where every screen reflects a uniform 3-level progressive disclosure standard:

$$\mathbf{LEVEL\ 1:\ DECISION\ \&\ ACTION} \longrightarrow \mathbf{LEVEL\ 2:\ EVIDENCE\ \&\ PROOF} \longrightarrow \mathbf{LEVEL\ 3:\ TECHNICAL\ TELEMETRY}$$

### The Universal Screen Contract
Every primary screen in the suite answers three questions within 5 seconds:
1. **WHAT?** (The core finding, creative artifact, or creator match)
2. **WHY?** (Validated margin, consumer velocity, or audience fit)
3. **WHAT NEXT?** (Single, unmistakable primary gold CTA)

```
╔═══════════════════════════════════════════════════════════════════════════════════════╗
║                                 GLOW INFLUENCE OS                                     ║
║  DISCOVER ──► VALIDATE ──► CREATE ──► INFLUENCE ──► PUBLISH ──► SELL ──► LEARN        ║
╚═══════════════════════════════════════════════════════════════════════════════════════╝
```

---

## 2. GLOBAL DESIGN TOKEN SPECIFICATION

```css
/* Typography */
--font-display: 'Playfair Display', Georgia, serif;
--font-body: 'Geist', -apple-system, BlinkMacSystemFont, sans-serif;
--font-mono: 'Geist Mono', monospace;

/* Color System */
--color-obsidian-base: #0a0a0a;        /* 0% Lightness canvas */
--color-obsidian-card: #121212;        /* Surface Level 1 */
--color-obsidian-elevated: #181818;    /* Surface Level 2 (Hover/Active) */
--color-obsidian-border: rgba(255, 255, 255, 0.08);
--color-obsidian-gold-border: rgba(212, 175, 55, 0.30);

--color-imperial-gold: #d4af37;        /* Primary CTA & Brand Accent */
--color-imperial-gold-hover: #c5a028;
--color-imperial-gold-dark: #8c7324;
--color-hanji-ivory: #faf8f5;          /* High-contrast text & luxury retail */
--color-celadon-jade: #70a08b;         /* Verified signals, positive ROI */
--color-dancheong-crimson: #e05252;     /* Blockers, high-risk claims */

/* Spatial Grid & Rhythm */
--radius-card: 16px;
--radius-badge: 8px;
--radius-pill: 9999px;
--container-padding: 24px;             /* Desktop: 24px, Mobile: 16px */
--touch-target-min: 48px;
```

---

## 3. NAVIGATION TAXONOMY SPECIFICATION

The application is structured into four clear operational pillars in the sidebar:

```
├── GROW (Daily Commercial Rhythm)
│   ├── Command Center        (Executive Pulse, Top Opportunity, Immediate Approvals)
│   ├── Discover              (Executive Opportunity Cockpit, High-Velocity Trends)
│   ├── Create                (3-Column Visual Studio Canvas)
│   ├── Influence             (Creator Marketplace & Media Buying Matrix)
│   ├── Publish               (Distribution Command Center & Queue)
│   └── Learn                 (Insight-to-Action Decision Feed)
│
├── OPERATE (Commercial Infrastructure)
│   ├── Products              (Catalog Management & Sourcing Dossiers)
│   ├── Suppliers             (Tradegate Sourcing & B2B Invoices)
│   ├── Compliance            (CPNP, PIF, CPSR, Portuguese Labeling)
│   ├── Economics             (Unit Economics Ledger, VAT, Margins)
│   └── Orders                (Fulfillment & Invoicing Audit)
│
├── STORE (Customer Front-End)
│   ├── Boutique              (Serene Hanji Ivory Luxury Storefront)
│   ├── Customers             (Client Profiles & Skin Consultation Records)
│   └── Sales                 (Stripe Revenue Analytics & Invoices)
│
└── SYSTEM (Governance & Tooling)
    ├── AI Team               (Dedicated Agent Roster & Internal Telemetry)
    ├── Personas              (Voice & Style Profiles for Creative AI)
    ├── Integrations          (Meta Graph API, Stripe, Gemini Keys)
    ├── Course                (Educational Playbooks & K-Beauty Masterclasses)
    └── Settings              (Workspace Configuration & RBAC)
```

---

## 4. SHARED COMPONENT SPECIFICATION

To ensure absolute visual and architectural unity, the entire system utilizes 12 standardized shared components:

1. **`ActiveOpportunityContextBar`**  
   *Role:* Persistent slim anchor bar at the top of Create, Influence, Publish, and Learn.  
   *Content:* Thumbnail + Product Title (*Anua PDRN Serum*) + Commercial Score (`91`) + Trust (`94`) + Readiness (`92`) + `Change Opportunity` action.  
   *Behavior:* Preserves state across all workflow transitions without re-selection.

2. **`ExecutivePulseHeader`**  
   *Role:* Top metric bar with 4 clean signals: (1) Opportunity of the Day Score, (2) Active Campaigns, (3) Pending Approvals, (4) Recognized Revenue.

3. **`EditorialDecisionCard`**  
   *Role:* Standard container for evaluating opportunities. Formatted with Playfair Display headings, structured bullet points (*Why Now?*, *Unit Profitability*), and single primary CTA.

4. **`ScorePillBadge`**  
   *Role:* Standardized representation of scores: Commercial, Trust, Readiness. (e.g. `Commercial 91` with gold highlight).

5. **`DataIntegrityDot`**  
   *Role:* Compact interactive indicator (`● VERIFIED`, `● ACTION REQUIRED`, `● UNKNOWN`). Clicking triggers the `EvidenceDossierDrawer`.

6. **`EvidenceDossierDrawer`**  
   *Role:* Slide-over sheet displaying cryptographic audit trails, CPNP reference certificates, lab testing URLs, and human verifier signatures.

7. **`HumanApprovalBanner`**  
   *Role:* High-visibility gold-framed callout showing financial commitment, expected contribution, risk score, and `APPROVE` / `REQUEST CHANGES` controls.

8. **`CreatorMarketplaceCard`**  
   *Role:* Standard card for AI Influencers featuring Creator Portrait, Platform badge, Match %, Expected CAC, and `VIEW MATCH ANALYSIS` CTA.

9. **`VisualStudioCanvas`**  
   *Role:* Standard 9:16 vertical canvas with live safe-area overlays, caption rendering, and TTS audio playback controls.

10. **`ProgressiveFlightDeckStepper`**  
    *Role:* 4-step linear wizard bar (`01 PRODUCT` → `02 CREATIVE` → `03 AUDIENCE` → `04 LAUNCH`).

11. **`InsightToActionCard`**  
    *Role:* Formats learning outcomes (*"Clinical education hooks generated +31% higher CTR"*) paired directly with a `USE THIS INSIGHT` action button.

12. **`ComplianceLockdownBadge`**  
    *Role:* Visual indicator confirming EU Reg. 655/2013 compliance and quarantine of medical claims.

---

## 5. SCREEN-BY-SCREEN IMPLEMENTATION MAP

### 5.1 Command Center (`CommandCenterView.tsx`)
- **Level 1:** 4-Signal Executive Pulse Bar + Opportunity of the Day Hero card (*Anua PDRN Serum, Score 94, PVP €32.50, Primary CTA: `LAUNCH CAMPAIGN`*).
- **Level 2:** *Pending Human Approvals Queue* (Purchase orders & social posts awaiting sign-off) + *What We Learned* insight card.
- **Level 3:** Collapsible recent commercial activity table with Stripe transaction references.

### 5.2 Discovery (`DiscoverView.tsx` — *Variant C: Executive Opportunity Cockpit*)
- **Level 1:** Primary focal card with the #1 Trend Finding, Trend Velocity (+184%), Audience Fit, and Unit Margin (64.8%). Primary CTA: `REVIEW OPPORTUNITY`.
- **Level 2:** 3 Secondary trend cards (*Centella Ampoule*, *Rice Milk Toner*, *Propolis Glow Serum*) with quick-preview buttons.
- **Level 3:** Expandable filter tray and historical trend graph drawer.

### 5.3 Opportunity Cockpit (`OpportunityCockpitModal.tsx` — *Variant 1: Editorial Decision Sheet*)
- **Left Column (55%):** Visual product rendering, Korean ingredient provenance, consumer problem-solution narrative (*"Why Now?"*, *"Why This Product?"*).
- **Right Column (45%):** Financial Ledger (PVP €32.50, Est. Landed Cost, Unit Contribution €12.18, Safe CAC €14.50), Opportunity Scores (91/94/92), Primary CTA: `CREATE CAMPAIGN`.
- **Drawers:** Sourcing evidence, CPNP certificate, competitor benchmarking, and kill criteria.

### 5.4 Creative Factory (`ContentFactoryView.tsx` — *Variant 1: 3-Column Visual Studio*)
- **Left Column (25%):** Creative Angle & Format Selector (Reel, TikTok UGC, Carousel, Story, Editorial Script).
- **Center Column (50%):** Large 9:16 Visual Canvas with safe-area overlays and live rendering.
- **Right Column (25%):** 5 AI Hooks, Copy fine-tuning, EU claim compliance check, and `APPROVE CREATIVE` CTA.

### 5.5 Influence-as-a-Service (`InfluencerNetworkView.tsx` — *Variant 1: Creator Marketplace*)
- **Level 1:** Creator Cards (Sofia Monteiro, Min-ji Park, Inês Silva) displaying Match %, Expected CAC, Estimated Reach, and primary CTA: `VIEW MATCH ANALYSIS`.
- **Level 2:** Match Analysis Drawer with 8-factor radar chart, audience demographics, voice sample playback, and compliance risk rating.

### 5.6 Campaign Builder (`CampaignStudioModal.tsx` — *Variant 1: 4-Step Flight Deck*)
- **Step 01: Product & Economics** (Confirms PVP, unit margin, stock availability).
- **Step 02: Creative & Persona** (Attaches generated video and winning hook).
- **Step 03: Audience & Schedule** (Selects channels and daily budget).
- **Step 04: Launch Review & Decision** (Final approval sheet with capital commitment summary and mandatory `APPROVE CAMPAIGN` CTA).

### 5.7 Publish OS (`PublishingView.tsx` — *Distribution Command Center*)
- **Visual Queue:** Calendar and scheduled timeline showing posts by status (`READY`, `APPROVAL REQUIRED`, `SCHEDULED`, `PUBLISHED`).
- **Connection Panel:** Clean platform pills with Meta OAuth status; technical API error logs sequestered in a drawer.

### 5.8 Learning Loop (`LearningView.tsx` — *Insight-to-Action*)
- **Hero:** Top 3 Actionable Learnings from recent ad runs.
- **Action:** 1-click `APPLY TO NEXT CAMPAIGN` button that pre-configures creative angles based on winning data.

### 5.9 AI Team (`AIAgentStatusView.tsx` — *System Control Center*)
- **Isolation:** Accessible strictly via `SYSTEM → AI Team`.
- **Content:** Agent Roster, current tasks, token usage, system health, and execution logs.

---

## 6. COMPONENT REUSE & REFACTORING MIGRATION PLAN

| Existing Component | Action | Details / Migration Strategy |
|---|---|---|
| `src/components/Sidebar.tsx` | **REFACTOR** | Implement the 4-pillar taxonomy (`GROW`, `OPERATE`, `STORE`, `SYSTEM`). |
| `src/components/influence/CommandCenterView.tsx` | **REFACTOR** | Replace raw metric cards with the Executive Pulse Bar and Opportunity Hero. |
| `src/components/influence/DiscoverView.tsx` | **REFACTOR** | Replace the 9-card grid with Variant C (Executive Opportunity Cockpit). |
| `src/components/influence/ContentFactoryView.tsx` | **REFACTOR** | Restructure into the 3-Column Visual Studio Canvas. |
| `src/components/influence/InfluencerNetworkView.tsx` | **REFACTOR** | Transform persona cards into the Creator Marketplace & Media Buying Matrix. |
| `src/components/influence/CampaignStudioModal.tsx` | **REFACTOR** | Rebuild as the 4-Step Progressive Flight Deck. |
| `src/components/influence/PublishingView.tsx` | **REFACTOR** | Clean visual presentation; move raw token and graph logs into technical drawers. |
| `src/components/influence/LearningView.tsx` | **REFACTOR** | Shift emphasis from passive charts to actionable insight cards. |
| `src/components/AIAgentStatusView.tsx` | **MOVE** | Keep strictly under `SYSTEM → AI Team` to remove telemetry noise from main views. |
| `src/components/DataIntegrityBadge.tsx` | **REFACTOR** | Streamline into compact interactive dots (`● VERIFIED`) linked to the Evidence Drawer. |
| `src/components/ActiveOpportunityBar.tsx` | **CREATE** | New shared component for persistent cross-module context. |
| `src/components/EvidenceDossierDrawer.tsx` | **CREATE** | New shared slide-over drawer for Level 2 & 3 compliance/provenance details. |

---

## 7. RESPONSIVE BEHAVIOR MATRIX

| Viewport | Layout Adaptation | Interaction Target |
|---|---|---|
| **Desktop ($\ge$ 1280px)** | Full multi-column studio canvases, sticky sidebar, slide-over evidence drawers. | Hover states, keyboard shortcuts, precision cursor targets. |
| **Tablet (768px – 1279px)** | 2-column stacked layout, collapsible sidebar to icon bar. | 44px touch targets, swipeable drawers. |
| **Mobile (< 768px)** | Single-column stacked cards, persistent bottom approval bar, full-screen sheets for modals. | Minimum 48px touch targets, zero horizontal table overflow. |

---

## 8. FINAL STOP & AUTHORIZATION GATE

**System Status:**
- Consolidated master blueprint and design system complete.
- Implementation map and migration plan defined.
- Zero production code has been altered.

**Awaiting Explicit Directive:**
To proceed with the code implementation of the Executive Clarity Suite according to this master blueprint, please provide the exact confirmation:

$$\mathbf{"IMPLEMENT\ EXECUTIVE\ CLARITY\ SUITE"}$$
