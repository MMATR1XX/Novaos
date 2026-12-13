import { useMemo, useState } from "react";
import { ALL_FILES, FOLDERS } from "../os/data";
import { useOS } from "../os/store";
import type { VFile, WinState } from "../os/types";
import { Icon } from "../components/Icon";
import { Btn, Meter } from "../components/ui";

const HOME = "home";

export function Explorer({ win }: { win?: WinState }) {
  const { openApp, notify } = useOS();
  const [folder, setFolder] = useState<string>(win?.props?.folder ?? "documents");
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<string | null>(null);
  const [history, setHistory] = useState<string[]>(["documents"]);

  const go = (id: string) => {
    setFolder(id);
    setSelected(null);
    setQuery("");
    setHistory((h) => [...h, id]);
  };

  const back = () => {
    if (history.length < 2) return;
    const next = history.slice(0, -1);
    setHistory(next);
    setFolder(next[next.length - 1]);
  };

  const current = folder === HOME ? null : FOLDERS.find((f) => f.id === folder);
  const items: VFile[] = useMemo(() => {
    const base = folder === HOME ? ALL_FILES : (current?.items ?? []);
    const q = query.trim().toLowerCase();
    return q ? base.filter((f) => f.name.toLowerCase().includes(q)) : base;
  }, [folder, query, current]);

  const openFile = (file: VFile) => {
    if (file.kind === "image") openApp("photos", { fileId: file.id });
    else if (file.kind === "text") openApp("notepad", { fileId: file.id });
    else
      notify(
        "Package not installed",
        `${file.name} is a placeholder binary. Nothing was executed.`,
        "explorer",
      );
  };

  const title = folder === HOME ? "Home" : (current?.name ?? "Files");

  return (
    <div className="app explorer">
      <div className="exp-toolbar">
        <div className="exp-nav">
          <button
            type="button"
            className="icon-btn"
            aria-label="Back"
            disabled={history.length < 2}
            onClick={back}
          >
            <Icon name="back" size={16} />
          </button>
          <button type="button" className="icon-btn" aria-label="Forward" disabled onClick={() => undefined}>
            <Icon name="forward" size={16} />
          </button>
          <button
            type="button"
            className="icon-btn"
            aria-label="Up"
            onClick={() => go("home")}
          >
            <Icon name="up" size={16} />
          </button>
        </div>
        <div className="exp-crumbs" aria-label="Path">
          <button type="button" onClick={() => go(HOME)}>
            <Icon name="home" size={14} /> Home
          </button>
          {folder !== HOME ? (
            <>
              <Icon name="chevronRight" size={12} className="dim" />
              <span className="crumb-current">
                <Icon name="folderOpen" size={14} /> {title}
              </span>
            </>
          ) : null}
        </div>
        <label className="exp-search">
          <Icon name="search" size={14} />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={`Search ${title}`}
            aria-label="Search files"
          />
        </label>
        <div className="exp-actions">
          <Btn
            variant="secondary"
            size="sm"
            icon={<Icon name="plus" size={14} />}
            onClick={() => notify("New folder", "Creating folders is not enabled in this demo.", "explorer")}
          >
            New
          </Btn>
          <button type="button" className="icon-btn" aria-label="Sort" onClick={() => notify("Sort", "Sorted by name.", "explorer")}>
            <Icon name="sort" size={15} />
          </button>
        </div>
      </div>

      <div className="exp-body">
        <aside className="exp-side">
          <div className="side-group">
            <span className="eyebrow">Quick access</span>
            <button type="button" className={folder === HOME ? "active" : ""} onClick={() => go(HOME)}>
              <Icon name="home" size={16} /> Home
            </button>
            {FOLDERS.map((f) => (
              <button
                key={f.id}
                type="button"
                className={folder === f.id ? "active" : ""}
                onClick={() => go(f.id)}
              >
                <Icon name={f.id === "pictures" ? "image" : "folderOpen"} size={16} /> {f.name}
              </button>
            ))}
          </div>
          <div className="side-group">
            <span className="eyebrow">This PC</span>
            <button type="button" onClick={() => go("downloads")}>
              <Icon name="drive" size={16} /> Local Disk (C:)
            </button>
            <div className="disk-meter">
              <Meter value={68} height={5} />
              <span className="tiny muted">812 GB free of 2.5 TB</span>
            </div>
            <button
              type="button"
              onClick={() => notify("Nova USB", "No removable media detected.", "explorer")}
            >
              <Icon name="drive" size={16} /> Nova USB (D:)
            </button>
          </div>
          <div className="side-group">
            <span className="eyebrow">Nova</span>
            <button
              type="button"
              onClick={() => notify("Cloud sync", "Your files stay on this device. Nothing is uploaded.", "explorer")}
            >
              <Icon name="shield" size={16} /> Privacy
            </button>
            <button type="button" onClick={() => openApp("kernel")}>
              <Icon name="kernel" size={16} /> NovaGX Studio
            </button>
          </div>
        </aside>

        <section className="exp-main">
          <div className="exp-title-row">
            <h2>{title}</h2>
            <span className="muted tiny">{items.length} items</span>
          </div>
          {items.length === 0 ? (
            <div className="exp-empty">
              <Icon name="folderOpen" size={34} />
              <b>Nothing here</b>
              <span>Try another folder or clear the search.</span>
            </div>
          ) : (
            <div className="file-grid">
              {items.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  className={`file-tile${selected === f.id ? " selected" : ""}`}
                  onClick={() => setSelected(f.id)}
                  onDoubleClick={() => openFile(f)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") openFile(f);
                  }}
                  title={`${f.name} — double-click to open`}
                >
                  <span
                    className={`file-art${f.gradient ? " is-image" : ""}`}
                    style={f.gradient ? { background: f.gradient } : undefined}
                  >
                    {f.gradient ? (
                      <span className="file-art-tag">{f.detail.split("·")[1]?.trim()}</span>
                    ) : (
                      <Icon
                        name={f.kind === "binary" ? "download" : f.kind === "image" ? "image" : "file"}
                        size={26}
                      />
                    )}
                  </span>
                  <span className="file-name">{f.name}</span>
                  <span className="file-meta">
                    {f.detail} · {f.size}
                  </span>
                </button>
              ))}
            </div>
          )}
        </section>
      </div>

      <div className="exp-status">
        <span>{selected ? ALL_FILES.find((f) => f.id === selected)?.name : `${items.length} items`}</span>
        <span className="muted tiny">{selected ? ALL_FILES.find((f) => f.id === selected)?.modified : "Simulated file system"}</span>
      </div>
    </div>
  );
}
