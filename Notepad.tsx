import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { ALL_FILES } from "../os/data";
import { useOS } from "../os/store";
import type { WinState } from "../os/types";
import { Icon } from "../components/Icon";
import { Btn } from "../components/ui";

function inline(text: string): ReactNode[] {
  return text.split(/(\*\*[^*]+\*\*)/g).map((part, i) =>
    part.startsWith("**") && part.endsWith("**") ? (
      <strong key={i}>{part.slice(2, -2)}</strong>
    ) : (
      <span key={i}>{part}</span>
    ),
  );
}

function Markdown({ source }: { source: string }) {
  const lines = source.split("\n");
  const blocks: ReactNode[] = [];
  let bullets: string[] = [];
  const flush = () => {
    if (bullets.length === 0) return;
    blocks.push(
      <ul key={`ul-${blocks.length}`}>
        {bullets.map((b, i) => (
          <li key={i}>{inline(b)}</li>
        ))}
      </ul>,
    );
    bullets = [];
  };
  lines.forEach((line, i) => {
    if (line.startsWith("- ")) {
      bullets.push(line.slice(2));
      return;
    }
    flush();
    if (line.startsWith("# ")) blocks.push(<h1 key={i}>{line.slice(2)}</h1>);
    else if (line.startsWith("## ")) blocks.push(<h2 key={i}>{line.slice(3)}</h2>);
    else if (line.startsWith("### ")) blocks.push(<h3 key={i}>{line.slice(4)}</h3>);
    else if (line.startsWith("|")) blocks.push(<pre key={i} className="md-table">{line}</pre>);
    else if (line.trim() === "") blocks.push(<div key={i} className="md-gap" />);
    else blocks.push(<p key={i}>{inline(line)}</p>);
  });
  flush();
  return <div className="md-preview">{blocks}</div>;
}

export function Notepad({ win }: { win?: WinState }) {
  const { notify } = useOS();
  const file = win?.props?.fileId ? ALL_FILES.find((f) => f.id === win.props?.fileId) : undefined;
  const storageKey = `nova.doc.${file?.id ?? "untitled"}`;
  const [text, setText] = useState(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved !== null) return saved;
    } catch {
      /* ignore */
    }
    return (
      file?.content ??
      "# Untitled note\n\nStart writing. Notes autosave to this browser.\n\n- **Ctrl/Cmd + S** (or Save) persists right now\n- Switch to Preview to render Markdown\n"
    );
  });
  const [mode, setMode] = useState<"write" | "preview">("write");
  const [dirty, setDirty] = useState(false);

  useEffect(() => {
    setDirty(true);
    const id = window.setTimeout(() => {
      try {
        localStorage.setItem(storageKey, text);
      } catch {
        /* ignore */
      }
      setDirty(false);
    }, 500);
    return () => window.clearTimeout(id);
  }, [text, storageKey]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "s") {
        e.preventDefault();
        localStorage.setItem(storageKey, text);
        setDirty(false);
        notify("Note saved", `${file?.name ?? "Untitled.md"} saved locally.`, "notepad");
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [text, storageKey, file?.name, notify]);

  const words = text.trim() ? text.trim().split(/\s+/).length : 0;
  const lines = text.split("\n").length;

  const save = () => {
    try {
      localStorage.setItem(storageKey, text);
      setDirty(false);
      notify("Note saved", `${file?.name ?? "Untitled.md"} saved in this browser.`, "notepad");
    } catch {
      notify("Could not save", "Browser storage is unavailable.", "notepad");
    }
  };

  return (
    <div className="app notepad">
      <div className="note-toolbar">
        <div className="note-name">
          <Icon name="notepad" size={18} />
          <span>{file?.name ?? "Untitled.md"}</span>
          <span className={`save-state${dirty ? "" : " saved"}`}>{dirty ? "Saving…" : "Saved"}</span>
        </div>
        <div className="row">
          <div className="segmented sm" role="group" aria-label="Editor mode">
            <button type="button" className={mode === "write" ? "active" : ""} onClick={() => setMode("write")}>
              Write
            </button>
            <button
              type="button"
              className={mode === "preview" ? "active" : ""}
              onClick={() => setMode("preview")}
            >
              Preview
            </button>
          </div>
          <Btn variant="primary" size="sm" onClick={save} icon={<Icon name="check" size={13} />}>
            Save
          </Btn>
        </div>
      </div>
      <div className="note-menu">
        {["File", "Edit", "View"].map((m) => (
          <button
            key={m}
            type="button"
            onClick={() => notify(m, "This menu is decorative in the demo.", "notepad")}
          >
            {m}
          </button>
        ))}
        <span className="grow" />
        <span className="tiny muted">Markdown</span>
      </div>

      {mode === "write" ? (
        <textarea
          className="note-editor"
          value={text}
          onChange={(e) => setText(e.target.value)}
          spellCheck={false}
          aria-label="Note editor"
        />
      ) : (
        <div className="note-preview">
          <Markdown source={text} />
        </div>
      )}

      <div className="note-status">
        <span>{words} words</span>
        <span>{lines} lines</span>
        <span className="grow" />
        <span>UTF-8</span>
        <span>Autosave on</span>
      </div>
    </div>
  );
}
