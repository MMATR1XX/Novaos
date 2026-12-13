import { useRef, useState } from "react";
import type { PointerEvent as ReactPointerEvent, ReactNode } from "react";
import { APP_MAP } from "../os/data";
import { useOS } from "../os/store";
import { clamp } from "../os/telemetry";
import type { WinState } from "../os/types";
import { Icon } from "./Icon";

type ResizeDir = "e" | "s" | "se";

export function WindowFrame({ win, children }: { win: WinState; children: ReactNode }) {
  const { focusWindow, closeWindow, minimizeWindow, toggleMaximize, updateWindow } = useOS();
  const drag = useRef<{ sx: number; sy: number; ox: number; oy: number } | null>(null);
  const resize = useRef<{ sx: number; sy: number; sw: number; sh: number; dir: ResizeDir } | null>(
    null,
  );
  const [interacting, setInteracting] = useState(false);
  const def = APP_MAP[win.appId];

  const snap = (mode: "left" | "right" | "max") => {
    if (mode === "max") {
      if (!win.maximized) toggleMaximize(win.id);
      return;
    }
    const w = Math.round(window.innerWidth / 2);
    const h = window.innerHeight - 48;
    updateWindow(win.id, {
      x: mode === "left" ? 0 : w,
      y: 0,
      w,
      h,
      maximized: false,
      prev: undefined,
    });
    focusWindow(win.id);
  };

  const onHeaderDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    focusWindow(win.id);
    if ((e.target as HTMLElement).closest("button")) return;
    if (win.maximized) return;
    drag.current = { sx: e.clientX, sy: e.clientY, ox: win.x, oy: win.y };
    e.currentTarget.setPointerCapture(e.pointerId);
    setInteracting(true);
  };

  const onHeaderMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d) return;
    updateWindow(win.id, {
      x: clamp(d.ox + e.clientX - d.sx, -win.w + 140, window.innerWidth - 140),
      y: clamp(d.oy + e.clientY - d.sy, 0, window.innerHeight - 96),
    });
  };

  const endDrag = () => {
    drag.current = null;
    setInteracting(false);
  };

  const beginResize = (e: ReactPointerEvent<HTMLDivElement>, dir: ResizeDir) => {
    if (win.maximized) return;
    e.stopPropagation();
    focusWindow(win.id);
    resize.current = { sx: e.clientX, sy: e.clientY, sw: win.w, sh: win.h, dir };
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
    setInteracting(true);
  };

  const onResizeMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const r = resize.current;
    if (!r) return;
    const dx = e.clientX - r.sx;
    const dy = e.clientY - r.sy;
    updateWindow(win.id, {
      w: clamp(r.sw + dx, def.minW, window.innerWidth - win.x),
      h: clamp(r.sh + dy, def.minH, window.innerHeight - win.y - 48),
    });
  };

  const endResize = () => {
    resize.current = null;
    setInteracting(false);
  };

  const style = win.maximized
    ? { zIndex: win.z }
    : { left: win.x, top: win.y, width: win.w, height: win.h, zIndex: win.z };

  return (
    <section
      className={`window${win.maximized ? " maximized" : ""}${
        win.minimized ? " minimized" : ""
      }${interacting ? " interacting" : ""}`}
      style={style}
      aria-label={`${win.title} window`}
      onPointerDown={() => focusWindow(win.id)}
    >
      <div
        className="win-titlebar"
        onPointerDown={onHeaderDown}
        onPointerMove={onHeaderMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onDoubleClick={() => toggleMaximize(win.id)}
      >
        <div className="win-title">
          <Icon name={win.appId} size={16} />
          <span>{win.title}</span>
        </div>
        <div className="win-caption">
          <button
            type="button"
            className="win-btn"
            aria-label="Minimize"
            onClick={() => minimizeWindow(win.id)}
          >
            <Icon name="minus" size={14} />
          </button>
          <div className="max-wrap">
            <button
              type="button"
              className="win-btn"
              aria-label={win.maximized ? "Restore" : "Maximize"}
              onClick={() => toggleMaximize(win.id)}
            >
              <Icon name={win.maximized ? "restore" : "square"} size={13} />
            </button>
            <div className="snap-menu">
              <button type="button" onClick={() => snap("left")} aria-label="Snap left">
                <span className="snap-shape snap-left" />
              </button>
              <button type="button" onClick={() => snap("max")} aria-label="Snap full">
                <span className="snap-shape snap-full" />
              </button>
              <button type="button" onClick={() => snap("right")} aria-label="Snap right">
                <span className="snap-shape snap-right" />
              </button>
            </div>
          </div>
          <button
            type="button"
            className="win-btn win-close"
            aria-label="Close"
            onClick={() => closeWindow(win.id)}
          >
            <Icon name="close" size={14} />
          </button>
        </div>
      </div>
      <div className="win-content">{children}</div>
      {!win.maximized ? (
        <>
          <div
            className="resize e"
            onPointerDown={(e) => beginResize(e, "e")}
            onPointerMove={onResizeMove}
            onPointerUp={endResize}
            onPointerCancel={endResize}
          />
          <div
            className="resize s"
            onPointerDown={(e) => beginResize(e, "s")}
            onPointerMove={onResizeMove}
            onPointerUp={endResize}
            onPointerCancel={endResize}
          />
          <div
            className="resize se"
            onPointerDown={(e) => beginResize(e, "se")}
            onPointerMove={onResizeMove}
            onPointerUp={endResize}
            onPointerCancel={endResize}
          />
        </>
      ) : null}
    </section>
  );
}
