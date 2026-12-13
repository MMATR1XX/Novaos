import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { ACCENTS, KERNEL_PRESETS, PROFILE_LABEL } from "../os/data";
import { useOS } from "../os/store";
import { predict } from "../os/telemetry";
import type { BenchResult, ProfileId } from "../os/types";
import { Icon } from "../components/Icon";
import { Btn, Meter, Ring, SettingRow, Slider, Sparkline, Switch } from "../components/ui";

type Tab = "overview" | "scheduler" | "gpu" | "benchmark";

const TABS: { id: Tab; label: string; icon: string }[] = [
  { id: "overview", label: "Overview", icon: "activity" },
  { id: "scheduler", label: "Scheduler", icon: "cpu" },
  { id: "gpu", label: "GPU stack", icon: "kernel" },
  { id: "benchmark", label: "Benchmark", icon: "gauge" },
];

export type BenchResultRecord = BenchResult;

function loadResults(): BenchResultRecord[] {
  try {
    const raw = localStorage.getItem("nova.benchmarks");
    if (raw) return (JSON.parse(raw) as BenchResultRecord[]).slice(0, 8);
  } catch {
    /* ignore */
  }
  return [];
}

function Kpi({
  label,
  value,
  unit,
  sub,
  accent,
  children,
}: {
  label: string;
  value: string | number;
  unit?: string;
  sub?: string;
  accent?: boolean;
  children?: ReactNode;
}) {
  return (
    <div className={`kpi${accent ? " kpi-accent" : ""}`}>
      <span className="kpi-label">{label}</span>
      <div className="kpi-value num">
        {value}
        {unit ? <span className="kpi-unit">{unit}</span> : null}
      </div>
      {sub ? <span className="kpi-sub">{sub}</span> : null}
      {children}
    </div>
  );
}

