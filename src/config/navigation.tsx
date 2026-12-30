import React from "react";
import {
  Play,
  Code,
  Palette,
  Puzzle,
  Globe,
  Settings,
  Rocket,
  Briefcase,
  FolderPlus,
  Terminal,
  Shield,
  Users,
  Store,
  Info,
  Star,
  LayoutDashboard,
  SlidersHorizontal,
  Key,
  GitBranch,
  Share2,
  MoreHorizontal,
  Lock,
  SearchCheck,
  FileSearch,
  Bot,
  Plug,
  ListChecks,
  Network,
  Lightbulb,
  Workflow,
  ShieldCheck,
  Scale,
  Layers,
  Boxes,
  Map,
  RefreshCw,
  Zap,
  Sliders,
  FileText,
  PlusCircle,
  PlayCircle,
  CheckCircle2,
  Bug,
  Database,
  FileCode,
  BookOpen,
  MessageSquare,
  Wrench,
  Home,
  CreditCard,
  Coins,
  BarChart3,
  Headphones,
  FolderOpen,
  ScanEye,
  ChartGantt,
} from "lucide-react";

// MCP Custom Brand SVG Icons
const ClaudeIcon = ({ className }: { className?: string }) => (
  <img
    src="/docs/images/icons/claude.svg"
    alt="Claude"
    loading="lazy"
    className={`${className || "h-4 w-4"} object-contain`}
  />
);
const CodexIcon = ({ className }: { className?: string }) => (
  <img
    src="/docs/images/icons/codex.svg"
    alt="Codex"
    loading="lazy"
    className={`${className || "h-4 w-4"} object-contain`}
  />
);
const CursorIcon = ({ className }: { className?: string }) => (
  <img
    src="/docs/images/icons/cursor.svg"
    alt="Grok Build"
    loading="lazy"
    className={`${className || "h-4 w-4"} object-contain`}
  />
);
const ClaudeDesktopIcon = ({ className }: { className?: string }) => (
  <img
    src="/docs/images/icons/claude-desktop.svg"
    alt="Claude Desktop"
    loading="lazy"
    className={`${className || "h-4 w-4"} object-contain`}
  />
);
const VSCodeIcon = ({ className }: { className?: string }) => (
  <img
    src="/docs/images/icons/vscode.svg"
    alt="VS Code"
    loading="lazy"
    className={`${className || "h-4 w-4"} object-contain`}
  />
);
const WindsurfIcon = ({ className }: { className?: string }) => (
  <img
    src="/docs/images/icons/windsurf.svg"
    alt="Windsurf"
    loading="lazy"
    className={`${className || "h-4 w-4"} object-contain`}
  />
);
const GeminiIcon = ({ className }: { className?: string }) => (
  <img
    src="/docs/images/icons/gemini.svg"
    alt="Gemini"
    loading="lazy"
    className={`${className || "h-4 w-4"} object-contain`}
  />
);
const AmazonQIcon = ({ className }: { className?: string }) => (
  <img
    src="/docs/images/icons/amazonq.svg"
    alt="Amazon Q"
    loading="lazy"
    className={`${className || "h-4 w-4"} object-contain`}
  />
);
const KiroIcon = ({ className }: { className?: string }) => (
  <img
    src="/docs/images/icons/kiro.svg"
    alt="Kiro"
    loading="lazy"
    className={`${className || "h-4 w-4"} object-contain`}
  />
);

export type NavItem = {
  title: string;
  description?: string;
  href?: string;
  icon?: any;
  color?: string;
  columns?: number;
  /**
   * Two-column dropdowns only: how many items go in the first column.
   * When set, items are listed in reading order (top-to-bottom, left column
   * first) instead of row by row, so the array order matches the numbering
   * and the mobile menu order.
   */
  firstColumnCount?: number;
  /**
   * Top-level links only: shown in the bar from 106.25rem up, and under the
   * "More" dropdown below that (same as the marketing site header).
   */
  inMore?: boolean;
  /** Dropdown items only: a word in the title shown in the highlight colour. */
  highlightWord?: string;
  items?: NavItem[];
};

export type SidebarItem = {
  title: string;
  href: string;
  badge?: string;
  icon?: any;
  items?: SidebarItem[];
};

