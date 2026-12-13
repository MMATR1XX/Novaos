import { useEffect, useRef, useState } from "react";
import { ALL_FILES, APPS, APP_MAP, WALLPAPERS } from "../os/data";
import { useOS } from "../os/store";
import type { AppId } from "../os/types";

type LineKind = "out" | "cmd" | "err" | "ok" | "muted";
interface Line {
  id: number;
  kind: LineKind;
  text: string;
}

const ALIASES: Record<string, AppId> = {
  files: "explorer",
  explorer: "explorer",
  notes: "notepad",
  notepad: "notepad",
  settings: "settings",
  terminal: "terminal",
  term: "terminal",
  task: "taskmgr",
  taskmgr: "taskmgr",
  calc: "calculator",
  calculator: "calculator",
  photos: "photos",
  kernel: "kernel",
  studio: "kernel",
  novagx: "kernel",
};

const WELCOME = [
  "NovaOS 11 [Version 1.0.4-novagx]",
  "(c) Nova Systems · Mesa3D pipeline modelled in-browser",
  "",
  "Type 'help' for commands. Try 'neofetch', 'perf' or 'open kernel'.",
];

let lineId = 0;
const nextId = () => ++lineId;

export function Terminal() {
  const { openApp, notify, metrics, kernel, settings, setSettings, restart, shutdown } = useOS();
  const [lines, setLines] = useState<Line[]>(
    WELCOME.map((text) => ({ id: nextId(), kind: "out" as const, text })),
  );
  const [value, setValue] = useState("");
  const [history, setHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight });
  }, [lines]);

  const push = (kind: LineKind, text: string) => {
    setLines((ls) => [...ls, { id: nextId(), kind, text }]);
  };

  const run = (raw: string) => {
    const input = raw.trim();
    if (!input) return;
    push("cmd", input);
    setHistory((h) => [input, ...h]);
    setHistoryIndex(-1);
    const [cmd, ...rest] = input.split(/\s+/);
    const arg = rest.join(" ");

    switch (cmd.toLowerCase()) {
      case "help":
        push(
          "out",
          [
            "help                 show this list",
            "neofetch             system summary",
            "perf                 live kernel telemetry",
            "open <app>           launch an app",
            "apps                 list apps",
            "cat <file>           print a text file",
            "theme <dark|light>   switch appearance",
            "accent <#hex|name>   set accent colour",
            "wallpaper <id>       set desktop wallpaper",
            "kernel               show scheduler settings",
            "bench                open the benchmark tab hint",
            "restart / shutdown   power controls",
            "clear                clear the screen",
          ].join("\n"),
        );
        break;
      case "neofetch":
        push(
          "ok",
          [
            "      ██  ██       nova@studio",
            "    ██  ██         ------------",
            "  ██  ██           OS: NovaOS 11 (browser experience)",
            "    ██  ██         Kernel: NovaGX 1.0.4-novagx (simulated)",
            "      ██  ██       Desktop: Nova Shell",
            `                   WM: Nova compositor · ${settings.theme} theme`,
            `                   CPU: NovaCore 8c/16t @ ${metrics.cpuAvg}% load`,
            `                   GPU: Nova Radeon 16 GB · RADV (model) · ${metrics.gpu}%`,
            `                   Memory: ${metrics.ram.toFixed(1)} GB / 32 GB`,
          ].join("\n"),
        );
        break;
      case "perf":
        push(
          "ok",
          [
            `fps        ${metrics.fps} avg · ${metrics.low} 1% low · ${metrics.frameMs.toFixed(2)} ms`,
            `latency    ${metrics.latency.toFixed(1)} ms (modelled)`,
            `gpu        ${metrics.gpu}% · ${metrics.gpuTemp}°C · ${metrics.power} W · ${metrics.vram.toFixed(1)} GB VRAM`,
            `scheduler  quantum ${kernel.quantum} ms · ${kernel.preemption} preemption · boost +${kernel.priorityBoost}`,
            `profile    ${kernel.profile} · game mode ${kernel.gameMode ? "on" : "off"}`,
          ].join("\n"),
        );
        break;
      case "apps":
        push("out", APPS.map((a) => `${a.id.padEnd(12)} ${a.name}`).join("\n"));
        break;
      case "open": {
        const id = ALIASES[arg.toLowerCase()];
        if (!id) {
          push("err", `open: unknown app '${arg}'. Try 'apps'.`);
          break;
        }
        openApp(id);
        push("ok", `launching ${APP_MAP[id].name}…`);
        break;
      }
      case "cat": {
        const file = ALL_FILES.find(
          (f) => f.id === arg.toLowerCase() || f.name.toLowerCase().includes(arg.toLowerCase()),
        );
        if (!file) push("err", `cat: ${arg || "(nothing)"}: no such file`);
        else if (file.kind !== "text" || !file.content) push("err", `cat: ${file.name}: binary file`);
        else push("out", file.content);
        break;
      }
      case "theme":
        if (arg === "dark" || arg === "light") {
          setSettings({ theme: arg });
          push("ok", `appearance set to ${arg}`);
        } else push("err", "theme: expected 'dark' or 'light'");
        break;
      case "accent": {
        if (!arg) {
          push("err", "accent: expected a hex colour or accent name");
          break;
        }
        const accent = arg.startsWith("#")
          ? arg
          : arg === "blue"
            ? "#4cc2ff"
            : arg === "violet"
              ? "#8b7bff"
              : arg === "pink"
                ? "#ff6b9d"
                : arg === "green"
                  ? "#3ddc97"
                  : "";
        if (!/^#[0-9a-f]{6}$/i.test(accent)) {
          push("err", "accent: invalid colour. Example: accent #8b7bff");
          break;
        }
        setSettings({ accent });
        push("ok", `accent set to ${accent}`);
        break;
      }
      case "wallpaper": {
        const wall = WALLPAPERS.find((w) => w.id === arg.toLowerCase());
        if (!wall) {
          push("err", `wallpaper: choose ${WALLPAPERS.map((w) => w.id).join(", ")}`);
          break;
        }
        setSettings({ wallpaper: wall.id });
        push("ok", `wallpaper set to ${wall.name}`);
        break;
      }
      case "kernel":
        push(
          "out",
          [
            `quantum      ${kernel.quantum} ms`,
            `preemption   ${kernel.preemption}`,
            `priority     +${kernel.priorityBoost}`,
            `pacing       ${kernel.framePacing ? "on" : "off"}`,
            `drivers      ${Object.entries(kernel.drivers)
              .filter(([, v]) => v)
              .map(([k]) => k)
              .join(", ") || "none"}`,
          ].join("\n"),
        );
        break;
      case "bench":
        openApp("kernel");
        push("ok", "NovaGX Studio opened · switch to the Benchmark tab and run FrameForge.");
        notify("Terminal", "Studio opened. The Benchmark tab is ready.", "kernel");
        break;
      case "clear":
        setLines([]);
        break;
      case "date":
        push("out", new Date().toString());
        break;
      case "whoami":
        push("out", "nova · local administrator");
        break;
      case "uname":
        push("out", "NovaOS 11.0.22631 nova-shell x86_64 NovaGX/1.0.4 (browser)");
        break;
      case "echo":
        push("out", arg || "");
        break;
      case "restart":
        push("ok", "restarting NovaOS…");
        restart();
        break;
      case "shutdown":
        push("ok", "shutting down…");
        shutdown();
        break;
      case "sudo":
        push("err", "nice try. NovaOS does not grant root to a terminal demo.");
        break;
      default:
        push("err", `nova: command not found: ${cmd}. Type 'help'.`);
    }
  };

  return (
    <div
      className="app term"
      onClick={() => inputRef.current?.focus()}
      role="log"
      aria-label="Terminal"
    >
      <div className="term-scroll" ref={scrollRef}>
        {lines.map((line) => (
          <div className={`term-line ${line.kind}`} key={line.id}>
            {line.kind === "cmd" ? (
              <>
                <span className="term-prompt">nova@studio</span>
                <span className="term-path"> ~ </span>
                <span className="term-sigil">%</span> <span>{line.text}</span>
              </>
            ) : (
              <span>{line.text}</span>
            )}
          </div>
        ))}
        <div className="term-input-row">
          <span className="term-prompt">nova@studio</span>
          <span className="term-path"> ~ </span>
          <span className="term-sigil">%</span>
          <input
            ref={inputRef}
            className="term-input"
            value={value}
            autoFocus
            spellCheck={false}
            autoComplete="off"
            aria-label="Terminal input"
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                run(value);
                setValue("");
              } else if (e.key === "ArrowUp") {
                e.preventDefault();
                if (!history.length) return;
                const next = Math.min(history.length - 1, historyIndex + 1);
                setHistoryIndex(next);
                setValue(history[next]);
              } else if (e.key === "ArrowDown") {
                e.preventDefault();
                const next = historyIndex - 1;
                if (next < 0) {
                  setHistoryIndex(-1);
                  setValue("");
                } else {
                  setHistoryIndex(next);
                  setValue(history[next]);
                }
              }
            }}
          />
        </div>
      </div>
    </div>
  );
}
