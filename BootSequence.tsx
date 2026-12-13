import { useEffect, useState } from "react";
import { Icon } from "./Icon";

type Stage = "firmware" | "menu" | "kernel";

const POST = [
  "Nova UEFI Firmware 2.41 · x86_64",
  "CPU  NovaCore 8c/16t @ 4.8 GHz",
  "Memory test · 32768 MB .......... OK",
  "PCIe  Nova Radeon 16 GB · link x16",
  "NVMe  NovaDrive 2 TB · firmware 4.2",
  "USB   Nova Hub · 4 ports · 2 devices",
  "Secure boot: keys verified (simulated)",
];

const LOG = [
  "[    0.000000] NovaGX 1.0.4-novagx booting · cmdline: quiet splash novagx=on",
  "[    0.014082] ACPI: RSDP 0x00000000BF7FE014 · 32 entries",
  "[    0.061201] smp: Brought up 8 nodes, 16 threads",
  "[    0.122110] novagx: scheduler ready · quantum 6 ms · preemption full",
  "[    0.198403] pci 0000:03:00.0: Nova Radeon 16 GB [1002:744c]",
  "[    0.264771] amdgpu: RADV/Vulkan 1.3 ICD registered · Mesa 25.1",
  "[    0.301552] vkd3d-proton: D3D12 translation layer online",
  "[    0.348909] novagx: shader cache mounted · 128 MB warm",
  "[    0.410226] nova-compositor: 2560x1440 @ 240 Hz · VRR · HDR SDR",
  "[    0.462004] nova-shell: session starter · user nova",
  "[    0.501338] [  OK  ] Reached target Nova Desktop",
];

const ENTRIES = [
  {
    id: "normal",
    label: "NovaOS 11 · NovaGX kernel",
    desc: "Full desktop · hardware acceleration (simulated)",
    tag: "default",
  },
  {
    id: "safe",
    label: "NovaOS 11 · Safe video mode",
    desc: "Software rendering · animations and blur disabled",
    tag: "",
  },
  {
    id: "recovery",
    label: "NovaGX Recovery Console",
    desc: "Scheduler defaults, driver rollback, shell access",
    tag: "",
  },
  {
    id: "memtest",
    label: "Nova Memory Diagnostic",
    desc: "Scans all 32 GB · takes about 2 minutes",
    tag: "",
  },
];