export type SidebarGroup = {
  title?: string;
  items: SidebarItem[];
};

export const headerNav: NavItem[] = [
  {
    title: "Product",
    items: [
      {
        title: "How it works",
        description: "Watch how Think4Ever builds systems",
        href: "https://think4ever.com/how-it-works/",
        icon: Play,
      },
      {
        title: "Code → Design",
        description: "Reverse engineer code to visuals",
        href: "https://think4ever.com/code-to-design/",
        icon: Code,
      },
      {
        title: "Design → Code",
        description: "Turn systems into actual code",
        href: "https://think4ever.com/design-to-code/",
        icon: Palette,
      },
      {
        title: "Production Hardening",
        description: "Audit & fix AI-generated code",
        href: "https://think4ever.com/docs/production_hardening/",
        icon: Shield,
      },
    ],
  },
  {
    title: "Marketplace",
    href: "https://think4ever.com/marketplaces/",
  },
  {
    title: "Integrations",
    href: "https://think4ever.com/integrations/",
    inMore: true,
  },
  {
    title: "Apps",
    href: "https://think4ever.com/apps/",
    inMore: true,
  },
  {
    title: "Resources",
    items: [
      {
        title: "Resource Library",
        description: "Explore our collection of resources.",
        href: "https://think4ever.com/resources/",
        icon: Puzzle,
      },
      {
        title: "Customer stories",
        description:
          "How EY, YogiFi, Insignian Homes and a security analyst design before they build with Think4Ever.",
        href: "https://think4ever.com/customers/",
        icon: Users,
      },
      {
        title: "Blog",
        description: "Read the latest news and articles.",
        href: "https://think4ever.com/blog/",
        icon: Globe,
      },
      {
        title: "Compare AI app builders",
        description: "Think4Ever next to Lovable, Bolt, Replit and others.",
        href: "https://think4ever.com/resources/compare-ai-app-builders/",
        icon: Scale,
      },
      {
        title: "What's new",
        description: "Every new feature, month by month.",
        href: "https://think4ever.com/whats-new/",
        icon: Rocket,
      },
      {
        title: "FAQ",
        description: "Frequently asked questions.",
        href: "https://think4ever.com/faq/",
        icon: Settings,
      },
    ],
  },
  {
    title: "Docs",
    columns: 2,
    firstColumnCount: 7,
    items: [
      {
        title: "Customer Onboarding",
        description: "1 - Get Started with Think4Ever.",
        href: "/onboarding",
        icon: Rocket,
        color: "text-blue-500",
      },
      {
        title: "Customer Workspace",
        description: "2 - Managing your Workspace",
        href: "/portal/workspace",
        icon: Briefcase,
        color: "text-indigo-500",
      },
      {
        title: "Build a New Project",
        description: "3 - Create your new project.",
        href: "/create_project",
        icon: FolderPlus,
        color: "text-emerald-500",
      },
      {
        title: "Reverse Engineering an existing Project",
        description: "4 - Import your existing codebase.",
        href: "/analyze_code",
        icon: Settings,
        color: "text-slate-500",
      },
      {
        title: "Production Hardening",
        description: "5 - Assess your project's production readiness.",
        href: "/production_hardening",
        icon: Shield,
        color: "text-rose-500",
      },
      {
        title: "Marketplace",
        description: "6 - Find freelancers, hire, or get hired.",
        href: "/portal/marketplace",
        icon: Store,
        color: "text-amber-500",
      },
      {
        title: "Think4Ever Designer",
        description: "7 - Learn how to map systems.",
        href: "/introduction",
        icon: Palette,
        color: "text-blue-500",
      },
      {
        title: "Think4Ever Developer",
        description: "8 - Technical guide for developers.",
        href: "/dev/developer_mode",
        icon: Code,
        color: "text-indigo-500",
      },
      {
        title: "Think MCP",
        description: "9 - Claude, Codex and Grok Build.",
        href: "/think_mcp",
        icon: Puzzle,
        color: "text-amber-500",
      },
      {
        title: "Gap Analysis",
        description: "10 - See what is built and what is missing.",
        href: "/gap_analysis",
        icon: SearchCheck,
        color: "text-emerald-500",
      },
      {
        title: "Think API",
        description: "11 - Programmatically manage tokens.",
        href: "/think_api",
        icon: Terminal,
        color: "text-emerald-500",
      },
      {
        title: "Think4Ever Portal",
        description: "12 - Manage your team dashboard",
        href: "/portal/dashboard",
        icon: Users,
        color: "text-blue-500",
      },
      {
        title: "VS Code Plugin",
        description: "13 - Access T4E inside VS Code.",
        href: "/dev/vs_code_integration",
        icon: Code,
        color: "text-blue-500",
      },
      {
        title: "Version Control",
        description: "14 - Connect a repository and work with branches.",
        href: "/version_control",
        icon: GitBranch,
        color: "text-indigo-500",
      },
    ],
  },
  {
    title: "Tutorials",
    columns: 2,
    items: [
      {
        title: "Design in Think, Code in Claude",
        description: "Connect Claude Code and build your project",
        href: "https://think4ever.com/tutorials/how-to-design-in-think/",
        icon: Code,
      },
      {
        title: "Design in Think, Code in Codex",
        description: "Connect OpenAI Codex and build your project",
        href: "https://think4ever.com/tutorials/design-in-think-code-in-codex/",
        icon: Code,
      },
      {
        title: "Make Vibe-Coded Apps Production Ready",
        description: "Harden and audit AI-generated code for enterprise",
        href: "https://think4ever.com/tutorials/make-vibe-coded-applications-production-ready/",
        icon: Shield,
      },
      {
        title: "Add Co-developers and Collaborators",
        description: "Add team members as company users",
        href: "https://think4ever.com/tutorials/add-co-developers-and-collaborators/",
        icon: Users,
      },
      {
        title: "Turn Existing Code into a Living Blueprint",
        description: "Analyze your repository and create design artifacts",
        href: "https://think4ever.com/tutorials/turn-existing-code-into-a-living-blueprint/",
        icon: BookOpen,
      },
      {
        title: "Build an Application from Intent",
        description: "Start from a business outcome to build an app",
        href: "https://think4ever.com/tutorials/build-an-application-from-intent-in-think4ever/",
        icon: Puzzle,
      },
      {
        title: "Put the Blueprint to Work",
        description: "How to use Think4Ever design artifacts across the SDLC",
        href: "https://think4ever.com/tutorials/design-artifacts-guide/",
        icon: BookOpen,
      },
      {
        title: "Move Your Rocket App to Think4Ever",
        description: "Bring your Rocket code and publish it by 2026-12-31",
        href: "https://think4ever.com/tutorials/move-your-rocket-app-to-think4ever/",
        icon: Code,
        highlightWord: "Rocket",
      },
      {
        title: "Move Your Emergent App to Think4Ever and generate a Production Hardening report",
        description: "Bring your Emergent code into the Think4Ever Platform",
        href: "https://think4ever.com/tutorials/move-your-emergent-app-to-think4ever/",
        icon: Code,
        highlightWord: "Emergent",
      },
      {
        title: "Move Your Anything App to Think4Ever",
        description: "Bring your Anything app and its Postgres records over by 2027-01-04",
        href: "https://think4ever.com/tutorials/move-your-anything-app-to-think4ever/",
        icon: Code,
        highlightWord: "Anything",
      },
      {
        title: "Post-Quantum Security Migration",
        description: "Find and replace quantum-vulnerable cryptography",
        href: "https://think4ever.com/tutorials/post-quantum-security-migration/",
        icon: Shield,
      },
      {
        title: "Move Your Lovable App to Think4Ever and generate a Production Hardening report",
        description: "Bring your Lovable project over, hosting included",
        href: "https://think4ever.com/tutorials/move-your-lovable-app-to-think4ever/",
        icon: Code,
        highlightWord: "Lovable",
      },
    ],
  },
  {
    title: "Pricing",
    href: "https://think4ever.com/price/",
  },
  {
    title: "Customers",
    href: "https://think4ever.com/customers/",
    inMore: true,
  },
  {
    title: "Showcase",
    href: "https://think4ever.com/showcase/",
    inMore: true,
  },
];

