import {
  backdrop, shadow, sparkle, plus, card, appWindow, textLine,
  badge, checkMark,
} from "../primitives.js";

export const developerSpots = [
  {
    id: "webhook-plug",
    name: "Webhooks & Events",
    nameZh: "Webhook 事件推送",
    category: "developer",
    keywords: ["webhook", "events", "plug", "trigger", "回调", "事件"],
    description: "A sleek power plug sending event pulses into an endpoint socket.",
    motionSummary: "Event pulse flows along the curved cable into the plug.",
    render: () => [
      backdrop("blob"),
      shadow(120, 152, 56, 7),
      // Cable
      `<path class="cs-anim cs-dash" d="M54 114c22 0 24-24 44-24" stroke="var(--cs-accent)" stroke-width="3" stroke-dasharray="6 4" stroke-linecap="round"/>`,
      // Plug body
      `<g class="cs-anim cs-scan">`,
      card(94, 70, 42, 40, { rx: 9, fill: "var(--cs-surface)" }),
      `<path d="M136 81h16M136 99h16" stroke="var(--cs-ink)" stroke-width="3.5" stroke-linecap="round"/>`,
      `<circle cx="115" cy="90" r="7" fill="var(--cs-accent)"/>`,
      `</g>`,
      // Socket block
      card(156, 66, 32, 48, { rx: 8, fill: "var(--cs-accent-soft)", stroke: "var(--cs-ink)" }),
      `<circle cx="172" cy="82" r="3" fill="var(--cs-ink)"/>`,
      `<circle cx="172" cy="98" r="3" fill="var(--cs-ink)"/>`,
      sparkle(120, 46, 5.5),
    ].join(""),
  },
  {
    id: "terminal-cli",
    name: "Terminal & CLI",
    nameZh: "命令行工具 CLI",
    category: "developer",
    keywords: ["cli", "terminal", "shell", "command", "命令行", "终端"],
    description: "A crisp dark-header terminal window with a blinking command prompt.",
    motionSummary: "Terminal block cursor blinks steadily beside the prompt chevron.",
    render: () => [
      backdrop("diamond"),
      shadow(120, 152, 60, 7),
      appWindow(50, 46, 140, 92, { rx: 10 }),
      // Prompt chevron
      `<path d="M66 82l10 8-10 8" stroke="var(--cs-accent)" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>`,
      textLine(84, 87, 54, 6, "var(--cs-ink)"),
      `<rect class="cs-anim cs-blink" x="144" y="83" width="8" height="14" rx="2" fill="var(--cs-accent)"/>`,
      textLine(66, 110, 78, 5, "var(--cs-surface-3)"),
      textLine(66, 121, 48, 5, "var(--cs-surface-3)"),
      sparkle(184, 42, 5),
    ].join(""),
  },
  {
    id: "git-branch",
    name: "Git Branching",
    nameZh: "Git 分支合并",
    category: "developer",
    keywords: ["git", "branch", "commit", "merge", "分支", "版本控制"],
    description: "A clean commit graph splitting cleanly into a feature branch.",
    motionSummary: "Feature branch head node pulses along the dashed branch path.",
    render: () => [
      backdrop("halo"),
      shadow(120, 152, 54, 7),
      card(58, 42, 124, 98, { rx: 12 }),
      // Main line
      `<line x1="92" y1="62" x2="92" y2="122" stroke="var(--cs-ink)" stroke-width="2.5"/>`,
      // Branch curve
      `<path class="cs-anim cs-dash" d="M92 116c0-20 48-12 48-34V66" stroke="var(--cs-accent)" stroke-width="2.5" stroke-dasharray="5 4" stroke-linecap="round"/>`,
      // Nodes
      `<circle cx="92" cy="62" r="8" fill="var(--cs-surface)" stroke="var(--cs-ink)" stroke-width="2"/>`,
      `<circle cx="92" cy="118" r="8" fill="var(--cs-surface)" stroke="var(--cs-ink)" stroke-width="2"/>`,
      `<circle class="cs-anim cs-pulse" cx="140" cy="66" r="10" fill="var(--cs-accent)" stroke="var(--cs-ink)" stroke-width="2"/>`,
      textLine(112, 114, 48, 5, "var(--cs-surface-3)"),
    ].join(""),
  },
  {
    id: "api-endpoints",
    name: "REST & GraphQL API",
    nameZh: "API 接口服务",
    category: "developer",
    keywords: ["api", "rest", "graphql", "json", "endpoints", "接口", "API"],
    description: "Structured JSON braces framing a live HTTP method badge.",
    motionSummary: "Braces pulse gently around the active API pill.",
    render: () => [
      backdrop("pill"),
      shadow(120, 152, 58, 7),
      card(52, 48, 136, 88, { rx: 12 }),
      `<text x="74" y="102" font-family="ui-monospace,monospace" font-size="38" font-weight="700" fill="var(--cs-ink)">{</text>`,
      `<text x="150" y="102" font-family="ui-monospace,monospace" font-size="38" font-weight="700" fill="var(--cs-ink)">}</text>`,
      `<g class="cs-anim cs-float">`,
      card(94, 74, 52, 28, { rx: 8, fill: "var(--cs-accent)" }),
      `<text x="120" y="93" text-anchor="middle" font-family="ui-monospace,monospace" font-size="13" font-weight="800" fill="var(--cs-white)">API</text>`,
      `</g>`,
      sparkle(180, 44, 5),
    ].join(""),
  },
  {
    id: "database-cluster",
    name: "Database Cluster",
    nameZh: "数据库集群",
    category: "developer",
    keywords: ["database", "sql", "storage", "cluster", "postgres", "数据库", "存储"],
    description: "Three crisp stacked cylinder platters with glowing status lights.",
    motionSummary: "Top database platter floats gently with active status indicators.",
    render: () => [
      backdrop("arch"),
      shadow(120, 152, 50, 7),
      // Bottom cylinder
      `<path d="M76 106v22c0 8 20 14 44 14s44-6 44-14v-22" fill="var(--cs-surface-2)" stroke="var(--cs-ink)" stroke-width="2"/>`,
      `<ellipse cx="120" cy="106" rx="44" ry="12" fill="var(--cs-surface)" stroke="var(--cs-ink)" stroke-width="2"/>`,
      // Middle cylinder
      `<path d="M76 80v22c0 8 20 14 44 14s44-6 44-14V80" fill="var(--cs-surface)" stroke="var(--cs-ink)" stroke-width="2"/>`,
      `<ellipse cx="120" cy="80" rx="44" ry="12" fill="var(--cs-accent-soft)" stroke="var(--cs-ink)" stroke-width="2"/>`,
      // Top cylinder (floating)
      `<g class="cs-anim cs-float">`,
      `<path d="M76 54v20c0 8 20 14 44 14s44-6 44-14V54" fill="var(--cs-surface)" stroke="var(--cs-ink)" stroke-width="2"/>`,
      `<ellipse cx="120" cy="54" rx="44" ry="12" fill="var(--cs-accent)" stroke="var(--cs-ink)" stroke-width="2"/>`,
      `</g>`,
      sparkle(174, 48, 5.5),
    ].join(""),
  },
  {
    id: "ci-pipeline",
    name: "CI/CD Pipeline",
    nameZh: "持续集成流水线",
    category: "developer",
    keywords: ["ci", "cd", "actions", "pipeline", "build", "流水线", "构建"],
    description: "Three sequential pipeline stages progressing cleanly to a green check.",
    motionSummary: "Pipeline connector dashes stream from build to deploy.",
    render: () => [
      backdrop("blob"),
      shadow(120, 152, 62, 7),
      `<line class="cs-anim cs-dash" x1="68" y1="92" x2="172" y2="92" stroke="var(--cs-accent)" stroke-width="3" stroke-dasharray="6 4"/>`,
      // Stage 1
      `<circle cx="68" cy="92" r="18" fill="var(--cs-surface)" stroke="var(--cs-ink)" stroke-width="2"/>`,
      checkMark(68, 92, 6, "var(--cs-accent)", 2.2),
      // Stage 2
      `<circle cx="120" cy="92" r="18" fill="var(--cs-accent-soft)" stroke="var(--cs-ink)" stroke-width="2"/>`,
      checkMark(120, 92, 6, "var(--cs-accent)", 2.2),
      // Stage 3
      badge(172, 92, 20, checkMark(172, 92, 7.5)),
      sparkle(120, 52, 5.5),
    ].join(""),
  },
  {
    id: "plugin-store",
    name: "Extensions & Plugins",
    nameZh: "插件与扩展市场",
    category: "developer",
    keywords: ["plugins", "extensions", "marketplace", "puzzle", "插件", "扩展"],
    description: "Four modular tiles with an accent extension snapping into place.",
    motionSummary: "Top-right extension tile floats smoothly into the grid.",
    render: () => [
      backdrop("diamond"),
      shadow(120, 152, 54, 7),
      card(74, 52, 42, 40, { rx: 9 }),
      card(74, 98, 42, 40, { rx: 9, fill: "var(--cs-surface-2)" }),
      card(122, 98, 42, 40, { rx: 9 }),
      // Snapping accent plugin tile
      `<g class="cs-anim cs-bob">`,
      card(128, 42, 42, 40, { rx: 9, fill: "var(--cs-accent)" }),
      `<path d="M149 56v12M143 62h12" stroke="var(--cs-white)" stroke-width="2.4" stroke-linecap="round"/>`,
      `</g>`,
      sparkle(62, 50, 5),
    ].join(""),
  },
  {
    id: "sdk-package",
    name: "SDK & Package",
    nameZh: "SDK 开源包",
    category: "developer",
    keywords: ["sdk", "npm", "package", "cube", "library", "开源包", "组件库"],
    description: "An isometric open-source package cube radiating developer craft.",
    motionSummary: "Isometric package cube floats gracefully above its shadow.",
    render: () => [
      backdrop("halo"),
      shadow(120, 154, 48, 7),
      `<g class="cs-anim cs-float">`,
      // Top face
      `<polygon points="120,44 166,68 120,92 74,68" fill="var(--cs-accent-soft)" stroke="var(--cs-ink)" stroke-width="2" stroke-linejoin="round"/>`,
      // Left face
      `<polygon points="74,68 120,92 120,140 74,116" fill="var(--cs-surface)" stroke="var(--cs-ink)" stroke-width="2" stroke-linejoin="round"/>`,
      // Right face
      `<polygon points="166,68 120,92 120,140 166,116" fill="var(--cs-accent)" stroke="var(--cs-ink)" stroke-width="2" stroke-linejoin="round"/>`,
      // Tape stripe on top
      `<path d="M97 56l46 24" stroke="var(--cs-accent)" stroke-width="4" stroke-linecap="round"/>`,
      `</g>`,
      sparkle(174, 52, 6),
      plus(66, 60, 3.5),
    ].join(""),
  },
  {
    id: "theme-switcher",
    name: "Theme Switcher",
    nameZh: "深浅主题切换",
    category: "developer",
    keywords: ["theme", "dark mode", "light mode", "sun", "moon", "toggle", "深色模式", "主题切换"],
    description: "A tactile pill switch balancing a crisp sun dial and a glowing crescent moon thumb.",
    motionSummary: "Moon thumb glides smoothly inside the theme toggle track.",
    render: () => [
      backdrop("halo"),
      shadow(120, 152, 56, 7),
      // Pill track
      card(52, 62, 136, 60, { rx: 30, fill: "var(--cs-surface)" }),
      card(58, 68, 124, 48, { rx: 24, fill: "var(--cs-surface-2)", stroke: "none", sw: 0 }),
      // Sun icon on left
      `<circle cx="86" cy="92" r="10" fill="var(--cs-accent-soft)" stroke="var(--cs-ink)" stroke-width="2"/>`,
      `<g stroke="var(--cs-ink)" stroke-width="1.8" stroke-linecap="round">`,
      `<line x1="86" y1="74" x2="86" y2="77"/><line x1="86" y1="107" x2="86" y2="110"/>`,
      `<line x1="68" y1="92" x2="71" y2="92"/><line x1="101" y1="92" x2="104" y2="92"/>`,
      `<line x1="73" y1="79" x2="75.5" y2="81.5"/><line x1="96.5" y1="102.5" x2="99" y2="105"/>`,
      `<line x1="99" y1="79" x2="96.5" y2="81.5"/><line x1="75.5" y1="102.5" x2="73" y2="105"/>`,
      `</g>`,
      // Animated sliding accent thumb with crescent moon
      `<g class="cs-anim cs-scan">`,
      `<circle cx="152" cy="92" r="23" fill="var(--cs-accent)" stroke="var(--cs-ink)" stroke-width="2"/>`,
      `<path d="M158 82a11 11 0 1 0 6 19.2 9 9 0 0 1-6-19.2Z" fill="var(--cs-white)"/>`,
      `</g>`,
      sparkle(178, 46, 5.5),
      plus(62, 48, 3.5),
    ].join(""),
  },
];
