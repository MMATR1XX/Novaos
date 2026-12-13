export type ThemeMode = "dark" | "light";

export type AppId =
  | "kernel"
  | "explorer"
  | "notepad"
  | "settings"
  | "terminal"
  | "taskmgr"
  | "calculator"
  | "photos"
  | "browser";

export interface Settings {
  theme: ThemeMode;
  accent: string;
  wallpaper: string;
  taskbarAlign: "center" | "left";
  transparency: boolean;
  animations: boolean;
  use24h: boolean;
  deviceName: string;
  brightness: number;
  volume: number;
  wifi: boolean;
  bluetooth: boolean;
  nightLight: boolean;
}

export type ProfileId = "balanced" | "esports" | "cinematic" | "custom";

export interface DriverStack {
  radv: boolean;
  vkd3d: boolean;
  zink: boolean;
  nine: boolean;
}

export interface KernelSettings {
  profile: ProfileId;
  quantum: number;
  preemption: "off" | "thread" | "full";
  gameMode: boolean;
  priorityBoost: number;
  framePacing: boolean;
  vrr: boolean;
  hdr: boolean;
  shaderCache: boolean;
  drivers: DriverStack;
}

export interface AppDef {
  id: AppId;
  name: string;
  subtitle: string;
  w: number;
  h: number;
  minW: number;
  minH: number;
}

export interface WindowProps {
  fileId?: string;
  folder?: string;
}

export interface WinState {
  id: string;
  appId: AppId;
  title: string;
  x: number;
  y: number;
  w: number;
  h: number;
  z: number;
  minimized: boolean;
  maximized: boolean;
  prev?: { x: number; y: number; w: number; h: number };
  props?: WindowProps;
}

export interface NotificationItem {
  id: string;
  title: string;
  body: string;
  appId?: AppId;
  time: number;
}

export interface Metrics {
  fps: number;
  frameMs: number;
  low: number;
  latency: number;
  gpu: number;
  vram: number;
  gpuTemp: number;
  cpuTemp: number;
  power: number;
  cores: number[];
  cpuAvg: number;
  ram: number;
}

export interface BenchResult {
  id: string;
  profile: string;
  avg: number;
  low: number;
  latency: number;
  score: number;
  date: string;
}

export type FileKind = "text" | "image" | "binary";

export interface VFile {
  id: string;
  name: string;
  kind: FileKind;
  detail: string;
  size: string;
  modified: string;
  content?: string;
  gradient?: string;
}

export interface VFolder {
  id: string;
  name: string;
  items: VFile[];
}
