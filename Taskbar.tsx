import { useEffect, useState } from "react";
import { APP_MAP, PINNED } from "../os/data";
import { useOS } from "../os/store";
import type { AppId } from "../os/types";
import { Icon } from "./Icon";
import { CalendarFlyout, QuickSettings } from "./QuickSettings";
import { StartMenu } from "./StartMenu";

export function Taskbar() {
  const { windows, openApp, focusWindow, minimizeWindow, settings, metrics } = useOS();
  const [panel, setPanel] = useState<null | "start" | "quick" | "cal">(null);
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 15000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setPanel(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const running = Array.from(new Set(windows.map((w) => w.appId)));
  const taskbarApps = [...PINNED, ...running.filter((id) => !PINNED.includes(id))];
  const topZ = Math.max(0, ...windows.map((w) => w.z));

  const toggleApp = (appId: AppId) => {
    const wins = windows.filter((w) => w.appId === appId);
    if (wins.length === 0) {
      openApp(appId);
      return;
    }
    const top = [...wins].sort((a, b) => b.z - a.z)[0];
    if (top.minimized) {
      focusWindow(top.id);
    } else if (top.z === topZ) {
      minimizeWindow(top.id);
    } else {
      focusWindow(top.id);
    }
  };

  const togglePanel = (next: "start" | "quick" | "cal") => {
    setPanel((p) => (p === next ? null : next));
  };

  const time = now.toLocaleTimeString([], {
    hour: "numeric",
    minute: "2-digit",
    hour12: !settings.use24h,
  });
  const date = now.toLocaleDateString([], { month: "numeric", day: "numeric", year: "numeric" });

  return (
    <>
      {panel ? <div className="panel-scrim" onPointerDown={() => setPanel(null)} /> : null}
      {panel === "start" ? <StartMenu onClose={() => setPanel(null)} /> : null}
      {panel === "quick" ? <QuickSettings onClose={() => setPanel(null)} /> : null}
      {panel === "cal" ? <CalendarFlyout /> : null}

      <footer className="taskbar" aria-label="Taskbar">
        <button type="button" className="tb-widget" onClick={() => openApp("kernel")}>
          <span className="tb-widget-icon">
            <Icon name="gamepad" size={16} />
          </span>
          <span className="tb-widget-copy">
            <b>NovaGX</b>
            <span>{metrics.fps} fps</span>
          </span>
          <span className="tb-widget-pill">On</span>
        </button>

        <div className={`tb-apps ${settings.taskbarAlign}`}>
          <button
            type="button"
            className={`tb-start${panel === "start" ? " open" : ""}`}
            aria-label="Start"
            aria-expanded={panel === "start"}
            onClick={() => togglePanel("start")}
          >
            <Icon name="start" size={19} />
          </button>
          <button
            type="button"
            className="tb-search"
            onClick={() => {
              setPanel("start");
            }}
          >
            <Icon name="search" size={15} />
            <span>Search</span>
          </button>
          <span className="tb-sep" />
          {taskbarApps.map((id) => {
            const isOpen = running.includes(id);
            const appWins = windows.filter((w) => w.appId === id);
            const active = appWins.some((w) => !w.minimized && w.z === topZ);
            return (
              <button
                key={id}
                type="button"
                className={`tb-btn${isOpen ? " open" : ""}${active ? " active" : ""}`}
                aria-label={APP_MAP[id].name}
                title={APP_MAP[id].name}
                onClick={() => toggleApp(id)}
              >
                <Icon name={id} size={24} />
                <span className={`tb-dot${active ? " active" : ""}`} />
              </button>
            );
          })}
        </div>

        <div className="tb-tray">
          <button
            type="button"
            className="tray-btn"
            aria-label="Network"
            onClick={() => setPanel("quick")}
          >
            <Icon name="wifi" size={16} />
          </button>
          <button
            type="button"
            className="tray-btn"
            aria-label="Volume"
            onClick={() => setPanel("quick")}
          >
            <Icon name="volume" size={16} />
          </button>
          <button
            type="button"
            className={`tray-group${panel === "quick" ? " active" : ""}`}
            aria-label="Network, sound and battery"
            onClick={() => togglePanel("quick")}
          >
            <Icon name="battery" size={18} />
            <span className="tray-battery">86%</span>
          </button>
          <button
            type="button"
            className={`tray-clock${panel === "cal" ? " active" : ""}`}
            aria-label="Date and time"
            onClick={() => togglePanel("cal")}
          >
            <span>{time}</span>
            <span>{date}</span>
          </button>
          <button
            type="button"
            className={`tray-btn bell${panel === "quick" ? " active" : ""}`}
            aria-label="Notifications"
            onClick={() => setPanel("quick")}
          >
            <Icon name="bell" size={16} />
            <span className="bell-dot" />
          </button>
        </div>
      </footer>
    </>
  );
}

export function Toasts() {
  const { toasts, dismissToast, openApp } = useOS();
  return (
    <div className="toast-stack" aria-live="polite">
      {toasts.map((t) => (
        <div className="toast" key={t.id}>
          <button
            type="button"
            className="toast-body"
            onClick={() => {
              if (t.appId) openApp(t.appId);
              dismissToast(t.id);
            }}
          >
            <span className="toast-icon">
              <Icon name={t.appId ?? "info"} size={20} />
            </span>
            <span className="toast-copy">
              <b>{t.title}</b>
              <span>{t.body}</span>
            </span>
          </button>
          <button
            type="button"
            className="toast-close"
            aria-label="Dismiss notification"
            onClick={() => dismissToast(t.id)}
          >
            <Icon name="close" size={13} />
          </button>
        </div>
      ))}
    </div>
  );
}
