import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import type { CSSProperties, ReactNode } from "react";
import { ALL_FILES, APP_MAP, DEFAULT_KERNEL, DEFAULT_SETTINGS, KERNEL_PRESETS } from "./data";
import { clamp, hexToRgb, predict, relativeLuminance, shade } from "./telemetry";
import type {
  AppId,
  KernelSettings,
  Metrics,
  NotificationItem,
  ProfileId,
  Settings,
  WindowProps,
  WinState,
} from "./types";

export type PowerState = "boot" | "on" | "restart" | "off";

export interface KernelPatch extends Partial<Omit<KernelSettings, "drivers">> {
  drivers?: Partial<KernelSettings["drivers"]>;
}

interface OSContextValue {
  settings: Settings;
  setSettings: (patch: Partial<Settings>) => void;
  resetSettings: () => void;
  kernel: KernelSettings;
  setKernel: (patch: KernelPatch) => void;
  applyProfile: (profile: ProfileId) => void;
  windows: WinState[];
  openApp: (appId: AppId, props?: WindowProps, opts?: { force?: boolean }) => void;
  closeWindow: (id: string) => void;
  minimizeWindow: (id: string) => void;
  toggleMaximize: (id: string) => void;
  focusWindow: (id: string) => void;
  updateWindow: (id: string, patch: Partial<WinState>) => void;
  notifications: NotificationItem[];
  toasts: NotificationItem[];
  notify: (title: string, body: string, appId?: AppId) => void;
  clearNotifications: () => void;
  dismissToast: (id: string) => void;
  metrics: Metrics;
  fpsHistory: number[];
  power: PowerState;
  restart: () => void;
  shutdown: () => void;
  powerOn: () => void;
  finishBoot: () => void;
}

const OSContext = createContext<OSContextValue | null>(null);

function readSettings(): Settings {
  try {
    const raw = localStorage.getItem("nova.settings");
    if (raw) return { ...DEFAULT_SETTINGS, ...(JSON.parse(raw) as Partial<Settings>) };
  } catch {
    /* ignore corrupt state */
  }
  return DEFAULT_SETTINGS;
}

function readKernel(): KernelSettings {
  try {
    const raw = localStorage.getItem("nova.kernel");
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<KernelSettings>;
      return {
        ...DEFAULT_KERNEL,
        ...parsed,
        drivers: { ...DEFAULT_KERNEL.drivers, ...(parsed.drivers ?? {}) },
      };
    }
  } catch {
    /* ignore corrupt state */
  }
  return DEFAULT_KERNEL;
}

function baseMetrics(kernel: KernelSettings): Metrics {
  const p = predict(kernel);
  return {
    fps: Math.round(p.fps),
    frameMs: Number(p.frameMs.toFixed(2)),
    low: Math.round(p.low),
    latency: Number(p.latency.toFixed(1)),
    gpu: Math.round(p.gpu),
    vram: 6.1,
    gpuTemp: 58,
    cpuTemp: 47,
    power: 182,
    cores: [34, 22, 27, 19, 41, 16, 23, 30],
    cpuAvg: 27,
    ram: 9.4,
  };
}

