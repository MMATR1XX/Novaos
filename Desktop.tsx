import { useState } from "react";
import { useOS } from "../os/store";
import { Icon } from "./Icon";

interface DeskItem {
  id: string;
  label: string;
  icon: string;
  action: () => void;
}

export function Desktop() {
  const { openApp, settings, notify } = useOS();
  const [selected, setSelected] = useState<string | null>(null);
  const [menu, setMenu] = useState<{ x: number; y: number } | null>(null);
  const [fade, setFade] = useState(0);

  const items: DeskItem[] = [
    { id: "kernel", label: "NovaGX Studio", icon: "kernel", action: () => openApp("kernel") },
    { id: "pc", label: "This PC", icon: "monitor", action: () => openApp("explorer") },
    { id: "explorer", label: "Files", icon: "explorer", action: () => openApp("explorer") },
    {
      id: "notes",
      label: "Welcome notes",
      icon: "notepad",
      action: () => openApp("notepad", { fileId: "welcome" }),
    },
    { id: "terminal", label: "Terminal", icon: "terminal", action: () => openApp("terminal") },
    { id: "zephium", label: "Zephium", icon: "browser", action: () => openApp("browser") },
    { id: "photos", label: "Photos", icon: "photos", action: () => openApp("photos") },
    {
      id: "bin",
      label: "Recycle Bin",
      icon: "trash",
      action: () => notify("Recycle Bin", "Nothing to restore. This demo has no deleted files.", "explorer"),
    },
  ];

  const coarse =
    typeof window !== "undefined" && window.matchMedia("(pointer: coarse)").matches;

  return (
    <>
      <div className={`wallpaper wp-${settings.wallpaper}`} aria-hidden="true">
        <div className="orb o1" />
        <div className="orb o2" />
        <div className="orb o3" />
        <div className="wp-veil" />
      </div>

      <main
        className="desktop"
        key={fade}
        onPointerDown={(e) => {
          if (e.target === e.currentTarget) {
            setSelected(null);
            setMenu(null);
          }
        }}
        onContextMenu={(e) => {
          if ((e.target as HTMLElement).closest(".desk-item")) return;
          e.preventDefault();
          setMenu({ x: e.clientX, y: e.clientY });
        }}
      >
        <div className="desk-icons">
          {items.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`desk-item${selected === item.id ? " selected" : ""}`}
              onClick={() => {
                setSelected(item.id);
                if (coarse) item.action();
              }}
              onDoubleClick={item.action}
              onKeyDown={(e) => {
                if (e.key === "Enter") item.action();
              }}
              title={`${item.label}${coarse ? "" : " — double-click to open"}`}
            >
              <span className="desk-icon">
                <Icon name={item.icon} size={38} />
              </span>
              <span className="desk-label">{item.label}</span>
            </button>
          ))}
        </div>
      </main>

      <div className="build-badge" aria-hidden="true">
        NovaOS 11 · NovaGX 1.0.4 <span>Simulated build</span>
      </div>

      {menu ? (
        <>
          <div className="menu-scrim" onPointerDown={() => setMenu(null)} onContextMenu={(e) => e.preventDefault()} />
          <div className="context-menu" style={{ left: menu.x, top: menu.y }} role="menu">
            <button type="button" role="menuitem" onClick={() => { setMenu(null); setFade((f) => f + 1); notify("Desktop", "Icons refreshed.", "explorer"); }}>
              <Icon name="refresh" size={15} /> Refresh
            </button>
            <button type="button" role="menuitem" onClick={() => { setMenu(null); notify("Desktop", "New folder would be created in Documents.", "explorer"); }}>
              <Icon name="plus" size={15} /> New folder
            </button>
            <div className="menu-sep" />
            <button type="button" role="menuitem" onClick={() => { setMenu(null); openApp("terminal"); }}>
              <Icon name="terminal" size={16} /> Open Terminal
            </button>
            <button type="button" role="menuitem" onClick={() => { setMenu(null); openApp("settings"); }}>
              <Icon name="palette" size={15} /> Personalize
            </button>
            <button type="button" role="menuitem" onClick={() => { setMenu(null); openApp("settings"); }}>
              <Icon name="monitor" size={15} /> Display settings
            </button>
            <div className="menu-sep" />
            <button type="button" role="menuitem" onClick={() => { setMenu(null); openApp("kernel"); }}>
              <Icon name="kernel" size={16} /> NovaGX Studio
            </button>
          </div>
        </>
      ) : null}
    </>
  );
}
