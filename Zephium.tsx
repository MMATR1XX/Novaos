import { useEffect, useMemo, useRef, useState } from "react";
import { useOS } from "../os/store";
import { Icon } from "../components/Icon";

interface Tab {
  id: string;
  url: string;
  title: string;
  history: string[];
  index: number;
}

const START = "zephium://start";
const IS_FILE = typeof location !== "undefined" && location.protocol === "file:";
const DOWNLOAD_PATH = "/downloads/novaos-11.zip";

let tabSeq = 0;
const newTab = (url = START): Tab => ({
  id: `t${++tabSeq}`,
  url,
  title: url === START ? "New tab" : url,
  history: [url],
  index: 0,
});

const QUICK_LINKS = [
  { label: "NovaOS home", url: "zephium://start", icon: "home", hint: "Start page" },
  { label: "Download NovaOS", url: "zephium://download", icon: "download", hint: "Offline build" },
  { label: "Browser help", url: "zephium://docs", icon: "info", hint: "How Zephium works" },
  { label: "NovaGX Studio", url: "novagx://studio", icon: "kernel", hint: "In-OS app" },
];

function normalise(input: string) {
  const raw = input.trim();
  if (!raw) return START;
  if (/^[a-z][a-z0-9+.-]*:\/\//i.test(raw)) return raw;
  if (/^[\w-]+(\.[\w-]+)+(\/\S*)?$/.test(raw)) return `https://${raw}`;
  return `https://duckduckgo.com/?q=${encodeURIComponent(raw)}`;
}

function hostOf(url: string) {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

function Wordmark({ size = 30 }: { size?: number }) {
  return (
    <span className="zeph-wordmark" style={{ fontSize: size }}>
      <span className="zeph-mark">
        <Icon name="browser" size={Math.round(size * 0.82)} />
      </span>
      Zephium
    </span>
  );
}

export function Zephium() {
  const { openApp, notify } = useOS();
  const [tabs, setTabs] = useState<Tab[]>(() => [newTab()]);
  const [activeId, setActiveId] = useState(() => tabs[0].id);
  const [omnibox, setOmnibox] = useState(START);
  const [editing, setEditing] = useState(false);
  const [showNotice, setShowNotice] = useState(true);
  const [starred, setStarred] = useState<string[]>(["zephium://start", "zephium://download"]);
  const inputRef = useRef<HTMLInputElement>(null);

  const active = tabs.find((t) => t.id === activeId) ?? tabs[0];

  useEffect(() => {
    if (!editing) setOmnibox(active.url);
  }, [active.url, editing]);

  const patchTab = (id: string, patch: Partial<Tab>) =>
    setTabs((ts) => ts.map((t) => (t.id === id ? { ...t, ...patch } : t)));

  const go = (input: string, opts?: { replace?: boolean }) => {
    const url = normalise(input);
    setTabs((ts) =>
      ts.map((t) => {
        if (t.id !== active.id) return t;
        const history = opts?.replace
          ? [...t.history.slice(0, t.index), url]
          : [...t.history.slice(0, t.index + 1), url];
        return {
          ...t,
          url,
          title: url === START ? "New tab" : url.startsWith("zephium://") ? url.replace("zephium://", "Zephium · ") : hostOf(url),
          history,
          index: history.length - 1,
        };
      }),
    );
    setEditing(false);
  };

  const back = () => {
    if (active.index <= 0) return;
    const index = active.index - 1;
    patchTab(active.id, { index, url: active.history[index] });
  };

  const forward = () => {
    if (active.index >= active.history.length - 1) return;
    const index = active.index + 1;
    patchTab(active.id, { index, url: active.history[index] });
  };

  const addTab = () => {
    const t = newTab();
    setTabs((ts) => [...ts, t]);
    setActiveId(t.id);
  };

  const closeTab = (id: string) => {
    setTabs((ts) => {
      const next = ts.filter((t) => t.id !== id);
      if (next.length === 0) {
        const t = newTab();
        setActiveId(t.id);
        return [t];
      }
      if (id === activeId) setActiveId(next[Math.max(0, ts.findIndex((x) => x.id === id) - 1)].id);
      return next;
    });
  };

  const toggleStar = () => {
    setStarred((s) =>
      s.includes(active.url) ? s.filter((u) => u !== active.url) : [...s, active.url],
    );
  };

  const openExternal = () => {
    if (!/^https?:/.test(active.url)) return;
    window.open(active.url, "_blank", "noopener,noreferrer");
    notify("Opened in a real tab", "Zephium handed the URL to your browser.", "browser");
  };

  const page = useMemo(() => {
    if (active.url === START) {
      return (
        <div className="zp-start">
          <div className="zp-start-glow" />
          <div className="zp-start-inner">
            <Wordmark size={40} />
            <p className="zp-tagline">A calmer window to the web, built into NovaOS.</p>
            <form
              className="zp-search"
              onSubmit={(e) => {
                e.preventDefault();
                if (omnibox.trim()) go(omnibox);
              }}
            >
              <Icon name="search" size={18} />
              <input
                value={omnibox === START ? "" : omnibox}
                onChange={(e) => setOmnibox(e.target.value)}
                placeholder="Search the web or type an address"
                aria-label="Search the web or type an address"
              />
              <button type="submit" aria-label="Search">
                <Icon name="chevronRight" size={16} />
              </button>
            </form>
            <div className="zp-quick">
              {QUICK_LINKS.map((q) => (
                <button
                  key={q.url}
                  type="button"
                  className="zp-quick-tile"
                  onClick={() => {
                    if (q.url === "novagx://studio") {
                      openApp("kernel");
                      return;
                    }
                    go(q.url);
                  }}
                >
                  <span className="zp-quick-icon">
                    <Icon name={q.icon} size={20} />
                  </span>
                  <span>{q.label}</span>
                  <small>{q.hint}</small>
                </button>
              ))}
            </div>
            <div className="zp-bookmarks">
              <span className="eyebrow">Bookmarks</span>
              <div className="zp-bookmark-row">
                {starred.map((u) => (
                  <button key={u} type="button" onClick={() => go(u)} className="zp-bookmark">
                    <Icon name={u === START ? "home" : "file"} size={13} />
                    {u === START ? "Start" : u.replace("zephium://", "Zephium · ")}
                  </button>
                ))}
              </div>
            </div>
            <p className="zp-footnote">
              Zephium is a browser shell inside a simulated OS. Internal pages work; public sites open in a real tab.
            </p>
          </div>
        </div>
      );
    }

    if (active.url === "zephium://download") {
      return (
        <div className="zp-doc">
          <div className="zp-doc-head">
            <span className="zp-doc-kicker">Get NovaOS</span>
            <h1>Download the NovaOS 11 desktop</h1>
            <p>
              This build is one self-contained file. Unzip the folder and double-click <code>os.html</code> — no
              server needed.
            </p>
          </div>
          <div className="zp-download-card">
            <span className="zp-download-icon">
              <Icon name="download" size={24} />
            </span>
            <div className="zp-download-copy">
              <b>novaos-11.zip</b>
              <span>Offline desktop build · installable · no account needed</span>
              <small>This is the browser desktop, not a bootable ISO image.</small>
            </div>
            {IS_FILE ? (
              <span className="zp-offline-badge">This folder is the build</span>
            ) : (
              <a className="btn primary" href={DOWNLOAD_PATH} download>
                <Icon name="download" size={14} /> Download
              </a>
            )}
          </div>
          <div className="zp-doc-grid">
            <div>
              <h3>Option 1 · Run locally</h3>
              <p>Unzip, then double-click <code>os.html</code> in Chrome, Edge or Firefox.</p>
            </div>
            <div>
              <h3>Option 2 · Install as an app</h3>
              <p>Visit the site in Chrome or Edge and choose “Install” in the address bar for a fullscreen window.</p>
            </div>
            <div>
              <h3>Option 3 · Share it</h3>
              <p>Build a live ISO with <code>iso/build.sh</code> (needs Docker) and boot a PC straight into this desktop.</p>
            </div>
          </div>
          <p className="zp-doc-note">
            <Icon name="info" size={14} /> The bootable ISO is a Debian live system running Chromium fullscreen — a real
            boot, but Linux underneath, not a NovaOS kernel. The zip here is the desktop shell.
          </p>
        </div>
      );
    }

    if (active.url === "zephium://docs") {
      return (
        <div className="zp-doc">
          <div className="zp-doc-head">
            <span className="zp-doc-kicker">Help</span>
            <h1>How Zephium works</h1>
            <p>
              Zephium renders its own pages inside NovaOS. When you enter a public address, it embeds the site in a
              frame — and many sites refuse to be framed, for security. Use “Open in a new tab” in that case.
            </p>
          </div>
          <div className="zp-doc-grid">
            <div>
              <h3>Address bar</h3>
              <p>Type a domain to visit it, or plain words to search DuckDuckGo in a real tab.</p>
            </div>
            <div>
              <h3>Tabs</h3>
              <p>Open up to eight tabs. Each keeps its own history, so Back and Forward work per tab.</p>
            </div>
            <div>
              <h3>Bookmarks</h3>
              <p>Press the star in the toolbar to keep the current page on your start page.</p>
            </div>
          </div>
          <div className="zp-shortcuts">
            <span><b>Ctrl</b> + <b>T</b> new tab</span>
            <span><b>Ctrl</b> + <b>W</b> close tab</span>
            <span><b>Ctrl</b> + <b>L</b> focus address bar</span>
          </div>
          <p className="zp-doc-note">
            <Icon name="shield" size={14} /> Zephium is a demonstration browser. It does not collect history, and it
            loads no extensions.
          </p>
        </div>
      );
    }

    return (
      <div className="zp-web">
        {showNotice ? (
          <div className="zp-embed-notice">
            <Icon name="info" size={14} />
            <span>
              Embedded view of <b>{hostOf(active.url)}</b>. Some sites block framing and will stay blank.
            </span>
            <button type="button" className="link-btn" onClick={openExternal}>
              Open in a new tab
            </button>
            <button type="button" className="icon-btn" aria-label="Dismiss" onClick={() => setShowNotice(false)}>
              <Icon name="close" size={12} />
            </button>
          </div>
        ) : null}
        <iframe
          key={active.url}
          src={active.url}
          title={`Zephium view of ${hostOf(active.url)}`}
          className="zp-frame"
          sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
          referrerPolicy="no-referrer"
        />
      </div>
    );
  }, [active.url, omnibox, showNotice, starred, openApp]);

  return (
    <div className="app zephium">
      <div className="zp-tabbar">
        <div className="zp-tabs">
          {tabs.map((t) => (
            <button
              key={t.id}
              type="button"
              className={`zp-tab${t.id === active.id ? " active" : ""}`}
              onClick={() => setActiveId(t.id)}
              title={t.title}
            >
              <span className="zp-tab-icon">
                <Icon
                  name={t.url === START ? "browser" : t.url.startsWith("zephium://") ? "file" : "wifi"}
                  size={13}
                />
              </span>
              <span className="zp-tab-label">{t.title}</span>
              <span
                className="zp-tab-close"
                role="button"
                tabIndex={0}
                aria-label={`Close ${t.title}`}
                onClick={(e) => {
                  e.stopPropagation();
                  closeTab(t.id);
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.stopPropagation();
                    closeTab(t.id);
                  }
                }}
              >
                <Icon name="close" size={10} />
              </span>
            </button>
          ))}
        </div>
        <button type="button" className="zp-newtab" aria-label="New tab" onClick={addTab}>
          <Icon name="plus" size={14} />
        </button>
      </div>

      <div className="zp-toolbar">
        <button type="button" className="icon-btn" aria-label="Back" disabled={active.index <= 0} onClick={back}>
          <Icon name="back" size={16} />
        </button>
        <button
          type="button"
          className="icon-btn"
          aria-label="Forward"
          disabled={active.index >= active.history.length - 1}
          onClick={forward}
        >
          <Icon name="forward" size={16} />
        </button>
        <button
          type="button"
          className="icon-btn"
          aria-label="Reload"
          onClick={() => {
            if (active.url.startsWith("zephium://")) {
              patchTab(active.id, { url: START });
              window.setTimeout(() => patchTab(active.id, { url: active.url }), 0);
            } else {
              go(active.url, { replace: true });
            }
          }}
        >
          <Icon name="refresh" size={15} />
        </button>
        <form
          className={`zp-omnibox${editing ? " editing" : ""}`}
          onSubmit={(e) => {
            e.preventDefault();
            go(omnibox);
          }}
        >
          <Icon name={active.url.startsWith("https://") ? "lock" : "search"} size={14} />
          <input
            ref={inputRef}
            value={omnibox}
            aria-label="Address and search bar"
            spellCheck={false}
            onFocus={(e) => {
              setEditing(true);
              e.currentTarget.select();
            }}
            onBlur={() => setEditing(false)}
            onChange={(e) => setOmnibox(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Escape") {
                setEditing(false);
                (e.target as HTMLInputElement).blur();
              }
            }}
          />
          <button
            type="button"
            className={`zp-star${starred.includes(active.url) ? " on" : ""}`}
            aria-label={starred.includes(active.url) ? "Remove bookmark" : "Bookmark this page"}
            onClick={toggleStar}
          >
            <Icon name={starred.includes(active.url) ? "dot" : "plus"} size={12} />
          </button>
        </form>
        <button type="button" className="icon-btn" aria-label="Open in real browser tab" onClick={openExternal}>
          <Icon name="up" size={15} />
        </button>
        <button
          type="button"
          className="icon-btn"
          aria-label="Downloads"
          onClick={() => go("zephium://download")}
        >
          <Icon name="download" size={15} />
        </button>
      </div>

      <div className="zp-content">{page}</div>
    </div>
  );
}