export const footerNav = {
  brand: {
    description: "Design it right before you build it.",
    socials: [
      {
        name: "YouTube",
        href: "https://www.youtube.com/@Think4EverInc",
        icon: "youtube",
      },
      {
        name: "LinkedIn",
        href: "https://www.linkedin.com/company/think4ever-global-inc/",
        icon: "linkedin",
      },
    ],
  },
  // Same as the main site footer; app store links match FooterAppBadges there.
  installApp: "Or install the app",
  apps: [
    {
      key: "microsoft",
      href: "https://apps.microsoft.com/detail/9nj1lbpvwn49?hl=en-US&gl=US&ocid=pdpshare",
      small: "Get it from",
      name: "Microsoft Store",
    },
    {
      key: "google",
      href: "https://play.google.com/store/apps/details?id=com.think4ever.t4e",
      small: "Get it on",
      name: "Google Play",
    },
    {
      key: "apple",
      href: "https://apps.apple.com/us/app/think4ever/id6817708158",
      small: "Download on the",
      name: "App Store",
    },
  ],
  copyright: "© 2026 Think4Ever™",
  trademark:
    "Lovable and Emergent are trademarks of their respective owners. Think4Ever is not affiliated with, endorsed by or sponsored by them.",
  groups: [
    {
      title: "Product",
      links: [
        { title: "How it works", href: "https://think4ever.com/how-it-works/" },
        {
          title: "Code → Design",
          href: "https://think4ever.com/code-to-design/",
        },
        {
          title: "Design → Code",
          href: "https://think4ever.com/design-to-code/",
        },
        {
          title: "Production Hardening",
          href: "https://think4ever.com/docs/production_hardening/",
        },
        { title: "Marketplace", href: "https://think4ever.com/marketplaces/" },
        { title: "Integrations", href: "https://think4ever.com/integrations/" },
        { title: "Apps", href: "https://think4ever.com/apps/" },
        { title: "Pricing", href: "https://think4ever.com/price/" },
      ],
    },
    {
      title: "Resources",
      links: [
        { title: "Resource Library", href: "https://think4ever.com/resources/" },
        { title: "Customer stories", href: "https://think4ever.com/customers/" },
        { title: "Showcase", href: "https://think4ever.com/showcase/" },
        { title: "Blog", href: "https://think4ever.com/blog/" },
        { title: "What's new", href: "https://think4ever.com/whats-new/" },
        { title: "FAQ", href: "https://think4ever.com/faq/" },
        {
          title: "Put the Blueprint to Work",
          href: "https://think4ever.com/tutorials/design-artifacts-guide/",
        },
        { title: "Trust & Security", href: "https://think4ever.com/security/" },
      ],
    },
    {
      title: "Legal & Privacy",
      links: [
        { title: "Contact", href: "https://think4ever.com/contact-us/" },
        { title: "Privacy", href: "https://think4ever.com/privacy-policy/" },
        {
          title: "Terms",
          href: "https://think4ever.com/terms-and-conditions/",
        },
      ],
    },
  ],
};

