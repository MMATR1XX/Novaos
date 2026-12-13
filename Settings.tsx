import { useState } from "react";
import { ACCENTS, KERNEL_PRESETS, PROFILE_LABEL, WALLPAPERS } from "../os/data";
import { useOS } from "../os/store";
import type { ProfileId, WinState } from "../os/types";
import { Icon } from "../components/Icon";
import { Btn, Meter, SettingRow, Slider, Switch } from "../components/ui";

type Section = "system" | "personalization" | "kernel" | "about";

const NAV: { id: Section; label: string; icon: string }[] = [
  { id: "system", label: "System", icon: "monitor" },
  { id: "personalization", label: "Personalization", icon: "palette" },
  { id: "kernel", label: "NovaGX kernel", icon: "kernel" },
  { id: "about", label: "About", icon: "info" },
];

export function Settings({ win }: { win?: WinState }) {
  const {
    settings,
    setSettings,
    resetSettings,
    kernel,
    setKernel,
    applyProfile,
    openApp,
    notify,
    restart,
    metrics,
  } = useOS();
  const [section, setSection] = useState<Section>(
    win?.props?.folder === "personalization" ? "personalization" : "system",
  );
  const [checking, setChecking] = useState(false);

  const checkUpdates = () => {
    setChecking(true);
    window.setTimeout(() => {
      setChecking(false);
      notify("You're up to date", "NovaOS 11 · build 1.0.4-novagx is the latest preview.", "settings");
    }, 1200);
  };

  return (
    <div className="app settings-app">
      <aside className="set-nav">
        <button type="button" className="set-back" onClick={() => setSection("system")}>
          <span className="avatar sm">NR</span>
          <span>
            <b>Nova Ryder</b>
            <span>Local account</span>
          </span>
        </button>
        <nav aria-label="Settings sections">
          {NAV.map((n) => (
            <button
              key={n.id}
              type="button"
              className={section === n.id ? "active" : ""}
              onClick={() => setSection(n.id)}
              aria-current={section === n.id ? "page" : undefined}
            >
              <Icon name={n.icon} size={17} />
              {n.label}
            </button>
          ))}
        </nav>
        <div className="set-nav-foot">
          <span className="eyebrow">NovaOS 11</span>
          <span className="tiny muted">Pro · NovaGX build</span>
        </div>
      </aside>

      <div className="set-main">
        <div className="set-top">
          <h1>Settings</h1>
          <span className="tag">{NAV.find((n) => n.id === section)?.label}</span>
        </div>

        <div className="set-scroll">
          {section === "system" ? (
            <>
              <section className="device-card">
                <div className="device-art">
                  <Icon name="monitor" size={54} />
                  <span className="device-glow" />
                </div>
                <div className="device-copy">
                  <input
                    className="device-name"
                    value={settings.deviceName}
                    aria-label="Device name"
                    onChange={(e) => setSettings({ deviceName: e.target.value || "NOVA-STUDIO" })}
                  />
                  <span>NovaOS 11 Pro · NovaGX edition</span>
                  <div className="chips">
                    <span className="tag accent">Kernel 1.0.4</span>
                    <span className="tag">Mesa 25.1 (model)</span>
                    <span className="tag">x86_64</span>
                  </div>
                </div>
                <Btn
                  variant="secondary"
                  size="sm"
                  onClick={() => notify("Device renamed", `This device is now ${settings.deviceName}.`, "settings")}
                >
                  Rename
                </Btn>
              </section>

              <section className="set-card">
                <div className="set-card-head">
                  <h2>Device specifications</h2>
                  <button type="button" className="link-btn" onClick={() => setSection("about")}>
                    Full details <Icon name="chevronRight" size={12} />
                  </button>
                </div>
                <dl className="spec-list">
                  <div><dt>Processor</dt><dd>NovaCore 8c / 16t · 4.8 GHz</dd></div>
                  <div><dt>Installed RAM</dt><dd>32 GB DDR5-6000</dd></div>
                  <div><dt>Graphics</dt><dd>Nova Radeon 16 GB · RADV (modelled)</dd></div>
                  <div><dt>Display</dt><dd>27″ 2560×1440 · 240 Hz · VRR</dd></div>
                </dl>
                <div className="storage-block">
                  <div className="row between">
                    <span className="small">Local Disk (C:)</span>
                    <span className="tiny muted">812 GB free of 2.5 TB</span>
                  </div>
                  <Meter value={68} height={7} />
                </div>
              </section>

              <section className="set-card">
                <h2>Power &amp; behaviour</h2>
                <SettingRow title="24-hour clock" desc="Use 18:30 instead of 6:30 PM." icon={<Icon name="clock" size={16} />}>
                  <Switch checked={settings.use24h} onChange={(v) => setSettings({ use24h: v })} label="24-hour clock" />
                </SettingRow>
                <SettingRow title="Night light" desc="Warm tint across the desktop." icon={<Icon name="night" size={16} />}>
                  <Switch checked={settings.nightLight} onChange={(v) => setSettings({ nightLight: v })} label="Night light" />
                </SettingRow>
                <SettingRow title="System animations" desc="Window and menu transitions." icon={<Icon name="sliders" size={16} />}>
                  <Switch checked={settings.animations} onChange={(v) => setSettings({ animations: v })} label="Animations" />
                </SettingRow>
              </section>

              <section className="set-card">
                <div className="set-card-head">
                  <h2>Windows Update</h2>
                  <span className="tag ok">Up to date</span>
                </div>
                <div className="update-row">
                  <span className="update-ico"><Icon name="shield" size={22} /></span>
                  <div>
                    <b>You're up to date</b>
                    <span>Last checked today · build 1.0.4-novagx</span>
                  </div>
                  <Btn variant="secondary" size="sm" disabled={checking} onClick={checkUpdates}>
                    {checking ? "Checking…" : "Check for updates"}
                  </Btn>
                </div>
              </section>

              <section className="set-card">
                <h2>Power</h2>
                <div className="row wrap">
                  <Btn variant="secondary" icon={<Icon name="restart" size={14} />} onClick={restart}>
                    Restart
                  </Btn>
                  <Btn
                    variant="ghost"
                    icon={<Icon name="kernel" size={15} />}
                    onClick={() => openApp("kernel")}
                  >
                    Open NovaGX Studio
                  </Btn>
                </div>
              </section>
            </>
          ) : null}

          {section === "personalization" ? (
            <>
              <section className="set-preview">
                <div className={`mini-desktop wp-${settings.wallpaper}`}>
                  <div className="mini-window">
                    <span className="mini-title" />
                    <span className="mini-line" />
                    <span className="mini-line short" />
                    <span className="mini-accent" />
                  </div>
                  <div className="mini-taskbar">
                    <span /><span /><span /><span /><span />
                  </div>
                </div>
                <div className="preview-copy">
                  <span className="eyebrow">Live preview</span>
                  <h2>Make it yours</h2>
                  <p className="muted">
                    Theme, accent and wallpaper apply instantly to the desktop, taskbar, start menu and every built-in app.
                  </p>
                </div>
              </section>

              <section className="set-card">
                <h2>Background</h2>
                <div className="wallpaper-grid">
                  {WALLPAPERS.map((w) => (
                    <button
                      key={w.id}
                      type="button"
                      className={`wallpaper-option${settings.wallpaper === w.id ? " active" : ""}`}
                      onClick={() => setSettings({ wallpaper: w.id })}
                      aria-pressed={settings.wallpaper === w.id}
                    >
                      <span className="wp-thumb" style={{ background: w.tint }}>
                        <span className="wp-thumb-dots" />
                      </span>
                      <span className="wp-name">
                        {w.name}
                        {settings.wallpaper === w.id ? <Icon name="check" size={13} /> : null}
                      </span>
                    </button>
                  ))}
                </div>
              </section>

              <section className="set-card">
                <h2>Colours</h2>
                <div className="theme-cards">
                  <button
                    type="button"
                    className={`theme-card dark${settings.theme === "dark" ? " active" : ""}`}
                    onClick={() => setSettings({ theme: "dark" })}
                    aria-pressed={settings.theme === "dark"}
                  >
                    <span className="theme-thumb">
                      <span className="tt-side" /><span className="tt-main" />
                    </span>
                    <span>Dark</span>
                  </button>
                  <button
                    type="button"
                    className={`theme-card light${settings.theme === "light" ? " active" : ""}`}
                    onClick={() => setSettings({ theme: "light" })}
                    aria-pressed={settings.theme === "light"}
                  >
                    <span className="theme-thumb">
                      <span className="tt-side" /><span className="tt-main" />
                    </span>
                    <span>Light</span>
                  </button>
                </div>
                <div className="accent-grid">
                  {ACCENTS.map((a) => (
                    <button
                      key={a.value}
                      type="button"
                      className={`accent-choice${settings.accent === a.value ? " active" : ""}`}
                      onClick={() => setSettings({ accent: a.value })}
                      aria-pressed={settings.accent === a.value}
                    >
                      <span className="accent-swatch" style={{ background: a.value }}>
                        {settings.accent === a.value ? <Icon name="check" size={13} /> : null}
                      </span>
                      <span>{a.name}</span>
                    </button>
                  ))}
                </div>
              </section>

              <section className="set-card">
                <h2>Taskbar</h2>
                <SettingRow
                  title="Taskbar alignment"
                  desc="Centre app icons or pack them to the left."
                  icon={<Icon name="monitor" size={16} />}
                >
                  <div className="segmented sm" role="group" aria-label="Taskbar alignment">
                    <button
                      type="button"
                      className={settings.taskbarAlign === "center" ? "active" : ""}
                      onClick={() => setSettings({ taskbarAlign: "center" })}
                    >
                      Centre
                    </button>
                    <button
                      type="button"
                      className={settings.taskbarAlign === "left" ? "active" : ""}
                      onClick={() => setSettings({ taskbarAlign: "left" })}
                    >
                      Left
                    </button>
                  </div>
                </SettingRow>
                <SettingRow
                  title="Transparency effects"
                  desc="Acrylic materials on windows and flyouts."
                  icon={<Icon name="palette" size={16} />}
                >
                  <Switch
                    checked={settings.transparency}
                    onChange={(v) => setSettings({ transparency: v })}
                    label="Transparency"
                  />
                </SettingRow>
                <SettingRow
                  title="Animations"
                  desc="Slide and fade transitions across the shell."
                  icon={<Icon name="zap" size={16} />}
                >
                  <Switch
                    checked={settings.animations}
                    onChange={(v) => setSettings({ animations: v })}
                    label="Animations"
                  />
                </SettingRow>
              </section>
            </>
          ) : null}

          {section === "kernel" ? (
            <>
              <section className="kernel-hero-card">
                <div className="khc-icon"><Icon name="kernel" size={40} /></div>
                <div className="khc-copy">
                  <span className="eyebrow">NovaGX kernel</span>
                  <h2>{PROFILE_LABEL[kernel.profile]} profile</h2>
                  <p className="muted">
                    {metrics.fps} fps · {metrics.latency.toFixed(1)} ms latency · {kernel.quantum} ms quantum ·{" "}
                    {Object.values(kernel.drivers).filter(Boolean).length} GPU layers
                  </p>
                </div>
                <Btn variant="primary" onClick={() => openApp("kernel")} icon={<Icon name="gauge" size={14} />}>
                  Open Studio
                </Btn>
              </section>

              <section className="set-card">
                <h2>Profiles</h2>
                <div className="profile-cards">
                  {(["balanced", "esports", "cinematic"] as Exclude<ProfileId, "custom">[]).map((p) => (
                    <button
                      key={p}
                      type="button"
                      className={`profile-card${kernel.profile === p ? " active" : ""}`}
                      onClick={() => applyProfile(p)}
                      aria-pressed={kernel.profile === p}
                    >
                      <span className="profile-card-top">
                        <b>{PROFILE_LABEL[p]}</b>
                        {kernel.profile === p ? <span className="tag accent">Active</span> : null}
                      </span>
                      <span className="profile-card-desc">
                        {p === "balanced"
                          ? "Everyday default. 6 ms quantum, full preemption."
                          : p === "esports"
                            ? "Competitive frame times. 2 ms quantum, max boost."
                            : "Image quality first. 10 ms quantum, HDR on."}
                      </span>
                      <span className="profile-card-meta mono">
                        {KERNEL_PRESETS[p].quantum} ms · {KERNEL_PRESETS[p].preemption}
                      </span>
                    </button>
                  ))}
                </div>
              </section>

              <section className="set-card">
                <h2>Scheduler</h2>
                <div className="setting-row">
                  <div className="setting-copy">
                    <div className="setting-title">Quantum · {kernel.quantum} ms</div>
                    <div className="setting-desc">Smaller slices react faster; larger slices favour throughput.</div>
                  </div>
                  <div className="setting-slider">
                    <Slider value={kernel.quantum} min={1} max={16} onChange={(v) => setKernel({ quantum: v })} label="Quantum" />
                  </div>
                </div>
                <div className="setting-row">
                  <div className="setting-copy">
                    <div className="setting-title">Priority boost · +{kernel.priorityBoost}</div>
                    <div className="setting-desc">Weight for the focused game window.</div>
                  </div>
                  <div className="setting-slider">
                    <Slider value={kernel.priorityBoost} min={0} max={4} onChange={(v) => setKernel({ priorityBoost: v })} label="Priority boost" />
                  </div>
                </div>
                <SettingRow title="Game mode" desc="Prioritise interactive work." icon={<Icon name="gamepad" size={16} />}>
                  <Switch checked={kernel.gameMode} onChange={(v) => setKernel({ gameMode: v })} label="Game mode" />
                </SettingRow>
                <SettingRow title="Frame pacing" desc="Smooth cadence over raw peak FPS." icon={<Icon name="gauge" size={16} />}>
                  <Switch checked={kernel.framePacing} onChange={(v) => setKernel({ framePacing: v })} label="Frame pacing" />
                </SettingRow>
                <SettingRow title="Shader cache" desc="Avoid cold compiles mid-match." icon={<Icon name="memory" size={16} />}>
                  <Switch checked={kernel.shaderCache} onChange={(v) => setKernel({ shaderCache: v })} label="Shader cache" />
                </SettingRow>
              </section>

              <section className="set-card">
                <h2>Mesa3D pipeline</h2>
                <div className="pipe-flags">
                  {Object.entries(kernel.drivers).map(([key, on]) => (
                    <button
                      key={key}
                      type="button"
                      className={`pipe-flag${on ? " on" : ""}`}
                      onClick={() => setKernel({ drivers: { [key]: !on } })}
                    >
                      <Icon name={key === "radv" ? "kernel" : key === "vkd3d" ? "zap" : key === "zink" ? "refresh" : "drive"} size={15} />
                      <span>{key.toUpperCase()}</span>
                      <span className="pipe-flag-state">{on ? "On" : "Off"}</span>
                    </button>
                  ))}
                </div>
                <p className="set-note">
                  <Icon name="info" size={14} /> The kernel and Mesa layers shown here are a simulation. No driver
                  is loaded and no GPU is controlled by this page.
                </p>
              </section>
            </>
          ) : null}

          {section === "about" ? (
            <>
              <section className="about-hero">
                <div className="about-logo"><Icon name="start" size={44} /></div>
                <h2>NovaOS 11</h2>
                <span className="about-build">NovaGX edition · build 1.0.4-novagx</span>
                <p className="muted">
                  A Windows 11 inspired desktop shell with a tunable gaming kernel model, built as a browser experience.
                </p>
              </section>

              <section className="set-card">
                <h2>Specifications</h2>
                <dl className="spec-list two-col">
                  <div><dt>Device</dt><dd>{settings.deviceName}</dd></div>
                  <div><dt>Kernel</dt><dd className="mono">1.0.4-novagx</dd></div>
                  <div><dt>Desktop</dt><dd>Nova Shell · Nova compositor</dd></div>
                  <div><dt>Graphics stack</dt><dd>Mesa 25.1 · RADV · VKD3D-Proton (model)</dd></div>
                  <div><dt>Memory</dt><dd>32 GB · {metrics.ram.toFixed(1)} GB in use</dd></div>
                  <div><dt>Storage</dt><dd>2.5 TB NVMe</dd></div>
                  <div><dt>Display</dt><dd>240 Hz · VRR · HDR {kernel.hdr ? "on" : "off"}</dd></div>
                  <div><dt>Build date</dt><dd>13 Dec 2026</dd></div>
                </dl>
              </section>

              <section className="set-card honesty">
                <h2>What this build really is</h2>
                <p>
                  This is a self-contained web desktop. The windows, files, notes, settings, terminal and benchmark
                  all run in your browser and save locally. That part is real.
                </p>
                <p>
                  The “gaming kernel”, Mesa3D driver stack and hardware telemetry are simulated models. A web page
                  cannot boot an OS kernel, load a GPU driver, or run Windows applications. The built-in Nova apps
                  stand in for native software, and the tuning controls change the simulation so you can explore the
                  trade-offs.
                </p>
              </section>

              <section className="set-card">
                <h2>Reset</h2>
                <SettingRow
                  title="Reset preferences"
                  desc="Restore the default theme, accent, wallpaper and taskbar layout."
                  icon={<Icon name="refresh" size={16} />}
                >
                  <Btn
                    variant="secondary"
                    size="sm"
                    onClick={() => {
                      resetSettings();
                      notify("Preferences reset", "NovaOS 11 is back to its default look.", "settings");
                    }}
                  >
                    Reset
                  </Btn>
                </SettingRow>
              </section>
            </>
          ) : null}
        </div>
      </div>
    </div>
  );
}
