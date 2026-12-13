import { useState } from "react";
import { ALL_FILES } from "../os/data";
import { useOS } from "../os/store";
import type { WinState } from "../os/types";
import { Icon } from "../components/Icon";
import { Btn } from "../components/ui";

const WALLPAPER_FOR: Record<string, string> = {
  "shot-aurora": "aurora",
  "shot-neon": "bloom",
  "shot-setup": "ember",
};

export function Photos({ win }: { win?: WinState }) {
  const { setSettings, notify } = useOS();
  const images = ALL_FILES.filter((f) => f.kind === "image");
  const [activeId, setActiveId] = useState(win?.props?.fileId ?? images[0]?.id);
  const active = images.find((f) => f.id === activeId) ?? images[0];

  return (
    <div className="app photos">
      <div className="photo-toolbar">
        <div className="photo-title">
          <Icon name="photos" size={18} />
          <div>
            <b>{active?.name}</b>
            <span>{active?.detail}</span>
          </div>
        </div>
        <div className="row">
          <Btn
            variant="secondary"
            size="sm"
            icon={<Icon name="image" size={13} />}
            onClick={() => {
              const wp = active ? WALLPAPER_FOR[active.id] : undefined;
              if (wp) {
                setSettings({ wallpaper: wp });
                notify("Wallpaper changed", `${active?.name} is now your desktop.`, "settings");
              } else {
                notify("Wallpaper", "This image can't be applied.", "photos");
              }
            }}
          >
            Set as wallpaper
          </Btn>
          <button
            type="button"
            className="icon-btn"
            aria-label="Copy path"
            onClick={() => notify("Path copied", `C:\\Users\\Nova\\Pictures\\${active?.name}`, "photos")}
          >
            <Icon name="copy" size={15} />
          </button>
        </div>
      </div>

      <div className="photo-body">
        <div className="photo-stage" style={{ background: active?.gradient }}>
          <span className="photo-caption">Simulated capture · rendered gradient</span>
        </div>
        <aside className="photo-rail">
          <span className="eyebrow">Pictures</span>
          {images.map((img) => (
            <button
              key={img.id}
              type="button"
              className={`thumb${img.id === activeId ? " active" : ""}`}
              onClick={() => setActiveId(img.id)}
              aria-label={img.name}
              aria-pressed={img.id === activeId}
            >
              <span style={{ background: img.gradient }} />
              <b>{img.name}</b>
            </button>
          ))}
          <div className="photo-info">
            <div><span>Size</span><b>{active?.size}</b></div>
            <div><span>Modified</span><b>{active?.modified}</b></div>
            <div><span>Format</span><b>PNG · sRGB</b></div>
          </div>
        </aside>
      </div>
    </div>
  );
}