export const docsSidebarNav: SidebarGroup[] = [
  {
    items: [
      {
        title: "Introduction",
        href: "/introduction",
        icon: Info,
      },
      {
        title: "Key Features",
        href: "/key_features",
        icon: Star,
      },
      {
        title: "Theme",
        href: "/theme",
        icon: Palette,
      },
      {
        title: "Dashboard",
        href: "/dashboard",
        icon: LayoutDashboard,
      },
      {
        title: "Create a new Project",
        href: "/create_project",
        icon: FolderPlus,
        items: [
          {
            title: "Reverse Engineering",
            badge: "Analyze Existing Code",
            href: "/analyze_code",
          },
          {
            title: "Production Hardening",
            badge: "Prod Readiness check",
            href: "/production_hardening",
          },
          {
            title: "Design from Intent",
            badge: "Design from scratch",
            href: "/design_from_intent",
          },
          {
            title: "Import .thinkp file",
            badge: "Use existing Think4Ever project",
            href: "/import_thinkp",
          },
        ],
      },
    ],
  },
  {
    title: "Getting Started",
    items: [
      {
        title: "Project Settings",
        href: "/project_settings",
        icon: SlidersHorizontal,
      },
      {
        title: "API Keys",
        href: "/api_keys",
        icon: Key,
      },
      {
        title: "View & Share",
        href: "/view-and-share",
        icon: Share2,
      },
      {
        title: "Other",
        href: "/others",
        icon: MoreHorizontal,
      },
      {
        title: "Lock Design",
        href: "/lock_design",
        icon: Lock,
      },
      {
        title: "Sidekick",
        href: "/sidekick",
        icon: Bot,
      },
      // Hidden from the menus for now; the page itself stays at /ecosystem_integration/.
      // {
      //   title: "Third-party Ecosystem Integration",
      //   href: "/ecosystem_integration",
      //   icon: Plug,
      // },
    ],
  },
  {
    title: "Structure and Ideation",
    items: [
      {
        title: "Requirements",
        href: "/requirements",
        icon: ListChecks,
      },
      {
        title: "Functional Architecture",
        href: "/functional-architecture",
        icon: Network,
      },
      {
        title: "Concept",
        href: "/concept",
        icon: Lightbulb,
      },
      {
        title: "Business Flow",
        href: "/business_flow",
        icon: Workflow,
      },
      {
        title: "Roles & Permissions",
        href: "/roles_permissions",
        icon: ShieldCheck,
      },
      {
        title: "Business Rules",
        href: "/business_rules",
        icon: Scale,
      },
    ],
  },
  {
    title: "Development",
    items: [
      {
        title: "Tasks",
        href: "/tasks",
        icon: ListChecks,
      },
      {
        title: "Project Plan",
        href: "/project_plan",
        icon: ChartGantt,
      },
    ],
  },
  {
    title: "More Options",
    items: [
      {
        title: "Concept Summary",
        href: "/concept_summary",
        icon: Layers,
      },
      {
        title: "Data Objects",
        href: "/data_objects",
        icon: Boxes,
      },
      {
        title: "Integration Maps",
        href: "/integration_maps",
        icon: Map,
      },
      {
        title: "API Endpoints",
        href: "/api_endpoints",
        icon: Code,
      },
      {
        title: "State & Lifecycle",
        href: "/state_lifecycle",
        icon: RefreshCw,
      },
      {
        title: "Events & Jobs",
        href: "/events_jobs",
        icon: Zap,
      },
      {
        title: "Environment & Config",
        href: "/environment_config",
        icon: Sliders,
      },
    ],
  },
  {
    title: "Design and Docs",
    items: [
      {
        title: "UI Design",
        href: "/ui_design",
        icon: Palette,
      },
      {
        title: "Technical Diagrams",
        href: "/technical_diagrams",
        icon: Network,
      },
      {
        title: "Requirements Docs",
        href: "/requirements_docs",
        icon: FileText,
      },
      {
        title: "Agents Documents",
        href: "/agents_documents",
        icon: Bot,
      },
    ],
  },
  {
    title: "MCP Connect and Tools",
    items: [
      {
        title: "Overview",
        href: "/mcp_overview",
        icon: Layers,
      },
      {
        title: "Claude Code",
        href: "/mcp_claude_code",
        icon: ClaudeIcon,
      },
      {
        title: "Codex",
        href: "/mcp_codex",
        icon: CodexIcon,
      },
      {
        title: "Grok Build (formerly Cursor)",
        href: "/mcp_cursor",
        icon: CursorIcon,
      },
      {
        title: "Claude Desktop",
        href: "/mcp_claude_desktop",
        icon: ClaudeDesktopIcon,
      },
      {
        title: "VS Code",
        href: "/mcp_vscode",
        icon: VSCodeIcon,
      },
      {
        title: "Windsurf",
        href: "/mcp_windsurf",
        icon: WindsurfIcon,
      },
      {
        title: "Gemini CLI",
        href: "/mcp_gemini",
        icon: GeminiIcon,
      },
      {
        title: "Amazon Q",
        href: "/mcp_amazonq",
        icon: AmazonQIcon,
      },
      {
        title: "Kiro",
        href: "/mcp_kiro",
        icon: KiroIcon,
      },
      {
        title: "Test & Tools",
        href: "/mcp_test_and_tools",
        icon: Wrench,
      },
    ],
  },
  {
    title: "Quality",
    items: [
      {
        title: "Code Quality",
        href: "/mcp_code_quality",
        icon: ShieldCheck,
      },
      {
        title: "Gap Analysis",
        href: "/gap_analysis",
        icon: SearchCheck,
      },
      {
        title: "Requirements Gap Analysis",
        href: "/requirements_gap_analysis",
        icon: FileSearch,
      },
      {
        title: "Screen Look Check",
        href: "/screen_look_check",
        icon: ScanEye,
      },
    ],
  },
  {
    title: "Source Code",
    items: [
      {
        title: "Version Control",
        href: "/version_control",
        icon: GitBranch,
      },
    ],
  },
  {
    title: "Integration",
    items: [
      {
        title: "Jira",
        href: "/jira",
        icon: Plug,
      },
    ],
  },
  {
    title: "Knowledge and Feedback",
    items: [
      {
        title: "Knowledge and Feedback",
        href: "/knowledge_and_feedback",
        icon: BookOpen,
      },
      {
        title: "Feedback",
        href: "/feedback",
        icon: MessageSquare,
      },
      {
        title: "Collaboration",
        href: "/collaboration",
        icon: Users,
      },
    ],
  },
  {
    title: "Console & Docs",
    items: [
      {
        title: "Think API",
        href: "/think_api",
        icon: Terminal,
      },
    ],
  },
];

