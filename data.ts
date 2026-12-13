import type {
  AppDef,
  AppId,
  KernelSettings,
  ProfileId,
  Settings,
  VFolder,
} from "./types";

export const DEFAULT_SETTINGS: Settings = {
  theme: "dark",
  accent: "#4cc2ff",
  wallpaper: "bloom",
  taskbarAlign: "center",
  transparency: true,
  animations: true,
  use24h: false,
  deviceName: "NOVA-STUDIO",
  brightness: 82,
  volume: 34,
  wifi: true,
  bluetooth: true,
  nightLight: false,
};

export const DEFAULT_KERNEL: KernelSettings = {
  profile: "balanced",
  quantum: 6,
  preemption: "full",
  gameMode: true,
  priorityBoost: 2,
  framePacing: true,
  vrr: true,
  hdr: false,
  shaderCache: true,
  drivers: { radv: true, vkd3d: true, zink: false, nine: false },
};

export const KERNEL_PRESETS: Record<Exclude<ProfileId, "custom">, Partial<KernelSettings>> = {
  balanced: {
    quantum: 6,
    preemption: "full",
    gameMode: true,
    priorityBoost: 2,
    framePacing: true,
    vrr: true,
    hdr: false,
    shaderCache: true,
    drivers: { radv: true, vkd3d: true, zink: false, nine: false },
  },
  esports: {
    quantum: 2,
    preemption: "full",
    gameMode: true,
    priorityBoost: 4,
    framePacing: true,
    vrr: true,
    hdr: false,
    shaderCache: true,
    drivers: { radv: true, vkd3d: true, zink: false, nine: false },
  },
  cinematic: {
    quantum: 10,
    preemption: "thread",
    gameMode: true,
    priorityBoost: 1,
    framePacing: false,
    vrr: true,
    hdr: true,
    shaderCache: true,
    drivers: { radv: true, vkd3d: true, zink: false, nine: false },
  },
};

export const PROFILE_LABEL: Record<ProfileId, string> = {
  balanced: "Balanced",
  esports: "Esports",
  cinematic: "Cinematic",
  custom: "Custom",
};

export const ACCENTS = [
  { name: "Nova blue", value: "#4cc2ff" },
  { name: "Ion violet", value: "#8b7bff" },
  { name: "Plasma", value: "#ff6b9d" },
  { name: "Aurora", value: "#3ddc97" },
  { name: "Solar", value: "#ffc857" },
  { name: "Copper", value: "#ff8a5c" },
  { name: "Glacier", value: "#8fd3ff" },
  { name: "Magma", value: "#ff5a5a" },
];

export const WALLPAPERS = [
  { id: "bloom", name: "Nova bloom", tint: "linear-gradient(140deg,#4cc2ff,#7b6cff 60%,#ff6b9d)" },
  { id: "aurora", name: "Aurora drift", tint: "linear-gradient(140deg,#1fd1a5,#3d7bff 55%,#9b5cff)" },
  { id: "ember", name: "Ember forge", tint: "linear-gradient(140deg,#ff9d5c,#ff5a7a 55%,#7b2cff)" },
  { id: "slate", name: "Graphite", tint: "linear-gradient(140deg,#5a6478,#232936 60%,#59657a)" },
  { id: "frost", name: "Frost light", tint: "linear-gradient(140deg,#dfeaff,#a8c8ff 55%,#f3d7ff)" },
];