export function OSProvider({ children }: { children: ReactNode }) {
  const [settings, setSettingsState] = useState<Settings>(readSettings);
  const [kernel, setKernelState] = useState<KernelSettings>(readKernel);
  const [windows, setWindows] = useState<WinState[]>([]);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [toasts, setToasts] = useState<NotificationItem[]>([]);
  const [metrics, setMetrics] = useState<Metrics>(() => baseMetrics(readKernel()));
  const [fpsHistory, setFpsHistory] = useState<number[]>(() => {
    const base = predict(readKernel()).fps;
    return Array.from({ length: 44 }, (_, i) => Math.round(base * (0.93 + 0.07 * Math.sin(i / 3.4))));
  });
  const [power, setPower] = useState<PowerState>(() =>
    sessionStorage.getItem("nova.booted") ? "on" : "boot",
  );

  const zRef = useRef(30);
  const kernelRef = useRef(kernel);
  const windowsRef = useRef(windows);
  kernelRef.current = kernel;
  windowsRef.current = windows;

  useEffect(() => {
    try {
      localStorage.setItem("nova.settings", JSON.stringify(settings));
    } catch {
      /* storage may be unavailable */
    }
  }, [settings]);

  useEffect(() => {
    try {
      localStorage.setItem("nova.kernel", JSON.stringify(kernel));
    } catch {
      /* storage may be unavailable */
    }
  }, [kernel]);

  // boot sequence advances itself inside <BootSequence />

  // ----- telemetry loop -------------------------------------------------
  useEffect(() => {
    const tick = () => {
      const k = kernelRef.current;
      const p = predict(k);
      const winCount = windowsRef.current.filter((w) => w.appId === "kernel").length;
      const load = Math.min(0.5, windowsRef.current.length * 0.048) - winCount * 0.01;
      const phase = performance.now() / 1600;
      const wobble = Math.sin(phase) * 0.022 + (Math.random() - 0.5) * 0.03;
      const fps = clamp(p.fps * (1 - load) * (1 + wobble), 16, 430);
      const low = clamp(fps * p.lowRatio * (0.98 + Math.random() * 0.03), 10, 420);
      const cores = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
        const hot = k.gameMode && i < 4 ? 18 : 0;
        return Math.round(clamp(20 + load * 60 + hot + Math.random() * 22 + Math.sin(phase + i) * 9, 3, 99));
      });
      const cpuAvg = Math.round(cores.reduce((a, b) => a + b, 0) / cores.length);
      const gpu = Math.round(clamp(p.gpu + wobble * 60 + (k.hdr ? 4 : 0), 12, 100));
      setMetrics({
        fps: Math.round(fps),
        frameMs: Number((1000 / fps).toFixed(2)),
        low: Math.round(low),
        latency: Number(clamp(p.latency + Math.random() * 0.25, 0.8, 20).toFixed(1)),
        gpu,
        vram: Number((5.4 + (gpu / 100) * 2.2 + Math.random() * 0.3).toFixed(1)),
        gpuTemp: Math.round(46 + (gpu / 100) * 26),
        cpuTemp: Math.round(39 + (cpuAvg / 100) * 32),
        power: Math.round(105 + (gpu / 100) * 125),
        cores,
        cpuAvg,
        ram: Number((8.6 + windowsRef.current.length * 0.32 + Math.random() * 0.4).toFixed(1)),
      });
      setFpsHistory((h) => [...h.slice(-43), Math.round(fps)]);
    };
    tick();
    const id = window.setInterval(tick, 900);
    return () => window.clearInterval(id);
  }, []);

  // ----- settings & kernel ---------------------------------------------
  const setSettings = useCallback((patch: Partial<Settings>) => {
    setSettingsState((s) => ({ ...s, ...patch }));
  }, []);

  const resetSettings = useCallback(() => setSettingsState(DEFAULT_SETTINGS), []);

  const setKernel = useCallback((patch: KernelPatch) => {
    setKernelState((k) => {
      const { drivers: driverPatch, ...rest } = patch;
      return {
        ...k,
        ...rest,
        profile: patch.profile ?? "custom",
        drivers: { ...k.drivers, ...driverPatch },
      };
    });
  }, []);

  const applyProfile = useCallback((profile: ProfileId) => {
    if (profile === "custom") {
      setKernelState((k) => ({ ...k, profile: "custom" }));
      return;
    }
    const preset = KERNEL_PRESETS[profile];
    setKernelState((k) => ({
      ...k,
      ...preset,
      profile,
      drivers: { ...k.drivers, ...(preset.drivers ?? {}) },
    }));
  }, []);

  // ----- windows --------------------------------------------------------
  const focusWindow = useCallback((id: string) => {
    setWindows((ws) =>
      ws.map((w) => (w.id === id ? { ...w, minimized: false, z: ++zRef.current } : w)),
    );
  }, []);

  const openApp = useCallback(
    (appId: AppId, props?: WindowProps, opts?: { force?: boolean }) => {
      const def = APP_MAP[appId];
      const file = props?.fileId ? ALL_FILES.find((f) => f.id === props.fileId) : undefined;
      const title =
        appId === "notepad" && file ? file.name.replace(/\.(md|txt|csv)$/i, "") : def.name;

      let openId = "";
      setWindows((ws) => {
        const match = ws.find(
          (w) =>
            w.appId === appId &&
            (!props?.fileId || w.props?.fileId === props.fileId) &&
            !opts?.force,
        );
        if (match) {
          openId = match.id;
          return ws.map((w) =>
            w.id === match.id
              ? { ...w, minimized: false, z: ++zRef.current, props: { ...w.props, ...props } }
              : w,
          );
        }
        const vw = window.innerWidth;
        const vh = window.innerHeight;
        const w = Math.min(def.w, vw - 48);
        const h = Math.min(def.h, vh - 96);
        const offset = (ws.length % 5) * 26;
        const id = `${appId}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
        openId = id;
        return [
          ...ws,
          {
            id,
            appId,
            title,
            x: Math.max(10, Math.round((vw - w) / 2 - 40 + offset)),
            y: Math.max(10, Math.round((vh - h) / 2 - 44 + offset)),
            w,
            h,
            z: ++zRef.current,
            minimized: false,
            maximized: false,
            props,
          },
        ];
      });
      return openId;
    },
    [],
  );

  const closeWindow = useCallback((id: string) => {
    setWindows((ws) => ws.filter((w) => w.id !== id));
  }, []);

  const minimizeWindow = useCallback((id: string) => {
    setWindows((ws) => ws.map((w) => (w.id === id ? { ...w, minimized: true } : w)));
  }, []);

  const toggleMaximize = useCallback((id: string) => {
    setWindows((ws) =>
      ws.map((w) => {
        if (w.id !== id) return w;
        if (w.maximized) {
          return { ...w, maximized: false, ...(w.prev ?? {}), prev: undefined, z: ++zRef.current };
        }
        return {
          ...w,
          prev: { x: w.x, y: w.y, w: w.w, h: w.h },
          maximized: true,
          z: ++zRef.current,
        };
      }),
    );
  }, []);

  const updateWindow = useCallback((id: string, patch: Partial<WinState>) => {
    setWindows((ws) => ws.map((w) => (w.id === id ? { ...w, ...patch } : w)));
  }, []);

  // ----- notifications --------------------------------------------------
  const notify = useCallback((title: string, body: string, appId?: AppId) => {
    const item: NotificationItem = {
      id: `n-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      title,
      body,
      appId,
      time: Date.now(),
    };
    setNotifications((ns) => [item, ...ns].slice(0, 16));
    setToasts((ts) => [...ts, item].slice(-3));
    window.setTimeout(() => {
      setToasts((ts) => ts.filter((t) => t.id !== item.id));
    }, 5600);
  }, []);

  const clearNotifications = useCallback(() => setNotifications([]), []);
  const dismissToast = useCallback((id: string) => {
    setToasts((ts) => ts.filter((t) => t.id !== id));
  }, []);

  // ----- power ----------------------------------------------------------
  const restart = useCallback(() => {
    setWindows([]);
    setPower("restart");
  }, []);

  const finishBoot = useCallback(() => {
    sessionStorage.setItem("nova.booted", "1");
    setPower("on");
  }, []);

  const shutdown = useCallback(() => {
    setWindows([]);
    setPower("off");
  }, []);

  const powerOn = useCallback(() => {
    sessionStorage.removeItem("nova.booted");
    setPower("boot");
  }, []);

  // ----- chrome variables ----------------------------------------------
  const [r, g, b] = hexToRgb(settings.accent);
  const accentText =
    settings.theme === "light"
      ? shade(settings.accent, relativeLuminance(settings.accent) > 0.4 ? 0.62 : 1.35)
      : settings.accent;
  const accentInk = relativeLuminance(settings.accent) > 0.55 ? "#04121c" : "#ffffff";

  const style = {
    "--accent": settings.accent,
    "--accent-rgb": `${r}, ${g}, ${b}`,
    "--accent-ink": accentInk,
    "--accent-text": accentText,
    "--wallpaper": settings.wallpaper,
    "--brightness": String(0.55 + (settings.brightness / 100) * 0.45),
  } as CSSProperties;

  const value = useMemo<OSContextValue>(
    () => ({
      settings,
      setSettings,
      resetSettings,
      kernel,
      setKernel,
      applyProfile,
      windows,
      openApp,
      closeWindow,
      minimizeWindow,
      toggleMaximize,
      focusWindow,
      updateWindow,
      notifications,
      toasts,
      notify,
      clearNotifications,
      dismissToast,
      metrics,
      fpsHistory,
      power,
      restart,
      shutdown,
      powerOn,
      finishBoot,
    }),
    [
      settings,
      setSettings,
      resetSettings,
      kernel,
      setKernel,
      applyProfile,
      windows,
      openApp,
      closeWindow,
      minimizeWindow,
      toggleMaximize,
      focusWindow,
      updateWindow,
      notifications,
      toasts,
      notify,
      clearNotifications,
      dismissToast,
      metrics,
      fpsHistory,
      power,
      restart,
      shutdown,
      powerOn,
      finishBoot,
    ],
  );

  return (
    <OSContext.Provider value={value}>
      <div
        className="os-root"
        data-theme={settings.theme}
        data-night={settings.nightLight ? "on" : "off"}
        data-transparency={settings.transparency ? "on" : "off"}
        data-animations={settings.animations ? "on" : "off"}
        style={style}
      >
        {children}
      </div>
    </OSContext.Provider>
  );
}

export function useOS() {
  const ctx = useContext(OSContext);
  if (!ctx) throw new Error("useOS must be used inside OSProvider");
  return ctx;
}
