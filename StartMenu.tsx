import { useEffect, useMemo, useRef, useState } from "react";
import { ALL_FILES, APPS, PINNED, APP_MAP } from "../os/data";
import { useOS } from "../os/store";
import type { AppId, VFile } from "../os/types";
import { Icon } from "./Icon";

export function StartMenu({ onClose }: { onClose: () => void }) {
  const { openApp, notify, restart, shutdown } = useOS();
  const [query, setQuery] = useState("");
  const [allApps, setAllApps] = useState(false);
  const [powerOpen, setPowerOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const launch = (id: AppId) => {
    openApp(id);
    onClose();
  };

  const openFile = (file: VFile) => {
    if (file.kind === "image") openApp("photos", { fileId: file.id });
    else if (file.kind === "text") openApp("notepad", { fileId: file.id });
    else {
      notify("This package can't run here", `${file.name} is a placeholder binary in this demo.`, "explorer");
      return;
    }
    onClose();
  };

  const q = query.trim().toLowerCase();
  const appResults = useMemo(
    () =>
      q
        ? APPS.filter((a) => `${a.name} ${a.subtitle}`.toLowerCase().includes(q)).slice(0, 5)
        : [],
    [q],
  );
  const fileResults = useMemo(
    () => (q ? ALL_FILES.filter((f) => f.name.toLowerCase().includes(q)).slice(0, 5) : []),
    [q],
  );

  const recommended = ALL_FILES.filter((f) =>
    ["welcome", "tuning-notes", "shot-aurora", "benchmark-csv"].includes(f.id),
  );

  return (
    <div className="start-panel" role="dialog" aria-label="Start menu">
      <div className="start-search">
        <Icon name="search" size={17} />
        <input
          ref={inputRef}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search apps, settings and files"
          aria-label="Search apps, settings and files"
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              if (appResults[0]) launch(appResults[0].id);
              else if (fileResults[0]) openFile(fileResults[0]);
            }
          }}
        />
        <span className="kbd">Enter</span>
      </div>

      {q ? (
        <div className="start-results">
          {appResults.length === 0 && fileResults.length === 0 ? (
            <div className="start-empty">
              <Icon name="search" size={24} />
              <p>No results for “{query}”</p>
              <span>Try “kernel”, “notes” or “benchmark”.</span>
            </div>
          ) : null}
          {appResults.length > 0 ? <div className="start-group-label">Apps</div> : null}
          {appResults.map((a) => (
            <button key={a.id} type="button" className="result-row" onClick={() => launch(a.id)}>
              <Icon name={a.id} size={24} />
              <span className="result-copy">
                <b>{a.name}</b>
                <span>{a.subtitle}</span>
              </span>
              <Icon name="chevronRight" size={14} className="dim" />
            </button>
          ))}
          {fileResults.length > 0 ? <div className="start-group-label">Files</div> : null}
          {fileResults.map((f) => (
            <button key={f.id} type="button" className="result-row" onClick={() => openFile(f)}>
              <span className="file-ico">
                <Icon name={f.kind === "image" ? "image" : f.kind === "binary" ? "download" : "file"} size={18} />
              </span>
              <span className="result-copy">
                <b>{f.name}</b>
                <span>{f.detail}</span>
              </span>
              <Icon name="chevronRight" size={14} className="dim" />
            </button>
          ))}
        </div>
      ) : (
        <>
          <div className="start-section-head">
            <span>{allApps ? "All apps" : "Pinned"}</span>
            <button type="button" className="link-btn" onClick={() => setAllApps((v) => !v)}>
              {allApps ? "Back" : "All apps"}
              <Icon name={allApps ? "chevronLeft" : "chevronRight"} size={12} />
            </button>
          </div>

          {allApps ? (
            <div className="all-apps">
              {[...APPS]
                .sort((a, b) => a.name.localeCompare(b.name))
                .map((a) => (
                  <button key={a.id} type="button" className="all-app-row" onClick={() => launch(a.id)}>
                    <Icon name={a.id} size={22} />
                    <span>{a.name}</span>
                  </button>
                ))}
            </div>
          ) : (
            <div className="pinned-grid">
              {PINNED.map((id) => (
                <button key={id} type="button" className="pin-tile" onClick={() => launch(id)}>
                  <span className="pin-icon">
                    <Icon name={id} size={32} />
                  </span>
                  <span className="pin-label">{APP_MAP[id].name}</span>
                </button>
              ))}
            </div>
          )}

          <div className="start-section-head">
            <span>Recommended</span>
            <span className="dim tiny">Recent files</span>
          </div>
          <div className="recommended">
            {recommended.map((f) => (
              <button key={f.id} type="button" className="rec-row" onClick={() => openFile(f)}>
                <span
                  className={`rec-thumb${f.gradient ? " image" : ""}`}
                  style={f.gradient ? { background: f.gradient } : undefined}
                >
                  {f.gradient ? null : (
                    <Icon name={f.kind === "binary" ? "download" : "file"} size={17} />
                  )}
                </span>
                <span className="result-copy">
                  <b>{f.name}</b>
                  <span>{f.detail}</span>
                </span>
              </button>
            ))}
          </div>
        </>
      )}

      <div className="start-footer">
        <button type="button" className="user-chip" onClick={() => notify("Nova Ryder", "Local account · administrator", "settings")}>
          <span className="avatar">NR</span>
          <span className="user-name">Nova Ryder</span>
        </button>
        <div className="power-wrap">
          <button
            type="button"
            className="power-btn"
            aria-label="Power options"
            aria-expanded={powerOpen}
            onClick={() => setPowerOpen((v) => !v)}
          >
            <Icon name="power" size={17} />
          </button>
          {powerOpen ? (
            <div className="power-menu">
              <button type="button" onClick={restart}>
                <Icon name="restart" size={16} /> Restart
              </button>
              <button type="button" onClick={shutdown}>
                <Icon name="power" size={16} /> Shut down
              </button>
              <button
                type="button"
                onClick={() => {
                  notify("Screen locked", "This demo has no login. You're still signed in.", "settings");
                  onClose();
                }}
              >
                <Icon name="lock" size={16} /> Lock
              </button>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