export const APPS: AppDef[] = [
  {
    id: "kernel",
    name: "NovaGX Studio",
    subtitle: "Gaming kernel & GPU pipeline",
    w: 1080,
    h: 700,
    minW: 780,
    minH: 520,
  },
  { id: "explorer", name: "Files", subtitle: "Browse this device", w: 960, h: 600, minW: 620, minH: 420 },
  { id: "notepad", name: "Notes", subtitle: "Write something", w: 780, h: 560, minW: 460, minH: 320 },
  { id: "settings", name: "Settings", subtitle: "Tune NovaOS", w: 960, h: 660, minW: 700, minH: 480 },
  { id: "terminal", name: "Terminal", subtitle: "nova shell", w: 760, h: 520, minW: 460, minH: 300 },
  { id: "taskmgr", name: "Task Manager", subtitle: "Processes & performance", w: 900, h: 610, minW: 640, minH: 420 },
  { id: "calculator", name: "Calculator", subtitle: "Quick math", w: 380, h: 560, minW: 320, minH: 460 },
  { id: "photos", name: "Photos", subtitle: "Gallery", w: 840, h: 580, minW: 480, minH: 360 },
  {
    id: "browser",
    name: "Zephium",
    subtitle: "Web browser",
    w: 1040,
    h: 700,
    minW: 620,
    minH: 420,
  },
];

export const APP_MAP: Record<AppId, AppDef> = Object.fromEntries(
  APPS.map((a) => [a.id, a]),
) as Record<AppId, AppDef>;

export const PINNED: AppId[] = [
  "kernel",
  "explorer",
  "notepad",
  "terminal",
  "settings",
  "taskmgr",
  "calculator",
  "browser",
  "photos",
];

