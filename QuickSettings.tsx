import { useState } from "react";
import { ACCENTS } from "../os/data";
import { useOS } from "../os/store";
import { Icon } from "./Icon";
import { Slider } from "./ui";

function timeAgo(t: number) {
  const diff = Math.max(0, Date.now() - t);
  const minutes = Math.floor(diff / 60000);
  if (minutes < 1) return "now";
  if (minutes < 60) return `${minutes}m`;
  const hours = Math.floor(minutes / 60);
  return `${hours}h`;
}

export function QuickSettings({ onClose }: { onClose: () => void }) {
  const { settings, setSettings, kernel, setKernel, metrics, notifications, clearNotifications, openApp } =
    useOS();

  const tiles = [
    {
      key: "wifi",
      label: settings.wifi ? "NovaNet" : "Wi-Fi off",
      icon: "wifi",
      active: settings.wifi,
      onClick: () => setSettings({ wifi: !settings.wifi }),
    },
    {
      key: "bt",
      label: "Bluetooth",
      icon: "bluetooth",
      active: settings.bluetooth,
      onClick: () => setSettings({ bluetooth: !settings.bluetooth }),
    },
    {
      key: "night",
      label: "Night light",
      icon: "night",
      active: settings.nightLight,
      onClick: () => setSettings({ nightLight: !settings.nightLight }),
    },
    {
      key: "game",
      label: "Game mode",
      icon: "gamepad",
      active: kernel.gameMode,
      onClick: () => setKernel({ gameMode: !kernel.gameMode }),
    },
  ];

  return (
    <div className="quick-panel" role="dialog" aria-label="Quick settings">
      <div className="qs-head">
        <div>
          <div className="qs-title">Quick settings</div>
          <div className="qs-sub">NovaOS 11 · {kernel.gameMode ? "Game mode active" : "Desktop mode"}</div>
        </div>
        <button type="button" className="icon-btn" aria-label="All settings" onClick={() => { openApp("settings"); onClose(); }}>
          <Icon name="pencil" size={16} />
        </button>
      </div>

      <div className="qs-tiles">
        {tiles.map((t) => (
          <button
            key={t.key}
            type="button"
            className={`qs-tile${t.active ? " on" : ""}`}
            aria-pressed={t.active}
            onClick={t.onClick}
          >
            <span className="qs-tile-icon">
              <Icon name={t.icon} size={19} />
            </span>
            <span className="qs-tile-label">{t.label}</span>
          </button>
        ))}
      </div>

      <div className="qs-sliders">
        <div className="qs-slider-row">
          <Icon name="sun" size={17} />
          <Slider
            value={settings.brightness}
            min={10}
            label="Brightness"
            onChange={(v) => setSettings({ brightness: v })}
          />
        </div>
        <div className="qs-slider-row">
          <Icon name="volume" size={17} />
          <Slider
            value={settings.volume}
            min={0}
            label="Volume"
            onChange={(v) => setSettings({ volume: v })}
          />
        </div>
      </div>

      <div className="qs-appearance">
        <div className="qs-theme-row">
          <div className="segmented sm" role="group" aria-label="Theme">
            <button
              type="button"
              className={settings.theme === "dark" ? "active" : ""}
              onClick={() => setSettings({ theme: "dark" })}
            >
              <Icon name="moon" size={13} /> Dark
            </button>
            <button
              type="button"
              className={settings.theme === "light" ? "active" : ""}
              onClick={() => setSettings({ theme: "light" })}
            >
              <Icon name="sun" size={13} /> Light
            </button>
          </div>
          <div className="accent-dots">
            {ACCENTS.slice(0, 6).map((a) => (
              <button
                key={a.value}
                type="button"
                className={`accent-dot${settings.accent === a.value ? " active" : ""}`}
                style={{ background: a.value }}
                aria-label={`Accent ${a.name}`}
                aria-pressed={settings.accent === a.value}
                onClick={() => setSettings({ accent: a.value })}
              />
            ))}
          </div>
        </div>
      </div>

      <button
        type="button"
        className="qs-kernel"
        onClick={() => {
          openApp("kernel");
          onClose();
        }}
      >
        <span className="qs-kernel-icon">
          <Icon name="kernel" size={22} />
        </span>
        <span className="qs-kernel-copy">
          <b>NovaGX Studio</b>
          <span>
            {metrics.fps} fps · {metrics.frameMs.toFixed(1)} ms · {metrics.gpu}% GPU
          </span>
        </span>
        <Icon name="chevronRight" size={15} className="dim" />
      </button>

      <div className="qs-notifications">
        <div className="qs-notif-head">
          <span>Notifications</span>
          {notifications.length > 0 ? (
            <button type="button" className="link-btn" onClick={clearNotifications}>
              Clear all
            </button>
          ) : null}
        </div>
        {notifications.length === 0 ? (
          <div className="qs-notif-empty">
            <Icon name="bell" size={16} /> You're all caught up
          </div>
        ) : (
          notifications.slice(0, 3).map((n) => (
            <div className="qs-notif" key={n.id}>
              <span className="qs-notif-icon">
                <Icon name={n.appId ?? "info"} size={16} />
              </span>
              <span className="qs-notif-copy">
                <b>{n.title}</b>
                <span>{n.body}</span>
              </span>
              <span className="qs-notif-time">{timeAgo(n.time)}</span>
            </div>
          ))
        )}
      </div>

      <div className="qs-footer">
        <span className="row">
          <Icon name="battery" size={18} />
          <span className="small">86%</span>
        </span>
        <span className="muted tiny">Simulated power</span>
        <button
          type="button"
          className="icon-btn"
          aria-label="Open Settings"
          onClick={() => {
            openApp("settings");
            onClose();
          }}
        >
          <Icon name="settings" size={18} />
        </button>
      </div>
    </div>
  );
}