export function BootSequence({ onDone, quick = false }: { onDone: () => void; quick?: boolean }) {
  const [stage, setStage] = useState<Stage>(quick ? "kernel" : "firmware");
  const [postIndex, setPostIndex] = useState(0);
  const [selected, setSelected] = useState(0);
  const [countdown, setCountdown] = useState(5);
  const [logIndex, setLogIndex] = useState(0);
  const [safe, setSafe] = useState(false);

  // firmware POST, one line at a time
  useEffect(() => {
    if (stage !== "firmware") return;
    if (postIndex < POST.length) {
      const t = window.setTimeout(() => setPostIndex((n) => n + 1), 115);
      return () => window.clearTimeout(t);
    }
    const t = window.setTimeout(() => setStage("menu"), 420);
    return () => window.clearTimeout(t);
  }, [stage, postIndex]);

  // boot menu countdown
  useEffect(() => {
    if (stage !== "menu") return;
    if (countdown <= 0) {
      setStage("kernel");
      return;
    }
    const t = window.setTimeout(() => setCountdown((c) => c - 1), 700);
    return () => window.clearTimeout(t);
  }, [stage, countdown]);

  // kernel log
  useEffect(() => {
    if (stage !== "kernel") return;
    if (logIndex < LOG.length) {
      const t = window.setTimeout(() => setLogIndex((n) => n + 1), 90);
      return () => window.clearTimeout(t);
    }
    const t = window.setTimeout(onDone, 480);
    return () => window.clearTimeout(t);
  }, [stage, logIndex, onDone]);

  // keyboard
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onDone();
        return;
      }
      if (stage !== "menu") return;
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        setSelected((s) =>
          e.key === "ArrowDown" ? (s + 1) % ENTRIES.length : (s - 1 + ENTRIES.length) % ENTRIES.length,
        );
        setCountdown(5);
      }
      if (e.key === "Enter") {
        e.preventDefault();
        setSafe(ENTRIES[selected].id === "safe");
        setStage("kernel");
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [stage, selected, onDone]);

  const choose = () => {
    setSafe(ENTRIES[selected].id === "safe");
    setStage("kernel");
  };

  if (stage === "firmware") {
    return (
      <div className="bootseq firmware">
        <div className="post-head">
          <div className="post-brand">
            <span className="post-mark">
              <Icon name="start" size={20} />
            </span>
            NOVA SYSTEMS
          </div>
          <span className="post-version">UEFI 2.41</span>
        </div>
        <div className="post-lines">
          {POST.slice(0, postIndex).map((line, i) => (
            <div className="post-line" key={i}>
              <span className="dim">{String(i).padStart(2, "0")}</span>
              <span>{line}</span>
              <span className="ok">OK</span>
            </div>
          ))}
          {postIndex >= POST.length ? (
            <div className="post-line prompt">
              <span className="dim">▸</span> Press <b>Del</b> for setup · <b>F8</b> for boot menu ·{" "}
              <b>Esc</b> to skip
            </div>
          ) : null}
        </div>
        <div className="post-foot">
          <span>Scanning boot devices…</span>
          <button type="button" onClick={onDone}>
            Skip
          </button>
        </div>
      </div>
    );
  }

  if (stage === "menu") {
    return (
      <div className="bootseq menu">
        <div className="menu-panel">
          <div className="bm-head">
            <div className="bm-brand">
              <span className="bm-mark">
                <Icon name="start" size={22} />
              </span>
              <div>
                <b>NovaOS Boot Menu</b>
                <span>NOVA-STUDIO · UEFI 2.41</span>
              </div>
            </div>
            <span className="bm-timer">Auto-boot in {countdown}s</span>
          </div>
          <div className="bm-list" role="listbox" aria-label="Boot entries">
            {ENTRIES.map((entry, i) => (
              <button
                key={entry.id}
                type="button"
                role="option"
                aria-selected={selected === i}
                className={`bm-entry${selected === i ? " active" : ""}`}
                onMouseEnter={() => {
                  setSelected(i);
                  setCountdown(5);
                }}
                onClick={() => {
                  setSelected(i);
                  setSafe(entry.id === "safe");
                  setStage("kernel");
                }}
              >
                <span className="bm-icon">
                  <Icon
                    name={
                      entry.id === "recovery" ? "shield" : entry.id === "memtest" ? "memory" : "kernel"
                    }
                    size={18}
                  />
                </span>
                <span className="bm-copy">
                  <b>{entry.label}</b>
                  <span>{entry.desc}</span>
                </span>
                {entry.tag ? <span className="tag accent">{entry.tag}</span> : null}
              </button>
            ))}
          </div>
          <div className="bm-foot">
            <span>
              <b>↑ ↓</b> select
            </span>
            <span>
              <b>Enter</b> boot
            </span>
            <span>
              <b>Esc</b> skip sequence
            </span>
            <button type="button" className="bm-go" onClick={choose}>
              Boot selected
            </button>
          </div>
        </div>
        <p className="bm-note">
          Simulated firmware. This desktop runs in your browser — no disk or partition is modified.
        </p>
      </div>
    );
  }

  return (
    <div className="bootseq kernel">
      <div className="kl-head">
        <span className="kl-mark">
          <Icon name="start" size={18} />
        </span>
        <span>NovaOS 11</span>
        {safe ? <span className="tag">safe video</span> : null}
      </div>
      <div className="kl-body">
        {LOG.slice(0, logIndex).map((line, i) => (
          <div className="kl-line" key={i}>
            {line.includes("[  OK  ]") ? (
              <>
                <span className="ok">[  OK  ]</span>
                {line.replace("[    0.501338] [  OK  ]", "")}
              </>
            ) : (
              <>
                <span className="kl-time">{line.slice(0, 16)}</span>
                <span>{line.slice(16)}</span>
              </>
            )}
          </div>
        ))}
        {logIndex >= LOG.length ? (
          <div className="kl-line kl-done">
            <span className="live-dot" /> Starting Nova Shell…
          </div>
        ) : null}
      </div>
      <div className="kl-foot">
        <div className="kl-progress">
          <span style={{ width: `${(logIndex / LOG.length) * 100}%` }} />
        </div>
        <button type="button" onClick={onDone}>
          Skip
        </button>
      </div>
    </div>
  );
}