export const FOLDERS: VFolder[] = [
  {
    id: "desktop",
    name: "Desktop",
    items: [
      {
        id: "welcome",
        name: "Welcome to NovaOS.md",
        kind: "text",
        detail: "Markdown document",
        size: "4 KB",
        modified: "Today, 09:12",
        content:
          "# Welcome to NovaOS 11\n\nThis desktop is a fully interactive browser experience, not a bootable operating system image.\n\nWhat is real:\n- The window manager, start menu, files, notes and settings all work and persist in this browser.\n- The NovaGX Studio reads live simulated telemetry and applies its tuning knobs to that model.\n\nWhat is modelled:\n- The \"gaming kernel\" scheduler and Mesa3D driver stack are simulated. No Vulkan driver or kernel module is loaded.\n\nExplore NovaGX Studio from the taskbar to change scheduler quantum, preemption mode and the RADV / VKD3D pipeline, then run the benchmark.\n",
      },
      {
        id: "tuning-notes",
        name: "kernel-tuning.txt",
        kind: "text",
        detail: "Text document",
        size: "2 KB",
        modified: "Yesterday, 22:40",
        content:
          "NovaGX tuning notes\n-------------------\n\nScheduler quantum\n- 2-4 ms feels competitive in shooters. It trades a little average FPS for tighter 1% lows.\n- 8-12 ms is smoother for heavy simulation and open worlds.\n\nPreemption\n- full: the scheduler can always take a core back from a game thread. Best latency.\n- thread: cooperative hand-off inside a thread group. Cheaper, slightly slower to preempt.\n- off: benchmark only. Long frame times.\n\nGPU pipeline\n- RADV is the Vulkan driver. Keep it on for every game profile.\n- VKD3D-Proton translates Direct3D 12. Turning it off removes D3D12 games entirely.\n- Zink runs OpenGL on top of Vulkan. Useful on hybrid setups, adds a translation layer.\n- Gallium Nine is a legacy Direct3D 9 path. Only for old titles.\n\nAlways validate a profile with the built-in benchmark before shipping it.\n",
      },
      {
        id: "benchmark-csv",
        name: "benchmark-2026.csv",
        kind: "text",
        detail: "Spreadsheet",
        size: "1 KB",
        modified: "Dec 11, 18:05",
        content:
          "profile,preset,fps_avg,fps_1low,latency_ms,score\nbalanced,Balanced,164,128,4.1,9170\nesports,Esports,238,191,2.9,13420\ncinematic,Cinematic,119,101,6.4,6640\n",
      },
    ],
  },
  {
    id: "documents",
    name: "Documents",
    items: [
      {
        id: "release-notes",
        name: "Release notes 1.0.4.txt",
        kind: "text",
        detail: "Text document",
        size: "3 KB",
        modified: "Today, 08:02",
        content:
          "NovaOS 11 · NovaGX 1.0.4\n\n- New performance studio with live frame pacing telemetry.\n- Scheduler quantum, preemption and priority boost are now user tunable per profile.\n- Added Mesa3D pipeline inspector (RADV, VKD3D-Proton, Zink, Gallium Nine).\n- Window snapping, taskbar alignment and accent-aware chrome.\n- Files, Notes and Settings now persist across reloads.\n\nKnown limits: the kernel and GPU layers are simulated for demonstration. No real hardware drivers are installed by a web page.\n",
      },
      {
        id: "driver-matrix",
        name: "mesa-driver-matrix.md",
        kind: "text",
        detail: "Markdown document",
        size: "5 KB",
        modified: "Dec 09, 14:21",
        content:
          "# Mesa3D driver matrix\n\n| Layer | Role | Recommended |\n|---|---|---|\n| RADV | Vulkan ICD for AMD | On |\n| VKD3D-Proton | D3D12 to Vulkan | On for D3D12 titles |\n| DXVK | D3D9/10/11 to Vulkan | Bundled with Proton |\n| Zink | OpenGL to Vulkan | Off unless needed |\n| Gallium Nine | D3D9 to Gallium | Legacy only |\n\nShader cache should stay enabled. Cold shader compiles are the biggest source of stutter in the first ten minutes of play.\n",
      },
      {
        id: "budget",
        name: "studio-build.csv",
        kind: "text",
        detail: "Spreadsheet",
        size: "2 KB",
        modified: "Dec 06, 11:30",
        content:
          "part,choice,note\ncpu,NovaCore 8c/16t,4.8 GHz boost\ngpu,Nova Radeon 16GB,RADV / Mesa 25.1\nram,32 GB DDR5-6000,CL30\nstorage,2 TB NVMe,7 GB/s\n",
      },
    ],
  },
  {
    id: "downloads",
    name: "Downloads",
    items: [
      {
        id: "novagx-pkg",
        name: "novagx-1.0.4.pkg",
        kind: "binary",
        detail: "Package",
        size: "184 MB",
        modified: "Today, 07:55",
      },
      {
        id: "iso",
        name: "novaos-11-x86_64.iso",
        kind: "binary",
        detail: "Disc image",
        size: "4.2 GB",
        modified: "Dec 10, 20:19",
      },
      {
        id: "changelog",
        name: "CHANGELOG.txt",
        kind: "text",
        detail: "Text document",
        size: "1 KB",
        modified: "Dec 10, 20:11",
        content:
          "1.0.4 - 13 Dec 2026\n- Kernel studio, first public preview.\n- Improved frame pacing model.\n- Fixed accent contrast on light theme.\n",
      },
    ],
  },
  {
    id: "pictures",
    name: "Pictures",
    items: [
      {
        id: "shot-aurora",
        name: "aurora-dusk.png",
        kind: "image",
        detail: "PNG image · 2560×1440",
        size: "3.4 MB",
        modified: "Yesterday, 19:44",
        gradient: "linear-gradient(150deg,#09122b 0%,#1b3f8f 38%,#7b4dd6 70%,#ff8fb8 100%)",
      },
      {
        id: "shot-neon",
        name: "neon-grid.png",
        kind: "image",
        detail: "PNG image · 2560×1440",
        size: "2.8 MB",
        modified: "Yesterday, 19:41",
        gradient:
          "linear-gradient(180deg,#050510 0%,#0b1b3d 48%,#123b6e 64%,#25d0ff 100%)",
      },
      {
        id: "shot-setup",
        name: "studio-setup.png",
        kind: "image",
        detail: "PNG image · 2560×1440",
        size: "5.1 MB",
        modified: "Dec 08, 21:12",
        gradient: "linear-gradient(135deg,#1d1f2b 0%,#3d2b63 45%,#ff7a59 100%)",
      },
    ],
  },
];

export const ALL_FILES = FOLDERS.flatMap((f) => f.items);