export function KernelStudio() {
  const { kernel, setKernel, applyProfile, metrics, fpsHistory, notify } = useOS();
  const [tab, setTab] = useState<Tab>("overview");
  const [bench, setBench] = useState<{ progress: number; samples: number[] } | null>(null);
  const [results, setResults] = useState<BenchResultRecord[]>(loadResults);
  const timerRef = useRef<number | null>(null);
  const metricsRef = useRef(metrics);
  metricsRef.current = metrics;
  const startedAt = useRef(Date.now());

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
    };
  }, []);

  const prediction = predict(kernel);
  const baseline = predict({
    ...kernel,
    quantum: 6,
    preemption: "full",
    framePacing: true,
    priorityBoost: 2,
  });
  const deltaPct = ((prediction.fps - baseline.fps) / baseline.fps) * 100;
  const activeDrivers = Object.values(kernel.drivers).filter(Boolean).length;

  const finishBench = (samples: number[]) => {
    const avg = Math.round(samples.reduce((a, b) => a + b, 0) / samples.length);
    const sorted = [...samples].sort((a, b) => a - b);
    const low = Math.round(sorted[Math.max(0, Math.floor(sorted.length * 0.01))] ?? avg);
    const result: BenchResultRecord = {
      id: `b-${Date.now()}`,
      profile: PROFILE_LABEL[kernel.profile],
      avg,
      low,
      latency: Number(prediction.latency.toFixed(1)),
      score: Math.round(avg * 52 + low * 14 - prediction.latency * 38),
      date: new Date().toLocaleDateString([], { month: "short", day: "numeric" }),
    };
    const next = [result, ...results].slice(0, 8);
    setResults(next);
    setBench(null);
    try {
      localStorage.setItem("nova.benchmarks", JSON.stringify(next));
    } catch {
      /* ignore */
    }
    notify(
      "Benchmark complete",
      `${avg} fps average · ${low} fps 1% low · ${result.score.toLocaleString()} pts`,
      "kernel",
    );
  };

  const runBench = () => {
    if (bench) return;
    const samples: number[] = [];
    setBench({ progress: 0, samples: [] });
    timerRef.current = window.setInterval(() => {
      samples.push(metricsRef.current.fps);
      const progress = Math.min(100, samples.length * 2.5);
      setBench({ progress, samples: [...samples] });
      if (progress >= 100 && timerRef.current) {
        window.clearInterval(timerRef.current);
        timerRef.current = null;
        finishBench(samples);
      }
    }, 150);
  };

  const uptimeMin = Math.max(1, Math.round((Date.now() - startedAt.current) / 60000));

  return (
    <div className="ks">
      <header className="ks-header">
        <div className="ks-brand">
          <span className="ks-logo">
            <Icon name="kernel" size={26} />
          </span>
          <div>
            <h2>NovaGX Studio</h2>
            <span className="ks-sub">Kernel 1.0.4-novagx · Mesa 25.1 stack · session {uptimeMin}m</span>
          </div>
        </div>
        <div className="ks-live">
          <span className="live-dot" />
          Live telemetry
        </div>
      </header>

      <div className="ks-profilebar">
        <div className="profile-chips" role="group" aria-label="Kernel profile">
          {(["balanced", "esports", "cinematic"] as ProfileId[]).map((p) => (
            <button
              key={p}
              type="button"
              className={kernel.profile === p ? "active" : ""}
              aria-pressed={kernel.profile === p}
              onClick={() => applyProfile(p)}
            >
              {PROFILE_LABEL[p]}
            </button>
          ))}
          <span className={`profile-chip custom${kernel.profile === "custom" ? " active" : ""}`}>
            {kernel.profile === "custom" ? "Custom" : "Tuned"}
          </span>
        </div>
        <div className="row ks-gamemode">
          <span className="tiny muted">Game mode</span>
          <Switch checked={kernel.gameMode} onChange={(v) => setKernel({ gameMode: v })} label="Game mode" />
        </div>
      </div>

      <nav className="ks-tabs" role="tablist" aria-label="Studio sections">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={tab === t.id}
            className={tab === t.id ? "active" : ""}
            onClick={() => setTab(t.id)}
          >
            <Icon name={t.icon} size={15} />
            {t.label}
          </button>
        ))}
      </nav>

      <div className="ks-body">
        {tab === "overview" ? (
          <div className="ks-pane">
            <div className="kpi-grid">
              <Kpi
                label="Average frame rate"
                value={metrics.fps}
                unit="fps"
                sub={`${metrics.frameMs.toFixed(2)} ms frame budget`}
                accent
              >
                <Sparkline data={fpsHistory} height={44} />
              </Kpi>
              <Kpi label="1% low" value={metrics.low} unit="fps" sub={`${Math.round((metrics.low / metrics.fps) * 100)}% of average`}>
                <div className="kpi-bar">
                  <Meter value={(metrics.low / 300) * 100} tone="ok" height={5} />
                </div>
              </Kpi>
              <Kpi label="Input latency" value={metrics.latency.toFixed(1)} unit="ms" sub="click to photon (modelled)">
                <div className="kpi-bar">
                  <Meter value={Math.min(100, metrics.latency * 8)} tone="warn" height={5} />
                </div>
              </Kpi>
              <Kpi label="Render score" value={prediction.score.toLocaleString()} sub={PROFILE_LABEL[kernel.profile] + " profile"}>
                <div className="kpi-bar">
                  <Meter value={(prediction.score / 16000) * 100} height={5} />
                </div>
              </Kpi>
            </div>

            <div className="ks-grid two">
              <section className="panel">
                <div className="panel-head">
                  <div>
                    <h3>Frame pacing</h3>
                    <span className="tiny muted">Rolling 40 seconds · 900 ms sample window</span>
                  </div>
                  <div className="legend">
                    <span><i className="dot accent" /> FPS</span>
                    <span><i className="dot ok" /> 1% low</span>
                  </div>
                </div>
                <div className="chart-wrap">
                  <Sparkline data={fpsHistory} height={148} />
                  <div className="chart-meta">
                    <span className="num accent-text">{Math.max(...fpsHistory)} <em>peak</em></span>
                    <span className="num">{metrics.low} <em>1% low</em></span>
                    <span className="num">{metrics.frameMs.toFixed(1)} <em>ms</em></span>
                  </div>
                </div>
              </section>

              <section className="panel gpu-summary">
                <div className="panel-head">
                  <div>
                    <h3>GPU</h3>
                    <span className="tiny muted">Nova Radeon 16 GB · RADV</span>
                  </div>
                  <span className={`tag${kernel.drivers.radv ? " ok" : " danger"}`}>
                    {kernel.drivers.radv ? "Driver loaded" : "Driver off"}
                  </span>
                </div>
                <div className="gpu-ring-row">
                  <Ring value={metrics.gpu} size={96} sub="utilised" />
                  <div className="gpu-facts">
                    <div><span>VRAM</span><b className="num">{metrics.vram.toFixed(1)} / 16 GB</b></div>
                    <div><span>Temp</span><b className="num">{metrics.gpuTemp} °C</b></div>
                    <div><span>Board power</span><b className="num">{metrics.power} W</b></div>
                  </div>
                </div>
                <div className="gpu-bar">
                  <span className="tiny muted">VRAM pressure</span>
                  <Meter value={(metrics.vram / 16) * 100} height={6} />
                </div>
              </section>
            </div>

            <div className="ks-grid two">
              <section className="panel">
                <div className="panel-head">
                  <div>
                    <h3>CPU cores</h3>
                    <span className="tiny muted">NovaCore 8c / 16t · {metrics.cpuAvg}% total</span>
                  </div>
                  <span className="tag">{metrics.cpuTemp} °C</span>
                </div>
                <div className="cores">
                  {metrics.cores.map((load, i) => (
                    <div className="core" key={i}>
                      <span className="core-name">Core {i + 1}</span>
                      <Meter value={load} height={7} />
                      <span className="core-val num">{load}%</span>
                    </div>
                  ))}
                </div>
              </section>

              <section className="panel">
                <div className="panel-head">
                  <div>
                    <h3>Kernel decisions</h3>
                    <span className="tiny muted">What the scheduler is doing right now</span>
                  </div>
                </div>
                <ul className="decision-list">
                  <li>
                    <Icon name="zap" size={15} />
                    <span>
                      <b>Quantum {kernel.quantum} ms</b> · {kernel.preemption} preemption
                    </span>
                  </li>
                  <li>
                    <Icon name="gamepad" size={15} />
                    <span>
                      {kernel.gameMode ? "Game threads boosted above background tasks" : "Game boost disabled"} · priority +{kernel.priorityBoost}
                    </span>
                  </li>
                  <li>
                    <Icon name="gauge" size={15} />
                    <span>
                      {kernel.framePacing ? "Frame pacer holding a steady 6.7 ms cadence" : "Frame pacer off · tearing risk on 60 Hz"}
                    </span>
                  </li>
                  <li>
                    <Icon name="kernel" size={15} />
                    <span>
                      {activeDrivers} GPU layers active · {kernel.shaderCache ? "shader cache warm" : "cold shader compiles"}
                    </span>
                  </li>
                </ul>
                <div className="ks-inline-actions">
                  <Btn variant="secondary" size="sm" onClick={() => setTab("scheduler")} icon={<Icon name="sliders" size={14} />}>
                    Tune scheduler
                  </Btn>
                  <Btn variant="ghost" size="sm" onClick={() => setTab("benchmark")} icon={<Icon name="play" size={12} />}>
                    Run benchmark
                  </Btn>
                </div>
              </section>
            </div>

            <p className="ks-note">
              <Icon name="info" size={14} />
              Telemetry is generated by the NovaGX model in this browser. The tuning controls change the model’s
              frame budget; they do not load a real kernel module or GPU driver.
            </p>
          </div>
        ) : null}

        {tab === "scheduler" ? (
          <div className="ks-pane">
            <div className="ks-grid split">
              <section className="panel">
                <div className="panel-head">
                  <div>
                    <h3>CPU scheduler</h3>
                    <span className="tiny muted">NovaGX preemptive fair scheduler</span>
                  </div>
                  <span className="tag accent">Quantum {kernel.quantum} ms</span>
                </div>

                <div className="tune-block">
                  <div className="tune-head">
                    <div>
                      <b>Scheduler quantum</b>
                      <span>Time slice before a game thread can be preempted.</span>
                    </div>
                    <span className="tune-value num">{kernel.quantum} ms</span>
                  </div>
                  <Slider
                    value={kernel.quantum}
                    min={1}
                    max={16}
                    label="Scheduler quantum"
                    onChange={(v) => setKernel({ quantum: v })}
                  />
                  <div className="scale"><span>1 ms · reactive</span><span>16 ms · throughput</span></div>
                </div>

                <div className="tune-block">
                  <div className="tune-head">
                    <div>
                      <b>Preemption</b>
                      <span>How aggressively the kernel interrupts running threads.</span>
                    </div>
                  </div>
                  <div className="segmented" role="group" aria-label="Preemption">
                    {(["off", "thread", "full"] as const).map((p) => (
                      <button
                        key={p}
                        type="button"
                        className={kernel.preemption === p ? "active" : ""}
                        onClick={() => setKernel({ preemption: p })}
                      >
                        {p === "off" ? "Off" : p === "thread" ? "Thread" : "Full"}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="tune-block">
                  <div className="tune-head">
                    <div>
                      <b>Foreground priority boost</b>
                      <span>Extra weight given to the focused game window.</span>
                    </div>
                    <span className="tune-value num">+{kernel.priorityBoost}</span>
                  </div>
                  <Slider
                    value={kernel.priorityBoost}
                    min={0}
                    max={4}
                    label="Priority boost"
                    onChange={(v) => setKernel({ priorityBoost: v })}
                  />
                </div>

                <div className="tune-toggles">
                  <SettingRow
                    title="Frame pacing"
                    desc="Spaces frame submission for steadier frame times."
                    icon={<Icon name="gauge" size={16} />}
                  >
                    <Switch checked={kernel.framePacing} onChange={(v) => setKernel({ framePacing: v })} label="Frame pacing" />
                  </SettingRow>
                  <SettingRow
                    title="Game mode"
                    desc="Boosts interactive workloads over background tasks."
                    icon={<Icon name="gamepad" size={16} />}
                  >
                    <Switch checked={kernel.gameMode} onChange={(v) => setKernel({ gameMode: v })} label="Game mode" />
                  </SettingRow>
                </div>
              </section>

              <div className="ks-side">
                <section className="panel">
                  <div className="panel-head">
                    <div>
                      <h3>Projected impact</h3>
                      <span className="tiny muted">Model output, not hardware measurement</span>
                    </div>
                  </div>
                  <div className="impact">
                    <div>
                      <span>Average</span>
                      <b className="num">{Math.round(prediction.fps)} fps</b>
                      <Meter value={(prediction.fps / 320) * 100} />
                    </div>
                    <div>
                      <span>1% low</span>
                      <b className="num">{Math.round(prediction.low)} fps</b>
                      <Meter value={(prediction.low / 300) * 100} tone="ok" />
                    </div>
                    <div>
                      <span>Latency</span>
                      <b className="num">{prediction.latency.toFixed(1)} ms</b>
                      <Meter value={Math.min(100, prediction.latency * 9)} tone="warn" />
                    </div>
                  </div>
                  <div className="compare">
                    <span className="eyebrow">Versus Balanced</span>
                    <span className={`delta${deltaPct >= 0 ? " up" : " down"}`}>
                      {deltaPct >= 0 ? "+" : ""}
                      {deltaPct.toFixed(1)}% average FPS
                    </span>
                  </div>
                </section>

                <section className="panel">
                  <h3>Recommended</h3>
                  <p className="panel-copy">
                    {kernel.preemption === "off" || kernel.quantum > 12
                      ? "Long quanta and preemption off add latency. Esports tightens 1% lows without sacrificing much average frame rate."
                      : kernel.quantum <= 3
                        ? "Very tight quanta. Great for shooters, slightly chatty for simulation or strategy games."
                        : "A balanced slice. Try Esports for competitive titles or Cinematic when HDR and image quality matter more."}
                  </p>
                  <div className="row wrap">
                    <Btn
                      variant="primary"
                      size="sm"
                      onClick={() => {
                        applyProfile("esports");
                        notify("Esports profile applied", "Quantum 2 ms · full preemption · shader cache warm.", "kernel");
                      }}
                      icon={<Icon name="zap" size={13} />}
                    >
                      Apply Esports
                    </Btn>
                    <Btn variant="secondary" size="sm" onClick={() => applyProfile("balanced")}>
                      Reset balanced
                    </Btn>
                  </div>
                </section>
              </div>
            </div>
          </div>
        ) : null}

        {tab === "gpu" ? (
          <div className="ks-pane">
            <div className="ks-grid split">
              <section className="panel">
                <div className="panel-head">
                  <div>
                    <h3>Mesa3D pipeline</h3>
                    <span className="tiny muted">Translation layers between game and display</span>
                  </div>
                  <span className={`tag${kernel.drivers.radv ? " ok" : " danger"}`}>
                    {activeDrivers} / 4 layers
                  </span>
                </div>

                <div className="pipeline">
                  <div className="pipe-layer fixed">
                    <span className="pipe-icon"><Icon name="gamepad" size={16} /></span>
                    <div>
                      <b>Game runtime</b>
                      <span>Direct3D 12 / Vulkan · Proton 9</span>
                    </div>
                    <span className="tag">Game</span>
                  </div>
                  <div className="pipe-link" />
                  <div className={`pipe-layer${kernel.drivers.vkd3d ? " on" : ""}`}>
                    <span className="pipe-icon"><Icon name="zap" size={16} /></span>
                    <div>
                      <b>VKD3D-Proton</b>
                      <span>Direct3D 12 → Vulkan translator</span>
                    </div>
                    <Switch checked={kernel.drivers.vkd3d} onChange={(v) => setKernel({ drivers: { vkd3d: v } })} label="VKD3D-Proton" />
                  </div>
                  <div className="pipe-link" />
                  <div className={`pipe-layer${kernel.drivers.radv ? " on" : ""}`}>
                    <span className="pipe-icon"><Icon name="kernel" size={16} /></span>
                    <div>
                      <b>RADV · Mesa 25.1</b>
                      <span>Vulkan ICD · required for every game profile</span>
                    </div>
                    <Switch checked={kernel.drivers.radv} onChange={(v) => setKernel({ drivers: { radv: v } })} label="RADV driver" />
                  </div>
                  <div className="pipe-link" />
                  <div className="pipe-layer fixed">
                    <span className="pipe-icon"><Icon name="monitor" size={16} /></span>
                    <div>
                      <b>Display compositor</b>
                      <span>VRR {kernel.vrr ? "on" : "off"} · HDR {kernel.hdr ? "on" : "off"} · 240 Hz</span>
                    </div>
                    <span className="tag">{kernel.hdr ? "HDR" : "SDR"}</span>
                  </div>
                </div>

                <div className="extra-layers">
                  <div className={`pipe-layer${kernel.drivers.zink ? " on" : ""}`}>
                    <span className="pipe-icon"><Icon name="refresh" size={16} /></span>
                    <div>
                      <b>Zink</b>
                      <span>OpenGL on top of Vulkan</span>
                    </div>
                    <Switch checked={kernel.drivers.zink} onChange={(v) => setKernel({ drivers: { zink: v } })} label="Zink" />
                  </div>
                  <div className={`pipe-layer${kernel.drivers.nine ? " on" : ""}`}>
                    <span className="pipe-icon"><Icon name="drive" size={16} /></span>
                    <div>
                      <b>Gallium Nine</b>
                      <span>Legacy Direct3D 9 path</span>
                    </div>
                    <Switch checked={kernel.drivers.nine} onChange={(v) => setKernel({ drivers: { nine: v } })} label="Gallium Nine" />
                  </div>
                  <div className="pipe-layer fixed">
                    <span className="pipe-icon"><Icon name="shield" size={16} /></span>
                    <div>
                      <b>DXVK</b>
                      <span>Direct3D 9/10/11 → Vulkan · bundled</span>
                    </div>
                    <span className="tag ok">Ready</span>
                  </div>
                </div>
              </section>

              <div className="ks-side">
                <section className="panel">
                  <div className="panel-head">
                    <div>
                      <h3>Display features</h3>
                      <span className="tiny muted">Applied to the compositor</span>
                    </div>
                  </div>
                  <div className="tune-toggles">
                    <SettingRow title="Variable refresh" desc="Match presentation to the panel." icon={<Icon name="monitor" size={16} />}>
                      <Switch checked={kernel.vrr} onChange={(v) => setKernel({ vrr: v })} label="Variable refresh rate" />
                    </SettingRow>
                    <SettingRow title="HDR output" desc="Wider colour volume, small frame cost." icon={<Icon name="sun" size={16} />}>
                      <Switch checked={kernel.hdr} onChange={(v) => setKernel({ hdr: v })} label="HDR" />
                    </SettingRow>
                    <SettingRow title="Shader cache" desc="Keep compiled pipelines warm." icon={<Icon name="memory" size={16} />}>
                      <Switch checked={kernel.shaderCache} onChange={(v) => setKernel({ shaderCache: v })} label="Shader cache" />
                    </SettingRow>
                  </div>
                </section>

                <section className={`panel pipeline-health${kernel.drivers.radv ? "" : " bad"}`}>
                  <div className="health-head">
                    <span className="health-dot" />
                    <div>
                      <b>{kernel.drivers.radv ? "Pipeline healthy" : "Vulkan driver missing"}</b>
                      <span>
                        {kernel.drivers.radv
                          ? kernel.drivers.vkd3d
                            ? "All Direct3D 12 titles can present through RADV."
                            : "Only native Vulkan titles will launch; D3D12 games stop."
                          : "Enable RADV to render anything. Average FPS is capped hard without it."}
                      </span>
                    </div>
                  </div>
                  <div className="health-grid">
                    <div><span>Active layers</span><b className="num">{activeDrivers}/4</b></div>
                    <div><span>Est. FPS</span><b className="num">{Math.round(prediction.fps)}</b></div>
                    <div><span>VRAM</span><b className="num">{metrics.vram.toFixed(1)} GB</b></div>
                  </div>
                  <p className="tiny muted">
                    Driver toggles affect the simulation only. A browser cannot load Mesa or claim your GPU.
                  </p>
                </section>
              </div>
            </div>
          </div>
        ) : null}

        {tab === "benchmark" ? (
          <div className="ks-pane">
            <div className="ks-grid split">
              <section className="panel bench-panel">
                <div className="panel-head">
                  <div>
                    <h3>FrameForge benchmark</h3>
                    <span className="tiny muted">1080p · Ultra · 3 passes · ~6 seconds</span>
                  </div>
                  <span className="tag">Simulated</span>
                </div>
                <div className="bench-hero">
                  <div>
                    <span className="eyebrow">Last score</span>
                    <div className="bench-score num">
                      {results[0] ? results[0].score.toLocaleString() : "—"}
                      <span>pts</span>
                    </div>
                  </div>
                  <div className="bench-meta">
                    <div><span>Profile</span><b>{results[0]?.profile ?? PROFILE_LABEL[kernel.profile]}</b></div>
                    <div><span>Average</span><b className="num">{results[0]?.avg ?? prediction.fps} fps</b></div>
                    <div><span>1% low</span><b className="num">{results[0]?.low ?? Math.round(prediction.low)} fps</b></div>
                  </div>
                </div>

                {bench ? (
                  <div className="bench-run">
                    <div className="bench-run-head">
                      <span>
                        <span className="live-dot" /> Rendering pass {Math.max(1, Math.ceil((bench.progress / 100) * 3))} of 3
                      </span>
                      <b className="num">{Math.round(bench.progress)}%</b>
                    </div>
                    <div className="progress">
                      <span style={{ width: `${bench.progress}%` }} />
                    </div>
                    <Sparkline data={bench.samples.length > 1 ? bench.samples : fpsHistory} height={92} />
                    <span className="tiny muted">{bench.samples.length} frames sampled from the live model</span>
                  </div>
                ) : (
                  <div className="bench-idle">
                    <p className="panel-copy">
                      Exercises the current scheduler and Mesa3D pipeline settings, samples the live frame rate and
                      stores the result locally. Tune the scheduler, then compare.
                    </p>
                    <Btn variant="primary" onClick={runBench} icon={<Icon name="play" size={13} />}>
                      Run benchmark
                    </Btn>
                    <span className="tiny muted">No GPU is stressed. This is a model, and that is intentional.</span>
                  </div>
                )}

                <div className="bench-history">
                  <div className="row between">
                    <span className="eyebrow">History</span>
                    {results.length > 0 ? (
                      <button
                        type="button"
                        className="link-btn"
                        onClick={() => {
                          setResults([]);
                          localStorage.removeItem("nova.benchmarks");
                        }}
                      >
                        Clear
                      </button>
                    ) : null}
                  </div>
                  {results.length === 0 ? (
                    <div className="empty-line">No runs yet. Your first result will appear here.</div>
                  ) : (
                    <table className="bench-table">
                      <thead>
                        <tr>
                          <th>Date</th>
                          <th>Profile</th>
                          <th className="r">Avg</th>
                          <th className="r">1% low</th>
                          <th className="r">Score</th>
                        </tr>
                      </thead>
                      <tbody>
                        {results.map((r) => (
                          <tr key={r.id}>
                            <td>{r.date}</td>
                            <td>{r.profile}</td>
                            <td className="r num">{r.avg}</td>
                            <td className="r num">{r.low}</td>
                            <td className="r num strong">{r.score.toLocaleString()}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </div>
              </section>

              <div className="ks-side">
                <section className="panel">
                  <h3>Profile presets</h3>
                  <div className="preset-list">
                    {(["balanced", "esports", "cinematic"] as const).map((p) => (
                      <button
                        key={p}
                        type="button"
                        className={`preset${kernel.profile === p ? " active" : ""}`}
                        onClick={() => applyProfile(p)}
                      >
                        <span className="preset-dot" style={{ background: ACCENTS[p === "balanced" ? 0 : p === "esports" ? 3 : 1].value }} />
                        <span>
                          <b>{PROFILE_LABEL[p]}</b>
                          <small>{KERNEL_PRESETS[p].quantum} ms quantum · {KERNEL_PRESETS[p].preemption} preemption</small>
                        </span>
                        {kernel.profile === p ? <Icon name="check" size={14} /> : null}
                      </button>
                    ))}
                  </div>
                </section>
                <section className="panel">
                  <h3>Active configuration</h3>
                  <dl className="config-list">
                    <div><dt>Quantum</dt><dd className="num">{kernel.quantum} ms</dd></div>
                    <div><dt>Preemption</dt><dd>{kernel.preemption}</dd></div>
                    <div><dt>Priority boost</dt><dd className="num">+{kernel.priorityBoost}</dd></div>
                    <div><dt>Frame pacing</dt><dd>{kernel.framePacing ? "On" : "Off"}</dd></div>
                    <div><dt>Driver stack</dt><dd>{activeDrivers} active</dd></div>
                    <div><dt>HDR / VRR</dt><dd>{kernel.hdr ? "HDR" : "SDR"} · {kernel.vrr ? "VRR" : "Fixed"}</dd></div>
                  </dl>
                </section>
              </div>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