export const devSidebarNav: SidebarGroup[] = [
  {
    items: [
      {
        title: "Developer Mode",
        href: "/dev/developer_mode",
        icon: Code,
      },
      {
        title: "Start a New Project",
        href: "/dev/start_new_project",
        icon: PlusCircle,
      },
      {
        title: "Generating Concepts and Designs",
        href: "/dev/generating_concepts",
        icon: Lightbulb,
      },
      {
        title: "Run the Application",
        href: "/dev/run_application",
        icon: PlayCircle,
      },
      // Removed at the content team's request; page is noindex (see NOINDEX_PAGES).
      // {
      //   title: "Testing the Application",
      //   href: "/dev/testing_application",
      //   icon: CheckCircle2,
      // },
      {
        title: "Structure",
        href: "/dev/structure",
        icon: Network,
      },
      {
        title: "Issues",
        href: "/dev/issues",
        icon: Bug,
      },
      {
        title: "Database",
        href: "/dev/database",
        icon: Database,
      },
      {
        title: "Terminal",
        href: "/dev/terminal",
        icon: Terminal,
      },
      {
        title: "AI Assistant",
        href: "/dev/ai_assistant",
        icon: Bot,
      },
      {
        title: "Public Access",
        href: "/dev/public_access",
        icon: Globe,
      },
      {
        title: "VS Code Integration",
        href: "/dev/vs_code_integration",
        icon: FileCode,
      },
    ],
  },
];

