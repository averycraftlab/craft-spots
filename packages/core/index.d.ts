export type SpotId = "empty-inbox" | "no-messages" | "empty-folder" | "no-projects" | "empty-cart" | "no-notifications" | "empty-calendar" | "no-bookmarks" | "empty-activity" | "no-comments" | "empty-table" | "no-uploads" | "empty-workspace" | "no-tags" | "empty-trash" | "no-results" | "empty-filter" | "lost-compass" | "global-search" | "command-palette" | "explore-map" | "broken-filter" | "saved-searches" | "radar-scan" | "trending-empty" | "ai-thinking" | "prompt-composer" | "agent-workflow" | "context-window" | "knowledge-base" | "code-generation" | "voice-assistant" | "vision-scan" | "model-training" | "memory-graph" | "tool-calling" | "safety-guard" | "ai-translation" | "error-404" | "error-500" | "offline-network" | "maintenance-mode" | "request-timeout" | "access-denied" | "rate-limited" | "broken-link" | "sync-conflict" | "deprecated-notice" | "task-complete" | "rocket-launch" | "milestone-trophy" | "payment-success" | "account-verified" | "deploy-live" | "inbox-zero" | "streak-flame" | "celebration-burst" | "export-ready" | "onboarding-welcome" | "login-key" | "two-factor-shield" | "passkey-bio" | "locked-vault" | "api-token" | "encrypted-cloud" | "audit-log" | "privacy-mask" | "session-expired" | "sso-handshake" | "cookie-preferences" | "drag-drop-upload" | "cloud-sync" | "document-draft" | "pdf-export" | "image-gallery" | "video-render" | "archive-zip" | "version-diff" | "markdown-notes" | "audio-waveform" | "invite-team" | "shared-workspace" | "live-comments" | "code-review" | "handoff-relay" | "video-meeting" | "role-permissions" | "org-chart" | "mention-bell" | "feedback-board" | "referral-gift" | "revenue-chart" | "usage-meter" | "upgrade-crown" | "invoice-receipt" | "plan-compare" | "funnel-drop" | "live-metrics" | "quota-warning" | "webhook-plug" | "terminal-cli" | "git-branch" | "api-endpoints" | "database-cluster" | "ci-pipeline" | "plugin-store" | "sdk-package" | "theme-switcher";
export type SpotTheme = "light" | "dark" | "auto";
export type SpotVariant = "saas-lofi-duotone" | "notion-ink" | "linear-micro-ui" | "isometric-vector" | "anthropic-warm" | "monochrome-glass";
export type SpotTrigger = "hover" | "always" | "auto" | "none";

export interface StyleMeta {
  id: SpotVariant;
  name: string;
  nameZh: string;
  surface: "light" | "dark";
  bgLight: string;
  bgDark: string;
  ref: string;
  description: string;
}

export interface SpotDescriptor {
  id: SpotId;
  name: string;
  nameZh: string;
  category: string;
  keywords: string[];
  description: string;
  motionSummary: string;
  svg: string;
}

export interface RenderSpotOptions {
  accent?: string;
  theme?: SpotTheme;
  variant?: SpotVariant;
  style?: SpotVariant;
  trigger?: SpotTrigger;
  width?: number | string;
  height?: number | string;
  className?: string;
  scopeId?: string;
  active?: boolean;
}

export const DEFAULT_VARIANT: SpotVariant;
export const PALETTES: Record<string, { name: string; hex: string }>;
export const STYLES: StyleMeta[];
export const STYLE_MAP: Map<SpotVariant, StyleMeta>;
export const CATEGORIES: { id: string; name: string; nameZh: string }[];
export const spots: SpotDescriptor[];
export const spotMap: Map<string, SpotDescriptor>;
export function getStyleMeta(variant?: string): StyleMeta;
export function normalizeVariant(variant?: string): SpotVariant;
export function getSpot(id: string): SpotDescriptor | null;
export function renderSpot(spot: SpotDescriptor, options?: RenderSpotOptions): string;
export function renderSpotById(id: SpotId, options?: RenderSpotOptions): string;
export function searchSpots(query?: string, category?: string): SpotDescriptor[];
export function deriveTokens(accentHex?: string, variant?: SpotVariant, scope?: string): { light: Record<string, string>; dark: Record<string, string> };
