import React from "react";
import { renderSpotById, DEFAULT_VARIANT } from "../core/index.js";

export function CraftSpot({
  name,
  accent = "#2563EB",
  theme = "auto",
  variant = DEFAULT_VARIANT,
  trigger = "hover",
  width = 240,
  height = 180,
  className = "",
  style,
  ...rest
}) {
  const html = renderSpotById(name, { accent, theme, variant, trigger, width, height, className });
  return React.createElement("span", {
    ...rest,
    style: { display: "inline-block", lineHeight: 0, ...style },
    dangerouslySetInnerHTML: { __html: html },
  });
}

export const EmptyInbox = (props) => CraftSpot({ ...props, name: "empty-inbox" });
export const NoMessages = (props) => CraftSpot({ ...props, name: "no-messages" });
export const EmptyFolder = (props) => CraftSpot({ ...props, name: "empty-folder" });
export const NoProjects = (props) => CraftSpot({ ...props, name: "no-projects" });
export const EmptyCart = (props) => CraftSpot({ ...props, name: "empty-cart" });
export const NoNotifications = (props) => CraftSpot({ ...props, name: "no-notifications" });
export const EmptyCalendar = (props) => CraftSpot({ ...props, name: "empty-calendar" });
export const NoBookmarks = (props) => CraftSpot({ ...props, name: "no-bookmarks" });
export const EmptyActivity = (props) => CraftSpot({ ...props, name: "empty-activity" });
export const NoComments = (props) => CraftSpot({ ...props, name: "no-comments" });
export const EmptyTable = (props) => CraftSpot({ ...props, name: "empty-table" });
export const NoUploads = (props) => CraftSpot({ ...props, name: "no-uploads" });
export const EmptyWorkspace = (props) => CraftSpot({ ...props, name: "empty-workspace" });
export const NoTags = (props) => CraftSpot({ ...props, name: "no-tags" });
export const EmptyTrash = (props) => CraftSpot({ ...props, name: "empty-trash" });
export const NoResults = (props) => CraftSpot({ ...props, name: "no-results" });
export const EmptyFilter = (props) => CraftSpot({ ...props, name: "empty-filter" });
export const LostCompass = (props) => CraftSpot({ ...props, name: "lost-compass" });
export const GlobalSearch = (props) => CraftSpot({ ...props, name: "global-search" });
export const CommandPalette = (props) => CraftSpot({ ...props, name: "command-palette" });
export const ExploreMap = (props) => CraftSpot({ ...props, name: "explore-map" });
export const BrokenFilter = (props) => CraftSpot({ ...props, name: "broken-filter" });
export const SavedSearches = (props) => CraftSpot({ ...props, name: "saved-searches" });
export const RadarScan = (props) => CraftSpot({ ...props, name: "radar-scan" });
export const TrendingEmpty = (props) => CraftSpot({ ...props, name: "trending-empty" });
export const AiThinking = (props) => CraftSpot({ ...props, name: "ai-thinking" });
export const PromptComposer = (props) => CraftSpot({ ...props, name: "prompt-composer" });
export const AgentWorkflow = (props) => CraftSpot({ ...props, name: "agent-workflow" });
export const ContextWindow = (props) => CraftSpot({ ...props, name: "context-window" });
export const KnowledgeBase = (props) => CraftSpot({ ...props, name: "knowledge-base" });
export const CodeGeneration = (props) => CraftSpot({ ...props, name: "code-generation" });
export const VoiceAssistant = (props) => CraftSpot({ ...props, name: "voice-assistant" });
export const VisionScan = (props) => CraftSpot({ ...props, name: "vision-scan" });
export const ModelTraining = (props) => CraftSpot({ ...props, name: "model-training" });
export const MemoryGraph = (props) => CraftSpot({ ...props, name: "memory-graph" });
export const ToolCalling = (props) => CraftSpot({ ...props, name: "tool-calling" });
export const SafetyGuard = (props) => CraftSpot({ ...props, name: "safety-guard" });
export const AiTranslation = (props) => CraftSpot({ ...props, name: "ai-translation" });
export const Error404 = (props) => CraftSpot({ ...props, name: "error-404" });
export const Error500 = (props) => CraftSpot({ ...props, name: "error-500" });
export const OfflineNetwork = (props) => CraftSpot({ ...props, name: "offline-network" });
export const MaintenanceMode = (props) => CraftSpot({ ...props, name: "maintenance-mode" });
export const RequestTimeout = (props) => CraftSpot({ ...props, name: "request-timeout" });
export const AccessDenied = (props) => CraftSpot({ ...props, name: "access-denied" });
export const RateLimited = (props) => CraftSpot({ ...props, name: "rate-limited" });
export const BrokenLink = (props) => CraftSpot({ ...props, name: "broken-link" });
export const SyncConflict = (props) => CraftSpot({ ...props, name: "sync-conflict" });
export const DeprecatedNotice = (props) => CraftSpot({ ...props, name: "deprecated-notice" });
export const TaskComplete = (props) => CraftSpot({ ...props, name: "task-complete" });
export const RocketLaunch = (props) => CraftSpot({ ...props, name: "rocket-launch" });
export const MilestoneTrophy = (props) => CraftSpot({ ...props, name: "milestone-trophy" });
export const PaymentSuccess = (props) => CraftSpot({ ...props, name: "payment-success" });
export const AccountVerified = (props) => CraftSpot({ ...props, name: "account-verified" });
export const DeployLive = (props) => CraftSpot({ ...props, name: "deploy-live" });
export const InboxZero = (props) => CraftSpot({ ...props, name: "inbox-zero" });
export const StreakFlame = (props) => CraftSpot({ ...props, name: "streak-flame" });
export const CelebrationBurst = (props) => CraftSpot({ ...props, name: "celebration-burst" });
export const ExportReady = (props) => CraftSpot({ ...props, name: "export-ready" });
export const OnboardingWelcome = (props) => CraftSpot({ ...props, name: "onboarding-welcome" });
export const LoginKey = (props) => CraftSpot({ ...props, name: "login-key" });
export const TwoFactorShield = (props) => CraftSpot({ ...props, name: "two-factor-shield" });
export const PasskeyBio = (props) => CraftSpot({ ...props, name: "passkey-bio" });
export const LockedVault = (props) => CraftSpot({ ...props, name: "locked-vault" });
export const ApiToken = (props) => CraftSpot({ ...props, name: "api-token" });
export const EncryptedCloud = (props) => CraftSpot({ ...props, name: "encrypted-cloud" });
export const AuditLog = (props) => CraftSpot({ ...props, name: "audit-log" });
export const PrivacyMask = (props) => CraftSpot({ ...props, name: "privacy-mask" });
export const SessionExpired = (props) => CraftSpot({ ...props, name: "session-expired" });
export const SsoHandshake = (props) => CraftSpot({ ...props, name: "sso-handshake" });
export const CookiePreferences = (props) => CraftSpot({ ...props, name: "cookie-preferences" });
export const DragDropUpload = (props) => CraftSpot({ ...props, name: "drag-drop-upload" });
export const CloudSync = (props) => CraftSpot({ ...props, name: "cloud-sync" });
export const DocumentDraft = (props) => CraftSpot({ ...props, name: "document-draft" });
export const PdfExport = (props) => CraftSpot({ ...props, name: "pdf-export" });
export const ImageGallery = (props) => CraftSpot({ ...props, name: "image-gallery" });
export const VideoRender = (props) => CraftSpot({ ...props, name: "video-render" });
export const ArchiveZip = (props) => CraftSpot({ ...props, name: "archive-zip" });
export const VersionDiff = (props) => CraftSpot({ ...props, name: "version-diff" });
export const MarkdownNotes = (props) => CraftSpot({ ...props, name: "markdown-notes" });
export const AudioWaveform = (props) => CraftSpot({ ...props, name: "audio-waveform" });
export const InviteTeam = (props) => CraftSpot({ ...props, name: "invite-team" });
export const SharedWorkspace = (props) => CraftSpot({ ...props, name: "shared-workspace" });
export const LiveComments = (props) => CraftSpot({ ...props, name: "live-comments" });
export const CodeReview = (props) => CraftSpot({ ...props, name: "code-review" });
export const HandoffRelay = (props) => CraftSpot({ ...props, name: "handoff-relay" });
export const VideoMeeting = (props) => CraftSpot({ ...props, name: "video-meeting" });
export const RolePermissions = (props) => CraftSpot({ ...props, name: "role-permissions" });
export const OrgChart = (props) => CraftSpot({ ...props, name: "org-chart" });
export const MentionBell = (props) => CraftSpot({ ...props, name: "mention-bell" });
export const FeedbackBoard = (props) => CraftSpot({ ...props, name: "feedback-board" });
export const ReferralGift = (props) => CraftSpot({ ...props, name: "referral-gift" });
export const RevenueChart = (props) => CraftSpot({ ...props, name: "revenue-chart" });
export const UsageMeter = (props) => CraftSpot({ ...props, name: "usage-meter" });
export const UpgradeCrown = (props) => CraftSpot({ ...props, name: "upgrade-crown" });
export const InvoiceReceipt = (props) => CraftSpot({ ...props, name: "invoice-receipt" });
export const PlanCompare = (props) => CraftSpot({ ...props, name: "plan-compare" });
export const FunnelDrop = (props) => CraftSpot({ ...props, name: "funnel-drop" });
export const LiveMetrics = (props) => CraftSpot({ ...props, name: "live-metrics" });
export const QuotaWarning = (props) => CraftSpot({ ...props, name: "quota-warning" });
export const WebhookPlug = (props) => CraftSpot({ ...props, name: "webhook-plug" });
export const TerminalCli = (props) => CraftSpot({ ...props, name: "terminal-cli" });
export const GitBranch = (props) => CraftSpot({ ...props, name: "git-branch" });
export const ApiEndpoints = (props) => CraftSpot({ ...props, name: "api-endpoints" });
export const DatabaseCluster = (props) => CraftSpot({ ...props, name: "database-cluster" });
export const CiPipeline = (props) => CraftSpot({ ...props, name: "ci-pipeline" });
export const PluginStore = (props) => CraftSpot({ ...props, name: "plugin-store" });
export const SdkPackage = (props) => CraftSpot({ ...props, name: "sdk-package" });
export const ThemeSwitcher = (props) => CraftSpot({ ...props, name: "theme-switcher" });