export const portalSidebarNav: SidebarGroup[] = [
  {
    items: [
      {
        title: "Dashboard",
        href: "/portal/dashboard",
        icon: Home,
      },
      {
        title: "Multi-Language Support",
        href: "/portal/multilang",
        icon: Globe,
      },
      {
        title: "Workspace",
        href: "/portal/workspace",
        icon: FolderOpen,
      },
      {
        title: "API Keys & Usage",
        href: "/portal/api_keys_usages",
        icon: Key,
      },
      {
        title: "Users",
        href: "/portal/users",
        icon: Users,
      },
      {
        title: "Agent Skills",
        href: "/portal/agent_skills",
        icon: Bot,
      },
      {
        title: "Marketplace",
        href: "/portal/marketplace",
        icon: Store,
      },
      {
        title: "Usage & Analysis",
        href: "/portal/usage_and_analysis",
        icon: BarChart3,
      },
      {
        title: "Plans/Pricing",
        href: "/portal/plans",
        icon: FileText,
      },
      {
        title: "Billing",
        href: "/portal/billing",
        icon: CreditCard,
      },
      // {
      //   title: "Buy More Credits",
      //   href: "/portal/buy_more_credits",
      //   icon: Coins,
      // },
      {
        title: "Auto-Top Up",
        href: "/portal/auto_topup",
        icon: RefreshCw,
      },
      {
        title: "Support",
        href: "/portal/support",
        icon: Headphones,
      },
      {
        title: "Settings",
        href: "/portal/settings",
        icon: Settings,
      },
    ],
  },
];