export function CalendarFlyout() {
  const { settings } = useOS();
  const today = new Date();
  const [cursor, setCursor] = useState(new Date(today.getFullYear(), today.getMonth(), 1));
  const year = cursor.getFullYear();
  const month = cursor.getMonth();
  const firstDay = new Date(year, month, 1).getDay();
  const offset = (firstDay + 6) % 7;
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cells: (number | null)[] = [
    ...Array.from({ length: offset }, () => null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];
  while (cells.length % 7 !== 0) cells.push(null);

  return (
    <div className="calendar-panel" role="dialog" aria-label="Calendar">
      <div className="cal-head">
        <div>
          <div className="cal-time">
            {today.toLocaleTimeString([], {
              hour: "numeric",
              minute: "2-digit",
              hour12: !settings.use24h,
            })}
          </div>
          <div className="cal-date">
            {today.toLocaleDateString([], { weekday: "long", month: "long", day: "numeric" })}
          </div>
        </div>
        <button
          type="button"
          className="link-btn"
          onClick={() => setCursor(new Date(today.getFullYear(), today.getMonth(), 1))}
        >
          Today
        </button>
      </div>
      <div className="cal-month-row">
        <span className="cal-month">
          {cursor.toLocaleDateString([], { month: "long", year: "numeric" })}
        </span>
        <div className="row">
          <button
            type="button"
            className="icon-btn"
            aria-label="Previous month"
            onClick={() => setCursor(new Date(year, month - 1, 1))}
          >
            <Icon name="chevronLeft" size={15} />
          </button>
          <button
            type="button"
            className="icon-btn"
            aria-label="Next month"
            onClick={() => setCursor(new Date(year, month + 1, 1))}
          >
            <Icon name="chevronRight" size={15} />
          </button>
        </div>
      </div>
      <div className="cal-grid">
        {["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"].map((d) => (
          <span key={d} className="cal-dow">
            {d}
          </span>
        ))}
        {cells.map((day, i) => {
          const isToday =
            day === today.getDate() && month === today.getMonth() && year === today.getFullYear();
          return (
            <span key={i} className={`cal-day${day ? "" : " empty"}${isToday ? " today" : ""}`}>
              {day}
            </span>
          );
        })}
      </div>
      <div className="cal-foot">
        <span className="eyebrow">Up next</span>
        <div className="cal-event">
          <span className="cal-event-dot" />
          <div>
            <b>NovaGX benchmark review</b>
            <span>Today · 18:30 – 19:00</span>
          </div>
        </div>
      </div>
    </div>
  );
}
